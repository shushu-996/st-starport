import { describe, expect, it } from 'vitest';
import { compareVersion, extensionIdFromModuleUrl, manifestUrlForGitBranch, resolveRemoteUpdate, shouldPopUpdateToast, versionResult } from './version';

describe('compareVersion', () => {
  it('orders versions numerically', () => {
    expect(compareVersion('0.3.0', '0.2.9')).toBeGreaterThan(0);
    expect(compareVersion('0.10.0', '0.9.3')).toBeGreaterThan(0);
    expect(compareVersion('0.2.1', '0.2.1')).toBe(0);
    expect(compareVersion('0.2', '0.2.0')).toBe(0);
    expect(compareVersion('0.2.0', '0.2.1')).toBeLessThan(0);
  });
});

describe('resolveRemoteUpdate', () => {
  it('detects newer semantic version from public manifest', () => {
    const res = resolveRemoteUpdate(
      '2.6.4',
      { version: '2.6.5', whatsNew: '全量美化酒馆原生抽屉' },
      null,
    );
    expect(res).toEqual({
      version: 'v2.6.5',
      whatsNew: '全量美化酒馆原生抽屉',
      refKey: 'ver:2.6.5',
      fromManifest: true,
    });
  });

  it('detects private-repo remote commit updates via ST git version check when manifest is unavailable', () => {
    const res = resolveRemoteUpdate(
      '2.6.4',
      null,
      { isUpToDate: false, remoteCommitHash: '9f8e7d6c5b4a3210', currentCommitHash: 'f95f15fb2216' },
    );
    expect(res).toEqual({
      version: '新版本 (9f8e7d6)',
      whatsNew: '云端仓库发布了新提交，支持一键拉取更新。',
      refKey: 'sha:9f8e7d6c5b4a3210',
      fromManifest: false,
    });
  });

  it('returns null when both manifest and git report up-to-date', () => {
    expect(resolveRemoteUpdate('2.6.5', { version: '2.6.5', whatsNew: '' }, { isUpToDate: true })).toBeNull();
    expect(resolveRemoteUpdate('2.6.5', null, { isUpToDate: true, remoteCommitHash: 'abc1234' })).toBeNull();
  });
});

describe('shouldPopUpdateToast', () => {
  it('notifies once per unique release/commit ref and notifies again when a newer commit arrives the same day', () => {
    expect(shouldPopUpdateToast('sha:aaa1111', null, null)).toBe(true);
    expect(shouldPopUpdateToast('sha:aaa1111', 'sha:aaa1111', null)).toBe(false);
    expect(shouldPopUpdateToast('sha:bbb2222', 'sha:aaa1111', null)).toBe(true);
    expect(shouldPopUpdateToast('sha:bbb2222', null, 'sha:bbb2222')).toBe(false);
  });
});

describe('installed update source', () => {
  it('区分内置星港和同名第三方安装', () => {
    expect(extensionIdFromModuleUrl('https://host/scripts/extensions/starport/dist/chunk.js?v=1')).toBe('starport');
    expect(extensionIdFromModuleUrl('https://host/scripts/extensions/third-party/starport/dist/index.js')).toBe('third-party/starport');
    expect(extensionIdFromModuleUrl('https://host/scripts/extensions/other/dist/index.js')).toBeNull();
  });
  it('preserves the exact case of the installation and reads the checked-out fork branch', () => {
    expect(extensionIdFromModuleUrl('https://tavern.example/scripts/extensions/third-party/ST-StarPort/dist/chunk-index.js'))
      .toBe('third-party/ST-StarPort');
    expect(manifestUrlForGitBranch({ remoteUrl: 'https://github.com/shushu-996/ST-StarPort.git', currentBranchName: 'test/avatar-rotation' }))
      .toBe('https://raw.githubusercontent.com/shushu-996/ST-StarPort/test/avatar-rotation/manifest.json');
    expect(manifestUrlForGitBranch({ remoteUrl: 'git@github.com:Wellilam/st-starport.git', currentBranchName: 'main' }))
      .toBe('https://raw.githubusercontent.com/Wellilam/st-starport/main/manifest.json');
    expect(manifestUrlForGitBranch({ remoteUrl: 'https://github.com/shushu-996/ST-StarPort' })).toBeNull();
  });
});

describe('versionResult', () => {
  it('区别非 Git 安装、Luker 远端失败和老宿主未提供哈希', () => {
    expect(versionResult({ isGitRepo: false, isUpToDate: true, remoteCommitHash: '' })).toBe('local');
    expect(versionResult({ isGitRepo: true, isUpToDate: true, remoteCommitHash: '' })).toBe('failed');
    expect(versionResult({ isUpToDate: true })).toBe('current');
    expect(versionResult({ isUpToDate: false })).toBe('new');
    expect(versionResult(null)).toBe('failed');
  });
});
