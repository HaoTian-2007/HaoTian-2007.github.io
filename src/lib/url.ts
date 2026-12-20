/** 生成带部署前缀的站内链接。以后即使迁到子路径仓库也不用改页面。 */
export function withBase(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}

export function logUrl(id: string): string {
  return withBase(`logs/${id}/`);
}

export function tagUrl(tag: string): string {
  return `${withBase('logs/')}?tag=${encodeURIComponent(tag)}`;
}
