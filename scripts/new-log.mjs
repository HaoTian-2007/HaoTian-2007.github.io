#!/usr/bin/env node
/**
 * 用写作模板新建一篇日志。
 *
 * 用法：
 *   npm run new -- "标题" --category 学习笔记 --slug my-new-note
 *   npm run new -- "标题" --publish
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const templatePath = join(root, 'templates', 'log-template.md');
const outputDir = join(root, 'src', 'content', 'logs');

const args = process.argv.slice(2);
let title = '';
let category = '思考复盘';
let slug = '';
let draft = true;

for (let i = 0; i < args.length; i += 1) {
  const arg = args[i];
  if (arg === '--category' || arg === '-c') {
    category = args[i + 1] ?? category;
    i += 1;
  } else if (arg === '--slug' || arg === '-s') {
    slug = args[i + 1] ?? '';
    i += 1;
  } else if (arg === '--publish') {
    draft = false;
  } else if (arg === '--help' || arg === '-h') {
    printHelp();
    process.exit(0);
  } else if (!arg.startsWith('-') && !title) {
    title = arg;
  }
}

if (!title.trim()) {
  printHelp();
  process.exit(1);
}

title = title.trim();
category = category.trim() || '思考复盘';

if (!slug) {
  slug = title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

slug = slug
  .toLowerCase()
  .replace(/[^a-z0-9-]+/g, '-')
  .replace(/-+/g, '-')
  .replace(/^-+|-+$/g, '');

if (!slug) {
  console.error('\n无法从中文标题自动生成英文文件名（slug）。');
  console.error('请加上 --slug，例如：npm run new -- "我的第一篇日志" --slug my-first-log\n');
  process.exit(1);
}

const now = new Date();
const pad = (value) => String(value).padStart(2, '0');
const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const filename = `${date}-${slug}.md`;
const target = join(outputDir, filename);

if (existsSync(target)) {
  console.error(`\n文件已经存在：src/content/logs/${filename}`);
  console.error('请换一个 --slug，或直接编辑已有文件。\n');
  process.exit(1);
}

const escapeYaml = (value) => value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
let content = readFileSync(templatePath, 'utf8');
content = content
  .replace(/^title: ".*"$/m, `title: "${escapeYaml(title)}"`)
  .replace(/^date: ".*"$/m, `date: "${date}"`)
  .replace(/^category: ".*"$/m, `category: "${escapeYaml(category)}"`)
  .replace(/^draft: (true|false)$/m, `draft: ${draft}`);

mkdirSync(outputDir, { recursive: true });
writeFileSync(target, content, 'utf8');

console.log('\n已创建新日志：');
console.log(`  src/content/logs/${filename}\n`);
console.log(`标题：${title}`);
console.log(`方向：${category}`);
console.log(`状态：${draft ? '草稿（draft: true，不在网站展示）' : '已发布（draft: false）'}\n`);
console.log('接下来：');
console.log('  1. 用任何文本编辑器打开上面的文件，把模板内容换成你的真实记录。');
console.log('  2. 如果现在是草稿，想在本地预览，把 draft 改成 false，再运行 npm run dev。');
console.log('  3. 公开前请确认内容适合分享；提交并推送到 GitHub 后会自动上线。\n');

function printHelp() {
  console.log(`
新建一篇 H·T Log 日志

用法：
  npm run new -- "日志标题" [选项]

选项：
  -c, --category <方向>   文献阅读 / 学习笔记 / 实验记录 / 思考复盘（默认：思考复盘）
  -s, --slug <英文短名>    用作网址文件名，只能含小写字母、数字和连字符
      --publish           直接设为公开（draft: false）；默认是草稿
  -h, --help              显示这份帮助

例子：
  npm run new -- "理解交叉熵损失" --category 学习笔记 --slug cross-entropy
  npm run new -- "Hello Logbook" --slug hello-logbook --publish
`);
}
