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
  '/notes/',
  '/notes/games101/',
  '/notes/pytorch/',
  '/notes/games202/',
  '/notes/project-notes/',
  '/logs/',
  '/logs/2026-12-22-letter/',
  '/logs/2026-12-22-start-my-project/',
  '/logs/2026-12-21-my-first-log/',
  '/logs/2026-12-21/',
  '/archive/',
  '/about/',
  '/2027/',
];

console.log('\nH·T Log 网站验收\n');

await test('构建产物：页面、RSS、站点地图、搜索索引与社交封面齐全', async () => {
  const expected = [
    'index.html',
    '404.html',
    'notes/index.html',
    'notes/games101/index.html',
    'notes/pytorch/index.html',
    'notes/games202/index.html',
    'notes/project-notes/index.html',
    '2027/index.html',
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
    'logs/2026-12-21/index.html',
    'logs/2026-12-21-my-first-log/index.html',
    'logs/2026-12-22-letter/index.html',
    'logs/2026-12-22-start-my-project/index.html',
  ];
  for (const file of expected) assert.ok(existsSync(join(dist, file)), `缺少 dist/${file}`);

  // 手写笔记原图与缩略图：Games101 13 页 + PyTorch 6 页。
  for (const [slug, count] of [['games101', 13], ['pytorch', 6]]) {
    for (let page = 1; page <= count; page += 1) {
      const name = `page-${String(page).padStart(2, '0')}`;
      assert.ok(existsSync(join(dist, 'notes', slug, `${name}.jpg`)), `缺少 ${slug} 原图 ${name}.jpg`);
      assert.ok(existsSync(join(dist, 'notes', slug, 'thumbs', `${name}.webp`)), `缺少 ${slug} 缩略图 ${name}.webp`);
    }
  }

  const index = JSON.parse(readFileSync(join(dist, 'search-index.json'), 'utf8'));
  assert.equal(index.length, 4);
  assert.ok(index.some((entry) => entry.text.includes('包围盒') && entry.text.includes('参照物')));
  assert.ok(index.some((entry) => entry.text.includes('蓝色大肥鱼')));
  assert.ok(index.some((entry) => entry.text.includes('实时光线追踪') && entry.text.includes('Games202')));
  assert.ok(index.some((entry) => entry.text.includes('给去年自己的一封信')));

  const rss = readFileSync(join(dist, 'rss.xml'), 'utf8');
  assert.equal((rss.match(/<item>/g) || []).length, 4);
  assert.ok(rss.includes('https://haotian-2007.github.io/logs/2026-12-22-letter/'));
  assert.ok(rss.includes('https://haotian-2007.github.io/logs/2026-12-22-start-my-project/'));
  assert.ok(rss.includes('https://haotian-2007.github.io/logs/2026-12-21/'));
  assert.ok(rss.includes('https://haotian-2007.github.io/logs/2026-12-21-my-first-log/'));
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
  assert.equal(htmlFiles.length, 15);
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
    assert.ok((await page.locator('meta[name="description"]').getAttribute('content')).length > 0, `${route} 缺少描述`);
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

await test('首页封面：左侧欢迎语与研究方向，右侧竖排笔记库和四个方向', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const errors = [];
  const { page } = await open(context, '/', errors);

  const heading = (await page.locator('h1').innerText()).replace(/\s+/g, '');
  assert.equal(heading, 'Hi！这里是HTLog');
  const quote = await page.locator('.hero__quote').innerText();
  assert.ok(quote.includes('料青山略输我峥嵘'));
  assert.ok(quote.includes('判江河亦低我磅礴'));

  const researchNote = page.locator('.research-note');
  assert.equal(await researchNote.count(), 1);
  assert.equal(await page.locator('.hero__content .research-note').count(), 1, '研究方向应位于封面左侧');
  const researchText = (await researchNote.textContent()).replace(/\s+/g, ' ');
  for (const text of ['当前研究方向', '三维重建', '3D Reconstruction', '计算机图形学', 'Computer Graphics']) {
    assert.ok(researchText.includes(text), `研究方向名片缺少：${text}`);
  }
  assert.equal(await researchNote.locator('.mesh').count(), 1);
  assert.equal(await page.locator('.focus-card').count(), 0);

  const libraryButton = page.locator('.hero__menu .library-button');
  assert.equal(await libraryButton.count(), 1);
  assert.equal(await libraryButton.getAttribute('href'), '/notes/');
  const libraryText = (await libraryButton.textContent()).replace(/\s+/g, ' ');
  for (const text of ['笔记库', '各课程的学习笔记', 'Course notes']) {
    assert.ok(libraryText.includes(text), `笔记库按钮缺少：${text}`);
  }

  const directions = page.locator('.hero__menu .cover-direction');
  assert.equal(await directions.count(), 4);
  const directionLabels = (await directions.locator('.cover-direction__name').allInnerTexts()).map((text) => text.trim());
  assert.deepEqual(directionLabels, ['项目记录', '学习笔记', '实验日志', '思考复盘']);
  const directionBoxes = [];
  for (let index = 0; index < 4; index += 1) directionBoxes.push(await directions.nth(index).boundingBox());
  for (let index = 1; index < directionBoxes.length; index += 1) {
    assert.ok(directionBoxes[index].y > directionBoxes[index - 1].y + 20, '四个方向应在封面右侧竖排');
  }

  const researchBox = await researchNote.boundingBox();
  const menuBox = await page.locator('.hero__menu').boundingBox();
  const libraryBox = await libraryButton.boundingBox();
  assert.ok(researchBox.x + researchBox.width < menuBox.x, '研究方向在左、菜单在右');
  assert.ok(libraryBox.y < directionBoxes[0].y, '笔记库按钮应位于四个方向上方');
  assert.ok(directionBoxes[0].x > 720, '四个方向应位于封面右半侧');
  assert.equal(await page.locator('.directions__nav .direction').count(), 0, '旧的横向四个方向栏应由封面右侧菜单取代');
  assert.equal(await page.locator('header .site-nav a[href="/notes/"]').count(), 1, '顶部导航应包含笔记库');
  assert.equal(await page.locator('header .site-nav a[href="/2027/"]').count(), 1, '顶部导航应包含 2027 计划');
  assert.equal(await page.locator('.hero__actions a[href="/2027/"]').count(), 1, '封面应有 2027 清单入口');
  assert.equal(await page.locator('.recent__grid .log-card').count(), 3, '应展示最近三篇真实日志');
  assert.equal(await page.locator('.recent__grid').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length), 3);

  const homeText = await page.locator('main').innerText();
  for (const oldText of ['把问题记下来', '让思考有迹可循', '知识的地图', '四条线索', 'Recorded with care', '好奇心是起点']) {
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

await test('深色模式：左侧研究方向名片保持浅色纸张与清晰文字', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'dark' });
  const errors = [];
  const { page } = await open(context, '/', errors);
  assert.equal(await page.getAttribute('html', 'data-theme'), 'dark');
  const colors = await page.locator('.research-note').evaluate((note) => {
    const title = note.querySelector('.research-note__topic strong');
    const label = note.querySelector('.research-note__label');
    return {
      background: getComputedStyle(note).backgroundColor,
      title: getComputedStyle(title).color,
      label: getComputedStyle(label).color,
    };
  });
  assert.equal(colors.background, 'rgb(251, 244, 228)');
  assert.equal(colors.title, 'rgb(33, 49, 40)');
  assert.notEqual(colors.title, colors.background);
  assert.notEqual(colors.label, colors.background);
  const menuBg = await page.locator('.hero__menu').evaluate((el) => getComputedStyle(el).backgroundColor);
  assert.equal(menuBg, 'rgb(251, 244, 228)');
  assert.deepEqual(errors, []);
  await context.close();
});

