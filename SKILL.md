---
name: daily-briefing
description: A personal morning news briefing that knows what you care about. Builds an interest profile from your Claude Code conversation history, then writes a sourced daily briefing that mixes news relevant to your work with stories that broaden your view; can run on a schedule and publish a page where you chat with Claude about the issue. Use when the user asks for a daily briefing, news digest or morning brief, wants to set one up or schedule it, wants today's issue, or wants to refresh or edit their interest profile.
---

# Daily briefing

Three jobs. Work out which one the user wants:

- **Setup** (first time, or "set up my daily briefing"): build the profile, show it, write today's issue, offer a schedule and the chat page.
- **Run** ("today's briefing", or a scheduled run): write today's issue from the existing profile.
- **Refresh profile** ("update my interests", or the weekly scheduled run): bring the profile up to date with recent history, so hooks from finished projects fade out and new work shows up, keeping the user's own edits.

Everything lives in a data folder, `~/.daily-briefing/` unless the user names another:

```
~/.daily-briefing/
  profile.md             the interest profile (the user may edit it)
  profile-history/       earlier versions, one per refresh
  config.json            {"page": {"slug": "...", "url": "..."}}  (only once the chat page exists)
  briefings/YYYY-MM-DD.md
```

`SKILL_DIR` below means the folder this file is in.

## 1. Build or refresh the profile

1. Run `node SKILL_DIR/scripts/collect-history.mjs --days 21` and read the output. It lists, per project, the project's CLAUDE.md/README excerpt, session titles, what the user asked and what got done. It only reads local files.
2. Also use what you already know about the user from memory or this conversation.
3. Write `profile.md` following `SKILL_DIR/templates/profile.md`. What makes a briefing feel personal is in that template's notes; follow them closely:
   - Two layers: **core** (their work) and **broaden** (fields next to it and plain general interest). A briefing with only the core layer is narrow; one with only general news is noise.
   - **Concrete hooks**, not categories. Not "interested in AI" but "sells on-prem GPU servers priced in USD, so watches NVIDIA supply, export controls and the USD/JPY rate". Each hook should tell a searcher what to look for and tell a reader why it matters.
   - Write topics only. Never put client or colleague names, email contents, prices from private quotes, internal figures, credentials or anything the user would not want in a web search query.
   - End every hook you write with `(seen YYYY-MM-DD)`, today's date. Lines in the "Who the reader is" and "Leave out" sections and the header fields carry no date.
4. On refresh, start from the current `profile.md` and go line by line:
   - **A hook with a date** (yours): if the history shows the topic is still active, move the date to today; you may sharpen the wording. If not, leave the date alone, and once it is more than 6 weeks old, remove the line.
   - **A line without a date** (the user's own, or one they edited and stripped the date from): never remove or reword it. If nothing in the history relates to it, keep it and list it as possibly stale.
   - **New work** in the history that no line covers: add a hook, dated today.
   - Also update "Who the reader is" if their role has visibly changed.
   - Save, then copy the previous version to `profile-history/YYYY-MM-DD.md` so a bad refresh can be undone.
   - In your reply, list what you added, what you removed (and when each was last seen), and the user's own lines that look stale, asking whether to keep them.
5. Show the profile to the user and ask them to correct it before the first issue. On a scheduled refresh nobody is there: write it and list the changes in your reply.

## 2. Write today's issue

1. Read `profile.md` (and `config.json` if there is one). Write in the profile's language.
2. Time window: from 08:00 on the previous working day, in the profile's timezone, to now (on Monday, from Friday 08:00). Convert each story's publish time to that timezone; a story that broke last evening in another timezone counts. Only items **published** in that window; check each publish date.
3. Search widely and in parallel, in every language the profile lists, covering each core hook and each broaden area. Put the month and year in your queries and use the freshest search mode you have (with Claude Code's WebSearch, `mode: "extended"` when plain results come back old): ordinary searches often return last year's pages. Prefer primary sources and established outlets; use web fetch to read a story when the snippet is not enough.
4. Read the previous issue or two in `briefings/`. Leave out stories already covered there unless something new happened; then write what changed.
5. Choose. The bar is "would this person be glad to have known this today?". Include an item that is off their usual path when it is significant or genuinely interesting. No fixed count: write as many as clear the bar, and leave out a section that has nothing that day. Never pad.
6. Every item needs a source link you actually found. Never invent facts, numbers, quotes or links; if unsure, leave it out. Numbers, dates and prices as the source gives them.
7. Write in the format of `SKILL_DIR/templates/briefing-format.md`, exactly (the chat page parses it).
8. Save to `briefings/YYYY-MM-DD.md` and put the full text in your reply.
9. If `config.json` has a page, publish the new issue to it (section 4).

Read only: besides the data folder (and the page), change no files and send nothing anywhere.

## 3. Schedule it

Offer this after the first issue.

Two tasks, offered together: the daily issue, and a weekly profile refresh that runs before Monday's issue. Without the refresh the profile freezes on the day it was made, and hooks from finished projects keep pulling in news the user no longer needs.

- **Claude desktop app** (scheduled-tasks tools available):
  - Daily, weekday mornings (for example `30 8 * * 1-5`): "Use the daily-briefing skill to write today's issue (data folder: <path>)."
  - Weekly, Monday half an hour earlier (for example `0 8 * * 1`): "Use the daily-briefing skill to refresh my profile (data folder: <path>)."
  Tell the user runs happen while the app is open; a missed run starts on next launch.
- **Command line only**: suggest cron or Task Scheduler entries that run `claude -p "Use the daily-briefing skill to write today's issue"` on weekdays and `claude -p "Use the daily-briefing skill to refresh my profile"` on Monday before it, with the permissions they need (web search, web fetch, reading `~/.claude/projects`, writing the data folder). Let the user set them up.

## 4. Optional: a page to read and chat on

Only when the claude-artifacts tools are available (claude.ai / Claude apps). The page shows the issue, has section links, an "Export PDF" button, and a chat panel where the user asks Claude about any item (an "Ask" button sits beside each one). Chat runs on the viewer's own Claude account through the page's `sample` capability; it cannot browse, so it answers from the issue and its own knowledge.

Setup:
0. If the artifacts server offers a `guide` tool, read what it asks you to read before a first publish.
1. Copy `SKILL_DIR/page/index.html` into the data folder's `page/`, write today's issue there as `briefing.md`, and write `page/reader.md`: two or three sentences describing the reader for the chat assistant, topics only (no names, no clients), drawn from the profile.
2. Publish the three files with `publish_files` (title "Daily briefing" or its translation, icon "news"), then `declare_capabilities` with `{"sample": {}, "downloads": true}` on the new slug (`downloads` powers the page's "Export PDF" button: a clean print layout without the chat).
3. Save the slug and url in `config.json`.

Each day: copy the new issue over `page/briefing.md`; call `list_files` (or `get_artifact`) on the slug for the current version; then `publish_files` with `slug`, `base_version` set to that version, and `files` holding only `{"as": "briefing.md", "path": "<data folder>/page/briefing.md"}` (default patch mode, so `index.html` and `reader.md` stay). If publishing fails, still save the issue locally and say why in the reply. Give the page url at the top of the reply.

## Privacy

- Transcripts and the profile stay on the user's machine. Only topics go into search queries, never names, clients, email text or internal numbers.
- `collect-history.mjs` removes emails and key-like strings, but not names of people or companies: leaving those out of the profile is your job.
- The chat page is private to its owner until they share it; `reader.md` is visible to anyone it is shared with, so it holds topics only.
