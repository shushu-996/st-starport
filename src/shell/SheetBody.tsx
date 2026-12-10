import type { ComponentChildren } from 'preact';
import { GlobalTabs, GlobalToolbox } from '../ui/pages/GlobalToolbox';
import { TitleBar } from '../ui/TitleBar';
import { ThemeUndoHeaderSlot } from '../ui/themeUndoNotice';
import { closeSheet } from '../ui/views';

export default function SheetBody({
  title,
  icon = 'fa-globe',
  phone,
  standalone = false,
}: {
  title: ComponentChildren;
  icon?: string;
  phone: boolean;
  standalone?: boolean;
}) {
  return (
    <>
      <TitleBar class="stn-sheet-bar" icon={icon} title={title} onClose={() => closeSheet()} />
      {phone && !standalone && <div class="stm-sheet-mobile-nav"><GlobalTabs /></div>}
      <ThemeUndoHeaderSlot />
      <div class="stn-sheet-main">
        {!phone && !standalone && <GlobalTabs vertical />}
        <div class="stn-sheet-body">
          <GlobalToolbox />
        </div>
      </div>
    </>
  );
}
