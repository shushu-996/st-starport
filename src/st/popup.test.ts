import { afterEach, describe, expect, it, vi } from 'vitest';
import { askText, chooseText, confirmBox, confirmText } from './st';

function install(host: object) {
  const native = vi.fn(() => { throw new Error('Browser popup'); });
  const warning = vi.fn();
  vi.stubGlobal('window', { SillyTavern: { getContext: () => host }, toastr: { warning }, confirm: native, prompt: native, alert: native });
  return { native, warning };
}

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe('酒馆公共弹窗', () => {
  it.each([
    [1, true], [true, true], [0, false], [false, false], [null, null], [undefined, null],
    [1001, null], ['0', null], ['false', null],
  ])('只接受明确的答复 %j', async (value, expected) => {
    const confirm = vi.fn(async () => value);
    const { native } = install({ Popup: { show: { confirm } } });
    expect(await chooseText('标题', '说明', '是', '否')).toBe(expected);
    expect(await confirmText('标题', '说明', '删除')).toBe(expected === true);
    expect(native).not.toHaveBeenCalled();
  });

  it('保留原始输入和留空的区别，取消不会被转换成名字', async () => {
    const input = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(null)
      .mockResolvedValueOnce('').mockResolvedValue('  新人设  ');
    install({ Popup: { show: { input } } });
    expect(await askText('名字', '', '确定')).toBeNull();
    expect(await askText('名字', '', '确定')).toBeNull();
    expect(await askText('名字', '', '确定')).toBe('');
    expect(await askText('名字', '', '确定')).toBe('新人设');
    expect(await askText('名字', '  原文  ', '确定', { trim: false, placeholder: '示例', subtitle: '<b>提示</b>' })).toBe('  新人设  ');
    expect(input).toHaveBeenLastCalledWith('名字', '&lt;b&gt;提示&lt;/b&gt;', '  原文  ', expect.objectContaining({ placeholder: '示例', rows: 1 }));
  });

  it('酒馆接收到安全的标题与正文，保留按钮文案和补充说明', async () => {
    const confirm = vi.fn().mockResolvedValue(1);
    const callGenericPopup = vi.fn();
    install({ Popup: { show: { confirm } }, callGenericPopup });
    expect(await confirmText('<b>标题</b>', '名称 & <img>', '放弃', '继续编辑')).toBe(true);
    expect(confirm).toHaveBeenCalledWith('&lt;b&gt;标题&lt;/b&gt;', '<span class="stm-confirm-message">名称 &amp; &lt;img&gt;</span>', { okButton: '放弃', cancelButton: '继续编辑' });
    expect(await confirmBox('标题', '<文件>', '<提醒>', '继续')).toBe(true);
    expect(confirm.mock.calls[1][1]).toContain('<small>&lt;提醒&gt;</small>');
    expect(callGenericPopup).not.toHaveBeenCalled();
  });

  it('兼容只开放 callGenericPopup 的酒馆，区分确认和输入类型', async () => {
    const callGenericPopup = vi.fn().mockResolvedValueOnce(1).mockResolvedValueOnce(false).mockResolvedValueOnce('名称');
    const { native } = install({ callGenericPopup });
    expect(await confirmText('标题', '确认', '覆盖')).toBe(true);
    expect(await askText('标题', '旧名称', '确定')).toBeNull();
    expect(await askText('标题', '旧名称', '确定')).toBe('名称');
    expect(callGenericPopup.mock.calls.map(x => x[1])).toEqual([2, 3, 3]);
    expect(callGenericPopup.mock.calls[0][0]).toContain('<h3>标题</h3>');
    expect(callGenericPopup.mock.calls[1][2]).toBe('旧名称');
    expect(native).not.toHaveBeenCalled();
  });

  it('酒馆弹窗异常会提示并取消，不回退浏览器弹窗或第二次执行', async () => {
    const fail = vi.fn().mockRejectedValue(new Error('unavailable'));
    const callGenericPopup = vi.fn();
    const { native, warning } = install({ Popup: { show: { confirm: fail, input: fail } }, callGenericPopup });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await confirmText('标题', '说明', '删除')).toBe(false);
    expect(await askText('标题', '原文', '确定')).toBeNull();
    expect(warning).toHaveBeenCalledTimes(2);
    expect(callGenericPopup).not.toHaveBeenCalled();
    expect(native).not.toHaveBeenCalled();
  });
});
