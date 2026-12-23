// Home page: search across every guide (search-index.js, generated), the guide list, and the Compare page
// (compare.js for programming languages, shells.js for command lines).
(function () {
  const { $, esc, store, OWN, LANG, highlight, copy, codeHTML } = MT;
  const GUIDES = window.GUIDES, INDEX = window.SEARCH_INDEX || [], CMP = window.COMPARE || [], SH = window.SHELLS || [];
  const LIVE = GUIDES.filter(g => !g.status), nameOf = Object.fromEntries(LIVE.map(g => [g.id, g.name]));
  $("#app").innerHTML = `<div class="layout no-side"><main id="main" class="main" tabindex="-1"></main></div>`;
  $("#menu-btn").remove();
  const main = $("#main");
  const SHELL_NAMES = ["Bash", "PowerShell", "Command Prompt"];
  // C and C++ share a guide, so their rows say which one they are. Everything else is labeled with its guide.
  const label = e => (e.g === "cpp" ? LANG[e.l]?.name : nameOf[e.g]) || nameOf[e.g];
  INDEX.forEach(e => (e.hay = [e.g, label(e), e.cat, e.sum, ...e.syn.flat()].join(" ")));

  // ── Quick lookup: finds single syntax rows, so the answer shows up without opening a page ──
  const split = t => t.toLowerCase().split(/[^a-z0-9+#]+/);
  const row = (code, what, title, tags, where, tag, href, lang) => ({ lang, code, what, tag, href, name: title, row: (code + " " + what).toLowerCase(), head: split(title), title: (title + " " + tags).toLowerCase(), where: split(where) });
  const ROWS = [
    ...INDEX.flatMap(e => e.syn.map(([code, what]) => row(code, what, e.title, (e.tags || []).join(" "), `${e.g} ${label(e)}`, label(e), `${e.g}/index.html#${e.id}`, /^(ini|yaml|dockerfile|vim)$/.test(e.l) ? (e.g === "vim" ? "text" : "bash") : e.l))),
    ...SH.flatMap(([task, ...cmds]) => cmds.map((c, i) => c.startsWith("(") && i ? null : row(c, task + ".", "Shell phrasebook", "", ["bash", "powershell", "cmd command prompt windows"][i], SHELL_NAMES[i], "#compare/shells", ["bash", "powershell", "cmd"][i]))).filter(Boolean),
  ];
  // Short words such as "c" or "in" must match a whole word; longer ones can match part of one ("sort" finds "sorted").
  const has = (text, w) => w.length > 2 ? text.includes(w) : text.split(/[^a-z0-9+#]+/).includes(w);
  // Words that mean the same thing here. A synonym counts for less than the word you typed. Add groups freely.
  const SAME = ["descending reverse reversed reverseorder largest -rn", "duplicates duplicate unique distinct dedupe", "delete remove erase drop rm discard", "list array vector arraylist",
    "map dict dictionary hashmap hash", "append add push", "length size len count", "print output echo println printf", "function method def", "join concat concatenate combine",
    "convert parse cast", "loop for while iterate", "error exception errors exceptions", "thread threads parallel concurrent", "null none nullptr nullopt optional missing", "random rand", "copy clone duplicate cp",
    "search find grep", "quit exit close leave", "kill stop end terminate taskkill", "undo revert discard", "zip compress archive tar", "unzip extract", "address ip", "folder directory dir folders subfolders", "replace substitute sub sed", "uppercase upper toupper", "lowercase lower tolower", "time date datetime clock", "sleep wait pause", "lambda anonymous", "substring slice substr"].concat(OWN.same || []).map(g => g.split(" "));
  const alike = w => [...new Set(SAME.filter(g => g.includes(w)).flat())].filter(x => x !== w);
  const FILLER = new Set("a an the to of is it in on for with do does how i my me what whats where which who and or from use using get".split(" "));
  function lookup(q) {
    let words = q.toLowerCase().replace(/['’?]/g, "").split(/\s+/).filter(Boolean);
    const real = words.filter(w => !FILLER.has(w));
    if (real.length) words = real;                       // "whats using a port" searches for "port"
    const find = skip => {
      const out = [];
      ROWS.forEach((r, i) => {
        const own = split(r.row);
        let score = 0, hit = false, missed = 0;
        for (const w of words) {
          if (r.where.includes(w)) { score += 3; continue; }
          if (own.includes(w)) { score += 10; hit = true; }
          else if (w.length > 2 && r.row.includes(w)) { score += 6; hit = true; }
          else if (alike(w).some(x => x.startsWith("-") ? r.row.includes(x) : own.includes(x))) { score += 5; hit = true; }
          else if (has(r.title, w)) { score += 2; hit = true; }
          else if (alike(w).some(x => has(r.title, x))) { score += 1; hit = true; }
          else if (++missed > skip) return;
          if (r.head.some(h => h === w || h === w + "s" || h + "s" === w)) score += 3;   // the topic itself is about this word
        }
        if (hit && missed < words.length) out.push([score - missed * 8, i, r]);
      });
      return out.sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[2]);
    };
    const exact = find(0);
    return exact.length || words.length < 2 ? exact : find(1);   // nothing has every word: allow one to be missing
  }
  const card = g => `<a class="guide-tile" href="${g.status === "external" ? esc(g.url) : `${g.id}/index.html`}"><span class="glyph" aria-hidden="true">${esc(g.glyph)}</span><span><b>${esc(g.name)}${g.status === "external" ? " ↗" : ""}</b><small>${esc(g.desc)}</small></span></a>`;

  function home(q = "", at = "") {
    const groups = [...new Set(GUIDES.filter(g => g.group).map(g => g.group))], planned = GUIDES.filter(g => g.status === "planned");
    main.innerHTML = `<div class="home"><section class="hero hero-hub"><h1>${esc(OWN.question)}<i>?</i></h1>
        <div class="hub-search"><input id="hub-q" type="search" placeholder="${esc(OWN.example)}" autocomplete="off" spellcheck="false" aria-label="Search every guide" value="${esc(q)}"></div></section>
      <div class="hits" id="hits" aria-live="polite"></div>
      <div id="guides">${groups.map(n => `<h2>${esc(n)}</h2><div class="tile-grid">${GUIDES.filter(g => g.group === n).map(card).join("")}</div>`).join("")}</div>
      ${(OWN.tiles || []).map(([title, tiles]) => `<h2>${esc(title)}</h2><div class="tile-grid">${tiles.map(([glyph, name, desc, url]) => `<a class="guide-tile" href="${url}"><span class="glyph" aria-hidden="true">${esc(glyph)}</span><span><b>${esc(name)}</b><small>${esc(desc)}</small></span></a>`).join("")}</div>`).join("")}
      ${CMP.length ? `<h2>Side by side</h2><div class="tile-grid">
        <a class="guide-tile" href="#compare/shells"><span class="glyph" aria-hidden="true">⇄</span><span><b>Shell phrasebook</b><small>Bash, PowerShell and Command Prompt</small></span></a>
        <a class="guide-tile" href="#compare"><span class="glyph" aria-hidden="true">⇄</span><span><b>Languages compared</b><small>The same task in Python, C, C++, Java and Bash</small></span></a></div>` : ""}
      ${planned.length ? `<p class="footnote">Planned: ${planned.map(g => esc(g.name)).join(", ")}.</p>` : ""}</div>`;
    const input = $("#hub-q");
    let all = false;
    let draw = () => {
      const v = input.value.trim(), rows = v ? lookup(v) : [], pages = v ? MT.search(INDEX, v.replace(/['’?]/g, "").split(/\s+/).filter((w, _, all) => all.length < 2 || !FILLER.has(w.toLowerCase())).join(" ") || v).slice(0, 6) : [], shown = all ? rows : rows.slice(0, 12);
      const tasks = v ? CMP.filter(t => v.toLowerCase().split(/\s+/).every(w => has((t.title + " " + t.note).toLowerCase(), w))).slice(0, 3) : [];
      $("#hits").innerHTML = !v ? "" : !rows.length && !pages.length && !tasks.length ? `<p class="nav-empty">No matches for “${esc(v)}”. Try fewer or simpler words.</p>` :
        (rows.length ? `<table class="quick">${shown.map((r, i) => `<tr><td class="ql">${esc(r.tag)}</td><td class="qc"><code>${codeHTML(r.code, r.lang, true)}</code></td><td>${esc(r.what)} <a href="${r.href}">${esc(r.name)}</a></td><td class="qb"><button type="button" data-row="${i}" aria-label="Copy this code">Copy</button></td></tr>`).join("")}</table>` : "") +
        (rows.length > shown.length ? `<button class="btn ghost more" type="button">Show all ${rows.length}</button>` : "") +
        (pages.length || tasks.length ? `<p class="hit-pages">Full pages: ${[...tasks.map(t => `<a href="#compare/${t.id}">${esc(t.title)} (compared)</a>`), ...pages.map(e => `<a href="${e.g}/index.html#${e.id}">${esc(e.title)} (${esc(label(e))})</a>`)].join("")}</p>` : "");
      $("#hits").querySelectorAll("[data-row]").forEach(b => b.onclick = () => copy(shown[b.dataset.row].code, b));
      const more = $("#hits .more"); if (more) more.onclick = () => { all = true; draw(); };
    };
    // The search stays in the address, so Back and bookmarks work.
    input.oninput = () => { all = false; draw(); history.replaceState(null, "", input.value.trim() ? "#q=" + encodeURIComponent(input.value.trim()) : location.pathname + location.search); };
    // Arrow keys pick a result, Enter copies it, Shift+Enter opens its page.
    let at_ = 0;
    const pick = n => { const r = $("#hits").querySelectorAll(".quick tr"); if (!r.length) return; at_ = (n + r.length) % r.length; r.forEach((x, i) => x.classList.toggle("on", i === at_)); r[at_].scrollIntoView({ block: "nearest" }); };
    const draw0 = draw; draw = () => { draw0(); at_ = 0; pick(0); };
    input.onkeydown = e => {
      const cur = $("#hits .quick tr.on");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); pick(at_ + (e.key === "ArrowDown" ? 1 : -1)); }
      else if (e.key === "Enter") { const t = e.shiftKey || !cur ? (cur || $("#hits")).querySelector("a") : cur.querySelector("button"); t?.click(); }
      else if (e.key === "Escape") { input.value = ""; input.oninput(); }
    };
    draw();
    if (!at && matchMedia("(pointer: fine)").matches) input.focus({ preventScroll: true });   // ready to type, without popping up a phone keyboard
    if (at) $("#" + at)?.scrollIntoView(); else main.scrollTop = 0;
    document.title = OWN.name;
  }

  const LANGS = ["python", "c", "cpp", "java", "bash"];
  let on = (() => { try { const v = JSON.parse(store.get("mehref-compare")).filter(l => LANGS.includes(l)); return v.length ? v : LANGS.slice(); } catch { return LANGS.slice(); } })();
  const block = (l, code) => `<div class="code-wrap"><div class="code-bar"><span>${LANG[l].name}</span><button class="copy-btn" type="button">Copy</button></div><pre><code data-lang="${l}">${esc(code)}</code></pre></div>`;
  const tabs = cur => `<div class="tabs2"><a href="#compare"${cur === "langs" ? ' aria-current="page"' : ""}>Languages</a><a href="#compare/shells"${cur === "shells" ? ' aria-current="page"' : ""}>Shell phrasebook</a></div>`;

  function shells() {
    main.innerHTML = `<div class="compare"><h1>Shell phrasebook</h1>${tabs("shells")}
      <p class="summary">The same task in three command lines. Bash also covers Zsh, the default on macOS, where sed -i needs an extra '' after it.</p>
      <div class="sheet-tools"><input type="search" id="sh-q" placeholder="Filter" autocomplete="off" aria-label="Filter"></div>
      <div class="scroll"><table class="phrase"><thead><tr><th>Task</th>${SHELL_NAMES.map(n => `<th>${n}</th>`).join("")}</tr></thead><tbody></tbody></table></div></div>`;
    const draw = () => { const w = $("#sh-q").value.toLowerCase().split(/\s+/).filter(Boolean);
      main.querySelector("tbody").innerHTML = SH.filter(r => w.every(x => r.join(" ").toLowerCase().includes(x))).map(([t, ...c]) => `<tr><th scope="row">${esc(t)}</th>${c.map((x, i) => `<td data-l="${SHELL_NAMES[i]}">${/^\(\w+ /.test(x) && i ? `<span class="none">${esc(x)}</span>` : `<code>${codeHTML(x, ["bash", "powershell", "cmd"][i], true)}</code>`}</td>`).join("")}</tr>`).join(""); };
    $("#sh-q").oninput = draw; draw(); document.title = "Shell phrasebook · meh.Reference";
  }

  function compare(at) {
    main.innerHTML = `<div class="compare"><h1>Languages compared</h1>${tabs("langs")}
      <p class="summary">The same task in each language. The usual imports and <code>main</code> are left out to keep them short.</p>
      <div class="langs" role="group" aria-label="Languages">${LANGS.map(l => `<button type="button" data-l="${l}" aria-pressed="${on.includes(l)}">${LANG[l].name}</button>`).join("")}</div>
      ${CMP.map(t => `<section class="cmp" id="cmp-${t.id}"><h2>${esc(t.title)}</h2><p>${esc(t.note)}</p><div class="cmp-grid">${LANGS.filter(l => on.includes(l) && t[l]).map(l => block(l, [].concat(t[l]).join("\n\n"))).join("")}</div></section>`).join("")}</div>`;
    main.querySelectorAll(".langs button").forEach(b => b.onclick = () => {
      const l = b.dataset.l, top = main.scrollTop;
      on = on.includes(l) ? (on.length > 1 ? on.filter(x => x !== l) : on) : [...on, l];
      store.set("mehref-compare", JSON.stringify(on)); compare(); main.scrollTop = top; main.querySelector(`[data-l="${l}"]`).focus({ preventScroll: true });
    });
    main.querySelectorAll(".copy-btn").forEach(b => b.onclick = () => copy(b.closest(".code-wrap").querySelector("pre").textContent, b));
    highlight(main); document.title = "Languages compared · meh.Reference";
    if (at) document.getElementById("cmp-" + at)?.scrollIntoView();
  }

  main.addEventListener("click", ev => {   // click any phrasebook command to copy it
    const c = ev.target.closest(".phrase td > code");
    if (c && !String(getSelection())) navigator.clipboard?.writeText(c.textContent).then(() => { c.classList.add("copied"); setTimeout(() => c.classList.remove("copied"), 900); }, () => {});
  });
  document.addEventListener("keydown", ev => { if (ev.key === "g" && !ev.metaKey && !ev.ctrlKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) location.hash = ""; const box = $("#hub-q") || $("#sh-q"); if (ev.key === "/" && box && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) { ev.preventDefault(); box.focus(); } });
  const line = MT.statusLine();
  function route() {
    const [h, id] = location.hash.slice(1).split("/");
    main.scrollTop = 0;
    line(h === "compare" ? "Compare" : "Search", h === "compare" ? (id === "shells" ? "shells" : "languages") : `${LIVE.length} guides, ${ROWS.length} entries`, h === "compare" ? [["/", "filter"], ["click", "copy"], ["g", "all guides"]] : [["↑ ↓", "choose"], ["Enter", "copy"], ["Shift+Enter", "open"], ["Esc", "clear"]]);
    if (h === "compare" && CMP.length) id === "shells" ? shells() : compare(id);
    else home(h.startsWith("q=") ? decodeURIComponent(location.hash.slice(3)) : "", h === "guides" ? h : "");
  }
  addEventListener("hashchange", route); route();
})();
