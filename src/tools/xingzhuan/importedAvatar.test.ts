import { afterEach, expect, it, vi } from 'vitest';
import { waitForImportedAvatar } from './importedAvatar';

afterEach(() => { vi.useRealTimers(); });

it('ignores concurrent imports and does not rescan an unchanged list while waiting', async () => {
  vi.useFakeTimers();
  let reads = 0;
  const characters = [{get avatar() { reads++; return 'old.png'; }}, {avatar:'another.png'}];
  const c = {characters, getCharacters:vi.fn()};
  const pending = waitForImportedAvatar(() => c, new Set(['old.png']), 'wanted.png');
  await vi.advanceTimersByTimeAsync(5000);
  expect(reads).toBe(1);
  characters.push({avatar:'wanted.png'});
  await vi.advanceTimersByTimeAsync(250);
  expect(await pending).toBe('wanted.png');
  expect(c.getCharacters).not.toHaveBeenCalled();
});

it('uses the legacy no-filename fallback only for a single new card', async () => {
  vi.useFakeTimers();
  const c = {characters:[{avatar:'a.png'},{avatar:'b.png'}], getCharacters:vi.fn()};
  expect(await waitForImportedAvatar(() => c, new Set(['a.png']), '')).toBe('b.png');
  const ambiguous = waitForImportedAvatar(() => c, new Set(), '');
  await vi.advanceTimersByTimeAsync(12000);
  expect(await ambiguous).toBeNull();
  expect(c.getCharacters).toHaveBeenCalledTimes(1);
});
