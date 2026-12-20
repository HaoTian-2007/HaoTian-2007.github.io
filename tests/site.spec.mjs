#!/usr/bin/env node
/**
 * H·T Log 验收测试。
 *
 * 使用方式（先构建并启动本地预览，例如在另一个终端运行 pnpm preview）：
 *   SITE_URL=http://127.0.0.1:4321 pnpm test:site
 *
 * 默认使用电脑上已安装的 Chrome / Edge，不需要另外下载浏览器。
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const base = (process.env.SITE_URL || 'http://127.0.0.1:4321').replace(/\/$/, '');

const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].filter(Boolean);
const executablePath = chromeCandidates.find((candidate) => existsSync(candidate));
if (!executablePath) {
  console.error('找不到 Chrome 或 Edge。请设置环境变量 CHROME_PATH 后重试。');
  process.exit(1);
}

const browser = await chromium.launch({ executablePath, headless: true });
let passed = 0;
const failures = [];

async function test(name, fn) {
  try {
    await fn();
    console.log(`  ✓ ${name}`);
    passed += 1;
  } catch (error) {
    console.error(`  ✗ ${name}\n    ${String(error.message).split('\n').join('\n    ')}`);
    failures.push(name);
  }
}

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console: ${message.text()}`);
  });
  page.on('requestfailed', (request) => errors.push(`requestfailed: ${request.url()}`));
  return errors;
}

async function open(context, path, errors, waitUntil = 'networkidle') {
  const page = await context.newPage();
  if (errors) watchErrors(page);
  const response = await page.goto(base + path, { waitUntil, timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  return { page, response };
}

const routes = [
  '/',
  '/logs/',
  '/logs/2026-12-20-why-i-keep-a-research-log/',
  '/logs/2026-12-18-gradient-descent-in-pytorch/',
  '/logs/2026-12-15-three-questions-for-reading-papers/',
  '/logs/2026-12-12-what-to-record-in-a-reproducible-experiment/',
  '/archive/',
  '/about/',
];

console.log('\nH·T Log 网站验收\n');

await test('构建产物：页面、RSS、站点地图、搜索索引与社交封面齐全', async () => {
  const expected = [
    'index.html',
    '404.html',
    'logs/index.html',
    'archive/index.html',
    'about/index.html',
    'rss.xml',
    'sitemap-index.xml',
    'robots.txt',
    'search-index.json',
    'og-cover.png',
    'apple-touch-icon.png',
    'favicon.svg',
    'logs/2026-12-18-gradient-descent-in-pytorch/index.html',
  ];
  for (const file of expected) assert.ok(existsSync(join(dist, file)), `缺少 dist/${file}`);

  const index = JSON.parse(readFileSync(join(dist, 'search-index.json'), 'utf8'));
  assert.equal(index.length, 4);
  assert.ok(index.some((entry) => entry.text.includes('反向传播') && entry.text.includes('自动求导')));

  const rss = readFileSync(join(dist, 'rss.xml'), 'utf8');
  assert.equal((rss.match(/<item>/g) || []).length, 4);
  assert.ok(rss.includes('https://haotian-2007.github.io/logs/2026-12-18-gradient-descent-in-pytorch/'));
  assert.ok(rss.includes('<language>zh-CN</language>'));

  const sitemapFiles = readdirSync(dist).filter((name) => name.startsWith('sitemap-') && name.endsWith('.xml'));
  assert.ok(sitemapFiles.length >= 1);
  const sitemap = sitemapFiles.map((name) => readFileSync(join(dist, name), 'utf8')).join('\n');
  for (const route of routes) assert.ok(sitemap.includes(`https://haotian-2007.github.io${route}`), `sitemap 缺少 ${route}`);
  assert.ok(!sitemap.includes('404'));

  const robots = readFileSync(join(dist, 'robots.txt'), 'utf8');
  assert.ok(robots.includes('Sitemap: https://haotian-2007.github.io/sitemap-index.xml'));

  const home = readFileSync(join(dist, 'index.html'), 'utf8');
  assert.ok(home.includes('property="og:image" content="https://haotian-2007.github.io/og-cover.png"'));
  assert.ok(home.includes('rel="canonical" href="https://haotian-2007.github.io/"'));
});

await test('站内链接与静态资源没有断链', async () => {
  const htmlFiles = [];
  const walk = (folder) => {
    for (const name of readdirSync(folder)) {
      const full = join(folder, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith('.html')) htmlFiles.push(full);
    }
  };
  walk(dist);
  assert.equal(htmlFiles.length, 9);
  const broken = [];
  for (const file of htmlFiles) {
    const html = readFileSync(file, 'utf8');
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const raw = match[1].replaceAll('&amp;', '&');
      if (!raw.startsWith('/') || raw.startsWith('//')) continue;
      const pathname = decodeURIComponent(raw.split('#')[0].split('?')[0]);
      const candidates = pathname.endsWith('/') ? [join(dist, pathname, 'index.html')] : [join(dist, pathname), join(dist, pathname, 'index.html')];
      if (!candidates.some((candidate) => existsSync(candidate) && statSync(candidate).isFile())) {
        broken.push(`${relative(dist, file)} → ${raw}`);
      }
    }
  }
  assert.deepEqual(broken, []);
});

await test('桌面端：全部页面返回 200，标题、描述、页脚完整且没有脚本错误', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  for (const route of routes) {
    const errors = [];
    const { page, response } = await open(context, route, errors);
    assert.equal(response.status(), 200, `${route} 状态码异常`);
    assert.ok((await page.title()).includes('H·T Log'), `${route} 标题缺少站名`);
    assert.ok((await page.locator('meta[name="description"]').getAttribute('content')).length > 10);
    assert.equal(await page.locator('footer.site-footer').count(), 1);
    assert.deepEqual(errors, [], `${route} 出现错误`);
    await page.close();
  }
  await context.close();
});

await test('响应式：1440 / 1024 / 768 / 390 / 360 宽度下没有横向溢出', async () => {
  for (const width of [1440, 1024, 768, 390, 360]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: 'light' });
    for (const route of routes) {
      // 这一步只检查布局与字体渲染；远程验收时不必等待所有网络连接空闲。
      const { page } = await open(context, route, undefined, 'load');
      // 入场动画会短暂位移；检查静态布局时先关闭动画，避免把过渡帧误判为溢出。
      await page.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important}' });
      const metrics = await page.evaluate(() => ({
        viewport: window.innerWidth,
        docWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth,
        titleRight: document.querySelector('.article-hero__title')?.getBoundingClientRect().right ?? 0,
      }));
      assert.ok(metrics.docWidth <= metrics.viewport + 1, `${route} @${width}: 页面宽度 ${metrics.docWidth} > ${metrics.viewport}`);
      assert.ok(metrics.bodyWidth <= metrics.viewport + 1, `${route} @${width}: body 宽度 ${metrics.bodyWidth} > ${metrics.viewport}`);
      if (metrics.titleRight) assert.ok(metrics.titleRight <= metrics.viewport + 1, `${route} @${width}: 文章标题超出视口`);
      await page.close();
    }
    await context.close();
  }
});

await test('首页改版：欢迎标题、喜欢的话、科研方向卡片、简洁布局与华文中宋字体栈', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const errors = [];
  const { page } = await open(context, '/', errors);

  const heading = (await page.locator('h1').innerText()).replace(/\s+/g, '');
  assert.equal(heading, 'Hi！这里是HTLog。');
  const quote = await page.locator('.hero__quote').innerText();
  assert.ok(quote.includes('料青山略输我峥嵘，'));
  assert.ok(quote.includes('判江河亦低我磅礴'));

  const focusCard = page.locator('.focus-card');
  assert.equal(await focusCard.count(), 1);
  const focusText = (await focusCard.textContent()).replace(/\s+/g, ' ');
  for (const text of ['当前研究方向', '三维重建', '3D Reconstruction', '计算机图形学', 'Computer Graphics']) {
    assert.ok(focusText.includes(text), `研究方向卡片缺少：${text}`);
  }
  assert.equal(await page.locator('.focus-card .mesh').count(), 1);
  assert.equal(await page.locator('.directions__nav .direction').count(), 4);

  const homeText = await page.locator('main').innerText();
  for (const oldText of ['把问题记下来', '让思考有迹可循', '知识的地图', '四条线索', 'Recorded with care']) {
    assert.ok(!homeText.includes(oldText), `首页不应再出现旧文案：${oldText}`);
  }
  assert.equal(await page.locator('.hero__foot').count(), 0);
  assert.equal(await page.locator('.themes').count(), 0);

  const fontStack = await page.locator('h1').evaluate((el) => getComputedStyle(el).fontFamily);
  assert.ok(fontStack.includes('STZhongsong'), '首页标题应优先使用华文中宋');
  const quoteFont = await page.locator('.hero__quote').evaluate((el) => getComputedStyle(el).fontFamily);
  assert.ok(quoteFont.includes('STZhongsong'), '诗句应优先使用华文中宋');
  assert.deepEqual(errors, []);
  await context.close();
});

await test('外观切换：深色模式生效、记忆选择并在刷新后保持', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const errors = [];
  const { page } = await open(context, '/', errors);
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  assert.equal(await page.getAttribute('html', 'data-theme'), 'light');
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.locator('[data-theme-toggle]').click();
  assert.equal(await page.getAttribute('html', 'data-theme'), 'dark');
  assert.equal(await page.evaluate(() => localStorage.getItem('htlog-theme')), 'dark');
  await page.waitForTimeout(500);
  const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  assert.notEqual(lightBg, darkBg);
  await page.reload({ waitUntil: 'networkidle' });
  assert.equal(await page.getAttribute('html', 'data-theme'), 'dark');
  await page.locator('[data-theme-toggle]').click();
  assert.equal(await page.getAttribute('html', 'data-theme'), 'light');
  assert.deepEqual(errors, []);
  await context.close();
});

await test('移动端：折叠菜单可打开、可按 Esc 关闭，导航链接完整', async () => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: 'light' });
  const errors = [];
  const { page } = await open(context, '/', errors);
  const nav = page.locator('#site-nav');
  const toggle = page.locator('[data-nav-toggle]');
  await page.waitForTimeout(350);
  assert.equal(await nav.isVisible(), false);
  await toggle.click();
  await page.waitForTimeout(350);
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(await nav.isVisible(), true);
  const labels = (await nav.locator('.site-nav__link').allInnerTexts()).map((text) => text.replace(/\d+/g, '').trim());
  assert.deepEqual(labels, ['首页', '日志', '归档', '关于']);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(350);
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(await nav.isVisible(), false);
  assert.deepEqual(errors, []);
  await context.close();
});

await test('日志页：方向筛选、标签筛选、组合为空与重置', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const errors = [];
  const { page } = await open(context, '/logs/', errors);
  const visibleCards = page.locator('[data-log]:visible');
  const titles = async () => (await visibleCards.locator('.log-card__title').allInnerTexts()).map((text) => text.trim());
  assert.equal(await visibleCards.count(), 4);
  assert.equal((await page.locator('[data-result-count]').innerText()).trim(), '共 4 篇记录');

  await page.locator('[data-filter-category="学习笔记"]').click();
  assert.deepEqual(await titles(), ['用 PyTorch 理解一次梯度下降']);
  assert.equal(await page.locator('[data-result-count]').innerText(), '找到 1 篇记录');
  assert.equal(new URL(page.url()).searchParams.get('category'), '学习笔记');

  await page.locator('[data-filter-category="all"]').click();
  assert.equal(await visibleCards.count(), 4);
  assert.equal(new URL(page.url()).search, '');

  await page.locator('[data-filter-tag="PyTorch"]').click();
  assert.deepEqual(await titles(), ['用 PyTorch 理解一次梯度下降']);
  assert.equal(await page.locator('[data-filter-tag="PyTorch"]').getAttribute('aria-pressed'), 'true');

  await page.locator('[data-filter-category="文献阅读"]').click();
  assert.equal(await visibleCards.count(), 0);
  assert.equal(await page.locator('[data-empty]').isVisible(), true);
  assert.equal((await page.locator('[data-result-count]').innerText()).trim(), '没有匹配的记录');

  await page.locator('[data-reset-filters]').click();
  assert.equal(await visibleCards.count(), 4);
  assert.equal(new URL(page.url()).search, '');
  assert.equal(await page.locator('[data-filter-category="all"]').getAttribute('aria-pressed'), 'true');
  assert.deepEqual(errors, []);
  await context.close();
});

await test('日志页：全文检索、多关键词、空结果、Esc 清空与 / 快捷键', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const errors = [];
  const { page } = await open(context, '/logs/', errors);
  const input = page.locator('[data-search-input]');
  const titles = async () => (await page.locator('[data-log]:visible .log-card__title').allInnerTexts()).map((text) => text.trim());

  await input.fill('反向传播');
  assert.deepEqual(await titles(), ['用 PyTorch 理解一次梯度下降']);
  assert.equal(new URL(page.url()).searchParams.get('q'), '反向传播');
  assert.equal(await page.locator('[data-search-clear]').isVisible(), true);

  await input.fill('PyTorch 梯度');
  assert.deepEqual(await titles(), ['用 PyTorch 理解一次梯度下降']);

  await input.fill('随机种子');
  assert.deepEqual(await titles(), ['读一篇论文时，先问这三个问题', '一次可复现的实验，应该记下什么？']);

  await input.fill('绝对不存在的关键词xyz');
  assert.equal(await page.locator('[data-empty]').isVisible(), true);

  await page.keyboard.press('Escape');
  assert.equal(await input.inputValue(), '');
  assert.equal(await page.locator('[data-log]:visible').count(), 4);

  await page.locator('.page-hero__title').click();
  await page.keyboard.press('/');
  assert.equal(await page.evaluate(() => document.activeElement?.id), 'log-search');
  assert.deepEqual(errors, []);
  await context.close();
});

await test('日志页：URL 可以直接分享已筛选的结果', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const first = await open(context, `/logs/?category=${encodeURIComponent('实验记录')}`);
  assert.equal(await first.page.locator('[data-log]:visible').count(), 1);
  assert.ok((await first.page.locator('[data-log]:visible .log-card__title').innerText()).includes('可复现'));
  assert.equal(await first.page.locator('[data-filter-category="实验记录"]').getAttribute('aria-pressed'), 'true');
  await first.page.close();

  const second = await open(context, `/logs/?tag=${encodeURIComponent('科研习惯')}`);
  assert.equal(await second.page.locator('[data-log]:visible').count(), 1);
  assert.ok((await second.page.locator('[data-log]:visible .log-card__title').innerText()).includes('写在开始'));
  assert.equal(await second.page.locator('[data-filter-tag="科研习惯"]').getAttribute('aria-pressed'), 'true');
  await second.page.close();
  await context.close();
});

await test('文章排版：公式正常渲染、目录在右、表格包装、脚注不进入目录', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const errors = [];
  const first = await open(context, '/logs/2026-12-18-gradient-descent-in-pytorch/', errors);
  const page = first.page;
  assert.equal((await page.locator('h1').innerText()).trim(), '用 PyTorch 理解一次梯度下降');
  assert.ok((await page.locator('.katex').count()) >= 15, 'KaTeX 公式数量异常');
  assert.equal(await page.locator('.katex-error, .katex [style*="#cc0000"]').count(), 0);
  const annotations = await page.locator('.katex annotation').evaluateAll((nodes) => nodes.map((node) => node.textContent ?? ''));
  assert.ok(annotations.some((tex) => tex.includes('L(w) = (w - 3)^2')));

  const mainBox = await page.locator('.article-main').boundingBox();
  const tocBox = await page.locator('.toc').boundingBox();
  assert.ok(mainBox.x + mainBox.width < tocBox.x, '目录应该位于正文右侧');
  assert.ok(mainBox.width >= 740, '正文宽度异常');
  assert.equal(await page.locator('.toc a').count(), 6);
  assert.ok(!(await page.locator('.toc').innerText()).includes('Footnotes'));

  const preCount = await page.locator('.prose pre').count();
  assert.equal(preCount, 3);
  assert.equal(await page.locator('.code-copy').count(), preCount);
  assert.equal(await page.locator('.prose table').count(), 1);
  assert.equal(await page.locator('.prose .table-wrap').count(), 1);

  const reading = await open(context, '/logs/2026-12-15-three-questions-for-reading-papers/', errors);
  assert.equal(await reading.page.locator('.footnotes').count(), 1);
  assert.ok((await reading.page.locator('.footnotes').innerText()).includes('How to Read a Paper'));
  assert.ok(!(await reading.page.locator('.toc').innerText()).includes('Footnotes'));
  const nowrap = await reading.page.locator('.prose tbody td:first-child').first().evaluate((el) => getComputedStyle(el).whiteSpace);
  assert.equal(nowrap, 'nowrap');
  await reading.page.close();
  assert.deepEqual(errors, []);
  await context.close();
});

await test('文章交互：阅读进度、目录高亮、复制代码与复制链接', async () => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    colorScheme: 'light',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const errors = [];
  const { page } = await open(context, '/logs/2026-12-18-gradient-descent-in-pytorch/', errors);
  const progressAtTop = await page.locator('[data-reading-progress]').evaluate((el) => el.style.transform);
  assert.ok(progressAtTop === 'scaleX(0)' || progressAtTop === '', `顶部进度异常：${progressAtTop}`);

  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await page.waitForTimeout(500);
  const progressAtBottom = await page.locator('[data-reading-progress]').evaluate((el) => el.style.transform);
  assert.equal(progressAtBottom, 'scaleX(1)');
  assert.equal(await page.locator('.toc a.is-active').innerText(), '参考资料');

  await page.locator('.code-copy').first().click();
  await page.waitForTimeout(150);
  assert.equal(await page.locator('.code-copy').first().innerText(), '已复制');
  const copiedCode = await page.evaluate(() => navigator.clipboard.readText());
  assert.ok(copiedCode.includes('import torch'));
  assert.ok(copiedCode.includes('loss.backward()'));
  assert.ok(!copiedCode.includes('已复制'));

  await page.locator('[data-copy-link]').click();
  await page.waitForTimeout(150);
  assert.equal(await page.locator('[data-copy-label]').innerText(), '链接已复制');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), page.url());
  assert.deepEqual(errors, []);
  await context.close();
});

await test('深浅色文章：代码高亮会随主题切换为对应的配色', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const { page } = await open(context, '/logs/2026-12-18-gradient-descent-in-pytorch/');
  const token = page.locator('.prose pre code span[style]').first();
  const lightColor = await token.evaluate((el) => getComputedStyle(el).color);
  const pre = page.locator('.prose pre').first();
  const lightBg = await pre.evaluate((el) => getComputedStyle(el).backgroundColor);
  await page.locator('[data-theme-toggle]').click();
  const darkColor = await token.evaluate((el) => getComputedStyle(el).color);
  const darkBg = await pre.evaluate((el) => getComputedStyle(el).backgroundColor);
  assert.notEqual(lightColor, darkColor);
  assert.notEqual(lightBg, darkBg);
  assert.equal(darkColor, 'rgb(249, 117, 131)');
  await context.close();
});

await test('归档与关于：年份分组、条目数量、GitHub 入口正确', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const archive = await open(context, '/archive/');
  assert.equal(await archive.page.locator('.year-group').count(), 1);
  assert.equal((await archive.page.locator('.year-heading__number').innerText()).trim(), '2026');
  assert.equal(await archive.page.locator('.entry').count(), 4);
  assert.ok((await archive.page.locator('.archive-hero__meta').innerText()).includes('2026 年'));
  assert.equal(await archive.page.locator('.entry__link').first().getAttribute('href'), '/logs/2026-12-20-why-i-keep-a-research-log/');
  await archive.page.close();

  const about = await open(context, '/about/');
  assert.ok((await about.page.locator('h1').innerText()).includes('Hattie'));
  assert.equal(await about.page.locator('.topic-card').count(), 4);
  assert.equal(await about.page.locator('a.btn--primary').first().getAttribute('href'), 'https://github.com/HaoTian-2007');
  assert.ok((await about.page.locator('.book-cover').innerText()).includes('H·T'));
  await about.page.close();
  await context.close();
});

await test('自定义 404 页面可以独立访问并返回正确内容', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const { page, response } = await open(context, '/404.html');
  assert.equal(response.status(), 200);
  assert.ok((await page.locator('h1').innerText()).includes('还在思考中'));
  assert.equal(await page.locator('.not-found__number span').innerText(), '0');
  await context.close();
});

await browser.close();
console.log(`\n验收结果：${passed} 项通过，${failures.length} 项失败。`);
if (failures.length) {
  console.error(`失败项目：\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
