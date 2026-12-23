// Guide engine: the cheat sheet (a guide's first page), topic pages, sidebar and search.
// A guide supplies window.GUIDE (guide.js), window.ENTRIES (content/*.js) and window.OUTPUTS (outputs.js, generated).
(function () {
  const { $, esc, store, root, OWN, LANG, copy, highlight, codeHTML } = MT;
  const G = window.GUIDE, OUT = window.OUTPUTS || {}, VERS = window.TOOLCHAIN || {}, TESTED = window.TESTED || {};
  const BOARDS = { uno: "Uno", esp32: "ESP32", teensy: "Teensy 4.1" };
  const CATS = G.groups.flatMap(g => g.categories);
  const ENTRIES = CATS.flatMap(c => window.ENTRIES.filter(e => e.cat === c));
  const byId = Object.fromEntries(ENTRIES.map(e => [e.id, e]));
  const langOf = e => e.lang || G.lang;
  ENTRIES.forEach(e => (e.hay = [e.cat, e.sum, ...(e.syn || []).flat()].join(" ")));

  $("#app").innerHTML = `<div class="layout">
    <aside id="sidebar" class="sidebar">
      <select id="guide-pick" aria-label="Go to another guide">${GUIDES.filter(g => !g.status).map(g => `<option value="${g.id}"${g.id === G.id ? " selected" : ""}>${esc(g.name)}</option>`).join("")}</select>
      <div class="search-wrap"><input id="search" type="search" placeholder="Search ${esc(G.name)}  ( / )" autocomplete="off" aria-label="Search ${esc(G.name)}"></div><nav id="nav" aria-label="Topics"></nav></aside>
    <main id="main" class="main" tabindex="-1"></main></div>`;
  const nav = $("#nav"), main = $("#main"), search = $("#search"), sidebar = $("#sidebar");
  $("#menu-btn").onclick = () => sidebar.classList.toggle("open");
  $("#guide-pick").onchange = e => (location.href = `${root}/${e.target.value}/index.html`);
  addEventListener("pageshow", () => ($("#guide-pick").value = G.id));   // after the browser's Back button
  const hashId = () => decodeURIComponent(location.hash.replace(/^#\/?/, ""));

  function renderNav() {
    const q = search.value.trim(), cur = hashId();
    const link = e => `<a class="nav-link${e.id === cur ? " active" : ""}" href="#${e.id}">${esc(e.title)}</a>`;
    const hits = q ? MT.search(ENTRIES, q) : [];
    nav.innerHTML = q ? hits.map(link).join("") || `<div class="nav-empty">No matches for “${esc(q)}”. <a href="${root}/index.html#q=${encodeURIComponent(q)}">Search every guide</a></div>`
      : `<a class="nav-link nav-feature${byId[cur] ? "" : " active"}" href="#">Cheat sheet</a>` + G.groups.map(g => `<div class="nav-sec"><h2>${esc(g.name)}</h2>${ENTRIES.filter(e => g.categories.includes(e.cat)).map(link).join("")}</div>`).join("");
  }
  search.addEventListener("input", renderNav);
  search.addEventListener("keydown", ev => {
    if (ev.key === "Enter") { const f = nav.querySelector(".nav-link:not(.nav-feature)"); if (f) { location.hash = f.getAttribute("href"); search.blur(); } }
    if (ev.key === "Escape") { search.value = ""; renderNav(); search.blur(); }
  });
  document.addEventListener("keydown", ev => {
    if (!ev.metaKey && !ev.ctrlKey && !ev.altKey && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) {
      if (ev.key === "g") { location.href = `${root}/index.html`; return; }
      const links = main.querySelectorAll(".pager a"), to = ev.key === "[" ? [...links].find(a => a.textContent.startsWith("←")) : ev.key === "]" ? [...links].find(a => a.textContent.startsWith("Next")) : null;
      if (to) { to.click(); return; }
    }
    if (ev.key !== "/" || ev.metaKey || ev.ctrlKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) return;
    ev.preventDefault(); const box = $("#sheet-q") || search; box.focus(); box.select();
  });

  const list = items => `<ul class="clean">${items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>`;
  const rows = e => (r => r.map(([k, v]) => `<tr><td><code>${codeHTML(k, /^(ini|yaml|dockerfile|vim)$/.test(langOf(e)) && G.lang !== "sql" ? G.lang : langOf(e), true)}</code></td><td>${esc(v)}</td></tr>`).join(""))(e.rows || e.syn);
  // Click any piece of syntax to copy it.
  main.addEventListener("click", ev => {
    const c = ev.target.closest("td > code");
    if (!c || String(getSelection())) return;
    navigator.clipboard?.writeText(c.textContent).then(() => { c.classList.add("copied"); setTimeout(() => c.classList.remove("copied"), 900); }, () => {});
  });

  function renderEntry(e) {
    const i = ENTRIES.indexOf(e), prev = ENTRIES[i - 1], next = ENTRIES[i + 1], L = LANG[langOf(e)], tested = e.id in OUT;
    main.innerHTML = `<article>
      <div class="crumbs"><a href="#">${esc(G.name)}</a><span class="sep">/</span><span>${esc(e.cat)}</span>
        ${G.id === "cpp" && /^c(pp)?$/.test(langOf(e)) ? `<em class="badge std">${L.name}</em>` : ""}${e.std ? `<em class="badge std">${esc(e.std)}</em>` : ""}${(e.boards || []).map(b => `<em class="badge std">${BOARDS[b]}</em>`).join("")}</div>
      <h1>${esc(e.title)}</h1><p class="summary">${esc(e.sum)}</p>
      ${e.when?.length ? `<section class="sec sec-when"><h2>When to use</h2><div class="when-box">${list(e.when)}</div></section>` : ""}
      ${e.syn?.length ? `<section class="sec sec-params"><h2>Syntax</h2><table class="params">${rows(e)}</table></section>` : ""}
      ${e.gotchas?.length ? `<section class="sec sec-gotchas"><h2>Gotchas</h2><div class="callout">${list(e.gotchas)}</div></section>` : ""}
      ${e.code ? `<section class="sec sec-code"><h2>Example</h2>
        <div class="code-wrap"><div class="code-bar"><span>${L.name}</span><button class="copy-btn" type="button">Copy</button></div><pre><code data-lang="${langOf(e)}">${esc(e.code)}</code></pre></div>
        ${e.norun ? `<p class="how">Not tested here: ${esc(e.norun[0].toLowerCase() + e.norun.slice(1))}</p>` : e.boards && !tested ? `<p class="how">Compiled for ${e.boards.map(b => BOARDS[b]).join(" and ")}, but not run.</p>` : ""}</section>` : ""}
      ${tested ? `<section class="sec sec-output"><h2>Output</h2><pre class="out">${esc(OUT[e.id] || "(no output)")}</pre><p class="how">From a real run with ${esc(TESTED[e.id] || VERS[langOf(e)]?.version || "")}.</p></section>` : ""}
      ${e.docs?.length ? `<section class="sec sec-docs"><h2>Docs &amp; sources</h2><ul class="docs">${e.docs.map(([l, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)} ↗</a></li>`).join("")}</ul></section>` : ""}
      ${e.see?.length ? `<p class="see">See also: ${e.see.map(s => `<a href="#${s}">${esc(byId[s].title)}</a>`).join(" · ")}</p>` : ""}
      <nav class="pager" aria-label="Previous and next"><span>${prev ? `<a href="#${prev.id}"><small>← Previous</small>${esc(prev.title)}</a>` : ""}</span><span style="text-align:right">${next ? `<a href="#${next.id}"><small>Next →</small>${esc(next.title)}</a>` : ""}</span></nav>
    </article>`;
    highlight(main);
    const btn = main.querySelector(".copy-btn"); if (btn) btn.onclick = () => copy(e.code, btn);
    document.title = `${e.title} · ${G.name} · ${OWN.name}`;
  }

  function renderSheet() {
    main.innerHTML = `<div class="sheet"><h1>${esc(G.name)}</h1><p class="summary">${esc(G.intro)}</p>
      <div class="sheet-tools"><input type="search" id="sheet-q" placeholder="Filter this sheet  ( / )" autocomplete="off" aria-label="Filter this sheet"><button class="btn ghost" id="sheet-print" type="button">Print or save as PDF</button></div>
      <p class="hint">Click any code to copy it. Click a heading for ${G.picks.length ? "examples and common mistakes" : "more"}.</p>
      <div id="sheet-body"></div>
      <section class="picks-wrap"><h2>Which one should I use?</h2><div class="scroll"><table class="guide picks"><tr><th>You need</th><th>Reach for</th><th>Why</th></tr>${G.picks.map(([need, use, id, why]) => `<tr><td>${esc(need)}</td><td data-l="Reach for"><a href="#${id}">${esc(use)}</a></td><td data-l="Why">${esc(why)}</td></tr>`).join("")}</table></div></section>
      <p class="footnote">${esc(G.footnote)}</p></div>`;
    const draw = () => {
      const words = $("#sheet-q").value.toLowerCase().split(/\s+/).filter(Boolean);
      const hit = (e, r) => { const t = [e.title, ...(e.tags || []), ...r].join(" ").toLowerCase(); return words.every(w => t.includes(w)); };
      $("#sheet-body").innerHTML = G.groups.map(g => {
        const cards = ENTRIES.filter(e => g.categories.includes(e.cat) && e.syn?.length).map(e => {
          const r = e.syn.filter(x => hit(e, x));
          return r.length ? `<section class="sheet-card"><h3><a href="#${e.id}">${esc(e.title)}</a></h3><table>${rows({ ...e, rows: r })}</table></section>` : "";
        }).join("");
        return cards ? `<h2 class="sheet-group">${esc(g.name)}</h2><div class="sheet-cols">${cards}</div>` : "";
      }).join("") || `<p class="nav-empty">Nothing here matches. <a href="${root}/index.html#q=${encodeURIComponent($("#sheet-q").value)}">Search every guide</a></p>`;
    };
    $("#sheet-q").oninput = draw; $("#sheet-print").onclick = () => print(); draw();
    document.title = `${G.name} · ${OWN.name}`;
  }

  // tmux-style line at the bottom: where you are, and the keys that work here
  const line = MT.statusLine();
  function route() {
    const e = byId[hashId()];
    e ? renderEntry(e) : renderSheet();
    renderNav();
    line(G.name, e ? e.title : "cheat sheet", e ? [["/", "search"], ["[ ]", "previous, next"], ["g", "all guides"]] : [["/", "filter"], ["click", "copy"], ["g", "all guides"]]);
    main.scrollTop = 0; main.focus({ preventScroll: true }); sidebar.classList.remove("open");
    nav.querySelector(".nav-link.active")?.scrollIntoView({ block: "nearest" });
  }
  addEventListener("hashchange", route); route();
})();
