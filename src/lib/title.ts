/**
 * 中文标题排版辅助。
 * 用 ICU 词典把标题切成词语，让卡片标题只在词与词之间换行，
 * 避免出现「理 / 解」或「问 / 题」这样把词语拆开、留下孤字的情况。
 */
const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' });

// 这些标点不能出现在一行的开头，应该和前面的词粘在一起。
const TRAILING_PUNCTUATION = /^[，。！？；：、）》】」』”’…—·,.!?;:)\]}%]+$/u;
// 这些标点不能留在一行的末尾，应该和后面的词粘在一起。
const LEADING_PUNCTUATION = /^[（《【「『“‘(\[{]+$/u;

export function splitTitle(title: string): string[] {
  const raw = Array.from(segmenter.segment(title), (item) => item.segment);
  const trailingMerged: string[] = [];

  for (const part of raw) {
    const previous = trailingMerged[trailingMerged.length - 1];
    if (TRAILING_PUNCTUATION.test(part) && previous && !/^\s+$/.test(previous)) {
      trailingMerged[trailingMerged.length - 1] = previous + part;
    } else {
      trailingMerged.push(part);
    }
  }

  const result: string[] = [];
  let pendingLeading = '';
  for (const part of trailingMerged) {
    if (LEADING_PUNCTUATION.test(part)) {
      pendingLeading += part;
    } else {
      result.push(pendingLeading + part);
      pendingLeading = '';
    }
  }
  if (pendingLeading) result.push(pendingLeading);

  return result;
}
