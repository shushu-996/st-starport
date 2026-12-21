/** st-persona-wardrobe — User 人设与世界书管理
 * Copyright (C) 2026 Wellilam
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * The full editor is loaded only when opened. Its picker and chat hooks share one runtime.
 */
import {
  MODULE_ID, state, invalidateRenderedHtmlCache, refreshDiskAvatarSet,
  getContext, probeHostModules, sanitizeHtml, escapeAttr,
  getSettings, saveSettings, syncHostThemePalette, normalizeSingleGroupPath,
  splitGroupPath, buildCustomGroupHierarchy, getProfileGroups, setProfileGroups,
  hasProfileGroup, renderPersonaGroupTagsHtml, ensureProfileMeta, formatDurationShort,
  getPersonaUsageSummary, sortPersonasList, attributeChatMessagesToPersonas, currentChatPersonas,
  recordCurrentOpenChatStats, getHostCharacters, getCurrentCharacter, getActiveAvatarId,
  resolvePersonaDirectAvatarUrl, isTinyPlaceholderDataUri, harvestCurrentNativeDomAvatars, runUniversalNativeAvatarHarvest,
  bindAvatarErrorFallback, rosterCharacters, displayedRosters, getHostPersonas,
  normalizePersonaSameNameKey, collectSameNamePersonaBuckets, buildUnifiedPersonaGroups, bindPersonaToCharacter,
  unbindPersonaFromCharacter, switchActivePersona, updateHostPersonaData, applyPersonaSnapshotPreset,
  isElementVisible, bindModalBackdropEvents, openNativePersonaDrawer, removeReturnToWardrobePill,
  fetchWorldbookData, saveWorldbookData, evaluateActivePersonaInjections, matchesSearch,
  inheritEmbeddedWardrobePalette, refreshAllViews, ensureBundledWardrobeInitialized,
} from './wardrobeRuntime';
export {
  onDisable, onActivate, onClean, ensureBundledWardrobeInitialized,
  runBundledWardrobeInterceptor,
} from './wardrobeRuntime';
import { chooseExport } from '../ui/exportFormat';
import { expandArchives } from '../tools/batchArchive';
import { buildZipArchive } from '../core/illust';
import { saveSingleBlob } from '../st/saveFile';
import { personaPack } from '../core/personaPack';
import { bindSearchInput } from '../core/searchInput';
import './wardrobe.css';
import { dropWardrobeGroup, rankWardrobeGroups } from '../core/wardrobeGroupOrder';
import { wardrobeBioSnippet } from '../core/wardrobeBio';
import { avatarRotation, clonePersonaAvatarRotation, currentRotationImage, restoreRotationImage, updateAvatarRotation } from '../st/avatarRotation';
import { createRotationPackReader, createRotationPackWriter } from '../core/avatarRotationPack';
import { renamePersona } from '../st/personas';
import { askText, confirmText, toast } from '../st/st';
const EXTENSION_FOLDER = 'third-party/st-persona-wardrobe';
const CURRENT_EXT_VERSION = '1.8.0';
const UPDATE_CHECK_COOLDOWN_MS = 15 * 60 * 1000;
const SESSION_UPDATE_TS_KEY = 'st_pw_last_update_check_ts';
const SESSION_HAS_UPDATE_KEY = 'st_pw_update_available_cache';

const COLLAPSE_CHAR_CHIPS_THRESHOLD = 6;

function promptUserText(title, defaultValue = '', { subtitle = '', placeholder = '' } = {}) {
  return askText(title, String(defaultValue ?? ''), '确定', { subtitle, placeholder, trim: false });
}

function confirmUserAction(title, message = '') {
  return confirmText(title, message, '确定');
}

function getExistingParentCategoryNames(settings) {
  const out = [];
  const seen = new Set();
  const pushParent = (g) => {
    const sp = splitGroupPath(g);
    if (!sp.parent || seen.has(sp.parent)) return;
    seen.add(sp.parent);
    out.push(sp.parent);
  };
  for (const g of settings?.groups || []) pushParent(g);
  for (const prof of Object.values(settings?.profiles || {})) {
    for (const g of getProfileGroups(prof)) pushParent(g);
  }
  return out;
}

/**
 * 批量重写自定义分组路径（支持单组改名/加减上级大类、大类改名及多组并入/移出大类）
 * - 保留 settings.groups 既有顺序并自动去重
 * - 完整同步所有 User 的多分组列表（若目标分组已存在则无损合并成员）
 */
function applyGroupPathRenames(renameMap) {
  if (!(renameMap instanceof Map) || renameMap.size === 0) return false;
  const settings = getSettings();
  const mapOne = (g) => (renameMap.has(g) ? renameMap.get(g) : g);

  const nextGroups = [];
  const seenGroups = new Set();
  for (const g of settings.groups || []) {
    const mapped = normalizeSingleGroupPath(mapOne(g));
    if (mapped && !seenGroups.has(mapped)) {
      seenGroups.add(mapped);
      nextGroups.push(mapped);
    }
  }
  for (const newVal of renameMap.values()) {
    const mapped = normalizeSingleGroupPath(newVal);
    if (mapped && !seenGroups.has(mapped)) {
      seenGroups.add(mapped);
      nextGroups.push(mapped);
    }
  }
  settings.groups = nextGroups;

  for (const prof of Object.values(settings.profiles || {})) {
    if (!prof || typeof prof !== 'object') continue;
    const curGroups = getProfileGroups(prof);
    if (curGroups.some((g) => renameMap.has(g))) {
      setProfileGroups(prof, curGroups.map(mapOne));
    }
  }

  if (state.activeFilter.startsWith('group:')) {
    const curGrp = state.activeFilter.slice('group:'.length);
    if (renameMap.has(curGrp)) {
      const nextGrp = normalizeSingleGroupPath(renameMap.get(curGrp));
      const spOld = splitGroupPath(curGrp);
      const spNext = splitGroupPath(nextGrp);
      if (!spOld.isSubgroup && spNext.isSubgroup) {
        state.activeFilter = `gparent:${spNext.parent}`;
      } else if (nextGrp) {
        state.activeFilter = `group:${nextGrp}`;
      }
    }
  }

  for (const newVal of renameMap.values()) {
    const sp = splitGroupPath(newVal);
    if (sp.isSubgroup) {
      state.collapsedSections.delete(`gparent:${sp.parent}`);
    }
    if (sp.fullName) {
      state.collapsedSections.delete(`group:${sp.fullName}`);
    }
  }
  return true;
}

function addProfileToGroup(profileOrMeta, groupName) {
  const target = String(groupName ?? '').trim();
  if (!target || !profileOrMeta) return getProfileGroups(profileOrMeta);
  const cur = getProfileGroups(profileOrMeta);
  if (!cur.includes(target)) cur.push(target);
  return setProfileGroups(profileOrMeta, cur);
}

function removeProfileFromGroup(profileOrMeta, groupName) {
  const target = String(groupName ?? '').trim();
  if (!target || !profileOrMeta) return getProfileGroups(profileOrMeta);
  const cur = getProfileGroups(profileOrMeta).filter((g) => g !== target);
  return setProfileGroups(profileOrMeta, cur);
}

function formatDurationHuman(ms) {
  const val = Math.max(0, Number(ms) || 0);
  if (val <= 0) return '0 分';
  if (val < 60_000) return `${Math.max(1, Math.round(val / 1000))} 秒`;
  const totalMins = Math.floor(val / 60_000);
  if (totalMins < 60) {
    const secs = Math.round((val % 60_000) / 1000);
    return secs > 0 ? `${totalMins} 分 ${secs} 秒` : `${totalMins} 分钟`;
  }
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return mins > 0 ? `${hours} 小时 ${mins} 分` : `${hours} 小时`;
}

function syncCollapsedSectionsToSettings() {
  try {
    const settings = getSettings();
    settings.collapsedSections = [...state.collapsedSections];
    saveSettings();
  } catch (_e) {}
}

function isRightBlockCollapsed(blockId) {
  try {
    const settings = getSettings();
    return Array.isArray(settings.collapsedRightBlocks) && settings.collapsedRightBlocks.includes(blockId);
  } catch (_e) {
    return false;
  }
}

function toggleRightBlockCollapsed(blockId) {
  if (!blockId) return;
  const settings = getSettings();
  if (!Array.isArray(settings.collapsedRightBlocks)) {
    settings.collapsedRightBlocks = [];
  }
  const idx = settings.collapsedRightBlocks.indexOf(blockId);
  if (idx !== -1) {
    settings.collapsedRightBlocks.splice(idx, 1);
  } else {
    settings.collapsedRightBlocks.push(blockId);
  }
  saveSettings();
  invalidateRenderedHtmlCache();
}

function getAllOrderedGroupNames(settings, includeAutomatic = false) {
  const allNames = [
    ...new Set((settings.groups || []).map((g) => normalizeSingleGroupPath(g)).filter(Boolean)),
  ];
  for (const prof of Object.values(settings.profiles || {})) {
    for (const g of getProfileGroups(prof)) {
      if (g && !allNames.includes(g)) allNames.push(g);
    }
  }
  if (!includeAutomatic) return allNames;
  const { customGroups } = buildUnifiedPersonaGroups(getHostPersonas());
  return rankWardrobeGroups([...new Set([...allNames, ...customGroups.map(group => group.name)])], Array.isArray(settings.wardrobeGroupOrder) ? settings.wardrobeGroupOrder : []);
}

function saveWardrobeGroupOrder(settings, names) {
  const manual = new Set(getAllOrderedGroupNames(settings));
  settings.groups = names.filter(name => manual.has(name));
  settings.wardrobeGroupOrder = names;
  invalidateRenderedHtmlCache();
  saveSettings();
  refreshAllViews();
}

function moveCustomGroupOrder(groupName, direction) {
  const clean = normalizeSingleGroupPath(groupName);
  if (!clean) return;
  const settings = getSettings();
  const allNames = getAllOrderedGroupNames(settings, true);
  const sp = splitGroupPath(clean);

  // 若为二级子组（如「古风/仙侠」），在同一上级大类内部调整子组顺序
  if (sp.isSubgroup) {
    const siblingIndices = [];
    for (let i = 0; i < allNames.length; i++) {
      const itemSp = splitGroupPath(allNames[i]);
      if (itemSp.isSubgroup && itemSp.parent === sp.parent) {
        siblingIndices.push(i);
      }
    }
    const posInSiblings = siblingIndices.findIndex((idx) => allNames[idx] === clean);
    if (posInSiblings === -1) return;

    const siblingNames = siblingIndices.map((idx) => allNames[idx]);
    if (direction === 'top' && posInSiblings > 0) {
      siblingNames.splice(posInSiblings, 1);
      siblingNames.unshift(clean);
    } else if (direction === 'up' && posInSiblings > 0) {
      [siblingNames[posInSiblings - 1], siblingNames[posInSiblings]] = [
        siblingNames[posInSiblings],
        siblingNames[posInSiblings - 1],
      ];
    } else if (direction === 'down' && posInSiblings < siblingNames.length - 1) {
      [siblingNames[posInSiblings + 1], siblingNames[posInSiblings]] = [
        siblingNames[posInSiblings],
        siblingNames[posInSiblings + 1],
      ];
    } else {
      return;
    }
    siblingIndices.forEach((origIdx, k) => {
      allNames[origIdx] = siblingNames[k];
    });
    saveWardrobeGroupOrder(settings, allNames);
    return;
  }

  moveTopLevelGroupBlockOrder(clean, direction);
}

/**
 * 整体移动某个一级分组或一级大类块（将该大类及其下所有子组作为整体置顶/上移/下移）
 */
function moveTopLevelGroupBlockOrder(topKey, direction) {
  const cleanKey = String(topKey || '').trim();
  if (!cleanKey) return;
  const settings = getSettings();
  const allNames = getAllOrderedGroupNames(settings, true);

  const blocks = [];
  const blockMap = new Map();
  for (const name of allNames) {
    const rootKey = splitGroupPath(name).parent;
    let blk = blockMap.get(rootKey);
    if (!blk) {
      blk = { key: rootKey, items: [] };
      blockMap.set(rootKey, blk);
      blocks.push(blk);
    }
    blk.items.push(name);
  }

  const idx = blocks.findIndex((b) => b.key === cleanKey);
  if (idx === -1) return;

  if (direction === 'top' && idx > 0) {
    const [moved] = blocks.splice(idx, 1);
    blocks.unshift(moved);
  } else if (direction === 'up' && idx > 0) {
    [blocks[idx - 1], blocks[idx]] = [blocks[idx], blocks[idx - 1]];
  } else if (direction === 'down' && idx < blocks.length - 1) {
    [blocks[idx + 1], blocks[idx]] = [blocks[idx], blocks[idx + 1]];
  } else {
    return;
  }

  saveWardrobeGroupOrder(settings, blocks.flatMap((b) => b.items));
}

function normalizeChatPayloadLines(rawPayload) {
  if (Array.isArray(rawPayload)) return rawPayload;
  if (rawPayload && typeof rawPayload === 'object') {
    if (Array.isArray(rawPayload.messages)) return rawPayload.messages;
    if (Array.isArray(rawPayload.chat)) return rawPayload.chat;
  }
  return [];
}

/**
 * 一键扫描酒馆内所有角色卡与群聊的历史聊天档，回溯每个 User 聊过几个角色卡、几个聊天档、聊了多久
 */
function syncWardrobeScanProgress(modal = document.querySelector('#stm_pw_wardrobe_modal')) {
  const strip = modal?.querySelector('.st-pw-scan-status');
  if (!strip) return;
  const scan = state.wardrobeScanProgress;
  strip.hidden = !scan;
  strip.querySelector('[data-pw-scan-label]').textContent = scan?.name
    ? `正在扫描统计 · ${scan.name}` : '正在扫描统计';
  strip.querySelector('[data-pw-scan-count]').textContent = scan?.total ? `${scan.current} / ${scan.total}` : '';
  const progress = strip.querySelector('progress');
  if (scan?.total) {
    progress.max = scan.total;
    progress.value = scan.current;
  } else {
    progress.removeAttribute('value');
  }
  modal.querySelector('.st-pw-home-scan-btn').disabled = state.isScanningHistory;
  modal.querySelector('.st-pw-scan-indicator').hidden = !scan;
}

function reportWardrobeScanStep(current, total, name) {
  state.wardrobeScanProgress = { current, total, name };
  syncWardrobeScanProgress();
}

async function scanAllHistoricalChatsForStats({ silent = false } = {}) {
  if (state.isScanningHistory) return;
  state.isScanningHistory = true;
  if (!silent) {
    state.scanProgressText = '准备扫描…';
    reportWardrobeScanStep(0, 0, '');
    invalidateRenderedHtmlCache();
    refreshAllViews();
  }

  try {
    await refreshDiskAvatarSet();
    const context = getContext();
    const headers =
      typeof context.getRequestHeaders === 'function'
        ? context.getRequestHeaders()
        : { 'Content-Type': 'application/json' };

    let rawChars = Array.isArray(context.characters) ? context.characters : [];
    if (rawChars.length > 0) {
      state.cachedHostCharacters = rawChars;
    } else {
      try {
        const allCharsRes = await fetch('/api/characters/all', {
          method: 'POST',
          headers,
          body: JSON.stringify({}),
        });
        if (allCharsRes.ok) {
          const fetchedChars = await allCharsRes.json();
          if (Array.isArray(fetchedChars) && fetchedChars.length > 0) {
            rawChars = fetchedChars;
            state.cachedHostCharacters = fetchedChars;
          }
        }
      } catch (_e) {}
    }

    const hostGroups = Array.isArray(context.groups) ? context.groups : [];
    const allPersonas = getHostPersonas();
    const pu = context.powerUserSettings || globalThis.power_user || {};
    const activeId = getActiveAvatarId();
    const globalUserMsgFallbackId =
      pu.default_persona ||
      activeId ||
      (allPersonas.length === 1 ? allPersonas[0].avatarId : '');

    let scannedChars = 0;
    let scannedChatFiles = 0;
    const scanTotal = rawChars.length + hostGroups.length;

    // 1) 扫描全部单人角色卡聊天档
    for (let i = 0; i < rawChars.length; i++) {
      const rawChar = rawChars[i];
      const charName = String(rawChar?.name || '').trim();
      const charAvatar = String(rawChar?.avatar || '').trim();
      if (!charName || !charAvatar) continue;

      if (!silent) {
        state.scanProgressText = `扫描中 (${i + 1}/${scanTotal})：${charName}`;
        reportWardrobeScanStep(i + 1, scanTotal, charName);
      }

      let chatList = [];
      try {
        const listRes = await fetch('/api/characters/chats', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            avatar_url: charAvatar,
            ch_name: charName,
            metadata: true,
          }),
        });
        if (listRes.ok) {
          const data = await listRes.json();
          chatList = Array.isArray(data) ? data : Object.values(data || {});
        }
      } catch (_e) {}

      if (!Array.isArray(chatList) || chatList.length === 0) continue;
      let charHadValidChat = false;

      // 如果该角色卡在 Luker、原生连线或本插件下只绑定了唯一一个专属 User，可作为该角色卡历史聊天档的默认归属兜底
      const charDedicatedPersonas = allPersonas.filter((p) =>
        p.meta.boundCharacters.some((c) => c.toLowerCase() === charName.toLowerCase())
      );
      const charDefaultAvatarId =
        charDedicatedPersonas.length === 1 ? charDedicatedPersonas[0].avatarId : '';

      for (const chatInfo of chatList) {
        const rawFileName = String(chatInfo?.file_name || chatInfo?.file_id || '').trim();
        if (!rawFileName) continue;
        const fileId = rawFileName.replace(/\.jsonl$/i, '');

        try {
          const chatRes = await fetch('/api/chats/get', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              ch_name: charName,
              file_name: fileId,
              avatar_url: charAvatar,
              allow_not_found: true,
            }),
          });
          if (!chatRes.ok) continue;
          const lines = normalizeChatPayloadLines(await chatRes.json());
          if (!Array.isArray(lines) || lines.length === 0) continue;

          const firstLine = lines[0];
          const hasHeader =
            firstLine &&
            typeof firstLine === 'object' &&
            !Object.hasOwn(firstLine, 'mes') &&
            (Object.hasOwn(firstLine, 'user_name') || Object.hasOwn(firstLine, 'chat_metadata'));
          const headerObj = hasHeader
            ? {
                ...firstLine,
                chat_metadata: {
                  ...(chatInfo?.chat_metadata || {}),
                  ...(firstLine.chat_metadata || {}),
                },
              }
            : { chat_metadata: chatInfo?.chat_metadata || {} };
          const msgLines = hasHeader ? lines.slice(1) : lines;

          if (msgLines.length === 0) continue;

          const hit = attributeChatMessagesToPersonas({
            charName,
            charAvatar,
            chatId: fileId,
            headerObj,
            messages: msgLines,
            allPersonas,
            fallbackAvatarId: charDefaultAvatarId,
            unattributedUserFallbackId: charDefaultAvatarId || globalUserMsgFallbackId,
          });
          if (hit) {
            scannedChatFiles++;
            charHadValidChat = true;
          }
        } catch (_e) {}
      }

      if (charHadValidChat) {
        scannedChars++;
      }
    }

    // 2) 扫描全部群聊历史聊天档 (/api/chats/group/get)
    for (let gIdx = 0; gIdx < hostGroups.length; gIdx++) {
      const group = hostGroups[gIdx];
      const rawGroupName = String(group?.name || group?.id || '').trim();
      if (!rawGroupName) continue;
      const groupDisplayName = `${rawGroupName} (群聊)`;
      if (!silent) reportWardrobeScanStep(rawChars.length + gIdx + 1, scanTotal, groupDisplayName);
      const groupAvatarKey = String(group?.avatar_url || `group:${group.id}`).trim();

      const groupChatIds = new Set();
      if (group?.chat_id) {
        groupChatIds.add(String(group.chat_id).replace(/\.jsonl$/i, '').trim());
      }
      if (Array.isArray(group?.chats)) {
        for (const cid of group.chats) {
          const cleanCid = String(cid || '').replace(/\.jsonl$/i, '').trim();
          if (cleanCid) groupChatIds.add(cleanCid);
        }
      }
      if (groupChatIds.size === 0) continue;

      const groupDedicatedPersonas = allPersonas.filter((p) =>
        p.meta.boundCharacters.some((c) => c.toLowerCase() === rawGroupName.toLowerCase())
      );
      const groupDefaultAvatarId =
        groupDedicatedPersonas.length === 1 ? groupDedicatedPersonas[0].avatarId : '';

      let groupHadValidChat = false;
      for (const gChatId of groupChatIds) {
        try {
          const gRes = await fetch('/api/chats/group/get', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              id: gChatId,
              allow_not_found: true,
            }),
          });
          if (!gRes.ok) continue;
          const lines = normalizeChatPayloadLines(await gRes.json());
          if (!Array.isArray(lines) || lines.length === 0) continue;

          const firstLine = lines[0];
          const hasHeader =
            firstLine &&
            typeof firstLine === 'object' &&
            !Object.hasOwn(firstLine, 'mes') &&
            (Object.hasOwn(firstLine, 'user_name') || Object.hasOwn(firstLine, 'chat_metadata'));
          const headerObj = hasHeader ? firstLine : { chat_metadata: {} };
          const msgLines = hasHeader ? lines.slice(1) : lines;
          if (msgLines.length === 0) continue;

          const hit = attributeChatMessagesToPersonas({
            charName: groupDisplayName,
            charAvatar: groupAvatarKey,
            chatId: gChatId,
            headerObj,
            messages: msgLines,
            allPersonas,
            fallbackAvatarId: groupDefaultAvatarId,
            unattributedUserFallbackId: groupDefaultAvatarId || globalUserMsgFallbackId,
          });
          if (hit) {
            scannedChatFiles++;
            groupHadValidChat = true;
          }
        } catch (_e) {}
      }

      if (groupHadValidChat) {
        scannedChars++;
      }
    }

    // 同时补记当前已打开窗口的内存态消息
    recordCurrentOpenChatStats();

    if (rawChars.length > 0 || hostGroups.length > 0) {
      const settings = getSettings();
      settings._autoScannedStatsVersion = 2;
    }

    saveSettings();
    if (!silent) {
      globalThis.toastr?.success?.(
        `历史统计回溯完成：共扫描识别 ${scannedChars} 个角色/群聊、${scannedChatFiles} 个聊天档`
      );
    }
  } catch (err) {
    console.error(`[${MODULE_ID}] 历史聊天扫描异常:`, err);
    if (!silent) {
      globalThis.toastr?.error?.(`扫描出错：${err.message}`);
    }
  } finally {
    state.isScanningHistory = false;
    state.scanProgressText = '';
    state.wardrobeScanProgress = null;
    syncWardrobeScanProgress();
    invalidateRenderedHtmlCache();
    refreshAllViews();
  }
}

function getAvailableWorldbooks() {
  const books = new Set();

  try {
    const context = getContext();
    if (typeof context.getWorldInfoNames === 'function') {
      for (const name of context.getWorldInfoNames()) {
        if (typeof name === 'string' && name.trim()) books.add(name.trim());
      }
    }
  } catch (_e) {}

  if (Array.isArray(state.hostWorldInfoModule?.world_names)) {
    for (const name of state.hostWorldInfoModule.world_names) {
      if (typeof name === 'string' && name.trim()) books.add(name.trim());
    }
  }

  if (Array.isArray(globalThis.world_names)) {
    for (const name of globalThis.world_names) {
      if (typeof name === 'string' && name.trim()) books.add(name.trim());
    }
  }

  const selectors = [
    '#world_editor_select option',
    '#persona_description_lorebook option',
    '#character_world option',
  ];

  for (const sel of selectors) {
    const options = document.querySelectorAll(sel);
    options.forEach((opt) => {
      const text = (opt.textContent || '').trim();
      const val = (opt.value || '').trim();
      if (
        text &&
        !text.startsWith('---') &&
        !text.startsWith('Select') &&
        !text.includes('None') &&
        !text.includes('无') &&
        val !== ''
      ) {
        books.add(text);
      }
    });
  }

  return [...books].sort((a, b) => a.localeCompare(b, 'zh-CN'));
}

/**
 * 直接在插件中触发上传新建人设头像 / 更换指定人设头像（无需先切去原生人设栏目）
 */
async function triggerPersonaAvatarUpload({ targetAvatarId = '' } = {}) {
  if (targetAvatarId) {
    // 直接通过 #avatar_upload_overwrite 指定覆盖目标头像文件名，绝不调用 switchActivePersona 切换当前人设（防止触发 persona_auto_lock 误锁后台聊天存档！）
    const overwriteInput = document.querySelector('#avatar_upload_overwrite');
    const fileInput = document.querySelector('#avatar_upload_file');
    if (overwriteInput && fileInput) {
      overwriteInput.value = targetAvatarId;
      fileInput.click();
      return;
    }
    const activeId = getActiveAvatarId();
    if (activeId !== targetAvatarId) {
      await switchActivePersona(targetAvatarId, { allowChatAutoLock: false });
    }
    const setBtn = document.querySelector('#persona_set_image_button');
    if (setBtn) {
      setBtn.click();
      return;
    }
    return;
  }

  const uploadTrigger = document.querySelector('#user_avatar_block .avatar_upload');
  if (uploadTrigger) {
    uploadTrigger.click();
  } else {
    const overwriteInput = document.querySelector('#avatar_upload_overwrite');
    if (overwriteInput) overwriteInput.value = '';
    document.querySelector('#avatar_upload_file')?.click();
  }
}

/**
 * 一键将当前所有 >= 2 个同名的 User 固化保存到自定义分组（支持已有同名组或大类/同名子组自动合并）
 */
function materializeAllSameNameGroups(personas) {
  const settings = getSettings();
  const list = Array.isArray(personas) ? personas : getHostPersonas();
  const buckets = collectSameNamePersonaBuckets(list);
  if (buckets.length === 0) return { groupCount: 0, memberCount: 0 };

  const existingGroups = [...new Set(settings.groups.filter(Boolean))];
  let groupCount = 0;
  let memberCount = 0;

  for (const b of buckets) {
    const matchedExisting = existingGroups.find((g) => {
      const sp = splitGroupPath(g);
      return (
        g.toLowerCase() === b.keyLower ||
        (sp.isSubgroup && sp.child.toLowerCase() === b.keyLower)
      );
    });
    const targetGroup = matchedExisting || b.name;
    if (!settings.groups.includes(targetGroup)) {
      settings.groups.push(targetGroup);
    }
    if (Array.isArray(settings.excludedAutoSameNames)) {
      settings.excludedAutoSameNames = settings.excludedAutoSameNames.filter(
        (x) => String(x || '').trim().toLowerCase() !== b.keyLower
      );
    }
    for (const m of b.members) {
      addProfileToGroup(ensureProfileMeta(m.avatarId), targetGroup);
      memberCount++;
    }
    state.collapsedSections.delete(`group:${targetGroup}`);
    const sp = splitGroupPath(targetGroup);
    if (sp.isSubgroup) {
      state.collapsedSections.delete(`gparent:${sp.parent}`);
    }
    groupCount++;
  }

  syncCollapsedSectionsToSettings();
  invalidateRenderedHtmlCache();
  saveSettings();
  return { groupCount, memberCount };
}

function getValidMultiSelectedIds() {
  const validSet = new Set(getHostPersonas().map((p) => p.avatarId));
  for (const id of [...state.multiSelectedIds]) {
    if (!validSet.has(id)) {
      state.multiSelectedIds.delete(id);
    }
  }
  return [...state.multiSelectedIds];
}

/**
 * 原位刷新多选勾选状态与工具栏数字（零 innerHTML 重建、零列表回顶）
 */
function syncMultiSelectionDomInPlace() {
  const count = state.multiSelectedIds.size;
  const hasAny = count > 0;

  document
    .querySelectorAll(
      '#stm_pw_wardrobe_modal .st-pw-persona-item[data-avatar-id]'
    )
    .forEach((row) => {
      const id = row.getAttribute('data-avatar-id') || '';
      const checked = state.multiSelectedIds.has(id);
      row.classList.toggle('is-multi-checked', checked);
      const chk = row.querySelector('.st-pw-multi-check');
      if (chk && chk.checked !== checked) {
        chk.checked = checked;
      }
    });

  document.querySelectorAll('.st-pw-multi-count-num').forEach((el) => {
    el.textContent = String(count);
  });

  document.querySelectorAll('.st-pw-toggle-multi-btn').forEach((btn) => {
    if (state.multiSelectMode) {
      btn.classList.add('is-active-mode');
      btn.innerHTML = `<i class="fa-solid fa-check-double"></i> 完成${count > 0 ? ` (${count})` : ''}`;
    } else {
      btn.classList.remove('is-active-mode');
      btn.innerHTML = `<i class="fa-solid fa-square-check"></i> 多选`;
    }
  });

  document
    .querySelectorAll(
      '.st-pw-multi-group-select, .st-pw-multi-char-select, .st-pw-multi-book-select, .st-pw-multi-fav-on, .st-pw-multi-fav-off, .st-pw-multi-export, .st-pw-multi-delete, .st-pw-multi-clear, [data-pw-needs-selection]'
    )
    .forEach((ctrl) => {
      ctrl.disabled = !hasAny;
    });
  document.querySelectorAll('[data-pw-bulk-gate]').forEach(ctrl => ctrl.setAttribute('aria-disabled', String(!hasAny)));
}

async function executeBatchMoveToGroup(rawTargetGroup) {
  const ids = getValidMultiSelectedIds();
  if (ids.length === 0) return;

  const settings = getSettings();

  if (rawTargetGroup === '__new__') {
    openGroupMemberPickerModal({
      mode: 'create_group',
      preselectedIds: ids,
      onSaved: () => {
        state.multiSelectedIds.clear();
        refreshAllViews();
      },
    });
    return;
  }

  if (rawTargetGroup === '__ungroup__') {
    for (const id of ids) {
      setProfileGroups(ensureProfileMeta(id), []);
    }
    state.multiSelectedIds.clear();
    invalidateRenderedHtmlCache();
    saveSettings();
    refreshAllViews();
    globalThis.toastr?.success?.(`已清空 ${ids.length} 个 User 的全部自定义分组`);
    return;
  }

  if (String(rawTargetGroup || '').startsWith('remove:')) {
    const removeGroup = String(rawTargetGroup).slice('remove:'.length).trim();
    if (!removeGroup) return;
    for (const id of ids) {
      removeProfileFromGroup(ensureProfileMeta(id), removeGroup);
    }
    state.multiSelectedIds.clear();
    invalidateRenderedHtmlCache();
    saveSettings();
    refreshAllViews();
    globalThis.toastr?.success?.(`已将 ${ids.length} 个 User 从分组「${removeGroup}」移出`);
    return;
  }

  const finalGroup = String(rawTargetGroup || '').replace(/^add:/, '').trim();
  if (!finalGroup) return;
  if (!settings.groups.includes(finalGroup)) {
    settings.groups.push(finalGroup);
  }

  for (const id of ids) {
    addProfileToGroup(ensureProfileMeta(id), finalGroup);
  }
  state.collapsedSections.delete(`group:${finalGroup}`);
  syncCollapsedSectionsToSettings();
  // 批量归组后自动清空勾选并保持多选开启，方便紧接着勾选下一批人设归入其他分组！
  state.multiSelectedIds.clear();
  invalidateRenderedHtmlCache();
  saveSettings();
  refreshAllViews();
  globalThis.toastr?.success?.(`已将 ${ids.length} 个 User 加入分组「${finalGroup}」`);
}

async function executeBatchCharacterAction(rawAction) {
  const ids = getValidMultiSelectedIds();
  if (ids.length === 0 || !rawAction) return;

  if (rawAction === '__clear_all_chars__') {
    if (
      !(await confirmUserAction(
        '批量解绑角色卡',
        `确定清空所选 ${ids.length} 个 User 身上的全部角色连线/绑定吗？`
      ))
    ) {
      return;
    }
    const allPersonas = getHostPersonas();
    const personaMap = new Map(allPersonas.map((p) => [p.avatarId, p]));
    for (const id of ids) {
      const p = personaMap.get(id);
      const boundList = [...(p?.meta?.boundCharacters || [])];
      for (const cName of boundList) {
        await unbindPersonaFromCharacter(id, cName, { skipRefresh: true });
      }
      const meta = ensureProfileMeta(id);
      meta.boundCharacters = [];
      try {
        const pu = getContext().powerUserSettings || globalThis.power_user;
        if (Array.isArray(pu?.persona_descriptions?.[id]?.connections)) {
          pu.persona_descriptions[id].connections = [];
        }
      } catch (_e) {}
    }
    state.hostPersonasModule?.updatePersonaConnectionsAvatarList?.();
    state.hostPersonasModule?.updatePersonaUIStates?.();
    state.multiSelectedIds.clear();
    invalidateRenderedHtmlCache();
    saveSettings();
    refreshAllViews();
    globalThis.toastr?.success?.(`已清空 ${ids.length} 个 User 的全部角色绑定`);
    return;
  }

  let targetCharName = rawAction;
  if (rawAction === '__custom_char__') {
    const entered = await promptUserText('批量绑定到角色名', '', {
      subtitle: `将选中的 ${ids.length} 个 User 绑定到同一角色组`,
      placeholder: '输入角色名称…',
    });
    if (!entered || !entered.trim()) return;
    targetCharName = entered.trim();
  }

  await probeHostModules();
  for (const id of ids) {
    await bindPersonaToCharacter(id, targetCharName, { skipRefresh: true });
  }
  state.hostPersonasModule?.updatePersonaConnectionsAvatarList?.();
  state.hostPersonasModule?.updatePersonaUIStates?.();
  state.collapsedSections.delete(`char:${targetCharName}`);
  syncCollapsedSectionsToSettings();
  state.multiSelectedIds.clear();
  invalidateRenderedHtmlCache();
  saveSettings();
  refreshAllViews();
  globalThis.toastr?.success?.(`已将 ${ids.length} 个 User 绑定到角色「${targetCharName}」`);
}

async function clearAllPersonaBoundCharacters(avatarId) {
  if (!avatarId) return false;
  const allPersonas = getHostPersonas();
  const persona = allPersonas.find((p) => p.avatarId === avatarId);
  const boundList = [...(persona?.meta?.boundCharacters || [])];
  if (boundList.length === 0) return false;

  if (
    !(await confirmUserAction(
      '清空绑定角色卡',
      `确定清空「${persona?.name || avatarId}」绑定的全部 ${boundList.length} 张角色卡吗？`
    ))
  ) {
    return false;
  }

  await probeHostModules();
  for (const cName of boundList) {
    await unbindPersonaFromCharacter(avatarId, cName, { skipRefresh: true });
  }
  const meta = ensureProfileMeta(avatarId);
  meta.boundCharacters = [];
  try {
    const pu = getContext().powerUserSettings || globalThis.power_user;
    if (Array.isArray(pu?.persona_descriptions?.[avatarId]?.connections)) {
      pu.persona_descriptions[avatarId].connections = [];
    }
  } catch (_e) {}

  state.expandedBoundCharsForAvatar.delete(avatarId);
  state.hostPersonasModule?.updatePersonaConnectionsAvatarList?.();
  state.hostPersonasModule?.updatePersonaUIStates?.();
  invalidateRenderedHtmlCache();
  saveSettings();
  refreshAllViews();
  globalThis.toastr?.success?.(`已清空「${persona?.name || avatarId}」的 ${boundList.length} 个角色绑定`);
  return true;
}

async function executeBatchWorldbookAction(rawBook) {
  const ids = getValidMultiSelectedIds();
  if (ids.length === 0 || !rawBook) return;
  const nextBook = rawBook === '__clear_book__' ? '' : String(rawBook).trim();

  await probeHostModules();
  for (const id of ids) {
    await updateHostPersonaData(id, { lorebook: nextBook }, { deferCommit: true });
  }
  invalidateRenderedHtmlCache();
  saveSettings();
  refreshAllViews();
  globalThis.toastr?.success?.(
    nextBook
      ? `已为 ${ids.length} 个 User 批量绑定主世界书「${nextBook}」`
      : `已解绑 ${ids.length} 个 User 的主世界书`
  );
}

function executeBatchFavorite(favState) {
  const ids = getValidMultiSelectedIds();
  if (ids.length === 0) return;
  for (const id of ids) {
    const meta = ensureProfileMeta(id);
    meta.favorite = Boolean(favState);
  }
  invalidateRenderedHtmlCache();
  saveSettings();
  refreshAllViews();
  globalThis.toastr?.success?.(
    favState ? `已批量收藏 ${ids.length} 个 User` : `已取消 ${ids.length} 个 User 的收藏`
  );
}

async function executeBatchDeletePersonas(singleId = null) {
  const ids = singleId ? [singleId] : getValidMultiSelectedIds();
  if (ids.length === 0) return;

  const activeId = getActiveAvatarId();
  const protectedIds = [];
  const deletableIds = [];
  for (const id of ids) {
    if (id === 'user-default.png' || id === activeId || id.startsWith('luker_dedicated__')) {
      protectedIds.push(id);
    } else {
      deletableIds.push(id);
    }
  }

  if (deletableIds.length === 0) {
    globalThis.toastr?.warning?.('当前正在使用的人设与系统默认人设受保护，不可在批量操作中直接删除');
    return;
  }

  const allPersonas = getHostPersonas();
  const nameById = new Map(allPersonas.map((p) => [p.avatarId, p.name]));
  const previewNames = deletableIds
    .slice(0, 6)
    .map((id) => nameById.get(id) || id)
    .join('、');
  const skipHint =
    protectedIds.length > 0
      ? `\n（已自动跳过 ${protectedIds.length} 个当前使用中/默认保护人设）`
      : '';

  if (
    !(await confirmUserAction(
      singleId ? '删除人设' : `批量删除 ${deletableIds.length} 个人设`,
      `确定永久删除「${previewNames}${deletableIds.length > 6 ? '…' : ''}」共 ${deletableIds.length} 个人设及其头像吗？此操作不可撤销！${skipHint}`
    ))
  ) {
    return;
  }

  const context = getContext();
  const headers =
    typeof context.getRequestHeaders === 'function'
      ? context.getRequestHeaders()
      : { 'Content-Type': 'application/json' };
  const pu = context.powerUserSettings || globalThis.power_user || {};
  const settings = getSettings();

  let deletedCount = 0;
  for (const id of deletableIds) {
    if (id === getActiveAvatarId()) continue;
    try {
      const res = await fetch('/api/avatars/delete', {
        method: 'POST',
        headers,
        body: JSON.stringify({ avatar: id }),
      });
      if (res.ok) {
        deletedCount++;
        state.wardrobeDrafts.delete(id);
        if (pu.personas) delete pu.personas[id];
        if (pu.persona_descriptions) delete pu.persona_descriptions[id];
        if (pu.default_persona === id) pu.default_persona = null;
        delete settings.profiles[id];
        if (settings.avatarUrlCache) delete settings.avatarUrlCache[id];
        state.multiSelectedIds.delete(id);
      }
    } catch (err) {
      console.warn(`[${MODULE_ID}] 批量删除 ${id} 跳过:`, err);
    }
  }

  await refreshDiskAvatarSet();
  try {
    await state.hostPersonasModule?.getUserAvatars?.(true, getActiveAvatarId());
  } catch (_e) {}
  invalidateRenderedHtmlCache();
  saveSettings();
  refreshAllViews();
  if (deletedCount === 0) {
    globalThis.toastr?.warning?.('未删除任何人设，请确认它没有在使用中。');
    return;
  }
  globalThis.toastr?.success?.(
    `已删除 ${deletedCount} 个人设${protectedIds.length ? `（保留 ${protectedIds.length} 个受保护项）` : ''}`
  );
}

/**
 * 捕获当前 User 的状态快照（含原生描述、主世界书及其各条目开关/常驻状态、附加世界书、随身设定）
 */
async function captureCurrentPersonaSnapshot(persona, presetName, existingId = null) {
  const cleanName = String(presetName || '').trim();
  if (!persona || !cleanName) return null;

  let liveDesc = persona.description || '';
  if (persona.isActive) {
    const descEl = document.querySelector('#persona_description');
    if (descEl && typeof descEl.value === 'string') {
      liveDesc = descEl.value;
    }
  }

  const primaryBook = persona.lorebook || '';
  const primaryEntryStates = {};
  if (primaryBook) {
    try {
      const worldData = await fetchWorldbookData(primaryBook);
      for (const [key, entry] of Object.entries(worldData?.entries || {})) {
        if (entry && typeof entry === 'object') {
          primaryEntryStates[key] = {
            disable: Boolean(entry.disable),
            constant: Boolean(entry.constant),
          };
        }
      }
    } catch (err) {
      console.warn(`[${MODULE_ID}] 快照读取主世界书条目状态跳过:`, err);
    }
  }

  return {
    id: existingId || `preset_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    updatedAt: Date.now(),
    description: liveDesc,
    lorebook: primaryBook,
    primaryEntryStates,
    extraWorldbooks: structuredClone(persona.meta.extraWorldbooks || []),
    traits: structuredClone(persona.meta.traits || []),
  };
}

/**
 * 完整克隆 User 变体（连带头像文件、头像轮换、人设描述、主世界书、附加世界书、随身设定、所属自定义组、绑定角色组与全部快照预设）
 */
export async function clonePersonaVariant(sourcePersona, { customName = '', fromPreset = null } = {}) {
  if (!sourcePersona) return null;
  await probeHostModules();

  const defaultVariantName = fromPreset
    ? `${sourcePersona.name} (${fromPreset.name})`
    : `${sourcePersona.name} (变体)`;
  const rawName =
    customName ||
    (await promptUserText('输入克隆出的新 User 变体名称', defaultVariantName, {
      subtitle: '将连同头像、头像轮换、世界书、随身设定与状态快照完整克隆',
    }));
  if (!rawName || !rawName.trim()) return null;
  const cleanName = rawName.trim();

  const asciiSlug = cleanName.replace(/[^a-zA-Z0-9]/g, '').slice(0, 20) || 'variant';
  const newAvatarId = `${Date.now()}-${asciiSlug}.png`;

  const context = getContext();
  const pu = context.powerUserSettings;

  // 1. 克隆头像文件到服务端 /api/avatars/upload
  try {
    let avatarBlob = null;
    for (const candidateUrl of [
      sourcePersona.avatarUrl,
      `/User Avatars/${encodeURIComponent(sourcePersona.avatarId)}`,
      '/img/ai4.png',
    ]) {
      if (!candidateUrl) continue;
      try {
        const res = await fetch(candidateUrl);
        if (res.ok) {
          avatarBlob = await res.blob();
          break;
        }
      } catch (_e) {}
    }

    if (avatarBlob) {
      const file = new File([avatarBlob], 'avatar.png', {
        type: avatarBlob.type || 'image/png',
      });
      const formData = new FormData();
      formData.append('avatar', file);
      formData.append('overwrite_name', newAvatarId);

      const headers =
        typeof context.getRequestHeaders === 'function'
          ? { ...context.getRequestHeaders({ omitContentType: true }) }
          : {};
      delete headers['Content-Type'];
      delete headers['content-type'];

      await fetch('/api/avatars/upload', {
        method: 'POST',
        headers,
        cache: 'no-cache',
        body: formData,
      });
    }
  } catch (err) {
    console.warn(`[${MODULE_ID}] 克隆头像上传警告（将继续写入人设记录）:`, err);
  }

  // 2. 写入宿主 Persona 数据
  const targetDesc =
    fromPreset && fromPreset.description !== undefined
      ? fromPreset.description
      : sourcePersona.description || '';
  const targetLorebook =
    fromPreset && fromPreset.lorebook !== undefined
      ? fromPreset.lorebook
      : sourcePersona.lorebook || '';

  const sourceDescriptor = pu?.persona_descriptions?.[sourcePersona.avatarId] || {};
  const pos = sourceDescriptor.position ?? 0;
  const depth = sourceDescriptor.depth ?? 2;
  const role = sourceDescriptor.role ?? 0;

  if (typeof state.hostPersonasModule?.initPersona === 'function') {
    try {
      await state.hostPersonasModule.initPersona(newAvatarId, cleanName, targetDesc, '', {
        position: pos,
        depth,
        role,
        lorebook: targetLorebook,
      });
    } catch (_e) {}
  }

  if (pu) {
    if (!pu.personas) pu.personas = {};
    if (!pu.persona_descriptions) pu.persona_descriptions = {};
    pu.personas[newAvatarId] = cleanName;
    pu.persona_descriptions[newAvatarId] = {
      description: targetDesc,
      position: pos,
      depth,
      role,
      lorebook: targetLorebook,
      title: '',
      connections: structuredClone(sourceDescriptor.connections || []),
    };
  }

  // 3. 完整克隆扩展 Profile 元数据（分组、标签、角色绑定、附加世界书、随身设定、状态快照）
  const settings = getSettings();
  const srcMeta = sourcePersona.meta;
  const clonedGroups = getProfileGroups(srcMeta);
  settings.profiles[newAvatarId] = {
    favorite: Boolean(srcMeta.favorite),
    group: clonedGroups[0] || '',
    groups: [...clonedGroups],
    tags: [...(srcMeta.tags || [])],
    boundCharacters: [...(srcMeta.boundCharacters || [])],
    note: srcMeta.note || '',
    extraWorldbooks: structuredClone(
      fromPreset ? fromPreset.extraWorldbooks || [] : srcMeta.extraWorldbooks || []
    ),
    traits: structuredClone(fromPreset ? fromPreset.traits || [] : srcMeta.traits || []),
    presets: structuredClone(srcMeta.presets || []),
    activePresetId: fromPreset ? fromPreset.id : srcMeta.activePresetId || '',
  };

  // 4. 如果原 User 绑定了角色组（含 Luker dedicated_personas 或标准 connections），同步把新变体也绑入对应角色组
  for (const charName of srcMeta.boundCharacters || []) {
    await bindPersonaToCharacter(newAvatarId, charName);
  }

  clonePersonaAvatarRotation(sourcePersona.avatarId, newAvatarId);
  saveSettings();

  if (state.diskAvatarSet instanceof Set) {
    state.diskAvatarSet.add(newAvatarId);
  }
  await refreshDiskAvatarSet();

  try {
    await state.hostPersonasModule?.getUserAvatars?.(true, newAvatarId);
  } catch (_e) {}

  state.selectedAvatarId = newAvatarId;
  refreshAllViews();
  globalThis.toastr?.success?.(`已完整克隆变体「${cleanName}」`);
  return newAvatarId;
}

function triggerJsonDownload(filename, dataObj) {
  const payload = typeof dataObj === 'string' ? dataObj : JSON.stringify(dataObj, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  // 适配 Android DocumentsUI「选择保存位置」与 TauriTavern：保留 Blob URL 5 分钟防过早回收报「无法保存文档」
  setTimeout(() => URL.revokeObjectURL(url), 300_000);
}

function blobToDataUri(blob) {
  return new Promise((resolve, reject) => {
    if (typeof FileReader === 'function') {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(reader.error || new Error('FileReader 读取失败'));
      reader.readAsDataURL(blob);
      return;
    }
    blob
      .arrayBuffer()
      .then((buf) => {
        const bytes = new Uint8Array(buf);
        let binary = '';
        for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
        const b64 =
          typeof btoa === 'function'
            ? btoa(binary)
            : globalThis.Buffer?.from(buf).toString('base64') || '';
        resolve(`data:${blob.type || 'image/png'};base64,${b64}`);
      })
      .catch(reject);
  });
}

function dataUriToBlob(dataUri) {
  const raw = String(dataUri || '').trim();
  const m = raw.match(/^data:([^;,]+)?(;base64)?,(.*)$/s);
  if (!m) return null;
  const mime = m[1] || 'image/png';
  const isBase64 = Boolean(m[2]);
  const dataPart = m[3] || '';
  try {
    if (isBase64) {
      const binStr =
        typeof atob === 'function'
          ? atob(dataPart)
          : globalThis.Buffer?.from(dataPart, 'base64').toString('binary') || '';
      const bytes = new Uint8Array(binStr.length);
      for (let i = 0; i < binStr.length; i++) {
        bytes[i] = binStr.charCodeAt(i);
      }
      return new Blob([bytes], { type: mime });
    }
    return new Blob([decodeURIComponent(dataPart)], { type: mime });
  } catch (_e) {
    return null;
  }
}

async function capturePersonaAvatarForSharePack(persona) {
  const externalAvatarUrl = /^https?:\/\//i.test(String(persona.avatarUrl || ''))
    ? String(persona.avatarUrl)
    : '';

  if (
    String(persona.avatarUrl || '').startsWith('data:image/') &&
    !isTinyPlaceholderDataUri(persona.avatarUrl)
  ) {
    return { avatarDataUri: persona.avatarUrl, externalAvatarUrl };
  }

  const candidates = [
    `/User Avatars/${encodeURIComponent(persona.avatarId)}`,
    persona.avatarUrl,
  ].filter(Boolean);

  for (const url of candidates) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const blob = await res.blob();
      if (!blob || blob.size <= 68) continue;
      const dataUri = await blobToDataUri(blob);
      if (dataUri && !isTinyPlaceholderDataUri(dataUri)) {
        return { avatarDataUri: dataUri, externalAvatarUrl };
      }
    } catch (_e) {}
  }

  return { avatarDataUri: '', externalAvatarUrl };
}

function pickPersonaShareOptions(bookCount, imageCount) {
  if (document.querySelector('dialog.st-pw-share-options[open]')) return Promise.resolve(null);

  syncHostThemePalette();
  const dialog = document.createElement('dialog');
  dialog.setAttribute('data-stn-part', 'dialog');
  dialog.dataset.stnDialog = 'prompt';
  dialog.className = 'st-pw-share-options';
  dialog.setAttribute('aria-labelledby', 'st-pw-share-options-title');
  dialog.innerHTML = `
    <form method="dialog">
      <h3 id="st-pw-share-options-title">导出人设分享包</h3>
      <p>人设和头像会照常导出。还想一起带走什么？</p>
      ${bookCount ? `<label><input data-stn-part="check" type="checkbox" name="worldbooks"><span>关联世界书 <small>${bookCount} 本</small></span></label>` : ''}
      ${imageCount ? `<label><input data-stn-part="check" type="checkbox" name="rotation"><span>头像轮换池 <small>${imageCount} 张图片及轮换设置 · 文件会变大</small></span></label>` : ''}
      <footer>
        <button type="button" class="menu_button st-pw-mini-btn" data-stn-action="secondary" autofocus>取消</button>
        <button data-stn-intent="export" type="submit" class="menu_button st-pw-mini-btn st-pw-primary-btn" data-stn-action="primary" value="export">导出</button>
      </footer>
    </form>`;
  document.body.append(dialog);

  return new Promise((resolve) => {
    dialog.querySelector('button[type="button"]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      const options = dialog.returnValue === 'export' ? {
        worldbooks: dialog.querySelector('input[name="worldbooks"]')?.checked === true,
        rotation: dialog.querySelector('input[name="rotation"]')?.checked === true,
      } : null;
      dialog.remove();
      resolve(options);
    }, { once: true });
    try { dialog.showModal(); }
    catch (err) {
      dialog.remove();
      globalThis.toastr?.error?.('当前浏览器无法打开导出选项');
      resolve(null);
    }
  });
}

/**
 * 导出单个或多选 User「人设分享包」（含头像图片、原生描述与注入位置、随身设定、状态快照及可选关联世界书）
 */
export async function exportPersonaSharePack(rawIds,folders=[]) {
  try {return await preparePersonaSharePack(rawIds,folders);}
  catch (err) {toast('error', '人设导出失败，请检查文件大小和头像。');return false;}
}

async function preparePersonaSharePack(rawIds,folders) {
  const targetIds = (Array.isArray(rawIds) ? rawIds : [rawIds])
    .map((x) => String(x || '').trim())
    .filter(Boolean);
  if (targetIds.length === 0) {
    globalThis.toastr?.warning?.('请先选择要导出的 User 人设');
    return false;
  }

  const allPersonas = getHostPersonas();
  const byId = new Map(allPersonas.map((p) => [p.avatarId, p]));
  const targets = targetIds.map((id) => byId.get(id)).filter(Boolean);
  if (targets.length === 0) {
    globalThis.toastr?.warning?.('未找到要导出的 User 人设');
    return false;
  }

  const format = await chooseExport('人设',targets.length);
  if (!format) return false;
  const referencedBooks = new Set();
  for (const p of targets) {
    if (p.lorebook) referencedBooks.add(p.lorebook);
    for (const eb of p.meta?.extraWorldbooks || []) {
      if (eb?.name) referencedBooks.add(eb.name);
    }
    for (const pr of p.meta?.presets || []) {
      if (pr?.lorebook) referencedBooks.add(pr.lorebook);
    }
  }

  const rotations = new Map(targets.map(p => [
    p.avatarId, avatarRotation({ kind: 'persona', id: p.avatarId }),
  ]));
  const imageCount = new Set([...rotations.values()].flatMap(r => r.images.map(image => image.path))).size;
  // No rotation pool: keep the existing optional worldbook prompt and one-click export.
  const options = imageCount ? await pickPersonaShareOptions(referencedBooks.size, imageCount) : {
    rotation: false,
    worldbooks: referencedBooks.size > 0 && await confirmUserAction(
      '附带打包关联世界书？',
      `所选人设关联了 ${referencedBooks.size} 本世界书。点「确定」一并打包；点「取消」只导出人设和头像。`,
    ),
  };
  if (!options) return false;

  const rotationWriter = options.rotation ? createRotationPackWriter() : null;
  const context = getContext();
  const pu = context.powerUserSettings || globalThis.power_user || {};
  const exportedPersonas = [];

  for (const p of targets) {
    let liveDesc = p.description || '';
    if (p.isActive) {
      const descEl = document.querySelector('#persona_description');
      if (descEl && typeof descEl.value === 'string') {
        liveDesc = descEl.value;
      }
    }
    const rawDescObj = pu.persona_descriptions?.[p.avatarId] || {};
    const { avatarDataUri, externalAvatarUrl } = await capturePersonaAvatarForSharePack(p);

    let rotation;
    if (rotationWriter) {
      try {
        rotation = await rotationWriter.add(rotations.get(p.avatarId));
      } catch (err) {
        globalThis.toastr?.error?.(`没有导出分享包：${err.message}。也可以取消勾选头像轮换池再导出。`);
        return false;
      }
    }

    const groups=[...new Set([...getProfileGroups(p.meta),...folders.filter(g=>g.members.some(m=>m.avatarId===p.avatarId)).map(g=>g.name)])];
    exportedPersonas.push({
      name: p.name,
      ...(rotation ? { avatarRotation: rotation } : {}),
      originalAvatarId: p.avatarId,
      avatarDataUri,
      externalAvatarUrl,
      description: liveDesc,
      lorebook: p.lorebook || '',
      position: rawDescObj.position ?? 0,
      depth: rawDescObj.depth ?? 2,
      role: rawDescObj.role ?? 0,
      title: rawDescObj.title ?? p.title ?? '',
      profile: {
        favorite: Boolean(p.meta?.favorite),
        group: groups[0] || '',
        groups,
        tags: [...(p.meta?.tags || [])],
        note: p.meta?.note || '',
        extraWorldbooks: structuredClone(p.meta?.extraWorldbooks || []),
        traits: structuredClone(p.meta?.traits || []),
        presets: structuredClone(p.meta?.presets || []),
        activePresetId: p.meta?.activePresetId || '',
      },
    });
  }

  const bundledWorldbooks = {};
  if (options.worldbooks) {
    for (const bName of referencedBooks) {
      try {
        const wData = await fetchWorldbookData(bName);
        if (wData && typeof wData === 'object') {
          bundledWorldbooks[bName] = wData;
        }
      } catch (err) {
        console.warn(`[${MODULE_ID}] 导出分享包读取世界书「${bName}」跳过:`, err);
      }
    }
  }

  const pack = {
    format: 'st-persona-wardrobe-share-pack',
    version: 1,
    exportedAt: new Date().toISOString(),
    personas: exportedPersonas,
    bundledWorldbooks,
    ...(rotationWriter?.assets.length ? { rotationImages: rotationWriter.assets } : {}),
  };

  const datePart = new Date().toISOString().slice(0, 10);
  let filename = `persona-share-pack-${exportedPersonas.length}items-${datePart}.json`;
  if (exportedPersonas.length === 1) {
    const safeSingle =
      String(exportedPersonas[0].name || 'user')
        .replace(/[\\/:*?"<>|]/g, '_')
        .trim()
        .slice(0, 32) || 'user';
    filename = `persona-share-${safeSingle}.json`;
  }

  const data = new TextEncoder().encode(JSON.stringify(pack,null,2));
  if(format==='zip'){
    if(data.length>128*1024*1024)throw Error('分享包超过 128 MB，请分批导出。');
    const bytes=buildZipArchive([{path:filename,data}]);
    await saveSingleBlob(new Blob([bytes],{type:'application/zip'}),filename.replace(/\.json$/,'.zip'),'zip');
  } else {
    await saveSingleBlob(new Blob([data],{type:'application/json'}),filename,'json');
  }
  globalThis.toastr?.success?.(
    `已导出 ${exportedPersonas.length} 个人设分享包${Object.keys(bundledWorldbooks).length ? `（含 ${Object.keys(bundledWorldbooks).length} 本世界书）` : ''}${rotationWriter?.assets.length ? `（含 ${rotationWriter.assets.length} 张轮换图片）` : ''}`
  );
  return true;
}

/**
 * 导入单人设 / 多选人设分享包（自动上传还原头像、人设描述、随身设定、状态快照，并安全补齐缺失世界书）
 */
export async function importPersonaSharePackData(parsed) {
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('无效的 JSON 文件内容');
  }

  // 兼容：若用户误选了整库配置备份文件，自动走配置合并恢复
  if (!Array.isArray(parsed.personas) && parsed.profiles && typeof parsed.profiles === 'object') {
    const current = getSettings();
    if (Array.isArray(parsed.groups)) {
      current.groups = [...new Set([...current.groups, ...parsed.groups])];
    }
    Object.assign(current.profiles, parsed.profiles);
    invalidateRenderedHtmlCache();
    saveSettings();
    refreshAllViews();
    globalThis.toastr?.success?.('检测到整库配置备份，已合并恢复分组与配置');
    return [];
  }

  if (!Array.isArray(parsed.personas) || parsed.personas.length === 0) {
    throw new Error('分享包中未找到有效的人设数据 (personas)');
  }

  await probeHostModules();
  const context = getContext();
  const pu = context.powerUserSettings || globalThis.power_user;
  const settings = getSettings();

  // 1. 若分享包附带了世界书，仅在本地尚不存在同名世界书时自动创建补齐（绝不覆盖用户本地已有世界书）
  let importedBookCount = 0;
  if (parsed.bundledWorldbooks && typeof parsed.bundledWorldbooks === 'object') {
    const existingBooks = new Set(getAvailableWorldbooks());
    for (const [bName, bData] of Object.entries(parsed.bundledWorldbooks)) {
      const cleanBook = String(bName || '').trim();
      if (!cleanBook || !bData || typeof bData !== 'object') continue;
      if (existingBooks.has(cleanBook)) continue;
      try {
        await saveWorldbookData(cleanBook, bData);
        existingBooks.add(cleanBook);
        importedBookCount++;
      } catch (err) {
        console.warn(`[${MODULE_ID}] 导入附带世界书「${cleanBook}」跳过:`, err);
      }
    }
  }

  const readRotation = createRotationPackReader(parsed.rotationImages, restoreRotationImage);
  let skippedRotationImages = 0;
  const createdIds = [];
  let failedAvatars=0;
  let nextId=Date.now();

  for (let idx = 0; idx < parsed.personas.length; idx++) {
    const item = parsed.personas[idx];
    if (!item || typeof item !== 'object') continue;

    const cleanName = String(item.name || `导入人设_${idx + 1}`).trim() || `导入人设_${idx + 1}`;
    const asciiSlug = cleanName.replace(/[^a-zA-Z0-9]/g, '').slice(0, 18) || 'persona';
    let newAvatarId;
    do {newAvatarId=String(nextId++)+'-'+asciiSlug+'.png';}
    while(Object.hasOwn(pu?.personas??{},newAvatarId) || state.diskAvatarSet?.has(newAvatarId));

    let avatarBlob = item.avatarDataUri ? dataUriToBlob(item.avatarDataUri) : null;
    let uploadedRealImage = Boolean(avatarBlob && avatarBlob.size > 68);

    if (!avatarBlob) {
      try {
        const fallbackRes = await fetch('/img/ai4.png');
        if (fallbackRes.ok) {
          avatarBlob = await fallbackRes.blob();
        }
      } catch (_e) {}
    }

    if(!avatarBlob){failedAvatars++;continue;}
    try {
      const file = new File([avatarBlob], 'avatar.png', {
        type: avatarBlob.type || 'image/png',
      });
      const formData = new FormData();
      formData.append('avatar', file);
      formData.append('overwrite_name', newAvatarId);

      const headers =
        typeof context.getRequestHeaders === 'function'
          ? { ...context.getRequestHeaders({ omitContentType: true }) }
          : {};
      delete headers['Content-Type'];
      delete headers['content-type'];

      const uploaded=await fetch('/api/avatars/upload', {
        method: 'POST',
        headers,
        cache: 'no-cache',
        body: formData,
      });
      if(!uploaded.ok)throw Error('头像上传失败');
    } catch {
      failedAvatars++;
      continue;
    }

    const desc = String(item.description ?? '');
    const lorebook = String(item.lorebook ?? '');
    const pos = Number.isFinite(Number(item.position)) ? Number(item.position) : 0;
    const depth = Number.isFinite(Number(item.depth)) ? Number(item.depth) : 2;
    const role = Number.isFinite(Number(item.role)) ? Number(item.role) : 0;
    const title = String(item.title ?? '');

    if (typeof state.hostPersonasModule?.initPersona === 'function') {
      try {
        await state.hostPersonasModule.initPersona(newAvatarId, cleanName, desc, title, {
          position: pos,
          depth,
          role,
          lorebook,
        });
      } catch (_e) {}
    }

    if (pu) {
      if (!pu.personas) pu.personas = {};
      if (!pu.persona_descriptions) pu.persona_descriptions = {};
      pu.personas[newAvatarId] = cleanName;
      pu.persona_descriptions[newAvatarId] = {
        description: desc,
        position: pos,
        depth,
        role,
        lorebook,
        title,
        connections: [],
      };
    }

    const prof = item.profile && typeof item.profile === 'object' ? item.profile : {};
    const importedGroups = getProfileGroups(prof);
    for (const gName of importedGroups) {
      if (!settings.groups.includes(gName)) {
        settings.groups.push(gName);
      }
      state.collapsedSections.delete(`group:${gName}`);
    }

    if (!uploadedRealImage && /^https?:\/\//i.test(String(item.externalAvatarUrl || ''))) {
      settings.avatarUrlCache[newAvatarId] = String(item.externalAvatarUrl);
    }

    settings.profiles[newAvatarId] = {
      favorite: Boolean(prof.favorite),
      group: importedGroups[0] || '',
      groups: [...importedGroups],
      tags: Array.isArray(prof.tags) ? prof.tags.map((t) => String(t).trim()).filter(Boolean) : [],
      boundCharacters: [],
      note: String(prof.note || ''),
      extraWorldbooks: Array.isArray(prof.extraWorldbooks)
        ? structuredClone(prof.extraWorldbooks)
        : [],
      traits: Array.isArray(prof.traits) ? structuredClone(prof.traits) : [],
      presets: Array.isArray(prof.presets) ? structuredClone(prof.presets) : [],
      activePresetId: String(prof.activePresetId || ''),
      lastUsedAt: Date.now(),
      usageStats: {
        chats: {},
        extraLiveMs: 0,
      },
    };

    const { rotation, skipped } = await readRotation(item.avatarRotation);
    if (rotation) updateAvatarRotation({ kind: 'persona', id: newAvatarId }, rotation);
    skippedRotationImages += skipped;

    if (state.diskAvatarSet instanceof Set) {
      state.diskAvatarSet.add(newAvatarId);
    }
    createdIds.push(newAvatarId);
  }

  syncCollapsedSectionsToSettings();
  saveSettings();
  await refreshDiskAvatarSet();

  const lastId = createdIds[createdIds.length - 1] || '';
  if (lastId) {
    try {
      await state.hostPersonasModule?.getUserAvatars?.(true, getActiveAvatarId() || lastId);
    } catch (_e) {}
    state.selectedAvatarId = lastId;
  }

  invalidateRenderedHtmlCache();
  refreshAllViews();
  globalThis.toastr?.success?.(
    `成功导入 ${createdIds.length} 个人设${importedBookCount ? `（自动补齐 ${importedBookCount} 本世界书）` : ''}`
  );
  if(failedAvatars)toast('warning','有 '+failedAvatars+' 个人设的头像上传失败，已跳过。');
  if (skippedRotationImages) {
    globalThis.toastr?.warning?.(`有 ${skippedRotationImages} 张轮换图片无法恢复；人设和其他可用图片已导入。`);
  }
  return createdIds;
}

function triggerImportPersonaSharePack(group = '') {
  let fileInput = document.querySelector('#st_pw_share_pack_file_input');
  if (!fileInput) {
    fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.id = 'st_pw_share_pack_file_input';
    fileInput.accept = '.json,.zip,.rar,application/json';
    fileInput.multiple = true;
    fileInput.style.display = 'none';
    fileInput.addEventListener('click', (e) => e.stopPropagation());
    fileInput.addEventListener('change', async (e) => {
      const targetGroup=fileInput.dataset.targetGroup;
      const files = Array.from(e.target.files ?? []);
      if (!files.length) return;
      try {
        const packs=[];
        for(const file of await expandArchives(files)){
          if (!/\.json$/i.test(file.name)) continue;
          const raw=JSON.parse((await file.text()).replace(/^\uFEFF/,''));
          const pack=personaPack(raw);
          if(pack) {
            if(targetGroup)for(const item of pack.personas){
              const profile=item.profile && typeof item.profile==='object' ? item.profile : {};
              setProfileGroups(profile,[...getProfileGroups(profile),targetGroup]);
              item.profile=profile;
            }
            packs.push(pack);
          }
          else if(files.length===1 && /\.json$/i.test(files[0].name) && raw?.profiles) packs.push(raw);
        }
        if(!packs.length)throw Error('没有找到人设分享包或酒馆人设备份。');
        const n=packs.reduce((sum,p)=>sum+(p.personas?.length??0),0);
        if(n && !await confirmUserAction('导入 User 人设', '将新建 '+n+' 个人设，保留分享包里的分组，不覆盖已有同名人设。'))return;
        for(const pack of packs)await importPersonaSharePackData(pack);
      } catch (err) {
        globalThis.toastr?.error?.(`导入分享包失败：${err.message}`);
      } finally {
        fileInput.value = '';
      }
    });
    document.body.appendChild(fileInput);
  }
  fileInput.dataset.targetGroup=group;
  fileInput.click();
}

async function jumpToWorldbookInHost(
  worldbookName,
  { fromWardrobeModal = false, uid = null } = {}
) {
  const targetName = String(worldbookName || '').trim();
  if (!targetName) {
    globalThis.toastr?.warning?.('当前未绑定世界书');
    return false;
  }

  await probeHostModules();

  const hasEntryUid =
    uid !== null && uid !== undefined && String(uid).trim() !== '';
  let jumped = false;
  let openedViaTauriEntryApi = false;

  // 1. TauriTavern 官方公开契约：若指定了条目 uid，优先调用 window.__TAURITAVERN__.api.worldInfo.openEntry({ world, uid })
  if (
    hasEntryUid &&
    typeof globalThis.__TAURITAVERN__?.api?.worldInfo?.openEntry === 'function'
  ) {
    try {
      const normalizedUid = Number.isFinite(Number(uid)) ? Number(uid) : String(uid).trim();
      const res = await globalThis.__TAURITAVERN__.api.worldInfo.openEntry({
        world: targetName,
        uid: normalizedUid,
      });
      if (res?.opened) {
        jumped = true;
        openedViaTauriEntryApi = true;
      }
    } catch (err) {
      console.warn(`[${MODULE_ID}] TauriTavern worldInfo.openEntry 降级:`, err);
    }
  }

  if (!jumped && typeof state.hostWorldInfoModule?.openWorldInfoEditor === 'function') {
    try {
      await state.hostWorldInfoModule.openWorldInfoEditor(targetName);
      jumped = true;
    } catch (_err) {}
  }

  if (!jumped) {
    const wiDrawerContent =
      document.querySelector('#WorldInfo') ||
      document.querySelector('#world_info');
    if (wiDrawerContent && !isElementVisible(wiDrawerContent)) {
      const wiToggle =
        document.querySelector('#WIDrawerIcon') ||
        document.querySelector('#WI_button .drawer-toggle') ||
        document.querySelector('#WI_button');
      wiToggle?.click();
    }

    try {
      const context = getContext();
      if (typeof context.reloadWorldInfoEditor === 'function') {
        context.reloadWorldInfoEditor(targetName, true);
      }
    } catch (_e) {}

    const editorSelect = document.querySelector('#world_editor_select');
    if (editorSelect) {
      let matchedValue = null;
      for (const opt of editorSelect.options) {
        const optText = (opt.textContent || '').trim();
        const optVal = (opt.value || '').trim();
        if (optText === targetName || optVal === targetName) {
          matchedValue = opt.value;
          break;
        }
      }
      if (matchedValue !== null) {
        editorSelect.value = matchedValue;
        if (globalThis.jQuery) {
          globalThis.jQuery(editorSelect).trigger('change');
        } else {
          editorSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }
        jumped = true;
      }
    }
  }

  if (!jumped) {
    globalThis.toastr?.warning?.(`未找到世界书「${targetName}」`);
    return false;
  }

  // 标准 SillyTavern / Luker 下若指定了 uid，在打开世界书抽屉后自动滚动定位到对应条目
  if (hasEntryUid && !openedViaTauriEntryApi) {
    const uidStr = String(uid).trim();
    setTimeout(() => {
      try {
        const escapedUid = CSS.escape ? CSS.escape(uidStr) : uidStr.replaceAll('"', '\\"');
        const entryEl = document.querySelector(
          `#world_popup_entries_list .world_entry[uid="${escapedUid}"], #world_popup_entries_list [uid="${escapedUid}"]`
        );
        if (entryEl instanceof HTMLElement) {
          entryEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          entryEl.style.outline = '2px solid rgba(255, 215, 110, 0.75)';
          setTimeout(() => {
            entryEl.style.outline = '';
          }, 1800);
        }
      } catch (_e) {}
    }, 220);
  }

  if (fromWardrobeModal) {
    const modal = document.querySelector('#stm_pw_wardrobe_modal');
    if (modal && !modal.classList.contains('st-pw-hidden')) {
      modal.classList.add('st-pw-hidden');
      showReturnToWardrobePill(targetName, { returnTo: 'modal' });
    } else {
      showReturnToWardrobePill(targetName, { returnTo: 'native' });
    }
  } else {
    showReturnToWardrobePill(targetName, { returnTo: 'native' });
  }

  return true;
}

function showReturnToWardrobePill(bookName, { returnTo = 'native' } = {}) {
  removeReturnToWardrobePill();
  const pill = document.createElement('div');
  pill.dataset.stnPart = 'float-tools';
  pill.id = 'st_pw_return_pill';
  pill.className = 'menu_button st-pw-return-pill';
  pill.innerHTML = `
    <span class="st-pw-return-pill-main" title="返回 User 人设栏目">
      <i class="fa-solid fa-arrow-left"></i>
      <span>返回人设管理 (${sanitizeHtml(bookName)})</span>
    </span>
    <span class="st-pw-return-pill-close" title="关闭此悬浮按钮">
      <i class="fa-solid fa-xmark"></i>
    </span>
  `;
  pill.querySelector('.st-pw-return-pill-main')?.addEventListener('click', (e) => {
    e.stopPropagation();
    removeReturnToWardrobePill();
    if (returnTo === 'modal') {
      openWardrobeModal();
    } else {
      openNativePersonaDrawer();
    }
  });
  pill.querySelector('.st-pw-return-pill-close')?.addEventListener('click', (e) => {
    e.stopPropagation();
    removeReturnToWardrobePill();
  });
  document.body.appendChild(pill);
  state.minimizedReturnPill = pill;
}

/**
 * 世界书条目管理弹窗（紧凑表格行设计）
 */
async function openWorldbookInspectorModal(worldbookName) {
  const name = String(worldbookName || '').trim();
  if (!name) {
    globalThis.toastr?.warning?.('请先选择一本世界书');
    return;
  }

  let modal = document.querySelector('#st_pw_wb_inspector_modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'st_pw_wb_inspector_modal';
    modal.dataset.stnPart = 'overlay';
    modal.className = 'st-pw-modal-backdrop';
    document.body.appendChild(modal);
  }
  inheritEmbeddedWardrobePalette(modal);
  bindModalBackdropEvents(modal);

  modal.classList.remove('st-pw-hidden');
  modal.innerHTML = `
    <div data-stn-part="dialog" data-stn-dialog="picker" class="st-pw-wb-dialog" role="dialog" aria-modal="true">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${sanitizeHtml(name)}</span>
          <span class="st-pw-header-meta">读取中…</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-close-wb-modal" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>
      <div class="st-pw-wb-body st-pw-loading-state">
        正在加载「${sanitizeHtml(name)}」…
      </div>
    </div>
  `;

  modal.querySelector('.st-pw-close-wb-modal')?.addEventListener('click', () => {
    modal.classList.add('st-pw-hidden');
  });

  try {
    const worldData = await fetchWorldbookData(name);
    renderWorldbookInspectorContent(modal, name, worldData);
  } catch (err) {
    const bodyEl = modal.querySelector('.st-pw-wb-body');
    if (bodyEl) {
      bodyEl.innerHTML = `
        <div class="st-pw-error-box">
          <p>读取失败：${sanitizeHtml(err.message)}</p>
          <button type="button" data-stn-action="tool" class="menu_button st-pw-fallback-jump-btn">
            在酒馆世界书编辑器中打开
          </button>
        </div>
      `;
      bodyEl.querySelector('.st-pw-fallback-jump-btn')?.addEventListener('click', () => {
        modal.classList.add('st-pw-hidden');
        jumpToWorldbookInHost(name, { fromWardrobeModal: true });
      });
    }
  }
}

function renderWorldbookInspectorContent(modal, worldbookName, worldData) {
  let searchFilter = '';
  let statusFilter = 'all';
  let expandedKey = null;

  function getEntriesArray() {
    const entriesObj = worldData.entries || {};
    return Object.entries(entriesObj)
      .map(([key, entry]) => ({
        _key: key,
        uid: entry.uid ?? Number(key),
        comment: String(entry.comment ?? ''),
        keyList: Array.isArray(entry.key) ? entry.key : [],
        content: String(entry.content ?? ''),
        constant: Boolean(entry.constant),
        disable: Boolean(entry.disable),
        order: Number(entry.order ?? 100),
        depth: Number(entry.depth ?? 4),
        raw: entry,
      }))
      .sort((a, b) => b.order - a.order || Number(a.uid) - Number(b.uid));
  }

  let filtered = [];
  function redraw(searchOnly = false) {
    const allEntries = getEntriesArray();
    const enabledCount = allEntries.filter((e) => !e.disable).length;
    const constantCount = allEntries.filter((e) => !e.disable && e.constant).length;
    const keywordCount = enabledCount - constantCount;
    const disabledCount = allEntries.length - enabledCount;
    const q = searchFilter.trim().toLowerCase();

    filtered = allEntries.filter((item) => {
      if (statusFilter === 'enabled' && item.disable) return false;
      if (statusFilter === 'constant' && (item.disable || !item.constant)) return false;
      if (statusFilter === 'keyword' && (item.disable || item.constant)) return false;
      if (statusFilter === 'disabled' && !item.disable) return false;

      if (!q) return true;
      return (
        item.comment.toLowerCase().includes(q) ||
        item.keyList.join(', ').toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q)
      );
    });

    const rows = `${
            filtered.length === 0
              ? `<div class="st-pw-empty-state">无匹配条目</div>`
              : filtered
                  .map((item) => {
                    const isExpanded = expandedKey === String(item._key);
                    const modeClass = item.constant ? 'is-constant' : 'is-keyword';
                    const modeLabel = item.constant ? '常驻' : '关键词';
                    const keysText = item.constant
                      ? ''
                      : item.keyList.length
                        ? item.keyList.join(', ')
                        : '未设关键词';

                    return `
                      <div data-stn-part="subsection" class="st-pw-wb-row ${item.disable ? 'is-disabled' : ''} ${isExpanded ? 'is-expanded' : ''}" data-entry-key="${escapeAttr(item._key)}">
                        <div class="st-pw-wb-row-bar">
                          <input data-stn-part="check" type="checkbox" class="st-pw-wb-toggle-enable" data-entry-key="${escapeAttr(item._key)}" ${!item.disable ? 'checked' : ''} title="启用/停用" />
                          <button type="button" data-stn-action="choice" aria-pressed="${!!item.constant}" class="st-pw-mode-tag ${modeClass} st-pw-wb-toggle-constant" data-entry-key="${escapeAttr(item._key)}" title="点击切换常驻 / 关键词触发">
                            <span class="st-pw-dot"></span>${modeLabel}
                          </button>
                          <div class="st-pw-wb-row-title st-pw-wb-expand-trigger" data-entry-key="${escapeAttr(item._key)}">
                            <span class="st-pw-entry-name">${sanitizeHtml(item.comment || `(未命名 #${item.uid})`)}</span>
                            ${
                              keysText
                                ? `<span class="st-pw-entry-keys">${sanitizeHtml(keysText)}</span>`
                                : ''
                            }
                          </div>
                          <span class="st-pw-entry-order" title="插入顺序 (Order)">#${item.order}</span>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-jump-entry-btn" data-entry-uid="${escapeAttr(item.uid ?? item._key)}" title="在酒馆世界书编辑器中定位此条目">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                          </button>
                          <button type="button" class="st-pw-icon-btn st-pw-wb-expand-trigger" data-entry-key="${escapeAttr(item._key)}" title="展开/收起编辑">
                            <i class="fa-solid fa-chevron-${isExpanded ? 'up' : 'down'}"></i>
                          </button>
                        </div>
                        ${
                          isExpanded
                            ? `
                              <div class="st-pw-wb-row-detail">
                                <div class="st-pw-wb-detail-grid">
                                  <div>
                                    <label>标题</label>
                                    <input type="text" class="text_pole st-pw-edit-comment" value="${escapeAttr(item.comment)}" />
                                  </div>
                                  <div>
                                    <label>触发关键词（逗号分隔）</label>
                                    <input type="text" class="text_pole st-pw-edit-keys" value="${escapeAttr(item.keyList.join(', '))}" placeholder="${item.constant ? '当前为常驻模式，无需关键词' : '输入触发词…'}" />
                                  </div>
                                  <div>
                                    <label>权重顺序 (Order)</label>
                                    <input type="number" class="text_pole st-pw-edit-order" value="${escapeAttr(item.order)}" />
                                  </div>
                                </div>
                                <div class="st-pw-form-row">
                                  <label>内容 (${item.content.length} 字)</label>
                                  <textarea class="text_pole st-pw-edit-content" rows="6">${sanitizeHtml(item.content)}</textarea>
                                </div>
                                <div class="st-pw-editor-footer">
                                  <button data-stn-intent="delete" type="button" class="menu_button st-pw-delete-entry-btn" data-entry-key="${escapeAttr(item._key)}">
                                    删除条目
                                  </button>
                                  <button data-stn-intent="save" type="button" class="menu_button st-pw-primary-btn st-pw-save-entry-btn" data-entry-key="${escapeAttr(item._key)}">
                                    保存修改
                                  </button>
                                </div>
                              </div>
                            `
                            : ''
                        }
                      </div>
                    `;
                  })
                  .join('')
          }`;
    if (searchOnly) {
      const list = modal.querySelector('.st-pw-wb-list');
      list.innerHTML = rows;
      list.scrollTop = 0;
      bindEntryActions();
      return;
    }
    modal.innerHTML = `
      <div data-stn-part="dialog" data-stn-dialog="picker" class="st-pw-wb-dialog" role="dialog" aria-modal="true">
        <div class="st-pw-modal-header">
          <div class="st-pw-header-left">
            <span class="st-pw-modal-title">${sanitizeHtml(worldbookName)}</span>
            <span class="st-pw-header-meta">${enabledCount} / ${allEntries.length} 启用</span>
          </div>
          <div class="st-pw-modal-header-actions">
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-wb-jump-host-btn" title="在酒馆原生世界书面板中打开">
              <i class="fa-solid fa-arrow-up-right-from-square"></i> 原生编辑器
            </button>
            <button data-stn-intent="create" type="button" class="menu_button st-pw-mini-btn st-pw-wb-add-entry-btn">
              <i class="fa-solid fa-plus"></i> 新建条目
            </button>
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-close-wb-modal" title="关闭">
              <i class="fa-solid fa-xmark"></i> 关闭
            </button>
          </div>
        </div>

        <div class="st-pw-wb-toolbar">
          <input data-stn-part="search" type="search" autocomplete="off" class="text_pole st-pw-wb-search-input st-pw-themed-search" placeholder="搜索标题、关键词或内容…" value="${escapeAttr(searchFilter)}" />
          <div data-stn-part="segments" class="st-pw-wb-filter-tabs">
            <button type="button" class="st-pw-filter-pill ${statusFilter === 'all' ? 'active' : ''}" data-filter="all">全部 (${allEntries.length})</button>
            <button type="button" class="st-pw-filter-pill ${statusFilter === 'constant' ? 'active' : ''}" data-filter="constant">常驻 (${constantCount})</button>
            <button type="button" class="st-pw-filter-pill ${statusFilter === 'keyword' ? 'active' : ''}" data-filter="keyword">关键词 (${keywordCount})</button>
            <button type="button" class="st-pw-filter-pill ${statusFilter === 'disabled' ? 'active' : ''}" data-filter="disabled">停用 (${disabledCount})</button>
          </div>
          <div class="st-pw-wb-bulk-btns">
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-wb-enable-all">全开</button>
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-wb-disable-all">全关</button>
          </div>
        </div>

        <div class="st-pw-wb-list">
          ${rows}
        </div>
      </div>
    `;

    modal.querySelector('.st-pw-close-wb-modal')?.addEventListener('click', () => {
      modal.classList.add('st-pw-hidden');
    });

    modal.querySelector('.st-pw-wb-jump-host-btn')?.addEventListener('click', () => {
      modal.classList.add('st-pw-hidden');
      jumpToWorldbookInHost(worldbookName, { fromWardrobeModal: true });
    });

    const searchInput = modal.querySelector('.st-pw-wb-search-input');
    let wbSearchComposing = false;
    const applyWbSearchRedraw = (el) => {
      if (searchFilter === el.value) return;
      searchFilter = el.value;
      redraw(true);
    };
    searchInput?.addEventListener('compositionstart', () => { wbSearchComposing = true; });
    searchInput?.addEventListener('compositionend', (e) => {
      wbSearchComposing = false;
      applyWbSearchRedraw(e.target);
    });
    searchInput?.addEventListener('input', (e) => {
      if (wbSearchComposing || e.isComposing) return;
      applyWbSearchRedraw(e.target);
    });

    modal.querySelectorAll('.st-pw-filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        statusFilter = btn.getAttribute('data-filter') || 'all';
        redraw();
      });
    });

    modal.querySelector('.st-pw-wb-add-entry-btn')?.addEventListener('click', async () => {
      const existingKeys = Object.keys(worldData.entries || {}).map(Number).filter(Number.isFinite);
      const nextUid = existingKeys.length ? Math.max(...existingKeys) + 1 : 0;
      const keyStr = String(nextUid);
      worldData.entries[keyStr] = {
        uid: nextUid,
        key: [],
        keysecondary: [],
        comment: `新条目 #${nextUid + 1}`,
        content: '',
        constant: true,
        vectorized: false,
        selective: true,
        selectiveLogic: 0,
        addMemo: true,
        order: 100,
        position: 0,
        disable: false,
        excludeRecursion: false,
        preventRecursion: false,
        delayUntilRecursion: false,
        probability: 100,
        useProbability: true,
        depth: 4,
        group: '',
        groupOverride: false,
        groupWeight: 100,
        scanDepth: null,
        caseSensitive: null,
        matchWholeWords: null,
        useGroupScoring: null,
        automationId: '',
        role: null,
        sticky: 0,
        cooldown: 0,
        delay: 0,
      };
      expandedKey = keyStr;
      statusFilter = 'all';
      await saveWorldbookData(worldbookName, worldData);
      redraw();
    });

    modal.querySelector('.st-pw-wb-enable-all')?.addEventListener('click', async () => {
      for (const item of filtered) {
        if (worldData.entries?.[item._key]) {
          worldData.entries[item._key].disable = false;
        }
      }
      await saveWorldbookData(worldbookName, worldData);
      redraw();
    });

    modal.querySelector('.st-pw-wb-disable-all')?.addEventListener('click', async () => {
      for (const item of filtered) {
        if (worldData.entries?.[item._key]) {
          worldData.entries[item._key].disable = true;
        }
      }
      await saveWorldbookData(worldbookName, worldData);
      redraw();
    });

    bindEntryActions();
  }

  function bindEntryActions() {
    modal.querySelectorAll('.st-pw-wb-toggle-enable').forEach((checkbox) => {
      checkbox.addEventListener('change', async (e) => {
        const key = e.target.getAttribute('data-entry-key');
        if (key && worldData.entries?.[key]) {
          worldData.entries[key].disable = !e.target.checked;
          await saveWorldbookData(worldbookName, worldData);
          redraw();
        }
      });
    });

    modal.querySelectorAll('.st-pw-wb-toggle-constant').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const key = btn.getAttribute('data-entry-key');
        if (key && worldData.entries?.[key]) {
          worldData.entries[key].constant = !worldData.entries[key].constant;
          await saveWorldbookData(worldbookName, worldData);
          redraw();
        }
      });
    });

    modal.querySelectorAll('.st-pw-wb-jump-entry-btn').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const entryUid = btn.getAttribute('data-entry-uid');
        modal.classList.add('st-pw-hidden');
        await jumpToWorldbookInHost(worldbookName, {
          fromWardrobeModal: true,
          uid: entryUid,
        });
      });
    });

    modal.querySelectorAll('.st-pw-wb-expand-trigger').forEach((el) => {
      el.addEventListener('click', () => {
        const key = el.getAttribute('data-entry-key');
        expandedKey = expandedKey === key ? null : key;
        redraw();
      });
    });

    modal.querySelectorAll('.st-pw-save-entry-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const key = btn.getAttribute('data-entry-key');
        const row = btn.closest('.st-pw-wb-row');
        if (!key || !row || !worldData.entries?.[key]) return;
        const commentVal = row.querySelector('.st-pw-edit-comment')?.value ?? '';
        const keysRaw = row.querySelector('.st-pw-edit-keys')?.value ?? '';
        const orderVal = Number(row.querySelector('.st-pw-edit-order')?.value ?? 100);
        const contentVal = row.querySelector('.st-pw-edit-content')?.value ?? '';

        worldData.entries[key].comment = commentVal.trim();
        worldData.entries[key].key = keysRaw
          .split(/[,，]/)
          .map((s) => s.trim())
          .filter(Boolean);
        if (Number.isFinite(orderVal)) {
          worldData.entries[key].order = orderVal;
        }
        worldData.entries[key].content = contentVal;

        await saveWorldbookData(worldbookName, worldData);
        globalThis.toastr?.success?.('已保存');
        expandedKey = null;
        redraw();
      });
    });

    modal.querySelectorAll('.st-pw-delete-entry-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const key = btn.getAttribute('data-entry-key');
        if (!key || !worldData.entries?.[key]) return;
        const title = worldData.entries[key].comment || `#${key}`;
        if (!(await confirmUserAction('删除世界书条目', `确定删除条目「${title}」吗？`))) return;
        delete worldData.entries[key];
        expandedKey = null;
        await saveWorldbookData(worldbookName, worldData);
        redraw();
      });
    });
  }

  redraw();
}

function openWardrobeModal(initialAvatarId = null) {
  removeReturnToWardrobePill();
  const extMenu = document.querySelector('#extensionsMenu');
  const extBtn = document.querySelector('#extensionsMenuButton');
  if (extMenu && window.getComputedStyle(extMenu).display !== 'none') {
    if (extBtn) {
      extBtn.click();
    } else {
      extMenu.style.display = 'none';
    }
  }
  if (!state.diskAvatarFetched || !state.diskAvatarSet || state.diskAvatarSet.size === 0) {
    refreshDiskAvatarSet().then(() => {
      invalidateRenderedHtmlCache();
      renderWardrobeModalContent({ force: true });
    });
  }
  const personas = getHostPersonas();
  const activeId = getActiveAvatarId();
  if (initialAvatarId) {
    state.selectedAvatarId = initialAvatarId;
  } else if (!state.selectedAvatarId || !personas.some((p) => p.avatarId === state.selectedAvatarId)) {
    state.selectedAvatarId = activeId || personas[0]?.avatarId || null;
  }

  let modal = document.querySelector('#stm_pw_wardrobe_modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'stm_pw_wardrobe_modal';
    modal.dataset.stnPart = 'overlay';
    modal.className = 'st-pw-modal-backdrop';
    document.body.appendChild(modal);
  }
  bindModalBackdropEvents(modal);
  bindAvatarErrorFallback(modal);

  modal.classList.remove('st-pw-hidden');
  renderWardrobeModalContent({ force: true, snapshot: personas });
}

function renderWardrobeBulkHeader() {
  return `<div class="st-pw-bulk-header">
    <span class="st-pw-multi-count" aria-live="polite">已选 <strong class="st-pw-multi-count-num">${state.multiSelectedIds.size}</strong> 项</span>
    <div class="st-pw-bulk-header-actions">
      <button type="button" class="st-pw-multi-select-visible" title="全选当前列表中的可见人设">全选</button>
      <button type="button" class="st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
      <button type="button" class="st-pw-multi-clear" ${state.multiSelectedIds.size ? '' : 'disabled'}>清空</button>
      <button type="button" data-stn-action="tool" class="st-pw-multi-exit">完成</button>
    </div>
  </div><div class="st-pw-bulk-search">
    <input data-stn-part="search" type="text" id="st_pw_search_input" class="text_pole st-pw-sidebar-search st-pw-themed-search" aria-label="搜索要勾选的人设"
      placeholder="搜索要勾选的人设…" value="${escapeAttr(state.searchQuery)}" autocomplete="off" />
  </div>`;
}

function renderWardrobeBulkFooter(settings, hostChars, currentCharName, availableBooks) {
  const disabled = state.multiSelectedIds.size ? '' : 'disabled';
  const action = (icon, label, className, attrs = '') =>
    `<button type="button" class="${className}" ${attrs}><i class="fa-solid fa-${icon}" aria-hidden="true"></i><span>${label}</span></button>`;
  const option = (value, label) => `<option value="${escapeAttr(value)}">${sanitizeHtml(label)}</option>`;
  const pickerButton = (kind, icon, label) => action(icon, label, 'st-pw-open-bulk-choice',
    `data-pw-bulk-choice="${kind}" data-pw-needs-selection ${disabled}`);
  const group = state.activeFilter.startsWith('group:') ? state.activeFilter.slice('group:'.length) : '';
  const groupOptions = (settings.groups || []).map(g => option('add:' + g, '加入分组：' + g)).join('')
    + option('__new__', '新建分组并加入')
    + (group ? option('remove:' + group, '从当前分组移出') : '')
    + option('__ungroup__', '清空所选的全部分组');
  const charOptions = hostChars.map(c => option(c.name, c.name === currentCharName ? '当前角色：' + c.name : c.name)).join('')
    + option('__custom_char__', '手动输入角色名')
    + option('__clear_all_chars__', '清空所选的角色绑定');
  const bookOptions = availableBooks.map(b => option(b, '设为主书：' + b)).join('')
    + option('__clear_book__', '解绑主世界书');
  return `<footer data-stn-part="action-dock" class="st-pw-bulk-footer" aria-label="批量操作">
    ${pickerButton('group', 'folder', '分组')}
    ${pickerButton('character', 'link', '绑卡')}
    ${action('file-export', '导出', 'st-pw-multi-export', `data-stn-intent="export" ${disabled}`)}
    ${action('trash-can', '删除', 'st-pw-multi-delete st-pw-danger', `data-stn-intent="delete" ${disabled}`)}
    <details class="st-pw-action-menu st-pw-quiet-menu st-pw-bulk-menu">
      <summary aria-label="更多"><i class="fa-solid fa-ellipsis" aria-hidden="true"></i><span>更多</span></summary>
      <div data-stn-part="menu" class="st-pw-action-menu-items"><span class="st-pw-menu-section">更多批量操作</span>
        ${pickerButton('book', 'book-open', '批量设世界书')}
        ${action('star', '批量收藏', 'st-pw-multi-fav-on', disabled)}
        ${action('star-half-stroke', '批量取消收藏', 'st-pw-multi-fav-off', disabled)}
      </div>
    </details>
    <template data-pw-bulk-options="group">${groupOptions}</template>
    <template data-pw-bulk-options="character">${charOptions}</template>
    <template data-pw-bulk-options="book">${bookOptions}</template>
  </footer>`;
}

function renderMultiSelectToolbarHtml(settings, hostChars, currentCharName, availableBooks) {
  if (!state.multiSelectMode) return '';
  const selectedCount = state.multiSelectedIds.size;
  const disAttr = selectedCount === 0 ? 'disabled' : '';

  return `
    <div class="st-pw-multi-bar">
      <div class="st-pw-multi-bar-top">
        <span class="st-pw-multi-count">已选 <strong class="st-pw-multi-count-num">${selectedCount}</strong> 项</span>
        <div class="st-pw-multi-quick-btns">
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-select-visible" title="全选当前列表中的所有可见人设（配合搜索框使用更高效）">全选当前</button>
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-invert-visible" title="反选当前列表中的可见人设">反选</button>
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-clear" ${disAttr}>清空</button>
          <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-multi-exit">退出</button>
        </div>
      </div>

      <div class="st-pw-multi-bar-actions">
        <select data-stn-part="field" class="text_pole st-pw-multi-select-ctrl st-pw-multi-group-select" ${disAttr} title="将已勾选的 User 一次性批量加入或移出分组（支持同时属于多个分组）">
          <option value="">批量分组操作…</option>
          ${(settings.groups || [])
            .map((g) => `<option value="add:${escapeAttr(g)}">加入分组：${sanitizeHtml(g)}</option>`)
            .join('')}
          <option value="__new__">+ 新建分组并加入…</option>
          ${
            state.activeFilter.startsWith('group:')
              ? `<option value="remove:${escapeAttr(state.activeFilter.slice('group:'.length))}">— 从当前分组「${sanitizeHtml(state.activeFilter.slice('group:'.length))}」移出 —</option>`
              : ''
          }
          <option value="__ungroup__">— 清空所选的全部自定义分组 —</option>
        </select>

        <select data-stn-part="field" class="text_pole st-pw-multi-select-ctrl st-pw-multi-char-select" ${disAttr} title="将已勾选的 User 一次性绑定到角色卡或清空绑定">
          <option value="">批量角色绑定…</option>
          ${
            currentCharName
              ? `<option value="${escapeAttr(currentCharName)}">★ 绑到当前：${sanitizeHtml(currentCharName)}</option>`
              : ''
          }
          ${hostChars
            .filter((c) => c.name !== currentCharName)
            .map((c) => `<option value="${escapeAttr(c.name)}">绑到角色：${sanitizeHtml(c.name)}</option>`)
            .join('')}
          <option value="__custom_char__">+ 手动输入角色名绑定…</option>
          <option value="__clear_all_chars__">— 清空所选的全部角色绑定 —</option>
        </select>

        <select data-stn-part="field" class="text_pole st-pw-multi-select-ctrl st-pw-multi-book-select" ${disAttr} title="为已勾选的 User 批量设置或解绑主世界书">
          <option value="">批量设世界书…</option>
          ${availableBooks
            .map((b) => `<option value="${escapeAttr(b)}">设为主书：${sanitizeHtml(b)}</option>`)
            .join('')}
          <option value="__clear_book__">— 解绑主世界书 —</option>
        </select>

        <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-on" ${disAttr} title="批量设为收藏">
          <i class="fa-solid fa-star"></i> 收藏
        </button>
        <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-multi-fav-off" ${disAttr} title="批量取消收藏">
          <i class="fa-solid fa-star"></i> 取消收藏
        </button>
        <button data-stn-intent="export" type="button" class="menu_button st-pw-mini-btn st-pw-multi-export" ${disAttr} title="将已勾选的多个 User（含头像、描述、随身设定、状态快照）一键打包导出为分享包">
          <i class="fa-solid fa-file-export"></i> 导出分享包
        </button>
        <button data-stn-intent="delete" type="button" class="menu_button st-pw-mini-btn st-pw-multi-delete" ${disAttr} title="批量删除已勾选人设（自动保护当前使用中人设与系统默认人设）">
          <i class="fa-solid fa-trash-can"></i> 删除
        </button>
      </div>
    </div>
  `;
}

function renderPersonaRowHtml(p, selectedAvatarId, { currentGroupName = '', rowTools = false } = {}) {
  const isMulti = Boolean(state.multiSelectMode);
  const isMultiChecked = isMulti && state.multiSelectedIds.has(p.avatarId);
  const isSelected = !isMulti && selectedAvatarId === p.avatarId;
  const extraCount = p.meta.extraWorldbooks.filter((b) => b.enabled).length;
  const traitCount = p.meta.traits.filter((t) => t.enabled).length;
  const presetCount = Array.isArray(p.meta.presets) ? p.meta.presets.length : 0;
  const usage = getPersonaUsageSummary(p.avatarId);
  const hasUsage = usage.charCount > 0 || usage.chatCount > 0 || usage.durationMs > 0;
  const fallbackAvatarUrl = resolvePersonaDirectAvatarUrl(p.avatarId);
  const isPendingPlaceholder =
    state.whitePlaceholderIds.has(p.avatarId) &&
    !state.resolvedExternalAvatars.has(p.avatarId) &&
    !getSettings().avatarUrlCache?.[p.avatarId];
  return `
    <div class="st-pw-persona-item ${isMulti ? 'is-multi-mode' : ''} ${isMultiChecked ? 'is-multi-checked' : ''} ${isSelected ? 'is-selected' : ''} ${p.isActive ? 'is-active-user' : ''}" data-avatar-id="${escapeAttr(p.avatarId)}">
      ${
        isMulti
          ? `<input data-stn-part="check" type="checkbox" class="st-pw-multi-check" data-avatar-id="${escapeAttr(p.avatarId)}" ${isMultiChecked ? 'checked' : ''} aria-label="勾选 ${escapeAttr(p.name)}" />`
          : ''
      }
      <img class="st-pw-item-avatar b-loaded loaded ${isPendingPlaceholder ? 'st-pw-placeholder-pending' : ''}" src="${escapeAttr(p.avatarUrl)}" data-real-src="${escapeAttr(p.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${escapeAttr(p.avatarId)}" data-fallback-src="${escapeAttr(fallbackAvatarUrl)}" decoding="async" alt="" />
      <div class="st-pw-item-main">
        <div class="st-pw-item-title-line">
          <span class="st-pw-item-name" title="${escapeAttr(p.name)}">${sanitizeHtml(p.name)}</span>
          ${p.isActive && rowTools ? '<span class="st-pw-row-current" style="display:var(--st-pw-row-tools,none)">使用中</span>' : ''}
          ${p.title ? `<span data-stn-part="badge" class="st-pw-tiny-tag" title="人设称号/副标题：${escapeAttr(p.title)}">${sanitizeHtml(p.title)}</span>` : ''}
          ${renderPersonaGroupTagsHtml(p.meta, { excludeGroup: currentGroupName, maxVisible: 1 })}
          ${p.isLukerCharacterOnly ? `<span data-stn-part="badge" class="st-pw-tiny-tag" title="Luker 角色卡专属人设 (Character Only)">卡内专属</span>` : ''}
        </div>
        <div class="st-pw-item-sub-line">
          ${
            p.lorebook
              ? `<span class="st-pw-item-book">${sanitizeHtml(p.lorebook)}</span>`
              : `<span class="st-pw-muted">未绑书</span>`
          }
          ${extraCount ? `<span>+${extraCount}书</span>` : ''}
          ${traitCount ? `<span>· ${traitCount}设定</span>` : ''}
          ${presetCount ? `<span>· ${presetCount}快照</span>` : ''}
          ${
            (p.meta.boundCharacters?.length || 0) === 1
              ? `<span title="绑定角色：${escapeAttr(p.meta.boundCharacters[0])}">· 绑:${sanitizeHtml(p.meta.boundCharacters[0])}</span>`
              : (p.meta.boundCharacters?.length || 0) >= 2
                ? `<span title="${escapeAttr(p.meta.boundCharacters.join(' / '))}">· 绑${p.meta.boundCharacters.length}卡</span>`
                : ''
          }
          ${
            hasUsage
              ? `<span class="st-pw-usage-badge" title="已聊 ${usage.charCount} 个角色卡 · ${usage.chatCount} 个聊天档 · 累计 ${formatDurationHuman(usage.durationMs)}">· ${usage.charCount}角/${usage.chatCount}档/${formatDurationShort(usage.durationMs)}</span>`
              : ''
          }
        </div>
      </div>
      ${!rowTools ? '' : `<div class="st-pw-row-tools" style="display:var(--st-pw-row-tools,none)">
        <button type="button" class="st-pw-row-edit" aria-label="编辑人设：${escapeAttr(p.name)}"><i class="fa-solid fa-pen" aria-hidden="true"></i></button>
        ${renderWardrobeMenu('人设操作：' + p.name, `
          <button type="button" class="st-pw-row-favorite"><i class="fa-solid fa-star" aria-hidden="true"></i><span>${p.meta.favorite ? '取消收藏' : '收藏人设'}</span></button>
          <button data-stn-intent="copy" type="button" class="st-pw-copy-persona-file" data-avatar-id="${escapeAttr(p.avatarId)}"><i class="fa-solid fa-clipboard" aria-hidden="true"></i><span>复制文件名</span></button>
          <button type="button" class="st-pw-row-edit"><i class="fa-solid fa-pen" aria-hidden="true"></i><span>编辑人设</span></button>`)}
      </div>`}
      <div class="st-pw-item-actions">
        <button type="button" class="st-pw-fav-btn ${p.meta.favorite ? 'is-fav' : ''}" data-avatar-id="${escapeAttr(p.avatarId)}" title="收藏">
          <i class="fa-${p.meta.favorite ? 'solid' : 'regular'} fa-star"></i>
        </button>
        ${
          p.isActive
            ? `<span data-stn-part="badge" class="st-pw-active-label">当前</span>`
            : isMulti
              ? ''
              : `<button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-use-persona-btn" data-avatar-id="${escapeAttr(p.avatarId)}"><span style="display:var(--pw-use-original,inline)">使用</span><span style="display:var(--pw-use-switch,none)">切换</span></button>`
        }
      </div>
    </div>
  `;
}

function renderFilterPillsBarHtml(personas, characterGroups, customGroups, ungroupedMembers, compact = false) {
  const dedicatedCount = personas.filter((p) => p.isLukerCharacterOnly).length;
  const globalCount = personas.length - dedicatedCount;
  const favCount = personas.filter((p) => p.meta.favorite).length;
  const chattedCount = personas.filter((p) => {
    const u = getPersonaUsageSummary(p.avatarId);
    return u.chatCount > 0 || u.durationMs > 0;
  }).length;

  if (compact) {
    const tile = (id, label, count) => `<button type="button" class="st-pw-filter-pill ${state.activeFilter === id ? 'active' : ''}"
      data-filter="${id}" aria-pressed="${state.activeFilter === id}"><span>${label}</span><small>${count}</small></button>`;
    return `<div data-stn-part="segments" class="st-pw-group-tabs st-pw-four-filters">
      ${tile('all', '全部', personas.length)}
      ${tile('global', '全局', globalCount)}
      ${tile('dedicated', '卡内专属', dedicatedCount)}
      ${tile('chatted', '已聊过', chattedCount)}
    </div>`;
  }
  const dedupParts = [];
  if (state.lastExcludedOrphanCount > 0) {
    dedupParts.push(`已过滤 ${state.lastExcludedOrphanCount} 条无头像残留`);
  }
  if (state.lastMergedDuplicateCount > 0) {
    dedupParts.push(`已合并 ${state.lastMergedDuplicateCount} 条跨卡同名重复`);
  }

  const currentCharGroup = characterGroups.find((cg) => cg.isCurrentChar) || null;
  const otherCharGroups = characterGroups.filter((cg) => !cg.isCurrentChar);
  const useCharDropdown = otherCharGroups.length >= 2;
  const isOtherCharFilterSelected =
    state.activeFilter.startsWith('char:') &&
    (!currentCharGroup || state.activeFilter !== currentCharGroup.id);

  return `
    <div data-stn-part="segments" class="st-pw-group-tabs">
      <button type="button" class="st-pw-filter-pill ${state.activeFilter === 'all' ? 'active' : ''}" data-filter="all" title="所有去重后的真实人设总数">
        全部 (${personas.length})
      </button>
      ${
        dedicatedCount > 0
          ? `
            <button type="button" class="st-pw-filter-pill ${state.activeFilter === 'global' ? 'active' : ''}" data-filter="global" title="全局人设列表中的人设数量（与 Luker 原生全局列表一致）">
              全局 (${globalCount})
            </button>
            <button type="button" class="st-pw-filter-pill ${state.activeFilter === 'dedicated' ? 'active' : ''}" data-filter="dedicated" title="Luker 中设为 Character Only 仅保存在角色卡内部的人设">
              卡内专属 (${dedicatedCount})
            </button>
          `
          : ''
      }
      ${
        chattedCount > 0
          ? `
            <button type="button" class="st-pw-filter-pill ${state.activeFilter === 'chatted' ? 'active' : ''}" data-filter="chatted" title="有过聊天档记录的 User">
              已聊过 (${chattedCount})
            </button>
          `
          : ''
      }
      <button type="button" class="st-pw-filter-pill ${state.activeFilter === 'fav' ? 'active' : ''}" data-filter="fav">
        收藏 (${favCount})
      </button>
      ${
        currentCharGroup
          ? `
            <button type="button" class="st-pw-filter-pill ${state.activeFilter === currentCharGroup.id ? 'active' : ''}" data-filter="${escapeAttr(currentCharGroup.id)}" title="当前打开角色绑定的 User">
              <i class="fa-solid fa-user-tag"></i> ${sanitizeHtml(currentCharGroup.name)} (${currentCharGroup.members.length})
            </button>
          `
          : ''
      }
      ${
        !useCharDropdown
          ? otherCharGroups
              .map(
                (cg) => `
                  <button type="button" class="st-pw-filter-pill ${state.activeFilter === cg.id ? 'active' : ''}" data-filter="${escapeAttr(cg.id)}" title="角色绑定的 User 自动分组">
                    <i class="fa-solid fa-user-tag"></i> ${sanitizeHtml(cg.name)} (${cg.members.length})
                  </button>
                `
              )
              .join('')
          : `
            <select data-stn-part="filter" class="text_pole st-pw-char-filter-select ${isOtherCharFilterSelected ? 'is-active-select' : ''}" title="按绑定角色筛选 User（避免大量连线角色撑满屏幕）">
              <option value="all">按角色筛选 (${characterGroups.length})…</option>
              ${characterGroups
                .map(
                  (cg) =>
                    `<option value="${escapeAttr(cg.id)}" ${state.activeFilter === cg.id ? 'selected' : ''}>${cg.isCurrentChar ? '★ ' : ''}${sanitizeHtml(cg.name)} (${cg.members.length})</option>`
                )
                .join('')}
            </select>
          `
      }
      ${(() => {
        const groupNodes = buildCustomGroupHierarchy(customGroups);
        const isGroupFilterActive =
          state.activeFilter.startsWith('group:') || state.activeFilter.startsWith('gparent:');
        if (groupNodes.length <= 3 && customGroups.length <= 4) {
          return groupNodes
            .map((node) =>
              node.kind === 'parent'
                ? `
                  <button type="button" class="st-pw-filter-pill ${state.activeFilter === node.sectionId ? 'active' : ''}" data-filter="${escapeAttr(node.sectionId)}" title="筛选大类「${escapeAttr(node.parentName)}」及其全部子分组">
                    <i class="fa-solid fa-folder-open"></i> ${sanitizeHtml(node.parentName)} (${node.uniqueCount})
                  </button>
                `
                : `
                  <button type="button" class="st-pw-filter-pill ${state.activeFilter === node.group.id ? 'active' : ''}" data-filter="${escapeAttr(node.group.id)}">
                    ${sanitizeHtml(node.group.name)} (${node.group.members.length})
                  </button>
                `
            )
            .join('');
        }
        return `
          <select data-stn-part="filter" class="text_pole st-pw-char-filter-select st-pw-group-filter-select ${isGroupFilterActive ? 'is-active-select' : ''}" title="按自定义大类或子分组筛选 User">
            <option value="all">按分组筛选 (${customGroups.length})…</option>
            ${groupNodes
              .map((node) => {
                if (node.kind === 'leaf') {
                  return `<option value="${escapeAttr(node.group.id)}" ${state.activeFilter === node.group.id ? 'selected' : ''}>📁 ${sanitizeHtml(node.group.name)} (${node.group.members.length})</option>`;
                }
                const parentOpt = `<option value="${escapeAttr(node.sectionId)}" ${state.activeFilter === node.sectionId ? 'selected' : ''}>📁 ${sanitizeHtml(node.parentName)} · 全部 (${node.uniqueCount})</option>`;
                const childOpts = node.children
                  .map(
                    (ch) =>
                      `<option value="${escapeAttr(ch.group.id)}" ${state.activeFilter === ch.group.id ? 'selected' : ''}>　├ 📂 ${sanitizeHtml(ch.childName)} (${ch.group.members.length})</option>`
                  )
                  .join('');
                return parentOpt + childOpts;
              })
              .join('')}
          </select>
        `;
      })()}
      ${
        (characterGroups.length > 0 || customGroups.length > 0) && ungroupedMembers.length > 0
          ? `<button type="button" class="st-pw-filter-pill ${state.activeFilter === 'ungrouped' ? 'active' : ''}" data-filter="ungrouped">未分组 (${ungroupedMembers.length})</button>`
          : ''
      }
    </div>
    ${
      dedupParts.length > 0
        ? `<div class="st-pw-dedup-notice">${sanitizeHtml(dedupParts.join(' · '))}</div>`
        : ''
    }
  `;
}



function renderWardrobeFilterPicker(kind, label, value, choices) {
  const chosen = choices.find(option => option.id === value) || choices[0];
  return `<div class="st-pw-choice-field">
    <span class="st-pw-choice-label">${sanitizeHtml(label)}</span>
    <button type="button" data-stn-part="filter" class="st-pw-picker-trigger st-pw-open-filter-picker"
      data-pw-filter-picker="${kind}" data-pw-filter-selected="${escapeAttr(chosen.id)}"
      aria-label="${escapeAttr(label + '：' + chosen.label)}" aria-haspopup="dialog">
      <span>${sanitizeHtml(chosen.label)}</span><i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
    </button>
    <template>${choices.map(option => `<option value="${escapeAttr(option.id)}">${sanitizeHtml(option.label)}</option>`).join('')}</template>
  </div>`;
}

function renderWardrobeFilterMenu(personas, characterGroups, customGroups, ungroupedMembers) {
  const active = state.activeFilter;
  const activeExtra = !['all', 'global', 'dedicated', 'chatted'].includes(active);
  const nodes = buildCustomGroupHierarchy(customGroups);
  const chip = (id, label, count) => `<button type="button" class="st-pw-filter-pill ${active === id ? 'active' : ''}"
    data-filter="${id}" aria-pressed="${active === id}">${label} (${count})</button>`;
  const chars = [{ id: 'all', label: `全部角色 (${characterGroups.length})` },
    ...characterGroups.map(g => ({ id: g.id, label: (g.isCurrentChar ? '★ ' : '') + g.name + ' (' + g.members.length + ')' }))];
  const groups = [{ id: 'all', label: `全部分组 (${customGroups.length})` },
    ...nodes.flatMap(node => node.kind === 'leaf'
      ? [{ id: node.group.id, label: node.group.name + ' (' + node.uniqueCount + ')' }]
      : [{ id: node.sectionId, label: node.parentName + ' · 全部 (' + node.uniqueCount + ')' },
         ...node.children.map(child => ({ id: child.group.id, label: '　├ ' + child.childName + ' (' + child.group.members.length + ')' }))])];
  return `<details class="st-pw-action-menu st-pw-quiet-menu st-pw-filter-menu ${activeExtra ? 'is-filtering' : ''}">
    <summary data-stn-part="filter" class="st-pw-quiet-icon st-pw-filter-trigger" aria-label="筛选"><i class="fa-solid fa-filter" aria-hidden="true"></i><span>筛选</span></summary>
    <div data-stn-part="menu" class="st-pw-action-menu-items st-pw-filter-card">
      <div class="st-pw-filter-heading"><strong>更多筛选</strong><button data-stn-intent="reset" type="button" class="st-pw-filter-pill st-pw-filter-reset" data-filter="all">重置</button></div>
      <div class="st-pw-filter-field"><span>快捷标签</span><div class="st-pw-filter-chips">
        ${chip('fav', '<i class="fa-solid fa-star" aria-hidden="true"></i> 收藏', personas.filter(p => p.meta.favorite).length)}
        ${chip('ungrouped', '未分组', ungroupedMembers.length)}
      </div></div>
      ${renderWardrobeFilterPicker('character', '按角色筛选', active, chars)}
      ${renderWardrobeFilterPicker('group', '按分组筛选', active, groups)}
    </div>
  </details>`;
}

function renderWardrobeMenu(label, content, trigger = '', intent = '') {
  return `<details class="st-pw-action-menu st-pw-quiet-menu">
    <summary${intent ? ` data-stn-intent="${intent}"` : ''} class="${trigger ? 'menu_button st-pw-mini-btn st-pw-primary-btn' : 'st-pw-quiet-icon'}" aria-label="${escapeAttr(label)}" title="${escapeAttr(label)}">${trigger || '<i class="fa-solid fa-ellipsis" aria-hidden="true"></i>'}</summary>
    <div data-stn-part="menu" class="st-pw-action-menu-items">${content}</div>
  </details>`;
}


function renderWardrobeGroupOrder(customGroups, parent) {
  const hierarchy = buildCustomGroupHierarchy(customGroups);
  const root = hierarchy.find(node => node.kind === 'parent' && node.parentName === parent);
  const move = (name, direction, label, icon, enabled, isTop) =>
    `<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-quiet-icon ${isTop ? 'st-pw-move-parent-group-btn' : 'st-pw-move-group-btn'}"
      ${isTop ? 'data-parent-name' : 'data-group-name'}="${escapeAttr(name)}" data-move-dir="${direction}"
      aria-label="${escapeAttr(label + ' ' + name)}" title="${label}" ${enabled ? '' : 'disabled'}><i class="fa-solid fa-${icon}" aria-hidden="true"></i></button>`;
  const row = ({ name, label, count, index, total, isTop, group, children }) => {
    const icon = group?.isSameNameGroup ? 'fa-solid fa-user-group' : 'fa-regular fa-folder';
    return `<div data-stn-frame="none" class="st-pw-folder-section st-pw-reorder-unit" data-pw-order-name="${escapeAttr(name)}">
      <div class="st-pw-folder-header">
        <button type="button" class="st-pw-folder-title-wrap st-pw-drag-group"
          title="拖动以调整顺序，也可用方向键" aria-label="${escapeAttr('拖动 ' + label)}">
          <span class="st-pw-drag-dots" aria-hidden="true">⠿</span><i class="${icon} st-pw-folder-icon" aria-hidden="true"></i>
          <span class="st-pw-folder-name">${sanitizeHtml(label)}</span>
          <span class="st-pw-folder-count">${count}</span>
          ${group?.isSameNameGroup ? '<span data-stn-part="badge" class="st-pw-tiny-tag st-pw-samename-tag">同名</span>' : ''}
          ${children ? `<span data-stn-part="badge" class="st-pw-tiny-tag">${children}子组</span>` : ''}
        </button>
        <div class="st-pw-folder-actions st-pw-sort-arrows">
          ${move(name, 'top', '置顶', 'angles-up', index > 0, isTop)}
          ${move(name, 'up', '上移', 'arrow-up', index > 0, isTop)}
          ${move(name, 'down', '下移', 'arrow-down', index < total - 1, isTop)}
        </div>
      </div>
    </div>`;
  };
  const rows = root ? root.children.map((child, index) =>
    row({ name: child.group.name, label: child.childName, count: child.group.members.length,
      index, total: root.children.length, group: child.group, isTop: false })
  ) : hierarchy.map((node, index) =>
    row({ name: node.key, label: node.key, count: node.uniqueCount, index, total: hierarchy.length,
      group: node.kind === 'leaf' ? node.group : node.directGroup, children: node.children?.length, isTop: true })
  );
  return `<section data-stn-frame="card" class="st-pw-reorder-body" aria-label="调整分组顺序" data-pw-order-parent="${escapeAttr(root?.parentName || '')}">
    <header class="st-pw-reorder-head"><strong>${root ? sanitizeHtml(root.parentName) + ' · 子组顺序' : '调整分组顺序'}</strong>
      <button type="button" data-stn-action="primary" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-finish-reorder">完成</button>
    </header>
    <div class="st-pw-reorder-rows">${rows.join('') || '<p class="st-pw-muted-hint">还没有可调整的分组。</p>'}</div>
  </section>`;
}

function bindWardrobeGroupDrag(modal) {
  const area = modal.querySelector('.st-pw-reorder-body');
  const list = area?.querySelector('.st-pw-reorder-rows');
  if (!list) return;
  const rows = Array.from(list.children).filter(row => row.hasAttribute('data-pw-order-name'));
  if (rows.length < 2) return;
  const parent = area.dataset.pwOrderParent || '';
  const commit = (source, target, after) => {
    const settings = getSettings();
    const names = getAllOrderedGroupNames(settings, true);
    const next = dropWardrobeGroup(names, source.dataset.pwOrderName, target.dataset.pwOrderName, after, parent);
    if (next.length === names.length && next.some((name, i) => name !== names[i])) saveWardrobeGroupOrder(settings, next);
  };
  let drag = null;
  let frame = 0;
  const mark = () => {
    if (!drag) return;
    const bounds = list.getBoundingClientRect();
    if (drag.x < bounds.left - 20 || drag.x > bounds.right + 20 ||
        drag.y < bounds.top - 24 || drag.y > bounds.bottom + 24) {
      drag.target?.removeAttribute('data-pw-drop');
      drag.target = null;
      return;
    }
    const candidates = rows.filter(row => row !== drag.source);
    const target = candidates.find(row => row.getBoundingClientRect().bottom >= drag.y) || candidates.at(-1);
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const after = drag.y > (rect.top + rect.bottom) / 2;
    if (target !== drag.target) drag.target?.removeAttribute('data-pw-drop');
    drag.target = target;
    drag.after = after;
    target.dataset.pwDrop = after ? 'after' : 'before';
  };
  const autoScroll = () => {
    if (!drag || !list.isConnected || !drag.moved) { frame = 0; return; }
    const box = list.getBoundingClientRect();
    if (drag.x >= box.left - 20 && drag.x <= box.right + 20 && drag.y >= box.top - 24 && drag.y <= box.bottom + 24) {
      const edge = Math.min(48, box.height / 4);
      if (drag.y < box.top + edge) list.scrollTop -= 8;
      else if (drag.y > box.bottom - edge) list.scrollTop += 8;
      mark();
    }
    frame = requestAnimationFrame(autoScroll);
  };
  const finish = (event, save) => {
    if (!drag || event.pointerId !== drag.id) return;
    if (save && drag.moved) mark();
    const last = drag;
    drag = null;
    cancelAnimationFrame(frame);
    frame = 0;
    last.source.classList.remove('is-group-dragging');
    last.target?.removeAttribute('data-pw-drop');
    if (save && last.moved && last.target) commit(last.source, last.target, last.after);
  };
  for (const [index, source] of rows.entries()) {
    const handle = source.querySelector('.st-pw-drag-group');
    handle.addEventListener('pointerdown', event => {
      if (drag || event.button !== 0 || !event.isPrimary) return;
      handle.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, source, initial: event.clientY, x: event.clientX, y: event.clientY, moved: false, target: null };
    });
    handle.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      drag.x = event.clientX;
      drag.y = event.clientY;
      if (!drag.moved && Math.abs(drag.y - drag.initial) >= 5) {
        drag.moved = true;
        source.classList.add('is-group-dragging');
        frame = requestAnimationFrame(autoScroll);
      }
      if (drag.moved) mark();
    });
    handle.addEventListener('pointerup', event => finish(event, true));
    handle.addEventListener('pointercancel', event => finish(event, false));
    handle.addEventListener('lostpointercapture', event => finish(event, false));
    handle.addEventListener('keydown', event => {
      const target = event.key === 'ArrowUp' ? rows[index - 1] : event.key === 'ArrowDown' ? rows[index + 1] : null;
      if (!target) return;
      event.preventDefault();
      event.stopPropagation();
      commit(source, target, event.key === 'ArrowDown');
      Array.from(modal.querySelectorAll('[data-pw-order-name]'))
        .find(row => row.dataset.pwOrderName === source.dataset.pwOrderName)
        ?.querySelector('.st-pw-drag-group')?.focus({ preventScroll: true });
    });
  }
}

function renderWardrobeListPrefs(settings, addGroupBtnCls, compact = false) {
  const sortBy = settings.sortBy || 'default';
  const viewMode = settings.viewMode || 'standard';
  const sortChoices = [
    { id: 'default', label: '默认排序' }, { id: 'recent', label: '最近使用' },
    { id: 'duration', label: '聊天时长' }, { id: 'chats', label: '聊天档数' },
    { id: 'fav', label: '收藏优先' }, { id: 'name', label: '名称 A-Z' },
  ];
  const inlineSort = `<details class="st-pw-action-menu st-pw-quiet-menu st-pw-inline-sort">
    <summary data-stn-part="filter" aria-label="人设排序">${sanitizeHtml(sortChoices.find(x => x.id === sortBy)?.label || '默认排序')}<i class="fa-solid fa-chevron-down" aria-hidden="true"></i></summary>
    <div data-stn-part="menu" class="st-pw-action-menu-items">${sortChoices.map(x => `<button data-stn-part="option" type="button" data-pw-sort-choice="${x.id}" aria-pressed="${x.id === sortBy}">${x.label}</button>`).join('')}</div>
  </details>`;
  return `
    <div class="st-pw-list-prefs-bar" ${compact ? 'data-stn-frame="head"' : ''}>
      ${compact ? inlineSort : `<select data-stn-part="filter" class="text_pole st-pw-sort-select" title="选择人设排序方式">
        <option value="default" ${sortBy === 'default' ? 'selected' : ''}>排序：默认</option>
        <option value="recent" ${sortBy === 'recent' ? 'selected' : ''}>排序：最近使用</option>
        <option value="duration" ${sortBy === 'duration' ? 'selected' : ''}>排序：聊天时长</option>
        <option value="chats" ${sortBy === 'chats' ? 'selected' : ''}>排序：聊天档数</option>
        <option value="fav" ${sortBy === 'fav' ? 'selected' : ''}>排序：收藏优先</option>
        <option value="name" ${sortBy === 'name' ? 'selected' : ''}>排序：名称 A-Z</option>
      </select>`}
      <div data-stn-part="segments" class="st-pw-view-seg" role="group" aria-label="列表视图切换">
        <button type="button" class="st-pw-view-seg-btn ${viewMode === 'standard' ? 'active' : ''}" data-view-mode="standard" title="标准卡片"><i class="fa-solid fa-bars"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${viewMode === 'compact' ? 'active' : ''}" data-view-mode="compact" title="紧凑单行"><i class="fa-solid fa-grip-lines"></i></button>
        <button type="button" class="st-pw-view-seg-btn ${viewMode === 'grid' ? 'active' : ''}" data-view-mode="grid" title="头像宫格"><i class="fa-solid fa-border-all"></i></button>
      </div>
      <button data-stn-intent="create" type="button" class="menu_button st-pw-mini-btn ${addGroupBtnCls}" title="新建自定义分组">
        + 新建组
      </button>
    </div>
  `;
}

function renderLeftHeaderControlsHtml({
  compact = false,
  customGroups = [],
  filterMenu = '',
  searchId,
  charSelectId,
  hostChars,
  currentCharName,
  settings,
  sameNameBuckets = [],
}) {
  const createBtnCls = 'st-pw-modal-create-btn';
  const uploadBtnCls = 'st-pw-modal-upload-btn';
  const addGroupBtnCls = 'st-pw-add-group-btn';
  const sortBy = settings.sortBy || 'default';
  const viewMode = settings.viewMode || 'standard';
  const sameNameGroupCount = Array.isArray(sameNameBuckets) ? sameNameBuckets.length : 0;

  const showUpdateBanner = state.updateAvailable && !state.updateDismissedThisSession;

  const markup = `
    ${
      showUpdateBanner
        ? `
          <div class="st-pw-update-banner">
            <span class="st-pw-update-banner-text">
              <i class="fa-solid fa-bell"></i> 检测到 User 人设管理有新版本
            </span>
            <div class="st-pw-update-banner-actions">
              <button type="button" data-stn-action="primary" class="menu_button st-pw-mini-btn st-pw-primary-btn st-pw-do-self-update-btn" ${state.isUpdatingExtension ? 'disabled' : ''}>
                <i class="fa-solid fa-${state.isUpdatingExtension ? 'spinner fa-spin' : 'cloud-arrow-down'}"></i>
                ${state.isUpdatingExtension ? '更新中…' : '一键更新'}
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-dismiss-update-btn" title="本次会话隐藏此更新条">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>
          </div>
        `
        : ''
    }
    <div class="st-pw-inline-left-top">
      <input type="text" id="${escapeAttr(searchId)}" data-stn-part="search" class="text_pole st-pw-sidebar-search st-pw-themed-search" placeholder="搜索人设、分组、世界书…" value="${escapeAttr(state.searchQuery)}" autocomplete="off" />
      <button type="button" data-stn-action="choice" aria-pressed="${!!state.multiSelectMode}" class="menu_button st-pw-mini-btn st-pw-toggle-multi-btn ${state.multiSelectMode ? 'is-active-mode' : ''}" title="开启多选模式，批量移入分组、绑卡、绑世界书、导出分享包或删除">
        ${state.multiSelectMode ? `完成${state.multiSelectedIds.size > 0 ? ` (${state.multiSelectedIds.size})` : ''}` : '多选'}
      </button>
      <details class="st-pw-action-menu">
        <summary data-stn-intent="create" class="menu_button st-pw-mini-btn st-pw-primary-btn" title="新建人设">+ 新建</summary>
        <div data-stn-part="menu" class="st-pw-action-menu-items">
          <button data-stn-intent="create" data-stn-part="menu-item" type="button" class="menu_button st-pw-mini-btn ${createBtnCls}">空白人设</button>
          <button data-stn-intent="create" data-stn-part="menu-item" type="button" class="menu_button st-pw-mini-btn ${uploadBtnCls}">用头像新建</button>
        </div>
      </details>
      <button data-stn-intent="import" type="button" class="menu_button st-pw-mini-btn st-pw-import-share-pack-btn" title="导入人设分享包或酒馆人设备份，支持多选 JSON、ZIP、RAR">
        <i class="fa-solid fa-file-import" aria-hidden="true"></i> 导入
      </button>
    </div>

    <div class="st-pw-list-tools">
      <div class="st-pw-list-tools-buttons">
      <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-scan-history-btn" ${state.isScanningHistory ? 'disabled' : ''} title="扫描全部历史聊天存档的使用时长与场次">
        <i class="fa-solid fa-${state.isScanningHistory ? 'spinner fa-spin' : 'chart-simple'}"></i> ${state.isScanningHistory ? sanitizeHtml(state.scanProgressText || '扫描中…') : '扫描统计'}
      </button>
      <button type="button" data-stn-action="choice" aria-pressed="${!!settings.autoGroupSameName}" class="menu_button st-pw-mini-btn st-pw-toggle-samename-btn ${settings.autoGroupSameName ? 'is-active-mode' : ''}" title="开启后，名字相同的多个人设（≥2 个同名）将自动归为一组">
        <i class="fa-solid fa-user-group"></i> 同名成组${sameNameGroupCount > 0 ? ` (${sameNameGroupCount})` : ''}
      </button>
      <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-fold-all-btn">全部收起</button>
      <button data-stn-intent="refresh" type="button" class="menu_button st-pw-mini-btn st-pw-sync-cloud-avatars-btn" title="同步刷新图床或云端头像缓存">
        刷新头像
      </button>
    </div>
    <div class="st-pw-sidebar-create-bar">
      <select data-stn-part="field" id="${escapeAttr(charSelectId)}" class="text_pole st-pw-flex-select" title="选一个角色卡，把多个人设绑到它下面自动归为一组">
        <option value="">+ 按角色绑一组人设…</option>
        ${
          currentCharName
            ? `<option value="${escapeAttr(currentCharName)}">当前角色：${sanitizeHtml(currentCharName)}</option>`
            : ''
        }
        ${hostChars
          .filter((c) => c.name !== currentCharName)
          .map((c) => `<option value="${escapeAttr(c.name)}">${sanitizeHtml(c.name)}</option>`)
          .join('')}
      </select>
    </div>
    </div>

    ${renderWardrobeListPrefs(settings, addGroupBtnCls)}
  `;
  if (!compact) return markup;
  // Read the original control markup once so compact and legacy entry points keep the same handlers.
  const start = markup.indexOf('<div class="st-pw-inline-left-top">');
  const fragment = document.createElement('template');
  fragment.innerHTML = markup.slice(start);
  const from = selector => fragment.content.querySelector(selector)?.outerHTML || '';
  const icon = name => `<i class="fa-solid fa-${name}" aria-hidden="true"></i> `;
  return markup.slice(0, start) + `<div data-stn-part="search-row" class="st-pw-compact-search">
      ${icon('magnifying-glass')}${from('.st-pw-sidebar-search')}
      ${renderWardrobeMenu('新建菜单', `<button type="button" data-stn-action="tool" class="st-pw-open-weaver-btn"><i class="fa-solid fa-wand-magic-sparkles" aria-hidden="true"></i><span>AI 编织人设 / NPC / 开场白</span></button>` + from('.' + createBtnCls) + from('.' + uploadBtnCls), '+ 新建', 'create')}
    </div>
    <div data-stn-part="tools" class="st-pw-home-quick-actions">
      ${from('.st-pw-import-share-pack-btn')}
      ${from('.st-pw-toggle-multi-btn').replace('>\n        ', '>\n        ' + icon('square-check'))}
      ${filterMenu}
      <div class="st-pw-organize-wrap">${renderWardrobeMenu('整理人设', `
        <span class="st-pw-menu-section">分组整理</span>
        <button type="button" class="st-pw-toggle-samename-btn ${settings.autoGroupSameName ? 'is-active-mode' : ''}" aria-pressed="${Boolean(settings.autoGroupSameName)}">
          ${icon('user-group')}<span>同名成组</span>${sameNameGroupCount ? `<small>${sameNameGroupCount}</small>` : ''}
        </button>
        <button type="button" data-stn-part="field" class="st-pw-open-character-picker" ${hostChars.length ? '' : 'disabled'}>
          ${icon('link')}<span>按角色绑一组人设</span>${icon('chevron-right')}
        </button>
        <button type="button" class="st-pw-fold-all-btn">${icon('arrows-up-down')}<span>全部收起</span></button>
        <button type="button" class="st-pw-open-reorder" ${customGroups.length ? '' : 'disabled'}>${icon('sort')}<span>调整分组顺序</span></button>
        <span class="st-pw-menu-section">数据维护</span>
        <button type="button" data-stn-action="tool" class="st-pw-preview-active-prompt-btn">${icon('eye')}<span>生效预览</span></button>
        <button type="button" class="st-pw-scan-history-btn st-pw-home-scan-btn" ${state.isScanningHistory ? 'disabled' : ''}>${icon('chart-simple')}<span>扫描使用统计</span></button>
        <button data-stn-intent="refresh" type="button" class="st-pw-sync-cloud-avatars-btn">${icon('rotate-right')}<span>刷新头像</span></button>
        <button type="button" data-stn-action="tool" class="st-pw-open-native-persona-btn">${icon('arrow-up-right-from-square')}<span>酒馆原生人设面板</span></button>
      `)}<span class="st-pw-scan-indicator" aria-hidden="true" hidden></span></div>
    </div>`;

}

function renderActivePersonaCard(persona) {
  if (!persona) return '<div data-stn-frame="section" class="st-pw-active-banner">暂无生效人设，请从下方选择或新建</div>';
  const avatar = currentRotationImage({ kind: 'persona', id: persona.avatarId }) || persona.avatarUrl;
  const bio = wardrobeBioSnippet(persona.description) || '还没有人设描述，点此补充';
  return `<button type="button" data-stn-frame="section" class="st-pw-active-banner st-pw-active-persona-link" data-avatar-id="${escapeAttr(persona.avatarId)}"
      aria-label="编辑当前人设：${escapeAttr(persona.name)}" aria-describedby="st_pw_active_bio">
    <img class="st-pw-active-avatar b-loaded loaded" src="${escapeAttr(avatar)}" alt="" decoding="async"
      data-no-lazy="1" data-loaded="true" data-real-src="${escapeAttr(avatar)}" data-avatar-id="${escapeAttr(persona.avatarId)}"
      data-fallback-src="${escapeAttr(resolvePersonaDirectAvatarUrl(persona.avatarId))}" />
    <span class="st-pw-active-copy">
      <span class="st-pw-active-head"><strong>${escapeAttr(persona.name)}</strong>
        <span class="st-pw-active-status"><span class="st-pw-active-dot" aria-hidden="true"></span>当前生效</span>
      </span>
      <span id="st_pw_active_bio" class="st-pw-active-bio">${escapeAttr(bio)}</span>
    </span>
    <span class="st-pw-active-edit" aria-hidden="true">编辑
      <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="m4 2 4 4-4 4"/></svg>
    </span>
  </button>`;
}

function renderWardrobeModalContent({ force = false, snapshot } = {}) {
  const modal = document.querySelector('#stm_pw_wardrobe_modal');
  if (!modal || modal.classList.contains('st-pw-hidden')) return;

  if (
    !force &&
    document.activeElement &&
    modal.contains(document.activeElement) &&
    (document.activeElement.tagName === 'INPUT' ||
      document.activeElement.tagName === 'TEXTAREA' ||
      document.activeElement.tagName === 'SELECT') &&
    document.activeElement.type !== 'checkbox'
  ) {
    return;
  }

  const settings = getSettings();
  const personas = snapshot ?? getHostPersonas();
  displayedRosters.set(modal, personas);
  const availableBooks = getAvailableWorldbooks();
  const hostChars = rosterCharacters.get(personas) ?? getHostCharacters();
  const currentChar = getCurrentCharacter();
  const currentCharName = currentChar?.name || '';

  const { characterGroups, customGroups, ungroupedMembers, sameNameBuckets } =
    buildUnifiedPersonaGroups(personas, hostChars);

  const activePersona = personas.find((p) => p.isActive) || null;
  const selectedPersona =
    personas.find((p) => p.avatarId === state.selectedAvatarId) ||
    activePersona ||
    personas[0] ||
    null;

  if (selectedPersona && state.selectedAvatarId !== selectedPersona.avatarId) {
    state.selectedAvatarId = selectedPersona.avatarId;
  }

  // 如果当前过滤项已不存在，自动退回 'all'
  if (
    state.activeFilter.startsWith('char:') &&
    !characterGroups.some((cg) => cg.id === state.activeFilter)
  ) {
    state.activeFilter = 'all';
  }
  if (
    state.activeFilter.startsWith('group:') &&
    !customGroups.some((g) => g.id === state.activeFilter)
  ) {
    state.activeFilter = 'all';
  }
  if (state.activeFilter.startsWith('gparent:')) {
    const pTarget = state.activeFilter.slice('gparent:'.length);
    if (!customGroups.some((g) => splitGroupPath(g.name).parent === pTarget)) {
      state.activeFilter = 'all';
    }
  }

  const q = state.searchQuery.trim().toLowerCase();
  const activeMeta = activePersona ? activePersona.meta : null;
  const activeExtraBooks = activeMeta
    ? activeMeta.extraWorldbooks.filter((b) => b.enabled && b.name)
    : [];
  const activeTraits = activeMeta
    ? activeMeta.traits.filter((t) => t.enabled && String(t.content || '').trim())
    : [];

  const isEmbedded = modal.classList.contains('stm-embedded-wardrobe');
  const bulkMode = isEmbedded && state.multiSelectMode;
  const inline = isEmbedded ? state.inlineOptions : null;
  const inlineDetail = inline?.detail;
  const useDetailPage = isEmbedded && !bulkMode && (state.wardrobeDetailPage || Boolean(inlineDetail));
  const reordering = isEmbedded && !bulkMode && !inlineDetail && state.wardrobeReorderParent !== null;
  if (inlineDetail) {
    const { avatarId, name, title, avatarUrl } = selectedPersona ?? {};
    inlineDetail.select(selectedPersona ? { avatarId, name, title, avatarUrl } : null);
  }
  const compactPrefs = isEmbedded ? renderWardrobeListPrefs(settings, 'st-pw-add-group-btn', true) : '';
  const compactActive = isEmbedded ? `${renderActivePersonaCard(activePersona)}
  ${activePersona?.lorebook || activeExtraBooks.length || activeTraits.length ? `<div class="st-pw-active-extras">
    ${activePersona?.lorebook ? `<span>世界书：${sanitizeHtml(activePersona.lorebook)}</span>
      <button type="button" data-stn-action="tool" class="st-pw-act-popup-book" data-book="${escapeAttr(activePersona.lorebook)}">条目</button>
      <button type="button" data-stn-action="tool" class="st-pw-act-jump-book" data-book="${escapeAttr(activePersona.lorebook)}">跳转</button>` : ''}
    ${activeExtraBooks.length || activeTraits.length ? `<span>附加书 ${activeExtraBooks.length} · 随身设定 ${activeTraits.length}</span>` : ''}
  </div>` : ''}` : '';
  const nextModalHtml = `
    <div data-stn-part="dialog" data-stn-frame="viewport" class="st-pw-wardrobe-dialog" role="dialog" aria-modal="true">
      ${isEmbedded ? '' : `<div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          ${isEmbedded ? '' : '<span class="st-pw-modal-title">人设管理</span>'}
          <span class="st-pw-header-meta">当前生效：<strong>${sanitizeHtml(activePersona ? activePersona.name : '无')}</strong></span>
          ${
            activePersona?.lorebook
              ? `
                <span class="st-pw-header-divider">·</span>
                <span class="st-pw-header-meta">世界书：<strong>${sanitizeHtml(activePersona.lorebook)}</strong></span>
                <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${escapeAttr(activePersona.lorebook)}">条目</button>
                <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${escapeAttr(activePersona.lorebook)}">跳转</button>
              `
              : ''
          }
          ${
            activeExtraBooks.length || activeTraits.length
              ? `<span class="st-pw-header-divider">·</span><span class="st-pw-header-meta">附加书 ${activeExtraBooks.length} · 随身设定 ${activeTraits.length}</span>`
              : ''
          }
        </div>
        <div class="st-pw-modal-header-actions">
          <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-preview-active-prompt-btn">生效预览</button>
          ${isEmbedded ? '' : '<button data-stn-intent="refresh" data-stn-part="icon" type="button" class="menu_button st-pw-mini-btn st-pw-refresh-host-btn" title="同步列表"><i class="fa-solid fa-rotate"></i></button>'}
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-close-wardrobe-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>`}

      <div class="st-pw-workbench ${bulkMode ? 'st-pw-bulk-mode' : ''} ${useDetailPage ? 'st-pw-show-detail' : 'st-pw-show-list'}${inlineDetail ? ' st-pw-external-detail' : ''}"${state.desktopSidebarWidth ? ` style="--st-pw-sidebar-w:${state.desktopSidebarWidth}px"` : ''}>
        <aside class="st-pw-sidebar" tabindex="-1" aria-label="人设列表">
          ${bulkMode ? renderWardrobeBulkHeader() : `${isEmbedded ? '<div data-stn-frame="none" class="st-pw-wardrobe-home-card">' + compactActive : ''}
          ${renderLeftHeaderControlsHtml({
            compact: isEmbedded,
            customGroups,
            filterMenu: isEmbedded ? renderWardrobeFilterMenu(personas, characterGroups, customGroups, ungroupedMembers) : '',
            searchId: 'st_pw_search_input',
            charSelectId: 'st_pw_create_char_group_select',
            hostChars,
            currentCharName,
            settings,
            sameNameBuckets,
          })}

          ${renderFilterPillsBarHtml(personas, characterGroups, customGroups, ungroupedMembers, isEmbedded)}
          ${isEmbedded ? `<div class="st-pw-scan-status" hidden>
            <div class="st-pw-scan-status-line"><i class="fa-solid fa-rotate-right" aria-hidden="true"></i>
              <span data-pw-scan-label role="status"></span><strong data-pw-scan-count></strong>
            </div><progress aria-label="扫描使用统计进度"></progress>
          </div></div>` : ''}
          ${isEmbedded && !reordering ? '<div class="st-pw-mobile-band" aria-hidden="true"></div>' : ''}
          ${reordering ? '' : compactPrefs}
          ${reordering || isEmbedded ? '' : renderMultiSelectToolbarHtml(settings, hostChars, currentCharName, availableBooks)}`}

          <!-- 分组树列表：同一角色下绑的多个 User 自动归在一组，自定义组也自动归在一组 -->
          <div class="st-pw-persona-list is-view-${escapeAttr(bulkMode ? 'standard' : settings.viewMode || 'standard')}" ${reordering ? 'hidden' : isEmbedded ? (bulkMode ? 'data-stn-frame="card"' : 'data-stn-frame="body"') : ''}>
            ${buildGroupedTreeSectionsHtml(
              personas,
              selectedPersona?.avatarId,
              characterGroups,
              customGroups,
              ungroupedMembers,
              q,
              isEmbedded
            )}
          </div>
          ${reordering ? renderWardrobeGroupOrder(customGroups, state.wardrobeReorderParent) : ''}
          ${bulkMode ? renderWardrobeBulkFooter(settings, hostChars, currentCharName, availableBooks) : ''}
        </aside>

        <div class="st-pw-column-resize" role="separator" aria-label="调整人设列表宽度" aria-orientation="vertical" tabindex="0"></div>
        <main class="st-pw-detail-pane">
          ${
            !selectedPersona
              ? `<div class="st-pw-empty-state">未选择 User</div>`
              : inlineDetail
                ? '<div data-st-pw-inline-detail></div>'
                : renderSelectedPersonaDetail(selectedPersona, availableBooks, hostChars, currentCharName, settings, Boolean(inline?.openAvatarRotation), isEmbedded)
          }
        </main>
      </div>
    </div>
  `;

  if (modal.childElementCount > 0 && nextModalHtml === state.lastModalRenderedHtml) {
    return;
  }

  const prevListEl = modal.querySelector('.st-pw-persona-list');
  const prevDetailEl = modal.querySelector('.st-pw-detail-pane');
  const savedListScroll = prevListEl?.clientHeight ? prevListEl.scrollTop : state.savedModalListScrollTop;
  const prevReorder = modal.querySelector('.st-pw-reorder-rows');
  const savedOrderScroll = prevReorder?.scrollTop || 0;
  const savedDetailScroll = prevDetailEl ? prevDetailEl.scrollTop : state.savedModalDetailScrollTop;

  state.lastModalRenderedHtml = nextModalHtml;
  modal.wardrobePopoverCleanup?.();
  modal.wardrobeCharacterPickerCleanup?.();
  modal.innerHTML = nextModalHtml;
  if (inlineDetail) modal.querySelector('[data-st-pw-inline-detail]')?.append(inlineDetail.element);
  bindAvatarErrorFallback(modal);
  bindWardrobeModalEvents(modal, selectedPersona, personas);
  bindWardrobeGroupDrag(modal);
  syncWardrobeScanProgress(modal);
  bindDesktopEditorGrowth(modal);
  if (selectedPersona && inline?.openAvatarRotation) {
    modal.querySelector('.st-pw-avatar-rotation-btn')?.addEventListener('click', () => {
      // 进入轮换池会卸载编辑器。只在这位人设有未保存的文字时拦住，不替用户自动保存。
      const draft = state.wardrobeDrafts.get(selectedPersona.avatarId);
      if (draft?.id === selectedPersona.avatarId &&
          (draft.desc !== draft.saved.desc || draft.note !== draft.saved.note)) {
        toast('warning', '人设有改动，请先保存再设置头像轮换。');
        modal.querySelector('#st_pw_save_base_desc_btn')?.focus({ preventScroll: true });
        return;
      }
      inline.openAvatarRotation(selectedPersona.avatarId);
    });
  }

  const nextListEl = modal.querySelector('.st-pw-persona-list');
  const nextDetailEl = modal.querySelector('.st-pw-detail-pane');
  const nextReorder = modal.querySelector('.st-pw-reorder-rows');
  if (nextReorder) nextReorder.scrollTop = savedOrderScroll;
  if (nextListEl) {
    if (nextListEl.clientHeight) nextListEl.scrollTop = savedListScroll;
    nextListEl.addEventListener(
      'scroll',
      () => {
        state.savedModalListScrollTop = nextListEl.scrollTop;
      },
      { passive: true }
    );
  }
  if (nextDetailEl) {
    nextDetailEl.scrollTop = savedDetailScroll;
    nextDetailEl.addEventListener(
      'scroll',
      () => {
        state.savedModalDetailScrollTop = nextDetailEl.scrollTop;
      },
      { passive: true }
    );
  }
}

/**
 * 在分组标题下直接展开「批量勾选哪些 User 属于该角色 / 该自定义分组」的清单（兜底保留，主入口已升级为带搜索多选弹窗）
 */
function renderBatchChecklistHtml(targetType, targetName, allPersonas) {
  return `
    <div class="st-pw-batch-box">
      <div class="st-pw-batch-head">
        <span>勾选要归入「<strong>${sanitizeHtml(targetName)}</strong>」的 User：</span>
        <button type="button" class="st-pw-link-btn st-pw-close-batch">完成</button>
      </div>
      <div class="st-pw-batch-list">
        ${allPersonas
          .map((p) => {
            const isChecked =
              targetType === 'character'
                ? p.meta.boundCharacters.some((c) => c.toLowerCase() === targetName.toLowerCase())
                : hasProfileGroup(p.meta, targetName);
            return `
              <label class="st-pw-batch-item">
                <input data-stn-part="check" type="checkbox" class="st-pw-batch-check" data-target-type="${escapeAttr(targetType)}" data-target-name="${escapeAttr(targetName)}" data-avatar-id="${escapeAttr(p.avatarId)}" ${isChecked ? 'checked' : ''} />
                <span>${sanitizeHtml(p.name)}</span>
              </label>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

/**
 * 渲染单个 User 所属的多个自定义分组胶囊 + 快速加入新分组下拉框
 */
function renderCustomGroupChipsHtml(persona, settings, compact = false) {
  const assignedGroups = getProfileGroups(persona?.meta);
  const unassignedGroups = (settings.groups || []).filter((g) => !assignedGroups.includes(g));

  return `
    <div class="st-pw-char-chips-row st-pw-group-chips-row">
      ${
        assignedGroups.length === 0
          ? compact ? '' : `<span class="st-pw-muted" style="font-size:0.82rem;">未加入自定义分组</span>`
          : assignedGroups
              .map(
                (gName) => `
                  <span data-stn-part="badge" class="st-pw-char-chip st-pw-group-chip">
                    <span class="st-pw-group-chip-jump" data-group="${escapeAttr(gName)}" title="点击在左侧筛选该分组下的所有 User"><i class="fa-solid fa-folder" style="opacity:0.75;margin-right:3px;"></i>${sanitizeHtml(gName)}</span>
                    <button data-stn-intent="remove" data-stn-part="icon" type="button" class="st-pw-chip-remove st-pw-group-chip-remove" data-group="${escapeAttr(gName)}" title="从分组「${escapeAttr(gName)}」移出">×</button>
                  </span>
                `
              )
              .join('')
      }
      ${compact ? `<button data-stn-intent="add" type="button" class="st-pw-persona-add st-pw-pick-detail-group" aria-label="添加分组">+ 分组</button>
        <template class="st-pw-detail-group-options">
          ${unassignedGroups.map(g => `<option value="add:${escapeAttr(g)}">${sanitizeHtml(g)}</option>`).join('')}
          <option value="__new__">新建自定义分组</option>
          ${assignedGroups.length >= 2 ? '<option value="__clear_all__">清空所属分组</option>' : ''}
        </template>` : `<select data-stn-part="field" id="st_pw_detail_group" class="text_pole st-pw-char-add-select" title="将此 User 加入自定义分组（支持同时属于多个分组）">
        <option value="">+ 加入自定义分组…</option>
        ${unassignedGroups
          .map((g) => `<option value="add:${escapeAttr(g)}">加入分组：${sanitizeHtml(g)}</option>`)
          .join('')}
        <option value="__new__">+ 新建自定义分组…</option>
        ${
          assignedGroups.length >= 2
            ? `<option value="__clear_all__">— 清空所属分组 (${assignedGroups.length}) —</option>`
            : ''
        }
      </select>`}
    </div>
  `;
}

/**
 * 打开「新建/编辑分组 & 带搜索多选管理组员」统一弹窗
 * - 支持新建分组、编辑已有分组（调整/新建上级大类 + 改名）、编辑分组与成员、管理角色绑定人设
 * - 默认开启多选，点击整行即可勾选/取消（支持 Shift 连选），绝不跳滚动条
 * - 支持实时搜索（不打断中文输入法）与「全部 / 已勾选 / 未分组 / 收藏」筛选
 * - 支持同一个 User 同时放入多个自定义分组（不会踢出原分组）
 */
function openGroupMemberPickerModal({
  mode = 'create_group', // 'create_group' | 'edit_group' | 'edit_group_meta' | 'edit_character'
  targetName = '',
  presetParent = '',
  preselectedIds = [],
  draftParent = undefined,
  draftCustomParent = '',
  draftGroupName = undefined,
  onSaved = null,
} = {}) {
  const settings = getSettings();
  const personas = sortPersonasList(getHostPersonas(), settings.sortBy || 'default');
  const cleanTarget = String(targetName || '').trim();
  const cleanPresetParent = String(presetParent || '').split('/')[0].trim();

  const isCreate = mode === 'create_group';
  const isEditGroup = mode === 'edit_group';
  const isMetaOnly = mode === 'edit_group_meta';
  const isChar = mode === 'edit_character';
  const hasGroupMetaFields = isCreate || isEditGroup || isMetaOnly;

  const spOld = splitGroupPath(cleanTarget);
  const rawExistingParents = getExistingParentCategoryNames(settings);
  const existingParents = rawExistingParents.filter((pName) =>
    isCreate ? true : spOld.isSubgroup || pName !== cleanTarget
  );
  if (cleanPresetParent && !existingParents.includes(cleanPresetParent)) {
    existingParents.unshift(cleanPresetParent);
  }
  if (spOld.isSubgroup && spOld.parent && !existingParents.includes(spOld.parent)) {
    existingParents.unshift(spOld.parent);
  }

  const initialParent =
    draftParent !== undefined
      ? String(draftParent)
      : isCreate
        ? cleanPresetParent
        : spOld.isSubgroup
          ? spOld.parent
          : '';
  const initialCustomParent = String(draftCustomParent || '');
  const initialGroupName =
    draftGroupName !== undefined
      ? String(draftGroupName)
      : isCreate
        ? ''
        : spOld.isSubgroup
          ? spOld.child
          : spOld.fullName;

  const sameNameBuckets = collectSameNamePersonaBuckets(personas);
  const initialChecked = new Set(preselectedIds.filter(Boolean));
  if ((isEditGroup || isMetaOnly) && cleanTarget) {
    const targetChildLower = (spOld.isSubgroup ? spOld.child : spOld.fullName).toLowerCase();
    for (const p of personas) {
      if (hasProfileGroup(p.meta, cleanTarget)) {
        initialChecked.add(p.avatarId);
      } else if (
        settings.autoGroupSameName &&
        normalizePersonaSameNameKey(p.name).toLowerCase() === targetChildLower
      ) {
        initialChecked.add(p.avatarId);
      }
    }
  } else if (isChar && cleanTarget) {
    const lowerChar = cleanTarget.toLowerCase();
    for (const p of personas) {
      if (p.meta.boundCharacters.some((c) => c.toLowerCase() === lowerChar)) {
        initialChecked.add(p.avatarId);
      }
    }
  }

  const checkedSet = new Set(initialChecked);
  let searchQuery = '';
  let activeTab = 'all'; // 'all' | 'checked' | 'ungrouped' | 'fav'
  let lastClickedId = '';
  let lastVisibleIds = [];

  let modal = document.querySelector('#st_pw_group_member_modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'st_pw_group_member_modal';
    modal.dataset.stnPart = 'overlay';
    modal.className = 'st-pw-modal-backdrop st-pw-group-picker-backdrop';
    document.body.appendChild(modal);
  }
  inheritEmbeddedWardrobePalette(modal);
  // Lock to the opening layout viewport; the mobile keyboard may cover the lower part.
  modal.style.setProperty('--pw-gp-open-height', Math.max(window.innerHeight, document.documentElement.clientHeight) + 'px');
  bindModalBackdropEvents(modal);
  modal.classList.remove('st-pw-hidden');

  const headerTitle = isCreate
    ? '新建分组'
    : isMetaOnly
      ? `编辑分组「${cleanTarget}」`
      : isChar
        ? `管理角色「${cleanTarget}」绑定的 User`
        : `编辑分组「${cleanTarget}」与成员`;

  const ungroupedTotal = personas.filter((p) => getProfileGroups(p.meta).length === 0).length;
  const favTotal = personas.filter((p) => p.meta.favorite).length;
  const isCustomParentSelected = initialParent === '__custom_parent__';
  const parents = [
    { value: '', label: '无（一级分组）' },
    ...existingParents.map(name => ({ value: name, label: name })),
    { value: '__custom_parent__', label: '新建上级大类…' },
  ];
  const initialSelection = parents.find(item => item.value === initialParent) || parents[0];

  modal.innerHTML = `
    <div data-stn-part="dialog" data-stn-dialog="picker" class="st-pw-group-picker-dialog st-pw-gp-polished ${isMetaOnly ? 'st-pw-gp-meta-only-dialog' : ''}" role="dialog" aria-modal="true" aria-label="${escapeAttr(headerTitle)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${sanitizeHtml(headerTitle)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button data-stn-part="icon" type="button" class="st-pw-gp-close-btn" aria-label="关闭" title="关闭"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
        </div>
      </div>

      <div class="st-pw-gp-main">
      <div class="st-pw-gp-controls">
        ${
          hasGroupMetaFields
            ? `
              <div class="st-pw-gp-name-wrap">
                <input type="text" id="st_pw_gp_group_name" class="text_pole st-pw-gp-name-input" aria-label="分组名称"
                  placeholder="输入分组名称（支持 大类/子组）" value="${escapeAttr(initialGroupName)}" autocomplete="off" />
                <div class="st-pw-gp-parent-row">
                  <span class="st-pw-gp-field-label">上级大类</span>
                  <select id="st_pw_gp_parent_select" hidden>
                    ${parents.map(item => `<option value="${escapeAttr(item.value)}" ${item === initialSelection ? 'selected' : ''}>${sanitizeHtml(item.label)}</option>`).join('')}
                  </select>
                  <button type="button" class="st-pw-gp-parent-trigger" aria-label="选择上级大类" aria-expanded="false"
                    aria-controls="st_pw_gp_parent_options"><span>${sanitizeHtml(initialSelection.label)}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
                  <button data-stn-intent="create" type="button" class="st-pw-link-btn st-pw-gp-quick-new-parent" title="创建新的上级大类">+ 新建大类</button>
                  <div data-stn-part="menu" id="st_pw_gp_parent_options" class="st-pw-gp-parent-options" hidden>
                    <input data-stn-part="search" type="search" class="st-pw-themed-search" aria-label="搜索上级大类" placeholder="搜索上级大类…" autocomplete="off">
                    <div class="st-pw-gp-parent-matches">
                      ${parents.map(item => `<button data-stn-part="option" type="button" data-pw-parent-value="${escapeAttr(item.value)}"
                        aria-pressed="${item === initialSelection}">${sanitizeHtml(item.label)}</button>`).join('')}
                      <div class="st-pw-gp-no-parent-match" role="status" hidden>没有匹配的大类</div>
                    </div>
                  </div>
                  <input type="text" id="st_pw_gp_custom_parent" class="text_pole st-pw-gp-custom-parent ${isCustomParentSelected ? '' : 'st-pw-hidden'}"
                    aria-label="新建上级大类名称" placeholder="输入新大类名称…" value="${escapeAttr(initialCustomParent)}" autocomplete="off" />
                </div>
                <div class="st-pw-gp-name-err st-pw-hidden">请先填写分组名称</div>
                ${
                  !isMetaOnly && sameNameBuckets.length > 0
                    ? `
                      <div data-stn-frame="card" class="st-pw-gp-samename-bar">
                        <div class="st-pw-gp-samename-head">
                          <span><i class="fa-solid fa-user-group" aria-hidden="true"></i> 发现 ${sameNameBuckets.length} 组同名人设</span>
                          <div class="st-pw-gp-samename-actions">
                            <button data-stn-intent="create" type="button" class="st-pw-link-btn st-pw-gp-auto-all-samename" title="按同名创建并保存所有分组">一键全建</button>
                            <button type="button" class="st-pw-gp-samename-toggle" aria-label="收起同名建议" aria-expanded="true" aria-controls="st_pw_gp_samename_chips">
                              <i class="fa-solid fa-chevron-up" aria-hidden="true"></i>
                            </button>
                          </div>
                        </div>
                        <div id="st_pw_gp_samename_chips" class="st-pw-gp-samename-chips ${sameNameBuckets.length > 4 ? 'is-two-rows' : ''}">
                          ${sameNameBuckets
                            .map(
                              (b) => `
                                <button type="button" class="st-pw-filter-pill st-pw-gp-samename-chip" data-samename="${escapeAttr(b.name)}" title="填入组名「${escapeAttr(b.name)}」并自动勾选这 ${b.members.length} 个同名 User">
                                  ${sanitizeHtml(b.name)} (${b.members.length})
                                </button>
                              `
                            )
                            .join('')}
                        </div>
                      </div>
                    `
                    : ''
                }
              </div>
            `
            : ''
        }

        ${
          isMetaOnly
            ? ''
            : `
              <div class="st-pw-gp-search-row">
                <div data-stn-part="search-box" class="st-pw-gp-search-input-wrap">
                  <i class="fa-solid fa-magnifying-glass st-pw-gp-search-icon"></i>
                  <input data-stn-part="search" type="text" id="st_pw_gp_search" class="text_pole st-pw-gp-search-input st-pw-themed-search" aria-label="搜索成员" placeholder="搜索成员名称、分组或标签…" autocomplete="off" />
                  <button data-stn-part="icon" type="button" class="st-pw-gp-search-clear st-pw-hidden" title="清空搜索">×</button>
                </div>
              </div>

              <div class="st-pw-gp-toolbar-row">
                <div data-stn-part="segments" class="st-pw-group-tabs st-pw-gp-tabs">
                  <button type="button" class="st-pw-filter-pill active" data-gp-tab="all">全部 ${personas.length}</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="checked">已选 <span class="st-pw-gp-tab-checked-num">${checkedSet.size}</span></button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="ungrouped">未分组 ${ungroupedTotal}</button>
                  <button type="button" class="st-pw-filter-pill" data-gp-tab="fav">收藏 ${favTotal}</button>
                </div>
                <button type="button" class="st-pw-link-btn st-pw-gp-select-visible" aria-pressed="false" title="只操作当前筛选结果">全选</button>
              </div>
            `
        }
      </div>

      ${isMetaOnly ? '' : `<div class="st-pw-gp-list"></div>`}
      </div>

      <div class="st-pw-gp-footer">
        ${
          isMetaOnly
            ? `
              <button type="button" class="st-pw-link-btn st-pw-gp-switch-members" title="展开成员列表，顺便批量勾选或移出组内 User">
                <i class="fa-solid fa-user-plus"></i> 顺便增减组内 User (${checkedSet.size})
              </button>
            `
            : `<span class="st-pw-gp-selected-summary">已选 <strong class="st-pw-gp-count-num">${checkedSet.size}</strong> 人</span>`
        }
        <div class="st-pw-gp-footer-btns">
          <button data-stn-action="secondary" type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button data-stn-intent="${isCreate ? 'create' : 'save'}" type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"></button>
        </div>
      </div>
    </div>
  `;

  const listEl = modal.querySelector('.st-pw-gp-list');
  const parentSelect = modal.querySelector('#st_pw_gp_parent_select');
  const customParentInput = modal.querySelector('#st_pw_gp_custom_parent');
  const quickNewParentBtn = modal.querySelector('.st-pw-gp-quick-new-parent');
  const nameInput = modal.querySelector('#st_pw_gp_group_name');
  const nameErrEl = modal.querySelector('.st-pw-gp-name-err');
  const searchInput = modal.querySelector('#st_pw_gp_search');
  const searchClearBtn = modal.querySelector('.st-pw-gp-search-clear');
  const confirmBtn = modal.querySelector('.st-pw-gp-confirm-btn');

  const selectVisibleBtn = modal.querySelector('.st-pw-gp-select-visible');
  const dialog = modal.querySelector('.st-pw-gp-polished');
  const parentTrigger = modal.querySelector('.st-pw-gp-parent-trigger');
  const parentOptions = modal.querySelector('.st-pw-gp-parent-options');
  const parentSearch = parentOptions?.querySelector('input');
  const parentMatches = [...(parentOptions?.querySelectorAll('[data-pw-parent-value]') || [])];
  const sameNameToggle = modal.querySelector('.st-pw-gp-samename-toggle');
  const sameNameChips = modal.querySelector('.st-pw-gp-samename-chips');

  function syncParentPicker() {
    if (!parentTrigger || !parentSelect) return;
    parentTrigger.querySelector('span').textContent = parentSelect.selectedOptions[0]?.textContent || parents[0].label;
    for (const button of parentMatches) {
      button.setAttribute('aria-pressed', String(button.dataset.pwParentValue === parentSelect.value));
    }
  }
  function toggleParentPicker(open) {
    if (!parentOptions || !parentTrigger) return;
    parentOptions.hidden = !open;
    parentTrigger.setAttribute('aria-expanded', String(open));
    if (open && parentSearch) {
      // Anchor below the parent row and borrow the space over the member list.
      // Don't follow the visual viewport: a mobile keyboard may cover the bottom.
      const row = parentTrigger.closest('.st-pw-gp-parent-row').getBoundingClientRect();
      const anchor = parentTrigger.getBoundingClientRect();
      const availableBottom = dialog.querySelector('.st-pw-gp-main').getBoundingClientRect().bottom;
      const top = anchor.bottom + 5;
      parentOptions.style.setProperty('--pw-gp-choices-top', (top - row.top) + 'px');
      parentOptions.style.setProperty('--pw-gp-choices-room', Math.max(82, availableBottom - top - 6) + 'px');
      parentSearch.value = '';
      parentSearch.dispatchEvent(new Event('input'));
    }
  }
  parentTrigger?.addEventListener('click', () => toggleParentPicker(parentOptions.hidden));
  parentOptions?.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    toggleParentPicker(false);
    parentTrigger.focus({ preventScroll: true });
  });
  dialog?.addEventListener('click', event => {
    if (parentOptions && !parentOptions.hidden && !event.target.closest('.st-pw-gp-parent-row')) {
      toggleParentPicker(false);
    }
  });
  bindSearchInput(parentSearch, () => {
    const query = parentSearch.value.trim().toLowerCase();
    let found = false;
    for (const option of parentMatches) {
      option.hidden = !option.textContent.toLowerCase().includes(query);
      if (!option.hidden) found = true;
    }
    parentOptions.querySelector('[role="status"]').hidden = found;
    parentOptions.querySelector('.st-pw-gp-parent-matches').scrollTop = 0;
  });
  for (const option of parentMatches) {
    option.addEventListener('click', () => {
      parentSelect.value = option.dataset.pwParentValue;
      toggleParentPicker(false);
      parentSelect.dispatchEvent(new Event('change'));
    });
  }
  sameNameToggle?.addEventListener('click', () => {
    if (!sameNameChips) return;
    const collapsed = sameNameChips.hidden = !sameNameChips.hidden;
    sameNameToggle.setAttribute('aria-expanded', String(!collapsed));
    sameNameToggle.setAttribute('aria-label', collapsed ? '展开同名建议' : '收起同名建议');
  });

  parentSelect?.addEventListener('change', () => {
    const isCustom = parentSelect.value === '__custom_parent__';
    customParentInput?.classList.toggle('st-pw-hidden', !isCustom);
    customParentInput?.classList.remove('st-pw-input-invalid');
    nameErrEl?.classList.add('st-pw-hidden');
    syncParentPicker();
    if (isCustom) {
      customParentInput?.focus();
    } else if (nameInput) {
      nameInput.placeholder = parentSelect.value
        ? `在「${parentSelect.value}」下输入子分组名称…`
        : '输入分组名称（支持 大类/子组）';
    }
  });

  quickNewParentBtn?.addEventListener('click', () => {
    if (!parentSelect) return;
    parentSelect.value = '__custom_parent__';
    toggleParentPicker(false);
    parentSelect.dispatchEvent(new Event('change'));
  });

  customParentInput?.addEventListener('input', () => {
    customParentInput.classList.remove('st-pw-input-invalid');
    nameErrEl?.classList.add('st-pw-hidden');
  });

  customParentInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (nameInput && !nameInput.value.trim()) {
        nameInput.focus();
      } else {
        confirmBtn?.click();
      }
    }
  });

  modal.querySelectorAll('.st-pw-gp-samename-chip[data-samename]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const targetSameName = chip.getAttribute('data-samename') || '';
      if (!targetSameName) return;
      const bucket = sameNameBuckets.find((b) => b.keyLower === targetSameName.toLowerCase());
      if (nameInput) {
        nameInput.value = targetSameName;
        nameInput.classList.remove('st-pw-input-invalid');
        nameErrEl?.classList.add('st-pw-hidden');
      }
      if (bucket) {
        checkedSet.clear();
        for (const m of bucket.members) {
          checkedSet.add(m.avatarId);
        }
        renderListItems();
      }
    });
  });

  modal.querySelector('.st-pw-gp-auto-all-samename')?.addEventListener('click', () => {
    settings.autoGroupSameName = true;
    const { groupCount, memberCount } = materializeAllSameNameGroups(personas);
    const settingsChk = document.querySelector('#st_pw_auto_group_samename');
    if (settingsChk) settingsChk.checked = true;
    closeModal();
    refreshAllViews();
    if (groupCount > 0) {
      globalThis.toastr?.success?.(
        `已按同名自动创建/归并 ${groupCount} 个分组（共整理 ${memberCount} 个同名 User）`
      );
    }
  });

  modal.querySelector('.st-pw-gp-switch-members')?.addEventListener('click', () => {
    openGroupMemberPickerModal({
      mode: 'edit_group',
      targetName: cleanTarget,
      draftParent: parentSelect ? parentSelect.value : '',
      draftCustomParent: customParentInput ? customParentInput.value : '',
      draftGroupName: nameInput ? nameInput.value : initialGroupName,
      onSaved,
    });
  });

  function resolveValidatedGroupFullName() {
    if (parentSelect?.value === '__custom_parent__') {
      const typedParent = String(customParentInput?.value || '').replaceAll('/', '·').trim();
      if (!typedParent) {
        if (nameErrEl) {
          nameErrEl.textContent = '请先输入新上级大类名称（若不需要大类，可将下拉框切回「无」）';
          nameErrEl.classList.remove('st-pw-hidden');
        }
        customParentInput?.classList.add('st-pw-input-invalid');
        customParentInput?.focus();
        globalThis.toastr?.warning?.('请先输入新上级大类名称');
        return null;
      }
    }
    const rawChildOrFull = String(nameInput?.value || '').trim();
    if (!rawChildOrFull) {
      if (nameErrEl) {
        nameErrEl.textContent = '请先填写分组名称';
        nameErrEl.classList.remove('st-pw-hidden');
      }
      nameInput?.classList.add('st-pw-input-invalid');
      nameInput?.focus();
      globalThis.toastr?.warning?.('请先输入分组名称');
      return null;
    }
    let chosenParent = '';
    if (parentSelect) {
      if (parentSelect.value === '__custom_parent__') {
        chosenParent = String(customParentInput?.value || '').replaceAll('/', '·').trim();
      } else {
        chosenParent = String(parentSelect.value || '').trim();
      }
    }
    const combinedRaw = chosenParent
      ? `${chosenParent}/${rawChildOrFull.replaceAll('/', '·').trim()}`
      : rawChildOrFull;
    const normalized = normalizeSingleGroupPath(combinedRaw);
    return normalized || null;
  }

  function getFilteredPersonas() {
    const q = searchQuery.trim().toLowerCase();
    return personas.filter((p) => {
      if (activeTab === 'checked' && !checkedSet.has(p.avatarId)) return false;
      if (activeTab === 'ungrouped' && getProfileGroups(p.meta).length > 0) return false;
      if (activeTab === 'fav' && !p.meta.favorite) return false;
      return matchesSearch(p, q);
    });
  }

  function syncCountsAndFooter() {
    const count = checkedSet.size;
    if (selectVisibleBtn) {
      const allSelected = lastVisibleIds.length > 0 && lastVisibleIds.every(id => checkedSet.has(id));
      selectVisibleBtn.disabled = !lastVisibleIds.length;
      selectVisibleBtn.textContent = allSelected ? '取消全选' : '全选';
      selectVisibleBtn.setAttribute('aria-pressed', String(allSelected));
    }
    modal.querySelectorAll('.st-pw-gp-count-num, .st-pw-gp-tab-checked-num').forEach((el) => {
      el.textContent = String(count);
    });
    modal.querySelectorAll('[data-gp-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-gp-tab') === activeTab);
    });
    if (confirmBtn) {
      if (isCreate) {
        confirmBtn.innerHTML =
          count > 0
            ? `创建分组（${count} 人）`
            : '创建空分组';
      } else if (isMetaOnly) {
        confirmBtn.innerHTML = `<i class="fa-solid fa-check"></i> 保存修改`;
      } else if (isEditGroup) {
        confirmBtn.innerHTML = `<i class="fa-solid fa-check"></i> 保存修改 (${count})`;
      } else {
        confirmBtn.innerHTML = `<i class="fa-solid fa-check"></i> 保存成员 (${count})`;
      }
    }
  }

  function renderListItems() {
    const visible = listEl ? getFilteredPersonas() : [];
    lastVisibleIds = visible.map((p) => p.avatarId);
    syncCountsAndFooter();
    if (!listEl) return;

    if (visible.length === 0) {
      listEl.innerHTML = `<div class="st-pw-empty-state">${
        searchQuery.trim()
          ? '没有匹配当前搜索词的 User，试试换个关键词'
          : activeTab === 'checked'
            ? '暂未勾选任何 User，切回「全部」点击任意行即可多选'
            : '当前筛选下暂无 User'
      }</div>`;
      return;
    }

    listEl.innerHTML = visible
      .map((p) => {
        const checked = checkedSet.has(p.avatarId);
        const fallbackAvatarUrl = resolvePersonaDirectAvatarUrl(p.avatarId);
        const groups = getProfileGroups(p.meta);
        const otherGroups =
          isEditGroup && cleanTarget ? groups.filter((g) => g !== cleanTarget) : groups;
        const shownGroups = otherGroups.slice(0, 2);
        const restGroupCount = otherGroups.length - shownGroups.length;
        const groupBadgesHtml =
          shownGroups
            .map(
              (g) =>
                `<span data-stn-part="badge" class="st-pw-tiny-tag">${isEditGroup ? `也在:${sanitizeHtml(g)}` : sanitizeHtml(g)}</span>`
            )
            .join('') +
          (restGroupCount > 0
            ? `<span data-stn-part="badge" class="st-pw-tiny-tag" title="${escapeAttr(otherGroups.join(' / '))}">+${restGroupCount}组</span>`
            : '');

        const charCount = p.meta.boundCharacters?.length || 0;
        const subParts = [];
        subParts.push(
          p.lorebook
            ? `<span class="st-pw-item-book">${sanitizeHtml(p.lorebook)}</span>`
            : `<span class="st-pw-muted">未绑书</span>`
        );
        if (charCount > 0) {
          subParts.push(
            `<span>· 绑${charCount}卡${charCount === 1 ? `(${sanitizeHtml(p.meta.boundCharacters[0])})` : ''}</span>`
          );
        }
        if (p.meta.tags?.length) {
          subParts.push(`<span class="st-pw-muted">· #${sanitizeHtml(p.meta.tags.slice(0, 2).join(' #'))}</span>`);
        }

        return `
          <div class="st-pw-gp-item ${checked ? 'is-checked' : ''}" data-avatar-id="${escapeAttr(p.avatarId)}">
            <input data-stn-part="check" type="checkbox" class="st-pw-gp-check" data-avatar-id="${escapeAttr(p.avatarId)}" ${checked ? 'checked' : ''} aria-label="勾选 ${escapeAttr(p.name)}" />
            <img class="st-pw-item-avatar st-pw-gp-avatar b-loaded loaded" src="${escapeAttr(p.avatarUrl)}" data-real-src="${escapeAttr(p.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${escapeAttr(p.avatarId)}" data-fallback-src="${escapeAttr(fallbackAvatarUrl)}" decoding="async" alt="" />
            <div class="st-pw-item-main">
              <div class="st-pw-item-title-line">
                <span class="st-pw-item-name">${sanitizeHtml(p.name)}</span>
                ${p.isActive ? `<span data-stn-part="badge" class="st-pw-tiny-tag">当前</span>` : ''}
                ${groupBadgesHtml}
              </div>
              <div class="st-pw-item-sub-line">
                ${subParts.join(' ')}
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    bindAvatarErrorFallback(listEl);
  }

  function toggleOneInPlace(avatarId, nextState, shiftKey = false) {
    if (!avatarId || !listEl) return;
    const shouldCheck = typeof nextState === 'boolean' ? nextState : !checkedSet.has(avatarId);

    if (shiftKey && lastClickedId && lastClickedId !== avatarId) {
      const idxA = lastVisibleIds.indexOf(lastClickedId);
      const idxB = lastVisibleIds.indexOf(avatarId);
      if (idxA !== -1 && idxB !== -1) {
        const [start, end] = idxA < idxB ? [idxA, idxB] : [idxB, idxA];
        for (let i = start; i <= end; i++) {
          const rid = lastVisibleIds[i];
          if (shouldCheck) checkedSet.add(rid);
          else checkedSet.delete(rid);
        }
      } else {
        if (shouldCheck) checkedSet.add(avatarId);
        else checkedSet.delete(avatarId);
      }
    } else {
      if (shouldCheck) checkedSet.add(avatarId);
      else checkedSet.delete(avatarId);
    }
    lastClickedId = avatarId;

    // 若当前在「已选」标签页取消勾选，重绘列表；否则原地更新 DOM 属性，0 滚动跳动
    if (activeTab === 'checked' && !shouldCheck) {
      const prevScroll = listEl.scrollTop;
      renderListItems();
      listEl.scrollTop = prevScroll;
      return;
    }

    listEl.querySelectorAll('.st-pw-gp-item').forEach((row) => {
      const rid = row.getAttribute('data-avatar-id');
      const isChk = checkedSet.has(rid);
      row.classList.toggle('is-checked', isChk);
      const cb = row.querySelector('.st-pw-gp-check');
      if (cb && cb.checked !== isChk) cb.checked = isChk;
    });
    syncCountsAndFooter();
  }

  const closeModal = () => {
    modal.classList.add('st-pw-hidden');
  };

  modal.querySelector('.st-pw-gp-close-btn')?.addEventListener('click', closeModal);
  modal.querySelector('.st-pw-gp-cancel-btn')?.addEventListener('click', closeModal);

  nameInput?.addEventListener('input', () => {
    nameErrEl?.classList.add('st-pw-hidden');
    nameInput.classList.remove('st-pw-input-invalid');
  });

  nameInput?.addEventListener('keydown', (e) => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (isCreate && checkedSet.size === 0 && searchInput) {
        searchInput.focus();
      } else {
        confirmBtn?.click();
      }
    }
  });

  bindSearchInput(searchInput, value => {
    searchQuery = value;
    searchClearBtn?.classList.toggle('st-pw-hidden', !searchQuery);
    if (listEl) listEl.scrollTop = 0;
    renderListItems();
  });

  searchClearBtn?.addEventListener('click', () => {
    if (!searchInput) return;
    searchInput.value = '';
    searchInput.dispatchEvent(new Event('input'));
    searchInput.focus();
  });

  modal.querySelectorAll('[data-gp-tab]').forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      const nextTab = tabBtn.getAttribute('data-gp-tab') || 'all';
      if (activeTab === nextTab) return;
      activeTab = nextTab;
      if (listEl) listEl.scrollTop = 0;
      renderListItems();
    });
  });

  selectVisibleBtn?.addEventListener('click', () => {
    const turnOff = lastVisibleIds.length > 0 && lastVisibleIds.every(id => checkedSet.has(id));
    for (const id of lastVisibleIds) {
      if (turnOff) checkedSet.delete(id);
      else checkedSet.add(id);
    }
    if (activeTab === 'checked' && turnOff) {
      renderListItems();
      return;
    }
    listEl?.querySelectorAll('.st-pw-gp-item').forEach(row => {
      const selected = checkedSet.has(row.dataset.avatarId);
      row.classList.toggle('is-checked', selected);
      const checkbox = row.querySelector('.st-pw-gp-check');
      if (checkbox) checkbox.checked = selected;
    });
    syncCountsAndFooter();
  });

  listEl?.addEventListener('click', (e) => {
    const row = e.target.closest('.st-pw-gp-item');
    if (!row) return;
    const avatarId = row.getAttribute('data-avatar-id');
    if (!avatarId) return;
    if (e.target.classList.contains('st-pw-gp-check')) {
      toggleOneInPlace(avatarId, e.target.checked, Boolean(e.shiftKey));
    } else {
      e.preventDefault();
      toggleOneInPlace(avatarId, !checkedSet.has(avatarId), Boolean(e.shiftKey));
    }
  });

  confirmBtn?.addEventListener('click', async () => {
    if (isCreate) {
      const rawName = resolveValidatedGroupFullName();
      if (!rawName) return;

      if (!settings.groups.includes(rawName)) {
        settings.groups.push(rawName);
      }
      for (const id of checkedSet) {
        addProfileToGroup(ensureProfileMeta(id), rawName);
      }
      const spNew = splitGroupPath(rawName);
      if (Array.isArray(settings.excludedAutoSameNames)) {
        const lowerSet = new Set([
          rawName.toLowerCase(),
          (spNew.child || spNew.fullName).toLowerCase(),
        ]);
        settings.excludedAutoSameNames = settings.excludedAutoSameNames.filter(
          (x) => !lowerSet.has(String(x || '').trim().toLowerCase())
        );
      }
      state.batchAssignTarget = null;
      if (spNew.isSubgroup) {
        state.collapsedSections.delete(`gparent:${spNew.parent}`);
      }
      state.collapsedSections.delete(`group:${rawName}`);
      syncCollapsedSectionsToSettings();
      invalidateRenderedHtmlCache();
      saveSettings();
      closeModal();
      refreshAllViews();
      onSaved?.(rawName, [...checkedSet]);
      globalThis.toastr?.success?.(
        checkedSet.size > 0
          ? `已创建分组「${rawName}」并加入 ${checkedSet.size} 个 User`
          : `已创建分组「${rawName}」`
      );
      return;
    }

    if (isMetaOnly && cleanTarget) {
      const nextFullName = resolveValidatedGroupFullName();
      if (!nextFullName) return;
      if (nextFullName === cleanTarget) {
        closeModal();
        return;
      }
      applyGroupPathRenames(new Map([[cleanTarget, nextFullName]]));
      const spNew = splitGroupPath(nextFullName);
      state.batchAssignTarget = null;
      syncCollapsedSectionsToSettings();
      invalidateRenderedHtmlCache();
      saveSettings();
      closeModal();
      refreshAllViews();
      onSaved?.(nextFullName, [...checkedSet]);
      globalThis.toastr?.success?.(
        !spOld.isSubgroup && spNew.isSubgroup
          ? `已将「${cleanTarget}」归入大类「${spNew.parent}」`
          : spOld.isSubgroup && !spNew.isSubgroup
            ? `已将「${nextFullName}」移出大类，恢复为一级分组`
            : `已更新分组为「${nextFullName}」`
      );
      return;
    }

    if (isEditGroup && cleanTarget) {
      const nextFullName = resolveValidatedGroupFullName();
      if (!nextFullName) return;
      if (nextFullName !== cleanTarget) {
        applyGroupPathRenames(new Map([[cleanTarget, nextFullName]]));
      } else if (!settings.groups.includes(nextFullName)) {
        settings.groups.push(nextFullName);
      }
      for (const p of personas) {
        const meta = ensureProfileMeta(p.avatarId);
        const wasInOld = initialChecked.has(p.avatarId);
        if (checkedSet.has(p.avatarId)) {
          addProfileToGroup(meta, nextFullName);
        } else if (nextFullName === cleanTarget || wasInOld) {
          removeProfileFromGroup(meta, nextFullName);
        }
      }
      const spNew = splitGroupPath(nextFullName);
      state.batchAssignTarget = null;
      if (spNew.isSubgroup) {
        state.collapsedSections.delete(`gparent:${spNew.parent}`);
      }
      state.collapsedSections.delete(`group:${nextFullName}`);
      syncCollapsedSectionsToSettings();
      invalidateRenderedHtmlCache();
      saveSettings();
      closeModal();
      refreshAllViews();
      onSaved?.(nextFullName, [...checkedSet]);
      globalThis.toastr?.success?.(`已保存分组「${nextFullName}」（共 ${checkedSet.size} 人）`);
      return;
    }

    if (isChar && cleanTarget) {
      confirmBtn.disabled = true;
      for (const p of personas) {
        const wasIn = initialChecked.has(p.avatarId);
        const nowIn = checkedSet.has(p.avatarId);
        if (!wasIn && nowIn) {
          await bindPersonaToCharacter(p.avatarId, cleanTarget, { skipRefresh: true });
        } else if (wasIn && !nowIn) {
          await unbindPersonaFromCharacter(p.avatarId, cleanTarget, { skipRefresh: true });
        }
      }
      state.batchAssignTarget = null;
      state.collapsedSections.delete(`char:${cleanTarget}`);
      syncCollapsedSectionsToSettings();
      invalidateRenderedHtmlCache();
      saveSettings();
      closeModal();
      refreshAllViews();
      onSaved?.(cleanTarget, [...checkedSet]);
      globalThis.toastr?.success?.(`已更新角色「${cleanTarget}」绑定的 User（共 ${checkedSet.size} 人）`);
    }
  });

  renderListItems();
  requestAnimationFrame(() => {
    if (!dialog?.isConnected || modal.classList.contains('st-pw-hidden')) return;
    if (matchMedia('(pointer: coarse)').matches) {
      dialog.querySelector('.st-pw-gp-close-btn')?.focus({ preventScroll: true });
      return;
    }
    if (isCustomParentSelected && customParentInput) {
      customParentInput.focus({ preventScroll: true });
    } else if ((isCreate || isMetaOnly) && nameInput) {
      nameInput.focus({ preventScroll: true });
    } else if (searchInput) {
      searchInput.focus({ preventScroll: true });
    }
  });
}

/**
 * 打开「编辑一级大类文件夹」弹窗：支持修改大类名称，并可勾选已有独立分组一键并入此大类（或取消勾选将子组移回一级）
 */
function openParentCategoryEditModal(oldParent) {
  const cleanOldParent = String(oldParent || '').trim();
  if (!cleanOldParent) return;

  const personas = getHostPersonas();
  const { customGroups } = buildUnifiedPersonaGroups(personas);
  const parentSubCount = new Map();
  for (const g of customGroups) {
    const sp = splitGroupPath(g.name);
    if (sp.isSubgroup) {
      parentSubCount.set(sp.parent, (parentSubCount.get(sp.parent) || 0) + 1);
    }
  }

  const currentChildren = customGroups.filter((g) => {
    const sp = splitGroupPath(g.name);
    return sp.isSubgroup && sp.parent === cleanOldParent;
  });
  const standaloneCandidates = customGroups.filter((g) => {
    const sp = splitGroupPath(g.name);
    return !sp.isSubgroup && g.name !== cleanOldParent && !(parentSubCount.get(g.name) > 0);
  });

  const allFolderItems = [
    ...currentChildren.map((g) => ({
      fullName: g.name,
      displayName: splitGroupPath(g.name).child,
      memberCount: g.members.length,
      wasChild: true,
    })),
    ...standaloneCandidates.map((g) => ({
      fullName: g.name,
      displayName: g.name,
      memberCount: g.members.length,
      wasChild: false,
    })),
  ];

  const selectedFolderSet = new Set(currentChildren.map((g) => g.name));

  let modal = document.querySelector('#st_pw_group_member_modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'st_pw_group_member_modal';
    modal.dataset.stnPart = 'overlay';
    modal.className = 'st-pw-modal-backdrop st-pw-group-picker-backdrop';
    document.body.appendChild(modal);
  }
  bindModalBackdropEvents(modal);
  modal.classList.remove('st-pw-hidden');

  inheritEmbeddedWardrobePalette(modal);
  const headerTitle = `编辑大类文件夹「${cleanOldParent}」`;
  modal.innerHTML = `
    <div data-stn-part="dialog" data-stn-dialog="picker" class="st-pw-group-picker-dialog" role="dialog" aria-modal="true" aria-label="${escapeAttr(headerTitle)}">
      <div class="st-pw-modal-header">
        <div class="st-pw-header-left">
          <span class="st-pw-modal-title">${sanitizeHtml(headerTitle)}</span>
        </div>
        <div class="st-pw-modal-header-actions">
          <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-gp-close-btn" title="关闭"><i class="fa-solid fa-xmark"></i> 关闭</button>
        </div>
      </div>

      <div class="st-pw-gp-controls">
        <div class="st-pw-gp-name-wrap">
          <div class="st-pw-gp-field-head">
            <span class="st-pw-gp-field-label">大类文件夹名称</span>
          </div>
          <input type="text" id="st_pw_parent_edit_name" class="text_pole st-pw-gp-name-input" value="${escapeAttr(cleanOldParent)}" placeholder="输入大类名称…" autocomplete="off" />
          <div class="st-pw-gp-name-err st-pw-hidden">请先填写大类名称</div>
        </div>
        <div class="st-pw-gp-subhint">
          勾选下方已有独立分组可一键并入此大类；取消勾选现有子分组可将其移回一级独立分组。
        </div>
      </div>

      <div class="st-pw-gp-list">
        ${
          allFolderItems.length === 0
            ? `<div class="st-pw-empty-state">暂无可调整的子分组或独立分组</div>`
            : allFolderItems
                .map((item) => {
                  const checked = selectedFolderSet.has(item.fullName);
                  return `
                    <div data-stn-frame="card" class="st-pw-gp-item ${checked ? 'is-checked' : ''}" data-folder-name="${escapeAttr(item.fullName)}">
                      <input data-stn-part="check" type="checkbox" class="st-pw-gp-check" data-folder-name="${escapeAttr(item.fullName)}" ${checked ? 'checked' : ''} />
                      <div class="st-pw-item-main">
                        <div class="st-pw-item-title-line">
                          <i class="fa-${item.wasChild ? 'solid fa-folder-tree' : 'regular fa-folder'}" style="opacity:0.8;"></i>
                          <span class="st-pw-item-name">${sanitizeHtml(item.displayName)}</span>
                          <span data-stn-part="badge" class="st-pw-tiny-tag">${item.memberCount} 人</span>
                          <span data-stn-part="badge" class="st-pw-tiny-tag">${item.wasChild ? '当前子组' : '独立分组'}</span>
                        </div>
                      </div>
                    </div>
                  `;
                })
                .join('')
        }
      </div>

      <div class="st-pw-gp-footer">
        <span class="st-pw-gp-selected-summary">归入此大类：<strong class="st-pw-gp-count-num">${selectedFolderSet.size}</strong> 个子分组</span>
        <div class="st-pw-gp-footer-btns">
          <button data-stn-action="secondary" type="button" class="menu_button st-pw-gp-cancel-btn">取消</button>
          <button data-stn-intent="save" type="button" class="menu_button st-pw-primary-btn st-pw-gp-confirm-btn"><i class="fa-solid fa-check"></i> 保存修改</button>
        </div>
      </div>
    </div>
  `;

  const closeModal = () => modal.classList.add('st-pw-hidden');
  modal.querySelector('.st-pw-gp-close-btn')?.addEventListener('click', closeModal);
  modal.querySelector('.st-pw-gp-cancel-btn')?.addEventListener('click', closeModal);

  const parentInput = modal.querySelector('#st_pw_parent_edit_name');
  const errEl = modal.querySelector('.st-pw-gp-name-err');
  const listEl = modal.querySelector('.st-pw-gp-list');
  const countEl = modal.querySelector('.st-pw-gp-count-num');

  parentInput?.addEventListener('input', () => {
    parentInput.classList.remove('st-pw-input-invalid');
    errEl?.classList.add('st-pw-hidden');
  });

  listEl?.addEventListener('click', (e) => {
    const row = e.target.closest('.st-pw-gp-item');
    if (!row) return;
    const fName = row.getAttribute('data-folder-name');
    if (!fName) return;
    const shouldCheck = e.target.classList.contains('st-pw-gp-check')
      ? e.target.checked
      : !selectedFolderSet.has(fName);
    if (!e.target.classList.contains('st-pw-gp-check')) e.preventDefault();
    if (shouldCheck) selectedFolderSet.add(fName);
    else selectedFolderSet.delete(fName);
    row.classList.toggle('is-checked', shouldCheck);
    const cb = row.querySelector('.st-pw-gp-check');
    if (cb) cb.checked = shouldCheck;
    if (countEl) countEl.textContent = String(selectedFolderSet.size);
  });

  modal.querySelector('.st-pw-gp-confirm-btn')?.addEventListener('click', () => {
    const newParent = String(parentInput?.value || '').replaceAll('/', '·').trim();
    if (!newParent) {
      errEl?.classList.remove('st-pw-hidden');
      parentInput?.classList.add('st-pw-input-invalid');
      parentInput?.focus();
      globalThis.toastr?.warning?.('请填写大类名称');
      return;
    }

    const renameMap = new Map();
    if (newParent !== cleanOldParent) {
      const settings = getSettings();
      const hasDirect =
        (settings.groups || []).includes(cleanOldParent) ||
        Object.values(settings.profiles || {}).some((prof) =>
          getProfileGroups(prof).includes(cleanOldParent)
        );
      if (hasDirect) {
        renameMap.set(cleanOldParent, newParent);
      }
    }

    for (const item of allFolderItems) {
      const isChecked = selectedFolderSet.has(item.fullName);
      if (item.wasChild) {
        const nextPath = isChecked ? `${newParent}/${item.displayName}` : item.displayName;
        if (nextPath !== item.fullName) {
          renameMap.set(item.fullName, nextPath);
        }
      } else if (isChecked) {
        renameMap.set(item.fullName, `${newParent}/${item.displayName}`);
      }
    }

    if (renameMap.size > 0) {
      applyGroupPathRenames(renameMap);
    }
    if (state.activeFilter === `gparent:${cleanOldParent}`) {
      state.activeFilter = selectedFolderSet.size > 0 ? `gparent:${newParent}` : 'all';
    }
    state.collapsedSections.delete(`gparent:${newParent}`);
    syncCollapsedSectionsToSettings();
    invalidateRenderedHtmlCache();
    saveSettings();
    closeModal();
    refreshAllViews();
    globalThis.toastr?.success?.(`已保存大类「${newParent}」（共 ${selectedFolderSet.size} 个子分组）`);
  });

  requestAnimationFrame(() => {
    parentInput?.focus({ preventScroll: true });
  });
}

function renderRightBlockToggleHtml(blockId, titleText, summaryText = '', collapsed = isRightBlockCollapsed(blockId)) {
  return `
    <button type="button" data-stn-part="fold-trigger" class="st-pw-right-block-toggle" data-block-id="${escapeAttr(blockId)}" aria-expanded="${!collapsed}" title="点击折叠或展开此栏">
      <i class="fa-solid fa-chevron-${collapsed ? 'right' : 'down'} st-pw-folder-arrow"></i>
      <span class="st-pw-block-title">${sanitizeHtml(titleText)}</span>
      ${
        collapsed && summaryText
          ? `<span data-stn-part="badge" class="st-pw-block-summary-pill">${sanitizeHtml(summaryText)}</span>`
          : ''
      }
    </button>
  `;
}

function renderBoundCharacterChipsHtml(persona, unboundHostChars, currentCharName = '', compact = false) {
  const rawList = Array.isArray(persona?.meta?.boundCharacters) ? persona.meta.boundCharacters : [];
  const curLower = String(currentCharName || '').toLowerCase();
  const sortedBound = [...rawList].sort((a, b) => {
    const aCur = curLower && a.toLowerCase() === curLower;
    const bCur = curLower && b.toLowerCase() === curLower;
    if (aCur !== bCur) return aCur ? -1 : 1;
    return 0;
  });

  const totalCount = sortedBound.length;
  const isExpanded = state.expandedBoundCharsForAvatar.has(persona.avatarId);
  const shouldCollapse = totalCount > COLLAPSE_CHAR_CHIPS_THRESHOLD && !isExpanded;
  const visibleChars = shouldCollapse
    ? sortedBound.slice(0, COLLAPSE_CHAR_CHIPS_THRESHOLD)
    : sortedBound;

  return `
    <div class="st-pw-char-chips-row">
      ${
        totalCount === 0
          ? `<span class="st-pw-muted" style="font-size:0.82rem;">未绑定角色</span>`
          : visibleChars
              .map(
                (cName) => `
                  <span data-stn-part="badge" class="st-pw-char-chip">
                    <span class="st-pw-char-chip-jump" data-char="${escapeAttr(cName)}" title="点击在左侧筛选该角色组下的所有 User">${sanitizeHtml(cName)}</span>
                    <button data-stn-intent="remove" data-stn-part="icon" type="button" class="st-pw-chip-remove" data-char="${escapeAttr(cName)}" title="移出该角色组">×</button>
                  </span>
                `
              )
              .join('')
      }
      ${
        totalCount > COLLAPSE_CHAR_CHIPS_THRESHOLD
          ? `
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-toggle-all-bound-chars" data-avatar-id="${escapeAttr(persona.avatarId)}">
              ${shouldCollapse ? `展开全部 ${totalCount} 个 ▾` : `收起 (${totalCount}) ▴`}
            </button>
          `
          : ''
      }
      ${
        totalCount >= 2
          ? `
            <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-clear-persona-chars-btn" data-avatar-id="${escapeAttr(persona.avatarId)}" title="一键清空此 User 绑定的全部角色卡">
              清空绑定 (${totalCount})
            </button>
          `
          : ''
      }
      ${compact ? `<button data-stn-intent="add" type="button" class="st-pw-pick-detail-character st-pw-picker-trigger" aria-label="选择角色卡加入该角色组"><span>+ 选择角色卡加入该角色组</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>
        <template class="st-pw-detail-character-options">
          ${unboundHostChars.map(c => `<option value="${escapeAttr(c.name)}">${sanitizeHtml(c.name)}</option>`).join('')}
          <option value="__custom__">手动输入角色名…</option>
        </template>` : `<select data-stn-part="field" id="st_pw_bind_char_select" class="text_pole st-pw-char-add-select">
        <option value="">+ 选择角色卡加入该角色组…</option>
        ${unboundHostChars
          .map((c) => `<option value="${escapeAttr(c.name)}">${sanitizeHtml(c.name)}</option>`)
          .join('')}
        <option value="__custom__">手动输入角色名…</option>
      </select>`}
    </div>
  `;
}

function renderUsageStatsBlockHtml(persona, collapsed = isRightBlockCollapsed('right:stats'), compact = false) {
  const stats = getPersonaUsageSummary(persona.avatarId);
  const collapsedSummary = `${stats.charCount}角 · ${stats.chatCount}档 · ${formatDurationShort(stats.durationMs)}`;
  return `
    <div class="st-pw-block ${collapsed ? 'is-block-collapsed' : ''}">
      <div class="st-pw-block-header">
        ${renderRightBlockToggleHtml('right:stats', '使用足迹统计', collapsedSummary, collapsed)}
        <div class="st-pw-inline-header-btns">

          ${
            !compact && !collapsed && stats.byCharacter.length > 0
              ? `
                <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-toggle-stats-detail-btn">
                  ${state.showStatsDetail ? '收起明细' : '角色明细'}
                </button>
              `
              : ''
          }
          ${
            !collapsed && (stats.chatCount > 0 || stats.durationMs > 0)
              ? `
                <button data-stn-intent="reset" type="button" class="menu_button st-pw-mini-btn st-pw-reset-user-stats-btn" title="清空此 User 的使用统计记录">
                  重置
                </button>
              `
              : ''
          }
        </div>
      </div>

      ${
        collapsed
          ? ''
          : `
            <div class="st-pw-stats-metrics-row">
              <div data-stn-part="subsection" class="st-pw-stat-cell">
                <span class="st-pw-stat-label">聊过角色卡</span>
                <strong class="st-pw-stat-val">${stats.charCount} <small>个</small></strong>
              </div>
              <div data-stn-part="subsection" class="st-pw-stat-cell">
                <span class="st-pw-stat-label">聊天档数</span>
                <strong class="st-pw-stat-val">${stats.chatCount} <small>个档</small></strong>
              </div>
              <div data-stn-part="subsection" class="st-pw-stat-cell">
                <span class="st-pw-stat-label">互动消息</span>
                <strong class="st-pw-stat-val">${stats.totalMsgs} <small>条</small></strong>
              </div>
              <div data-stn-part="subsection" class="st-pw-stat-cell">
                <span class="st-pw-stat-label">累计聊天时长</span>
                <strong class="st-pw-stat-val">${sanitizeHtml(formatDurationHuman(stats.durationMs))}</strong>
              </div>
            </div>

            ${
              !compact && state.showStatsDetail && stats.byCharacter.length > 0
                ? `
                  <div class="st-pw-compact-rows">
                    ${stats.byCharacter
                      .map(
                        (c) => `
                          <div class="st-pw-compact-row">
                            <span class="st-pw-row-main-text"><strong>${sanitizeHtml(c.charName)}</strong></span>
                            <span class="st-pw-muted" style="font-size:0.8rem;">${c.chatCount} 个档 · ${c.userMsgs + c.aiMsgs} 条消息 · ${sanitizeHtml(formatDurationHuman(c.durationMs))}</span>
                          </div>
                        `
                      )
                      .join('')}
                  </div>
                `
                : ''
            }
          `
      }
    </div>
  `;
}

function renderPresetsAndCloneBlockHtml(persona, collapsed = isRightBlockCollapsed('right:presets')) {
  const meta = persona.meta;
  const presets = Array.isArray(meta.presets) ? meta.presets : [];
  return `
    <div class="st-pw-block ${collapsed ? 'is-block-collapsed' : ''}">
      <div class="st-pw-block-header">
        ${renderRightBlockToggleHtml('right:presets', '变体与状态快照', `${presets.length} 套快照`, collapsed)}
        ${collapsed ? '' : `        <div class="st-pw-inline-header-btns">
          <button data-stn-intent="save" type="button" class="menu_button st-pw-mini-btn st-pw-save-preset-btn" title="将当前人设描述、主世界书及条目开关、附加书与随身设定保存为一套状态快照">
            + 存快照
          </button>
          <button data-stn-intent="copy" type="button" class="menu_button st-pw-mini-btn st-pw-clone-variant-btn" title="完整克隆此 User（连带头像、描述、世界书、随身设定、所属角色组/自定义组及快照）">
            <i class="fa-solid fa-copy"></i> 克隆变体
          </button>
        </div>`}
      </div>
      ${
        collapsed
          ? ''
          : presets.length === 0
            ? `<div class="st-pw-muted-hint">可保存多套「人设描述 + 主世界书条目开关 + 附加书 + 随身设定」状态快照（如日常态/战斗态/IF线）。</div>`
            : `
              <div class="st-pw-compact-rows">
                ${presets
                  .map((pr) => {
                    const isCurrentPreset = meta.activePresetId === pr.id;
                    const ebCount = Array.isArray(pr.extraWorldbooks)
                      ? pr.extraWorldbooks.filter((b) => b.enabled).length
                      : 0;
                    const trCount = Array.isArray(pr.traits)
                      ? pr.traits.filter((t) => t.enabled).length
                      : 0;
                    const entryCount =
                      pr.primaryEntryStates && typeof pr.primaryEntryStates === 'object'
                        ? Object.values(pr.primaryEntryStates).filter((s) => s && !s.disable).length
                        : null;
                    const summaryParts = [
                      pr.lorebook
                        ? `${pr.lorebook}${entryCount !== null ? `(${entryCount}条开)` : ''}`
                        : '无主书',
                    ];
                    if (ebCount) summaryParts.push(`+${ebCount}书`);
                    if (trCount) summaryParts.push(`${trCount}设定`);
                    summaryParts.push(`${String(pr.description || '').length}字`);

                    return `
                      <div class="st-pw-compact-row ${isCurrentPreset ? 'is-active-preset' : ''}" data-preset-id="${escapeAttr(pr.id)}">
                        <span data-stn-action="choice" aria-current="${isCurrentPreset}" class="st-pw-mode-tag ${isCurrentPreset ? 'is-constant' : 'is-keyword'} st-pw-apply-preset-btn" data-preset-id="${escapeAttr(pr.id)}" title="点击切换到此状态快照">
                          <span class="st-pw-dot"></span>${isCurrentPreset ? '当前快照' : '快照'}
                        </span>
                        <span class="st-pw-row-main-text st-pw-apply-preset-btn" data-preset-id="${escapeAttr(pr.id)}" title="点击切换到此状态快照">
                          <strong>${sanitizeHtml(pr.name)}</strong>
                          <small class="st-pw-muted"> · ${sanitizeHtml(summaryParts.join(' · '))}</small>
                        </span>
                        <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-apply-preset-btn" data-preset-id="${escapeAttr(pr.id)}" title="一键恢复此快照的描述、世界书条目开关与随身设定">
                          切换
                        </button>
                        <button data-stn-intent="save" type="button" class="menu_button st-pw-mini-btn st-pw-overwrite-preset-btn" data-preset-id="${escapeAttr(pr.id)}" title="用当前最新状态覆盖更新此快照">
                          更新
                        </button>
                        <button data-stn-action="tool" type="button" class="menu_button st-pw-mini-btn st-pw-preset-to-variant-btn" data-preset-id="${escapeAttr(pr.id)}" title="将此快照直接派生为一个新的独立 User 人设">
                          派生User
                        </button>
                        <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-delete-preset-btn" data-preset-id="${escapeAttr(pr.id)}" title="删除此快照">
                          <i class="fa-solid fa-xmark"></i>
                        </button>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            `
      }
    </div>
  `;
}

function renderPersonaDetailTagChips(tags) {
  return (tags || []).map(tag => `<span data-stn-part="badge" class="st-pw-persona-tag-chip">
    <span>${sanitizeHtml(tag)}</span><button data-stn-intent="remove" data-stn-part="icon" type="button" class="st-pw-remove-persona-tag" data-tag="${escapeAttr(tag)}"
      aria-label="${escapeAttr('移除标签 ' + tag)}">×</button></span>`).join('');
}

function renderSelectedPersonaDetail(persona, availableBooks, hostChars, currentCharName, settings, showAvatarRotation = false, compact = false) {
  const meta = persona.meta;
  const bookOptionsHtml = [
    `<option value="">— 未绑定 —</option>`,
    ...availableBooks.map(
      (b) =>
        `<option value="${escapeAttr(b)}" ${persona.lorebook === b ? 'selected' : ''}>${sanitizeHtml(b)}</option>`
    ),
  ].join('');

  const isCurrentCharBound =
    currentCharName &&
    meta.boundCharacters.some((c) => c.toLowerCase() === currentCharName.toLowerCase());

  const unboundHostChars = hostChars.filter(
    (c) => !meta.boundCharacters.some((bc) => bc.toLowerCase() === c.name.toLowerCase())
  );

  const collapsedBlock = id => compact ? !state.wardrobeExpandedBlocks?.has(id) : isRightBlockCollapsed(id);
  const bindingCollapsed = collapsedBlock('right:binding');
  const wbCollapsed = collapsedBlock('right:worldbooks');
  const traitsCollapsed = collapsedBlock('right:traits');
  const descCollapsed = isRightBlockCollapsed('right:desc');
  const enabledExtraCount = meta.extraWorldbooks.filter((b) => b.enabled).length;
  const enabledTraitCount = meta.traits.filter((t) => t.enabled).length;

  const draft = compact ? state.wardrobeDrafts.get(persona.avatarId) : null;
  const noteTab = Boolean(draft?.noteTab);
  const descText = draft?.desc ?? persona.description ?? '';
  const noteText = draft?.note ?? meta.note ?? '';
  const editor = `<section class="st-pw-profile-editor" data-persona="${escapeAttr(persona.avatarId)}">
    <div class="st-pw-profile-editor-top">
      <div data-stn-part="segments" class="st-pw-editor-tabs" role="group" aria-label="编辑内容">
        <button type="button" data-st-pw-editor-tab="description" aria-pressed="${!noteTab}">人设描述</button>
        <button type="button" data-st-pw-editor-tab="note" aria-pressed="${noteTab}">私密备注</button>
      </div>
      <div data-stn-part="tools" class="st-pw-editor-actions-inline">
        <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-open-weaver-btn" data-avatar-id="${escapeAttr(persona.avatarId)}" title="使用 AI 生成或润色此人设描述">AI 编织</button>
        <button data-stn-intent="save" type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存</button>
      </div>
    </div>
    <textarea id="st_pw_base_description" class="text_pole" rows="6" aria-label="人设描述" placeholder="发送给 AI 的基础人设描述…" ${noteTab ? 'hidden' : ''}>${sanitizeHtml(descText)}</textarea>
    <textarea id="st_pw_private_note" class="text_pole" rows="6" aria-label="私密备注" placeholder="仅自己可见，不发给 AI…" ${noteTab ? '' : 'hidden'}>${sanitizeHtml(noteText)}</textarea>
  </section>`;
  const stats = compact ? getPersonaUsageSummary(persona.avatarId) : null;
  const avatar = `<img class="st-pw-detail-avatar b-loaded loaded" src="${escapeAttr(persona.avatarUrl)}" data-real-src="${escapeAttr(persona.avatarUrl)}" data-no-lazy="1" data-loaded="true" data-avatar-id="${escapeAttr(persona.avatarId)}" data-fallback-src="${escapeAttr(resolvePersonaDirectAvatarUrl(persona.avatarId))}" decoding="async" alt="" />`;
  const rename = `<button data-stn-intent="rename" data-stn-part="icon" type="button" class="st-pw-rename-persona-btn${compact ? ' st-pw-quiet-icon' : ' menu_button'}"
    aria-label="重命名人设" title="重命名人设"><i class="fa-solid fa-pencil" aria-hidden="true"></i></button>`;
  const protectedPersona = persona.isActive || persona.avatarId === 'user-default.png' || persona.avatarId.startsWith('luker_dedicated__');
  const detailButton = (classes, icon, label, attrs = '', intent = '') => `<button type="button" class="${classes}" ${attrs}${intent ? ` data-stn-intent="${intent}"` : ' data-stn-action="tool"'}>
    <i class="fa-solid fa-${icon}" aria-hidden="true"></i><span>${label}</span></button>`;
  const changeAvatar = detailButton('st-pw-change-avatar-btn', 'camera', '更换头像', `data-avatar-id="${escapeAttr(persona.avatarId)}"`);
  const pool = compact && showAvatarRotation ? avatarRotation({ kind: 'persona', id: persona.avatarId }) : null;
  const poolHint = Array.isArray(pool?.images) && pool.images.length
    ? `${pool.enabled ? '已开启' : '未开启'} · ${pool.images.length} 张` : '添加轮换头像';
  const rotation = showAvatarRotation ? detailButton('st-pw-avatar-rotation-btn', 'images', '头像轮换',
    compact ? `title="${poolHint}" aria-description="${poolHint}"` : '') : '';
  const actions = detailButton('st-pw-export-persona-btn', 'file-export', '导出人设', `data-avatar-id="${escapeAttr(persona.avatarId)}"`, 'export')
    + detailButton('st-pw-copy-persona-file', 'clipboard', '复制文件名', `data-avatar-id="${escapeAttr(persona.avatarId)}"`, 'copy')
    + detailButton('st-pw-delete-persona-btn st-pw-danger', 'trash-can', '删除人设',
      `data-avatar-id="${escapeAttr(persona.avatarId)}" ${protectedPersona ? 'disabled title="当前使用中或受保护的人设不可删除"' : ''}`, 'delete');
  const switchUser = persona.isActive ? '<span data-stn-part="badge" class="st-pw-current-pill">当前使用中</span>'
    : `<button type="button" data-stn-action="primary" class="menu_button st-pw-primary-btn st-pw-detail-switch-btn" data-avatar-id="${escapeAttr(persona.avatarId)}">切换为此 User</button>`;
  const compactDetail = `
    <div class="st-pw-profile-top">
      <div class="st-pw-persona-detail-nav">
        <button type="button" data-stn-action="tool" class="st-pw-detail-back"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> 人设衣柜</button>
        ${renderWardrobeMenu('更多人设操作', changeAvatar + actions)}
      </div>
      <section class="st-pw-profile-hero">
        <div class="st-pw-avatar-stack">
          <button type="button" class="st-pw-change-avatar-btn st-pw-avatar-trigger st-pw-hero-avatar"
            data-avatar-id="${escapeAttr(persona.avatarId)}" aria-label="点击头像更换头像">
            ${avatar}<span data-stn-part="badge" class="st-pw-camera-mark" aria-hidden="true"><i class="fa-solid fa-camera"></i></span>
          </button>
          ${rotation}
        </div>
        <div class="st-pw-hero-info">
          <div class="st-pw-detail-name"><strong>${sanitizeHtml(persona.name)}</strong>${rename}</div>
          <div class="st-pw-hero-statline">已绑 ${meta.boundCharacters.length} 卡 · ${stats?.charCount ?? 0}角 / ${stats?.chatCount ?? 0}档</div>
          <div class="st-pw-hero-chips">
            ${renderCustomGroupChipsHtml(persona, settings, true)}
            <div class="st-pw-persona-tag-list">${renderPersonaDetailTagChips(meta.tags)}</div>
            <button data-stn-intent="add" type="button" class="st-pw-persona-add st-pw-persona-add-tag" aria-expanded="false">+ 标签</button>
          </div>
        </div>
        <input type="text" class="st-pw-persona-tag-input text_pole" hidden aria-label="添加标签" autocomplete="off"
          placeholder="输入标签，逗号分隔，如：古风，现代" />
        <div class="st-pw-hero-switch">${switchUser}</div>
      </section>
    </div>`;
  return `
    ${compact ? compactDetail : `
      <div class="st-pw-detail-top">
        <div class="st-pw-detail-user-row">
          ${avatar}
          <div class="st-pw-detail-user-info">
            <div class="st-pw-detail-name-line">
              <span class="st-pw-detail-name"><strong>${sanitizeHtml(persona.name)}</strong>${rename}</span>
              <span class="st-pw-mono-id">${sanitizeHtml(persona.avatarId)}</span>
              ${changeAvatar}${rotation}${actions}
            </div>
            <div class="st-pw-detail-meta-inputs">
              <input type="text" id="st_pw_detail_tags" class="text_pole" placeholder="标签 (逗号分隔)" value="${escapeAttr(meta.tags.join(', '))}" />
            </div>
            ${renderCustomGroupChipsHtml(persona, settings)}
          </div>
          <div>${switchUser}</div>
        </div>
      </div>`}

    ${compact ? editor + '<section data-stn-frame="card" class="st-pw-profile-settings">' : ''}

    <!-- 世界书绑定 -->
    <div class="st-pw-block st-pw-worldbook-block ${wbCollapsed ? 'is-block-collapsed' : ''}">
      <div class="st-pw-block-header">
        ${renderRightBlockToggleHtml(
          'right:worldbooks',
          '世界书绑定',
          `${persona.lorebook ? `主:${persona.lorebook}` : '未绑主书'}${enabledExtraCount ? ` · +${enabledExtraCount}书` : ''}`,
          wbCollapsed
        )}
      </div>
      ${
        wbCollapsed
          ? ''
          : `
            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">主世界书</span>
              ${compact ? `<button type="button" data-stn-part="field" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_primary_book_select" aria-label="选择主世界书"><span>${sanitizeHtml(persona.lorebook || '— 未绑定 —')}</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>` : ''}
              <select data-stn-part="field" id="st_pw_primary_book_select" class="text_pole st-pw-flex-select" ${compact ? 'hidden' : ''}>
                ${bookOptionsHtml}
              </select>
              <button type="button" data-stn-action="tool" class="menu_button st-pw-act-popup-book" data-book="${escapeAttr(persona.lorebook)}" ${!persona.lorebook ? 'disabled' : ''}>
                查看条目
              </button>
              <button type="button" data-stn-action="tool" class="menu_button st-pw-act-jump-book" data-book="${escapeAttr(persona.lorebook)}" ${!persona.lorebook ? 'disabled' : ''}>
                跳转编辑器
              </button>
            </div>

            <div class="st-pw-wb-bind-row">
              <span class="st-pw-field-label">附加书</span>
              ${compact ? `<button data-stn-intent="add" type="button" class="st-pw-picker-trigger st-pw-open-book-choice" data-book-select="st_pw_add_extra_book_select" aria-label="选择附加世界书"><span>添加额外关联世界书…</span><i class="fa-solid fa-chevron-down" aria-hidden="true"></i></button>` : ''}
              <select data-stn-part="field" id="st_pw_add_extra_book_select" class="text_pole st-pw-flex-select" ${compact ? 'hidden' : ''}>
                <option value="">添加额外关联世界书…</option>
                ${availableBooks
                  .filter((b) => b !== persona.lorebook && !meta.extraWorldbooks.some((eb) => eb.name === b))
                  .map((b) => `<option value="${escapeAttr(b)}">${sanitizeHtml(b)}</option>`)
                  .join('')}
              </select>
              <button data-stn-intent="add" type="button" id="st_pw_add_extra_book_btn" class="menu_button">添加</button>
            </div>

            ${
              meta.extraWorldbooks.length > 0
                ? `
                  <div class="st-pw-compact-rows">
                    ${meta.extraWorldbooks
                      .map(
                        (eb, idx) => `
                          <div class="st-pw-compact-row ${eb.enabled ? '' : 'is-disabled'}" data-idx="${idx}">
                            <input data-stn-part="check" type="checkbox" class="st-pw-toggle-extra-book" data-idx="${idx}" ${eb.enabled ? 'checked' : ''} />
                            <span class="st-pw-row-main-text">${sanitizeHtml(eb.name)}</span>
                            <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-popup-book" data-book="${escapeAttr(eb.name)}">条目</button>
                            <button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-act-jump-book" data-book="${escapeAttr(eb.name)}">跳转</button>
                            <button data-stn-intent="remove" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-remove-extra-book" data-idx="${idx}" title="移除"><i class="fa-solid fa-xmark"></i></button>
                          </div>
                        `
                      )
                      .join('')}
                  </div>
                `
                : ''
            }
          `
      }
    </div>

    <!-- 随身设定 -->
    <div class="st-pw-block ${traitsCollapsed ? 'is-block-collapsed' : ''}">
      <div class="st-pw-block-header">
        ${renderRightBlockToggleHtml(
          'right:traits',
          '随身设定',
          `${enabledTraitCount} / ${meta.traits.length} 启用`,
          traitsCollapsed
        )}
        ${
          traitsCollapsed
            ? ''
            : `<button data-stn-intent="add" type="button" id="st_pw_add_trait_btn" class="menu_button st-pw-mini-btn">+ 添加设定</button>`
        }
      </div>
      ${
        traitsCollapsed
          ? ''
          : meta.traits.length === 0
            ? `<div class="st-pw-muted-hint">可添加随该 User 独立开关的补充设定片段（支持常驻或关键词触发）。</div>`
            : `
              <div class="st-pw-compact-rows">
                ${meta.traits
                  .map((trait, idx) => {
                    const isExp = state.expandedTraitIdx === idx;
                    const isKw = trait.triggerMode === 'keyword';
                    return `
                      <div class="st-pw-trait-row ${trait.enabled ? '' : 'is-disabled'}" data-idx="${idx}">
                        <div class="st-pw-compact-row">
                          <input data-stn-part="check" type="checkbox" class="st-pw-trait-enable" data-idx="${idx}" ${trait.enabled ? 'checked' : ''} />
                          <button type="button" data-stn-action="choice" aria-pressed="${!isKw}" class="st-pw-mode-tag ${isKw ? 'is-keyword' : 'is-constant'} st-pw-trait-toggle-mode" data-idx="${idx}" title="点击切换常驻 / 关键词">
                            <span class="st-pw-dot"></span>${isKw ? '关键词' : '常驻'}
                          </button>
                          <span class="st-pw-row-main-text st-pw-trait-expand" data-idx="${idx}">
                            ${sanitizeHtml(trait.title || `设定 #${idx + 1}`)}
                            ${isKw && trait.keywords ? `<small class="st-pw-muted"> (${sanitizeHtml(trait.keywords)})</small>` : ''}
                          </span>
                          <button type="button" class="st-pw-icon-btn st-pw-trait-expand" data-idx="${idx}">
                            <i class="fa-solid fa-chevron-${isExp ? 'up' : 'down'}"></i>
                          </button>
                          <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-trait-delete" data-idx="${idx}" title="删除">
                            <i class="fa-solid fa-xmark"></i>
                          </button>
                        </div>
                        ${
                          isExp
                            ? `
                              <div class="st-pw-trait-editor">
                                <div class="st-pw-form-grid">
                                  <input type="text" class="text_pole st-pw-trait-title" data-idx="${idx}" placeholder="标题" value="${escapeAttr(trait.title)}" />
                                  <input type="text" class="text_pole st-pw-trait-keywords" data-idx="${idx}" placeholder="触发关键词（逗号分隔，仅关键词模式生效）" value="${escapeAttr(trait.keywords || '')}" />
                                </div>
                                <textarea class="text_pole st-pw-trait-content" data-idx="${idx}" rows="4" placeholder="设定内容…">${sanitizeHtml(trait.content || '')}</textarea>
                              </div>
                            `
                            : ''
                        }
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            `
      }
    </div>

    <!-- 绑定角色卡（绑在同一个角色卡下的多个 User 会自动在左侧归为一组） -->
    <div class="st-pw-block ${bindingCollapsed ? 'is-block-collapsed' : ''}">
      <div class="st-pw-block-header">
        ${renderRightBlockToggleHtml('right:binding', '绑定角色卡', `已绑 ${meta.boundCharacters.length} 卡`, bindingCollapsed)}
        ${
          currentCharName && !isCurrentCharBound && (!compact || !bindingCollapsed)
            ? `<button data-stn-intent="add" type="button" id="st_pw_bind_current_char_btn" class="menu_button st-pw-mini-btn" data-char="${escapeAttr(currentCharName)}">+ 绑到当前角色「${sanitizeHtml(currentCharName)}」</button>`
            : ''
        }
      </div>
      ${bindingCollapsed ? '' : renderBoundCharacterChipsHtml(persona, unboundHostChars, currentCharName, compact)}
    </div>

    <!-- 变体克隆 & 状态快照预设 -->
    ${renderPresetsAndCloneBlockHtml(persona, collapsedBlock('right:presets'))}

    <!-- 使用足迹统计 -->
    ${renderUsageStatsBlockHtml(persona, collapsedBlock('right:stats'), compact)}
    ${compact ? '</section>' : ''}

    <!-- 独立衣柜保留原版描述编辑器 -->
    ${compact ? '' : `<div class="st-pw-block ${descCollapsed ? 'is-block-collapsed' : ''}">
      <div class="st-pw-block-header">
        ${renderRightBlockToggleHtml(
          'right:desc',
          '人设描述 & 备注',
          `描述 ${(persona.description || '').length} 字`
        )}
        ${
          descCollapsed
            ? ''
            : `<div class="st-pw-inline-header-btns"><button type="button" data-stn-action="tool" class="menu_button st-pw-mini-btn st-pw-open-weaver-btn" data-avatar-id="${escapeAttr(persona.avatarId)}" title="使用 AI 生成或润色此人设描述">AI 编织</button><button data-stn-intent="save" type="button" id="st_pw_save_base_desc_btn" class="menu_button st-pw-mini-btn">保存描述</button></div>`
        }
      </div>
      ${
        descCollapsed
          ? ''
          : `
            <div class="st-pw-form-grid">
              <div>
                <label class="st-pw-sub-label">原生人设描述 (Persona Description)</label>
                <textarea id="st_pw_base_description" class="text_pole" rows="6" placeholder="发送给 AI 的基础人设描述…">${sanitizeHtml(persona.description)}</textarea>
              </div>
              <div>
                <label class="st-pw-sub-label">私密备注（仅自己可见，不发给 AI）</label>
                <textarea id="st_pw_private_note" class="text_pole" rows="6" placeholder="备注适用角色卡或剧情线…">${sanitizeHtml(meta.note)}</textarea>
              </div>
            </div>
          `
      }
    </div>`}
  `;
}

function bindDesktopEditorGrowth(modal) {
  state.editorResizeObserver?.disconnect();
  state.editorResizeObserver = null;
  if (!modal.closest('.stn-wardrobe-resizable') || !window.matchMedia('(min-width: 1001px) and (pointer: fine)').matches) return;

  const editor = modal.querySelector('#st_pw_base_description');
  const pane = modal.querySelector('.st-pw-detail-pane');
  if (!editor || !pane) return;
  // The browser's own textarea grip writes the height as an inline style.
  let lastInlineHeight = editor.style.height;
  state.editorResizeObserver = new MutationObserver(() => {
    const next = editor.style.height;
    if (next === lastInlineHeight) return;
    const before = parseFloat(lastInlineHeight) || 0;
    lastInlineHeight = next;
    if (!(parseFloat(next) > before) || !editor.isConnected) return;

    const needed = Math.ceil(editor.getBoundingClientRect().bottom - pane.getBoundingClientRect().bottom + 12);
    if (needed > 0) {
      editor.dispatchEvent(new CustomEvent('stm:wardrobe-editor-grow', { bubbles: true, detail: needed }));
    }
  });
  state.editorResizeObserver.observe(editor, { attributes: true, attributeFilter: ['style'] });
}

function wardrobePickerOptions(options) {
  return Array.from(options || [], option => ({ value: option.value, label: option.textContent.trim() }));
}

function openWardrobeSearchPicker(modal, { title, search, choices, selected, returnFocus, onPick }) {
  const old = modal.querySelector('dialog.st-pw-character-picker');
  old?.close();
  old?.remove();

  const picker = document.createElement('dialog');
  picker.setAttribute('data-stn-part', 'dialog');
  picker.dataset.stnDialog = 'picker';
  picker.className = 'st-pw-character-picker';
  picker.setAttribute('aria-label', title);
  picker.innerHTML = `
    <div data-stn-part="titlebar" class="st-pw-character-picker-header">
      <strong>${sanitizeHtml(title)}</strong>
      <button data-stn-part="icon" type="button" class="st-pw-quiet-icon" data-close aria-label="关闭" autofocus><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>
    </div>
    <div class="st-pw-character-picker-search"><input data-stn-part="search" class="st-pw-themed-search" type="search" aria-label="${escapeAttr(search)}" placeholder="${escapeAttr(search)}…" autocomplete="off"></div>
    <div data-stn-part="options" class="st-pw-character-picker-list">
      ${choices.map((c, i) => `<button type="button" data-stn-part="option" aria-pressed="${c.value === selected}" data-pw-choice-index="${i}" ${c.value === selected ? 'aria-current="true"' : ''}>${sanitizeHtml(c.label)}</button>`).join('')}
      <div class="st-pw-character-picker-empty" role="status" ${choices.length ? 'hidden' : ''}>没有找到匹配项</div>
    </div>`;
  modal.append(picker);
  const list = picker.querySelector('.st-pw-character-picker-list');
  const buttons = [...list.querySelectorAll('[data-pw-choice-index]')];
  const searchKeys = choices.map(c => c.label.toLowerCase());
  const viewport = window.visualViewport;
  let picked = false;
  function fit() {
    if (!picker.open) return;
    picker.style.setProperty('--pw-picker-height', (viewport?.height || window.innerHeight) + 'px');
    picker.style.setProperty('--pw-picker-top', (viewport?.offsetTop || 0) + 'px');
  }
  const cleanup = () => {
    viewport?.removeEventListener('resize', fit);
    viewport?.removeEventListener('scroll', fit);
    if (modal.wardrobeCharacterPickerCleanup === cleanup) modal.wardrobeCharacterPickerCleanup = null;
  };
  picker.addEventListener('close', () => {
    cleanup();
    picker.remove();
    if (!picked) returnFocus?.focus({ preventScroll: true });
  }, { once: true });
  picker.querySelector('[data-close]').addEventListener('click', () => picker.close());
  picker.addEventListener('click', event => { if (event.target === picker) picker.close(); });
  bindSearchInput(picker.querySelector('input'), value => {
    const term = value.trim().toLowerCase();
    let found = false;
    buttons.forEach((button, i) => {
      button.hidden = !searchKeys[i].includes(term);
      if (!button.hidden) found = true;
    });
    list.querySelector('[role="status"]').hidden = found;
    list.scrollTop = 0;
  });
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-pw-choice-index]');
    if (!button) return;
    picked = true;
    picker.close();
    onPick(choices[Number(button.dataset.pwChoiceIndex)].value);
  });
  picker.showModal();
  fit();
  viewport?.addEventListener('resize', fit);
  viewport?.addEventListener('scroll', fit);
  modal.wardrobeCharacterPickerCleanup = cleanup;
}

// 搜索只替换分组树。保留焦点、详情编辑器和已有的工具栏事件。
function refreshPersonaResults(modal, selected, personas) {
  const list = modal.querySelector('.st-pw-persona-list');
  if (!list) return;
  const { characterGroups, customGroups, ungroupedMembers } = buildUnifiedPersonaGroups(personas);
  list.innerHTML = buildGroupedTreeSectionsHtml(personas, selected?.avatarId,
    characterGroups, customGroups, ungroupedMembers, state.searchQuery.trim().toLowerCase(),
    modal.classList.contains('stm-embedded-wardrobe'));
  list.scrollTop = 0;
  state.lastModalRenderedHtml = '';
  bindWardrobeModalEvents(modal, selected, personas, list);
}

function bindWardrobeModalEvents(modal, selectedPersona, allPersonas, root = modal) {
  const settings = getSettings();
  const rerenderPanels = () => {
    renderWardrobeModalContent({ force: true });
  };

  const openPersonaDetail = id => {
    if (!id) return;
        if (modal.classList.contains('stm-embedded-wardrobe')) {
          state.wardrobeDetailPage = true;
          state.wardrobeListRow = id;
          state.wardrobeListScrollers = [];
          for (let el = modal.parentElement; el && el !== document.body; el = el.parentElement) {
            if (/(auto|scroll)/.test(getComputedStyle(el).overflowY)) state.wardrobeListScrollers.push([el, el.scrollTop]);
          }
        }
        state.selectedAvatarId = id;
        state.expandedTraitIdx = null;
        state.savedModalDetailScrollTop = 0;
        if (modal.querySelector('.st-pw-detail-pane')) modal.querySelector('.st-pw-detail-pane').scrollTop = 0;
        renderWardrobeModalContent({ force: true });
        const back = modal.querySelector('.st-pw-detail-back');
        if (back?.getClientRects().length) {
          state.wardrobeListScrollers.forEach(([el]) => { el.scrollTop = 0; });
          back.focus({ preventScroll: true });
        }
  };
  root.querySelector('.st-pw-active-persona-link')?.addEventListener('click', event => openPersonaDetail(event.currentTarget.dataset.avatarId));

  const goBack = root.querySelector('.st-pw-detail-back');
  goBack?.addEventListener('click', () => {
    state.wardrobeDetailPage = false;
    const draft = state.wardrobeDrafts.get(selectedPersona?.avatarId);
    if (draft && draft.desc === draft.saved.desc && draft.note === draft.saved.note) {
      state.wardrobeDrafts.delete(draft.id);
    }
    renderWardrobeModalContent({ force: true });
    state.wardrobeListScrollers?.forEach(([el, offset]) => { if (el.isConnected) el.scrollTop = offset; });
    modal.querySelector('.st-pw-sidebar')?.focus({ preventScroll: true });
  });

  root.querySelectorAll('.st-pw-open-reorder').forEach(button => {
    button.addEventListener('click', () => {
      state.wardrobeReorderParent = button.dataset.orderParent || '';
      renderWardrobeModalContent({ force: true });
      modal.querySelector('.st-pw-finish-reorder')?.focus({ preventScroll: true });
    });
  });
  root.querySelector('.st-pw-finish-reorder')?.addEventListener('click', () => {
    state.wardrobeReorderParent = null;
    renderWardrobeModalContent({ force: true });
  });

  const divider = root.querySelector('.st-pw-column-resize');
  if (divider) {
    const bench = divider.parentElement;
    const sidebar = bench.querySelector('.st-pw-sidebar');
    const setWidth = width => {
      state.desktopSidebarWidth = Math.round(Math.max(260, Math.min(bench.clientWidth - 410, width)));
      bench.style.setProperty('--st-pw-sidebar-w', `${state.desktopSidebarWidth}px`);
    };
    divider.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      event.preventDefault();
      divider.setPointerCapture(event.pointerId);
    });
    divider.addEventListener('pointermove', event => {
      if (!divider.hasPointerCapture(event.pointerId)) return;
      setWidth(event.clientX - bench.getBoundingClientRect().left);
    });
    divider.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      setWidth(sidebar.clientWidth + (event.key === 'ArrowRight' ? 24 : -24));
    });
  }

  root.querySelector('.st-pw-close-wardrobe-btn')?.addEventListener('click', () => {
    modal.classList.add('st-pw-hidden');
  });

  root.querySelectorAll('.st-pw-do-self-update-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await performExtensionSelfUpdate();
    });
  });

  root.querySelectorAll('.st-pw-dismiss-update-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.updateDismissedThisSession = true;
      invalidateRenderedHtmlCache();
      rerenderPanels();
    });
  });

  root.querySelectorAll('.st-pw-manual-check-update-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await checkExtensionUpdateStatus({ manual: true });
    });
  });

  root.querySelector('.st-pw-refresh-host-btn')?.addEventListener('click', async () => {
    await refreshDiskAvatarSet();
    await runUniversalNativeAvatarHarvest({ manual: true });
  });

  root.querySelector('.st-pw-modal-create-btn')?.addEventListener('click', () => {
    document.querySelector('#create_dummy_persona')?.click();
  });

  root.querySelector('.st-pw-modal-upload-btn')?.addEventListener('click', async () => {
    await triggerPersonaAvatarUpload({ targetAvatarId: '' });
  });

  root.querySelectorAll('.st-pw-sort-select').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      settings.sortBy = e.target.value || 'default';
      e.target.blur?.();
      saveSettings();
      invalidateRenderedHtmlCache();
      rerenderPanels();
    });
  });

  root.querySelectorAll('.st-pw-view-seg-btn[data-view-mode]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const nextMode = btn.getAttribute('data-view-mode') || 'standard';
      if (settings.viewMode === nextMode) return;
      settings.viewMode = nextMode;
      saveSettings();
      invalidateRenderedHtmlCache();
      rerenderPanels();
    });
  });

  const collectAllCollapsibleSectionIds = () => {
    const { characterGroups, customGroups } = buildUnifiedPersonaGroups(
      allPersonas || getHostPersonas()
    );
    const hierarchy = buildCustomGroupHierarchy(customGroups);
    const ids = [];
    for (const cg of characterGroups) ids.push(cg.id);
    for (const g of customGroups) ids.push(g.id);
    for (const node of hierarchy) {
      if (node.kind === 'parent') ids.push(node.sectionId);
    }
    ids.push('other_chars_archive', 'multi_char_general', 'ungrouped');
    return ids;
  };

  // 同名 User 自动成组一键开关
  root.querySelectorAll('.st-pw-toggle-samename-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      settings.autoGroupSameName = !settings.autoGroupSameName;
      if (settings.autoGroupSameName) {
        settings.excludedAutoSameNames = [];
      }
      const settingsChk = document.querySelector('#st_pw_auto_group_samename');
      if (settingsChk) settingsChk.checked = Boolean(settings.autoGroupSameName);
      saveSettings();
      invalidateRenderedHtmlCache();
      rerenderPanels();
      const buckets = collectSameNamePersonaBuckets(allPersonas || getHostPersonas());
      if (settings.autoGroupSameName) {
        globalThis.toastr?.success?.(
          buckets.length > 0
            ? `已开启「同名自动成组」：已自动将 ${buckets.length} 组同名 User 归入对应分组`
            : '已开启「同名自动成组」（当存在 ≥2 个同名 User 时将自动归为一组）'
        );
      } else {
        globalThis.toastr?.info?.('已关闭「同名自动成组」（已手动保存的自定义分组仍保留）');
      }
    });
  });

  const foldButton = modal.querySelector('.st-pw-fold-all-btn');
  if (foldButton) {
    const embedded = modal.classList.contains('stm-embedded-wardrobe');
    const folders = [...modal.querySelectorAll('.st-pw-persona-list .st-pw-folder-toggle')];
    const groupIds = collectAllCollapsibleSectionIds();
    const hasExpanded = folders.length
      ? folders.some(folder => Boolean(folder.querySelector(':scope > .fa-chevron-down')))
      : embedded && groupIds.some(id => !['other_chars_archive', 'multi_char_general', 'ungrouped'].includes(id) && !state.collapsedSections.has(id));
    const foldLabel = foldButton.querySelector('span') || foldButton;
    foldLabel.textContent = hasExpanded ? '全部收起' : '全部展开';
    foldButton.disabled = !folders.length && (!embedded || groupIds.length <= 3);
    if (!embedded && state.searchQuery.trim()) foldButton.disabled = true;
    foldButton.onclick = (event) => {
      event.stopPropagation();
      if (embedded && state.searchQuery.trim()) state.wardrobeSearchFolding = true;
      for (const id of groupIds) {
        if (hasExpanded) state.collapsedSections.add(id);
        else state.collapsedSections.delete(id);
      }
      syncCollapsedSectionsToSettings();
      invalidateRenderedHtmlCache();
      const menu = foldButton.closest('details');
      if (menu) menu.open = false;
      rerenderPanels();
    };
  }

  root.querySelectorAll('.st-pw-sync-cloud-avatars-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const menu = btn.closest('details');
      if (menu) menu.open = false;
      await refreshDiskAvatarSet();
      await runUniversalNativeAvatarHarvest({ manual: true });
    });
  });

  root.querySelectorAll('.st-pw-open-native-persona-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = btn.closest('details');
      if (menu) menu.open = false;
      if (typeof window.__starportOpenNativeDrawer === 'function') {
        window.__starportOpenNativeDrawer('persona');
        return;
      }
      const toggle = document.querySelector('#persona-management-button > .drawer-toggle');
      if (toggle) {
        if (window.jQuery) window.jQuery(toggle).trigger('click');
        else toggle.click();
      }
    });
  });

  root.querySelectorAll('.st-pw-action-menu').forEach((menu) => {
    if (menu.classList.contains('st-pw-quiet-menu')) {
      const trigger = menu.querySelector('summary');
      const options = menu.querySelector('.st-pw-action-menu-items');
      if (options && typeof options.showPopover === 'function') {
        options.popover = 'auto';
        options.addEventListener('toggle', event => {
          if (event.newState === 'closed' && menu.open) menu.open = false;
        });
        const viewport = window.visualViewport;
        const filterCard = options.classList.contains('st-pw-filter-card');
        const place = () => {
          if (!menu.isConnected || !menu.open || !options.matches(':popover-open')) return;
          const anchor = trigger.getBoundingClientRect();
          const dialog = modal.querySelector('.st-pw-wardrobe-dialog').getBoundingClientRect();
          const viewportTop = viewport?.offsetTop || 0;
          const viewportBottom = viewportTop + (viewport?.height || window.innerHeight);
          const leftBound = Math.max(8, dialog.left + 6);
          const rightBound = Math.min(window.innerWidth - 8, dialog.right - 6);
          options.style.maxWidth = Math.max(100, rightBound - leftBound) + 'px';
          const topBound = filterCard ? viewportTop + 8 : Math.max(viewportTop + 6, dialog.top + 2);
          const bottomBound = viewportBottom - 8;
          const below = Math.max(0, bottomBound - anchor.bottom - 4);
          const above = Math.max(0, anchor.top - topBound - 4);
          const useAbove = below < options.scrollHeight && above > below;
          options.style.maxHeight = Math.max(0, useAbove ? above : below) + 'px';
          const box = options.getBoundingClientRect();
          options.style.left = Math.max(leftBound, Math.min(rightBound - box.width, anchor.right - box.width)) + 'px';
          options.style.top = (useAbove ? Math.max(topBound, anchor.top - box.height - 4) : Math.max(topBound, anchor.bottom + 4)) + 'px';
        };
        const release = () => {
          viewport?.removeEventListener('resize', place);
          viewport?.removeEventListener('scroll', place);
          window.removeEventListener('resize', place);
          if (modal.wardrobePopoverCleanup === release) modal.wardrobePopoverCleanup = null;
        };
        menu.addEventListener('toggle', () => {
          if (!menu.isConnected) return release();
          if (!menu.open) {
            if (options.matches(':popover-open')) options.hidePopover();
            return release();
          }
          modal.wardrobePopoverCleanup?.();
          options.showPopover();
          place();
          viewport?.addEventListener('resize', place);
          viewport?.addEventListener('scroll', place);
          window.addEventListener('resize', place);
          modal.wardrobePopoverCleanup = release;
        });
      }
    }
    menu.addEventListener('focusout', (event) => {
      if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
    });
    menu.addEventListener('click', (event) => {
      if (event.target.closest('button:not(:disabled)')) menu.open = false;
    });
    menu.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !menu.open) return;
      event.preventDefault();
      menu.open = false;
      menu.querySelector('summary')?.focus();
    });
  });
  root.querySelectorAll('.st-pw-scan-history-btn').forEach((btn) => {
    btn.addEventListener('click', async (event) => {
      event.stopPropagation();
      const menu = btn.closest('details');
      if (menu) menu.open = false;
      await scanAllHistoricalChatsForStats();
    });
  });
  const renameButton = root.querySelector('.st-pw-rename-persona-btn');
  if (selectedPersona && renameButton) {
    renameButton.addEventListener('click', async () => {
      renameButton.disabled = true;
      try {
        const name = (await promptUserText('重命名人设', selectedPersona.name))?.trim();
        if (!name || name === selectedPersona.name) return;
        await renamePersona(selectedPersona.avatarId, name);
        toast('success', '已重命名人设');
      } catch (error) {
        toast('error', error instanceof Error ? error.message : '人设改名失败，请重试。');
      } finally {
        renameButton.disabled = false;
        refreshAllViews();
      }
    });
  }

  root.querySelectorAll('.st-pw-delete-persona-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-avatar-id');
      if (id) await executeBatchDeletePersonas(id);
    });
  });

  root.querySelectorAll('.st-pw-copy-persona-file').forEach(button => {
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.avatarId);
        toast('success', '已复制头像文件名');
      } catch {
        toast('warning', '未能复制头像文件名');
      }
    });
  });

  root.querySelectorAll('.st-pw-export-persona-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const targetId = btn.getAttribute('data-avatar-id') || selectedPersona?.avatarId || '';
      if (targetId) {
        await exportPersonaSharePack([targetId]);
      }
    });
  });

  root.querySelectorAll('[data-pw-share-group]').forEach(btn=>btn.addEventListener('click',async e=>{
    e.stopPropagation();
    const group=btn.dataset.pwShareGroup;
    if(!group)return;
    if(btn.dataset.operation==='import'){triggerImportPersonaSharePack(group);return;}
    const {customGroups}=buildUnifiedPersonaGroups(getHostPersonas());
    const folders=customGroups.filter(g=>g.name===group || (btn.dataset.parent==='true' && g.name.startsWith(group+'/')));
    const ids=[...new Set(folders.flatMap(g=>g.members.map(p=>p.avatarId)))];
    await exportPersonaSharePack(ids,folders);
  }));
  root.querySelectorAll('.st-pw-import-share-pack-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      triggerImportPersonaSharePack();
    });
  });

  root.querySelectorAll('.st-pw-right-block-toggle').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const blockId = btn.getAttribute('data-block-id');
      if (!blockId) return;
      if (modal.classList.contains('stm-embedded-wardrobe')) {
        const expanded = state.wardrobeExpandedBlocks ??= new Set();
        if (expanded.has(blockId)) expanded.delete(blockId);
        else expanded.add(blockId);
      } else toggleRightBlockCollapsed(blockId);
      rerenderPanels();
    });
  });

  root.querySelectorAll('.st-pw-toggle-all-bound-chars').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-avatar-id') || selectedPersona?.avatarId || '';
      if (!id) return;
      if (state.expandedBoundCharsForAvatar.has(id)) {
        state.expandedBoundCharsForAvatar.delete(id);
      } else {
        state.expandedBoundCharsForAvatar.add(id);
      }
      invalidateRenderedHtmlCache();
      rerenderPanels();
    });
  });

  root.querySelectorAll('.st-pw-clear-persona-chars-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-avatar-id') || selectedPersona?.avatarId || '';
      if (id) {
        await clearAllPersonaBoundCharacters(id);
      }
    });
  });

  root.querySelectorAll('.st-pw-change-avatar-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const targetId = btn.getAttribute('data-avatar-id') || selectedPersona?.avatarId || '';
      if (targetId) {
        await triggerPersonaAvatarUpload({ targetAvatarId: targetId });
      }
    });
  });

  root.querySelectorAll('.st-pw-open-weaver-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = btn.closest('details');
      if (menu) menu.open = false;
      const targetId = btn.getAttribute('data-avatar-id') || selectedPersona?.avatarId || '';
      if (typeof state.inlineOptions?.openWeaver === 'function') {
        state.inlineOptions.openWeaver(targetId || undefined);
        return;
      }
      const standaloneModal = document.querySelector('#stm_pw_wardrobe_modal');
      if (standaloneModal && !standaloneModal.classList.contains('stm-embedded-wardrobe')) {
        standaloneModal.classList.add('st-pw-hidden');
      }
      window.dispatchEvent(new CustomEvent('stm:open-persona-weaver', { detail: { avatarId: targetId || undefined } }));
    });
  });

  root.querySelector('.st-pw-preview-active-prompt-btn')?.addEventListener('click', event => {
    const button = event.currentTarget;
    void openActivePromptPreviewModal(button.closest('details')?.querySelector('summary') || button);
  });

  const searchInput = root.querySelector('#st_pw_search_input');
  bindSearchInput(searchInput, value => {
    state.searchQuery = value;
    state.wardrobeSearchFolding = false;
    refreshPersonaResults(modal, selectedPersona, allPersonas);
  });

  const applyFilter = value => {
    state.activeFilter = value || 'all';
    rerenderPanels();
  };
  root.querySelectorAll('.st-pw-filter-pill[data-filter]').forEach(button => {
    button.addEventListener('click', () => applyFilter(button.dataset.filter));
  });
  root.querySelectorAll('[data-pw-filter-picker]').forEach(button => {
    button.addEventListener('click', () => {
      const menu = button.closest('details');
      if (menu) menu.open = false;
      const character = button.dataset.pwFilterPicker === 'character';
      openWardrobeSearchPicker(modal, {
        title: character ? '按角色筛选' : '按分组筛选',
        search: character ? '搜索角色' : '搜索分组',
        choices: wardrobePickerOptions(button.nextElementSibling?.content.querySelectorAll('option')),
        selected: button.dataset.pwFilterSelected,
        returnFocus: menu?.querySelector('summary'),
        onPick: applyFilter,
      });
    });
  });

  root.querySelectorAll('.st-pw-char-filter-select').forEach((sel) => {
    sel.addEventListener('change', (e) => {
      state.activeFilter = e.target.value || 'all';
      e.target.blur?.();
      rerenderPanels();
    });
  });

  // 折叠/展开分组文件夹（自动记忆折叠状态）
  root.querySelectorAll('.st-pw-folder-toggle').forEach((el) => {
    el.addEventListener('click', () => {
      const secId = el.getAttribute('data-section-id');
      if (!secId) return;
      if (state.collapsedSections.has(secId)) {
        state.collapsedSections.delete(secId);
      } else {
        state.collapsedSections.add(secId);
      }
      syncCollapsedSectionsToSettings();
      rerenderPanels();
    });
  });

  // 从左上角下拉框选一个角色卡，弹出带搜索多选弹窗勾选多个 User 绑到该角色下自动成组
  root
    .querySelector('#st_pw_create_char_group_select')
    ?.addEventListener('change', (e) => {
      const charName = e.target.value;
      e.target.value = '';
      if (!charName) return;
      openGroupMemberPickerModal({
        mode: 'edit_character',
        targetName: charName,
        preselectedIds: selectedPersona ? [selectedPersona.avatarId] : [],
      });
    });

  root.querySelector('.st-pw-open-character-picker')?.addEventListener('click', event => {
    const menu = event.currentTarget.closest('details');
    if (menu) menu.open = false;
    const currentName = getCurrentCharacter()?.name || '';
    openWardrobeSearchPicker(modal, {
      title: '选择要绑定人设的角色', search: '搜索角色', returnFocus: menu?.querySelector('summary'),
      choices: getHostCharacters().map(c => ({ value: c.name, label: c.name === currentName ? '当前角色：' + c.name : c.name })),
      onPick: targetName => openGroupMemberPickerModal({
        mode: 'edit_character', targetName, preselectedIds: selectedPersona ? [selectedPersona.avatarId] : [],
      }),
    });
  });
  root.querySelectorAll('[data-pw-sort-choice]').forEach(button => {
    button.addEventListener('click', () => {
      settings.sortBy = button.dataset.pwSortChoice || 'default';
      saveSettings();
      invalidateRenderedHtmlCache();
      rerenderPanels();
    });
  });
  // 点击某个角色组标题右侧的「👤+」弹出带搜索多选弹窗管理该角色下的多个 User
  root.querySelectorAll('.st-pw-open-batch-char').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const charName = btn.getAttribute('data-char-name');
      if (!charName) return;
      openGroupMemberPickerModal({
        mode: 'edit_character',
        targetName: charName,
      });
    });
  });

  // 点击某个自定义分组标题右侧的「👤+」弹出带搜索多选弹窗管理该组内的多个 User
  root.querySelectorAll('.st-pw-open-batch-group').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const groupName = btn.getAttribute('data-group-name');
      if (!groupName) return;
      openGroupMemberPickerModal({
        mode: 'edit_group',
        targetName: groupName,
      });
    });
  });

  root.querySelectorAll('.st-pw-close-batch').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.batchAssignTarget = null;
      rerenderPanels();
    });
  });

  // 兜底：内联批量勾选/取消勾选某个 User 到角色组或自定义组
  root.querySelectorAll('.st-pw-batch-check').forEach((chk) => {
    chk.addEventListener('change', (e) => {
      const targetType = e.target.getAttribute('data-target-type');
      const targetName = e.target.getAttribute('data-target-name');
      const avatarId = e.target.getAttribute('data-avatar-id');
      if (!targetName || !avatarId) return;

      if (targetType === 'character') {
        if (e.target.checked) {
          bindPersonaToCharacter(avatarId, targetName);
        } else {
          unbindPersonaFromCharacter(avatarId, targetName);
        }
      } else if (targetType === 'group') {
        const meta = ensureProfileMeta(avatarId);
        if (e.target.checked) {
          addProfileToGroup(meta, targetName);
        } else {
          removeProfileFromGroup(meta, targetName);
        }
        saveSettings();
        rerenderPanels();
      }
    });
  });

  // 新建自定义分组（直接打开带组名输入 + 实时搜索 + 默认多选 User 的建组弹窗）
  root
    .querySelector('.st-pw-add-group-btn')
    ?.addEventListener('click', () => {
      openGroupMemberPickerModal({
        mode: 'create_group',
      });
    });

  // 在某个一级大类下快捷新建子分组
  root.querySelectorAll('.st-pw-add-subgroup-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const parentName = btn.getAttribute('data-parent-name') || '';
      openGroupMemberPickerModal({
        mode: 'create_group',
        presetParent: parentName,
      });
    });
  });

  // 一级大类块整体排序（置顶 / 上移 / 下移）
  root.querySelectorAll('.st-pw-move-parent-group-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const pName = btn.getAttribute('data-parent-name');
      const dir = btn.getAttribute('data-move-dir');
      if (pName && dir) {
        moveTopLevelGroupBlockOrder(pName, e.shiftKey && dir === 'up' ? 'top' : dir);
      }
    });
  });

  // 编辑一级大类（改名 / 批量勾选已有独立分组一键并入或移出大类）
  root.querySelectorAll('.st-pw-rename-parent-group-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const oldParent = btn.getAttribute('data-parent-name');
      if (!oldParent) return;
      openParentCategoryEditModal(oldParent);
    });
  });

  // 删除一级大类（移除该大类及其所有子分组，不删除 User 本身且不影响其他大类）
  root.querySelectorAll('.st-pw-delete-parent-group-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const oldParent = btn.getAttribute('data-parent-name');
      if (!oldParent) return;
      if (
        !(await confirmUserAction(
          `删除大类文件夹「${oldParent}」`,
          `将移除「${oldParent}」及其下属全部子分组，组内 User 本身不会被删除（所属的其他分组不受影响）。`
        ))
      ) {
        return;
      }
      const belongsToParent = (g) => splitGroupPath(g).parent === oldParent;
      settings.groups = (settings.groups || []).filter((g) => !belongsToParent(g));
      for (const prof of Object.values(settings.profiles)) {
        if (!prof) continue;
        const curGroups = getProfileGroups(prof);
        if (curGroups.some(belongsToParent)) {
          setProfileGroups(
            prof,
            curGroups.filter((g) => !belongsToParent(g))
          );
        }
      }
      if (
        state.activeFilter === `gparent:${oldParent}` ||
        state.activeFilter === `group:${oldParent}` ||
        state.activeFilter.startsWith(`group:${oldParent}/`)
      ) {
        state.activeFilter = 'all';
      }
      invalidateRenderedHtmlCache();
      saveSettings();
      rerenderPanels();
    });
  });

  // 自定义分组排序（置顶 / 上移 / 下移）
  root.querySelectorAll('.st-pw-move-group-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const gName = btn.getAttribute('data-group-name');
      const dir = btn.getAttribute('data-move-dir');
      if (gName && dir) {
        moveCustomGroupOrder(gName, e.shiftKey && dir === 'up' ? 'top' : dir);
      }
    });
  });

  // 编辑自定义分组（可视化设置/新建上级大类 + 修改组名，完整同步所有 User 多分组列表）
  root.querySelectorAll('.st-pw-rename-group-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const oldName = btn.getAttribute('data-group-name');
      if (!oldName) return;
      openGroupMemberPickerModal({
        mode: 'edit_group_meta',
        targetName: oldName,
      });
    });
  });

  // 删除自定义分组（仅从各 User 的多分组列表中移除该组，保留其他所属分组）
  root.querySelectorAll('.st-pw-delete-group-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const oldName = btn.getAttribute('data-group-name');
      if (!oldName) return;
      if (
        !(await confirmUserAction(
          `删除自定义分组「${oldName}」`,
          '组内 User 本身不会被删除，仅从该分组移出（其他所属分组不受影响）。'
        ))
      ) {
        return;
      }
      settings.groups = settings.groups.filter((g) => g !== oldName);
      for (const prof of Object.values(settings.profiles)) {
        if (prof) removeProfileFromGroup(prof, oldName);
      }
      if (settings.autoGroupSameName) {
        if (!Array.isArray(settings.excludedAutoSameNames)) {
          settings.excludedAutoSameNames = [];
        }
        const spDel = splitGroupPath(oldName);
        for (const cand of [oldName.toLowerCase(), (spDel.child || spDel.fullName).toLowerCase()]) {
          if (cand && !settings.excludedAutoSameNames.includes(cand)) {
            settings.excludedAutoSameNames.push(cand);
          }
        }
      }
      if (state.activeFilter === `group:${oldName}`) {
        state.activeFilter = 'all';
      }
      invalidateRenderedHtmlCache();
      saveSettings();
      rerenderPanels();
    });
  });

  // ==================== 多选批量管理事件 ====================
  root.querySelectorAll('.st-pw-toggle-multi-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.multiSelectMode = !state.multiSelectMode;
      if (!state.multiSelectMode) {
        state.multiSelectedIds.clear();
        state.lastMultiClickedAvatarId = '';
      }
      invalidateRenderedHtmlCache();
      rerenderPanels();
    });
  });

  root.querySelectorAll('.st-pw-multi-exit').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.multiSelectMode = false;
      state.multiSelectedIds.clear();
      state.lastMultiClickedAvatarId = '';
      invalidateRenderedHtmlCache();
      rerenderPanels();
    });
  });

  root.querySelectorAll('.st-pw-multi-select-visible').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      modal
        .querySelectorAll('.st-pw-persona-list .st-pw-persona-item[data-avatar-id]')
        .forEach((row) => {
          const id = row.getAttribute('data-avatar-id');
          if (id) state.multiSelectedIds.add(id);
        });
      syncMultiSelectionDomInPlace();
    });
  });

  root.querySelectorAll('.st-pw-multi-invert-visible').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const seen = new Set();
      modal
        .querySelectorAll('.st-pw-persona-list .st-pw-persona-item[data-avatar-id]')
        .forEach((row) => {
          const id = row.getAttribute('data-avatar-id');
          if (!id || seen.has(id)) return;
          seen.add(id);
          if (state.multiSelectedIds.has(id)) {
            state.multiSelectedIds.delete(id);
          } else {
            state.multiSelectedIds.add(id);
          }
        });
      syncMultiSelectionDomInPlace();
    });
  });

  root.querySelectorAll('.st-pw-multi-clear').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.multiSelectedIds.clear();
      state.lastMultiClickedAvatarId = '';
      syncMultiSelectionDomInPlace();
    });
  });

  root.querySelectorAll('.st-pw-multi-select-section').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const secEl = btn.closest('.st-pw-folder-section');
      if (!secEl) return;
      const rows = Array.from(secEl.querySelectorAll('.st-pw-persona-item[data-avatar-id]'));
      const ids = rows.map((r) => r.getAttribute('data-avatar-id')).filter(Boolean);
      if (ids.length === 0) return;
      const allSelected = ids.every((id) => state.multiSelectedIds.has(id));
      for (const id of ids) {
        if (allSelected) {
          state.multiSelectedIds.delete(id);
        } else {
          state.multiSelectedIds.add(id);
        }
      }
      syncMultiSelectionDomInPlace();
    });
  });

  const bulkPicker = {
    group: ['批量分组', '搜索分组', executeBatchMoveToGroup],
    character: ['批量绑定角色', '搜索角色卡', executeBatchCharacterAction],
    book: ['批量设世界书', '搜索世界书', executeBatchWorldbookAction],
  };
  root.querySelectorAll('[data-pw-bulk-choice]').forEach(button => {
    button.addEventListener('click', () => {
      if (!getValidMultiSelectedIds().length) return;
      const kind = button.dataset.pwBulkChoice;
      const [title, search, action] = bulkPicker[kind];
      const menu = button.closest('details');
      if (menu) menu.open = false;
      openWardrobeSearchPicker(modal, {
        title, search, returnFocus: menu?.querySelector('summary') || button,
        choices: wardrobePickerOptions(modal.querySelector(`[data-pw-bulk-options="${kind}"]`)?.content.querySelectorAll('option')),
        onPick: value => { if (getValidMultiSelectedIds().length) void action(value); },
      });
    });
  });

  root.querySelectorAll('.st-pw-multi-group-select').forEach((sel) => {
    sel.addEventListener('change', async (e) => {
      const val = e.target.value;
      e.target.value = '';
      e.target.blur?.();
      if (!val) return;
      await executeBatchMoveToGroup(val);
    });
  });

  root.querySelectorAll('.st-pw-multi-char-select').forEach((sel) => {
    sel.addEventListener('change', async (e) => {
      const val = e.target.value;
      e.target.value = '';
      e.target.blur?.();
      if (!val) return;
      await executeBatchCharacterAction(val);
    });
  });

  root.querySelectorAll('.st-pw-multi-book-select').forEach((sel) => {
    sel.addEventListener('change', async (e) => {
      const val = e.target.value;
      e.target.value = '';
      e.target.blur?.();
      if (!val) return;
      await executeBatchWorldbookAction(val);
    });
  });

  root.querySelectorAll('.st-pw-multi-fav-on').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      executeBatchFavorite(true);
    });
  });

  root.querySelectorAll('.st-pw-multi-fav-off').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      executeBatchFavorite(false);
    });
  });

  root.querySelectorAll('.st-pw-multi-export').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const ids = getValidMultiSelectedIds();
      if (ids.length > 0) {
        await exportPersonaSharePack(ids);
      }
    });
  });

  root.querySelectorAll('.st-pw-multi-delete').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await executeBatchDeletePersonas();
    });
  });

  root.querySelectorAll('.st-pw-persona-item').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.st-pw-row-tools')) {
        if (e.target.closest('.st-pw-row-favorite')) card.querySelector('.st-pw-fav-btn')?.click();
        if (e.target.closest('.st-pw-row-edit')) openPersonaDetail(card.dataset.avatarId);
        return;
      }
      if (e.target.closest('.st-pw-fav-btn') || e.target.closest('.st-pw-use-persona-btn')) {
        return;
      }
      const id = card.getAttribute('data-avatar-id');
      if (!id) return;

      if (state.multiSelectMode) {
        const shouldCheck = !state.multiSelectedIds.has(id);
        // 支持桌面端按住 Shift 连选一整段人设
        if (e.shiftKey && state.lastMultiClickedAvatarId && state.lastMultiClickedAvatarId !== id) {
          const allVisibleRows = Array.from(
            modal.querySelectorAll('.st-pw-persona-list .st-pw-persona-item[data-avatar-id]')
          );
          const idxA = allVisibleRows.findIndex(
            (r) => r.getAttribute('data-avatar-id') === state.lastMultiClickedAvatarId
          );
          const idxB = allVisibleRows.findIndex((r) => r.getAttribute('data-avatar-id') === id);
          if (idxA !== -1 && idxB !== -1) {
            const [start, end] = idxA < idxB ? [idxA, idxB] : [idxB, idxA];
            for (let k = start; k <= end; k++) {
              const rangeId = allVisibleRows[k].getAttribute('data-avatar-id');
              if (!rangeId) continue;
              if (shouldCheck) state.multiSelectedIds.add(rangeId);
              else state.multiSelectedIds.delete(rangeId);
            }
          }
        }
        if (shouldCheck) {
          state.multiSelectedIds.add(id);
        } else {
          state.multiSelectedIds.delete(id);
        }
        state.lastMultiClickedAvatarId = id;
        syncMultiSelectionDomInPlace();
        return;
      }

      if (modal.id === 'stm_pw_wardrobe_modal') openPersonaDetail(id);
    });
  });

  root.querySelectorAll('.st-pw-fav-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-avatar-id');
      if (!id) return;
      const meta = ensureProfileMeta(id);
      meta.favorite = !meta.favorite;
      saveSettings();
      rerenderPanels();
    });
  });

  root.querySelectorAll('.st-pw-use-persona-btn, .st-pw-detail-switch-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-avatar-id');
      if (id) {
        state.selectedAvatarId = id;
        await switchActivePersona(id);
      }
    });
  });

  root.querySelectorAll('.st-pw-act-jump-book').forEach((btn) => {
    btn.addEventListener('click', () => {
      const book = btn.getAttribute('data-book');
      if (book && modal.classList.contains('stm-embedded-wardrobe') && state.inlineOptions?.openWorldbook) {
        state.inlineOptions.openWorldbook(book);
        return;
      }
      jumpToWorldbookInHost(book, { fromWardrobeModal: true });
    });
  });

  root.querySelectorAll('.st-pw-act-popup-book').forEach((btn) => {
    btn.addEventListener('click', () => {
      const book = btn.getAttribute('data-book');
      openWorldbookInspectorModal(book);
    });
  });

  if (root !== modal) return;
  if (!selectedPersona) return;
  const meta = selectedPersona.meta;

  const applyDetailGroup = rawVal => {
    if (!rawVal) return;

    if (rawVal === '__new__') {
      openGroupMemberPickerModal({
        mode: 'create_group',
        preselectedIds: [selectedPersona.avatarId],
      });
      return;
    } else if (rawVal === '__clear_all__') {
      setProfileGroups(meta, []);
    } else {
      const targetGroup = rawVal.replace(/^add:/, '').trim();
      if (!targetGroup) return;
      if (!settings.groups.includes(targetGroup)) settings.groups.push(targetGroup);
      addProfileToGroup(meta, targetGroup);
    }
    invalidateRenderedHtmlCache();
    saveSettings();
    rerenderPanels();
  };
  modal.querySelector('#st_pw_detail_group')?.addEventListener('change', event => {
    const value = event.target.value;
    event.target.value = '';
    applyDetailGroup(value);
  });
  modal.querySelector('.st-pw-pick-detail-group')?.addEventListener('click', event => {
    openWardrobeSearchPicker(modal, {
      title: '添加人设分组', search: '搜索分组', returnFocus: event.currentTarget,
      choices: wardrobePickerOptions(modal.querySelector('.st-pw-detail-group-options')?.content.querySelectorAll('option')),
      onPick: applyDetailGroup,
    });
  });

  modal.querySelectorAll('.st-pw-group-chip-remove').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const gName = btn.getAttribute('data-group');
      if (!gName) return;
      removeProfileFromGroup(meta, gName);
      invalidateRenderedHtmlCache();
      saveSettings();
      rerenderPanels();
    });
  });

  modal.querySelectorAll('.st-pw-group-chip-jump').forEach((el) => {
    el.addEventListener('click', () => {
      const gName = el.getAttribute('data-group');
      if (!gName) return;
      state.activeFilter = `group:${gName}`;
      state.collapsedSections.delete(`group:${gName}`);
      syncCollapsedSectionsToSettings();
      rerenderPanels();
    });
  });

  const tagInput = modal.querySelector('.st-pw-persona-tag-input');
  const addTag = modal.querySelector('.st-pw-persona-add-tag');
  const tagList = modal.querySelector('.st-pw-persona-tag-list');
  if (tagInput && addTag && tagList) {
    let closeTimer;
    const drawTags = () => { tagList.innerHTML = renderPersonaDetailTagChips(meta.tags); };
    const finalize = (save, deferClose = false) => {
      if (tagInput.hidden) return;
      clearTimeout(closeTimer);
      const value = tagInput.value;
      tagInput.value = '';
      if (save && value.trim()) {
        meta.tags = [...new Set([...meta.tags, ...value.split(/[,，]/).map(x => x.trim()).filter(Boolean)])];
        saveSettings();
        invalidateRenderedHtmlCache();
      }
      const finish = () => {
        if (!tagInput.isConnected || document.activeElement === tagInput) return;
        tagInput.hidden = true;
        addTag.setAttribute('aria-expanded', 'false');
        drawTags();
      };
      if (deferClose) closeTimer = setTimeout(finish, 240);
      else finish();
    };
    addTag.addEventListener('click', () => {
      clearTimeout(closeTimer);
      tagInput.hidden = false;
      addTag.setAttribute('aria-expanded', 'true');
      tagInput.focus();
    });
    tagInput.addEventListener('blur', () => finalize(true, true));
    tagInput.addEventListener('keydown', event => {
      if (event.isComposing || !['Enter', 'Escape'].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'Escape') tagInput.value = '';
      tagInput.blur();
    });
    tagList.addEventListener('click', event => {
      const remove = event.target.closest('.st-pw-remove-persona-tag');
      if (!remove) return;
      meta.tags = meta.tags.filter(tag => tag !== remove.dataset.tag);
      saveSettings();
      invalidateRenderedHtmlCache();
      drawTags();
    });
  }

  modal.querySelector('#st_pw_detail_tags')?.addEventListener('change', (e) => {
    meta.tags = e.target.value
      .split(/[,，]/)
      .map((s) => s.trim())
      .filter(Boolean);
    saveSettings();
    rerenderPanels();
  });

  modal.querySelector('#st_pw_bind_current_char_btn')?.addEventListener('click', async (e) => {
    const cName = e.currentTarget.getAttribute('data-char');
    if (cName) {
      await bindPersonaToCharacter(selectedPersona.avatarId, cName);
    }
  });

  const bindFromDetail = async value => {
    if (!value) return;
    const name = value === '__custom__'
      ? (await promptUserText('手动输入角色卡名称', '', { placeholder: '输入要绑定的角色卡名称…' })) || ''
      : value;
    if (name.trim()) await bindPersonaToCharacter(selectedPersona.avatarId, name.trim());
  };
  modal.querySelector('#st_pw_bind_char_select')?.addEventListener('change', event => {
    const value = event.target.value;
    event.target.value = '';
    void bindFromDetail(value);
  });
  modal.querySelector('.st-pw-pick-detail-character')?.addEventListener('click', event => {
    openWardrobeSearchPicker(modal, {
      title: '选择角色卡加入该角色组', search: '搜索角色卡', returnFocus: event.currentTarget,
      choices: wardrobePickerOptions(modal.querySelector('.st-pw-detail-character-options')?.content.querySelectorAll('option')),
      onPick: value => void bindFromDetail(value),
    });
  });

  modal.querySelectorAll('.st-pw-chip-remove').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cName = btn.getAttribute('data-char');
      if (cName) {
        unbindPersonaFromCharacter(selectedPersona.avatarId, cName);
      }
    });
  });

  modal.querySelectorAll('.st-pw-char-chip-jump').forEach((el) => {
    el.addEventListener('click', () => {
      const cName = el.getAttribute('data-char');
      if (cName) {
        state.activeFilter = `char:${cName}`;
        rerenderPanels();
      }
    });
  });

  modal.querySelectorAll('.st-pw-open-book-choice').forEach(button => {
    button.addEventListener('click', () => {
      const sel = modal.querySelector('#' + button.dataset.bookSelect);
      if (!sel) return;
      const isPrimary = sel.id === 'st_pw_primary_book_select';
      const choices = wardrobePickerOptions(sel.options).filter(option => isPrimary || option.value);
      openWardrobeSearchPicker(modal, {
        title: isPrimary ? '选择主世界书' : '选择附加世界书',
        search: '搜索世界书', choices, selected: sel.value, returnFocus: button,
        onPick: value => {
          sel.value = value;
          button.querySelector('span').textContent = sel.selectedOptions[0]?.textContent || '';
          sel.dispatchEvent(new Event('change', { bubbles: true }));
        },
      });
    });
  });

  modal.querySelector('#st_pw_primary_book_select')?.addEventListener('change', (e) => {
    const newBook = e.target.value;
    updateHostPersonaData(selectedPersona.avatarId, { lorebook: newBook });
  });

  modal.querySelector('#st_pw_add_extra_book_btn')?.addEventListener('click', () => {
    const sel = modal.querySelector('#st_pw_add_extra_book_select');
    const bookName = sel?.value?.trim();
    if (!bookName) return;
    if (!meta.extraWorldbooks.some((b) => b.name === bookName)) {
      meta.extraWorldbooks.push({ name: bookName, enabled: true });
      saveSettings();
      rerenderPanels();
    }
  });

  modal.querySelectorAll('.st-pw-toggle-extra-book').forEach((chk) => {
    chk.addEventListener('change', (e) => {
      const idx = Number(e.target.getAttribute('data-idx'));
      if (meta.extraWorldbooks[idx]) {
        meta.extraWorldbooks[idx].enabled = e.target.checked;
        saveSettings();
        rerenderPanels();
      }
    });
  });

  modal.querySelectorAll('.st-pw-remove-extra-book').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-idx'));
      meta.extraWorldbooks.splice(idx, 1);
      saveSettings();
      rerenderPanels();
    });
  });

  modal.querySelector('#st_pw_add_trait_btn')?.addEventListener('click', () => {
    meta.traits.push({
      id: `trait_${Date.now()}`,
      title: `设定 #${meta.traits.length + 1}`,
      content: '',
      enabled: true,
      triggerMode: 'always',
      keywords: '',
    });
    state.expandedTraitIdx = meta.traits.length - 1;
    saveSettings();
    rerenderPanels();
  });

  modal.querySelectorAll('.st-pw-trait-enable').forEach((chk) => {
    chk.addEventListener('change', (e) => {
      const idx = Number(e.target.getAttribute('data-idx'));
      if (meta.traits[idx]) {
        meta.traits[idx].enabled = e.target.checked;
        saveSettings();
        rerenderPanels();
      }
    });
  });

  modal.querySelectorAll('.st-pw-trait-toggle-mode').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-idx'));
      if (meta.traits[idx]) {
        meta.traits[idx].triggerMode =
          meta.traits[idx].triggerMode === 'keyword' ? 'always' : 'keyword';
        state.expandedTraitIdx = idx;
        saveSettings();
        rerenderPanels();
      }
    });
  });

  modal.querySelectorAll('.st-pw-trait-expand').forEach((el) => {
    el.addEventListener('click', () => {
      const idx = Number(el.getAttribute('data-idx'));
      state.expandedTraitIdx = state.expandedTraitIdx === idx ? null : idx;
      rerenderPanels();
    });
  });

  modal.querySelectorAll('.st-pw-trait-title').forEach((input) => {
    input.addEventListener('change', (e) => {
      const idx = Number(e.target.getAttribute('data-idx'));
      if (meta.traits[idx]) {
        meta.traits[idx].title = e.target.value.trim();
        saveSettings();
        rerenderPanels();
      }
    });
  });

  modal.querySelectorAll('.st-pw-trait-keywords').forEach((input) => {
    input.addEventListener('change', (e) => {
      const idx = Number(e.target.getAttribute('data-idx'));
      if (meta.traits[idx]) {
        meta.traits[idx].keywords = e.target.value;
        saveSettings();
      }
    });
  });

  modal.querySelectorAll('.st-pw-trait-content').forEach((ta) => {
    ta.addEventListener('change', (e) => {
      const idx = Number(e.target.getAttribute('data-idx'));
      if (meta.traits[idx]) {
        meta.traits[idx].content = e.target.value;
        saveSettings();
      }
    });
  });

  modal.querySelectorAll('.st-pw-trait-delete').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.getAttribute('data-idx'));
      meta.traits.splice(idx, 1);
      if (state.expandedTraitIdx === idx) state.expandedTraitIdx = null;
      saveSettings();
      rerenderPanels();
    });
  });

  const profileEditor = modal.querySelector('.st-pw-profile-editor');
  const descriptionField = modal.querySelector('#st_pw_base_description');
  const noteField = modal.querySelector('#st_pw_private_note');
  if (profileEditor && descriptionField && noteField) {
    // 以编辑器实际显示的文字为基准，避免仅切换描述/备注时因换行格式等差异误判为已编辑。
    const saved = state.wardrobeDrafts.get(selectedPersona.avatarId)?.saved ??
      { desc: descriptionField.value, note: noteField.value };
    const rememberDraft = () => {
      if (!modal.classList.contains('stm-embedded-wardrobe')) return;
      state.wardrobeDrafts.set(selectedPersona.avatarId, {
        id: selectedPersona.avatarId,
        saved,
        noteTab: descriptionField.hidden,
        desc: descriptionField.value,
        note: noteField.value,
      });
    };
    profileEditor.querySelectorAll('[data-st-pw-editor-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        const isNote = tab.dataset.stPwEditorTab === 'note';
        descriptionField.hidden = isNote;
        noteField.hidden = !isNote;
        profileEditor.querySelectorAll('[data-st-pw-editor-tab]').forEach(other => {
          other.setAttribute('aria-pressed', String(other === tab));
        });
        rememberDraft();
      });
    });
    descriptionField.addEventListener('input', rememberDraft);
    noteField.addEventListener('input', rememberDraft);
  }

  modal.querySelector('#st_pw_save_base_desc_btn')?.addEventListener('click', async e => {
    const newDesc = modal.querySelector('#st_pw_base_description')?.value ?? '';
    const newNote = modal.querySelector('#st_pw_private_note')?.value ?? '';
    const button = e.currentTarget;
    button.disabled = true;
    try {
      if (!(await updateHostPersonaData(selectedPersona.avatarId, { description: newDesc }))) {
        globalThis.toastr?.error?.('人设描述未保存，请重试');
        return;
      }
      meta.note = newNote;
      saveSettings();
      const draft = state.wardrobeDrafts.get(selectedPersona.avatarId);
      if (draft) Object.assign(draft.saved, { desc: newDesc, note: newNote });
      globalThis.toastr?.success?.('已保存');
    } finally {
      button.disabled = false;
    }
  });

  if (!profileEditor) modal.querySelector('#st_pw_private_note')?.addEventListener('change', (e) => {
    meta.note = e.target.value;
    saveSettings();
  });

  // ==================== 变体克隆 & 状态快照预设事件 ====================
  modal.querySelector('.st-pw-save-preset-btn')?.addEventListener('click', async () => {
    const defaultName = `状态 #${(meta.presets?.length || 0) + 1}`;
    const name = await promptUserText('保存状态快照预设', defaultName, {
      subtitle: '例如：日常态 / 战斗态 / IF线',
    });
    if (!name || !name.trim()) return;
    const snap = await captureCurrentPersonaSnapshot(selectedPersona, name.trim());
    if (!snap) return;
    meta.presets.push(snap);
    meta.activePresetId = snap.id;
    saveSettings();
    rerenderPanels();
    globalThis.toastr?.success?.(`已保存状态快照「${snap.name}」`);
  });

  modal.querySelector('.st-pw-clone-variant-btn')?.addEventListener('click', async () => {
    await clonePersonaVariant(selectedPersona);
  });

  modal.querySelectorAll('.st-pw-apply-preset-btn').forEach((el) => {
    el.addEventListener('click', async (e) => {
      e.stopPropagation();
      const presetId = el.getAttribute('data-preset-id');
      if (presetId) {
        await applyPersonaSnapshotPreset(selectedPersona, presetId);
      }
    });
  });

  modal.querySelectorAll('.st-pw-overwrite-preset-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const presetId = btn.getAttribute('data-preset-id');
      const idx = meta.presets.findIndex((p) => p.id === presetId);
      if (idx === -1) return;
      const oldPreset = meta.presets[idx];
      const updated = await captureCurrentPersonaSnapshot(
        selectedPersona,
        oldPreset.name,
        oldPreset.id
      );
      if (!updated) return;
      meta.presets[idx] = updated;
      meta.activePresetId = updated.id;
      saveSettings();
      rerenderPanels();
      globalThis.toastr?.success?.(`已用当前状态更新快照「${updated.name}」`);
    });
  });

  modal.querySelectorAll('.st-pw-preset-to-variant-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const presetId = btn.getAttribute('data-preset-id');
      const preset = meta.presets.find((p) => p.id === presetId);
      if (!preset) return;
      await clonePersonaVariant(selectedPersona, { fromPreset: preset });
    });
  });

  modal.querySelectorAll('.st-pw-delete-preset-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const presetId = btn.getAttribute('data-preset-id');
      const preset = meta.presets.find((p) => p.id === presetId);
      if (!preset) return;
      if (
        !(await confirmUserAction('删除状态快照', `确定删除状态快照「${preset.name}」吗？`))
      ) {
        return;
      }
      meta.presets = meta.presets.filter((p) => p.id !== presetId);
      if (meta.activePresetId === presetId) {
        meta.activePresetId = '';
      }
      saveSettings();
      rerenderPanels();
    });
  });

  // ==================== 使用足迹统计（聊过角色卡 · 聊天档 · 时长）事件 ====================
  modal.querySelectorAll('.st-pw-toggle-stats-detail-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.showStatsDetail = !state.showStatsDetail;
      rerenderPanels();
    });
  });

  modal.querySelectorAll('.st-pw-reset-user-stats-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (
        !(await confirmUserAction(
          '清空使用统计记录',
          `确定清空「${selectedPersona.name}」的使用统计记录吗？`
        ))
      ) {
        return;
      }
      meta.usageStats = { chats: {}, extraLiveMs: 0 };
      saveSettings();
      rerenderPanels();
    });
  });
}

async function openActivePromptPreviewModal(opener) {
  const personas = getHostPersonas();
  const active = personas.find((p) => p.isActive);
  let chat = [];
  try {
    chat = getContext().chat || [];
  } catch (_e) {}

  const { blocks, summary } = await evaluateActivePersonaInjections(chat);

  let modal = document.querySelector('#st_pw_preview_modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'st_pw_preview_modal';
    modal.dataset.stnPart = 'overlay';
    modal.className = 'st-pw-modal-backdrop';
    document.body.appendChild(modal);
  }
  inheritEmbeddedWardrobePalette(modal);
  bindModalBackdropEvents(modal);
  bindAvatarErrorFallback(modal);

  const avatar = active && (currentRotationImage({ kind: 'persona', id: active.avatarId }) || active.avatarUrl);
  // 与实际注入顺序一致；每一段原文紧跟自己的来源和命中原因，不再分成两份长列表。
  const hits = summary.map((item, index) => {
    const source = item.book ? `${item.book} · ${item.title}` : '随身设定';
    return `<div class="st-pw-preview-hit">
      <div class="st-pw-preview-meta">
        <i aria-hidden="true" class="fa-solid fa-${item.book ? 'book' : 'bookmark'}"></i>
        <strong>${escapeAttr(source)}</strong>
        <span>${escapeAttr(item.reason)}</span>
      </div>
      <div class="st-pw-preview-text">${escapeAttr(blocks[index])}</div>
    </div>`;
  }).join('');

  modal.innerHTML = `
    <div data-stn-part="dialog" data-stn-dialog="prompt" class="st-pw-preview-sheet" role="dialog" aria-modal="true" aria-labelledby="st_pw_preview_heading">
      <div class="st-pw-preview-head">
        ${avatar ? `<img class="b-loaded loaded" src="${escapeAttr(avatar)}" alt="" decoding="async"
          data-no-lazy="1" data-loaded="true" data-real-src="${escapeAttr(avatar)}" data-avatar-id="${escapeAttr(active.avatarId)}"
          data-fallback-src="${escapeAttr(resolvePersonaDirectAvatarUrl(active.avatarId))}" />` : ''}
        <div id="st_pw_preview_heading">
          <strong>当前生效预览</strong>
          <span title="${escapeAttr(active?.name)}">${escapeAttr(active?.name || '暂无生效人设')}</span>
        </div>
        <button type="button" class="st-pw-close-preview-btn" aria-label="关闭预览" title="关闭">
          <i class="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>
      </div>
      <div data-stn-part="segments" class="st-pw-preview-tabs" role="tablist" aria-label="预览内容">
        <button type="button" role="tab" id="st_pw_desc_tab" aria-controls="st_pw_desc_panel" aria-selected="true">原生人设描述</button>
        <button type="button" role="tab" id="st_pw_hits_tab" aria-controls="st_pw_hits_panel" aria-selected="false" tabindex="-1">
          本轮命中 <span>${summary.length}</span>
        </button>
      </div>
      <div role="tabpanel" tabindex="0" id="st_pw_desc_panel" aria-labelledby="st_pw_desc_tab">
        <div class="st-pw-preview-meta">
          <i class="fa-solid fa-book" aria-hidden="true"></i>
          主绑定世界书 <strong>${escapeAttr(active?.lorebook || '未绑定')}</strong>
        </div>
        ${active?.description
          ? `<div class="st-pw-preview-text">${escapeAttr(active.description)}</div>`
          : '<div class="st-pw-preview-empty">暂无人设描述</div>'}
      </div>
      <div role="tabpanel" tabindex="0" id="st_pw_hits_panel" aria-labelledby="st_pw_hits_tab" hidden>
        ${hits || '<div class="st-pw-preview-empty">本轮未命中附加书或随身设定</div>'}
      </div>
    </div>
  `;

  const sheet = modal.querySelector('.st-pw-preview-sheet');
  const closeButton = sheet.querySelector('.st-pw-close-preview-btn');
  const tabs = Array.from(sheet.querySelectorAll('[role="tab"]'));
  const panels = Array.from(sheet.querySelectorAll('[role="tabpanel"]'));
  const select = index => {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    tabs[index].focus({ preventScroll: true });
  };
  tabs.forEach((tab, i) => tab.addEventListener('click', () => select(i)));
  closeButton.addEventListener('click', () => {
    modal.classList.add('st-pw-hidden');
    opener?.focus({ preventScroll: true });
  });
  sheet.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closeButton.click();
    } else if (event.key === 'Tab') {
      const panel = panels.find(p => !p.hidden);
      if (event.shiftKey && event.target === closeButton) {
        event.preventDefault();
        panel.focus();
      } else if (!event.shiftKey && event.target === panel) {
        event.preventDefault();
        closeButton.focus();
      }
    } else if (tabs.includes(event.target) && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      select(event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - tabs.indexOf(event.target));
    }
  });
  modal.classList.remove('st-pw-hidden');
  tabs[0].focus({ preventScroll: true });
}

function buildGroupedTreeSectionsHtml(personas, selectedAvatarId, characterGroups, customGroups, ungroupedMembers, q, compact = false) {
  const { sortBy = 'default', viewMode = 'standard' } = getSettings();
  // Extra row actions belong to the embedded standard list only. Themes opt in via CSS.
  const rowTools = compact && !state.multiSelectMode && viewMode === 'standard';
  const renderRow = (persona, options) => renderPersonaRowHtml(persona, selectedAvatarId, { rowTools, ...options });
  let viewFilter = state.activeFilter;
  const scope = compact ? {
    global: p => !p.isLukerCharacterOnly,
    dedicated: p => p.isLukerCharacterOnly,
    fav: p => p.meta.favorite,
    chatted: p => {
      const usage = getPersonaUsageSummary(p.avatarId);
      return usage.chatCount > 0 || usage.durationMs > 0;
    },
  }[viewFilter] : null;
  if (scope) {
    personas = personas.filter(scope);
    const byId = new Set(personas.map(p => p.avatarId));
    const inScope = p => byId.has(p.avatarId);
    const clipGroups = groups => groups.map(group => ({ ...group, members: group.members.filter(inScope) }))
      .filter(group => group.members.length);
    characterGroups = clipGroups(characterGroups);
    customGroups = clipGroups(customGroups);
    ungroupedMembers = ungroupedMembers.filter(inScope);
    viewFilter = 'all';
  }
  const useFoldState = !q || (compact && state.wardrobeSearchFolding);


  // 单项模式筛选：收藏 / 全局人设 / 卡内专属 / 已聊过
  if (viewFilter === 'fav') {
    const favList = sortPersonasList(
      personas.filter((p) => p.meta.favorite && matchesSearch(p, q)),
      sortBy
    );
    return favList.length
      ? `<div class="st-pw-flat-list-body">${favList.map((p) => renderRow(p)).join('')}</div>`
      : `<div class="st-pw-empty-state">暂无收藏的 User</div>`;
  }
  if (viewFilter === 'global') {
    const globalList = sortPersonasList(
      personas.filter((p) => !p.isLukerCharacterOnly && matchesSearch(p, q)),
      sortBy
    );
    return globalList.length
      ? `<div class="st-pw-flat-list-body">${globalList.map((p) => renderRow(p)).join('')}</div>`
      : `<div class="st-pw-empty-state">无匹配的全局人设</div>`;
  }
  if (viewFilter === 'dedicated') {
    const dedList = sortPersonasList(
      personas.filter((p) => p.isLukerCharacterOnly && matchesSearch(p, q)),
      sortBy
    );
    return dedList.length
      ? `<div class="st-pw-flat-list-body">${dedList.map((p) => renderRow(p)).join('')}</div>`
      : `<div class="st-pw-empty-state">无匹配的卡内专属人设</div>`;
  }
  if (viewFilter === 'chatted') {
    const chattedList = sortPersonasList(
      personas.filter((p) => {
        const u = getPersonaUsageSummary(p.avatarId);
        return (u.chatCount > 0 || u.durationMs > 0) && matchesSearch(p, q);
      }),
      sortBy
    );
    return chattedList.length
      ? `<div class="st-pw-flat-list-body">${chattedList.map((p) => renderRow(p)).join('')}</div>`
      : `<div class="st-pw-empty-state">暂无有聊天记录的 User，可在左侧列表工具点「扫描统计」回溯</div>`;
  }

  const sections = [];

  // 识别「同一通用 User 被原生连线锁到了 >= 3 个单人角色卡」的情况：
  // 避免 1 个通用 User 连了 30 张卡时在全部视图中衍生出 30 个重复的单人文件夹刷屏！
  const soloCharCountByAvatar = new Map();
  for (const cg of characterGroups) {
    if (!cg.isCurrentChar && cg.members.length === 1) {
      const mId = cg.members[0].avatarId;
      soloCharCountByAvatar.set(mId, (soloCharCountByAvatar.get(mId) || 0) + 1);
    }
  }
  const generalMultiBoundMap = new Map();

  const renderCharFolderSection = (cg, { isNested = false } = {}) => {
    const isBatchOpen =
      state.batchAssignTarget?.type === 'character' &&
      state.batchAssignTarget?.name.toLowerCase() === cg.name.toLowerCase();
    const visibleMembers = sortPersonasList(
      cg.members.filter((p) => matchesSearch(p, q)),
      sortBy
    );
    if (q && visibleMembers.length === 0) return '';
    const isCollapsed = useFoldState && state.collapsedSections.has(cg.id);

    return `
      <div class="st-pw-folder-section ${isNested ? 'st-pw-subfolder-section' : ''}" data-section-id="${escapeAttr(cg.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${escapeAttr(cg.id)}">
            <i class="fa-solid fa-chevron-${isCollapsed ? 'right' : 'down'} st-pw-folder-arrow"></i>
            ${
              cg.avatarUrl
                ? `<img class="st-pw-folder-char-avatar" src="${escapeAttr(cg.avatarUrl)}" loading="lazy" decoding="async" alt="" onerror="this.style.display='none'" />`
                : `<i class="fa-solid fa-user-tag st-pw-folder-icon"></i>`
            }
            <span class="st-pw-folder-name" title="${escapeAttr(cg.name)}">${sanitizeHtml(cg.name)}</span>
            <span class="st-pw-folder-count">${cg.members.length}</span>
            ${cg.isCurrentChar ? `<span data-stn-part="badge" class="st-pw-tiny-tag">当前角色</span>` : ''}
          </div>
          <div class="st-pw-folder-actions">
            ${
              state.multiSelectMode && !isCollapsed && visibleMembers.length > 0
                ? `<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>`
                : ''
            }
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-char" data-char-name="${escapeAttr(cg.name)}" title="勾选/管理绑定到此角色下的多个 User">
              <i class="fa-solid fa-user-plus"></i>
            </button>
          </div>
        </div>
        ${isBatchOpen ? renderBatchChecklistHtml('character', cg.name, personas) : ''}
        ${
          !isCollapsed
            ? `<div class="st-pw-folder-body">${
                visibleMembers.length
                  ? visibleMembers.map((p) => renderRow(p)).join('')
                  : `<div class="st-pw-muted-hint">无匹配项</div>`
              }</div>`
            : ''
        }
      </div>
    `;
  };

  // 1) 自动角色分组：
  //    - 当前正在聊的角色：单独置顶直出，方便一秒切换本卡人设；
  //    - 其他所有历史角色绑定组：在「全部」视图下统一收纳进默认折叠的「其他角色绑定」总文件夹，彻底解决多卡绑定刷满顶部的痛点！
  const otherCharSubHtmls = [];
  const otherCharUniqueIds = new Set();
  let otherCharGroupCount = 0;

  for (const cg of characterGroups) {
    if (viewFilter !== 'all' && viewFilter !== cg.id) continue;

    // 若用户专门筛选了某一个角色，或它是当前正在聊天的角色，直接在顶层展示
    if (viewFilter === cg.id || cg.isCurrentChar) {
      const html = renderCharFolderSection(cg, { isNested: false });
      if (html) sections.push(html);
      continue;
    }

    const isBatchOpen =
      state.batchAssignTarget?.type === 'character' &&
      state.batchAssignTarget?.name.toLowerCase() === cg.name.toLowerCase();

    if (
      !isBatchOpen &&
      cg.members.length === 1 &&
      (soloCharCountByAvatar.get(cg.members[0].avatarId) || 0) >= 3
    ) {
      const p = cg.members[0];
      generalMultiBoundMap.set(p.avatarId, p);
      continue;
    }

    const subHtml = renderCharFolderSection(cg, { isNested: true });
    if (subHtml) {
      otherCharSubHtmls.push(subHtml);
      otherCharGroupCount++;
      for (const m of cg.members) otherCharUniqueIds.add(m.avatarId);
    }
  }

  // 绑定了 >= 3 个单人角色卡的通用人设聚合组，也一并归入「其他角色绑定」内部
  if (viewFilter === 'all' && generalMultiBoundMap.size > 0) {
    const generalMembers = sortPersonasList(
      [...generalMultiBoundMap.values()].filter(
        (p) => getProfileGroups(p.meta).length === 0 && matchesSearch(p, q)
      ),
      sortBy
    );
    if (generalMembers.length > 0) {
      const isGenCollapsed = useFoldState && state.collapsedSections.has('multi_char_general');
      for (const m of generalMembers) otherCharUniqueIds.add(m.avatarId);
      otherCharGroupCount++;
      otherCharSubHtmls.push(`
        <div class="st-pw-folder-section st-pw-subfolder-section" data-section-id="multi_char_general">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="multi_char_general">
              <i class="fa-solid fa-chevron-${isGenCollapsed ? 'right' : 'down'} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-users-gear st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">多角色通用绑定</span>
              <span class="st-pw-folder-count">${generalMembers.length}</span>
            </div>
            ${
              state.multiSelectMode && !isGenCollapsed && generalMembers.length > 0
                ? `<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section">全选本组</button></div>`
                : ''
            }
          </div>
          ${
            !isGenCollapsed
              ? `<div class="st-pw-folder-body">${generalMembers
                  .map((p) => renderRow(p))
                  .join('')}</div>`
              : ''
          }
        </div>
      `);
    }
  }

  if (viewFilter === 'all' && otherCharSubHtmls.length > 0) {
    const isArchiveCollapsed = useFoldState && state.collapsedSections.has('other_chars_archive');
    sections.push(`
      <div class="st-pw-folder-section st-pw-parent-folder-section st-pw-char-archive-section" data-section-id="other_chars_archive">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="other_chars_archive">
            <i class="fa-solid fa-chevron-${isArchiveCollapsed ? 'right' : 'down'} st-pw-folder-arrow"></i>
            <i class="fa-solid fa-masks-theater st-pw-folder-icon"></i>
            <span class="st-pw-folder-name">其他角色绑定</span>
            <span class="st-pw-folder-count">${otherCharUniqueIds.size}</span>
            <span data-stn-part="badge" class="st-pw-tiny-tag">${otherCharGroupCount}组</span>
          </div>
        </div>
        ${
          !isArchiveCollapsed
            ? `<div class="st-pw-subfolders-wrap">${otherCharSubHtmls.join('')}</div>`
            : ''
        }
      </div>
    `);
  }

  // 2) 用户自定义分组：支持一级独立组 & 「一级大类 -> 二级子组」两级嵌套树
  const renderCustomLeafFolder = (
    grp,
    { displayTitle = grp.name, isSubfolder = false, idx = 0, total = 1, allowReorder = false } = {}
  ) => {
    const visibleMembers = sortPersonasList(
      grp.members.filter((p) => matchesSearch(p, q)),
      sortBy
    );
    if (q && visibleMembers.length === 0) return '';
    const isCollapsed = useFoldState && state.collapsedSections.has(grp.id);
    const isBatchOpen =
      state.batchAssignTarget?.type === 'group' &&
      state.batchAssignTarget?.name === grp.name;

    return `
      <div class="st-pw-folder-section ${isSubfolder ? 'st-pw-subfolder-section' : ''}" data-section-id="${escapeAttr(grp.id)}">
        <div class="st-pw-folder-header">
          <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${escapeAttr(grp.id)}">
            <i class="fa-solid fa-chevron-${isCollapsed ? 'right' : 'down'} st-pw-folder-arrow"></i>
            <i class="fa-${grp.isSameNameGroup ? 'solid fa-user-group' : isSubfolder ? 'solid fa-folder-tree' : 'regular fa-folder'} st-pw-folder-icon"></i>
            <span class="st-pw-folder-name" title="${escapeAttr(displayTitle)}">${sanitizeHtml(displayTitle)}</span>
            <span class="st-pw-folder-count">${grp.members.length}</span>
            ${grp.isSameNameGroup ? `<span data-stn-part="badge" class="st-pw-tiny-tag st-pw-samename-tag" title="同名 User 自动聚合分组">同名</span>` : ''}
          </div>
          <div class="st-pw-folder-actions">
            ${
              state.multiSelectMode && !isCollapsed && visibleMembers.length > 0
                ? `<button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="全选或取消本组所有可见人设">全选本组</button>`
                : ''
            }
            ${compact && !state.multiSelectMode && !isCollapsed ? '<button data-stn-intent="refresh" type="button" class="st-pw-sync-cloud-avatars-btn st-pw-folder-refresh" style="display:var(--st-pw-folder-refresh,none)" title="同步刷新图床或云端头像缓存"><i class="fa-solid fa-rotate" aria-hidden="true"></i>刷新头像</button>' : ''}
            ${compact && state.multiSelectMode ? '' : compact ? renderWardrobeMenu('分组操作：' + displayTitle, `
                <button data-stn-intent="export" type="button" data-pw-share-group="${escapeAttr(grp.name)}" data-operation="export" data-parent="false"><i aria-hidden="true" class="fa-solid fa-file-export"></i><span>导出本组</span></button>
                <button data-stn-intent="import" type="button" data-pw-share-group="${escapeAttr(grp.name)}" data-operation="import" data-parent="false"><i aria-hidden="true" class="fa-solid fa-file-import"></i><span>导入到本组</span></button>
              <button type="button" class="st-pw-open-reorder" data-order-parent="${escapeAttr(isSubfolder ? splitGroupPath(grp.name).parent : '')}"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
              <button type="button" class="st-pw-move-group-btn" data-group-name="${escapeAttr(grp.name)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此分组</span></button>
              <button data-stn-intent="add" type="button" class="st-pw-open-batch-group" data-group-name="${escapeAttr(grp.name)}"><i aria-hidden="true" class="fa-solid fa-user-plus"></i><span>添加成员</span></button>
              <button data-stn-intent="rename" type="button" class="st-pw-rename-group-btn" data-group-name="${escapeAttr(grp.name)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>重命名</span></button>
              <button data-stn-intent="delete" type="button" class="st-pw-delete-group-btn st-pw-danger" data-group-name="${escapeAttr(grp.name)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除分组</span></button>`) : `
            ${
              allowReorder && idx > 1
                ? `<button type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${escapeAttr(grp.name)}" data-move-dir="top" title="置顶此分组"><i class="fa-solid fa-angles-up"></i></button>`
                : ''
            }
            ${
              allowReorder && idx > 0
                ? `<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${escapeAttr(grp.name)}" data-move-dir="up" title="上移分组"><i class="fa-solid fa-arrow-up"></i></button>`
                : ''
            }
            ${
              allowReorder && idx < total - 1
                ? `<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-move-group-btn" data-group-name="${escapeAttr(grp.name)}" data-move-dir="down" title="下移分组"><i class="fa-solid fa-arrow-down"></i></button>`
                : ''
            }
            <button type="button" class="st-pw-icon-btn st-pw-open-batch-group" data-group-name="${escapeAttr(grp.name)}" title="编辑分组（可设上级大类、改名、批量增减组员）">
              <i class="fa-solid fa-user-plus"></i>
            </button>
            <button type="button" class="st-pw-icon-btn st-pw-rename-group-btn" data-group-name="${escapeAttr(grp.name)}" title="编辑分组名称与所属上级大类">
              <i class="fa-solid fa-pen"></i>
            </button>
            <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-delete-group-btn" data-group-name="${escapeAttr(grp.name)}" title="删除分组">
              <i class="fa-solid fa-trash-can"></i>
            </button>`}
          </div>
        </div>
        ${isBatchOpen ? renderBatchChecklistHtml('group', grp.name, personas) : ''}
        ${
          !isCollapsed
            ? `<div class="st-pw-folder-body">${
                visibleMembers.length
                  ? visibleMembers
                      .map((p) =>
                        renderRow(p, { currentGroupName: grp.name })
                      )
                      .join('')
                  : `<div class="st-pw-muted-hint">组内暂无 User，${compact ? '在分组菜单里添加成员' : '点右上角小人图标可批量勾选加入'}</div>`
              }</div>`
            : ''
        }
      </div>
    `;
  };

  if (viewFilter.startsWith('group:')) {
    const targetGrp = customGroups.find((g) => g.id === viewFilter);
    if (targetGrp) {
      const html = renderCustomLeafFolder(targetGrp, {
        displayTitle: targetGrp.name,
        isSubfolder: false,
        allowReorder: false,
      });
      if (html) sections.push(html);
    }
  } else if (viewFilter === 'all' || viewFilter.startsWith('gparent:')) {
    const hierarchy = buildCustomGroupHierarchy(customGroups);
    const showTopReorder = viewFilter === 'all' && hierarchy.length > 1;

    for (let topIdx = 0; topIdx < hierarchy.length; topIdx++) {
      const node = hierarchy[topIdx];
      if (viewFilter.startsWith('gparent:') && viewFilter !== node.sectionId) {
        continue;
      }

      if (node.kind === 'leaf') {
        const leafHtml = renderCustomLeafFolder(node.group, {
          displayTitle: node.group.name,
          isSubfolder: false,
          idx: topIdx,
          total: hierarchy.length,
          allowReorder: showTopReorder,
        });
        if (leafHtml) sections.push(leafHtml);
        continue;
      }

      // 一级大类节点（包含子分组，及可选的直接归属成员）
      const directVisible = node.directGroup
        ? sortPersonasList(
            node.directGroup.members.filter((p) => matchesSearch(p, q)),
            sortBy
          )
        : [];
      const childHtmls = [];
      const allowChildReorder = node.children.length > 1;
      for (let cIdx = 0; cIdx < node.children.length; cIdx++) {
        const ch = node.children[cIdx];
        const chHtml = renderCustomLeafFolder(ch.group, {
          displayTitle: ch.childName,
          isSubfolder: true,
          idx: cIdx,
          total: node.children.length,
          allowReorder: allowChildReorder,
        });
        if (chHtml) childHtmls.push(chHtml);
      }

      if (q && directVisible.length === 0 && childHtmls.length === 0) {
        continue;
      }

      const isParentCollapsed =
        useFoldState &&
        (compact || viewFilter !== node.sectionId) &&
        state.collapsedSections.has(node.sectionId);

      sections.push(`
        <div class="st-pw-folder-section st-pw-parent-folder-section" data-section-id="${escapeAttr(node.sectionId)}">
          <div class="st-pw-folder-header st-pw-parent-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="${escapeAttr(node.sectionId)}">
              <i class="fa-solid fa-chevron-${isParentCollapsed ? 'right' : 'down'} st-pw-folder-arrow"></i>
              <i class="fa-solid fa-folder${isParentCollapsed ? '' : '-open'} st-pw-folder-icon"></i>
              <span class="st-pw-folder-name">${sanitizeHtml(node.parentName)}</span>
              <span class="st-pw-folder-count">${node.uniqueCount}</span>
              <span data-stn-part="badge" class="st-pw-tiny-tag">${node.children.length}子组</span>
            </div>
            <div class="st-pw-folder-actions">
              ${compact && state.multiSelectMode ? '' : compact ? renderWardrobeMenu('分组操作：' + node.parentName, `
                <button data-stn-intent="export" type="button" data-pw-share-group="${escapeAttr(node.parentName)}" data-operation="export" data-parent="true"><i aria-hidden="true" class="fa-solid fa-file-export"></i><span>导出本组</span></button>
                <button type="button" class="st-pw-open-reorder"><i aria-hidden="true" class="fa-solid fa-arrows-up-down"></i><span>调整分组顺序</span></button>
                <button type="button" class="st-pw-open-reorder" data-order-parent="${escapeAttr(node.parentName)}"><i aria-hidden="true" class="fa-solid fa-list-ol"></i><span>调整子组顺序</span></button>
                <button type="button" class="st-pw-move-parent-group-btn" data-parent-name="${escapeAttr(node.parentName)}" data-move-dir="top"><i aria-hidden="true" class="fa-solid fa-angles-up"></i><span>置顶此大类</span></button>
                <button data-stn-intent="create" type="button" class="st-pw-add-subgroup-btn" data-parent-name="${escapeAttr(node.parentName)}"><i aria-hidden="true" class="fa-solid fa-folder-plus"></i><span>新建子组</span></button>
                <button type="button" class="st-pw-rename-parent-group-btn" data-parent-name="${escapeAttr(node.parentName)}"><i aria-hidden="true" class="fa-solid fa-pen"></i><span>编辑大类</span></button>
                <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-delete-parent-group-btn st-pw-danger" data-parent-name="${escapeAttr(node.parentName)}"><i aria-hidden="true" class="fa-solid fa-trash-can"></i><span>删除大类</span></button>`) : `
              ${
                showTopReorder && topIdx > 1
                  ? `<button type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${escapeAttr(node.parentName)}" data-move-dir="top" title="置顶此大类"><i class="fa-solid fa-angles-up"></i></button>`
                  : ''
              }
              ${
                showTopReorder && topIdx > 0
                  ? `<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${escapeAttr(node.parentName)}" data-move-dir="up" title="上移大类"><i class="fa-solid fa-arrow-up"></i></button>`
                  : ''
              }
              ${
                showTopReorder && topIdx < hierarchy.length - 1
                  ? `<button data-stn-intent="move" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-move-parent-group-btn" data-parent-name="${escapeAttr(node.parentName)}" data-move-dir="down" title="下移大类"><i class="fa-solid fa-arrow-down"></i></button>`
                  : ''
              }
              <button data-stn-intent="create" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-add-subgroup-btn" data-parent-name="${escapeAttr(node.parentName)}" title="在「${escapeAttr(node.parentName)}」下新建子分组">
                <i class="fa-solid fa-folder-plus"></i>
              </button>
              <button type="button" class="st-pw-icon-btn st-pw-rename-parent-group-btn" data-parent-name="${escapeAttr(node.parentName)}" title="编辑大类「${escapeAttr(node.parentName)}」（改名 / 批量勾选已有分组并入或移出）">
                <i class="fa-solid fa-pen"></i>
              </button>
              <button data-stn-intent="delete" data-stn-part="icon" type="button" class="st-pw-icon-btn st-pw-delete-parent-group-btn" data-parent-name="${escapeAttr(node.parentName)}" title="删除大类「${escapeAttr(node.parentName)}」及其子分组">
                <i class="fa-solid fa-trash-can"></i>
              </button>`}
            </div>
          </div>
          ${
            !isParentCollapsed
              ? `
                ${
                  directVisible.length > 0
                    ? `<div class="st-pw-folder-body">${directVisible
                        .map((p) =>
                          renderRow(p, {
                            currentGroupName: node.parentName,
                          })
                        )
                        .join('')}</div>`
                    : ''
                }
                <div class="st-pw-subfolders-wrap">${childHtmls.join('')}</div>
              `
              : ''
          }
        </div>
      `);
    }
  }

  // 3) 未分组 User
  if (viewFilter === 'all' || viewFilter === 'ungrouped') {
    const visibleUngrouped = sortPersonasList(
      ungroupedMembers.filter((p) => matchesSearch(p, q)),
      sortBy
    );
    if (characterGroups.length === 0 && customGroups.length === 0) {
      return visibleUngrouped.length
        ? `<div class="st-pw-flat-list-body">${visibleUngrouped.map((p) => renderRow(p)).join('')}</div>`
        : `<div class="st-pw-empty-state">无匹配人设</div>`;
    }
    if (visibleUngrouped.length > 0 || viewFilter === 'ungrouped') {
      const isCollapsed = state.collapsedSections.has('ungrouped');
      sections.push(`
        <div class="st-pw-folder-section" data-section-id="ungrouped">
          <div class="st-pw-folder-header">
            <div class="st-pw-folder-title-wrap st-pw-folder-toggle" data-section-id="ungrouped">
              <i class="fa-solid fa-chevron-${isCollapsed ? 'right' : 'down'} st-pw-folder-arrow"></i>
              <span class="st-pw-folder-name st-pw-muted">未分组</span>
              <span class="st-pw-folder-count">${visibleUngrouped.length}</span>
            </div>
            ${
              state.multiSelectMode && !isCollapsed && visibleUngrouped.length > 0
                ? `<div class="st-pw-folder-actions"><button type="button" class="st-pw-link-btn st-pw-multi-select-section" title="一键全选未分组人设">全选本组</button></div>`
                : ''
            }
          </div>
          ${
            !isCollapsed
              ? `<div class="st-pw-folder-body">${visibleUngrouped
                  .map((p) => renderRow(p))
                  .join('')}</div>`
              : ''
          }
        </div>
      `);
    }
  }

  return sections.length ? sections.join('') : `<div class="st-pw-empty-state">无匹配人设</div>`;
}

function syncQuickEntryButtons() {
  return; // bundled inside StarNav
  const settings = getSettings();
  const hasUpdate = Boolean(state.updateAvailable && !state.updateDismissedThisSession);

  let topBtn = document.querySelector('#st_pw_topbar_btn');
  if (!settings.showTopbarButton) {
    topBtn?.remove();
    topBtn = null;
  } else if (!topBtn) {
    const topBarHolder =
      document.querySelector('#top-settings-holder') ||
      document.querySelector('#top-bar');
    if (topBarHolder) {
      topBtn = document.createElement('div');
      topBtn.id = 'st_pw_topbar_btn';
      topBtn.className = 'drawer st-pw-topbar-drawer';
      topBtn.innerHTML = `
        <div class="drawer-toggle st-pw-topbar-toggle-wrap">
          <div class="drawer-icon fa-solid fa-id-card-clip fa-fw closedIcon" title="User 人设管理"></div>
        </div>
      `;
      topBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openNativePersonaDrawer();
      });
      topBarHolder.appendChild(topBtn);
    }
  }
  if (topBtn) {
    const toggleWrap = topBtn.querySelector('.drawer-toggle');
    let dot = topBtn.querySelector('.st-pw-update-dot');
    if (hasUpdate && toggleWrap && !dot) {
      dot = document.createElement('span');
      dot.className = 'st-pw-update-dot';
      dot.title = 'User 人设管理有新版本可更新';
      toggleWrap.appendChild(dot);
    } else if (!hasUpdate && dot) {
      dot.remove();
    }
  }

  let wandBtn = document.querySelector('#st_pw_wand_btn');
  if (!settings.showWandButton) {
    wandBtn?.remove();
    wandBtn = null;
  } else if (!wandBtn) {
    const extMenu = document.querySelector('#extensionsMenu');
    if (extMenu) {
      wandBtn = document.createElement('div');
      wandBtn.id = 'st_pw_wand_btn';
      wandBtn.className = 'list-group-item flex-container flexGap5 interactable';
      wandBtn.tabIndex = 0;
      wandBtn.innerHTML = `
        <div class="fa-solid fa-id-card-clip extensionsMenuExtensionButton"></div>
        <span>User 人设管理</span>
      `;
      wandBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openNativePersonaDrawer({ fromWandClick: true });
      });
      extMenu.appendChild(wandBtn);
    }
  }
  if (wandBtn) {
    let badge = wandBtn.querySelector('.st-pw-wand-update-pill');
    if (hasUpdate && !badge) {
      badge = document.createElement('span');
      badge.className = 'st-pw-tiny-tag st-pw-wand-update-pill';
      badge.textContent = '有更新';
      wandBtn.appendChild(badge);
    } else if (!hasUpdate && badge) {
      badge.remove();
    }
  }

  const checkBtnInSettings = document.querySelector('#st_pw_check_update_btn');
  if (checkBtnInSettings) {
    checkBtnInSettings.disabled = Boolean(state.isCheckingUpdate || state.isUpdatingExtension);
    checkBtnInSettings.textContent = state.isUpdatingExtension
      ? '更新中…'
      : state.isCheckingUpdate
        ? '检查中…'
        : state.updateAvailable
          ? '✨ 一键更新新版本'
          : `检查更新 (v${CURRENT_EXT_VERSION})`;
  }
}

async function mountSettingsPanel() {
  if (document.querySelector('#st_persona_wardrobe_settings')) return;
  const context = getContext();
  let html = '';

  if (typeof context.renderExtensionTemplateAsync === 'function') {
    try {
      html = await context.renderExtensionTemplateAsync(EXTENSION_FOLDER, 'settings', {});
    } catch (_e) {}
  }
  if (!html && globalThis.jQuery) {
    try {
      html = await globalThis.jQuery.get(`scripts/extensions/${EXTENSION_FOLDER}/settings.html`);
    } catch (_e) {}
  }

  const container =
    document.querySelector('#extensions_settings2') ||
    document.querySelector('#extensions_settings');
  if (!container || !html) return;

  container.insertAdjacentHTML('beforeend', html);

  const settings = getSettings();
  const bindCheckbox = (selector, key, afterChange) => {
    const el = document.querySelector(selector);
    if (!el) return;
    el.checked = Boolean(settings[key]);
    el.addEventListener('change', () => {
      settings[key] = el.checked;
      saveSettings();
      afterChange?.();
    });
  };

  bindCheckbox('#st_pw_enabled', 'enabled');
  bindCheckbox('#st_pw_takeover_chat_selector', 'takeoverChatPersonaSelector');
  bindCheckbox('#st_pw_show_topbar', 'showTopbarButton', syncQuickEntryButtons);
  bindCheckbox('#st_pw_show_wand', 'showWandButton', syncQuickEntryButtons);
  bindCheckbox('#st_pw_auto_switch_char', 'autoSwitchOnCharacterChat');
  bindCheckbox('#st_pw_auto_group_samename', 'autoGroupSameName', () => {
    if (settings.autoGroupSameName) {
      settings.excludedAutoSameNames = [];
      saveSettings();
    }
    invalidateRenderedHtmlCache();
    refreshAllViews();
  });
  bindCheckbox('#st_pw_auto_check_update', 'autoCheckUpdate');

  document.querySelector('#st_pw_check_update_btn')?.addEventListener('click', async () => {
    if (state.updateAvailable) {
      await performExtensionSelfUpdate();
    } else {
      await checkExtensionUpdateStatus({ manual: true });
    }
  });

  const scanInput = document.querySelector('#st_pw_scan_depth');
  if (scanInput) {
    scanInput.value = String(settings.scanDepth ?? 5);
    scanInput.addEventListener('change', () => {
      settings.scanDepth = Math.max(1, Math.min(50, Number(scanInput.value) || 5));
      saveSettings();
    });
  }

  document.querySelector('#st_pw_open_wardrobe_btn')?.addEventListener('click', () => {
    openNativePersonaDrawer();
  });

  document.querySelector('#st_pw_drawer_jump_book_btn')?.addEventListener('click', () => {
    const active = currentChatPersonas().find((p) => p.isActive);
    jumpToWorldbookInHost(active?.lorebook, { fromWardrobeModal: false });
  });

  document.querySelector('#st_pw_drawer_popup_book_btn')?.addEventListener('click', () => {
    const active = currentChatPersonas().find((p) => p.isActive);
    openWorldbookInspectorModal(active?.lorebook);
  });

  document.querySelector('#st_pw_export_btn')?.addEventListener('click', () => {
    triggerJsonDownload(
      `st-persona-wardrobe-${new Date().toISOString().slice(0, 10)}.json`,
      getSettings()
    );
  });

  const importFile = document.querySelector('#st_pw_import_file');
  document.querySelector('#st_pw_import_btn')?.addEventListener('click', () => {
    importFile?.click();
  });
  importFile?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed && Array.isArray(parsed.personas)) {
        await importPersonaSharePackData(parsed);
        return;
      }
      if (!parsed || typeof parsed !== 'object' || typeof parsed.profiles !== 'object') {
        throw new Error('缺少 profiles 或 personas 字段');
      }
      const current = getSettings();
      if (Array.isArray(parsed.groups)) {
        current.groups = [...new Set([...current.groups, ...parsed.groups])];
      }
      Object.assign(current.profiles, parsed.profiles);
      invalidateRenderedHtmlCache();
      saveSettings();
      refreshAllViews();
      globalThis.toastr?.success?.('配置已导入');
    } catch (err) {
      globalThis.toastr?.error?.(`导入失败：${err.message}`);
    } finally {
      importFile.value = '';
    }
  });
}

function ensureStylesheetCacheBusted(versionStr) {
  try {
    document
      .querySelectorAll('link[rel="stylesheet"]')
      .forEach((link) => {
        const href = link.getAttribute('href') || '';
        if (href.includes('st-persona-wardrobe/style.css') && !href.includes(`v=${versionStr}`)) {
          const cleanHref = href.split('?')[0];
          link.setAttribute('href', `${cleanHref}?v=${versionStr}`);
        }
      });
  } catch (_e) {}
}

/**
 * 查询本扩展在当前酒馆中的安装作用域（local 用户目录 / global 全局目录），
 * 仅调用宿主同源接口 /api/extensions/discover
 */
async function resolveExtensionInstallScope() {
  try {
    const context = getContext();
    const headers =
      typeof context.getRequestHeaders === 'function' ? context.getRequestHeaders() : {};
    const res = await fetch('/api/extensions/discover', { method: 'GET', headers });
    if (!res.ok) return { found: false, isGlobal: false };
    const list = await res.json();
    if (!Array.isArray(list)) return { found: false, isGlobal: false };
    const matched = list.find(
      (item) =>
        item?.name === EXTENSION_FOLDER || String(item?.name || '').endsWith(`/${MODULE_ID}`)
    );
    return {
      found: Boolean(matched),
      isGlobal: matched?.type === 'global',
    };
  } catch (_e) {
    return { found: false, isGlobal: false };
  }
}

/**
 * 通过宿主内置同源接口 /api/extensions/version 检查 Git 仓库是否有新版本可更新
 * - 零浏览器端外部请求，完全复用酒馆自身扩展版本检查能力
 * - 启动自动检测带 15 分钟会话冷却且静默容错（断网绝不报错打扰）
 */
async function checkExtensionUpdateStatus({ manual = false } = {}) {
  if (state.isCheckingUpdate || state.isUpdatingExtension) return false;

  if (!manual) {
    if (!getSettings().autoCheckUpdate) return false;
    try {
      if (globalThis.sessionStorage?.getItem(SESSION_HAS_UPDATE_KEY) === '1') {
        state.updateAvailable = true;
        invalidateRenderedHtmlCache();
        refreshAllViews();
      }
      const lastTs = Number(globalThis.sessionStorage?.getItem(SESSION_UPDATE_TS_KEY) || 0);
      if (lastTs > 0 && Date.now() - lastTs < UPDATE_CHECK_COOLDOWN_MS) {
        return state.updateAvailable;
      }
    } catch (_e) {}
  }

  state.isCheckingUpdate = true;
  if (manual) {
    invalidateRenderedHtmlCache();
    refreshAllViews();
  }

  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = ctrl ? setTimeout(() => ctrl.abort(), 12_000) : null;

  try {
    const scope = await resolveExtensionInstallScope();
    state.updateScopeGlobal = scope.isGlobal;

    const context = getContext();
    const headers =
      typeof context.getRequestHeaders === 'function'
        ? context.getRequestHeaders()
        : { 'Content-Type': 'application/json' };

    const res = await fetch('/api/extensions/version', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        extensionName: MODULE_ID,
        global: scope.isGlobal,
      }),
      ...(ctrl ? { signal: ctrl.signal } : {}),
    });

    if (!res.ok) {
      if (manual) {
        globalThis.toastr?.warning?.('无法连接更新检查接口，请确认酒馆网络通畅或在扩展管理中查看');
      }
      return false;
    }

    const data = await res.json();
    try {
      globalThis.sessionStorage?.setItem(SESSION_UPDATE_TS_KEY, String(Date.now()));
    } catch (_e) {}

    if (!data?.remoteUrl) {
      state.updateAvailable = false;
      try {
        globalThis.sessionStorage?.removeItem(SESSION_HAS_UPDATE_KEY);
      } catch (_e) {}
      if (manual) {
        globalThis.toastr?.info?.(
          '当前为本地文件夹拷贝安装（未绑定 Git 仓库），如需在线一键更新建议通过仓库链接安装'
        );
      }
      return false;
    }

    if (data.isUpToDate === false) {
      state.updateAvailable = true;
      if (manual) {
        state.updateDismissedThisSession = false;
      }
      try {
        globalThis.sessionStorage?.setItem(SESSION_HAS_UPDATE_KEY, '1');
      } catch (_e) {}

      if (manual || !state.hasShownAutoUpdateToast) {
        state.hasShownAutoUpdateToast = true;
        globalThis.toastr?.info?.(
          '检测到新版本可更新！打开人设栏点顶部「一键更新」即可直接升级。',
          'User 人设管理 · 发现新版本 ✨',
          {
            timeOut: 8500,
            onclick: () => {
              openNativePersonaDrawer();
            },
          }
        );
      }
      return true;
    }

    state.updateAvailable = false;
    try {
      globalThis.sessionStorage?.removeItem(SESSION_HAS_UPDATE_KEY);
    } catch (_e) {}
    if (manual) {
      const hashShort = data.currentCommitHash
        ? ` · ${String(data.currentCommitHash).slice(0, 7)}`
        : '';
      globalThis.toastr?.success?.(`当前已是最新版本 (v${CURRENT_EXT_VERSION}${hashShort})`);
    }
    return false;
  } catch (_err) {
    if (manual) {
      globalThis.toastr?.warning?.('检查更新超时，请稍后再试或前往扩展管理手动更新');
    }
    return false;
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
    state.isCheckingUpdate = false;
    invalidateRenderedHtmlCache();
    refreshAllViews();
  }
}

/**
 * 调用宿主内置同源接口 /api/extensions/update 原位拉取最新代码并主动刷新浏览器 JS/CSS 缓存
 */
async function performExtensionSelfUpdate() {
  if (state.isUpdatingExtension) return false;
  state.isUpdatingExtension = true;
  invalidateRenderedHtmlCache();
  refreshAllViews();

  try {
    const scope = await resolveExtensionInstallScope();
    const context = getContext();
    const headers =
      typeof context.getRequestHeaders === 'function'
        ? context.getRequestHeaders()
        : { 'Content-Type': 'application/json' };

    const res = await fetch('/api/extensions/update', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        extensionName: MODULE_ID,
        global: scope.isGlobal,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      globalThis.toastr?.error?.(
        `自动更新未完成：${errText || res.statusText}（可前往酒馆扩展管理中手动更新）`
      );
      return false;
    }

    state.updateAvailable = false;
    state.updateDismissedThisSession = false;
    try {
      globalThis.sessionStorage?.removeItem(SESSION_HAS_UPDATE_KEY);
      globalThis.sessionStorage?.setItem(SESSION_UPDATE_TS_KEY, String(Date.now()));
    } catch (_e) {}

    // 主动破除移动端浏览器对旧版 index.js / style.css / manifest.json 的缓存
    await Promise.all(
      ['index.js', 'style.css', 'manifest.json'].map((f) =>
        fetch(`/scripts/extensions/${EXTENSION_FOLDER}/${f}`, { cache: 'reload' }).catch(() => {})
      )
    );

    state.isUpdatingExtension = false;
    invalidateRenderedHtmlCache();
    refreshAllViews();

    const shouldReload = await confirmUserAction(
      '更新已完成 ✨',
      'User 人设管理已拉取最新版本并刷新缓存！现在立即重新加载页面使新功能生效吗？'
    );
    if (shouldReload) {
      saveSettings();
      location.reload();
    } else {
      globalThis.toastr?.success?.('更新已完成，下次刷新页面后生效');
    }
    return true;
  } catch (err) {
    globalThis.toastr?.error?.(`更新失败：${err?.message || err}`);
    return false;
  } finally {
    if (state.isUpdatingExtension) {
      state.isUpdatingExtension = false;
      invalidateRenderedHtmlCache();
      refreshAllViews();
    }
  }
}

export async function mountInlineWardrobe(hostEl, options = {}) {
  await ensureBundledWardrobeInitialized({ backgroundHooks: false });
  if (!hostEl.isConnected) return;
  harvestCurrentNativeDomAvatars();
  state.inlineOptions = options;
  const { initialAvatarId } = options;
  state.wardrobeDetailPage = Boolean(initialAvatarId);
  if (initialAvatarId) {
    state.savedModalDetailScrollTop = 0;
    state.multiSelectMode = false;
    state.multiSelectedIds.clear();
    state.wardrobeDrafts.clear();
  }
  state.wardrobeReorderParent = null;
  state.wardrobeListScrollers = [];
  state.wardrobeExpandedBlocks = new Set();
  const personas = getHostPersonas();
  const activeId = getActiveAvatarId();
  if (initialAvatarId) {
    state.selectedAvatarId = initialAvatarId;
  } else if (!state.selectedAvatarId || !personas.some((p) => p.avatarId === state.selectedAvatarId)) {
    state.selectedAvatarId = activeId || personas[0]?.avatarId || null;
  }

  let modal = document.querySelector('#stm_pw_wardrobe_modal');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'stm_pw_wardrobe_modal';
  }
  modal.dataset.stnPart = 'overlay';
  modal.className = 'st-pw-modal-backdrop stm-embedded-wardrobe';
  if (modal.parentElement !== hostEl) {
    hostEl.innerHTML = '';
    hostEl.appendChild(modal);
  }
  bindModalBackdropEvents(modal);
  bindAvatarErrorFallback(modal);
  modal.classList.remove('st-pw-hidden');
  invalidateRenderedHtmlCache();
  renderWardrobeModalContent({ force: true, snapshot: personas });
}

export function hasInlineWardrobeDraft() {
  for (const draft of state.wardrobeDrafts.values()) {
    if (draft.desc !== draft.saved.desc || draft.note !== draft.saved.note) return true;
  }
  return false;
}

export function unmountInlineWardrobe() {
  state.editorResizeObserver?.disconnect();
  state.editorResizeObserver = null;
  state.inlineOptions = null;
  state.wardrobeListScrollers = [];
  state.wardrobeDrafts.clear();
  const modal = document.querySelector('#stm_pw_wardrobe_modal');
  if (modal && modal.classList.contains('stm-embedded-wardrobe')) {
    modal.wardrobePopoverCleanup?.();
    modal.wardrobeCharacterPickerCleanup?.();
    modal.classList.add('st-pw-hidden');
    modal.remove();
  }
}

export async function openStandaloneWardrobeModal(initialAvatarId = null) {
  await ensureBundledWardrobeInitialized({ backgroundHooks: false });
  state.inlineOptions = null;
  const existing = document.querySelector('#stm_pw_wardrobe_modal');
  if (existing && existing.classList.contains('stm-embedded-wardrobe')) {
    existing.classList.remove('stm-embedded-wardrobe');
    document.body.appendChild(existing);
  }
  openWardrobeModal(initialAvatarId);
}

// A background change can repaint an already mounted editor without importing it.
state.renderWorkbench = renderWardrobeModalContent;
