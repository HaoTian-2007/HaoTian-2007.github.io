import type { APIRoute } from 'astro';
import { getPublishedLogs, toPlainText } from '../lib/content';

/** 构建时生成全文搜索索引：标题 + 摘要 + 分类 + 标签 + 正文。 */
export const GET: APIRoute = async () => {
  const logs = await getPublishedLogs();
  const index = logs.map((entry) => ({
    id: entry.id,
    text: [
      entry.data.title,
      entry.data.description,
      entry.data.category,
      entry.data.tags.join(' '),
      toPlainText(entry.body),
    ].join(' '),
  }));

  return new Response(JSON.stringify(index), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    },
  });
};
