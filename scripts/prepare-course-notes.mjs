#!/usr/bin/env node
/**
 * 构建前自动整理「图片型课程笔记」。
 *
 * 你只需要在 GitHub 网页把图片上传到 public/notes/<课程>/。
 * 这个脚本会在构建时：
 *   1. 按文件名中的页码自然排序（p1、p2…p10 或 01、02…都可以）；
 *   2. 为还没有缩略图的图片生成 360px 宽的 WebP 缩略图；
 *   3. 读取每张图片的真实宽高，写入 src/data/course-notes.generated.json；
 *   4. 有空图片的课程自动保持「即将更新」，一有图片就自动变成可阅读的图册。
 *
 * 支持 .jpg / .jpeg / .png / .webp。原始图片不会被修改。
 */
import sharp from 'sharp';
import { existsSync } from 'node:fs';
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname, join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const notesRoot = join(root, 'public', 'notes');
const manifestPath = join(root, 'src', 'data', 'course-notes.generated.json');
const courses = ['games101', 'pytorch', 'games202', 'project-notes'];
const imagePattern = /\.(jpe?g|png|webp)$/i;

function pageNumber(filename) {
  const match = filename.match(/(\d+)/);
  return match ? Number.parseInt(match[1], 10) : Number.POSITIVE_INFINITY;
}

function comparePages(a, b) {
  return pageNumber(a) - pageNumber(b) || a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' });
}

async function main() {
  const manifest = {};

  for (const slug of courses) {
    const folder = join(notesRoot, slug);
    manifest[slug] = [];
    if (!existsSync(folder)) continue;

    const entries = await readdir(folder, { withFileTypes: true });
    const images = entries
      .filter((entry) => entry.isFile() && imagePattern.test(entry.name) && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
      .sort(comparePages);

    if (images.length === 0) continue;

    const thumbsFolder = join(folder, 'thumbs');
    await mkdir(thumbsFolder, { recursive: true });

    for (const filename of images) {
      const absolute = join(folder, filename);
      const metadata = await sharp(absolute).metadata();
      if (!metadata.width || !metadata.height) {
        throw new Error(`无法读取图片尺寸：public/notes/${slug}/${filename}`);
      }

      // 手机竖拍照片可能带 EXIF 旋转；浏览器显示时会自动旋转，这里按最终方向记录宽高。
      const rotated = metadata.orientation && metadata.orientation >= 5;
      const width = rotated ? metadata.height : metadata.width;
      const height = rotated ? metadata.width : metadata.height;

      const stem = parse(filename).name.replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '') || 'page';
      const thumbName = `${stem}.webp`;
      const thumbPath = join(thumbsFolder, thumbName);
      const sourceStat = await stat(absolute);

      let needsThumb = true;
      if (existsSync(thumbPath)) {
        const thumbStat = await stat(thumbPath);
        // 已提交的旧缩略图无需重做；若本地替换了更新的原图，则重新生成。
        needsThumb = sourceStat.mtimeMs > thumbStat.mtimeMs + 2000;
      }

      if (needsThumb) {
        await sharp(absolute, { animated: false })
          .rotate()
          .resize({ width: 360, withoutEnlargement: true })
          .webp({ quality: 78, effort: 5 })
          .toFile(thumbPath);
      }

      manifest[slug].push({
        file: filename,
        thumb: `thumbs/${thumbName}`,
        width,
        height,
      });
    }
  }

  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  const summary = courses
    .map((slug) => `${slug}: ${manifest[slug].length} 页`)
    .join(' · ');
  console.log(`课程图片笔记已整理 → ${summary}`);
}

main().catch((error) => {
  console.error('\n整理课程图片笔记失败：', error.message);
  process.exit(1);
});
