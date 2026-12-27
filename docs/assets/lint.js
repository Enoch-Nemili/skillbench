/* skillbench's SKILL.md checks (lint.py and skill.py), in JavaScript. */
(function (root) {
  const KNOWN = new Set(["name", "description", "license", "compatibility", "metadata", "allowed-tools"]), RESERVED = ["anthropic", "claude"];
  const WHEN = /\b(use (it |this( skill)? )?(when|for|to|if|after|before|while)|when (the )?(user|you)|whenever|triggers? (on|when))\b/i, TAG = /<[A-Za-z/][^>]*>/, str = v => typeof v === "string";
  const LINK = /\]\(([^)\s#]+)(?:#[^)]*)?\)/g, RES = /`((?:scripts|references|assets)\/[^`\s]+)`/g, len = s => [...s].length;
  function lint(text, folder, files, yaml) {
    const out = [], add = (code, message, line) => out.push({ code, message, line }), p = parse(text, yaml);
    if (p.error) return [{ code: p.error[0], message: p.error[1], line: 1 }];
    const { fm, body, start } = p; let name = fm.name;
    if (name === undefined || name === null) add("E110", "frontmatter is missing 'name'"); else if (!str(name) || !name) add("E111", "'name' must be a non-empty string"); else {
      if (len(name) > 64) add("E111", `'name' is ${len(name)} chars (max 64)`); name = name.normalize("NFKC");
      if (name !== name.toLowerCase() || !/^[\p{L}\p{N}-]*$/u.test(name)) add("E111", `'name' '${name}' may only use lowercase letters, digits and hyphens`);
      if (name.startsWith("-") || name.endsWith("-") || name.includes("--")) add("E111", `'name' '${name}' can't start or end with '-' or contain '--'`);
      if (name !== folder.normalize("NFKC")) add("E112", `'name' '${name}' must match its folder name '${folder}'`);
      if (RESERVED.some(w => name.includes(w))) add("W206", "'name' contains a reserved word (anthropic, claude); Claude's platforms reject it");
    }
    const d = fm.description;
    if (d === undefined || d === null) add("E120", "frontmatter is missing 'description'"); else if (!str(d) || !d.trim()) add("E120", "'description' must be a non-empty string"); else {
      if (len(d) > 1024) add("E121", `'description' is ${len(d)} chars (max 1024)`);
      if (len(d.trim()) < 50) add("W204", `'description' is only ${len(d.trim())} chars; agents pick skills from this text alone, so say what it does and when to use it`);
      if (!WHEN.test(d)) add("W203", "'description' doesn't say when to use the skill (e.g. 'Use when the user asks to ...')");
      if (TAG.test(d)) add("W207", "'description' contains XML/HTML tags");
    }
    for (const k of Object.keys(fm).filter(k => !KNOWN.has(k)).sort()) add("E104", `unknown frontmatter field '${k}' (put custom data under 'metadata')`);
    if ("license" in fm && !str(fm.license)) add("E132", "'license' must be a string");
    if ("compatibility" in fm) { const v = fm.compatibility; if (!str(v) || !v.trim()) add("E130", "'compatibility' must be a non-empty string"); else if (len(v) > 500) add("E130", `'compatibility' is ${len(v)} chars (max 500)`); }
    if ("metadata" in fm) { const v = fm.metadata; if (!v || typeof v !== "object" || Array.isArray(v)) add("E131", "'metadata' must be a mapping of keys to values"); else if (!Object.values(v).every(str)) add("W210", "'metadata' values should be strings; quote numbers and booleans (version: \"1.0\") so every YAML loader reads them the same way"); }
    if ("allowed-tools" in fm && !str(fm["allowed-tools"])) add("E133", "'allowed-tools' must be a space-separated string");
    if (!body.trim()) { add("W208", "SKILL.md has no instructions after the frontmatter"); return out; }
    const lines = body.split("\n").length - (body.endsWith("\n") ? 1 : 0), tokens = Math.floor(len(body) / 4);
    if (lines > 500) add("W201", `body is ${lines} lines (keep under 500; move detail into references/ so it loads only when needed)`);
    if (tokens > 5000) add("W202", `body is ~${tokens} tokens (keep under 5000); it is loaded into context every time the skill runs`);
    body.split("\n").forEach((l, i) => { const t = [...[...l.matchAll(LINK)].map(m => m[1]), ...[...l.matchAll(RES)].map(m => m[1])]; for (const x of new Set(t)) {
      if (x.includes("://") || x.startsWith("mailto:") || x.startsWith("/")) continue; const path = []; let outside = false; for (const p of x.split("/")) { if (p === "..") { if (!path.length) outside = true; path.pop(); } else if (p && p !== ".") path.push(p); }
      if (outside) add("W209", `reference '${x}' points outside the skill folder`, start + i); else if (!files.includes(path.join("/"))) add("W205", `referenced file '${x}' does not exist`, start + i); } });
    return out;
  }
  function parse(text, yaml) {
    text = text.replace(/^\ufeff/, ""); const m = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
    if (!m) return { error: ["E101", "SKILL.md must start with YAML frontmatter between two '---' lines"] };
    let fm; try { fm = yaml.load(m[1]); } catch (e) { return { error: ["E102", `frontmatter is not valid YAML: ${e.reason || e.message}`] }; }
    if (!fm || typeof fm !== "object" || Array.isArray(fm)) return { error: ["E102", "frontmatter must be a YAML mapping (key: value pairs)"] };
    return { fm, body: text.slice(m[0].length), start: m[0].split("\n").length };
  }
  root.SB = { lint };
})(typeof window === "undefined" ? module.exports : window);
