/** Compare dotted versions: 0.10.0 > 0.9.3. Returns >0 when a is newer. Non-numbers count as 0. */
export function compareVersion(a: string, b: string): number {
  const pa = String(a).split('.').map((x) => parseInt(x, 10) || 0);
  const pb = String(b).split('.').map((x) => parseInt(x, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

export interface ManifestRemoteCandidate {
  version: string;
  whatsNew: string;
}

export interface GitRemoteCandidate {
  isGitRepo?: boolean;
  isUpToDate?: boolean;
  remoteCommitHash?: string;
  currentCommitHash?: string;
  currentBranchName?: string;
  remoteUrl?: string;
}

export type VersionResult = 'new' | 'current' | 'local' | 'failed';

/** Luker may return HTTP 200 + isUpToDate:true on a failed remote lookup.
 * Older ST versions don't expose remoteCommitHash at all; honor their explicit boolean. */
export function versionResult(git: GitRemoteCandidate | null): VersionResult {
  if (git?.isGitRepo === false) return 'local';
  if (git?.isUpToDate === false) return 'new';
  if (git?.isUpToDate !== true) return 'failed';
  if ('remoteCommitHash' in git && !git.remoteCommitHash) return 'failed';
  return 'current';
}

/** The extension loader can have two installations whose folder names differ only in case. */
export function extensionIdFromModuleUrl(moduleUrl: string): string | null {
  try {
    const path = new URL(moduleUrl).pathname;
    if (path.includes('/scripts/extensions/starport/dist/')) return 'starport';
    const match = path.match(/\/scripts\/extensions\/third-party\/([^/]+)\/dist\//);
    const name = match && decodeURIComponent(match[1]);
    return name && !/[\\/]/.test(name) ? `third-party/${name}` : null;
  } catch { return null; }
}

export function manifestUrlForGitBranch(git: GitRemoteCandidate): string | null {
  const remote = git.remoteUrl?.trim() ?? '';
  const branch = git.currentBranchName?.trim();
  const match = /^(?:https?:\/\/github\.com\/|ssh:\/\/git@github\.com\/|git@github\.com:)([\w.-]+)\/([\w.-]+)\/?$/i.exec(remote);
  if (!branch || !match) return null;
  const ref = branch.split('/').map(encodeURIComponent).join('/');
  return `https://raw.githubusercontent.com/${match[1]}/${match[2].replace(/\.git$/i, '')}/${ref}/manifest.json`;
}

export interface ResolvedUpdate {
  /** 展示给用户的版本或短提交号（如 "2.6.5" 或 "新版本 · a1b2c3d"） */
  version: string;
  /** 更新摘要说明 */
  whatsNew: string;
  /** 唯一标识本次远端更新（按版本或远端 commit SHA 去重，同天多次发版也能每次提醒） */
  refKey: string;
  /** 是否拿到公开 manifest 版本号 */
  fromManifest: boolean;
}

/**
 * 综合公开 manifest 与酒馆 Git 远端分支比对结果（兼容私有库 404 与公开库语义版本）：
 * 1. 若公开 manifest 存在且版本号高于本地装着的版本，优先展示具体版本号与更新说明；
 * 2. 若私有库（manifest 不可读）或同版本号补丁提交，酒馆 `/api/extensions/version` 检测到远端有新 commit（`isUpToDate === false`），同样生成可一键拉取的新版提醒。
 */
export function resolveRemoteUpdate(
  currentVersion: string,
  manifest: ManifestRemoteCandidate | null,
  git: GitRemoteCandidate | null,
): ResolvedUpdate | null {
  const cur = String(currentVersion ?? '').trim();
  if (!cur) return null;

  const remoteSha = String(git?.remoteCommitHash ?? '').trim();
  const shortSha = remoteSha.slice(0, 7);

  if (manifest?.version && compareVersion(manifest.version, cur) > 0) {
    return {
      version: `v${manifest.version.replace(/^v/i, '')}`,
      whatsNew: manifest.whatsNew.trim(),
      refKey: remoteSha ? `sha:${remoteSha}` : `ver:${manifest.version.trim()}`,
      fromManifest: true,
    };
  }

  if (git && git.isUpToDate === false) {
    return {
      version: shortSha ? `新版本 (${shortSha})` : '新版本',
      whatsNew: manifest?.whatsNew?.trim() || '云端仓库发布了新提交，支持一键拉取更新。',
      refKey: remoteSha ? `sha:${remoteSha}` : `git-after:${cur}`,
      fromManifest: false,
    };
  }

  return null;
}

/**
 * 判断是否需要主动弹出右下角更新提示（按远端版本/commit 去重，而不是死板按自然日拦截，同天连发多版也能及时提醒）。
 */
export function shouldPopUpdateToast(
  refKey: string,
  lastNotifiedRef: string | null,
  skippedRef: string | null,
): boolean {
  const key = String(refKey ?? '').trim();
  if (!key) return false;
  if (skippedRef && skippedRef === key) return false;
  if (lastNotifiedRef && lastNotifiedRef === key) return false;
  return true;
}
