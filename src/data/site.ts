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
    description: '读一些乱七八糟的论文',
    prompt: '获得一些神秘idea',
  },
  {
    name: '学习笔记',
    en: 'Learning Notes',
    tone: 'teal',
    icon: 'pen-line',
    description: '目前正在更Games202',
    prompt: '对不起我真的很喜欢纸笔...',
  },
  {
    name: '实验记录',
    en: 'Lab Notes',
    tone: 'ochre',
    icon: 'flask',
    description: '给导儿打工中',
    prompt: '（摸摸蓝色大肥鱼）',
  },
  {
    name: '思考复盘',
    en: 'Reflections',
    tone: 'plum',
    icon: 'compass',
    description: '说一些梦话',
    prompt: '阿巴阿巴阿巴...',
  },
];

export const NAV_ITEMS = [
  { label: '首页', href: '/' },
  { label: '笔记库', href: '/notes/' },
  { label: '日志', href: '/logs/' },
  { label: '归档', href: '/archive/' },
  { label: '关于', href: '/about/' },
];

/**
 * 课程笔记库。
 * 在任意一篇公开日志的开头加上 course: "课程名"，它就会自动归入对应课程。
 * courses 里可以预先放还没有笔记的课程；未列出的新课程会自动出现并分配颜色。
 */
export const COURSE_LIBRARY = {
  eyebrow: 'Course notes',
  title: '笔记库',
  description: '按课程收好的学习笔记。',
  courses: [
    { name: 'Games202', subtitle: '课程学习笔记', tone: 'teal' as Tone },
  ],
};

/**
 * 封面左侧的研究方向名片。方向变化时，改这里即可。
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
    '我是 Hattie（呃呃五分钟前刚起的英文名），最近正在啃食三维重建。',
    '弄了一个网站来记录一些自言自语（好吧其实是为了装13），东西有点少但我会努力的！',
    '如果恰好能帮到你真是太好了！欢迎来 GitHub 找我玩~',
  ],
  motto: '你怎么发现这里的？！',
  keywords: ['三维重建', '计算机图形学', 'SLAM', '3DGS'],
};

export const HERO = {
  eyebrow: "Hattie's logbook",
  // accentWord 必须是第二行标题里连续出现的词，它会用陶土红强调并加手绘下划线。
  titleLines: ['Hi！这里是', 'HTLog。'],
  accentWord: 'HTLog',
  quoteLines: ['料青山略输我峥嵘，', '判江河亦低我磅礴'],
};
