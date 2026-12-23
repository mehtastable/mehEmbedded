#!/usr/bin/env python3
"""Compile every example for its board, run the ones that can be simulated, and save the real output.

    python3 tools/check_code.py                  # everything
    python3 tools/check_code.py basics course    # only these folders
    python3 tools/check_code.py --check          # change nothing; fail if any output differs

Arduino Uno   compiled with arduino-cli, run in avr8js (npm install avr8js)
ESP32         compiled with arduino-cli, run in Espressif's QEMU (qemu-system-xtensa)
Teensy 4.1    compiled with arduino-cli and PJRC's board package; not run
Verilog       run with Icarus Verilog, checked with Verilator, built with Yosys

A tool that isn't installed is skipped with a warning, and the saved output is kept. To use other build commands, set
BUILD_UNO, BUILD_ESP32 or BUILD_TEENSY; "{sketch}" and "{out}" are filled in.
"""
import hashlib
import json
import os
import pathlib
import re
import shlex
import shutil
import subprocess
import sys
import tempfile
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
GUIDES = [p.parent.name for p in sorted(ROOT.glob("*/guide.js")) if (p.parent / "content").is_dir() or (p.parent / "lessons.js").exists()]
CLI = "arduino-cli compile --warnings all --output-dir {out} -b "
BUILD = {
    "uno": os.environ.get("BUILD_UNO", CLI + "arduino:avr:uno {sketch}"),
    "esp32": os.environ.get("BUILD_ESP32", CLI + "esp32:esp32:esp32:FlashSize=4M {sketch}"),
    "teensy": os.environ.get("BUILD_TEENSY", CLI + "teensy:avr:teensy41 {sketch}"),
}
QEMU = os.environ.get("QEMU", "qemu-system-xtensa")
NAMES = {"uno": "a simulated Arduino Uno", "esp32": "a simulated ESP32", "verilog": "Icarus Verilog"}
DUMP = """const fs=require("fs"),vm=require("vm"),out={};
for(const g of process.argv.slice(1)){const c={};c.window=c;vm.createContext(c);const load=f=>fs.existsSync(f)&&vm.runInContext(fs.readFileSync(f,"utf8"),c);
load(g+"/guide.js");if(fs.existsSync(g+"/content"))for(const f of fs.readdirSync(g+"/content").sort())load(g+"/content/"+f);load(g+"/lessons.js");load(g+"/outputs.js");
out[g]={guide:c.window.GUIDE,entries:c.window.ENTRIES,outputs:c.window.OUTPUTS||{},tested:c.window.TESTED||{}}}
process.stdout.write(JSON.stringify(out))"""


def run(cmd, cwd=None, timeout=600):
    return subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=timeout)


def build(board, name, code, work):
    """Compile a sketch. Returns (folder with the results, problems)."""
    sketch, out = work / f"sketch_{board}", work / f"out_{board}"
    sketch.mkdir()
    (sketch / f"sketch_{board}.ino").write_text(code, encoding="utf-8")
    (sketch / "secrets.h").write_text('#define WIFI_NAME "name"\n#define WIFI_PASSWORD "password"\n')
    r = run([a.format(sketch=sketch, out=out) for a in shlex.split(BUILD[board])])
    text = r.stdout + r.stderr
    mine = [x for x in text.splitlines() if re.search(rf"sketch_{board}\.(ino|cpp).*(warning|error)", x)]
    if r.returncode:
        return None, text[-1500:]
    return out, "\n".join(mine)


def sim_uno(out, opts):
    r = run(["node", str(ROOT / "tools" / "sim_uno.mjs"), str(next(out.glob("*.ino.hex"))), json.dumps(opts)])
    return r.stdout.rstrip(), r.stderr.strip()


