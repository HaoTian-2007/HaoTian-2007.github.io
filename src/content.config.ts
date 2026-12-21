import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

const logs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/logs' }),
  schema: z.object({
    title: z.string().min(1, '标题不能为空').max(100, '标题请控制在 100 字以内'),
    description: z.string().min(1, '请写一句摘要').max(300, '摘要请控制在 300 字以内'),
    date: z.string().regex(datePattern, '日期格式应为 YYYY-MM-DD，例如 2026-12-20'),
    updated: z.string().regex(datePattern, '更新日期格式应为 YYYY-MM-DD').optional(),
    category: z.string().default('思考复盘'),
    // 可选：填写课程名后，这篇学习笔记会自动收进「笔记库」的对应课程。
    course: z.string().trim().max(60, '课程名请控制在 60 字以内').optional(),
    tags: z.array(z.string()).max(8, '标签最多写 8 个').default([]),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    sample: z.boolean().default(false),
  }),
});

export const collections = { logs };
