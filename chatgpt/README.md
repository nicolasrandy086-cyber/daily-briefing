# ChatGPT 使用指南

## 先试一期

在 [ChatGPT 项目](https://help.openai.com/en/articles/10169521-projects-in-chatgpt)里用项目指令就能开始。也可以用可上传的技能。两者共用[同一份指令](daily-briefing/SKILL.md)，不用重复安装。

| 入口 | 做法 |
| --- | --- |
| 项目指令 | [复制指令全文](https://raw.githubusercontent.com/nicolasrandy086-cyber/daily-briefing/main/chatgpt/downloads/project-instructions.txt)，粘贴到私人项目的「项目设置 → 指令」并保存。 |
| [Skills](https://help.openai.com/en/articles/20001066-skills-in-chatgpt) | 如果账号和工作区允许上传，[下载技能 ZIP](https://github.com/nicolasrandy086-cyber/daily-briefing/raw/refs/heads/main/chatgpt/downloads/daily-briefing.zip)，在「插件 → Skills → 添加 → 从电脑上传」中选择该文件。 |

请使用上面单独提供的技能 ZIP。GitHub 的「Code → Download ZIP」会下载整个仓库，里面还有 Claude Code 的入口。

可以直接从这段话开始，换成自己的实际情况。

> 帮我设置每日速览。我在东京开发手机应用，想知道哪些平台政策会改变上架成本。工作之外想了解天文发现。不看体育。用中文写，也查日文和英文来源。

确认档案后说「写今天的速览」。需要搜索能力才能核实实时新闻。默认覆盖档案时区内上一个工作日的 08:00 到现在，周一从周五开始，工作日按周一至周五计算。只要版式时，可以说「把这期导出为纯 Markdown 文件，保留每条来源直链」。

ChatGPT 依据当次能看到的内容工作。建议把确认版 `profile.md` 留作项目资料，或在新会话中附上。保留最近一两期供去重。旧 Claude 版的同格式档案和速览也可以复用。只有确定要长期保留的主题才去掉末尾的 `(seen YYYY-MM-DD)`。

## 定时与每周更新

在支持[定时任务](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt)的账号里说「每个工作日 08:30 按 Asia/Tokyo 发速览，周一 08:00 提醒我更新兴趣」。以实际任务确认信息为准。若只收到任务文本，可以把它发送到支持定时的普通 ChatGPT 对话中。

- 定时任务无法读取项目文件。每天的任务会带上语言、时区、具体主题、排除项和出刊规则。没有往期上下文时，相邻两期可能有重复。
- 周一提醒后，提供最近的变化，说「更新我的兴趣档案，并用新版偏好更新每日任务」。核对返回的档案和任务设置，避免旧偏好继续生效。
- 完整历史不可见时，技能会保留存疑的主题。无日期的手写行默认保留。

<a id="reader"></a>

## 可选 · 用本地阅读页保存 PDF

1. 打开 [page/index.html](../page/index.html)，点击右上方的「Download raw file」下载原文件，再双击用浏览器打开。无需启动服务器。
2. 选择 ChatGPT 导出的 UTF-8 Markdown 文件，或把 Markdown 原文粘贴进去，点「阅读速览」。第一行类似 `# 每日速览 2026/12/15（星期二）`，完整格式见[模板](../templates/briefing-format.md)。
3. 点新闻旁的「复制提问」，将这一条和来源粘贴到原对话追问。页面不代发消息。点「导出 PDF」，在浏览器打印窗口选择「另存为 PDF」。

本地模式不加载远程字体或脚本，不保存聊天记录。点击来源链接会打开外部网站。使用 Claude 托管网页时仍走原有的聊天和下载接口。

<a id="history"></a>

## 可选 · 在本机筛选近期提问

若希望从以往的 ChatGPT 对话建档，可按[官方说明](https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data)申请数据导出。导出包包含敏感的账户数据。请在仓库外的私人目录解压，**不要上传整个导出包**。

使用 Node.js 18 或更新版本，在仓库根目录运行下面的命令。替换输入路径，输出文件请选择一个不存在的文件名。

```bash
node scripts/collect-chatgpt-history.mjs "/path/to/export" --days 21 --max-chars 20000 --out activity.md
```

- 输入可以是单个 JSON，或直接包含 `conversations.json`、`conversations-001.json`、`conversations_1.json` 等文件的目录。脚本逐个文件读取，单个文件需要能装入内存。导出结构可能变化。当前支持顶层为会话数组、以 `mapping` 和 `current_node` 表示对话分支、消息时间为 Unix 秒的格式。
- 只提取当前分支上可见的用户文字，按时间过滤、去重，最新在前。每条至多约 300 字符，时间使用 UTC。不读取助手回复、对话标题或附件内容。没有可用记录时请直接描述兴趣。
- 脚本只在本机处理。省略 `--out` 会打印到终端。邮箱、网址和部分常见密钥会被遮盖，**人名、公司名、私密信息及不常见的凭据仍可能保留**。请先检查并删减 `activity.md`，只将愿意交给 ChatGPT 的部分用于建档。资料发到 ChatGPT 后会由该服务处理。

## 维护

以 [SKILL.md](daily-briefing/SKILL.md) 为唯一指令源。改动后在仓库根目录运行以下命令，并把更新后的 `chatgpt/downloads/` 一并提交。打包需要 Python 3.7+，历史筛选测试需要 Node.js 18+。普通使用者不需要运行这些命令。

```bash
python scripts/package-chatgpt.py
python scripts/package-chatgpt.py --check
node --test tests/chatgpt-history.test.mjs
```

打包脚本只收录 `daily-briefing/SKILL.md`。测试只使用生成的样例。
