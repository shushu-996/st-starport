import { describe, expect, it } from 'vitest';
import { originalImageName, sanitizeDownloadFileName, sanitizeDownloadStem, truncateUtf8ByBytes } from './downloadName';

describe('downloadName', () => {
  it('strips control characters, forbidden symbols, and trailing dots/spaces', () => {
    expect(sanitizeDownloadFileName('雨夜:\n「站台」*重逢?...\r\n', 'png')).toBe('雨夜_ 「站台」_重逢_.png');
    expect(sanitizeDownloadFileName('雨夜：\n「站台」*重逢?...\r\n', 'png')).toBe('雨夜： 「站台」_重逢_.png');
    expect(sanitizeDownloadFileName('   ...   ', 'png', 'illust')).toBe('illust.png');
  });

  it('preserves recognized file extensions while sanitizing stem', () => {
    expect(sanitizeDownloadFileName('角色档案/备份:2026.JSON', 'png')).toBe('角色档案_备份_2026.json');
    expect(sanitizeDownloadFileName('card_clean.webp', 'png')).toBe('card_clean.webp');
  });

  it('truncates long UTF-8 Chinese titles below Android 255-byte filesystem limit without broken surrogates', () => {
    const longChinese = '月光洒在潮湿的青石板长街上他撑着乌木纸伞回眸望向灯火阑珊处'.repeat(4);
    const stem = sanitizeDownloadStem(longChinese, 'illust', 110);
    const utf8Len = new TextEncoder().encode(`${stem}_clean.png`).length;
    expect(utf8Len).toBeLessThanOrEqual(125);
    expect(stem.length).toBeGreaterThan(10);
    expect(truncateUtf8ByBytes('🌸✨测试表情包截断', 11)).toBe('🌸✨测');
  });
});

it('原图下载按数据类型和路径命名，不让标题或查询参数覆盖格式', () => {
  expect(originalImageName('data:image/jpeg;base64,abcd', '雨.png')).toBe('雨.jpeg');
  expect(originalImageName('/a.WebP?token=b.png', '雨')).toBe('雨.webp');
  expect(originalImageName('/a', '雨.jpg')).toBe('雨.jpg');
});
