# H·T Log 零基础手把手使用指南

> 写给 Hattie 的操作手册。你不需要懂代码，也不需要创建网站的经验。  
> 遇到任何一步卡住，直接把报错截图或文字发给我，我会接着带你处理。

## 0. 先看全景：你的网站现在在哪里

| 项目 | 地址 / 位置 |
| --- | --- |
| 公开网站 | <https://haotian-2007.github.io/> |
| GitHub 仓库（网站的“总后台”） | <https://github.com/HaoTian-2007/HaoTian-2007.github.io> |
| 自动部署记录 | 仓库页面顶部的 **Actions** |
| 网站完整源码（这台电脑） | `C:\Users\35510\Documents\deepseek-harness\default-workspace` |
| 本地预览图 | [docs/preview](preview) |

首次上线已经由我协助你完成：创建了公开仓库、推送了源码、开启了 GitHub Pages，并配置好每次修改后自动构建发布。

你以后最常做的一件事只有：**新增或修改一篇 Markdown 日志，然后提交到 GitHub。**

### 用四个比喻理解这座网站

1. **稿纸 = Markdown 文件**  
   你的日志都在 `src/content/logs/` 里，每篇是一个 `.md` 文本文件。开头有一小块“标签信息”，下面就是正文。
2. **排版印刷机 = Astro**  
   它会读取每篇稿子，自动排版成好看的网页，生成目录、搜索结果、归档、RSS 和站点地图。
3. **自动印刷流水线 = GitHub Actions**  
   每次你把修改提交到 `main` 分支，GitHub 就自动运行 `.github/workflows/deploy.yml`：安装依赖、构建网站、上传成品。
4. **免费橱窗 = GitHub Pages**  
   它把生成的网页展示在 `https://haotian-2007.github.io/`。不需要买服务器，也不花一分钱。

---

## 1. 怎么写出第一篇属于你的真实日志

下面是最适合零基础的方式：**全程只在 GitHub 网页上点点点。**

### 第 1 步：打开日志文件夹

登录 GitHub 后，直接打开：

<https://github.com/HaoTian-2007/HaoTian-2007.github.io/tree/main/src/content/logs>

你会看到目前有四篇文件名以日期开头的 `.md` 文件，它们都带「示例」标记。以后你的每一篇日志也会放在这里。

### 第 2 步：新建文件

1. 点击文件列表右上角的 **Add file**（添加文件）。
2. 在下拉菜单里选 **Create new file**（创建新文件）。
3. 页面出现一个输入文件名的位置。请写成：

```text
2026-12-21-my-first-log.md
```

规则很简单：`日期-英文短名.md`。日期用 `年-月-日`，短名用小写英文字母、数字和连字符。这个文件名会直接变成文章网址：

```text
https://haotian-2007.github.io/logs/2026-12-21-my-first-log/
```

文件名尽量只含小写英文、数字和 `-`，不要有空格、中文标点或斜杠，这样网址最干净、最不容易出错。

### 第 3 步：复制开头的信息，再写正文

把下面这一整段先粘贴进编辑区，再逐行改成你自己的内容：

```markdown
---
title: "我的第一篇真实日志"
description: "用一句话告诉未来的自己：这篇日志记录了什么？"
date: "2026-12-21"
category: "学习笔记"
tags: ["科研习惯", "复盘"]
draft: false
sample: false
---

## 今天想弄懂的问题

从今天最想弄清楚的一个问题开始写。比如：为什么反向传播能算出每一层的梯度？

## 我的理解

合上资料，用自己的话解释一遍。写错了也没关系，日志不是考试。

## 还没想清楚的地方

- 我仍然困惑的是……
- 下一步准备做什么……
```

几个关键点：

