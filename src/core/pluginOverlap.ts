/**
 * 自适应三层实证「同类与冲突插件体检」纯逻辑引擎（0 联网、0 AI Token、不看名字瞎猜）：
 * - 第一层（核验指纹库）：同时比对目录名、`manifest.homePage` 仓库地址与 `generate_interceptor`，即使朋友改了文件夹名也能精准识别；
 * - 第二层（同源/分支双装检测）：对任何未知插件，自动比对 `homePage` 仓库指纹、拦截器函数名与同名 `display_name`，抓出「原版 + 汉化版/魔改版双装」；
 * - 第三层（真实 CSS / JS 地盘扫描）：对未知插件直接检查其 `style.css` 与入口 `.js` 是否真正改写了 `#sheld` 骨架、往原生模型下拉框塞 `<option>`、覆盖 `.mes_text q` 台词颜色或重复剥离 `<think>`；没抢同一块地盘的插件绝不误报；
 * - 附带 `extractReadmeSummary`：从插件自带 `README.md` 提取第一段真实用途自述，方便朋友清理前一眼核对插件是干嘛的。
 */

export type OverlapTier = 'built-in' | 'conflict' | 'replaceable';

export interface ExtManifestLite {
  display_name?: string;
  homePage?: string;
  description?: string;
  generate_interceptor?: string;
  author?: string;
  version?: string;
  js?: string;
  css?: string;
}

export interface InstalledExtEvidence {
  id: string;
  name: string;
  enabled: boolean;
  manifest?: ExtManifestLite | null;
  /** 从插件本地 README.md 提炼的一句话用途自述 */
  readmeSummary?: string;
  /** 本地入口 JS 前 64KB 文本（仅用于静态特征查验） */
  jsSnippet?: string;
  /** 本地 style.css 前 48KB 文本（仅用于静态选择器查验） */
  cssSnippet?: string;
}

export interface PluginOverlapFinding {
  id: string;
  name: string;
  enabled: boolean;
  tier: OverlapTier;
  category: string;
  reason: string;
  starportEntry: string;
  /** 给人看的识别依据（如「仓库指纹匹配」「真实样式表特征」等） */
  evidence: string;
  /** 插件自带 README / manifest 里的真实用途简介 */
  readmeSummary?: string;
  /** 同赛道或同源同时安装的兄弟插件名 */
  peerDuplicates?: string[];
}

export interface KnownOverlapRule {
  matchIds: RegExp;
  matchRepos?: RegExp;
  matchInterceptors?: RegExp;
  tier: OverlapTier;
  category: string;
  reason: string;
  starportEntry: string;
  peerTrack?: string;
  onlyWhenMultiplePeers?: boolean;
}

/**
 * 经核验的底层底座与互补创作扩展（按 ID 或仓库指纹双重保护）：
 */
const PROTECTED_ID_RE = /^(?:JS-Slash-Runner|TavernHelper|ST-Prompt-Template|LittleWhiteBox|QR|QuickReply|novel-injector|ST-BaiBai-Book|ST-BaiBai-Tools|ST-BaiBai-Image-Proxy|st-image-proxy|acu-star-database-iii|AutoCardUpdater|shujuku|st-input-helper|auto-wrap-fix|chat-companion-stats|vertex-anti-truncation|claude-web|html2canvas-pro|TypingIndicator)$/i;

const PROTECTED_REPO_RE = /(?:n0vi028\/js-slash-runner|zonde306\/st-prompt-template|rt15548\/littlewhitebox|baibai-git\/st-baibai-book|minecraft-zb\/st-baibai-image-proxy|albusken\/shujuku|zzza-o\/novel-injector|junejulyz\/chat-companion-stats|mooooooon\/st-input-helper|claudenoshujin\/claude-web|ken050210\/vertex-streaming-anti-truncation|sillytavern\/extension-typingindicator)/i;

const SELF_REPO_RE = /wellilam\/(?:st-starmap-tools|st-starport|st-starnav-tools)$/i;

export function registerExtraOverlapRule(rule: KnownOverlapRule): void {
  if (!KNOWN_RULES.some((r) => String(r.matchIds) === String(rule.matchIds))) {
    KNOWN_RULES.unshift(rule);
  }
}

