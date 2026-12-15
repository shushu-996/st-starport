import { describe, it, expect } from 'vitest';
import { paperCardWidth } from './sharpImg';

describe('visible paper shelf card resolution', () => {
  it.each([
    [138, 1, 360], [160, 2, 360], [168, 2.75, 480],
    [174, 3, 600], [232, 2, 480], [278, 4, 600],
  ])('%d CSS pixels at %d× uses the bounded %d px tier', (w, dpr, expected) => {
    expect(paperCardWidth(w, dpr)).toBe(expected);
  });
});
