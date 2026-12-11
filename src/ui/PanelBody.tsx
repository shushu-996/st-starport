import { FlowView } from './FlowView';
import { IllustChatView } from './IllustChatView';
import { NotebookView } from './NotebookView';
import { CardPage } from './pages/CardPage';
import { GlobalTabs, GlobalToolbox } from './pages/GlobalToolbox';
import { GreetingsView } from './pages/GreetingsView';
import { DropHint, ImportButton, useDropImport } from './quickImport';
import { VarsView } from './VarsView';
import { VoiceStudioPage } from './pages/VoiceStudioPage';
import { sheetOpen, type ViewId } from './views';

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

export default function PanelBody({ tab }: { tab: ViewId }) {
  return (
    <>
      {tab === 'flow' && <FlowView />}
      {tab === 'vars' && <VarsView />}
      {tab === 'card' && <CardPage />}
      {tab === 'greetings' && <GreetingsView />}
      {tab === 'illust' && <IllustChatView />}
      {tab === 'voice' && <VoiceStudioPage compact />}
      {tab === 'notebook' && <NotebookView mode="chat" />}
      {tab === 'global' && !sheetOpen.value && <DockGlobal />}
    </>
  );
}
