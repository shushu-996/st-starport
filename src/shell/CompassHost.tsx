import { ctx } from '../st/st';
import { bonusBoxDialogState, openBonusBoxDialog } from '../tools/illust/engine';
import { panelOpen, openPanel } from '../ui/Panel';
import { openGlobal, openStarMemory, openStarPaint, openStarVoice, sheetOpen, gachaOpen } from '../ui/views';
import { floorCatalogOpen, openFloorCatalog, pureReadingActive } from '../ui/FloorCatalogDialog';
import { importModalActive } from '../ui/quickImport';
import { personaPopoverOpen } from '../ui/PersonaQuickPopover';
import { lightboxIllust } from '../tools/illust/inlineMount';
import { paraEditorOpen, selectionIllustOpen } from '../tools/paraEdit';
import { naiInspectorOpen } from '../tools/illust/naiInspect';
import { openDrawer, openDrawers, openExt } from './drawers';
import { chatTick, goHome, homeActive, navOpen, openShellSearch, shellOn } from './Shell';
import { compass, updateCompass } from './compassSettings';
import { Compass } from './Compass';
import type { CompassKey } from '../core/compass';

// Only dispatch a destination on an explicit shortcut click. Never start playback, drawing or a draw.
function navigate(key: CompassKey) {
  switch (key) {
    case 'card': return ctx().groupId ? openDrawer('characters') : openPanel('card');
    case 'voice': return openStarVoice();
    case 'paint': return openStarPaint();
    case 'gallery': return openStarPaint('gallery');
    case 'memory': return openStarMemory();
    case 'bonus': return openBonusBoxDialog();
    case 'catalog': return openFloorCatalog();
    case 'notebook': case 'vars': case 'flow': return openPanel(key);
    case 'hub': return openGlobal();
    case 'search': return openShellSearch();
    case 'shelf': return goHome();
    default: return openGlobal(key);
  }
}

export function CompassHost() {
  const prefs = compass.value;
  if (!prefs.enabled || homeActive.value || pureReadingActive.value || navOpen.value || openDrawers.value.length ||
      sheetOpen.value || panelOpen.value || floorCatalogOpen.value || importModalActive.value ||
      gachaOpen.value || bonusBoxDialogState.value.open || openExt.value.length || lightboxIllust.value ||
      personaPopoverOpen() || paraEditorOpen() || selectionIllustOpen() || naiInspectorOpen()) return null;
  return <Compass key={chatTick.value} prefs={prefs} shell={shellOn.value} onChange={updateCompass} onOpen={navigate} />;
}