await test('笔记库书架：Games101、PyTorch、Games202 与新加入的项目学习笔记', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const errors = [];
  const { page, response } = await open(context, '/notes/', errors);
  assert.equal(response.status(), 200);
  assert.equal((await page.locator('h1').innerText()).replace(/\s+/g, ''), '笔记库.');
  assert.equal(await page.locator('.site-nav__link[href="/notes/"]').getAttribute('aria-current'), 'page');
  const cards = page.locator('.shelf-card');
  assert.equal(await cards.count(), 4);
  const names = (await cards.locator('.shelf-card__body h2').allInnerTexts()).map((text) => text.trim());
  assert.deepEqual(names, ['Games101', 'PyTorch', 'Games202', '项目学习笔记']);
  const hrefs = await cards.locator('.shelf-card__link').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  assert.deepEqual(hrefs, ['/notes/games101/', '/notes/pytorch/', '/notes/games202/', '/notes/project-notes/']);
  assert.deepEqual(await cards.evaluateAll((items) => items.map((item) => item.getAttribute('data-status'))), ['available', 'available', 'upcoming', 'upcoming']);
  assert.deepEqual((await cards.locator('.shelf-card__badge').allInnerTexts()).map((text) => text.trim()), ['13 页', '06 页', '即将更新', '即将更新']);
  assert.equal(await cards.locator('.shelf-card__thumb').count(), 2);
  const firstCover = cards.first().locator('.shelf-card__thumb');
  await page.waitForFunction(() => {
    const image = document.querySelector('.shelf-card__thumb');
    return Boolean(image && image.complete && image.naturalWidth > 0);
  });
  assert.ok((await firstCover.getAttribute('src')).endsWith('/notes/games101/thumbs/page-01.webp'));
  assert.ok((await firstCover.evaluate((img) => img.naturalWidth)) > 0);
  assert.ok((await cards.nth(2).innerText()).includes('即将更新'));
  const projectText = (await cards.nth(3).innerText()).replace(/\s+/g, ' ');
  for (const phrase of ['项目学习笔记', '项目实践', '第一份项目学习笔记正在路上']) assert.ok(projectText.includes(phrase));
  assert.equal(await cards.nth(3).getAttribute('data-tone'), 'plum');
  const meta = (await page.locator('.notes-hero__meta').innerText()).replace(/\s+/g, ' ');
  assert.ok(meta.includes('04') && meta.includes('门课程') && meta.includes('19') && meta.includes('页手写笔记'));
  assert.deepEqual(errors, []);
  await context.close();
});

