import { renderFrontend, type PreviewInput } from './frontend';

self.onmessage = async ({data}: MessageEvent<PreviewInput>) => {
  try {
    self.postMessage(await renderFrontend(data));
  } catch (err) {
    const message = typeof err === 'object' && err && 'message' in err ? String(err.message) : String(err);
    const error = message === 'interrupted' ? '模板运行超时，请检查循环。' : message;
    self.postMessage({html:'', missing:[], error});
  }
};
