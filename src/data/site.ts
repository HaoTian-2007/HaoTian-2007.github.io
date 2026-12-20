/**
 * 站点名片：想改网站名字、署名或简介，只需要编辑这个文件。
 */
export const SITE = {
  name: 'H·T Log',
  brandLead: 'H·T',
  brandTail: 'Log',
  monogram: 'H·T',
  shortTagline: '研习手记',
  owner: 'Hattie',
  initials: 'ht',
  tagline: 'Hattie 的科研与学习手记',
  shortDescription: '记录读过的文献、想通的问题和走过的弯路。',
  description:
    'H·T Log 是 Hattie 的科研与学习日志：存放文献阅读、学习笔记、实验记录与思考复盘。把问题记下来，让思考有迹可循。',
  githubUsername: 'HaoTian-2007',
  githubUrl: 'https://github.com/HaoTian-2007',
  // 想在「关于」页公开邮箱时，在这里填写；留空则不显示。
  email: '',
  locale: 'zh-CN',
  timeZone: 'Asia/Shanghai',
  since: 2026,
} as const;

export type Tone = 'clay' | 'teal' | 'ochre' | 'plum';

export interface Category {
  name: string;
  en: string;
  tone: Tone;
  icon: 'book-open' | 'pen-line' | 'flask' | 'compass';
  description: string;
  prompt: string;
}

/**
 * 四个固定的记录方向。
 * 示例日志里的 category 请从下面的 name 中选一个。
 */
export const CATEGORIES: Category[] = [
  {
    name: '文献阅读',
    en: 'Reading Notes',
    tone: 'clay',
    icon: 'book-open',
    description: '把论文读薄，再读厚。记录它想解决什么、怎么做、证据够不够。',
    prompt: '这篇论文的核心问题是什么？',
  },
  {
    name: '学习笔记',
    en: 'Learning Notes',
    tone: 'teal',
    icon: 'pen-line',
    description: '把似懂非懂的地方写清楚，是检验理解最好的方式。',
    prompt: '我能不能用自己的话讲明白？',
  },
  {
    name: '实验记录',
    en: 'Lab Notes',
    tone: 'ochre',
    icon: 'flask',
    description: '记下配置、现象与失败。让每一步都有迹可循，也方便复现。',
    prompt: '换一个时间，我还能复现今天的结果吗？',
  },
  {
    name: '思考复盘',
    en: 'Reflections',
    tone: 'plum',
    icon: 'compass',
    description: '给零散的想法一条线索，为下一次出发留一个路标。',
    prompt: '今天有什么让我改变了原来的想法？',
  },
];

export const NAV_ITEMS = [
  { label: '首页', href: '/' },
  { label: '日志', href: '/logs/' },
  { label: '归档', href: '/archive/' },
  { label: '关于', href: '/about/' },
];

/**
 * 「关于」页的自我介绍初稿。你可以按自己的真实经历与语气随意改写。
 */
export const ABOUT = {
  eyebrow: 'About this logbook',
  title: '你好，我是 Hattie。',
  lead: '欢迎来到 H·T Log，一座持续施工中的研习小站。',
  paragraphs: [
    '我开始写日志，不是因为已经握有很多答案，而是因为常常发现：读过的东西很快模糊，想过的问题没有留下痕迹，踩过的坑过一阵还会再踩。于是我决定，把靠近理解的过程认真写下来。',
    '这里会有文献阅读时的疑问与摘要，有学懂一个新概念时的推导和笔记，有实验里的配置、失败与复盘，也有暂时没有结论的零散想法。它们未必成熟，甚至可能明天就被自己推翻，但都是某个时刻真实思考的切片。',
    '我越来越相信，研究不是一条从问题直接通向答案的直线，而是一张需要不断修补的地图。写下日志，就是给这张地图添上注记：哪里走通过，哪里是死胡同，哪里还有未解的疑问。',
    '如果你恰好路过，希望这些记录能给你一点小小的帮助。也欢迎去 GitHub 找到我，一起交流。',
  ],
  motto: '不追求漂亮的答案，只认真记录每一次靠近理解的过程。',
  keywords: ['保持好奇', '诚实记录', '允许推翻', '长期积累'],
};

export const HERO = {
  eyebrow: "Hattie's research & study logbook",
  titleLines: ['把问题记下来，', '让思考有迹可循。'],
  accentWord: '有迹可循',
  intro:
    '你好，我是 Hattie。这里存放我在科研与学习路上的阅读、推演、实验与复盘。不追求漂亮的答案，只认真留下每一次靠近理解的过程。',
};
