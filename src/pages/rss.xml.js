import rss from '@astrojs/rss';
import { SITE } from '../data/site';
import { getPublishedLogs } from '../lib/content';

export async function GET(context) {
  const logs = await getPublishedLogs();

  return rss({
    title: `${SITE.name} · ${SITE.tagline}`,
    description: SITE.description,
    site: context.site,
    trailingSlash: true,
    customData: `<language>zh-CN</language><copyright>© ${new Date().getFullYear()} ${SITE.owner}</copyright>`,
    items: logs.map((entry) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: new Date(`${entry.data.date}T00:00:00+08:00`),
      link: `/logs/${entry.id}/`,
      categories: [entry.data.category, ...entry.data.tags],
      author: SITE.owner,
    })),
  });
}