const KNOWN_RULES: KnownOverlapRule[] = [
  // ==================== 1. 星港已 100% 同源内置 / 前身超集 ====================
  {
    matchIds: /^st-persona-wardrobe$/i,
    matchRepos: /wellilam\/st-persona-wardrobe$/i,
    matchInterceptors: /^PersonaWardrobe_interceptGeneration$/,
    tier: 'built-in',
    category: '人设分组与快照管理',
    reason: '星港已完整内置同源「人设衣柜」，关闭或卸载独立版后原有分组、备注与状态快照 100% 保留共用，且少加载一份重复脚本。',
    starportEntry: '星航台 › 人设衣柜',
  },
  {
    matchIds: /^st-persona-weaver$/i,
    matchRepos: /(?:sssilvia27|wellilam)\/st-persona-weaver$/i,
    tier: 'built-in',
    category: 'AI 人设与开场白编织',
    reason: '星港已完整内置同源「Persona Weaver（AI 人设编织）」，支持 User/NPC 设定生成与对比合并、定制开场白及按楼层自动更新；停用独立版后本地历史记录、模版与快照均自动无损继承。',
    starportEntry: '星航台 › 人设衣柜 › AI 编织',
  },
  {
    matchIds: /^st-prompt-stitcher$/i,
    matchRepos: /wellilam\/st-prompt-stitcher$/i,
    tier: 'built-in',
    category: '预设与世界书缝合排序',
    reason: '星港已完整内置同源「预设/世界书双栏拆解缝合与自由拖排」，无需再单独运行独立旧插件。',
    starportEntry: '星航台 › 预设 / 世界书',
  },
  {
    matchIds: /^SillyTavern-RedBird-Tools$/i,
    matchRepos: /rebbirdtd\/sillytavern-redbird-tools$/i,
    matchInterceptors: /^rbtThinkInterceptor$/,
    tier: 'built-in',
    category: '同架构前身工具箱',
    reason: '星港已完整包含这套工具箱的全部功能（三栏界面、换卡自动切配套、花费明细、MVU 变量与思考折叠拦截器）；同时开启会导致双份三栏界面与双份拦截器冲突。',
    starportEntry: '星港全套内置功能',
  },
  {
    matchIds: /^(?:st-starmap-tools|st-starport|st-starnav-tools)$/i,
    matchRepos: SELF_REPO_RE,
    tier: 'built-in',
    category: '星港同源副本',
    reason: '检测到同时安装了星港的另一版本目录（如公开版与私享版或改名目录并存），同时启用会重复挂载整套界面。',
    starportEntry: '星港本体',
  },

  // ==================== 2. 全局外壳争抢 ====================
  {
    matchIds: /^st-mate$/i,
    matchRepos: /ayan-atelier\/st-mate$/i,
    tier: 'conflict',
    category: '全局外壳与排版工作台',
    reason: '与星港同样接管全局三栏/顶栏外壳、百楼防卡、重点字排版与输入框发图，同时启用会争抢聊天区布局与顶栏样式。',
    starportEntry: '星港三栏界面 / 美化工作台 / 剧情目录',
  },
  {
    matchIds: /^(?:Sidebar-Studio|st-sidebar-studio)$/i,
    matchRepos: /chunshanmu\/sidebar-studio$/i,
    tier: 'conflict',
    category: '侧栏外壳与材质美化',
    reason: '同样接管全局侧边栏导航与毛玻璃材质样式注入，与星港三栏界面同时启用易出现双侧栏遮挡或样式互相覆盖。',
    starportEntry: '星航台 › 美化 › 材质实验室 / 一键换色',
  },

  // ==================== 3. 原生下拉框模型注入（仅多装时提醒，单装静默） ====================
  {
    matchIds: /^(?:SillyTavern-CustomModels|SillyTavern-CustomModels-All-Providers|st-model-injector)$/i,
    matchRepos: /(?:lenanderson\/sillytavern-custommodels|crossps\/st-model-injector)$/i,
    tier: 'replaceable',
    category: '原生下拉框模型注入（重复安装）',
    reason: '这几个插件都是在酒馆直连渠道模型下拉框里手动添加新模型名（其中 All-Providers 已包含原版 CustomModels 的三家渠道）；同时启用多个会重复注入，留你顺手的 1 个即可。',
    starportEntry: '保留其中 1 个即可（中转自定义源也可直接用「星航台 › 模型与 API」）',
    peerTrack: 'custom-models',
    onlyWhenMultiplePeers: true,
  },

  // ==================== 4. 单点功能已被星港覆盖 ====================
  {
    matchIds: /^Extension-QuickPersona$/i,
    matchRepos: /sillytavern\/extension-quickpersona$/i,
    tier: 'replaceable',
    category: '底栏人设下拉切换',
    reason: '该插件仅用于在聊天栏加一个人设切换下拉框；星港聊天顶栏的人设头像胶囊已支持带搜索秒切人设与防错拦截。',
    starportEntry: '聊天顶栏人设胶囊 / 星航台 › 人设',
  },
  {
    matchIds: /^Extension-TopInfoBar$/i,
    matchRepos: /sillytavern\/extension-topinfobar$/i,
    tier: 'replaceable',
    category: '聊天顶部快捷存档栏',
    reason: '在聊天窗顶部加一条切聊天/改名/新建存档横条；开启星港三栏界面后顶部导航条已完整包含同款存档管理，同开会出现双顶栏。',
    starportEntry: '星港顶部导航栏存档胶囊',
  },
  {
    matchIds: /^SillyTavern-ChatPlus2?$/i,
    matchRepos: /sofizzticated\/sillytavern-chatplus2?$/i,
    tier: 'replaceable',
    category: '最近聊天与置顶侧栏',
    reason: '用于在原版界面提供最近聊天与置顶列表；开启星港三栏界面后，左栏已原生提供最近聊天、置顶、按时间分组与存档预览。',
    starportEntry: '星港左栏「最近聊天」',
  },
  {
    matchIds: /^(?:SillyTavern-Dialogue-Colorizer(?:-Plus)?|st-dialogue-colorizer)$/i,
    matchRepos: /(?:xanadusworks\/sillytavern-dialogue-colorizer|zerofata\/sillytavern-dialogue-colorizer-plus)$/i,
    tier: 'replaceable',
    category: '台词引号自动染色',
    reason: '自动给引号台词上色的插件；星港「美化 › 字体与排版」已内置 8 套书籍重点字配色、引号/心理独立取色与荧光笔装饰，同时开启会互相覆盖颜色。',
    starportEntry: '星航台 › 美化 › 字体与排版',
  },
  {
    matchIds: /^ST-Extension-Cleanup-World-Lorebook$/i,
    matchRepos: /nythyl\/st-extension-cleanup-world-lorebook$/i,
    tier: 'replaceable',
    category: '孤立世界书排查清理',
    reason: '星港「世界书」与「角色配套总表」已支持查看世界书绑定关系、筛选孤立世界书及换卡自动备份更新；若习惯它的「删卡连带删书弹窗」可点忽略保留。',
    starportEntry: '星航台 › 世界书 / 角色配套总表',
  },
  {
    matchIds: /^st-api-switcher$/i,
    matchRepos: /idx425\/st-api-switcher$/i,
    tier: 'replaceable',
    category: '多站点 API 快切',
    reason: '星港「API 连接保险箱」同样支持绑定多套 URL + Key + 模型一键切换；若你正在依赖它独有的 TauriTavern 专属密钥轮换，可点忽略保留。',
    starportEntry: '星航台 › 模型与 API',
  },
  {
    matchIds: /^(?:ST-BaiBai-Image(?:-R\d+)?|st-baibai-image(?:-r\d+)?|st-chatu8|ST-Chatu8)$/i,
    matchRepos: /(?:baibai-git\/st-baibai-image|dtpqs\/st-baibai-image-r\d+|damoshen123\/st-chatu8)$/i,
    tier: 'replaceable',
    category: '剧情配图生图工坊',
    reason: '与「星绘」同属剧情生图插件（星绘支持一键导入柏宝绘/智绘姬画风预设与角色库；但智绘姬独有的视频生成与 ComfyUI 节点工作流星绘不含，按需留一个主力即可，避免同时开多个自动生图重复请求）。',
    starportEntry: '星绘（独立生图窗口）',
    peerTrack: 'illust',
  },
];

