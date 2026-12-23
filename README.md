# meh.Embedded

A field guide and two beginner courses for programming hardware: Arduino, ESP32, Teensy and FPGAs.

It's a plain static site: no accounts, no servers, nothing to install.

## What's here

| Part | Where |
|---|---|
| Arduino & ESP32 course (8 lessons) | `course/` |
| FPGA & Verilog course (6 lessons, no board needed) | `fpga-course/` |
| Field guide | `basics/` (Arduino code), `esp32/`, `teensy/`, `fpga/`, `buses/` (I2C, SPI, serial, CAN), `wiring/`, `ides/` (IDEs and fixing uploads) |

The home page searches the whole field guide.

## How the code was tested

| Board | What was done |
|---|---|
| Arduino Uno R3 | Compiled with all warnings on (Arduino AVR core 1.8.6). Most were also run in a simulator, avr8js. |
| ESP32 | Compiled with all warnings on (Arduino-ESP32 core 4.0.0). Some were also run in Espressif's QEMU. Wi-Fi, CAN and deep sleep weren't. |
| Teensy 4.1 | Compiled with PJRC's core and libraries. Not run. |
| FPGA | Run in Icarus Verilog 12, checked with Verilator (`-Wall`) and built with Yosys for an iCE40. Not loaded onto a chip. |

**None of it has been tested on physical boards.** Each page says what was done.

## Open it

Double-click `index.html`. It works offline; without a connection you only lose the IBM Plex Mono font. Links to meh.Reference and meh.Tutorials expect them next door (`../mehReference/`, `../mehTutorials/`).

## Publish on GitHub Pages

Push the repository, then go to Settings → Pages → Deploy from a branch → `main`, `/ (root)` → Save. The site appears at https://mehtastable.github.io/mehEmbedded/.

## Add or change things

**A field guide topic:** add an entry to a file in `<guide>/content/`.

| Field | What it is |
|---|---|
| `id`, `title`, `cat`, `tags`, `sum` | URL slug, name, category (listed in the guide's `guide.js`), extra search words, one or two sentences |
| `syn` | Rows of `[code, meaning]`. These also build the cheat sheet and the search |
| `gotchas`, `docs`, `see` | Common mistakes; `[label, url]` links (at least one); related ids |
| `code` | A complete example, in ``String.raw`...` `` |
| `boards` | Which boards to compile it for: `uno`, `esp32`, `teensy` |
| `sim` | Run it in a simulator, for `seconds`. See the options at the top of `tools/sim_uno.mjs`. `only` limits it to one board, `lines` shortens the saved output |
| `top` | Verilog: the module to build |

**A lesson:** the same, in `course/lessons.js` or `fpga-course/lessons.js`, plus `lesson` (its number), `wire` (what to connect), `steps`, `task`, `solution`, and `ref`: `[guide, topic id, title]`.

After a change:

```bash
npm install --no-save avr8js     # once, for the Uno simulator
python3 tools/check_code.py      # compile and run everything, save the output, rebuild search
python3 tools/pages.py           # only after adding or renaming a file or guide
```

`check_code.py` uses whatever it finds: `arduino-cli` with the `arduino:avr`, `esp32:esp32` and `teensy:avr` cores, `qemu-system-xtensa` from Espressif, `iverilog`, `verilator` and `yosys`. Anything missing is skipped, and its saved output is kept.

## Files

- `index.html`, `guides.js`: home page; the list of guides and the site's name and links
- `shared/`: page code from meh.Reference, plus `site.css` and `site-config.js`
- `course-engine/`: page code from meh.Tutorials. `python3 tools/pages.py --engine` gets the current version of both; change it there, not here
- `search-index.js`, `*/outputs.js`: generated; don't edit
- `aether/`, `brand/`: shared styles, backgrounds and logos; don't edit
