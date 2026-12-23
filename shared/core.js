// Shared by every page: header, Appearance menu, small helpers.
// The page sets <body data-root=".." data-guide="python">; root is the path back to the repo's top folder.
// Another site can reuse these files by setting window.SITE_INFO in its guides.js (name, logo, links, question...).
window.MT = (function () {
  const root = document.body.dataset.root || ".", guide = document.body.dataset.guide || "";
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };
  const OWN = Object.assign({ name: "meh.Reference", logo: "brand/meh-reference-lockup-dark.svg", width: 210, question: "What do you need to look up", example: "Try: git undo commit   vim replace   python read file",
    links: [["Search", "index.html"], ["Guides", "index.html#guides"], ["Compare", "index.html#compare"]] }, window.SITE_INFO);
  const LANG = {
    arduino: { name: "Arduino sketch", hl: "cpp", ext: "ino" }, verilog: { name: "SystemVerilog", hl: "verilog", ext: "sv" }, tcl: { name: "Constraints", hl: "tcl" },
    python: { name: "Python", hl: "python", ext: "py" }, c: { name: "C", hl: "c", ext: "c" },
    cpp: { name: "C++", hl: "cpp", ext: "cpp" }, java: { name: "Java", hl: "java", ext: "java" },
    bash: { name: "Bash", hl: "bash", ext: "sh" }, powershell: { name: "PowerShell", hl: "powershell" }, cmd: { name: "Batch file", hl: "dos" },
    sql: { name: "SQL", hl: "sql" }, yaml: { name: "YAML", hl: "yaml" }, ini: { name: "Config file", hl: "ini" },
    vim: { name: "vimrc", hl: "vim" }, dockerfile: { name: "Dockerfile", hl: "dockerfile" }, text: { name: "Text", hl: "plaintext", ext: "txt" },
  };

  document.body.insertAdjacentHTML("afterbegin", `
  <header class="topbar">
    <button id="menu-btn" class="icon-btn" aria-label="Toggle menu"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
    <a class="brand-lockup" href="${root}/index.html" aria-label="${OWN.name} home"><img src="${root}/${OWN.logo}" alt="${OWN.name}" width="${OWN.width}" height="38"></a>
    <div class="topbar-right">
      ${OWN.links.map(([label, url]) => `<a class="top-link" href="${root}/${url}">${esc(label)}</a>`).join("")}
      <a class="top-link wide" href="https://mehtastable.github.io/">mehtastable ↗</a>
      <div class="appearance">
        <button class="theme-btn" id="appearanceBtn" type="button" aria-expanded="false" aria-controls="appearancePanel" title="Theme and background">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/></svg><span>Appearance</span></button>
        <div class="appearance-panel" id="appearancePanel" hidden>
          <label>Theme<select id="themeSelect"></select></label><label>Background<select id="bgSelect"></select></label>
          <label>Intensity<select id="intensitySelect"></select></label><label>Style<select id="lookSelect"><option value="terminal">Terminal</option><option value="classic">Classic</option></select></label><label>Code color<select id="codeColorSelect"><option value="aether">Aether Code (by meaning)</option>${["orange", "amber", "green", "teal", "blue", "violet", "cyan"].map(c => `<option value="${c}">${c[0].toUpperCase() + c.slice(1)}</option>`).join("")}</select></label><button type="button" class="reset" id="appearanceReset">Reset to default</button>
        </div>
      </div>
    </div>
  </header>`);

  // ── Appearance: same logic and "appearance" storage key as mehtastable.github.io and meh.DataScience ──
  (function () {
    const CAT = window.AETHER_CATALOG || {}, SITE = window.SITE_CONFIG || {};
    const THEMES = CAT.themes || [{ id: "midnight", label: "Midnight", bg: "deep-space" }];
    const BACKGROUNDS = (CAT.backgrounds || [{ id: "recommended", label: "Match theme" }]).slice();
    BACKGROUNDS.splice(1, 0, { id: "random", label: "Random each visit" });
    const INTENSITIES = CAT.intensities || [{ id: "balanced", label: "Balanced" }];
    const DEFAULTS = Object.assign({ theme: "midnight", background: "recommended", intensity: "balanced" }, CAT.defaults || {},
      SITE.defaultBackground ? { background: SITE.defaultBackground } : {}, SITE.defaultIntensity ? { intensity: SITE.defaultIntensity } : {});
    const d = document.documentElement.dataset;
    let saved = {};
    try { saved = JSON.parse(store.get("appearance") || "{}") || {}; } catch {}
    let state = { ...DEFAULTS, ...saved };
    if (!saved.theme && d.aetherTheme && THEMES.some(t => t.id === d.aetherTheme)) state.theme = d.aetherTheme;
    if (!THEMES.some(t => t.id === state.theme)) state.theme = DEFAULTS.theme;
    if (!BACKGROUNDS.some(b => b.id === state.background)) state.background = DEFAULTS.background;
    if (!INTENSITIES.some(i => i.id === state.intensity)) state.intensity = DEFAULTS.intensity;
    function apply(save, reshuffle, override) {
      const theme = THEMES.find(t => t.id === (override || state.theme)) || THEMES[0];
      d.aetherTheme = d.atmosphereTheme = theme.id;
      d.atmosphereBackground = window.aetherResolveBackground ? window.aetherResolveBackground(state.background, theme, reshuffle)
        : (/recommended|random/.test(state.background) ? theme.bg : state.background);
      d.atmosphereIntensity = state.intensity;
      d.scheme = theme.scheme || (/light/.test(theme.label || "") ? "light" : "dark");
      if (save) store.set("appearance", JSON.stringify(state));
    }
    function fill(select, items, value) {
      let parent = select;
      for (const it of items) {
        if (it.group) { parent = document.createElement("optgroup"); parent.label = it.group; select.appendChild(parent); continue; }
        parent.appendChild(new Option(it.label, it.id, false, it.id === value));
      }
      select.value = value;
    }
    const T = $("#themeSelect"), B = $("#bgSelect"), I = $("#intensitySelect");
    fill(T, THEMES, state.theme); fill(B, BACKGROUNDS, state.background); fill(I, INTENSITIES, state.intensity);
    T.onchange = () => { state.theme = T.value; apply(true); };
    B.onchange = () => { state.background = B.value; apply(true, state.background === "random"); };
    I.onchange = () => { state.intensity = I.value; apply(true); };
    const C = $("#codeColorSelect");   // this site only, so it isn't part of the shared "appearance" setting
    C.value = d.codeColor;
    const K = $("#lookSelect"); K.value = d.look;
    K.onchange = () => { d.look = K.value; store.set("mehref-look", K.value); };
    C.onchange = () => { d.codeColor = C.value; store.set("mehref-code-color", C.value); };
    $("#appearanceReset").onclick = () => {
      d.codeColor = C.value = SITE.defaultCodeColor || "aether";
      d.look = K.value = SITE.defaultLook || "terminal";
      try { localStorage.removeItem("mehref-code-color"); localStorage.removeItem("mehref-look"); } catch {}
      state = { ...DEFAULTS }; T.value = state.theme; B.value = state.background; I.value = state.intensity;
      try { localStorage.removeItem("appearance"); } catch {}
      apply(false);
    };
    const btn = $("#appearanceBtn"), panel = $("#appearancePanel");
    const setOpen = open => { panel.hidden = !open; btn.setAttribute("aria-expanded", open); };
    btn.onclick = e => { e.stopPropagation(); setOpen(panel.hidden); };
    document.addEventListener("click", e => { if (!panel.hidden && !panel.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) { setOpen(false); btn.focus(); } });
    // Paper is white: print in Daylight, then go back to the visitor's theme.
    addEventListener("beforeprint", () => apply(false, false, "daylight"));
    addEventListener("afterprint", () => apply(false));
    apply(false);
  })();

  async function copy(text, btn) {
    const old = btn.textContent;
    try { await navigator.clipboard.writeText(text); btn.textContent = "Copied ✓"; }
    catch { btn.textContent = "Select and press ⌘/Ctrl+C"; }
    setTimeout(() => (btn.textContent = old), 1600);
  }
  const codeHTML = (code, lang, list) => AetherCode.html(code, /^(bash|powershell|cmd|text)$/.test(lang) ? lang : LANG[lang]?.hl || lang, list);
  function highlight(scope) { scope.querySelectorAll("pre code[data-lang]").forEach(c => (c.innerHTML = codeHTML(c.textContent, c.dataset.lang))); }

  // Every search word must appear somewhere; matches in the title come first, then tags.
  function search(items, q) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    const score = e => {
      const title = e.title.toLowerCase(), tags = (e.tags || []).join(" ").toLowerCase(), hay = (e.hay || "").toLowerCase();
      let s = 0;
      for (const w of words) {
        if (title.split(/[^a-z0-9+#]+/).includes(w)) s += 12; else if (title.includes(w)) s += 8;
        else if (tags.includes(w)) s += 5; else if (hay.includes(w)) s += 1; else return 0;
      }
      return s;
    };
    return items.map((e, i) => [score(e), i, e]).filter(x => x[0]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[2]);
  }

  // The line at the bottom of the page in the Terminal style. Returns a function that updates it.
  function statusLine() {
    document.body.insertAdjacentHTML("beforeend", `<footer class="status-line" aria-hidden="true"></footer>`);
    const el = $(".status-line");
    return (where, what, keys) => (el.innerHTML = `<b>${esc(where)}</b><span class="what">${esc(what)}</span><span class="keys">${keys.map(([k, v]) => `<span><kbd>${esc(k)}</kbd> ${esc(v)}</span>`).join("")}</span>`);
  }
  return { OWN, statusLine, codeHTML, $, esc, store, root, guide, LANG, copy, highlight, search };
})();