await test('手写笔记图册：翻页、键盘、缩略图、原图与深链接', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1050 }, colorScheme: 'light' });
  const errors = [];
  const { page, response } = await open(context, '/notes/games101/', errors);
  assert.equal(response.status(), 200);
  assert.equal((await page.locator('.gallery-hero__title').innerText()).replace(/\s+/g, ''), 'Games101.');
  assert.equal(await page.locator('.reader__thumb').count(), 13);
  assert.equal(await page.locator('.reader__thumb.is-active').count(), 1);
  const main = page.locator('[data-main-image]');
  const waitForOriginal = async (file) => {
    await page.waitForFunction(
      ([selector, expected]) => {
        const img = document.querySelector(selector);
        return Boolean(img && img.complete && img.naturalWidth === 1080 && img.getAttribute('src').endsWith(expected));
      },
      ['[data-main-image]', `/notes/games101/${file}`],
    );
  };
  await waitForOriginal('page-01.jpg');
  assert.equal((await main.getAttribute('width')), '1080');
  assert.equal((await page.locator('[data-prev]').first().isDisabled()), true);
  assert.equal((await page.locator('[data-next]').first().isDisabled()), false);
  assert.equal((await page.locator('[data-counter]').innerText()).trim(), '01');

  await page.locator('[data-next]').first().click();
  await waitForOriginal('page-02.jpg');
  assert.equal((await page.locator('[data-counter]').innerText()).trim(), '02');
  assert.equal((await page.locator('[data-current-number]').innerText()).trim(), '02');
  assert.equal(await page.locator('.reader__thumb').nth(1).getAttribute('aria-current'), 'true');
  assert.ok(await page.locator('.reader__original').getAttribute('href') === '/notes/games101/page-02.jpg' || (await page.locator('.reader__original').getAttribute('href')).endsWith('/notes/games101/page-02.jpg'));
  assert.equal((await main.getAttribute('alt')), 'Games101 手写笔记第 2 页');

  await page.keyboard.press('ArrowRight');
  await waitForOriginal('page-03.jpg');
  assert.equal((await page.locator('[data-counter]').innerText()).trim(), '03');

  await page.locator('.reader__thumb').nth(12).click();
  await waitForOriginal('page-13.jpg');
  assert.equal((await page.locator('[data-counter]').innerText()).trim(), '13');
  assert.equal(await page.locator('[data-next]').first().isDisabled(), true);
  assert.equal(new URL(page.url()).hash, '#page-13');

  await page.keyboard.press('Home');
  await waitForOriginal('page-01.jpg');
  assert.equal(new URL(page.url()).hash, '#page-01');
  assert.deepEqual(errors, []);
  await page.close();

  const deep = await open(context, '/notes/pytorch/#page-06', errors);
  assert.equal((await deep.page.locator('.gallery-hero__title').innerText()).replace(/\s+/g, ''), 'PyTorch.');
  assert.equal(await deep.page.locator('.reader__thumb').count(), 6);
  await deep.page.waitForFunction(() => {
    const img = document.querySelector('[data-main-image]');
    return Boolean(img && img.complete && img.naturalWidth === 1080 && img.getAttribute('src').endsWith('/notes/pytorch/page-06.jpg'));
  });
  assert.equal((await deep.page.locator('[data-counter]').innerText()).trim(), '06');
  assert.equal(await deep.page.locator('.reader__thumb').nth(5).getAttribute('aria-current'), 'true');
  await deep.page.close();
  assert.deepEqual(errors, []);
  await context.close();
});