def sim_esp32(out, opts, want=None):
    """Runs in real time. With want, stop as soon as that text has appeared."""
    flash = out / "flash.bin"
    data = next(out.glob("*.merged.bin")).read_bytes()
    flash.write_bytes(data.ljust(4 * 1024 * 1024, b"\xff"))
    log = out / "serial.txt"
    p = subprocess.Popen([QEMU, "-machine", "esp32", "-nographic", "-monitor", "none", "-serial", f"file:{log}",
                          "-drive", f"file={flash},if=mtd,format=raw"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    start = time.time()
    text = ""
    while time.time() - start < opts["seconds"] + 20:
        time.sleep(0.25)
        raw = log.read_text(encoding="utf-8", errors="replace") if log.exists() else ""
        text = re.sub(r"(?s)ets [A-Z][a-z]{2} .*?entry 0x[0-9a-f]+\s*", "", raw.replace("\r", ""))
        if "entry 0x" in raw and want and want in text:
            break
        if "entry 0x" in raw and not want and time.time() - start > opts["seconds"] + 3:
            break
    p.kill()
    p.wait()
    text = "\n".join(x for x in text.split("\n") if not re.match(r"(E|W|I) \(\d+\)|\[ *\d+\]\[", x))
    return text[: text.rfind("\n") + 1].rstrip(), ""


def verilog(code, top, work):
    f = work / "design.sv"
    f.write_text(code + "\n", encoding="utf-8")
    r = run(["iverilog", "-g2012", "-Wall", "-Wno-timescale", "-o", "sim", f.name], cwd=work)
    if r.returncode or r.stderr.strip():
        return None, "iverilog: " + r.stderr
    r = run(["vvp", "sim"], cwd=work, timeout=60)
    out = r.stdout
    if r.returncode or "error:" in out + r.stderr:
        return None, "vvp: " + out + r.stderr
    out = re.sub(r"(?m)^.*\$finish called at.*\n?", "", out).rstrip()
    design = work / "top.sv"                      # everything except the testbench
    design.write_text(re.sub(r"(?s)module tb;.*?endmodule", "", code), encoding="utf-8")
    if shutil.which("verilator"):
        r = run(["verilator", "--lint-only", "-Wall", "-Wno-DECLFILENAME", "--top-module", top, design.name], cwd=work)
        if r.returncode:
            return None, "verilator: " + r.stderr[-1200:]
    if shutil.which("yosys"):
        r = run(["yosys", "-q", "-p", f"read_verilog -sv {design.name}; synth_ice40 -top {top}; select -assert-none t:$_DLATCH_*"], cwd=work)
        if r.returncode:
            return None, "yosys: " + (r.stdout + r.stderr)[-1200:]
    return out, ""


def validate(data):
    ids = {g: {e["id"] for e in d["entries"]} for g, d in data.items()}
    bad = []
    for g, d in data.items():
        lessons = "groups" not in d["guide"]
        cats = [c for grp in d["guide"].get("groups", []) for c in grp["categories"]]
        for e in d["entries"]:
            at = f"{g}/{e['id']}"
            if not lessons and e["cat"] not in cats:
                bad.append(f"{at}: category {e['cat']!r} isn't in guide.js")
            bad += [f"{at}: 'see' points to missing {s}" for s in e.get("see", []) if s not in ids[g]]
            bad += [f"{at}: 'ref' points to missing {r[0]}/{r[1]}" for r in e.get("ref", []) if r[1] not in ids.get(r[0], ())]
            if not e.get("docs"):
                bad.append(f"{at}: no docs link")
        bad += [f"{g}: 'picks' points to missing {p[2]}" for p in d["guide"].get("picks", []) if p[2] not in ids[g]]
    return bad


def refresh():
    """New ?v= tag, so browsers fetch changed files."""
    h = hashlib.sha1()
    for p in sorted(p for p in ROOT.rglob("*") if p.suffix in (".js", ".css") and "node_modules" not in p.parts and ".git" not in p.parts):
        h.update(p.relative_to(ROOT).as_posix().encode() + p.read_bytes())
    for page in [ROOT / "index.html", *ROOT.glob("*/index.html")]:
        t = page.read_text(encoding="utf-8")
        page.write_text(re.sub(r"(\.(?:css|js))\?v=[\w.\-]+", rf"\1?v={h.hexdigest()[:8]}", t), encoding="utf-8")


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    checking = "--check" in sys.argv
    data = json.loads(run(["node", "-e", DUMP, *GUIDES], cwd=ROOT).stdout)
    bad = validate(data)
    have = {"iverilog": shutil.which("iverilog"), "qemu": shutil.which(QEMU), "avr8js": (ROOT / "node_modules" / "avr8js").exists()}
    for b, cmd in BUILD.items():
        have[b] = shutil.which(shlex.split(cmd)[0])
    for k, v in have.items():
        if not v:
            print(f"warning: {k} isn't available, so anything that needs it is skipped")
    count = {"compiled": 0, "run": 0}
    for g, d in data.items():
        if args and g not in args:
            continue
        # keep saved output only for examples that can still be run
        runs = {e["id"] for e in d["entries"] if e.get("sim") or (e.get("lang") or d["guide"]["lang"]) == "verilog"}
        out = {k: v for k, v in d["outputs"].items() if k.split("~")[0] in runs}
        tested = dict(d["tested"])
        for e in d["entries"]:
            for key, code, extra in ((e["id"], e.get("code"), e), (e["id"] + "~solution", e.get("solution"), {**e, "top": e.get("solutionTop", e.get("top"))})):
                if not code or e.get("norun"):
                    continue
                with tempfile.TemporaryDirectory() as td:
                    work, at = pathlib.Path(td), f"{g}/{key}"
                    if (e.get("lang") or d["guide"]["lang"]) == "verilog":
                        if not have["iverilog"]:
                            continue
                        res, err = verilog(code, extra["top"], work)
                        if err:
                            bad.append(f"{at}\n{err}")
                            continue
                        count["run"] += 1
                        results = {"verilog": res}
                    else:
                        results = {}
                        for board in e.get("boards", []):
                            if not have[board]:
                                continue
                            folder, err = build(board, key, code, work)
                            if err:
                                bad.append(f"{at} ({board})\n{err}")
                            if not folder:
                                continue
                            count["compiled"] += 1
                            sim = e.get("solutionSim", e.get("sim")) if key.endswith("~solution") else e.get("sim")
                            if not sim or board == "teensy" or sim.get("only", board) != board:
                                continue
                            if board == "uno" and have["avr8js"]:
                                results["uno"], err = sim_uno(folder, sim)
                            elif board == "esp32" and have["qemu"]:
                                if any(k in sim for k in ("pins", "send", "watch")):
                                    continue            # QEMU can't press buttons
                                results["esp32"], err = sim_esp32(folder, sim, results.get("uno"))
                            if err:
                                bad.append(f"{at} ({board}) {err}")
                            if board in results:
                                if not results[board]:
                                    bad.append(f"{at} ({board}) printed nothing")
                                if re.search(r"Guru Meditation|Backtrace:|assert failed|Rebooting", results[board]):
                                    bad.append(f"{at} ({board}) crashed\n{results.pop(board)[:400]}")
                                elif sim.get("lines"):
                                    results[board] = "\n".join(results[board].split("\n")[:sim["lines"]])
                        count["run"] += len(results)
                        if {"uno", "esp32"} <= set(results) and results["uno"] not in results["esp32"]:
                            if e["id"] != "types":      # the point of that page is that they differ
                                bad.append(f"{at}: the boards print different things\n--- uno\n{results['uno']}\n--- esp32\n{results['esp32']}")
                    if not results:
                        continue
                    first = next(iter(results))
                    if checking and out.get(key) != results[first]:
                        bad.append(f"{at}: output changed\n--- saved\n{out.get(key)}\n--- now\n{results[first]}")
                    out[key], tested[key] = results[first], NAMES[first]
        if not checking:
            order = [k for e in d["entries"] for k in (e["id"], e["id"] + "~solution") if k in out]
            (ROOT / g / "outputs.js").write_text(
                "// Generated by tools/check_code.py from real runs. Do not edit by hand.\n"
                f"window.TESTED = {json.dumps({k: tested.get(k, '') for k in order}, indent=1)};\n"
                f"window.OUTPUTS = {json.dumps({k: out[k] for k in order}, indent=1, ensure_ascii=False)};\n", encoding="utf-8")
    if not checking:
        index = [{"g": g, "id": e["id"], "title": e["title"], "sum": e["sum"], "tags": e.get("tags", []), "cat": e["cat"],
                  "l": e.get("lang") or d["guide"]["lang"], "syn": e.get("syn", [])} for g, d in data.items() if "groups" in d["guide"] for e in d["entries"]]
        (ROOT / "search-index.js").write_text("// Generated by tools/check_code.py. Do not edit by hand.\n"
                                              f"window.SEARCH_INDEX = {json.dumps(index, ensure_ascii=False, separators=(',', ':'))};\n", encoding="utf-8")
        if (ROOT / "index.html").exists():
            refresh()
    for b in bad:
        print("PROBLEM", b)
    print(f"\n{count['compiled']} builds, {count['run']} simulated runs, {len(bad)} problems")
    sys.exit(bool(bad))


if __name__ == "__main__":
    main()
