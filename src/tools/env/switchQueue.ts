// 进卡允许先显示聊天。下一次切换或手动改配置必须等后台模型也落定。
export const pendingSwitch = { model: Promise.resolve() };
let queue = Promise.resolve();

export function afterSwitches(job: () => Promise<void>): Promise<void> {
  const result = queue.then(async () => {
    await pendingSwitch.model;
    await job();
  });
  // 调用者仍收到原始错误，后续切卡可以继续。
  queue = result.catch(error => console.error('[StarMap] environment switch failed', error));
  return result;
}