await test('原图查看器：点击放大、缩放、在弹层中翻页与 Esc 关闭', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const errors = [];
  const { page } = await open(context, '/notes/games101/#page-02', errors);
  const dialog = page.locator('dialog[data-lightbox]');
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-main-image]');
    return Boolean(img && img.complete && img.naturalWidth === 1080);
  });
  assert.equal(await dialog.evaluate((el) => el.open), false);
  await page.locator('[data-lightbox-open]').click();
  assert.equal(await dialog.evaluate((el) => el.open), true);
  const lightboxImage = page.locator('[data-lightbox-image]');
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-lightbox-image]');
    return Boolean(img && img.complete && img.naturalWidth === 1080);
  });
  assert.ok((await lightboxImage.getAttribute('src')).endsWith('/notes/games101/page-02.jpg'));
  assert.equal((await page.locator('[data-lightbox-counter]').innerText()).trim(), '02');
  assert.equal((await page.locator('[data-zoom-label]').innerText()).trim(), '100%');
  const width100 = await lightboxImage.evaluate((img) => img.getBoundingClientRect().width);
  await page.locator('[data-zoom-in]').click();
  await page.waitForTimeout(380);
  assert.equal((await page.locator('[data-zoom-label]').innerText()).trim(), '125%');
  const width125 = await lightboxImage.evaluate((img) => img.getBoundingClientRect().width);
  assert.ok(width125 > width100 * 1.2, '放大后图片应更宽');
  await page.locator('[data-zoom-out]').click();
  await page.locator('[data-zoom-out]').click();
  assert.equal((await page.locator('[data-zoom-label]').innerText()).trim(), '75%');
  await page.locator('[data-zoom-in]').click();
  await page.locator('[data-lightbox-next]').click();
  await page.waitForFunction(() => {
    const img = document.querySelector('[data-lightbox-image]');
    return Boolean(img && img.complete && img.naturalWidth === 1080 && img.getAttribute('src').endsWith('/notes/games101/page-03.jpg'));
  });
  assert.equal((await page.locator('[data-lightbox-counter]').innerText()).trim(), '03');
  assert.ok((await page.locator('[data-main-image]').getAttribute('src')).endsWith('/notes/games101/page-03.jpg'));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(100);
  assert.equal(await dialog.evaluate((el) => el.open), false);
  assert.deepEqual(errors, []);
  await context.close();
});

