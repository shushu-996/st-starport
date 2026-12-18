/**
 * 轻量级导入入口与全局拖拽监听（留在首屏小包里）：
 * 只有当用户真正点击「导入文件」或把文件拖进窗口松手时，才按需加载 ImportDialog 与解析器分包。
 */
import { signal } from '@preact/signals';
import { useRef, useState } from 'preact/hooks';

/** 导入窗口当前是否处于打开状态（供返回手势桥与拖拽守卫同步读取） */
export const importModalActive = signal(false);

export const importOpen = (): boolean => importModalActive.value;

export async function openImport(files: File[] = []): Promise<void> {
  importModalActive.value = true;
  const m = await import('./ImportDialog');
  await m.openImportImpl(files);
}

export function closeImport(): void {
  if (!importModalActive.value) return;
  importModalActive.value = false;
  void import('./ImportDialog').then((m) => m.closeImportImpl());
}

/** 「导入文件」: opens the import window on its first step (drop area + file picker). */
export function ImportButton({ big }: { big?: boolean } = {}) {
  return (
    <button data-stn-intent="import" type="button" class={big ? 'stn-gtool stn-gtool-import' : 'stn-btn stn-btn-small stn-import-btn'} title="导入角色卡、User 人设、预设、世界书、正则、美化或酒馆助手脚本。可以多选，也可以把文件拖进窗口。" onClick={() => { void openImport(); }}>
      <i class="fa-solid fa-file-import fa-fw" /> <span>导入文件</span>
    </button>
  );
}

const hasFiles = (e: DragEvent) => [...(e.dataTransfer?.types ?? [])].includes('Files');
const dragCount = (e: DragEvent) => [...(e.dataTransfer?.items ?? [])].filter((i) => i.kind === 'file').length;

/** Drag files over the toolbox dock (stock UI) to import them. */
export function useDropImport(): { dragging: number | null; handlers: Record<string, (e: DragEvent) => void> } {
  const [dragging, setDragging] = useState<number | null>(null);
  const depth = useRef(0);
  return {
    dragging,
    handlers: {
      onDragEnter: (e) => { if (!hasFiles(e)) return; e.preventDefault(); depth.current++; setDragging(dragCount(e)); },
      onDragOver: (e) => { if (!hasFiles(e)) return; e.preventDefault(); if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy'; },
      onDragLeave: () => { depth.current = Math.max(0, depth.current - 1); if (!depth.current) setDragging(null); },
      onDrop: (e) => {
        if (!hasFiles(e)) return;
        e.preventDefault();
        e.stopPropagation();
        depth.current = 0;
        setDragging(null);
        void openImport([...(e.dataTransfer?.files ?? [])]);
      },
    },
  };
}

/** Files dragged over the three-column UI: how many (0 = unknown), or null when nothing is dragged. */
export const windowDrag = signal<number | null>(null);

const OWN_DROP = '#form_sheld, .popup, dialog, #select_chat_popup, [id^="dragGallery"], .stn-imp, .stn-imp-backdrop';
export function installWindowDrop(): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const hide = () => { clearTimeout(timer); windowDrag.value = null; };
  const ours = (e: DragEvent) => hasFiles(e) && !importOpen() && !(e.target as Element | null)?.closest?.(OWN_DROP);
  const onOver = (e: DragEvent) => {
    if (!ours(e)) { if (windowDrag.value !== null) hide(); return; }
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    const n = dragCount(e);
    if (windowDrag.value !== n) windowDrag.value = n;
    clearTimeout(timer);
    timer = setTimeout(hide, 300);
  };
  const onDrop = (e: DragEvent) => {
    if (!ours(e)) { hide(); return; }
    e.preventDefault();
    e.stopPropagation();
    hide();
    void openImport([...(e.dataTransfer?.files ?? [])]);
  };
  window.addEventListener('dragenter', onOver, true);
  window.addEventListener('dragover', onOver, true);
  window.addEventListener('drop', onDrop, true);
  return () => {
    hide();
    window.removeEventListener('dragenter', onOver, true);
    window.removeEventListener('dragover', onOver, true);
    window.removeEventListener('drop', onDrop, true);
  };
}

/** Shown while files are dragged over a drop area. `count`: how many files, 0 when unknown. */
export function DropHint({ count = 0, full }: { count?: number; full?: boolean }) {
  return (
    <div class={`stn-drop-hint ${full ? 'full' : ''}`}>
      <i class="fa-solid fa-arrow-up-from-bracket" />
      <b>{count > 0 ? `松开鼠标，导入 ${count} 个文件` : '松开鼠标，开始导入'}</b>
      <span>工具箱会识别每个文件是角色卡、User 人设、预设、世界书、正则、美化还是酒馆助手脚本。</span>
    </div>
  );
}

/** A folder import never applies unrelated files from a mixed archive. */
export function importIntoFolder(kind:'preset'|'world'|'theme'|'character',folder:string) {
  const input=document.createElement('input');
  input.type='file';
  input.multiple=true;
  input.accept='.json,.zip,.rar'+(kind==='character'?',.png,.charx,.yaml,.yml,.byaf':kind==='world'?',.lorebook':'');
  input.onchange=async()=>{
    const files=Array.from(input.files??[]);
    if(!files.length)return;
    const {toast}=await import('../st/st');
    try {
      const [{expandArchives},{detectKind},{attachGroups}]=await Promise.all([
        import('../tools/batchArchive'),import('../tools/importer'),import('../core/archiveGroups'),
      ]);
      const selected:File[]=[];
      for(const file of await expandArchives(files)){
        if(await detectKind(file)!==kind)continue;
        attachGroups(file,[folder]);
        selected.push(file);
      }
      if(!selected.length){toast('warning','所选文件中没有可以导入本组的内容。');return;}
      await openImport(selected);
    } catch {toast('warning','读取失败，请检查文件格式，或拆分压缩包后再试。');}
  };
  input.click();
}
