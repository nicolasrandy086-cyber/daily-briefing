# daily-briefing

**把你和 AI 的对话，变成一份只属于你的每日早报。**

[ChatGPT 快速开始](#chatgpt) · [Claude Code 安装](#claude-code) · [日本語](#japanese) · [English](#english)

它先读你和 Claude Code 或 ChatGPT 的对话，弄清你在做什么、关心什么，生成一份兴趣档案；之后每天早上上网搜集新消息，写成一份带来源链接的速览。速览里既有和你工作直接相关的消息，也有能拓宽眼界的消息。读完还可以随时追问其中任何一条。

## 和一般的新闻摘要有什么不同

- **不用自己填关键词。** 兴趣档案从你最近的对话里自动生成：Claude Code 读本机的对话记录和项目说明，ChatGPT 用当前能看到的对话、你提供的资料或导出记录的摘录。你只需要改一改。
- **两层兴趣。** 一层是你的工作，一层是工作之外值得知道的事。只有前一层太窄，只有后一层太杂。
- **写"钩子"，不写分类。** 档案里不写"关注 AI"，而是写"卖本地部署用的 GPU 服务器，报价用美元，所以要看 NVIDIA 供货、出口管制和汇率"。速览挑得准，靠的就是这些具体的细节。
- **只写真消息。** 每条都有真实来源链接，发布时间经过核对，不确定的不写，也不凑条数。
- **能聊。** Claude 的速览网页上，每条消息旁边有"问问"按钮；用 ChatGPT 时直接在原对话里追问，本地阅读页可以一键"复制提问"。
- **能导出 PDF。** 去掉聊天栏、重新排成 A4 阅读版，链接可点。Claude 网页一键导出，本地阅读页用浏览器打印保存。
- **会跟着你变。** 每条钩子都记着最后一次在对话里出现的日期。还在做的事刷新日期，新的工作补进来，6 周没再出现的钩子去掉，项目结束了就不会一直推旧话题。Claude Code 每周一自动更新，ChatGPT 每周提醒你复核。你自己写的行不会删，只会提醒你可能过时了。

## 选一个入口

| | ChatGPT | Claude Code |
| --- | --- | --- |
| 开始使用 | [复制项目指令](https://raw.githubusercontent.com/nicolasrandy086-cyber/daily-briefing/main/chatgpt/downloads/project-instructions.txt) 或 [下载技能 ZIP](https://github.com/nicolasrandy086-cyber/daily-briefing/raw/refs/heads/main/chatgpt/downloads/daily-briefing.zip) | [克隆到个人技能目录](#claude-code) |
| 兴趣档案 | 根据可见对话和你提供的资料生成，可选导入历史摘录 | 从本机近期 Claude Code 对话和项目说明生成 |
| 定时运行 | 工作日早报、每周复核提醒，修改偏好后同步任务 | 工作日早报、每周自动更新档案 |
| 追问和 PDF | 在原对话里追问，本地阅读页可复制问题和打印 PDF | 在对话或受支持的 Claude 托管页面追问，页面可导出 PDF |

两个入口都使用相同的[兴趣档案](templates/profile.md)和[速览格式](templates/briefing-format.md)，共用[阅读页](page/index.html)。切换平台时可以手动带上检查过的 `profile.md` 和最近一两期速览。两个平台之间不会自动同步数据。

## ChatGPT

1. 新建一个私人 [ChatGPT 项目](https://help.openai.com/en/articles/10169521-projects-in-chatgpt)，把[项目指令全文](https://raw.githubusercontent.com/nicolasrandy086-cyber/daily-briefing/main/chatgpt/downloads/project-instructions.txt)粘贴到「项目设置 → 指令」并保存。
2. 按自己的情况发一句话，例如「帮我设置每日速览。我在东京开发手机应用，想看平台政策对上架成本的影响，也想了解天文新发现。用中文写，查中日英来源。」
3. 确认兴趣档案后说「写今天的速览」。可以直接追问「第一条对我有什么影响？」或说「把这期导出为 Markdown」。

如果账号支持 [Skills](https://help.openai.com/en/articles/20001066-skills-in-chatgpt)，也可以直接[下载 ChatGPT 技能包](https://github.com/nicolasrandy086-cyber/daily-briefing/raw/refs/heads/main/chatgpt/downloads/daily-briefing.zip)，在「插件 → Skills → 添加 → 从电脑上传」安装。两种方式任选一种。无需 API Key，核实当天新闻需要联网搜索。

**定时运行**　可以说「工作日早上八点半按东京时间发早报」。[ChatGPT 定时任务](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) 无法读取项目文件，会使用一份精简的兴趣档案。修改偏好后记得更新任务。

[完整指南](chatgpt/README.md) · [本地阅读与 PDF](chatgpt/README.md#reader) · [从导出记录提取兴趣](chatgpt/README.md#history)

## Claude Code

已有用户可继续使用原来的安装路径和数据目录。首次安装需要 Node.js 18 或更新版本，并启用联网搜索。

```bash
git clone https://github.com/nicolasrandy086-cyber/daily-briefing ~/.claude/skills/daily-briefing
```

在 Claude Code 里说「帮我设置每日速览」。确认兴趣档案后会生成第一期，并提供定时运行和聊天网页选项。以后可以说「今天的速览」或「更新我的兴趣档案」。

- **档案更新**　启用周一自动更新后，仍在做的事会刷新日期，新的工作会加入，超过 6 周没再出现的自动主题会移除。没有日期的手写行会保留。
- **定时运行**　支持定时任务的 Claude 桌面应用可设置工作日早报和周一档案更新。只用命令行时，可用 cron 或 Windows 任务计划程序定时执行以下两条命令，周一先更新档案再出刊。

```bash
claude -p "Use the daily-briefing skill to refresh my profile"
claude -p "Use the daily-briefing skill to write today's issue"
```

![Claude 托管的速览页，左侧是当期新闻，右侧是聊天面板](docs/screenshot.png)

在支持 Claude Artifacts 的环境里，点「问问」可以追问新闻背景和影响。网页聊天依据本期内容和模型已有知识回答，无法联网。点「导出 PDF」可保存去掉聊天栏的 A4 阅读版。截图中涉及个人工作的内容已打码。

本地数据保存在 `~/.daily-briefing/`。

```text
profile.md                兴趣档案，可以直接修改
profile-history/          历次更新前的档案
config.json               聊天网页地址（启用后才有）
briefings/YYYY-MM-DD.md   每天的速览
```

## 隐私

两个历史提取脚本都在本机运行。脚本会遮盖邮箱和部分常见密钥，人名、公司名和其他敏感信息仍可能保留。交给模型的摘录和档案会由对应服务处理。请先检查要分享的材料，不要上传整个 ChatGPT 数据导出包。

搜索只使用公开主题，避免把客户名、私信或内部数字写入查询。分享速览或托管网页前，请一并检查正文和读者简介。

## 可以扩展的方向

目前的版本已经能用，下面这些还没做，欢迎一起完善：

- [ ] **放到服务器上跑**：用 Claude API（带联网搜索）加 GitHub Actions 或 Cloudflare Workers 定时运行，不依赖电脑开机。兴趣档案仍然在本机生成，每周同步到服务器
- [ ] **PDF 发到邮箱**：每天早上把速览做成 PDF，和网页链接一起发到邮箱
- [ ] **播客版**：先把速览改写成适合听的口播稿，再用 ElevenLabs 等 TTS 生成音频，通勤路上听
- [ ] **自建聊天网页**：不依赖 claude.ai，在自己的网站上放速览正文、音频播放器和聊天框
- [ ] **反馈调档案**：根据你在网页上问得多的、跳过的内容，自动调整兴趣档案

## 仓库结构

| 文件 | 用途 |
| --- | --- |
| [SKILL.md](SKILL.md) | Claude Code 入口，保留原安装路径 |
| [chatgpt/daily-briefing/SKILL.md](chatgpt/daily-briefing/SKILL.md) | ChatGPT 技能和项目指令的源文件 |
| [chatgpt/downloads/](chatgpt/downloads/) | 可直接使用的项目指令和技能 ZIP，由[打包脚本](scripts/package-chatgpt.py)生成 |
| [scripts/collect-history.mjs](scripts/collect-history.mjs) | 读取本机 Claude Code 对话 |
| [scripts/collect-chatgpt-history.mjs](scripts/collect-chatgpt-history.mjs) | 从用户指定的 ChatGPT 导出文件中筛选近期提问 |
| [templates/](templates/) · [page/index.html](page/index.html) | 两个平台的档案和速览格式，以及支持中日英界面的阅读页 |

---


<a id="japanese"></a>

## 日本語

### ChatGPT

非公開プロジェクトの設定を開き、[プロジェクト用の指示](https://raw.githubusercontent.com/nicolasrandy086-cyber/daily-briefing/main/chatgpt/downloads/project-instructions.txt)を全文貼り付けます。Skills が使える場合は、[専用の ZIP](https://github.com/nicolasrandy086-cyber/daily-briefing/raw/refs/heads/main/chatgpt/downloads/daily-briefing.zip) をアップロードしても使えます。どちらか一方を選んでください。

「日本語で毎日のブリーフィングを設定して。タイムゾーンは Asia/Tokyo」と伝え、関心のあるテーマを確認してください。ニュースの検証には Web 検索が必要です。定期タスクはプロジェクトファイルを参照できないため、関心が変わったらタスク内の設定も更新してください。Markdown 版は [閲覧ページ](page/index.html) をダウンロードして開くと、PDF に保存できます。

### Claude Code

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

- 履歴の抽出はローカルで行い、モデルに渡した内容は利用先のサービスで処理されます。Web 検索に使うのはトピックだけで、人名、取引先、メールの内容、社内の数字は使いません。
- チャットページは、初期状態ではあなたしか見られません。

### 今後の拡張

サーバーでの定期実行（Claude API + GitHub Actions / Cloudflare Workers）、PDF のメール配信、TTS を使ったポッドキャスト版、自前のチャットページ、読んだ内容に応じたプロファイルの自動調整。

---

## English

### ChatGPT

Paste the [project instructions](https://raw.githubusercontent.com/nicolasrandy086-cyber/daily-briefing/main/chatgpt/downloads/project-instructions.txt) into a private ChatGPT project. If your workspace supports Skills, you can instead upload the [ChatGPT skill ZIP](https://github.com/nicolasrandy086-cyber/daily-briefing/raw/refs/heads/main/chatgpt/downloads/daily-briefing.zip). Pick one method.

Ask “Set up my daily briefing in English” and confirm your time zone and interests. Enable web search for verified news. Scheduled tasks cannot access project files, so update the preferences in the task when your profile changes. To read or print a Markdown issue, download [the reader](page/index.html) and open it locally.

### Claude Code

**Turn your Claude Code history into a personalized daily newspaper.** This Claude Code skill reads your Claude Code conversation history to learn what you work on, builds an interest profile you can edit, and every morning writes a sourced news briefing: news that matters to your work, plus stories that broaden your view. Optionally it publishes a page where you read the issue and chat with Claude about any item.

- **No keyword setup.** The profile is drafted from your recent Claude Code sessions and project READMEs.
- **Two layers.** Your work, and what is worth knowing beyond it.
- **Hooks, not categories.** "Sells on-prem GPU servers priced in USD, so watches NVIDIA supply, export controls and the exchange rate" instead of "interested in AI".
- **Sourced and dated.** Every item links to a source found that day; nothing invented, no padding.
- **Chat.** Each item has an Ask button on the page.
- **PDF.** An Export PDF button saves a clean A4 version without the chat, with working links and page numbers.
- **Keeps up with you.** Each hook remembers when it last showed up in your sessions. A weekly refresh keeps active topics, adds new work, and drops hooks unseen for 6 weeks, so finished projects stop pulling in news. Lines you wrote yourself are never dropped, only flagged when they look stale.

![Briefing page: today's issue on the left, a chat panel on the right](docs/screenshot-en.png)

Install: `git clone https://github.com/nicolasrandy086-cyber/daily-briefing ~/.claude/skills/daily-briefing` (Node.js 18+). Then ask Claude Code to "set up my daily briefing"; it offers a weekday task for the issue and a Monday task that refreshes the profile. Data lives in `~/.daily-briefing/`. The collector runs locally. The model provider processes any excerpts you send it. Only public topics belong in search queries.

Roadmap: server runs (Claude API + GitHub Actions or Cloudflare Workers), PDF by email, a podcast version via TTS, a self-hosted chat page, and tuning the profile from what you read and ask.

## License

[MIT](LICENSE)