await test('预留位置：Games202 与项目学习笔记的即将更新页面', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const { page, response } = await open(context, '/notes/games202/');
  assert.equal(response.status(), 200);
  assert.equal((await page.locator('.upcoming-title').innerText()).replace(/\s+/g, ''), 'Games202.');
  const text = (await page.locator('.upcoming-card').innerText()).replace(/\s+/g, ' ');
  for (const phrase of ['实时渲染', '位置已预留', '即将更新', '下一门课程的笔记位置已经留好']) {
    assert.ok(text.includes(phrase), `Games202 预留页缺少：${phrase}`);
  }
  assert.equal(await page.locator('[data-gallery-reader]').count(), 0);
  assert.equal(await page.locator('.upcoming-actions a[href="/notes/"]').count(), 1);
  await page.close();

  const project = await open(context, '/notes/project-notes/');
  assert.equal(project.response.status(), 200);
  assert.equal((await project.page.locator('.upcoming-title').innerText()).replace(/\s+/g, ''), '项目学习笔记.');
  const projectCopy = (await project.page.locator('.upcoming-card').innerText()).replace(/\s+/g, ' ');
  for (const phrase of ['项目实践', '位置已预留', '第一份项目学习笔记正在路上']) {
    assert.ok(projectCopy.includes(phrase), `项目学习笔记预留页缺少：${phrase}`);
  }
  assert.equal(await project.page.locator('[data-gallery-reader]').count(), 0);
  assert.equal(await project.page.locator('.site-nav__link[href="/notes/"]').getAttribute('aria-current'), 'page');
  assert.equal(await project.page.locator('.upcoming-actions a[href="/notes/"]').count(), 1);
  await project.page.close();
  await context.close();
});

await test('2027 计划：十件事按创造、山野、影像完整呈现', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1100 }, colorScheme: 'light' });
  const { page, response } = await open(context, '/2027/');
  assert.equal(response.status(), 200);
  assert.equal((await page.locator('.plan-year').innerText()).trim(), '2027');
  assert.ok((await page.locator('.plan-subtitle').innerText()).includes('TO-DO LIST'));
  const headings = (await page.locator('.plan-section__head h2').allInnerTexts()).map((text) => text.trim());
  assert.deepEqual(headings, ['创造', '山野', '影像']);
  const numbers = (await page.locator('.plan-list__num').allInnerTexts()).map((text) => text.trim());
  assert.deepEqual(numbers, ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10']);
  const items = (await page.locator('.plan-list__text').allInnerTexts()).map((text) => text.trim());
  assert.deepEqual(items, [
    '手搓一个大规模三维重建',
    '写一个渲染器',
    '写个完备的八字排盘小程序',
    '爬四姑娘山和哈巴雪山',
    '成功跑一次半马',
    '冲浪',
    '帆船',
    '学会飞穿越机',
    '学会计算摄影',
    '长焦拍一次星空',
  ]);
  assert.equal(await page.locator('.site-nav__link[href="/2027/"]').getAttribute('aria-current'), 'page');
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
  const labels = await nav.locator('.site-nav__link').evaluateAll((links) =>
    links.map((link) => link.querySelector('span:last-child')?.textContent?.trim() ?? ''),
  );
  assert.deepEqual(labels, ['首页', '笔记库', '日志', '归档', '2027 计划', '关于']);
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

  await page.locator('[data-filter-category="实验记录"]').click();
  assert.deepEqual(await titles(), ['一些科研进展']);
  assert.equal(await page.locator('[data-result-count]').innerText(), '找到 1 篇记录');
  assert.equal(new URL(page.url()).searchParams.get('category'), '实验记录');

  await page.locator('[data-filter-category="all"]').click();
  assert.equal(await visibleCards.count(), 4);
  assert.equal(new URL(page.url()).search, '');

  await page.locator('[data-filter-tag="科研日志"]').click();
  assert.deepEqual(await titles(), ['一些科研进展']);
  assert.equal(await page.locator('[data-filter-tag="科研日志"]').getAttribute('aria-pressed'), 'true');

  await page.locator('[data-filter-category="思考复盘"]').click();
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

  await input.fill('包围盒');
  assert.deepEqual(await titles(), ['一些科研进展']);
  assert.equal(new URL(page.url()).searchParams.get('q'), '包围盒');
  assert.equal(await page.locator('[data-search-clear]').isVisible(), true);

  await input.fill('包围盒 方位词');
  assert.deepEqual(await titles(), ['一些科研进展']);

  await input.fill('蓝色大肥鱼');
  assert.deepEqual(await titles(), ['开始做我的小项目了！', '我的网站出生了！']);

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
  assert.ok((await first.page.locator('[data-log]:visible .log-card__title').innerText()).includes('科研进展'));
  assert.equal(await first.page.locator('[data-filter-category="实验记录"]').getAttribute('aria-pressed'), 'true');
  await first.page.close();

  const second = await open(context, `/logs/?tag=${encodeURIComponent('科研日志')}`);
  assert.equal(await second.page.locator('[data-log]:visible').count(), 1);
  assert.ok((await second.page.locator('[data-log]:visible .log-card__title').innerText()).includes('科研进展'));
  assert.equal(await second.page.locator('[data-filter-tag="科研日志"]').getAttribute('aria-pressed'), 'true');
  await second.page.close();
  await context.close();
});

