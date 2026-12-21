/// <reference types="vite/client" />
import heightRules from './viewportHeight.css?raw';

// Isolate height media queries from the main stylesheet. When the IME crosses
// a breakpoint Blink only has to rebuild this small rule set.
export function installViewportStyles() {
  if (document.getElementById('stn-viewport-height')) return;
  const node = document.createElement('style');
  node.id = 'stn-viewport-height';
  node.textContent = heightRules;
  document.head.append(node);
}