- 最上面的 `---` 和最下面的 `---` 要单独成行，中间是这篇文章的“身份证”。这整块叫 **frontmatter**。
- 冒号后面的文字用英文双引号包住；日期也加引号，写成 `"2026-12-21"`。
- `draft: false` 表示提交后会展示；`sample: false` 表示它不再是示例。
- 两个 `---` 下面的内容全部是正文，可以用 Markdown 语法自由写。

### 第 4 步：提交，让网站自动更新

1. 点击页面右上角绿色的 **Commit changes…**（提交更改）。
2. 会弹出一个小窗口。在说明栏里写一句你能看懂的话，比如 `Add: 第一篇真实日志`。
3. 确认选择的是 **Commit directly to the `main` branch**（直接提交到 main 分支）。
4. 点击绿色的 **Commit changes** 按钮。

提交成功后，GitHub 会自动开始构建。你可以：

1. 点击仓库顶部的 **Actions**。
2. 看到名为 **Deploy H·T Log to GitHub Pages** 的工作流正在转圈。
3. 等它变成绿色对勾（通常 1–3 分钟）。
4. 打开或刷新 <https://haotian-2007.github.io/>，你的新日志就上线了。

> 如果浏览器里还是旧内容，先等一分钟，再按 `Ctrl + F5` 强制刷新。新文章有时还会被浏览器或微信缓存，换一个无痕窗口看会更准确。

### 以后修改或删除一篇日志

- **修改**：打开那篇 `.md` 文件 → 点右上角的铅笔图标 ✏️ → 修改 → `Commit changes…`。
- **删除**：打开那篇 `.md` 文件 → 点右上角 `…` → `Delete file` → 提交。文件删除后，对应网页也会在下次部署时消失。
- **改名**：文件的英文短名决定网址。已经分享出去的网址如果改了文件名就会失效；只改正文里的 `title` 不会改变网址。

### 笔记库：手写图册与文字手记

首页右侧的橙色 **笔记库** 按钮、顶部导航或页脚都会打开 <https://haotian-2007.github.io/notes/>。现在书架上有四本笔记：

| 课程 | 地址 | 目前的状态 |
| --- | --- | --- |
| Games101 | `/notes/games101/` | 已收录 `D:\Games101` 中的 13 页手写笔记原图，并有配套缩略图 |
| PyTorch | `/notes/pytorch/` | 已收录 `D:\Pytorch` 中的 6 页手写笔记原图，并有配套缩略图 |
| Games202 | `/notes/games202/` | 已预留位置，显示「即将更新 / 位置已预留」，过两天直接补图即可 |
| 项目学习笔记 | `/notes/project-notes/` | 新增的第四本笔记，位置已预留；把项目实践中的学习图片上传到 `public/notes/project-notes/` 就会自动上架 |

**怎样读图册：** 打开课程后，左侧（手机上是顶部横向条）是页目录缩略图；点「上一页 / 下一页」、点缩略图，或按键盘 `←` `→` 都能翻页，`Home` / `End` 可跳首尾。点击正文图片会进入高清原图查看器，可用 `＋` `−` 或键盘 `+` `-` 缩放，在弹层里继续翻页，按 `Esc` 关闭。每页也可以点「查看原图」在新标签页打开。网址末尾的 `#page-03` 可以直达第 3 页，方便收藏。

**以后怎样自己更新图片笔记（GitHub 网页即可，不用改代码）：**