await test('文章排版：真实科研日志的目录在右、列表与标题正常渲染', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const errors = [];
  const { page } = await open(context, '/logs/2026-12-21/', errors);
  assert.equal((await page.locator('h1').innerText()).trim(), '一些科研进展');
  const bodyText = await page.locator('.prose').innerText();
  for (const text of ['上次组会提出的问题', '包围盒有重叠的情况', '白板在椅子上', 'v8', '下一步', '不是 AI 写的']) {
    assert.ok(bodyText.includes(text), `正文缺少：${text}`);
  }

  const mainBox = await page.locator('.article-main').boundingBox();
  const tocBox = await page.locator('.toc').boundingBox();
  assert.ok(mainBox.x + mainBox.width < tocBox.x, '目录应该位于正文右侧');
  assert.ok(mainBox.width >= 740, '正文宽度异常');
  assert.equal(await page.locator('.toc a').count(), 8);
  const tocText = await page.locator('.toc').innerText();
  assert.ok(tocText.includes('下一步') && tocText.includes('v4'));
  assert.ok(!tocText.includes('Footnotes'));
  assert.equal(await page.locator('.prose h2').count(), 3);
  assert.equal(await page.locator('.prose h3').count(), 5);
  assert.equal(await page.locator('.article-course').count(), 0, '未填写 course 的日志不显示课程徽标');
  assert.equal(await page.locator('.prose pre').count(), 0, '旧示例文章已移除');
  assert.deepEqual(errors, []);
  await context.close();
});

await test('文章交互：阅读进度、目录高亮与复制本文链接', async () => {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    colorScheme: 'light',
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const errors = [];
  const { page } = await open(context, '/logs/2026-12-21/', errors);
  const progressAtTop = await page.locator('[data-reading-progress]').evaluate((el) => el.style.transform);
  assert.ok(progressAtTop === 'scaleX(0)' || progressAtTop === '', `顶部进度异常：${progressAtTop}`);

  await page.evaluate(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  await page.waitForTimeout(500);
  const progressAtBottom = await page.locator('[data-reading-progress]').evaluate((el) => el.style.transform);
  assert.equal(progressAtBottom, 'scaleX(1)');
  assert.equal(await page.locator('.toc a.is-active').innerText(), '下一步');

  await page.locator('[data-copy-link]').click();
  await page.waitForTimeout(150);
  assert.equal(await page.locator('[data-copy-label]').innerText(), '链接已复制');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), page.url());
  assert.deepEqual(errors, []);
  await context.close();
});

await test('归档与关于：年份分组、条目数量、GitHub 入口正确', async () => {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' });
  const archive = await open(context, '/archive/');
  assert.equal(await archive.page.locator('.year-group').count(), 1);
  assert.equal((await archive.page.locator('.year-heading__number').innerText()).trim(), '2026');
  assert.equal(await archive.page.locator('.entry').count(), 4);
  assert.ok((await archive.page.locator('.archive-hero__meta').innerText()).includes('2026 年'));
  const archiveLinks = await archive.page.locator('.entry__link').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  assert.ok(archiveLinks.includes('/logs/2026-12-21/'));
  assert.ok(archiveLinks.includes('/logs/2026-12-21-my-first-log/'));
  assert.ok(archiveLinks.includes('/logs/2026-12-22-letter/'));
  assert.ok(archiveLinks.includes('/logs/2026-12-22-start-my-project/'));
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
