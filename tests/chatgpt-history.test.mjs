import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const script = fileURLToPath(new URL("../scripts/collect-chatgpt-history.mjs", import.meta.url));
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });

function fixture(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "briefing-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const write = (name, chats) => fs.writeFileSync(path.join(dir, name), JSON.stringify(chats));
  return { dir, write };
}

function node(text, parent = null, days = 1, role = "user") {
  return { parent, message: {
    create_time: Date.now() / 1000 - days * 86400, author: { role },
    content: { content_type: "text", parts: [text] }
  } };
}

function chat(mapping) {
  return { title: "Private title", current_node: "current", mapping };
}

test("uses only recent visible user text from the selected path", t => {
  const { dir, write } = fixture(t);
  const current = node("关注日元汇率", "answer", 0.5);
  current.message.content.content_type = "multimodal_text";
  current.message.content.parts.push({ asset_pointer: "Private attachment" });
  const hidden = node("Private instruction", "old");
  hidden.message.metadata = { is_visually_hidden_from_conversation: true };
  write("conversations.json", [chat({
    old: node("Private old", null, 30),
    hidden,
    abandoned: node("Private discarded", "hidden"),
    question: node("AI 芯片", "hidden", 2),
    answer: node("Private answer", "question", 1, "assistant"),
    current
  })]);
  write("account.json", [chat({ current: node("Private account") })]);
  const r = run(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.doesNotMatch(r.stdout, /Private/);
  assert.match(r.stdout, /日元汇率[\s\S]+AI 芯片/);
  const recent = run(dir, "--days", "1");
  assert.equal(recent.status, 0, recent.stderr);
  assert.match(recent.stdout, /日元汇率/);
  assert.doesNotMatch(recent.stdout, /AI 芯片/);
});

test("reads shards, handles cycles, deduplicates and masks common sensitive strings", t => {
  const { dir, write } = fixture(t);
  const text = 'new GPU a@example.com sk-test0123456789 https://private.test/a?q=x 密码：隐私 "token":"sensitive"';
  write("conversations-001.json", [chat({ current: node(text, "current") })]);
  write("conversations_2.json", [chat({ current: node(text, null, 3) }), chat({current: node("science")})]);
  const r = run(dir);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.match(/new GPU/g).length, 1);
  assert.match(r.stdout, /science/);
  assert.doesNotMatch(r.stdout, /example|012345|private|隐私|sensitive/);
});

test("limits output, writes UTF-8, never overwrites an existing file", t => {
  const { dir, write } = fixture(t);
  write("conversations.json", [chat({ current: node("市场".repeat(200)) })]);
  const out = path.join(dir, "notes.md");
  const input = path.join(dir, "conversations.json");
  const r = run(input, "--max-chars", "150", "--out", out);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, "");
  const result = fs.readFileSync(out, "utf8");
  assert.ok(result.length <= 150);
  assert.match(result, /市场.*…\n\[More messages omitted/);
  assert.notEqual(run(input, "--out", out).status, 0);
  assert.equal(fs.readFileSync(out, "utf8"), result);
});

test("fails closed on unsupported formats, missing history and invalid options", t => {
  const { dir, write } = fixture(t);
  for (const data of [{}, [], [{ mapping: { current: node("Private orphan") } }],
    [chat({ current: node("Private future", null, -1) })]]) {
    write("conversations.json", data);
    const r = run(dir);
    assert.notEqual(r.status, 0);
    assert.equal(r.stdout, "");
    assert.doesNotMatch(r.stderr, /Private/);
  }
  write("conversations.json", [chat({ current: node("example") })]);
  for (const args of [["--days", "0"], ["--max-chars", "NaN"], ["--days"], ["--all"]]) {
    assert.notEqual(run(dir, ...args).status, 0);
  }
});
