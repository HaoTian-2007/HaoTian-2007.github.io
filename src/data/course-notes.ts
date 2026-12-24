import type { Tone } from './site';
import generated from './course-notes.generated.json';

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

type StoredPage = Omit<CourseNotePage, 'alt'>;
const pagesBySlug = generated as Record<string, StoredPage[]>;

interface CatalogEntry {
  slug: string;
  name: string;
  tone: Tone;
  subtitle: string;
  description: string;
  upcomingSubtitle?: string;
  upcomingDescription?: string;
}

/**
 * 图片型课程笔记。
 *
 * 不需要手动登记页数或缩略图：
 * 在 GitHub 网页把图片上传到 public/notes/<slug>/ 后，GitHub Actions 会自动运行
 * scripts/prepare-course-notes.mjs，读取真实宽高、生成缩略图并更新图册；
 * 没有图片的课程自动显示为「即将更新」，一旦有图片立即变成可翻阅的图册。
 *
 * 想新增第三门可上传的课程：把它的 slug 加进 scripts/prepare-course-notes.mjs 的 courses，
 * 并在下面的 catalog 里补一条课程介绍即可。
 */
const catalog: CatalogEntry[] = [
  {
    slug: 'games101',
    name: 'Games101',
    tone: 'clay',
    subtitle: '图形学基础 · 手写笔记',
    description: '从线性代数、变换与光栅化，到光线追踪、材质与模拟，十三页手写梳理。',
  },
  {
    slug: 'pytorch',
    name: 'PyTorch',
    tone: 'ochre',
    subtitle: '深度学习实践 · 手写笔记',
    description: '从线性模型、反向传播到 CNN 与 RNN，六页手写梳理。',
  },
  {
    slug: 'games202',
    name: 'Games202',
    tone: 'teal',
    subtitle: '实时渲染 · 课程图片笔记',
    description: '实时渲染课程的图片笔记，持续整理中。',
    upcomingSubtitle: '实时渲染 · 即将更新',
    upcomingDescription: '下一门课程的笔记位置已经留好，很快就会在这里更新。',
  },
  {
    slug: 'project-notes',
    name: '项目学习笔记',
    tone: 'plum',
    subtitle: '项目实践 · 学习笔记',
    description: '把做项目时学到的知识、方法与踩过的坑，都记在这里。',
    upcomingSubtitle: '项目实践 · 即将开始',
    upcomingDescription: '新的笔记位置已经留好，第一份项目学习笔记正在路上。',
  },
];

export const COURSE_GALLERIES: CourseGallery[] = catalog.map((course) => {
  const stored = pagesBySlug[course.slug] ?? [];
  const pages = stored.map((page, index) => ({
    ...page,
    alt: `${course.name} 手写笔记第 ${index + 1} 页`,
  }));
  const available = pages.length > 0;
  const baseDescription = available && course.slug === 'games202'
    ? `${course.description}目前共 ${pages.length} 页。`
    : course.description;

  return {
    slug: course.slug,
    name: course.name,
    tone: course.tone,
    pages,
    status: available ? 'available' : 'upcoming',
    subtitle: available ? course.subtitle : (course.upcomingSubtitle ?? course.subtitle),
    description: available ? baseDescription : (course.upcomingDescription ?? baseDescription),
  };
});

export const TOTAL_GALLERY_PAGES = COURSE_GALLERIES.reduce((sum, gallery) => sum + gallery.pages.length, 0);
