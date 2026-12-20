import { getCollection, type CollectionEntry } from 'astro:content';
import { CATEGORIES, type Category } from '../data/site';

export type LogEntry = CollectionEntry<'logs'>;

/**
 * 只把没有设置 draft: true 的日志交给页面。
 * 注意：在公开仓库里，draft 只是「不展示」，并不能保护隐私。
 */
export async function getPublishedLogs(): Promise<LogEntry[]> {
  const logs = await getCollection('logs', ({ data }) => data.draft !== true);
  return logs.sort((a, b) => {
    const byDate = b.data.date.localeCompare(a.data.date);
    if (byDate !== 0) return byDate;
    return a.data.title.localeCompare(b.data.title, 'zh-CN');
  });
}

const FALLBACK_CATEGORY: Category = {
  name: '日志',
  en: 'Notes',
  tone: 'clay',
  icon: 'pen-line',
  description: '日常的研习记录。',
  prompt: '今天我学到了什么？',
};

export function getCategory(name: string): Category {
  return CATEGORIES.find((category) => category.name === name) ?? { ...FALLBACK_CATEGORY, name };
}

type DateStyle = 'long' | 'short' | 'numeric' | 'iso';

export function formatDate(date: string, style: DateStyle = 'long'): string {
  const [year, month, day] = date.split('-');
  if (style === 'iso') return date;
  if (style === 'numeric') return `${year}.${month}.${day}`;
  if (style === 'short') return `${Number(month)} 月 ${Number(day)} 日`;
  return `${Number(year)} 年 ${Number(month)} 月 ${Number(day)} 日`;
}

export function getYear(date: string): string {
  return date.slice(0, 4);
}

/** 粗略估算阅读时间：中文约 350 字/分钟，英文与数字约 220 词/分钟。 */
export function readingTime(body: string | undefined): number {
  const text = (body ?? '').replace(/```[\s\S]*?```/g, ' ');
  const chinese = text.match(/[\u3400-\u9fff]/g)?.length ?? 0;
  const words = text.replace(/[\u3400-\u9fff]/g, ' ').match(/[A-Za-z0-9]+/g)?.length ?? 0;
  return Math.max(1, Math.ceil(chinese / 350 + words / 220));
}

/** 把 Markdown 粗略转成纯文本，用于站内搜索。 */
export function toPlainText(body: string | undefined): string {
  return (body ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, ' ')
    .replace(/^\s{0,3}>\s?/gm, ' ')
    .replace(/^\s*[-*+]\s+/gm, ' ')
    .replace(/^\s*\d+\.\s+/gm, ' ')
    .replace(/[*_~]{1,3}/g, '')
    .replace(/\|/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function collectTags(logs: LogEntry[]): { name: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const log of logs) {
    for (const tag of log.data.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'zh-CN'));
}
