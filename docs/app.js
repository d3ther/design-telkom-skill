(function () {
  "use strict";
  const G = window.HarnessGuide;
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  $('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue("--foundation-primary-500").trim();
  const storageKey = "inaproc-guide-v1";
  let state = { tool: "claude", checks: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (saved && typeof saved === "object") {
      state.tool = typeof saved.tool === "string" && Object.hasOwn(G.tools, saved.tool) ? saved.tool : "claude";
      if (saved.checks && typeof saved.checks === "object") state.checks = saved.checks;
    }
  } catch { /* Storage may be unavailable on file:// or private browsing. */ }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { /* The guide still works without persistence. */ }
  }
  let feedbackTimer;
  function announce(message) {
    const feedback = $("#feedback");
    clearTimeout(feedbackTimer);
    feedback.textContent = message;
    feedback.hidden = false;
    feedbackTimer = setTimeout(() => { feedback.hidden = true; }, 4500);
  }

  const titles = { overview: "Panduan cepat", setup: "Instalasi workspace", figma: "Hubungkan Figma", prompt: "Buat prompt", rules: "Aturan desain", skills: "Daftar skill", faq: "Pertanyaan umum" };
  $(".skip-link").addEventListener("click", (event) => {
    event.preventDefault();
    $("#main").focus();
  });
  function closeMenu() {
    $("#sidebar").classList.remove("is-open");
    $("#menu-toggle").setAttribute("aria-expanded", "false");
    $("#menu-toggle").setAttribute("aria-label", "Buka menu panduan");
  }
  function route({ focus = true } = {}) {
    const requested = window.location.hash.slice(1);
    const view = Object.hasOwn(titles, requested) ? requested : "overview";
    $$("[data-view]").forEach((section) => { section.hidden = section.dataset.view !== view; });
    $$(".nav-link").forEach((link) => {
      if (link.hash === `#${view}`) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    $("#breadcrumb-current").textContent = titles[view];
    document.title = `${titles[view]} · Design Harness`;
    closeMenu();
    if (focus) {
      const heading = $(`[data-view="${view}"] h1`);
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }
  window.addEventListener("hashchange", () => route());
  $("#menu-toggle").addEventListener("click", () => {
    const open = $("#sidebar").classList.toggle("is-open");
    $("#menu-toggle").setAttribute("aria-expanded", String(open));
    $("#menu-toggle").setAttribute("aria-label", open ? "Tutup menu panduan" : "Buka menu panduan");
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && $("#sidebar").classList.contains("is-open")) {
      closeMenu();
      $("#menu-toggle").focus();
    }
  });

  function updateProgress() {
    $$("[data-check]").forEach((input) => { input.checked = state.checks[input.dataset.check] === true; });
    const total = $$("[data-check]").filter((input) => input.checked).length;
    $("#progress-count").textContent = `${total} dari 4`;
    $("#setup-progress").value = total;
    $("#setup-progress").textContent = `${total} dari 4`;
  }
  $$("[data-check]").forEach((input) => input.addEventListener("change", () => {
    state.checks[input.dataset.check] = input.checked;
    save();
    updateProgress();
    announce(`Checklist diperbarui: ${$("#progress-count").textContent} siap digunakan.`);
  }));
  $("#reset-progress").addEventListener("click", () => {
    state.checks = {};
    save(); updateProgress();
    announce("Checklist diatur ulang. Pilihan tool tetap disimpan.");
  });

  function updateInstallation() {
    const target = $('input[name="target"]:checked').value;
    const shell = $("#shell-select").value;
    $("#install-command").textContent = G.installationCommands({ target, shell });
    $("#install-help").textContent = target === "harness"
      ? "Setelah selesai, buka folder design-telkom-skill di tool pilihan Anda."
      : "Ganti repo-tujuan dengan folder proyek Anda. Jalankan installer dari folder hasil clone, lalu buka repo tujuan. Salin juga playbook prompts/ui-build-from-prd.md ke repo tujuan.";
  }
  function updateTool() {
    const tool = G.tools[state.tool];
    $$("[data-tool-select]").forEach((select) => { select.value = state.tool; });
    $("#adapter-name").textContent = tool.name;
    $("#adapter-files").replaceChildren(...tool.files.map((file) => {
      const li = document.createElement("li");
      const code = document.createElement("code");
      code.textContent = file;
      li.append(code);
      return li;
    }));
    $("#mcp-config").textContent = G.mcpConfig(state.tool);
    $("#mcp-format").textContent = state.tool === "codex" ? "Contoh konfigurasi TOML" : "Contoh konfigurasi JSON";
    $("#mcp-location").textContent = state.tool === "codex"
      ? "Gabungkan contoh ini pada konfigurasi MCP Codex Anda. File .mcp.json yang disalin installer tidak otomatis menjadi konfigurasi Codex."
      : ["claude", "cursor", "copilot"].includes(state.tool)
        ? `File adapter: ${tool.mcp}. Periksa pengaturan server MCP di ${tool.name}, lalu autentikasi.`
        : `Tambahkan server HTTP dengan endpoint di bawah melalui ${tool.mcp.toLowerCase()}. JSON ini contoh struktur umum; sesuaikan dengan format client Anda.`;
    updateInstallation();
  }
  $$("[data-tool-select]").forEach((select) => select.addEventListener("change", () => {
    state.tool = select.value; save(); updateTool();
  }));
  $("#shell-select").addEventListener("change", updateInstallation);
  $$('input[name="target"]').forEach((input) => input.addEventListener("change", updateInstallation));

  function promptValues() {
    const data = new FormData($("#prompt-form"));
    return { mode: data.get("mode"), playground: data.get("playground"), prd: data.get("prd"), reference: data.get("reference"), frame: data.get("frame"), preserve: data.has("preserve") };
  }
  function validateUrl(input, error) {
    const valid = G.isFigmaUrl(input.value);
    error.hidden = valid;
    if (valid) input.removeAttribute("aria-invalid");
    else input.setAttribute("aria-invalid", "true");
    return valid;
  }
  function validatePrompt() {
    const first = validateUrl($("#playground"), $("#playground-error"));
    const second = validateUrl($("#reference"), $("#reference-error"));
    if (!first) $("#playground").focus();
    else if (!second) $("#reference").focus();
    return first && second;
  }
  function updatePrompt() {
    const values = promptValues();
    $("#frame-field").hidden = values.mode !== "iterate";
    $("#preserve-field").hidden = values.mode === "review";
    $("#prompt-output").textContent = G.buildPrompt(values);
    const missing = [values.playground.trim(), values.prd.trim(), ...(values.mode === "iterate" ? [values.frame.trim()] : [])].filter((value) => !value).length;
    const valid = G.isFigmaUrl(values.playground) && G.isFigmaUrl(values.reference);
    $("#prompt-status").textContent = !valid ? "Periksa tautan" : missing ? `Template · ${missing} belum diisi` : "Draf siap disalin";
    for (const [input, error] of [[$("#playground"), $("#playground-error")], [$("#reference"), $("#reference-error")]]) {
      if (input.hasAttribute("aria-invalid")) validateUrl(input, error);
    }
  }
  $("#prompt-form").addEventListener("input", updatePrompt);
  $("#prompt-form").addEventListener("change", updatePrompt);
  $("#prompt-form").addEventListener("submit", (event) => { event.preventDefault(); validatePrompt(); });
  $("#playground").addEventListener("blur", () => validateUrl($("#playground"), $("#playground-error")));
  $("#reference").addEventListener("blur", () => validateUrl($("#reference"), $("#reference-error")));

  function renderSkills() {
    const matches = G.filterSkills($("#skill-search").value);
    $("#skill-count").textContent = `${matches.length} skill`;
    $("#skill-empty").hidden = matches.length !== 0;
    $("#skill-list").replaceChildren(...matches.map((skill) => {
      const row = document.createElement("article");
      row.className = "skill-row";
      const copy = document.createElement("div");
      const title = document.createElement("h2");
      const link = document.createElement("a");
      link.href = `${G.repo}/blob/master/${skill.path}`;
      link.target = "_blank"; link.rel = "noopener noreferrer";
      link.textContent = skill.id;
      link.setAttribute("aria-label", `Baca ${skill.id} di GitHub (tab baru)`);
      title.append(link);
      const description = document.createElement("p");
      description.textContent = `${skill.title}. ${skill.description}`;
      const path = document.createElement("code");
      path.textContent = skill.path;
      copy.append(title, description, path);
      const button = document.createElement("button");
      button.className = "copy-button";
      button.dataset.copyText = skill.path;
      button.textContent = "Salin path";
      button.setAttribute("aria-label", `Salin path ${skill.id}`);
      row.append(copy, button);
      return row;
    }));
  }
  $("#skill-search").addEventListener("input", renderSkills);
  $("#clear-search").addEventListener("click", () => {
    $("#skill-search").value = ""; renderSkills(); $("#skill-search").focus();
  });

  const copyDialog = $("#copy-dialog");
  $("#close-copy").addEventListener("click", () => copyDialog.close());
  document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-copy], [data-copy-text]");
    if (!button) return;
    if (button.hasAttribute("data-validate-prompt") && !validatePrompt()) {
      announce("Periksa tautan Figma sebelum menyalin prompt.");
      return;
    }
    const text = button.hasAttribute("data-copy-text") ? button.dataset.copyText : document.getElementById(button.dataset.copy).textContent;
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(text);
      announce(button.dataset.copy === "prompt-output" ? "Prompt disalin. Tempel ke agent di workspace Anda." : "Teks disalin.");
    } catch {
      $("#manual-copy").value = text;
      copyDialog.showModal();
      $("#manual-copy").focus();
      $("#manual-copy").select();
    }
  });

  route({ focus: false });
  updateProgress();
  updateTool();
  updatePrompt();
  renderSkills();
})();
