import type { Tone } from './site';

export interface CourseNotePage {
  /** 原图文件名，位于 public/notes/<slug>/ 下。 */
  file: string;
  /** 缩略图文件名，位于 public/notes/<slug>/thumbs/ 下。 */
  thumb: string;
  width: number;
  height: number;
  alt: string;
}

export interface CourseGallery {
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  tone: Tone;
  status: 'available' | 'upcoming';
  pages: CourseNotePage[];
}

function buildPages(label: string, heights: number[]): CourseNotePage[] {
  return heights.map((height, index) => {
    const number = String(index + 1).padStart(2, '0');
    return {
      file: `page-${number}.jpg`,
      thumb: `thumbs/page-${number}.webp`,
      width: 1080,
      height,
      alt: `${label} 手写笔记第 ${index + 1} 页`,
    };
  });
}

/**
 * 图片型课程笔记图册。
 *
 * 以后要给某个课程更新图片：
 * 1. 把原图放到 public/notes/<slug>/，按 page-01.jpg、page-02.jpg… 命名；
 * 2. 生成或放入对应的缩略图 public/notes/<slug>/thumbs/page-01.webp…；
 * 3. 在这里更新页数和每张图的宽高，status 改为 available。
 */
export const COURSE_GALLERIES: CourseGallery[] = [
  {
    slug: 'games101',
    name: 'Games101',
    subtitle: '图形学基础 · 手写笔记',
    description: '从线性代数、变换与光栅化，到光线追踪、材质与模拟，十三页手写梳理。',
    tone: 'clay',
    status: 'available',
    pages: buildPages('Games101', [
      1527, 1445, 1528, 1440, 1527, 1450, 1498, 1527, 1477, 1527, 1440, 1527, 1465,
    ]),
  },
  {
    slug: 'pytorch',
    name: 'PyTorch',
    subtitle: '深度学习实践 · 手写笔记',
    description: '从线性模型、反向传播到 CNN 与 RNN，六页手写梳理。',
    tone: 'ochre',
    status: 'available',
    pages: buildPages('PyTorch', [1461, 1445, 1445, 1445, 1450, 1423]),
  },
  {
    slug: 'games202',
    name: 'Games202',
    subtitle: '实时渲染 · 即将更新',
    description: '下一门课程的笔记位置已经留好，很快就会在这里更新。',
    tone: 'teal',
    status: 'upcoming',
    pages: [],
  },
];

export const TOTAL_GALLERY_PAGES = COURSE_GALLERIES.reduce((sum, gallery) => sum + gallery.pages.length, 0);
