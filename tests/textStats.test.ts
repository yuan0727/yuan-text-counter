import { describe, expect, it } from 'vitest';
import { analyzeText, createExportFileName, createReport } from '../src/lib/core/textStats';

describe('text stats', () => {
  it('returns zero values for empty text', () => {
    const stats = analyzeText('');

    expect(stats.characters).toBe(0);
    expect(stats.words).toBe(0);
    expect(stats.lines).toBe(0);
    expect(stats.readingMinutes).toBe(0);
  });

  it('counts mixed Chinese and English text', () => {
    const stats = analyzeText('你好 Yuan Tools 2026\n第二行。');

    expect(stats.chineseCharacters).toBe(5);
    expect(stats.englishWords).toBe(2);
    expect(stats.numbers).toBe(1);
    expect(stats.lines).toBe(2);
    expect(stats.sentences).toBe(2);
    expect(stats.words).toBe(8);
  });

  it('extracts repeated keywords', () => {
    const stats = analyzeText('效率 效率 工具 工具 工具 custom custom flow');

    expect(stats.keywords[0]).toEqual({ term: '工具', count: 3 });
    expect(stats.keywords.some((item) => item.term === 'custom' && item.count === 2)).toBe(true);
  });

  it('creates a readable report', () => {
    const report = createReport('博客 博客 text text');

    expect(report).toContain('文本计数器统计报告');
    expect(report).toContain('总字数');
    expect(report).toContain('博客 x 2');
  });

  it('creates a stable export file name', () => {
    const fileName = createExportFileName(new Date('2026-07-06T08:09:00'));

    expect(fileName).toBe('yuan-text-counter-202607060809.txt');
  });
});
