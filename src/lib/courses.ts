/** 把课程名转换成稳定的页面锚点，例如 Games202 → course-games202。 */
export function courseAnchor(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\p{L}\p{N}-]/gu, '');
  return `course-${slug || 'notes'}`;
}