1. 打开 GitHub 仓库的 [`public/notes/games202`](https://github.com/HaoTian-2007/HaoTian-2007.github.io/tree/main/public/notes/games202) 或 [`public/notes/project-notes`](https://github.com/HaoTian-2007/HaoTian-2007.github.io/tree/main/public/notes/project-notes) 文件夹（更新已有课程就去 `games101` 或 `pytorch`）。
2. 点右上角 **Add file → Upload files**。
3. 把对应文件夹里的 `.jpg` / `.jpeg` / `.png` / `.webp` 图片直接拖进页面。文件名里带页码即可，例如 `p1.jpg`、`p2.jpg`…`p10.jpg` 或 `01.jpg`、`02.jpg`…，系统会按数字自然排序。一次可以选择多张图片一起上传。
4. 等图片列表加载完，点绿色 **Commit changes**，选择直接提交到 `main`。
5. GitHub Actions 会自动运行 `scripts/prepare-course-notes.mjs`：为每张原图生成 360px 宽的 `.webp` 缩略图、读取真实宽高、统计页数。无需你制作缩略图、无需修改 `src/data/course-notes.ts`、无需填写任何表格。
6. 等 Actions 变绿后刷新 <https://haotian-2007.github.io/notes/>：对应课程会自动从「即将更新」变成可翻阅的图册，封面出现第一页缩略图，页数、笔记库总页数与图册阅读器全部自动更新。

几个小提示：原图不要改名成带空格的名字，页码数字放在文件名里即可；以后追加新一页，只需上传下一个编号（例如已有到 `p13.jpg`，就上传 `p14.jpg`）；删除 GitHub 文件夹里的某张原图，下次构建它就会从图册中消失。当前自动整理支持 `.jpg`、`.jpeg`、`.png`、`.webp`。

### 用文字写的课程笔记

除图片图册外，也支持普通的 `.md` 文字课程手记。在 `src/content/logs/` 新建日志时，只要在开头多写一行 `course`：

```markdown
---
title: "Games202：实时阴影笔记"
description: "这一讲的核心思路与我的理解。"
date: "2026-12-22"
category: "学习笔记"
course: "Games202"
tags: ["Games202", "实时渲染"]
draft: false
sample: false
---
```

提交并等 Actions 变绿后：

- 这篇笔记会像平常一样出现在「日志」和「归档」里；
- 同时自动出现在 **笔记库 → 课程手记** 区域，并在标题上方显示绿色的 `Games202` 课程徽标。

**换一门课？** 把 `course` 的值改成那门课的名字即可，例如 `course: "概率论"`。

**不想归入课程？** 不写 `course` 这一行即可。想从某门课移出，就删掉这一行；那篇日志本身仍然保留。

---

## 2. 日志开头的每个字段是什么意思

| 字段 | 必填 | 写法与作用 |
| --- | --- | --- |
| `title` | 是 | 文章标题，用英文双引号包住。最多 100 字。 |
| `description` | 是 | 一句话摘要，显示在卡片、文章开头和搜索引擎里。最多 300 字。 |
| `date` | 是 | 发布日期，必须写成 `"YYYY-MM-DD"`，例如 `"2026-12-21"`。归档与排序都按它来。 |
| `updated` | 否 | 如果想显示“修订于某日”，加一行 `updated: "2026-12-28"`。 |
| `category` | 否 | 方向。推荐从 `文献阅读`、`学习笔记`、`实验记录`、`思考复盘` 中选一个；默认是 `思考复盘`。 |
| `course` | 否 | 课程名，例如 `"Games202"`。填写后文章会自动出现在「笔记库 → 课程手记」；非课程笔记不要填写。 |
| `tags` | 否 | 标签列表，例如 `["PyTorch", "梯度下降"]`，最多 8 个。 |
| `draft` | 否 | `true` 表示不展示在网站上；`false` 表示展示。默认 `false`。**注意：它不是隐私保护。** |
| `sample` | 否 | `true` 会在卡片和文章中显示「示例」标记；`false` 是正式记录。默认 `false`。 |
| `featured` | 否 | 预留的精选标记，目前不影响版式，保持 `false` 即可。 |
| 其他多余字段 | — | 构建会提示错误。请只使用上表中的字段。 |

### 关于 `draft: true` 的郑重提醒

这是一个**公开仓库**。即使一篇文章设置了 `draft: true`，它仍然会出现在 GitHub 仓库里，任何人都可能在提交历史中看到。

`draft: true` 的作用只是：**不把它放进自动生成的网站页面。**

所以，请只把愿意公开的、经过筛选的内容提交到 GitHub。真正的私密草稿请放在本机的 `private-notes/` 或 `drafts/` 文件夹（这两个文件夹已在 `.gitignore` 中被排除，不会被 Git 提交），或者放在另一个私有仓库 / 笔记软件里。

---

## 3. Markdown 速查：把科研笔记写得又好读又专业

Markdown 是一种“用简单符号排版”的写法。下面每一种都可以直接复制到正文里试。

### 标题、段落、强调

```markdown
## 这是一个二级标题

### 这是一个三级标题

普通段落直接写就可以。**加粗重点**，*倾斜强调*，`行内代码` 用反引号包住。

文章开头的 `# 标题` 不用自己写，网站会自动用 frontmatter 里的 `title` 生成。
```

二级、三级标题会自动出现在文章右侧的目录中。建议用 `##` 分出大的部分，用 `###` 分小节，不要让标题跳级。

### 列表

```markdown
- 无序列表第一项
- 无序列表第二项

1. 有序步骤一
2. 有序步骤二
```

### 引用与提示框

```markdown
> 写下你特别想提醒未来自己的一句话。
```

网站会把引用显示成带陶土色竖线的浅色卡片。示例日志开头那种「写作示例 · 可替换」的提示，就是用引用写的。

### 链接

```markdown
[PyTorch 官方教程](https://pytorch.org/tutorials/)
```

方括号里是显示的文字，圆括号里是网址。

### 插入图片

1. 在仓库里进入 `public/images/` 文件夹（没有的话可以新建）。
2. 点击 **Add file → Upload files**，上传图片，例如 `loss-curve.png`。
3. 在日志正文里写：

```markdown
![训练损失曲线](/images/loss-curve.png)
```

建议上传的图片控制在 1 MB 以内，PNG 适合曲线、截图，JPG / WebP 适合照片。图片说明放在方括号里，网络不好时它会显示出来。

### 表格

```markdown
| 实验 | 学习率 | 验证损失 |
| --- | ---: | ---: |
| A | 0.1 | 0.42 |
| B | 0.03 | 0.38 |
```

竖线分隔列，第二行的 `---` 分隔表头与数据，`---:` 表示这一列右对齐。在手机上表格可以左右滑动，不会撑坏版面。

### 数学公式

行内公式用一对美元符号：

```markdown
损失函数是 $L(w) = (w - 3)^2$，导数为 $L'(w) = 2(w - 3)$。
```

独立成行的公式，上下各写一行 `$$`：

```markdown
$$
w_{k+1} = w_k - \eta \nabla L(w_k)
$$
```

常用写法：下标 `w_k`、上标 `x^2`、分数 `\frac{a}{b}`、求和 `\sum_{i=1}^{n}`、根号 `\sqrt{x}`、希腊字母 `\eta`、`\nabla`、`\theta`。不要用 `\*` 表示星号上标，可以写成 `w^{*}`。如果公式写得不对，先在本地运行 `pnpm build` 或打开文章检查是否出现红色报错。

### 代码

代码块用三个反引号包起来，并在开头写上语言名：

````markdown
```python
import torch

x = torch.tensor([1.0, 2.0, 3.0])
print(x.mean())
```
````

支持 `python`、`javascript`、`typescript`、`bash`、`yaml`、`json`、`sql`、`r`、`matlab`、`cpp` 等常见语言。写对语言名，代码就会有正确的高亮颜色；每块代码右上角区域还会自动出现“复制”按钮。

### 脚注

```markdown
三遍阅读法来自 S. Keshav 的论文。[^1]

[^1]: S. Keshav. How to Read a Paper. ACM SIGCOMM CCR, 2007.
```

正文里写 `[^1]`，文末用 `[^1]: 内容` 解释，网站会自动生成可点击跳转的脚注。

### 分隔线

```markdown
---
```

---

## 4. 写作小建议：一篇日志可以只写十分钟

不需要每次都写成完整文章。下面这些“最小记录”都算数：

- **一句话疑惑**：今天卡住我的问题是……
- **三行学习笔记**：它是什么？为什么成立？我哪里还不懂？
- **一张阅读卡片**：核心问题、核心方法、关键证据、适用边界、我的疑问。
- **一次实验快照**：问题、配置、随机种子、观察、下一步。
- **一次复盘**：我原以为……，实际发现……，下次我会……

想认真写时，可以套用 [日志模板](../templates/log-template.md) 的“问题 → 推演与记录 → 现在理解了什么 → 疑问与下一步”结构。

四个方向各有自己的提示问题：

| 方向 | 写给自己的问题 |
| --- | --- |
| 文献阅读 | 这篇论文的核心问题是什么？证据够不够？边界在哪里？ |
| 学习笔记 | 我能不能合上资料，用自己的话讲明白？ |
| 实验记录 | 换一个时间，我还能复现今天的结果吗？ |
| 思考复盘 | 今天有什么让我改变了原来的想法？ |

---

## 5. 让网站更像你：改名字、简介和外观

### 改网站名称、署名与简介

在 GitHub 网页打开 [`src/data/site.ts`](https://github.com/HaoTian-2007/HaoTian-2007.github.io/blob/main/src/data/site.ts)，点铅笔编辑：

- `SITE.owner`：署名，目前是 `Hattie`。
- `SITE.name`：网站名，目前是 `H·T Log`。
- `SITE.description`：搜索引擎与分享卡片上的简介。
- `SITE.githubUrl`：页头和页脚 GitHub 图标跳转的地址。
- `SITE.email`：留空就不显示；填写后页脚会出现“写封信”。
- `HERO`：首页的欢迎标题与诗句。`titleLines` 是两行大标题，`accentWord` 必须是第二行里连续出现的词（它会变成陶土红并加手绘下划线），`quoteLines` 是标题下面的两行小字，目前是你喜欢的「料青山略输我峥嵘，判江河亦低我磅礴」。
- `ABOUT`：关于页的标题、欢迎语、自我介绍、座右铭与关键词。
- `RESEARCH`：封面左侧研究方向名片的文字，目前是「计算机图形学 · 三维重建 / Computer Graphics · 3D Reconstruction」。以后方向变了，改这里即可。
- `CATEGORIES`：四个记录方向的名称、描述和提示问题。
- `COURSE_LIBRARY`：笔记库的标题与简介。
- [`src/data/course-notes.ts`](https://github.com/HaoTian-2007/HaoTian-2007.github.io/blob/main/src/data/course-notes.ts)：课程书架的名称、简介与配色。页数、缩略图和每页宽高由构建脚本自动生成，不需要手动维护。
- [`src/pages/2027/index.astro`](https://github.com/HaoTian-2007/HaoTian-2007.github.io/blob/main/src/pages/2027/index.astro)：2027 年计划的文字内容在文件开头的 `sections` 里，分为「创造、山野、影像」，共 10 条。

改完后提交，等待自动部署即可。关于页与四个方向的描述现在保留的是你亲手写下的版本，随时可以在 `ABOUT` 与 `CATEGORIES` 里继续修改。

### 关于华文中宋字体

网站已经把 **华文中宋（STZhongsong）** 放在字体列表的第一位：标题、首页诗句、导航、正文都会优先使用它。你的这台 Windows 电脑已经安装华文中宋，所以能直接看到；它是系统自带的商业字体，字体文件不能随意打包上传到公开仓库，因此其他没有安装该字体的设备会自动回退到开源的思源宋体 / 思源黑体。若以后拥有网页嵌入授权，可以再做全站自托管。

想微调字体优先级或回退方案，可在 [`src/styles/global.css`](https://github.com/HaoTian-2007/HaoTian-2007.github.io/blob/main/src/styles/global.css) 最上方修改 `--font-serif`、`--font-sans` 与 `--font-display`。

如果你改了站名，还希望图标和分享封面上的字也一起变，需要另外更新 `public/favicon.svg`、`public/apple-touch-icon.png`、`public/og-cover.png`；这一步可以叫我帮你做。

### 改主题配色

打开 [`src/styles/global.css`](https://github.com/HaoTian-2007/HaoTian-2007.github.io/blob/main/src/styles/global.css)，最上面就是颜色变量，例如：

- `--paper`：纸张底色。
- `--ink`：正文墨色。
- `--accent`：陶土红强调色。
- `--footer-bg`：页脚墨绿底色。

`[data-theme='dark']` 里面是深色模式对应的颜色。各个方向的专属颜色在 `LogCard.astro`、`about.astro` 等组件的 `--tone` 变量里。改颜色属于进阶玩法，改坏了也不用怕：GitHub 保存了每一次历史版本，可以随时恢复。

### 关于 `sample` 标记

最初的四篇写作示例已经由 Hattie 删除，换成了两篇真实的日志与科研记录。以后只有在你特意把 `sample: true` 写进某篇日志时，它才会显示「示例」徽标；正式的日志保持 `sample: false` 即可。

---

## 6. 在本机写日志、预览与推送（可选进阶）

只在 GitHub 网页上写已经足够。如果你更喜欢在电脑上写作、实时预览，再配置这一节。

### 第一次配置开发环境

这台电脑目前没有把 Node.js 加入系统 PATH，但这不影响 GitHub 自动部署。若要在本机运行：

1. 打开 <https://nodejs.org/>，下载并安装 **Node.js 24 LTS**（Windows 安装包一路下一步即可）。
2. 重新打开一个终端（PowerShell）。
3. 安装本项目使用的包管理器：

```powershell
npm install -g pnpm@11.28.5
node --version
pnpm --version
```

4. 进入项目文件夹并安装依赖：

```powershell
cd C:\Users\35510\Documents\deepseek-harness\default-workspace
pnpm install
```

5. 启动本地实时预览：

```powershell
pnpm dev
```

浏览器打开终端里显示的地址（通常是 <http://localhost:4321/>）。你保存任何文件，页面就会自动更新。按 `Ctrl + C` 停止预览。

### 用模板新建草稿

```powershell
pnpm new -- "理解交叉熵损失" --category 学习笔记 --slug cross-entropy
```

- 中文标题没法直接做网址，所以请顺手给一个英文 `--slug`。
- 新文件会自动用今天的日期命名，默认是 `draft: true` 草稿。
- 编辑完成、准备公开时，把文件里的 `draft` 改为 `false`，刷新浏览器即可看到。
- 如果想直接设为公开，在命令末尾加 `--publish`。

也可以手动在 `src/content/logs/` 新建 `.md` 文件，或复制 `templates/log-template.md` 再改名。

### 本地检查与构建

```powershell
pnpm check       # 检查 TypeScript 与 Astro 文件
pnpm build       # 生成 dist/ 成品，同时校验每个日志字段
pnpm preview     # 预览构建后的成品
pnpm test:site   # 另开一个终端、在 preview 运行时执行验收测试
```

如果日志的 frontmatter 格式不对，`pnpm build` 或 GitHub Actions 会明确提示是哪一个文件、哪一个字段有问题。

### 把本地修改推送到 GitHub

在本地提交前，如果期间你在 GitHub 网页上改过文件，先同步一次：

```powershell
git pull
git add .
git commit -m "Add: 新日志《理解交叉熵损失》"
git push
```

第一次在本机验证 GitHub 时，Git Credential Manager 可能会弹出浏览器让你登录 GitHub 授权；这台电脑已经保存了 `HaoTian-2007` 的登录，所以这次我直接完成了推送。

**不要在网页和本地同时改同一个文件**，否则推送时可能遇到冲突。遇到冲突不要强行覆盖，把提示发给我。

---

## 7. 如果要从零重来：首次上线的完整步骤

这次我已经替你完成了。保留以下记录，是为了让你明白每一步在做什么；万一以后要再建一个网站，也可以照着走。

### 第一步：准备 GitHub 账号和公开仓库

1. 登录 <https://github.com/>。
2. 点右上角 `+` → **New repository**。
3. **Repository name** 填 `HaoTian-2007.github.io`。  
   这是 GitHub 的特殊规则：仓库名和用户名相同，网站就会直接出现在根地址 `https://haotian-2007.github.io/`，最干净。
4. 选择 **Public**。免费 GitHub Pages 需要公开仓库。
5. 不要勾选 “Add a README file” 等初始化选项，保持空仓库，方便我们把已有代码推上去。
6. 点击绿色 **Create repository**。

本次结果：已创建公开仓库 <https://github.com/HaoTian-2007/HaoTian-2007.github.io>。

### 第二步：把 Pages 的发布来源设为 GitHub Actions

在仓库页面：**Settings → Pages → Build and deployment → Source → GitHub Actions**。

本次已经通过 GitHub 接口设置好，不需要你再点。

### 第三步：把网站源码推到 `main` 分支

我们在本机完成了：

```powershell
git init -b main
git add .
git commit -m "Initial commit: launch H·T Log research and study logbook"
git remote add origin https://github.com/HaoTian-2007/HaoTian-2007.github.io.git
git push -u origin main
```

仓库里的 `.github/workflows/deploy.yml` 监测到 `main` 有新提交，就会自动开始构建和发布。

### 第四步：等待 Actions 变成绿色并访问网址

打开 <https://github.com/HaoTian-2007/HaoTian-2007.github.io/actions>，展开最新一次运行，可以看到两个阶段：

1. **build**：检出代码、安装 pnpm 与 Node 24、安装依赖、执行 `pnpm build`、上传成品。
2. **deploy**：把成品真正部署到 GitHub Pages。

两个阶段都变成绿色对勾后，访问 <https://haotian-2007.github.io/>。首次启用或修改 DNS 后可能有几分钟延迟。

---

## 8. 遇到问题怎么办

| 现象 | 可能原因 | 怎么办 |
| --- | --- | --- |
| 提交后网站没变化 | Actions 还在运行，或浏览器缓存 | 打开 Actions 看是否还在转圈；绿色完成后等 1 分钟，再按 `Ctrl + F5` |
| Actions 变成红色叉叉 | 通常是日志开头格式不对，或仓库设置问题 | 点开红色运行 → 点 `build` → 展开红色步骤看最后几行报错；把报错发给我 |
| 报错说某字段 `Expected string, received boolean` | 例如日期没加引号、标题没加双引号 | 按字段表检查：`title`、`description`、`date` 用英文双引号包住 |
| 日期显示差一天 | 没按 `"YYYY-MM-DD"` 写 | 改成带引号的四位年、两位月、两位日 |
| 新文章没有出现 | `draft: true`，或日期/文件名有误 | 把 `draft` 改为 `false`；确认文件在 `src/content/logs/` 且以 `.md` 结尾 |
| 文章变成 404 | 网址里的短名和文件名不一致，或文件被改名/删除 | 从日志列表或归档页点进去；不要随手改已分享的文件名 |
| 卡片上仍显示「示例」 | `sample: true` 没改 | 改成 `sample: false`（注意不要漏掉英文冒号后的空格，写成 `sample: false`） |
| 公式显示红色或看起来像源码 | LaTeX 语法不被 KaTeX 支持，或美元符号用法不对 | 独立公式上下各写一行 `$$`；检查反斜杠与花括号；参考示例文章 |
| 图片不显示 | 图片没上传到 `public/images/`，或路径写错 | 路径以 `/images/` 开头，文件名大小写与上传的一致 |
| 标签带空格或特殊符号 | 标签本身可以有空格，但作为筛选链接会编码 | 建议用简短名词作标签，如 `PyTorch`、`实验记录`、`文献阅读` |
| 本地 `git push` 被拒绝 | 远程有你本地没有的新提交 | 先 `git pull`；若提示冲突，把终端输出发给我 |
| 本地 `pnpm` 命令找不到 | Node.js / pnpm 尚未安装或没重启终端 | 回到第 6 节安装 Node.js 24 与 pnpm，再重新打开终端 |

### 我能怎样帮你

你不需要自己解决报错。可以直接对我说：

- “帮我新增一篇日志，标题是……，正文是……”
- “把四篇示例改成我自己的介绍：……”
- “Actions 红了，这是截图 / 这是报错文字。”
- “我想把主题色改成更偏蓝的颜色。”
- “帮我看看这篇日志的公式为什么没渲染。”

只要内容适合公开，我可以继续帮你修改、验证并上线。

---

## 9. 一页速查表

| 我想…… | 怎么做 |
| --- | --- |
| 写新日志 | GitHub 打开 `src/content/logs/` → Add file → Create new file → 写 frontmatter 和正文 → Commit changes |
| 文件名 | `YYYY-MM-DD-english-short-name.md` |
| 让文章上线 | 确认 `draft: false`，提交到 `main`，等 Actions 变绿 |
| 改文章 | 打开文件点铅笔，改完 Commit |
| 删文章 | 打开文件 → `…` → Delete file → Commit |
| 看有没有出错 | 仓库的 Actions 页面，最新一次运行是否绿色 |
| 看网站 | <https://haotian-2007.github.io/> |
| 看全部日志 | <https://haotian-2007.github.io/logs/> |
| 按时间回看 | <https://haotian-2007.github.io/archive/> |
| RSS 订阅 | <https://haotian-2007.github.io/rss.xml> |
| 本地预览 | `pnpm dev`，打开 <http://localhost:4321/> |
| 本地构建检查 | `pnpm build` |

---

## 10. 隐私与安全，再强调一次

- 仓库是 **Public（公开）** 的。GitHub 上的文件、草稿、删除过的旧版本都可能被别人或搜索引擎看到。
- `draft: true` **不等于私密**，只是不生成网页。
- 不要提交：密码、API Key、访问令牌、未公开的实验数据、受试者个人信息、导师或合作者未允许公开的材料、受版权保护的长篇论文原文。
- 公开论文笔记时，用自己的话总结，引用时注明出处；不要整段复制受版权保护的原文。
- `public/notes/` 下的手写笔记图片是公开可下载的：目前包括 Games101 的 13 页与 PyTorch 的 6 页原始照片，其中 PyTorch 笔记带有西安交通大学信纸抬头。如果以后不希望某一页继续公开，告诉我就好，我会删除对应原图、缩略图和页面条目。
- 网站的 GitHub 图标目前指向你的公开主页 <https://github.com/HaoTian-2007>，不会暴露邮箱。
- 本指南和源码中不包含任何 GitHub 令牌或密码。

---

## 附：推荐的第一周节奏

| 时间 | 只做一件很小的事 |
| --- | --- |
| 第 1 天 | 打开新版笔记库，翻阅 Games101 或 PyTorch 的一页手写笔记 |
| 第 2 天 | 在 GitHub 网页新建并发布一篇真实日志，哪怕只有三句话 |
| 第 3–5 天 | 每次学完一个概念，试着合上资料写一段“我自己的解释” |
| 第 6 天 | 给一篇日志加上公式、代码或一张图 |
| 第 7 天 | 打开自己的归档页回看一遍，把当时的疑问更新成“现在怎么想” |

网站会慢慢长出你的样子。开始写，比写得完美重要得多。
