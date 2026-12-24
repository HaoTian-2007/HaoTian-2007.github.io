# H·T Log

> Hattie 的科研与学习手记 · 计算机图形学 · 三维重建

[![线上网站](https://img.shields.io/badge/%E7%BA%BF%E4%B8%8A%E7%BD%91%E7%AB%99-haotian--2007.github.io-b24c32)](https://haotian-2007.github.io/)
[![部署](https://github.com/HaoTian-2007/HaoTian-2007.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/HaoTian-2007/HaoTian-2007.github.io/actions/workflows/deploy.yml)

**线上地址：<https://haotian-2007.github.io/>**  
**源码仓库：<https://github.com/HaoTian-2007/HaoTian-2007.github.io>**

![H·T Log 首页预览](docs/preview/home-desktop.png)

## 这是一座怎样的小站

**H·T Log** 是 Hattie 的个人科研与学习日志。它用 Markdown 写作，由 Astro 生成静态网站，再通过 GitHub Actions 自动发布到 GitHub Pages。不需要购买服务器，也不需要懂前端框架，就可以一直写下去。

- **重新布局的封面**：左侧是华文中宋的欢迎语、喜欢的诗句，以及「计算机图形学 · 三维重建」研究方向名片；右侧是一张竖排索引卡，最上方是醒目的「笔记库」按钮，下面竖排四个记录方向。
- **课程笔记书架**：`Games101`（13 页）与 `PyTorch`（6 页）的手写笔记原图已整理成两本可翻阅的图册；`Games202` 与新增的 **`项目学习笔记`** 已预留位置。以后只需在 GitHub 网页把新图片上传到 `public/notes/games202/` 或 `public/notes/project-notes/`，GitHub Actions 会自动生成缩略图、读取尺寸并把它变成可翻阅的图册，无需改代码。
- **为手写笔记做的阅读器**：缩略图目录、上一页 / 下一页、键盘方向键、进度条、点击放大、原图缩放（60%–250%）与放大镜内翻页，手机端也顺手。
- **2027 年计划**：把年度清单重新排成一页温暖的手帐式海报：创造、山野、影像三组、十件想完成的事，由首页、顶部导航与页脚进入。
- **四种记录方向**：文献阅读、学习笔记、实验记录、思考复盘，各有自己的颜色与档案。
- **真正适合研习的排版**：中文长文阅读体验、公式（KaTeX）、代码高亮、表格、脚注、目录与阅读进度。
- **找得到过去的自己**：全文搜索、方向与标签组合筛选、按年份归档、RSS 订阅。
- **有个人气质**：暖纸色与墨绿色的手记风格、响应式布局、深色模式、为中文标题做的按词断行。
- **对零基础友好**：浏览器里就能写日志；电脑本地也可以用一条命令从模板新建草稿。

![日志列表页](docs/preview/logs-desktop.png)

![课程笔记库](docs/preview/notes-library.png)

![Games101 手写笔记图册](docs/preview/gallery-games101.png)

![2027 年计划](docs/preview/plan-2027.png)

## 三分钟开始写第一篇日志

最省事的方式是**只在 GitHub 网页上操作**，不需要安装任何软件：

1. 打开仓库的 [`src/content/logs`](https://github.com/HaoTian-2007/HaoTian-2007.github.io/tree/main/src/content/logs) 文件夹。
2. 点击右上角 **Add file → Create new file**。
3. 文件名写成 `2026-12-21-my-first-log.md` 这样的格式：日期 + 英文短名 + `.md`。
4. 把 [日志模板](templates/log-template.md) 的内容复制进去，把标题、摘要、日期、分类和标签改成你的，把 `draft` 改成 `false`。
5. 在 `---` 下面写正文，然后点击 **Commit changes…**，直接提交到 `main` 分支。
6. 等待 1–3 分钟，GitHub Actions 会自动重新构建并发布；刷新 <https://haotian-2007.github.io/> 就能看到。

更详细的每一个点击步骤、Markdown 速查、字段说明和故障排查，都在 **[手把手使用指南](docs/GUIDE.md)** 里。

如果是某门课的文字笔记，只需要在 frontmatter 里多加一行 `course: "Games202"`，它就会同时出现在「笔记库」的「课程手记」里。图片笔记则是真正的「放进文件夹就上架」：把图片上传到 [`public/notes/`](public/notes) 的对应课程目录，构建脚本 [`scripts/prepare-course-notes.mjs`](scripts/prepare-course-notes.mjs) 会自动生成缩略图和图册清单。

## 网站包含什么

| 页面 | 地址 | 可以做什么 |
| --- | --- | --- |
| 首页 | `/` | 左侧欢迎语、诗句与研究方向；右侧竖排「笔记库」与四个方向；下方最近日志 |
| 笔记库 | `/notes/` | 四本笔记的封面书架；当前显示 4 门课程、19 页已上传的手写笔记 |
| Games101 图册 | `/notes/games101/` | 13 页图形学手写笔记，支持目录、翻页、深链接与高清放大 |
| PyTorch 图册 | `/notes/pytorch/` | 6 页深度学习手写笔记，完整原图阅读器 |
| Games202 预留页 | `/notes/games202/` | 实时渲染笔记的「即将更新」占位页；在 GitHub 上传图片后自动变成图册 |
| 项目学习笔记 | `/notes/project-notes/` | 新预留的项目实践笔记位置；把图片上传到 `public/notes/project-notes/` 即自动上架 |
| 2027 计划 | `/2027/` | 年度清单：创造、山野、影像，十件事 |
| 日志 | `/logs/` | 搜索标题与全文、按方向或标签筛选、可直接分享筛选链接 |
| 日志详情 | `/logs/<文件名>/` | 阅读正文、目录导航、阅读进度、复制代码与链接、相邻文章 |
| 归档 | `/archive/` | 按年份与日期回看全部记录 |
| 关于 | `/about/` | 你的自我介绍、小档案与四个记录方向 |
| RSS | `/rss.xml` | 用阅读器订阅更新 |
| 站点地图 | `/sitemap-index.xml` | 方便搜索引擎收录 |
| 404 | 任意不存在的路径 | 友好的自定义提示页 |

目前网站里是 Hattie 亲手写下的真实日志与自我介绍。最初的四篇示范已经由你替换成自己的内容，新框架不会再生成或覆盖你的日志。

## 本地开发（可选）

只在 GitHub 网页上写日志，不需要看这一节。如果你想在电脑上预览、测试或修改网站外观：

**环境要求**：Node.js 24（或符合 `package.json` 中 `engines` 的版本）与 pnpm 11。

```bash
# 安装依赖
pnpm install

# 启动本地写作预览，默认打开 http://localhost:4321/
pnpm dev

# 从模板新建一篇草稿
pnpm new -- "理解交叉熵损失" --category 学习笔记 --slug cross-entropy

# 类型与内容检查
pnpm check

# 生成可部署的静态网站到 dist/
pnpm build

# 预览构建结果
pnpm preview
```

验收测试使用电脑上已安装的 Chrome 或 Edge，需要先在另一个终端运行 `pnpm preview`：

```bash
pnpm test:site
```

测试覆盖 20 组场景：构建产物与 19 组原图/缩略图、断链、桌面与移动端全页面、横向溢出、新封面左右布局与竖排菜单、深色模式下研究方向名片可读性、四本笔记的书架、图册翻页/键盘/缩略图/深链接、原图放大与缩放、Games202 与项目学习笔记预留页、2027 计划全部条目、主题切换与记忆、移动菜单、方向与标签筛选、全文搜索、可分享 URL、真实文章目录与列表、阅读进度、复制链接、归档、关于与 404。

> 想在其他电脑上运行 `pnpm test:site`：Linux 可用 `xvfb-run pnpm test:site`，macOS / Windows 直接运行即可；也可以通过 `CHROME_PATH` 指定浏览器。

## 自定义网站

| 想修改什么 | 改哪里 |
| --- | --- |
| 网站名、署名、简介、GitHub 链接、邮箱 | [`src/data/site.ts`](src/data/site.ts) 顶部的 `SITE` |
| 首页大标题与诗句 | [`src/data/site.ts`](src/data/site.ts) 的 `HERO` |
| 封面左侧的研究方向 | [`src/data/site.ts`](src/data/site.ts) 的 `RESEARCH` |
| 笔记库的标题与简介 | [`src/data/site.ts`](src/data/site.ts) 的 `COURSE_LIBRARY` |
| 课程书架的名称、简介与配色 | [`src/data/course-notes.ts`](src/data/course-notes.ts) 的 `catalog`；页数、状态与缩略图会自动生成 |
| 手写笔记图片 | [`public/notes/`](public/notes)：上传到 `games101`、`pytorch` 或 `games202` 文件夹即可，`thumbs/` 里的缩略图由构建自动生成 |
| 2027 年度清单的条目 | [`src/pages/2027/index.astro`](src/pages/2027/index.astro) 顶部的 `sections` |
| 「关于」页的自我介绍、关键词、座右铭 | [`src/data/site.ts`](src/data/site.ts) 的 `ABOUT` |
| 四个记录方向的名称、描述、引导问题 | [`src/data/site.ts`](src/data/site.ts) 的 `CATEGORIES`（专属颜色在各组件的 `--tone` 变量中） |
| 主题色、字体、间距、深浅色配色 | [`src/styles/global.css`](src/styles/global.css) 顶部的设计变量 |
| 网站图标与社交分享封面 | [`public/`](public) 中的 `favicon.svg`、`apple-touch-icon.png`、`og-cover.png` |
| 新日志模板 | [`templates/log-template.md`](templates/log-template.md) |
| 部署设置 | [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) |

关于页的自我介绍、座右铭、关键词，以及四个记录方向的描述与提示问题，都已经保留你在 GitHub 上亲手修改的版本。

### 关于字体

网站优先使用 **华文中宋（STZhongsong）**：标题、诗句、导航与正文都会先尝试本机的华文中宋。它是系统商业字体，字体文件不随本仓库分发；在未安装华文中宋的设备上，会自动回退到开源的思源宋体 / 思源黑体（Fontsource 自带），布局不受影响。因此这台已安装华文中宋的电脑能看到你最喜欢的字形，而其他访客看到的是风格相近的宋体回退方案。

## 自动发布是如何工作的

```text
你在 src/content/logs/ 新建或修改 Markdown
        ↓  git push 到 main（或直接在 GitHub 网页提交）
GitHub Actions：pnpm install → pnpm build → 生成 dist/
        ↓  actions/upload-pages-artifact
GitHub Pages：actions/deploy-pages
        ↓
https://haotian-2007.github.io/ 更新
```

工作流在每次推送到 `main` 时自动运行，也可以在仓库的 **Actions** 页面手动选择 `Deploy H·T Log to GitHub Pages` → **Run workflow**。Pages 的发布源设置为 **GitHub Actions**。

## 隐私提醒

这是一个公开仓库，**提交到仓库里的所有内容（包括 `draft: true` 的草稿和历史记录）都可能被任何人看到**。`draft: true` 只是让文章不出现在生成的网站上，不是隐私保护。

请只把愿意公开的、经过筛选的日志推到 GitHub。未发表的实验数据、密码与令牌、他人隐私信息、尚未公开的科研内容，请留在本地或其他私有空间。

`public/notes/` 下的课程原图同样是公开可下载的：目前有 Games101 的 13 页与 PyTorch 的 6 页（图片无 EXIF 定位等元数据，PyTorch 笔记带有西安交通大学信纸抬头）。上传前已确认没有额外添加的姓名、学号或联系方式；若以后希望撤下某一页，删除原图（以及已经提交到仓库的对应缩略图），下次构建会自动更新页数。

## 项目结构

```text
.
├─ .github/workflows/deploy.yml   # 推送到 main 后自动构建并发布到 GitHub Pages
├─ docs/
│  ├─ GUIDE.md                    # 零基础手把手使用指南
│  └─ preview/                    # 页面预览图
├─ public/                        # 图标、社交分享封面等原样复制的静态资源
├─ scripts/new-log.mjs            # 本地新建草稿的小工具
├─ src/
│  ├─ components/                 # 页头、页脚、图标、日志卡片
│  ├─ content/logs/               # ★ 你的日志都写在这里（Markdown）
│  ├─ data/site.ts                # ★ 站点名片、自我介绍、导航
│  ├─ layouts/BaseLayout.astro     # 全站 HTML 外壳与主题脚本
│  ├─ lib/                        # 内容读取、阅读时间、链接、中文标题断行
│  ├─ pages/                      # 首页、日志、归档、关于、RSS、搜索索引等
│  ├─ styles/global.css           # 设计变量、版式与 Markdown 阅读样式
│  └─ content.config.ts           # 日志字段校验规则
├─ templates/log-template.md      # 新日志模板
├─ tests/site.spec.mjs            # 浏览器验收测试
├─ astro.config.mjs               # 站点地址、Markdown 公式与代码高亮配置
└─ package.json
```

## 技术栈

Astro 5 · TypeScript · 原生 CSS · KaTeX · 华文中宋（本机优先）与 Fontsource 回退字体（Newsreader、Noto Serif SC、Noto Sans SC、JetBrains Mono）· @astrojs/rss · @astrojs/sitemap · pnpm · GitHub Actions · GitHub Pages。

---

慢慢来，比较快。愿这本小站陪你走很远。
