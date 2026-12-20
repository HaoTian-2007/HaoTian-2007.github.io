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
  shortDescription: '计算机图形学 · 三维重建方向的学习与科研记录。',
  description:
    'H·T Log 是 Hattie 的科研与学习手记，记录计算机图形学与三维重建方向的学习、阅读与思考。',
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
    description: '读论文，记下问题、方法与证据。',
    prompt: '核心问题是什么？',
  },
  {
    name: '学习笔记',
    en: 'Learning Notes',
    tone: 'teal',
    icon: 'pen-line',
    description: '把似懂非懂的地方写清楚。',
    prompt: '能否用自己的话讲明白？',
  },
  {
    name: '实验记录',
    en: 'Lab Notes',
    tone: 'ochre',
    icon: 'flask',
    description: '记下配置、现象与失败。',
    prompt: '这次实验能复现吗？',
  },
  {
    name: '思考复盘',
    en: 'Reflections',
    tone: 'plum',
    icon: 'compass',
    description: '整理想法，给下一步留个路标。',
    prompt: '什么改变了我的想法？',
  },
];

export const NAV_ITEMS = [
  { label: '首页', href: '/' },
  { label: '日志', href: '/logs/' },
  { label: '归档', href: '/archive/' },
  { label: '关于', href: '/about/' },
];

/**
 * 首页右侧的科研方向卡片。方向变化时，改这里即可。
 */
export const RESEARCH = {
  eyebrow: 'Research focus',
  number: 'No. 01',
  label: '当前研究方向',
  field: '计算机图形学',
  fieldEn: 'Computer Graphics',
  topic: '三维重建',
  topicEn: '3D Reconstruction',
  stamp: '3D',
};

/**
 * 「关于」页的自我介绍。可以按自己的真实经历与语气继续改写。
 */
export const ABOUT = {
  eyebrow: 'About this logbook',
  title: '你好，我是 Hattie。',
  lead: '欢迎来到 H·T Log。',
  paragraphs: [
    '我是 Hattie，目前专注于计算机图形学中的三维重建。',
    '这里记录我的文献阅读、学习推导、实验过程与阶段性思考。它们未必成熟，但都是真实思考的切片。',
    '如果恰好对你有帮助，欢迎交流。也欢迎去 GitHub 找到我。',
  ],
  motto: '保持好奇，认真记录。',
  keywords: ['三维重建', '计算机图形学', '持续学习', '认真记录'],
};

export const HERO = {
  eyebrow: "Hattie's logbook",
  // accentWord 必须是第二行标题里连续出现的词，它会用陶土红强调并加手绘下划线。
  titleLines: ['Hi！这里是', 'HTLog。'],
  accentWord: 'HTLog',
  quoteLines: ['料青山略输我峥嵘，', '判江河亦低我磅礴'],
};
