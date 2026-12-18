// Keep the native parser and overwrite dialog. Older hosts return void even on failure.
const pending = new Map<File, { response?: Response }>();
let restore: () => void;
export async function confirmedWorldImport(file: File, run?: (file: File) => Promise<unknown>) {
  if (!run) throw Error('酒馆世界书接口不可用');
  if (pending.has(file)) throw Error('该文件正在导入');
  const capture: { response?: Response } = {};
  if (!pending.size) {
    const original = window.fetch;
    const observe: typeof fetch = async (input, init) => {
      const body = init?.body;
      const item = body instanceof FormData ? pending.get(body.get('avatar') as File) : undefined;
      const response = await original.call(window, input, init);
      if (item && init?.method?.toUpperCase() === 'POST') {
        const url = new URL(input instanceof Request ? input.url : String(input), location.href);
        if (url.origin === location.origin && url.pathname.endsWith('/api/worldinfo/import'))
          item.response = response.clone();
      }
      return response;
    };
    window.fetch = observe;
    restore = () => { if (window.fetch === observe) window.fetch = original; };
  }
  pending.set(file, capture);
  try {
    const result = await run(file);
    if (result === false) return null;
    if (capture.response && !capture.response.ok) throw Error('世界书上传失败 · HTTP ' + capture.response.status);
    const data = capture.response ? await capture.response.json() : result;
    const name = typeof data === 'string' ? data : data?.name;
    if (typeof name !== 'string' || !name.trim()) throw Error('未确认导入结果，已跳过自动操作，请检查世界书列表。');
    return name as string;
  } finally {
    pending.delete(file);
    if (!pending.size) restore();
  }
}
