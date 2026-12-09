import { useEffect, useMemo, useState } from 'preact/hooks';
import { matchSearch } from '../core/text';
import { charsTick, listCharacters } from '../shell/characters';
import { askText, confirmText, toast } from '../st/st';
import {
  charFoldersTick,
  createCharFolder,
  deleteCharFolder,
  foldersOfCard,
  getSmartFolderRecommendations,
  listCharFolders,
  moveCharFolderOrder,
  renameCharFolder,
  setCardsFolderMembership,
  toggleSingleCardFolder,
} from '../tools/cards/charFolders';
import { charFolderModalState, closeCharFolderManager } from './views';

export default function CharFolderModal() {
  void charsTick.value;
  void charFoldersTick.value;

  const { folders, uncategorizedCount } = listCharFolders();
  const initialFocus = charFolderModalState.value.focusFolder;
  const [selectedFolder, setSelectedFolder] = useState<string>(() => initialFocus || folders[0]?.name || '');
  const [newName, setNewName] = useState('');
  const [q, setQ] = useState('');
  const [memberScope, setMemberScope] = useState<'all' | 'in' | 'uncat'>('all');

  useEffect(() => {
    if (initialFocus) setSelectedFolder(initialFocus);
    else if (!selectedFolder && folders.length > 0) setSelectedFolder(folders[0].name);
    else if (selectedFolder && !folders.some((f) => f.name === selectedFolder)) {
      setSelectedFolder(folders[0]?.name || '');
    }
  }, [initialFocus, folders.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCharFolderManager();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const allChars = useMemo(
    () => listCharacters().filter((c) => c.kind === 'character'),
    [charsTick.value, charFoldersTick.value],
  );

  const suggestions = useMemo(
    () => getSmartFolderRecommendations(),
    [charsTick.value, charFoldersTick.value],
  );

  const activeSummary = folders.find((f) => f.name === selectedFolder) ?? null;

  const filteredChars = useMemo(() => allChars.filter((c) => {
    const av = c.key.slice(2);
    const inCur = activeSummary?.avatars.has(av) ?? false;
    if (memberScope === 'in' && !inCur) return false;
    if (memberScope === 'uncat' && foldersOfCard(av).length > 0) return false;
    if (q.trim() && !matchSearch(q, c.name, c.note, ...c.tags.map((t) => t.name))) return false;
    return true;
  }), [allChars, activeSummary, memberScope, q]);

  const handleCreate = () => {
    const created = createCharFolder(newName);
    if (!created) return;
    setNewName('');
    setSelectedFolder(created);
    toast('success', `已新建分类「${created}」，现在可以在右侧点选角色归入`);
  };

  const applySuggestion = (s: { name: string; avatars: string[] }) => {
    const created = createCharFolder(s.name);
    if (!created) return;
    setCardsFolderMembership(s.avatars, created, true);
    setSelectedFolder(created);
    toast('success', `已自动建好「${created}」并归入 ${s.avatars.length} 张角色卡`);
  };

  const allVisibleInFolder = Boolean(
    activeSummary
    && filteredChars.length > 0
    && filteredChars.every((c) => activeSummary.avatars.has(c.key.slice(2))),
  );

  return (
    <>
      <div class="stm-modal-backdrop" onClick={closeCharFolderManager} />
      <div class="stm-modal-card stm-catmgr-dialog" role="dialog" aria-modal="true" aria-label="角色分类管理">
        <header class="stm-modal-head">
          <div class="stm-modal-title">
            <i class="fa-solid fa-folder-tree" style={{ color: 'var(--acc, #5b8def)' }} aria-hidden="true" />
            <b>角色分类整理</b>
            <span class="stm-count-pill">{folders.length} 个分类 · 未归类 {uncategorizedCount}</span>
          </div>
          <button type="button" class="stn-icon-btn" aria-label="关闭" onClick={closeCharFolderManager}>
            <i class="fa-solid fa-xmark" />
          </button>
        </header>

        <div class="stm-catmgr-body">
          <aside class="stm-catmgr-rail">
            <div class="stm-catmgr-create">
              <input
                type="text"
                class="stm-clean-input"
                placeholder="输入新分类名（如：现代 / 古风 / 主推）"
                value={newName}
                onInput={(e) => setNewName((e.currentTarget as HTMLInputElement).value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleCreate(); }}
              />
              <button type="button" class="stm-solid-btn" disabled={!newName.trim()} onClick={handleCreate}>
                新建
              </button>
            </div>

            {suggestions.length > 0 && (
              <div class="stm-catmgr-suggest">
                <small>一键智能建组建议：</small>
                <div class="stm-folder-pills">
                  {suggestions.slice(0, 6).map((s) => (
                    <button
                      key={s.name}
                      type="button"
                      class="stm-pill"
                      title={`一键创建「${s.name}」并自动归入 ${s.avatars.length} 张相关角色`}
                      onClick={() => applySuggestion(s)}
                    >
                      <i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true" /> + {s.name} ({s.avatars.length})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div class="stm-catmgr-list">
              {!folders.length ? (
                <div class="stm-catmgr-empty-rail">
                  还没有角色分类。<br />在上方输入名字新建，或点上面的智能建议一键生成。
                </div>
              ) : (
                folders.map((f, idx) => {
                  const active = f.name === selectedFolder;
                  return (
                    <div
                      key={f.name}
                      class={`stm-catmgr-item ${active ? 'active' : ''}`}
                      onClick={() => setSelectedFolder(f.name)}
                    >
                      <span class="stm-catmgr-item-name">
                        <i class={`fa-solid ${active ? 'fa-folder-open' : 'fa-folder'}`} aria-hidden="true" />
                        <b>{f.name}</b>
                        <small>{f.count}</small>
                      </span>
                      <span class="stm-catmgr-item-acts" onClick={(e) => e.stopPropagation()}>
                        <button type="button" title="上移" disabled={idx === 0} onClick={() => moveCharFolderOrder(f.name, -1)}>
                          <i class="fa-solid fa-chevron-up" />
                        </button>
                        <button type="button" title="下移" disabled={idx === folders.length - 1} onClick={() => moveCharFolderOrder(f.name, 1)}>
                          <i class="fa-solid fa-chevron-down" />
                        </button>
                        <button
                          type="button"
                          title="重命名"
                          onClick={async () => {
                            const n = await askText('重命名分类', f.name, '保存');
                            if (n && renameCharFolder(f.name, n)) setSelectedFolder(n.trim());
                          }}
                        >
                          <i class="fa-solid fa-pen" />
                        </button>
                        <button
                          type="button"
                          class="danger"
                          title="删除分类（不删角色卡）"
                          onClick={async () => {
                            if (await confirmText(`移除分类「${f.name}」？`, '只会移除这个分类夹本身，里面的角色卡不会受任何影响。', '移除分类')) {
                              deleteCharFolder(f.name);
                            }
                          }}
                        >
                          <i class="fa-solid fa-trash-can" />
                        </button>
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </aside>

          <section class="stm-catmgr-members">
            {!activeSummary ? (
              <div class="stm-gacha-empty">请先在左侧新建或选择一个分类文件夹，即可在此快速勾选圈入角色卡。</div>
            ) : (
              <>
                <div class="stm-catmgr-mhead">
                  <div class="stm-folder-pills">
                    <button type="button" class={`stm-pill ${memberScope === 'all' ? 'active' : ''}`} onClick={() => setMemberScope('all')}>
                      全部角色 ({allChars.length})
                    </button>
                    <button type="button" class={`stm-pill ${memberScope === 'in' ? 'active' : ''}`} onClick={() => setMemberScope('in')}>
                      已在「{activeSummary.name}」({activeSummary.count})
                    </button>
                    <button type="button" class={`stm-pill ${memberScope === 'uncat' ? 'active' : ''}`} onClick={() => setMemberScope('uncat')}>
                      未归类 ({uncategorizedCount})
                    </button>
                  </div>
                  {filteredChars.length > 0 && (
                    <button
                      type="button"
                      class="stm-ghost-pill"
                      onClick={() => setCardsFolderMembership(
                        filteredChars.map((c) => c.key.slice(2)),
                        activeSummary.name,
                        !allVisibleInFolder,
                      )}
                    >
                      {allVisibleInFolder ? '移出当前列表全部' : `将当前 ${filteredChars.length} 张全部归入`}
                    </button>
                  )}
                </div>

                <label class="stn-search stm-studio-search">
                  <i class="fa-solid fa-magnifying-glass" />
                  <input
                    type="search"
                    placeholder={`搜索角色以加入或移出「${activeSummary.name}」…`}
                    value={q}
                    onInput={(e) => setQ((e.currentTarget as HTMLInputElement).value)}
                  />
                </label>

                <div class="stm-catmgr-grid">
                  {filteredChars.slice(0, 180).map((c) => {
                    const av = c.key.slice(2);
                    const checked = activeSummary.avatars.has(av);
                    return (
                      <button
                        key={c.key}
                        type="button"
                        class={`stm-catmgr-char ${checked ? 'checked' : ''}`}
                        onClick={() => toggleSingleCardFolder(av, activeSummary.name)}
                      >
                        <img src={c.thumb} alt="" loading="lazy" />
                        <span class="stm-catmgr-char-name">{c.name}</span>
                        <i class={`fa-solid ${checked ? 'fa-circle-check' : 'fa-circle'} stm-catmgr-check`} aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
                {filteredChars.length > 180 && (
                  <small class="stn-muted" style={{ textAlign: 'center' }}>
                    已展示前 180 张，输入关键词可精确筛选其余 {filteredChars.length - 180} 张角色。
                  </small>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
