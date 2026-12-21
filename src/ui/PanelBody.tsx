import { FlowView, PreviewButton, ShowInChat } from './FlowView';
import { IllustChatView } from './IllustChatView';
import { NotebookView, NotebookBackup } from './NotebookView';
import { CardPage } from './pages/CardPage';
import { GlobalTabs, GlobalToolbox } from './pages/GlobalToolbox';
import { VibeSection } from './pages/VibeSection';
import { GreetingsView } from './pages/GreetingsView';
import { LazyErrorFallback, useLazyState, ViewErrorBoundary } from './LazyMount';
import { ActionFeedback } from './common';
import { DropHint, ImportButton, useDropImport } from './quickImport';

const loadStarMemoryPage = () => import('./pages/StarMemoryPage');

function LazyChatStarMemoryPage() {
  const { Comp, error, retry } = useLazyState(true, loadStarMemoryPage);
  if (Comp) {
    return (
      <ViewErrorBoundary resetKey="chat-starmem">
        <Comp mode="chat" />
      </ViewErrorBoundary>
    );
  }
  if (error) return <LazyErrorFallback detail={error} onRetry={retry} />;
  return <ActionFeedback tone="loading" text="正在载入星忆…" />;
}
import { VarsView } from './VarsView';
import { VoiceStudioPage } from './pages/VoiceStudioPage';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { currentCharacter, ctx } from '../st/st';
import { charsTick } from '../shell/characters';
import { drawSession, type DrawSession } from './current/drawDraft';
import { notebookSubTab } from '../tools/notebook';
import { Finder } from './current/Finder';
import { backCurrent, openCardLocal, openCurrent, type CurrentPage } from './current/navigation';
import { CardLocalNav } from './pages/CardLocalNav';
import { sheetOpen, voiceStudioTab, type ViewId } from './views';

/** 全局工具箱 inside the dock (phones / no shell): sub-tabs + 导入, and drop-to-import. */
function DockGlobal() {
  const drop = useDropImport();
  return (
    <div class="stn-dock-global" {...drop.handlers}>
      <div class="stn-dock-subtabs"><GlobalTabs trailing={<ImportButton />} /></div>
      <GlobalToolbox />
      {drop.dragging !== null && <DropHint count={drop.dragging} />}
    </div>
  );
}

type Route = { tab: ViewId; page?: CurrentPage };
const navigation = { onOpen: openCardLocal, onBack: backCurrent };

function CurrentContent({ tab, page, session }: Route & { session: DrawSession }) {
  useLayoutEffect(() => {
    if (page?.id === 'voice') voiceStudioTab.value = page.tab;
    if (page?.id === 'notes' || page?.id === 'quotes') notebookSubTab.value = page.id === 'notes' ? 'memos' : 'quotes';
  }, [page]);
  switch (page?.id ?? tab) {
    case 'find': return page && <Finder page={page} />;
    case 'flow': case 'usage': case 'usageDetail': return <FlowView detail={page?.id === 'usageDetail' ? page : undefined} />;
    case 'vars': case 'varsDetail': return <VarsView detail={page?.id === 'varsDetail' ? page : undefined} />;
    case 'ledger': return <VarsView initialTool="ledger" />;
    case 'aid': return <VarsView initialTool="aid" />;
    case 'preview': return <div class="stm-current-box stm-current-pad"><PreviewButton onDone={() => openCurrent({ id: 'usage' })} /></div>;
    case 'display': return <ShowInChat expanded />;
    case 'noteIO': return <div class="stm-current-box stm-current-pad stm-nb-top-acts"><NotebookBackup /></div>;
    case 'notebook': case 'notes': case 'quotes': return <NotebookView mode="chat" />;
    case 'greetings': return <GreetingsView />;
    case 'illust': case 'draw': return <IllustChatView key={session.key} draft={session.draft} />;
    case 'roster': return <IllustChatView key={session.key} draft={session.draft} initialTab="roster" />;
    case 'vibe': return <VibeSection />;
    case 'gallery': return <IllustChatView key={session.key} draft={session.draft} initialTab="gallery" />;
    case 'voice': return <VoiceStudioPage compact />;
    case 'memory': return <LazyChatStarMemoryPage />;
    default: return <CardPage page={page} />;
  }
}

export default function PanelBody({ tab, page }: Route) {
  // 即使停在参考图、角色库等子页，也要在切换聊天时立即换掉上一次的草稿。
  void charsTick.value;
  const held = useRef<DrawSession>();
  const c = ctx();
  held.current = drawSession(held.current, currentCharacter()?.avatar, c.groupId, c.getCurrentChatId?.(), c.chatId);
  if (!page && tab === 'global') return sheetOpen.value ? null : <DockGlobal />;
  // 数据页进退沿用同一实例，保留所选轮次、楼层、作用域和搜索。
  const key = page?.id === 'usageDetail' || page?.id === 'usage' ? 'flow' : page?.id === 'varsDetail' ? 'vars' : page?.id ?? tab;
  return (
    <CardLocalNav.Provider value={navigation}>
      <CurrentContent tab={tab} page={page} session={held.current} key={key} />
    </CardLocalNav.Provider>
  );
}