/**
 * 归一化插件仓库地址（如 `https://github.com/Author/Repo.git` -> `github.com/author/repo`）
 */
export function normalizeRepoFingerprint(homePage?: string | null): string {
  const raw = String(homePage || '').trim();
  if (!raw) return '';
  try {
    const u = new URL(raw);
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    const segs = u.pathname
      .split('/')
      .map((s) => s.trim())
      .filter(Boolean);
    if (segs.length < 2) return '';
    const owner = segs[0].toLowerCase();
    const repo = segs[1].replace(/\.git$/i, '').toLowerCase();
    if (!owner || !repo) return '';
    return `${host}/${owner}/${repo}`;
  } catch {
    return '';
  }
}

/**
 * 从插件本地 `README.md` 与 `manifest.description` 提取真实的一句话自我介绍：
 * 自动跳过徽章图片、语言切换条、安装步骤与警告框，帮助任何玩家一眼看懂陌生插件是干嘛的。
 */
export function extractReadmeSummary(rawReadme?: string | null, manifestDesc?: string | null): string {
  const cleanMdLine = (s: string): string =>
    s
      .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/<[^>]+>/g, '')
      .replace(/[*_`~]/g, '')
      .replace(/^>\s*/, '')
      .replace(/^[-•*+]\s+/, '')
      .replace(/\s+/g, ' ')
      .trim();

  const text = String(rawReadme || '')
    .replace(/<!--[\s\S]*?-->/g, '\n')
    .replace(/```[\s\S]*?```/g, '\n');

  if (text.trim()) {
    const lines = text.split(/\r?\n/);
    let inWarningBlock = false;
    let inInstallSection = false;

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) {
        inWarningBlock = false;
        continue;
      }
      // 跳过 GitHub Callout 警告头与内容
      if (/^>\s*\[!(?:WARNING|NOTE|IMPORTANT|CAUTION|TIP)\]/i.test(trimmed)) {
        inWarningBlock = true;
        continue;
      }
      if (inWarningBlock && trimmed.startsWith('>')) continue;

      // 遇到安装/更新日志/许可证等非功能简介章节时跳过后续纯操作说明
      if (/^#{1,4}\s*(?:安装|如何安装|how\s+to\s+install|installation|更新|changelog|版本|license|许可证|参与贡献)/i.test(trimmed)) {
        inInstallSection = true;
        continue;
      }
      if (/^#{1,4}\s*(?:功能|主要功能|特点|介绍|features|overview|它能做什么)/i.test(trimmed)) {
        inInstallSection = false;
        continue;
      }
      if (inInstallSection) continue;

      // 跳过标题行、分隔线、纯徽章行、中英文切换导航行
      if (/^#{1,6}\s/.test(trimmed)) continue;
      if (/^[-=_*]{3,}$/.test(trimmed)) continue;
      if (/^\|.*\|$/.test(trimmed)) continue;
      if (/^(?:\[?!\[[^\]]*\]\([^)]*\)\]?(?:\([^)]*\))?\s*)+$/.test(trimmed)) continue;
      if (/^\[?(?:中文|简体中文|English)\]?\s*\|\s*\[?(?:English|中文)/i.test(trimmed)) continue;

      const cleaned = cleanMdLine(trimmed);
      if (cleaned.length < 8) continue;
      if (/^(?:当前版本|仓库[:：]|前置需求|注意[:：]|版本更新与说明见|install\s+via\b|requirements?:)/i.test(cleaned)) continue;

      return cleaned.length <= 82 ? cleaned : `${cleaned.slice(0, 80).trim()}…`;
    }
  }

  const desc = cleanMdLine(String(manifestDesc || ''));
  if (desc && !/^(?:修复\s*bug|fix\b|v?\d+\.\d+)/i.test(desc)) {
    return desc.length <= 82 ? desc : `${desc.slice(0, 80).trim()}…`;
  }
  return '';
}

interface DynamicFootprintMatch {
  tier: OverlapTier;
  category: string;
  reason: string;
  starportEntry: string;
  evidence: string;
  peerTrack?: string;
  onlyWhenMultiplePeers?: boolean;
}

/**
 * 第三层：对不在已知表中的陌生插件，直接检查其真实 CSS / JS 源码是否与星港或兄弟插件争抢同一块 DOM / 接口。
 * 严格要求命中高置信度 DOM 选择器或钩子，绝不因普通关键词误判。
 */
function inspectUnknownPluginFootprint(ext: InstalledExtEvidence): DynamicFootprintMatch | null {
  const css = String(ext.cssSnippet || '').replace(/\/\*[\s\S]*?\*\//g, '');
  const js = String(ext.jsSnippet || '');
  const interceptor = String(ext.manifest?.generate_interceptor || '').trim();

  // 1. 检测直连渠道模型下拉框注入器（至少同时操作 2 个官方渠道模型 <select>）
  const modelSelectHits = [
    '#model_claude_select',
    '#model_openai_select',
    '#model_google_select',
    '#model_vertexai_select',
    '#model_deepseek_select',
    '#model_xai_select',
  ].filter((sel) => js.includes(sel) || js.includes(sel.slice(1)));
  if (modelSelectHits.length >= 2 && /<option\b|createElement\(\s*['"]option['"]\s*\)/i.test(js)) {
    return {
      tier: 'replaceable',
      category: '原生下拉框模型注入（源码实测）',
      reason: '源码检测到该插件向酒馆直连渠道下拉框动态插入模型选项；若装了多个同类注入器，保留 1 个即可。',
      starportEntry: '保留其中 1 个即可（中转源也可用「星航台 › 模型与 API」）',
      evidence: `源码特征：操作了 ${modelSelectHits.slice(0, 3).join(' / ')}`,
      peerTrack: 'custom-models',
      onlyWhenMultiplePeers: true,
    };
  }

  // 2. 检测全局 #sheld 主视窗骨架劫持（排除普通气泡或字体微调，仅抓改写 grid/fixed 布局的外壳级插件）
  if (
    /#sheld\s*\{[^}]*\b(?:grid-template|position\s*:\s*fixed|width\s*:\s*100vw|left\s*:\s*\d+px)/i.test(css) ||
    (/getElementById\(\s*['"]sheld['"]\s*\)/.test(js) && /\b(?:gridTemplateColumns|insertBefore|classList\.add)\b/.test(js) && /sidebar|drawer|topbar/i.test(js))
  ) {
    return {
      tier: 'conflict',
      category: '全局主界面布局改写（源码实测）',
      reason: '检测到该插件的样式或脚本直接改写了酒馆 #sheld 主窗口骨架布局；与星港「三栏界面」同时开启可能出现错位或遮挡，建议二选一启用。',
      starportEntry: '星港三栏界面',
      evidence: '源码特征：直接改写 #sheld 布局骨架',
    };
  }

  // 3. 检测同款 <think> 思考过程生成拦截剥离器（必须同时声明了 generate_interceptor 且在代码中正则剥离 <think>/<thinking>）
  if (
    interceptor &&
    interceptor !== 'stmThinkInterceptor' &&
    /<think\b|<thinking\b/i.test(js) &&
    /\.replace\(/i.test(js) &&
    !(/xiaobaix|bbs_generateInterceptor|PersonaWardrobe/i.test(interceptor))
  ) {
    return {
      tier: 'conflict',
      category: '思考标签拦截器重叠（源码实测）',
      reason: `该插件注册了生成拦截器（${interceptor}）并处理 <think> 思考标签；若与星港「收起思考过程」同时开启，会重复拦截处理消息。`,
      starportEntry: '扩展设置 › 收起思考过程',
      evidence: `源码特征：generate_interceptor = ${interceptor} + <think> 替换`,
    };
  }

  // 4. 检测聊天正文引号 <q> 自动染色规则（仅在确实针对 .mes_text q 写死颜色或动态刷 q 标签颜色时提示）
  if (
    /\.mes_text\s+q\s*\{[^}]*\bcolor\s*:/i.test(css) ||
    (/querySelectorAll\(\s*['"][^'"]*\bq\b[^'"]*['"]\s*\)/.test(js) && /\.style\.color\b/.test(js))
  ) {
    return {
      tier: 'replaceable',
      category: '台词引号染色样式（源码实测）',
      reason: '检测到该插件直接改写聊天正文引号（<q>）颜色；若你同时在星港开启了「重点字装饰配方 / 对白颜色」，两边颜色可能互相覆盖。',
      starportEntry: '星航台 › 美化 › 字体与排版',
      evidence: '源码特征：修改 .mes_text q 台词颜色',
    };
  }

  // 5. 检测纯聊天栏人设切换下拉框（排除了调用生成接口或写世界书的 AI 创作类插件）
  if (
    /(?:#send_form|#leftSendForm|#rightSendForm)/.test(js) &&
    /\buser_avatar\b/.test(js) &&
    !/generateQuietPrompt|generateRaw|world_info|saveWorldInfo/i.test(js)
  ) {
    return {
      tier: 'replaceable',
      category: '聊天栏人设切换器（源码实测）',
      reason: '检测到该插件在底部输入栏挂载人设切换入口；星港顶部导航栏的人设胶囊已支持带搜索秒切人设。',
      starportEntry: '聊天顶栏人设胶囊',
      evidence: '源码特征：在 #send_form 挂载 user_avatar 切换控件',
    };
  }

  return null;
}

const TIER_ORDER: Record<OverlapTier, number> = {
  'built-in': 0,
  conflict: 1,
  replaceable: 2,
};

export function scanOverlappingPlugins(
  installed: InstalledExtEvidence[],
  opts: {
    selfId?: string;
    isPrivateEdition?: boolean;
    ignoredIds?: Iterable<string>;
  } = {},
): PluginOverlapFinding[] {
  const selfClean = String(opts.selfId || 'st-starport').replace(/^third-party\//, '').toLowerCase();
  const ignored = new Set(Array.from(opts.ignoredIds ?? [], (x) => String(x).toLowerCase()));

  interface Candidate {
    ext: InstalledExtEvidence;
    repo: string;
    summary: string;
    tier: OverlapTier;
    category: string;
    reason: string;
    starportEntry: string;
    evidence: string;
    peerTrack?: string;
    onlyWhenMultiplePeers?: boolean;
  }

  const normalizedExts = installed
    .filter((e) => e && e.id)
    .map((e) => {
      const id = e.id.replace(/^third-party\//, '');
      const repo = normalizeRepoFingerprint(e.manifest?.homePage);
      const summary = e.readmeSummary || extractReadmeSummary(undefined, e.manifest?.description);
      return { ...e, id, repo, summary };
    })
    .filter((e) => e.id.toLowerCase() !== selfClean);

  // 第二层预统计：按归一化 homePage 仓库地址 & 非空拦截器名 & 精确同名 display_name 统计未知插件之间的同源双装
  const byRepo = new Map<string, typeof normalizedExts>();
  const byDisplayName = new Map<string, typeof normalizedExts>();
  for (const e of normalizedExts) {
    if (e.repo) {
      const arr = byRepo.get(e.repo) ?? [];
      arr.push(e);
      byRepo.set(e.repo, arr);
    }
    const dn = String(e.manifest?.display_name || e.name || '').trim().toLowerCase();
    if (dn.length >= 4 && dn !== e.id.toLowerCase()) {
      const arr = byDisplayName.get(dn) ?? [];
      arr.push(e);
      byDisplayName.set(dn, arr);
    }
  }

  const candidates: Candidate[] = [];

  for (const ext of normalizedExts) {
    const interceptor = String(ext.manifest?.generate_interceptor || '').trim();

    // 1) 先查同源双装（即便某个插件本身在保护白名单里，如果朋友装了两份一模一样仓库/同名的副本，也必须提醒去重！）
    const sameRepoSiblings = ext.repo ? (byRepo.get(ext.repo) ?? []).filter((x) => x.id !== ext.id) : [];
    const dnKey = String(ext.manifest?.display_name || ext.name || '').trim().toLowerCase();
    const sameNameSiblings = dnKey.length >= 4 ? (byDisplayName.get(dnKey) ?? []).filter((x) => x.id !== ext.id) : [];

    // 2) 第一层：匹配经核验的已知规则（支持按目录名、仓库指纹、拦截器名三重识别，改文件夹名也能认出）
    const knownHit = KNOWN_RULES.find((rule) => {
      if (rule.matchIds.test(ext.id)) return true;
      if (ext.repo && rule.matchRepos && rule.matchRepos.test(ext.repo)) return true;
      if (interceptor && rule.matchInterceptors && rule.matchInterceptors.test(interceptor)) return true;
      return false;
    });

    if (knownHit) {
      const matchedByRepo = !knownHit.matchIds.test(ext.id) && Boolean(ext.repo && knownHit.matchRepos?.test(ext.repo));
      candidates.push({
        ext,
        repo: ext.repo,
        summary: ext.summary,
        tier: knownHit.tier,
        category: knownHit.category,
        reason: knownHit.reason,
        starportEntry: knownHit.starportEntry,
        evidence: matchedByRepo ? `仓库指纹核验（${ext.repo}）` : '已知同源/同类核验库',
        peerTrack: knownHit.peerTrack,
        onlyWhenMultiplePeers: knownHit.onlyWhenMultiplePeers,
      });
      continue;
    }

    // 3) 若与另一已装插件共享完全相同的仓库地址或完全相同的显示名 -> 任何陌生插件的原版+魔改版双装都能当场抓出！
    if (sameRepoSiblings.length > 0 || sameNameSiblings.length > 0) {
      const sibs = sameRepoSiblings.length > 0 ? sameRepoSiblings : sameNameSiblings;
      const trackKey = ext.repo ? `repo:${ext.repo}` : `name:${dnKey}`;
      candidates.push({
        ext,
        repo: ext.repo,
        summary: ext.summary,
        tier: 'conflict',
        category: '同源或同名插件双装',
        reason: `检测到与已安装的 ${sibs.map((s) => `「${s.name} (${s.id})」`).join('、')} 指向同一仓库或完全同名（常见于同时装了原版与汉化/魔改分支），保留 1 个即可。`,
        starportEntry: '保留其中 1 个版本即可',
        evidence: sameRepoSiblings.length > 0 ? `同一上游仓库：${ext.repo}` : `同名扩展：${ext.name}`,
        peerTrack: trackKey,
        onlyWhenMultiplePeers: true,
      });
      continue;
    }

    // 4) 保护白名单过滤（单装时绝不打扰）
    if (PROTECTED_ID_RE.test(ext.id) || (ext.repo && PROTECTED_REPO_RE.test(ext.repo))) {
      continue;
    }

    // 5) 第三层：对完全陌生的第三方插件执行真实 CSS / JS 地盘扫描（零臆测，只认真实 DOM/拦截器特征）
    const dyn = inspectUnknownPluginFootprint(ext);
    if (dyn) {
      candidates.push({
        ext,
        repo: ext.repo,
        summary: ext.summary,
        tier: dyn.tier,
        category: dyn.category,
        reason: dyn.reason,
        starportEntry: dyn.starportEntry,
        evidence: dyn.evidence,
        peerTrack: dyn.peerTrack,
        onlyWhenMultiplePeers: dyn.onlyWhenMultiplePeers,
      });
    }
  }

  const trackGroups = new Map<string, InstalledExtEvidence[]>();
  for (const c of candidates) {
    if (!c.peerTrack) continue;
    const arr = trackGroups.get(c.peerTrack) ?? [];
    arr.push(c.ext);
    trackGroups.set(c.peerTrack, arr);
  }

  const findings: PluginOverlapFinding[] = [];
  for (const c of candidates) {
    if (ignored.has(c.ext.id.toLowerCase())) continue;

    const allPeers = c.peerTrack
      ? (trackGroups.get(c.peerTrack) ?? []).filter((p) => p.id !== c.ext.id)
      : [];
    const activePeers = allPeers.filter((p) => p.enabled);

    if (c.onlyWhenMultiplePeers) {
      const totalInTrack = allPeers.length + 1;
      const enabledInTrack = activePeers.length + (c.ext.enabled ? 1 : 0);
      if (totalInTrack <= 1) continue;
      if (enabledInTrack <= 1 && c.ext.enabled) continue;
    }

    const effectiveTier: OverlapTier =
      c.tier === 'replaceable' && c.ext.enabled && activePeers.length > 0
        ? 'conflict'
        : c.tier;

    findings.push({
      id: c.ext.id,
      name: c.ext.name || c.ext.id,
      enabled: c.ext.enabled,
      tier: effectiveTier,
      category: c.category,
      reason: c.reason,
      starportEntry: c.starportEntry,
      evidence: c.evidence,
      ...(c.summary ? { readmeSummary: c.summary } : {}),
      ...(allPeers.length > 0
        ? { peerDuplicates: allPeers.map((p) => `${p.name || p.id}${p.enabled ? '' : '（已关）'}`) }
        : {}),
    });
  }

  return findings.sort((a, b) => {
    if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
    if (TIER_ORDER[a.tier] !== TIER_ORDER[b.tier]) return TIER_ORDER[a.tier] - TIER_ORDER[b.tier];
    return a.name.localeCompare(b.name, 'zh-Hans-CN');
  });
}
