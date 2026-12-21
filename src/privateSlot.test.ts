import { describe, expect, it } from 'vitest';
import { discardPendingPrivateGeneratedNotices, notifyPrivateGeneratedImages, registerPrivateGeneratedHandler, setPrivateGeneratedReady } from './privateSlot';

describe('私有生成通知桥', () => {
  it('处理器注册前的通知会在图库监听就绪后回放一次', () => {
    const received: string[][] = [];
    registerPrivateGeneratedHandler(null);
    setPrivateGeneratedReady(false);
    discardPendingPrivateGeneratedNotices();
    notifyPrivateGeneratedImages({ srcs: ['/user/images/early.png'], role: '角色' });
    registerPrivateGeneratedHandler(notice => received.push(notice.srcs));
    setPrivateGeneratedReady(true);
    expect(received).toEqual([['/user/images/early.png']]);
    registerPrivateGeneratedHandler(null);
    setPrivateGeneratedReady(false);
  });

  it('处理器已注册但图库监听尚未就绪时保留通知', () => {
    const received: string[][] = [];
    registerPrivateGeneratedHandler(notice => received.push(notice.srcs));
    setPrivateGeneratedReady(false);
    notifyPrivateGeneratedImages({ srcs: ['/user/images/waiting.png'] });
    expect(received).toEqual([]);
    setPrivateGeneratedReady(true);
    expect(received).toEqual([['/user/images/waiting.png']]);
    registerPrivateGeneratedHandler(null);
    setPrivateGeneratedReady(false);
  });

  it('独立版接管时可以丢弃尚未交给图库的通知', () => {
    const received: string[][] = [];
    registerPrivateGeneratedHandler(notice => received.push(notice.srcs));
    setPrivateGeneratedReady(false);
    notifyPrivateGeneratedImages({ srcs: ['/user/images/standalone.png'] });
    discardPendingPrivateGeneratedNotices();
    setPrivateGeneratedReady(true);
    expect(received).toEqual([]);
    registerPrivateGeneratedHandler(null);
    setPrivateGeneratedReady(false);
  });
});
