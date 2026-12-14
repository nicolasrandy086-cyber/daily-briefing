# daily-briefing

**把你和 Claude Code 的对话，变成一份只属于你的每日早报。** 这是一个 Claude Code skill：它先读你和 Claude Code 的对话记录，弄清你在做什么、关心什么，生成一份兴趣档案；之后每天早上上网搜集新消息，写成一份带来源链接的速览。速览里既有和你工作直接相关的消息，也有能拓宽眼界的消息。你还可以在一个网页上读速览，并随时和 Claude 聊其中任何一条。

[日本語](#japanese) · [English](#english)

![速览网页：左边是当天的速览，右边是和 Claude 聊天的面板](docs/screenshot.png)

<sub>速览网页：点任意一条旁边的「问问」，Claude 会讲来龙去脉和它跟你的关系。截图中涉及个人工作的内容已打码。</sub>

## 和一般的新闻摘要有什么不同

- **不用自己填关键词。** 兴趣档案从你最近几周的 Claude Code 对话和项目说明里自动生成，你只需要改一改。
- **两层兴趣。** 一层是你的工作，一层是工作之外值得知道的事。只有前一层太窄，只有后一层太杂。
- **写"钩子"，不写分类。** 档案里不写"关注 AI"，而是写"卖本地部署用的 GPU 服务器，报价用美元，所以要看 NVIDIA 供货、出口管制和汇率"。速览挑得准，靠的就是这些具体的细节。
- **只写真消息。** 每条都有真实来源链接，发布时间经过核对，不确定的不写，也不凑条数。
- **能聊。** 网页上每条消息旁边有"问问"按钮，可以让 Claude 讲来龙去脉、讲和你有什么关系。
- **能导出 PDF。** 网页上点「导出 PDF」，去掉聊天栏、重新排成 A4 阅读版，链接可点，带页码。
- **会跟着你变。** 每条钩子都记着最后一次在对话里出现的日期。每周一自动更新档案：还在做的事刷新日期，新的工作补进来，6 周没再出现的钩子自动去掉，项目结束了就不会一直推旧话题。你自己写的行不会删，只会提醒你可能过时了。

## 安装

把仓库克隆到 Claude Code 的个人 skill 目录：

```bash
git clone https://github.com/nicolasrandy086-cyber/daily-briefing ~/.claude/skills/daily-briefing
```

需要 Node.js 18 以上（用来读对话记录），Claude Code 需要能联网搜索。

## 使用

在 Claude Code 里说：

- 「帮我设置每日速览」：生成兴趣档案给你确认，写出今天第一期，然后问你要不要定时、要不要聊天网页
- 「今天的速览」：按现有档案写今天这期
- 「更新我的兴趣档案」：根据最近的对话更新档案，保留你手改过的内容（定时的话每周一自动跑）

数据都放在 `~/.daily-briefing/`：

```
profile.md              兴趣档案，可以直接改
config.json             聊天网页的地址（设置了网页才有）
briefings/YYYY-MM-DD.md 每天的速览
```

**定时运行**：在 Claude 桌面 app 里，skill 会帮你建两个定时任务：工作日早上写速览，每周一早上提前半小时更新兴趣档案（app 开着时运行，错过的会在下次打开时补跑）。只用命令行的话，可以用 cron 或 Windows 任务计划程序运行 `claude -p "Use the daily-briefing skill to write today's issue"` 和 `claude -p "Use the daily-briefing skill to refresh my profile"`。

**聊天网页**：在 claude.ai 或 Claude app 里使用时，可以把速览发布成一个只有你自己能看的 artifact 页面。聊天用的是你自己账号的 Claude 额度，Claude 在聊天里不能上网，只根据速览内容和它自己的知识回答。

## 隐私

- 对话记录和兴趣档案只留在你的电脑上。`collect-history.mjs` 只读本地文件，会遮掉邮箱和像密钥的字符串；人名和公司名不会自动删除，由 Claude 写档案时把关，不写进档案。
- 拿去网上搜索的只有话题，不会出现人名、客户名、邮件内容和内部数字。
- 聊天网页默认只有你能看。网页里的 `reader.md`（给聊天助手的读者简介）只写话题。

## 可以扩展的方向

目前的版本已经能用，下面这些还没做，欢迎一起完善：

- [ ] **放到服务器上跑**：用 Claude API（带联网搜索）加 GitHub Actions 或 Cloudflare Workers 定时运行，不依赖电脑开机。兴趣档案仍然在本机生成，每周同步到服务器
- [ ] **PDF 发到邮箱**：每天早上把速览做成 PDF，和网页链接一起发到邮箱
- [ ] **播客版**：先把速览改写成适合听的口播稿，再用 ElevenLabs 等 TTS 生成音频，通勤路上听
- [ ] **自建聊天网页**：不依赖 claude.ai，在自己的网站上放速览正文、音频播放器和聊天框
- [ ] **反馈调档案**：根据你在网页上问得多的、跳过的内容，自动调整兴趣档案

## 文件

```
SKILL.md                      skill 本体（Claude 读的说明）
scripts/collect-history.mjs   读取本机 Claude Code 对话记录，输出生成档案用的素材
templates/profile.md          兴趣档案模板和写法说明
templates/briefing-format.md  速览的格式（网页按这个格式解析）
page/index.html               聊天网页（界面跟随浏览器语言：中文、日语、英语）
```

---

<a id="japanese"></a>

## 日本語

**Claude Code の会話履歴から、あなた専用の朝刊を。**

Claude Code との過去の会話を読み込み、あなたが何の仕事をしていて何に関心があるかを推測して、興味プロファイルを作る Claude Code スキルです。毎朝そのプロファイルをもとに Web を検索し、出典リンク付きのニュース速報を書きます。仕事に直結するニュースと、視野を広げるニュースの両方が入ります。Web ページ版では、各ニュースについて Claude とチャットできます。

![ブリーフィングページ：左に今日の速報、右に Claude とのチャット](docs/screenshot-ja.png)

### ふつうのニュースまとめとの違い

- **キーワード登録が不要。** 興味プロファイルは、最近数週間の Claude Code の会話とプロジェクトの説明から自動で作られます。手直しするだけで使えます。
- **2 層構成。** 仕事のニュースと、仕事の外で知っておくべきニュース。前者だけでは狭く、後者だけでは散漫になります。
- **分類ではなく「フック」で書く。** 「AI に関心あり」ではなく「ドル建てでオンプレ GPU サーバーを販売しているので、NVIDIA の供給、輸出規制、為替を見る」。このくらい具体的だから、選ぶニュースの精度が上がります。
- **事実だけ。** すべての項目に、その日見つけた出典リンクを付けます。公開日も確認し、不確かなものは載せません。件数合わせもしません。
- **質問できる。** ページ上の各ニュースの横にある「聞く」ボタンから、経緯や自分への影響を Claude に聞けます。
- **PDF で保存。** 「PDF で保存」を押すと、チャット欄を除いた A4 の読みやすいレイアウトで保存できます（リンク付き、ページ番号入り）。
- **関心の変化についていく。** 各フックには、会話に最後に出てきた日付が付きます。毎週月曜にプロファイルを自動更新し、続いている話題は日付を更新、新しい仕事は追加、6 週間出てこないフックは削除します。終わったプロジェクトの話題がいつまでも届くことはありません。自分で書いた行は消さず、古くなっていそうなら知らせるだけです。

### インストールと使い方

```bash
git clone https://github.com/nicolasrandy086-cyber/daily-briefing ~/.claude/skills/daily-briefing
```

Node.js 18 以上が必要です。Claude Code で次のように話しかけてください。

- 「デイリーブリーフィングを設定して」：プロファイルを作って確認を求め、今日の 1 号目を書き、定期実行とチャットページを提案します
- 「今日のブリーフィング」：今のプロファイルで今日の号を書きます
- 「興味プロファイルを更新して」：最近の会話から更新します。手で直した行は残します（定期実行なら毎週月曜に自動）

データは `~/.daily-briefing/` に保存されます。Claude デスクトップアプリでは、平日朝の速報と、月曜朝のプロファイル更新を定期タスクにできます。

### プライバシー

- 会話履歴とプロファイルは手元の PC から出ません。Web 検索に使うのはトピックだけで、人名、取引先、メールの内容、社内の数字は使いません。
- チャットページは、初期状態ではあなたしか見られません。

### 今後の拡張

サーバーでの定期実行（Claude API + GitHub Actions / Cloudflare Workers）、PDF のメール配信、TTS を使ったポッドキャスト版、自前のチャットページ、読んだ内容に応じたプロファイルの自動調整。

---

<a id="english"></a>

## English

**Turn your Claude Code history into a personalized daily newspaper.** This Claude Code skill reads your Claude Code conversation history to learn what you work on, builds an interest profile you can edit, and every morning writes a sourced news briefing: news that matters to your work, plus stories that broaden your view. Optionally it publishes a page where you read the issue and chat with Claude about any item.

- **No keyword setup.** The profile is drafted from your recent Claude Code sessions and project READMEs.
- **Two layers.** Your work, and what is worth knowing beyond it.
- **Hooks, not categories.** "Sells on-prem GPU servers priced in USD, so watches NVIDIA supply, export controls and the exchange rate" instead of "interested in AI".
- **Sourced and dated.** Every item links to a source found that day; nothing invented, no padding.
- **Chat.** Each item has an Ask button on the page.
- **PDF.** An Export PDF button saves a clean A4 version without the chat, with working links and page numbers.
- **Keeps up with you.** Each hook remembers when it last showed up in your sessions. A weekly refresh keeps active topics, adds new work, and drops hooks unseen for 6 weeks, so finished projects stop pulling in news. Lines you wrote yourself are never dropped, only flagged when they look stale.

![Briefing page: today's issue on the left, a chat panel on the right](docs/screenshot-en.png)

Install: `git clone https://github.com/nicolasrandy086-cyber/daily-briefing ~/.claude/skills/daily-briefing` (Node.js 18+). Then ask Claude Code to "set up my daily briefing"; it offers a weekday task for the issue and a Monday task that refreshes the profile. Data lives in `~/.daily-briefing/`. Transcripts and the profile never leave your machine; only topics go into web searches.

Roadmap: server runs (Claude API + GitHub Actions or Cloudflare Workers), PDF by email, a podcast version via TTS, a self-hosted chat page, and tuning the profile from what you read and ask.

## License

MIT
