#!/usr/bin/env node
// Collect what you have been working on with Claude Code, as raw material for an interest profile.
// Reads ~/.claude/projects/*/*.jsonl (local transcripts), plus each project's CLAUDE.md / README.md.
//
// Usage: node collect-history.mjs [--days 21] [--max-chars 80000]
// Output (stdout, Markdown): per project, its intro file excerpt, session titles, your requests and
// end-of-turn recaps. Emails, URLs with query strings and key-like strings are redacted; names of people and
// companies are NOT removed, so whoever writes the profile must leave them out.
// Nothing leaves your machine: this script only reads local files and prints.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

// Exit quietly when the reader stops early (e.g. piped into `head`).
process.stdout.on("error", (e) => { if (e.code === "EPIPE") process.exit(0); throw e; });

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? Number(args[i + 1]) : def;
};
const DAYS = opt("days", 21);
const MAX = opt("max-chars", 80000);
const since = new Date(Date.now() - DAYS * 864e5);
const root = path.join(os.homedir(), ".claude", "projects");

if (!fs.existsSync(root)) {
  console.log(`No Claude Code transcripts found at ${root}.`);
  process.exit(0);
}

const clip = (s, n) => (s.length > n ? s.slice(0, n) + "…" : s);
const redact = (s) =>
  s
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[email]")
    .replace(/\b(sk|pk|rk|ghp|gho|github_pat|xox[abp]|AKIA)[-_A-Za-z0-9]{12,}/g, "[key]")
    .replace(/\b[A-Fa-f0-9]{32,}\b/g, "[hex]")
    .replace(/(https?:\/\/[^\s?#]+)[?#]\S*/g, "$1");
const clean = (s) =>
  s
    .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "")
    .replace(/<[a-z-]+-(event|activity|context|notification)[^>]*>[\s\S]*?<\/[a-z-]+>/g, "")
    .replace(/<command-[a-z-]+>[\s\S]*?<\/command-[a-z-]+>/g, "")
    .replace(/<pasted_content[\s\S]*?<\/pasted_content[^>]*>/g, "[pasted text]")
    .replace(/\[Image[^\]]*\]/g, "[image]")
    .replace(/\s+/g, " ")
    .trim();
// Messages written by tools or automation rather than typed by the user, e.g. <scheduled-task …>, <tool-use-id>.
const AUTOMATED = /^<[a-z][\w-]*[\s>]/;
const SKIP = ["Tool loaded", "[Request interrupted", "<task-notification>", "This session is being continued", "<side-sessions-event>", "Caveat:"];

function userText(msg) {
  const c = msg?.content;
  if (typeof c === "string") return c;
  if (Array.isArray(c)) {
    if (c.some((p) => p.type === "tool_result")) return "";
    return c.filter((p) => p.type === "text").map((p) => p.text).join(" ");
  }
  return "";
}

function intro(cwd) {
  for (const name of ["CLAUDE.md", "README.md", "readme.md"]) {
    const f = cwd && path.join(cwd, name);
    try {
      if (f && fs.statSync(f).isFile()) return `${name}: ${clip(clean(fs.readFileSync(f, "utf8")), 1200)}`;
    } catch {}
  }
  return "";
}

const projects = [];
for (const proj of fs.readdirSync(root)) {
  const dir = path.join(root, proj);
  let st;
  try { st = fs.statSync(dir); } catch { continue; }
  if (!st.isDirectory()) continue;
  let cwd = "";
  let latest = 0;
  const sessions = [];
  const seen = new Set(); // resumed or forked sessions repeat earlier messages
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".jsonl"))) {
    const file = path.join(dir, f);
    if (fs.statSync(file).mtime < since) continue;
    let title = "";
    const asks = [];
    const recaps = [];
    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
      if (!line) continue;
      let o;
      try { o = JSON.parse(line); } catch { continue; }
      if (o.cwd && !cwd) cwd = o.cwd;
      if (o.type === "custom-title" && o.customTitle) title = o.customTitle;
      if (o.type === "summary" && o.summary && !title) title = o.summary;
      if (!o.timestamp) continue;
      const t = new Date(o.timestamp);
      if (t < since) continue;
      latest = Math.max(latest, +t);
      if (o.type === "user" && !o.isMeta && !o.isSidechain) {
        const txt = clean(userText(o.message));
        if (txt && !AUTOMATED.test(txt) && !SKIP.some((p) => txt.startsWith(p)) && !seen.has(txt)) {
          seen.add(txt);
          asks.push(clip(redact(txt), 300));
        }
      }
      if (o.type === "assistant" && Array.isArray(o.message?.content)) {
        for (const p of o.message.content) {
          if (p.type === "tool_use" && /wrap_up$/.test(p.name || "") && p.input?.recap && !seen.has(p.input.recap)) {
            seen.add(p.input.recap);
            recaps.push(clip(redact(p.input.recap), 300));
          }
        }
      }
    }
    if (asks.length || recaps.length) sessions.push({ title: redact(title), asks, recaps });
  }
  if (sessions.length) projects.push({ name: cwd ? path.basename(cwd) : proj, cwd, latest, sessions });
}

projects.sort((a, b) => b.latest - a.latest);
let out = `# Claude Code activity, last ${DAYS} days\n\n`;
if (!projects.length) out += "No conversations in this period.\n";
for (const p of projects) {
  let block = `## Project: ${p.name}\n`;
  const i = intro(p.cwd);
  if (i) block += `${redact(i)}\n`;
  for (const s of p.sessions) {
    block += `\n### Session: ${s.title || "(untitled)"}\n`;
    for (const a of s.asks) block += `- asked: ${a}\n`;
    for (const r of s.recaps) block += `- result: ${r}\n`;
  }
  // Share the budget between projects so one busy project cannot crowd out the rest.
  const budget = Math.floor(MAX / projects.length);
  if (block.length > budget) block = clip(block, budget) + `\n(…more in this project, cut to fit)`;
  out += block + "\n\n";
}
process.stdout.write(out);
