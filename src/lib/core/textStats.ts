export interface KeywordStat {
  term: string;
  count: number;
}

export interface TextStats {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  chineseCharacters: number;
  englishWords: number;
  numbers: number;
  lines: number;
  nonEmptyLines: number;
  paragraphs: number;
  sentences: number;
  bytes: number;
  readingMinutes: number;
  speakingMinutes: number;
  keywords: KeywordStat[];
}

const chinesePattern = /[\u3400-\u9fff]/gu;
const chineseTermPattern = /[\u3400-\u9fff]{2,}/gu;
const englishWordPattern = /[A-Za-z]+(?:['-][A-Za-z]+)*/g;
const numberPattern = /\b\d+(?:\.\d+)?\b/g;
const sentencePattern = /[^。！？!?\.]+[。！？!?\.]?/g;
const stopWords = new Set([
  'the',
  'and',
  'for',
  'that',
  'with',
  'this',
  'from',
  'you',
  'your',
  'are',
  'was',
  'were',
  'have',
  'has',
  'but',
  'not',
  'can',
  'will',
  'about',
  'into',
  '中文',
  '一个',
  '我们',
  '可以',
  '这个'
]);

export function analyzeText(text: string): TextStats {
  const normalized = text.replace(/\r\n/g, '\n');
  const characters = Array.from(normalized).length;
  const charactersNoSpaces = Array.from(normalized.replace(/\s/g, '')).length;
  const chineseCharacters = matchCount(normalized, chinesePattern);
  const englishWords = matchCount(normalized, englishWordPattern);
  const numbers = matchCount(normalized, numberPattern);
  const lines = normalized.length === 0 ? 0 : normalized.split('\n').length;
  const nonEmptyLines = normalized.split('\n').filter((line) => line.trim().length > 0).length;
  const paragraphs = normalized
    .split(/\n\s*\n/g)
    .map((item) => item.trim())
    .filter(Boolean).length;
  const sentences = countSentences(normalized);
  const words = chineseCharacters + englishWords + numbers;
  const bytes = new TextEncoder().encode(normalized).length;

  return {
    characters,
    charactersNoSpaces,
    words,
    chineseCharacters,
    englishWords,
    numbers,
    lines,
    nonEmptyLines,
    paragraphs,
    sentences,
    bytes,
    readingMinutes: estimateMinutes(words, 320),
    speakingMinutes: estimateMinutes(words, 220),
    keywords: extractKeywords(normalized)
  };
}

export function createReport(text: string): string {
  const stats = analyzeText(text);
  const rows = [
    ['总字数', stats.words],
    ['字符数', stats.characters],
    ['不含空白字符', stats.charactersNoSpaces],
    ['中文字符', stats.chineseCharacters],
    ['英文单词', stats.englishWords],
    ['数字', stats.numbers],
    ['行数', stats.lines],
    ['非空行', stats.nonEmptyLines],
    ['段落', stats.paragraphs],
    ['句子', stats.sentences],
    ['UTF-8 字节', stats.bytes],
    ['阅读时间', `${stats.readingMinutes} 分钟`],
    ['朗读时间', `${stats.speakingMinutes} 分钟`]
  ];
  const keywordText = stats.keywords.length
    ? stats.keywords.map((item) => `${item.term} x ${item.count}`).join('\n')
    : '暂无关键词';

  return [
    '文本计数器统计报告',
    '',
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    '高频关键词:',
    keywordText
  ].join('\n');
}

export function createExportFileName(date = new Date()): string {
  const stamp = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
    String(date.getHours()).padStart(2, '0'),
    String(date.getMinutes()).padStart(2, '0')
  ].join('');
  return `yuan-text-counter-${stamp}.txt`;
}

function matchCount(text: string, pattern: RegExp): number {
  return text.match(pattern)?.length ?? 0;
}

function countSentences(text: string): number {
  return text
    .split(/[。！？!?.\n]+/g)
    .map((item) => item.trim())
    .filter(Boolean).length;
}

function estimateMinutes(words: number, perMinute: number): number {
  if (words === 0) {
    return 0;
  }
  return Math.max(1, Math.ceil(words / perMinute));
}

function extractKeywords(text: string): KeywordStat[] {
  const terms = [
    ...(text.match(chineseTermPattern) ?? []),
    ...(text.match(englishWordPattern) ?? []).map((word) => word.toLowerCase()),
    ...(text.match(numberPattern) ?? [])
  ];
  const counts = new Map<string, number>();

  for (const term of terms) {
    if (term.length < 2 && !/[\u3400-\u9fff]/u.test(term)) {
      continue;
    }
    if (stopWords.has(term)) {
      continue;
    }
    counts.set(term, (counts.get(term) ?? 0) + 1);
  }

  return [...counts.entries()]
    .map(([term, count]) => ({ term, count }))
    .filter((item) => item.count > 1)
    .sort((a, b) => b.count - a.count || a.term.localeCompare(b.term, 'zh-CN'))
    .slice(0, 12);
}
