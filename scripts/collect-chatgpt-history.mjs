#!/usr/bin/env node
// Local, opt-in extraction from an unzipped ChatGPT export. No titles, assistant
// responses, metadata, attachments or account files are included in the output.
import fs from "node:fs";
import path from "node:path";

const usage = "Usage: node scripts/collect-chatgpt-history.mjs <conversations.json or directory> [--days 21] [--max-chars 20000] [--out activity.md]";

function readOptions([input, ...args]) {
  if (!input || input.startsWith("-")) throw Error(usage);
  const options = { input, days: 21, max: 20000 };
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i], value = args[i + 1];
    if (!value || value.startsWith("--")) throw Error(usage);
    if (key === "--out") options.out = value;
    else if (key === "--days" || key === "--max-chars") {
      const n = Number(value);
      if (!Number.isSafeInteger(n) || n < (key === "--days" ? 1 : 100)) throw Error(usage);
      options[key === "--days" ? "days" : "max"] = n;
    } else throw Error(usage);
  }
  return options;
}

function exportFiles(input) {
  if (fs.statSync(input).isDirectory()) {
    const files = fs.readdirSync(input, { withFileTypes: true })
      .filter(f => f.isFile() && /^conversations(?:[-_]\d+)?\.json$/i.test(f.name))
      .map(f => path.join(input, f.name)).sort();
    if (!files.length) throw Error("No conversations JSON found. Unzip the export first.");
    return files;
  }
  if (!/\.json$/i.test(input)) throw Error("Select an extracted conversations JSON file.");
  return [input];
}

// An edit or retry leaves alternate branches in the mapping. Walk only the
// selected path so discarded prompts do not slip back into the extract.
function* selectedMessages({ mapping, current_node }) {
  if (!mapping || typeof mapping !== "object" || !current_node) return;
  const visited = new Set();
  let id = current_node;
  while (id && !visited.has(id) && Object.hasOwn(mapping, id)) {
    visited.add(id);
    const node = mapping[id];
    const msg = node?.message;
    if (msg?.author?.role === "user" && !msg.metadata?.is_visually_hidden_from_conversation &&
        ["text", "multimodal_text"].includes(msg.content?.content_type) &&
        Array.isArray(msg.content.parts)) yield msg;
    id = node?.parent;
  }
}

function excerpt(parts) {
  const text = parts.filter(p => typeof p === "string").join(" ")
    .replace(/https?:\/\/\S+/gi, "[url]")
    .replace(/[\w.+-]{1,64}@[\w-]+\.[\w.-]+/g, "[email]")
    .replace(/\b(?:sk|pk|rk|ghp|gho|github_pat|xox[abp]|AKIA)[-_A-Za-z0-9]{12,}/g, "[key]")
    .replace(/\b[a-f0-9]{32,}\b/gi, "[hex]")
    .replace(/\bBearer\s+\S+/gi, "[key]")
    .replace(/(?:\b(?:api[_-]?key|password|token|secret)\b|密码|密钥)["']?\s*[:=：]\s*(?:"[^"]*"|'[^']*'|\S+)/gi, "[secret]")
    .replace(/\s+/g, " ").trim();
  return text.length > 300 ? text.slice(0, 299).replace(/[\uD800-\uDBFF]$/, "") + "…" : text;
}

function collect({ input, days, max }) {
  const now = Date.now(), since = now - days * 86400000;
  const latest = new Map();
  let skipped = 0;
  for (const file of exportFiles(input)) {
    let chats;
    try { chats = JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "")); }
    catch { throw Error("Cannot read conversations JSON. Check the export and encoding."); }
    if (!Array.isArray(chats)) throw Error("Expected an array of ChatGPT conversations.");
    for (const chat of chats) {
      if (!chat?.mapping?.[chat.current_node]) { skipped++; continue; }
      for (const msg of selectedMessages(chat)) {
        if (!Number.isFinite(msg.create_time)) continue;
        const t = msg.create_time * 1000;
        if (!Number.isFinite(t) || t < since || t > now) continue;
        const text = excerpt(msg.content.parts);
        if (text && t > (latest.get(text) || 0)) latest.set(text, t);
      }
    }
  }
  if (skipped) console.error("Skipped chats without a selected branch:", skipped);
  const lines = [...latest].sort((a, b) => b[1] - a[1]);
  if (!lines.length) throw Error("No recent user text found. Check the export format and --days.");
  let result = "# ChatGPT activity (UTC, last " + days + " days)\n\n";
  const cut = "[More messages omitted.]\n";
  for (const [index, [text, t]] of lines.entries()) {
    const line = "- " + new Date(t).toISOString() + " " + text + "\n";
    const reserve = index < lines.length - 1 ? cut.length : 0;
    if (result.length + line.length + reserve > max) {
      const room = max - result.length - cut.length;
      if (room > 30) result += line.slice(0, room - 2).replace(/[\uD800-\uDBFF]$/, "") + "…\n";
      result += cut;
      break;
    }
    result += line;
  }
  return result;
}

try {
  const options = readOptions(process.argv.slice(2));
  const result = collect(options);
  if (options.out) fs.writeFileSync(options.out, result, { flag: "wx", mode: 0o600 });
  else process.stdout.write(result);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
