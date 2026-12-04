/* Pure guide data and prompt generation. Shared by the browser and Node tests. */
(function (root) {
  "use strict";
  const repo = "https://github.com/d3ther/design-telkom-skill";
  const tools = {
    claude: { name: "Claude Code", files: ["CLAUDE.md", ".claude/skills/inaproc-design-system/SKILL.md"], mcp: ".mcp.json" },
    codex: { name: "Codex CLI", files: ["AGENTS.md"], mcp: "Konfigurasi MCP pada Codex" },
    cursor: { name: "Cursor", files: [".cursor/rules/inaproc-design-system.mdc"], mcp: ".cursor/mcp.json" },
    copilot: { name: "GitHub Copilot", files: [".github/copilot-instructions.md"], mcp: ".vscode/mcp.json" },
    gemini: { name: "Gemini CLI", files: ["GEMINI.md"], mcp: "Konfigurasi MCP pada Gemini" },
    windsurf: { name: "Windsurf", files: [".windsurfrules"], mcp: "Pengaturan MCP pada Windsurf" },
    cline: { name: "Cline", files: [".clinerules"], mcp: "Pengaturan MCP pada Cline" },
    other: { name: "Tool lainnya", files: ["design-system.md"], mcp: "Pengaturan MCP pada tool Anda" },
  };
  const skills = [
    ["build-design", "Bangun UI dari Figma atau gambar", "Memetakan desain ke token dan komponen proyek."],
    ["better-interface", "Review interface menyeluruh", "Menggabungkan temuan lintas disiplin menjadi satu laporan."],
    ["better-accessibility", "Periksa aksesibilitas", "Keyboard, fokus, semantik, formulir, dan screen reader."],
    ["better-layout", "Rapikan struktur dan responsivitas", "Pengelompokan, alignment, urutan baca, dan ruang untuk teks."],
    ["better-writing", "Tulis copy interface", "Label, instruksi, error, dan konsistensi istilah."],
    ["better-typography", "Periksa tipografi", "Skala teks, wrapping, truncation, dan keterbacaan."],
    ["better-colors", "Periksa sistem warna", "Token semantik, pemakaian warna, dan pengukuran kontras."],
    ["better-ui", "Poles detail visual", "Surface, radius, shadow, alignment optis, dan ikon."],
    ["better-motion", "Rancang motion yang berguna", "Timing, transisi, dan dukungan reduced motion."],
    ["interface-review", "Review perubahan atau branch", "Review dengan scope perubahan; panggil secara eksplisit."],
  ].map(([id, title, description]) => ({ id, title, description, path: `skills/${id}/SKILL.md` }));

  function installationCommands({ target = "harness", shell = "powershell" } = {}) {
    const path = shell === "powershell" ? '"..\\repo-tujuan"' : '"../repo-tujuan"';
    return [
      `git clone ${repo}.git`,
      "cd design-telkom-skill",
      `node design-system/install.mjs ${target === "team" ? path : "."}`,
    ].join("\n");
  }
  function mcpConfig(tool) {
    if (tool === "codex") return '[mcp_servers.figma]\nurl = "https://mcp.figma.com/mcp"';
    return JSON.stringify({
      [tool === "copilot" ? "servers" : "mcpServers"]: {
        figma: { type: "http", url: "https://mcp.figma.com/mcp" },
      },
    }, null, 2);
  }
  function isFigmaUrl(value) {
    if (!value.trim()) return true; // Empty fields deliberately produce template placeholders.
    try {
      const url = new URL(value);
      return url.protocol === "https:" && ["figma.com", "www.figma.com"].includes(url.hostname)
        && /^\/design\/[^/]+/.test(url.pathname) && /^\d+[-:]\d+$/.test(url.searchParams.get("node-id") || "");
    } catch { return false; }
  }
  function buildPrompt({ mode = "build", playground = "", prd = "", reference = "", frame = "", preserve = true } = {}) {
    const lines = ["Baca dan jalankan `prompts/ui-build-from-prd.md`."];
    if (mode === "review") lines.push("Mode review. Jangan edit apa pun; laporkan temuan dan rekomendasi.");
    lines.push(`Playground: ${playground.trim() || "<tautan Figma ke frame kerja>"}`);
    if (mode === "iterate") lines.push(`Lanjutkan frame "${frame.trim() || "<nama frame>"}". Ubah hanya bagian yang dijelaskan dalam AC.`);
    lines.push(`PRD / AC:\n${prd.trim() || "<tautan PRD atau tulis acceptance criteria>"}`);
    if (reference.trim()) lines.push(`Referensi pola visual: ${reference.trim()}`);
    if (preserve && mode !== "review") lines.push("Pertahankan frame dan konten lain yang tidak diminta berubah. Edit hanya di playground, bukan master library.");
    return lines.join("\n\n");
  }
  function filterSkills(query = "") {
    const needle = query.trim().toLocaleLowerCase("id");
    return skills.filter((skill) => `${skill.id} ${skill.title} ${skill.description}`.toLocaleLowerCase("id").includes(needle));
  }
  root.HarnessGuide = { repo, tools, skills, installationCommands, mcpConfig, isFigmaUrl, buildPrompt, filterSkills };
})(globalThis);
