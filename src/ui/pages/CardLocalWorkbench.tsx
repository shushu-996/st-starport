/** 右栏使用真实工作台内核；不发送全局页面请求，也不占用它的目标序号。 */
import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import { archiveVersion, currentPresetName, presetApi, presetNames, worldNames, type CardInfo } from '../../tools/cards/cards';
import { scheduleRefreshEnv } from '../../tools/env/env';
import { globalValue, profileOf } from '../../tools/env/setup';
import { personaIds } from '../../st/personas';
import { PresetParamsView } from './PresetParamsView';
import { cardLocalDraftConflict, confirmDiscard, registerCardLocalGuard, useCardLocal, type CardLocalView } from './CardLocalNav';

type Resource = Extract<CardLocalView, { kind: 'preset' | 'world' | 'personas' }>;

export function localPresetName(info?: CardInfo): string {
  if (!info || info.isCurrent) return currentPresetName();
  const own = profileOf(info.avatar)?.preset;
  return own && own.api === presetApi() ? own.name : String(globalValue('preset') || '');
}

function Slot({ kind, name, stitch }: { kind: Resource['kind']; name: string; stitch: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const nav = useCardLocal();
  const [pending, setPending] = useState<string | null>(null);
  const [resume, setResume] = useState(false);
  const [status, setStatus] = useState('正在载入…');

  useLayoutEffect(() => {
    const slot = host.current!;
    let alive = true;
    let release: (() => void) | undefined;
    let unmount: (() => void) | undefined;
    const mutated = () => {
      archiveVersion.value++;
      scheduleRefreshEnv();
    };
    window.addEventListener('stm:resources-mutated', mutated);
    setStatus('正在载入…');
    const open = async () => {
      const occupied = (id: string) => {
        const modal = document.getElementById(id);
        if (!modal || slot.contains(modal) || modal.hidden || modal.classList.contains('st-pw-hidden')) return false;
        setStatus('这个面板已在别处打开。请先保存并关闭原来的面板。');
        return true;
      };
      if (kind === 'personas') {
        const m = await import('../../bundled/wardrobe');
        await m.ensureBundledWardrobeInitialized({ backgroundHooks: false });
        if (!alive || !slot.isConnected || occupied('stm_pw_wardrobe_modal')) return;
        if (name && !personaIds().includes(name)) { setStatus('这个人设已经不在衣柜里了。'); return; }
        release = registerCardLocalGuard(() => !m.hasInlineWardrobeDraft()
          || confirmDiscard('人设'));
        unmount = () => {
          if (slot.querySelector('#stm_pw_wardrobe_modal')) m.unmountInlineWardrobe();
        };
        await m.mountInlineWardrobe(slot, {
          initialAvatarId: name || undefined,
          openAvatarRotation: (id) => nav?.onOpen({ kind: 'persona-avatar-rotation', id }),
          openWorldbook: (book) => nav?.onOpen({ kind: 'world', name: book }),
        });
      } else {
        const m = await import('../../bundled/stitcher');
        await m.ensureBundledStitcherInitialized();
        if (!alive || !slot.isConnected || occupied('stm_ps_workbench_modal')) return;
        const domain = kind === 'world' ? 'worldbook' : 'preset';
        const draft = m.pendingInlineStitcherTarget(domain);
        if (cardLocalDraftConflict(draft, name) && !resume) {
          setPending(draft);
          setStatus('');
          return;
        }
        // 保留原草稿时必须传它自己的目标，不能让当前角色的默认书重新选中。
        const target = resume && draft !== null ? draft : name;
        if (target && draft !== target && !(kind === 'world' ? worldNames() : presetNames()).includes(target)) {
          setStatus('找不到「' + target + '」。请返回重新选择。');
          return;
        }
        unmount = () => {
          if (slot.querySelector('#stm_ps_workbench_modal')) m.unmountInlineStitcher();
        };
        await m.mountInlineStitcher(slot, stitch ? domain : kind === 'world' ? 'manage_wb' : 'manage_preset', target);
      }
      if (alive) setStatus('');
    };
    void open().catch(() => { if (alive) setStatus('这个面板暂时无法打开，请返回后重试。'); });
    return () => {
      alive = false;
      window.removeEventListener('stm:resources-mutated', mutated);
      release?.();
      unmount?.();
    };
  }, [kind, name, stitch, resume]);

  return <div class="stm-embedded-host">
    <div class="stm-inline-wb-slot" key="target" ref={host} hidden={Boolean((status && status !== '正在载入…') || (pending !== null && !resume))} />
    {status && <div role="status" class="stn-empty">{status}</div>}
    {pending !== null && !resume && <div class="stn-empty">
      <p>「{pending || '新建草稿'}」还有改动没保存。先处理这份草稿，再打开「{name || '其他内容'}」。</p>
      <button class="stn-btn" type="button" onClick={() => setResume(true)}>查看原草稿</button>
    </div>}
  </div>;
}

export function CardLocalWorkbench({ view, info }: { view: Resource; info?: CardInfo }) {
  const [tab, setTab] = useState(view.kind === 'preset' && view.tab ? view.tab : 'manage');
  // 入口只解析一次。用户在内核中选了另一本书或另一份预设后，刷新档案不能把它抢回去。
  const [name] = useState(() => view.kind === 'personas' ? view.id || ''
    : view.name || (view.kind === 'world' ? (info?.world.state === 'ok' ? info.world.name : '') : localPresetName(info)));
  if (view.kind === 'personas') return <Slot kind="personas" name={name} stitch={false} />;
  if (info && !info.isCurrent && !name) return <p class="stn-muted">这张卡没有指定{view.kind === 'world' ? '世界书' : '预设'}，请先选择。</p>;
  const preset = view.kind === 'preset';
  return <>
    <div data-stn-part="segments" class="stn-tabs" role="tablist" aria-label={preset ? '预设' : '世界书'}>
      <button role="tab" type="button" class={tab === 'manage' ? 'active' : ''} aria-selected={tab === 'manage'} onClick={() => setTab('manage')}>排序管理</button>
      <button role="tab" type="button" class={tab === 'stitch' ? 'active' : ''} aria-selected={tab === 'stitch'} onClick={() => setTab('stitch')}>缝合</button>
      {preset && <button role="tab" type="button" class={tab === 'params' ? 'active' : ''} aria-selected={tab === 'params'} onClick={() => setTab('params')}>生成参数</button>}
    </div>
    {tab === 'params'
      ? (!name || name === currentPresetName() ? <PresetParamsView focusField={view.kind === 'preset' ? view.field : undefined} /> : <p class="stn-muted">请先切换到「{name}」，再修改它的生成参数。</p>)
      : preset && presetApi() !== 'openai' ? <p class="stn-muted">排序和缝合只支持对话补全预设。</p>
      : <Slot key={tab} kind={view.kind} name={name} stitch={tab === 'stitch'} />}
  </>;
}
