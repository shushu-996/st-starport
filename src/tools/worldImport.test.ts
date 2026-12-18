import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { confirmedWorldImport } from './worldImport';

const file = new File(['{}'], 'same.json');
const original = vi.fn(async () => Response.json({name:'saved'}));
beforeEach(() => {
  vi.stubGlobal('location', new URL('https://test.invalid/'));
  vi.stubGlobal('window', {fetch:original});
});
afterEach(() => { expect(window.fetch).toBe(original); vi.unstubAllGlobals(); });
async function upload(f:File) {
  const body=new FormData(); body.append('avatar', f);
  await Promise.resolve();
  await window.fetch('/api/worldinfo/import',{method:'POST',body});
}
it('确认异步上传返回的实际书名', async () => {
  expect(await confirmedWorldImport(file,upload)).toBe('saved');
});
it('同名文件并发上传不算本次成功', async () => {
  await expect(confirmedWorldImport(file,()=>upload(new File(['{}'],file.name)))).rejects.toThrow('未确认');
});
it('取消、失败、缺失确认都不进入绑定', async () => {
  expect(await confirmedWorldImport(file,async()=>false)).toBeNull();
  original.mockResolvedValueOnce(new Response('',{status:500}));
  await expect(confirmedWorldImport(file,upload)).rejects.toThrow('500');
  await expect(confirmedWorldImport(file,async()=>undefined)).rejects.toThrow('未确认');
});
