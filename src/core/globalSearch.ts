/**
 * 星航台顶栏「超级全局快搜」纯检索引擎（纯内存、零 IO、毫秒级响应）：
 * 一次输入同时命中：
 * - 功能直达（30+ 全板块深链子功能，例如 NAI / 锁脸 / 画师串 / MVU 副 API / 生成参数 / 聊天背景 / 阅读防卡 / 预设缝合 / 扩展查重等）
 * - 功能模块（15 个星航台标签 + 中英文功能别名）
 * - 角色卡（点即打开角色档案）
 * - 预设（点即直达预设管理页并选中）
 * - 世界书（点即直达世界书管理页并选中）
 * - User 人设（点即直达人设衣柜并定位）
 * - 全局正则（点即直达正则页并弹出编辑）
 * - 已安装扩展（点即直达扩展页）
 * - 主题美化（点即打开主题详情）
 */
import type { GlobalTab } from '../ui/views';
import { filterModulesByQuery, type ModuleSearchEntry } from './recentModules';

export type GlobalSearchKind =
  | 'shortcut'
  | 'module'
  | 'card'
  | 'preset'
  | 'world'
  | 'persona'
  | 'regex'
  | 'plugin'
  | 'theme';

export type ShortcutActionId =
  | 'illust:conn'
  | 'illust:styles'
  | 'illust:director'
  | 'illust:roster'
  | 'illust:gallery'
  | 'voice:conn'
  | 'voice:voices'
  | 'voice:cast'
  | 'voice:read'
  | 'memory:archive'
  | 'memory:settings'
  | 'personas:wardrobe'
  | 'personas:weaver'
  | 'models:connections'
  | 'models:bindings'
  | 'models:mvu'
  | 'presets:manage'
  | 'presets:stitch'
  | 'presets:params'
  | 'presets:library'
  | 'worlds:manage'
  | 'worlds:stitch'
  | 'worlds:library'
  | 'looks:library'
  | 'looks:palette'
  | 'looks:fonts'
  | 'looks:lab'
  | 'looks:backgrounds'
  | 'looks:layout'
  | 'regex:now'
  | 'regex:presets'
  | 'regex:cards'
  | 'scripts:now'
  | 'scripts:presets'
  | 'scripts:cards'
  | 'plugins:manage'
  | 'settings:formatting'
  | 'settings:perf'
  | 'settings:thinking'
  | 'backup:main'
  | 'notebook:main';

export interface FeatureShortcutDef {
  id: ShortcutActionId;
  title: string;
  parent: string;
  desc: string;
  icon: string;
  keywords: string;
}

export const FEATURE_SHORTCUTS: readonly FeatureShortcutDef[] = [
  // 星绘
  { id: 'illust:conn', title: 'NAI / 生图通道与密钥', parent: '星绘', desc: '配置 NovelAI / OpenAI 生图接口、代理与 API 密钥', icon: 'fa-wand-magic-sparkles', keywords: 'nai novelai 生图通道 绘图 画画 接口 密钥 token key 反代 通道' },
  { id: 'illust:styles', title: '画风与画师串 / Vibe', parent: '星绘', desc: '管理画师串、画风预设、正面负面词与 Vibe 氛围参考', icon: 'fa-palette', keywords: '画师串 画风 风格 vibe 氛围 提示词 tag 负面词 配方' },
  { id: 'illust:director', title: '导演模式与剧情分镜', parent: '星绘', desc: '控制自动配图触发、剧情分镜与镜头规则', icon: 'fa-clapperboard', keywords: '导演 分镜 自动配图 剧情生图 镜头 触发' },
  { id: 'illust:roster', title: '角色外貌与锁脸锚点', parent: '星绘', desc: '固定角色外貌特征、常驻服装与 User 锁脸', icon: 'fa-user-check', keywords: '锁脸 外貌 锚点 角色外貌 换装 人设脸 固定长相' },
  { id: 'illust:gallery', title: '插图画廊与相册', parent: '星绘', desc: '浏览、筛选与导出已生成的剧情插图', icon: 'fa-images', keywords: '画廊 相册 插图 历史图片 导出 图片' },

  // 星声
  { id: 'voice:conn', title: '语音通道与 TTS 配置', parent: '星声', desc: '连接 TTS 语音合成服务与配音接口', icon: 'fa-microphone-lines', keywords: 'tts 语音 接口 配音通道 朗读api sovits minimax fish' },
  { id: 'voice:voices', title: '音色库管理', parent: '星声', desc: '管理与试听配音音色声线', icon: 'fa-wave-square', keywords: '音色 声线 声音 试听 克隆 clone' },
  { id: 'voice:cast', title: '群像分角色配音', parent: '星声', desc: '为不同角色卡和 NPC 分配专属音色', icon: 'fa-users', keywords: '分角色 群像 角色音色 分配声音 配音表' },
  { id: 'voice:read', title: '自动朗读与播报设置', parent: '星声', desc: '控制消息自动播报、朗读范围与过滤规则', icon: 'fa-volume-high', keywords: '自动朗读 播报 朗读开关 读消息 语音播放' },

  // 星忆
  { id: 'memory:archive', title: '星忆五维记忆档案（舞台 / 知情防天眼 / 角色 / 时间线 / 伏笔）', parent: '星忆', desc: '查看与手改锁定当前存档的五维叙事记忆、立即记录与逐楼快照回退', icon: 'fa-diagram-project', keywords: '星忆 记忆 总结 记录 档案 防天眼 知情 时间线 伏笔 快照 回退 starmem memory' },
  { id: 'memory:settings', title: '星忆记忆与注入设置', parent: '星忆', desc: '配置分卡记忆开关、提取副 API、自动记录楼层间隔与 Prompt Cache 浅层召回预览', icon: 'fa-sliders', keywords: '星忆设置 记忆与注入设置 记忆模型 自动记录间隔 定稿晚一拍 缓存 prompt cache 召回深度' },

  // 人设衣柜与 AI 编织
  { id: 'personas:wardrobe', title: 'User 人设衣柜与状态快照', parent: '人设衣柜', desc: '分组管理 User 人设、绑定专属角色与秒切时期状态快照', icon: 'fa-face-smile', keywords: '人设衣柜 状态快照 分组 专属人设 wardrobe' },
  { id: 'personas:weaver', title: 'AI 人设编织（User / NPC / 定制开场白）', parent: '人设衣柜', desc: 'AI 辅助撰写与润色 User/NPC 设定、看头像写外貌、读聊天推断与生成开场白', icon: 'fa-wand-magic-sparkles', keywords: 'ai人设编织 人设生成器 用户设定编织者 persona weaver npc生成 定制开场白 聊天推断 自动更新人设' },

  // 模型与 API
  { id: 'models:connections', title: 'API 连接库（对话 / 嵌入 / 重排序）', parent: '模型与API', desc: '管理多站点反代、对话连接、Embedding 与 Reranker', icon: 'fa-plug', keywords: 'api 连接库 反代 站点 密钥 对话 嵌入 重排序 embedding rerank 公益站' },
  { id: 'models:bindings', title: '模型绑定（预设 / 角色专用模型）', parent: '模型与API', desc: '查看和修改全局模型、角色卡与预设专属模型', icon: 'fa-link', keywords: '模型绑定 专用模型 切换模型 默认模型 换模型' },
  { id: 'models:mvu', title: 'MVU 副 API 与变量更新模型', parent: '模型与API', desc: '配置 MVU 副 API 独立模型与变量解析通道', icon: 'fa-microchip', keywords: 'mvu 副api 副 api 变量更新 额外模型 总结模型 独立模型' },

  // 预设
  { id: 'presets:manage', title: '预设排序管理', parent: '预设', desc: '分组折叠、开关与自由排序提示词条目', icon: 'fa-sliders', keywords: '预设排序 提示词 开关条目 分组 越狱 prompt' },
  { id: 'presets:stitch', title: '预设缝合工作台', parent: '预设', desc: '双栏拆解并跨预设缝合提示词与正则', icon: 'fa-scissors', keywords: '预设缝合 缝合 合并预设 拆解 拼接' },
  { id: 'presets:params', title: '生成参数（上下文 / 回复长度 / 温度）', parent: '预设', desc: '调整最大上下文、回复 Token、温度与采样参数', icon: 'fa-gauge-high', keywords: '生成参数 上下文 context 最大回复 token 温度 temperature top_p top_k 采样' },
  { id: 'presets:library', title: '全局与预设库', parent: '预设', desc: '切换全局预设、按系列分类、导入或批量清理', icon: 'fa-layer-group', keywords: '预设库 导入预设 批量删除预设 系列分类' },

  // 世界书
  { id: 'worlds:manage', title: '世界书排序管理', parent: '世界书', desc: '编辑世界书条目、蓝灯绿灯、触发关键词与顺序', icon: 'fa-book-atlas', keywords: '世界书排序 词条 蓝灯 绿灯 关键词 触发 lorebook wi' },
  { id: 'worlds:stitch', title: '世界书缝合工作台', parent: '世界书', desc: '双栏跨世界书挑选与合并词条', icon: 'fa-scissors', keywords: '世界书缝合 合并世界书 迁移词条 缝合' },
  { id: 'worlds:library', title: '全局世界书与书库', parent: '世界书', desc: '管理全局启用世界书、系列分类与批量清理', icon: 'fa-book-bookmark', keywords: '全局世界书 书库 批量删除世界书' },

  // 主题美化
  { id: 'looks:library', title: '主题美化库', parent: '主题美化', desc: '切换内置美化与第三方主题', icon: 'fa-palette', keywords: '主题库 切换主题 浅色 深色 护眼暖纸 第三方主题 换肤 纯净浅昼 燕麦拿铁 白桃乌龙 石榴冰萃 霜雾冷灰 月影青岚 豆沙浅绿 海盐浅蓝 樱雾淡粉 丁香紫雾 午夜深海 星海暮紫 暖黑夜 象牙纸 杏仁纸' },
  { id: 'looks:palette', title: '配色与强调色工坊', parent: '主题美化', desc: '自定义强调色、对白染色与局部调色板', icon: 'fa-swatchbook', keywords: '配色 调色 强调色 主题色 对白颜色 改颜色' },
  { id: 'looks:fonts', title: '云端字体与排版', parent: '主题美化', desc: '更换阅读字体、字号、行距与字重', icon: 'fa-font', keywords: '字体 排版 字号 行距 云端字体 正文位置 满屏 居中 偏左 偏右 左留白 右留白 段落对齐 font' },
  { id: 'looks:lab', title: '材质与实验室', parent: '主题美化', desc: '调节毛玻璃、卡片质感与视觉实验室参数', icon: 'fa-flask', keywords: '材质 磨砂 玻璃 阴影 实验室' },
  { id: 'looks:backgrounds', title: '聊天背景与壁纸图库', parent: '主题美化', desc: '更换全局/本卡聊天背景图与暗化遮罩', icon: 'fa-image', keywords: '聊天背景 背景图 壁纸 暗化 遮罩 封面' },
  { id: 'looks:layout', title: '界面布局、楼层显示与纯享阅读', parent: '主题美化', desc: '大头立绘、阅读宽度、纯享阅读与楼层号/时间/耗时/Token显示', icon: 'fa-table-columns', keywords: '沉浸模式 浏览器全屏 地址栏 布局 三栏 阅读宽度 宽屏 铺满 界面 楼层号 时间 耗时 token 纯享阅读 立绘' },

  // 正则
  { id: 'regex:now', title: '当前生效正则与一键分组', parent: '正则', desc: '管理全局/预设/本卡正则、分组、排序、迁移与一键自动分组', icon: 'fa-code', keywords: '正则 隐藏思考 think 状态栏 清理 一键分组 迁移 regex' },
  { id: 'regex:presets', title: '预设自带正则', parent: '正则', desc: '查看与弹窗编辑任意预设内置正则', icon: 'fa-sliders', keywords: '预设正则 预设自带正则' },
  { id: 'regex:cards', title: '角色卡自带正则', parent: '正则', desc: '查看与弹窗编辑任意角色卡内置正则', icon: 'fa-address-card', keywords: '角色卡正则 局部正则 卡内正则' },

  // 脚本
  { id: 'scripts:now', title: '酒馆助手全局脚本', parent: '脚本', desc: '开关、编辑、新建与排序全局脚本', icon: 'fa-scroll', keywords: '全局脚本 酒馆助手 前端脚本 状态栏脚本 js-slash-runner script' },
  { id: 'scripts:presets', title: '预设自带脚本', parent: '脚本', desc: '管理当前及其他预设内置的酒馆助手脚本', icon: 'fa-sliders', keywords: '预设脚本 预设自带脚本' },
  { id: 'scripts:cards', title: '角色卡自带脚本', parent: '脚本', desc: '管理角色卡运行授权与卡内前端脚本', icon: 'fa-address-card', keywords: '角色卡脚本 卡内脚本 授权运行' },

  // 扩展
  { id: 'plugins:manage', title: '扩展设置、查重与更新', parent: '扩展', desc: '点击扩展名称查看设置，支持分类、查重、更新和 Git 安装', icon: 'fa-puzzle-piece', keywords: '扩展 插件 插件设置 扩展功能 第三方扩展面板 查重 冲突 更新插件 安装插件 git 卸载' },

  // 常规设置 / 备份 / 手账
  { id: 'settings:perf', title: '性能防卡、删楼防跳与快捷发图', parent: '常规设置', desc: '原版界面性能优化、首次加载楼层数、流式限帧、屏外楼层按需渲染、删楼锁定、发图压图与思维链折叠', icon: 'fa-bolt', keywords: '防卡 性能 加速 卡顿 楼层窗口 限帧 FPS 原版 思维链 折叠 think 删楼 锁定 识图 压缩图片 413 快捷发图 图标 图片按钮 发送键' },
  { id: 'settings:thinking', title: 'Gemini 思考调节', parent: '常规设置', desc: '查看快速上手教程，调低主聊天思考档位、保护正文篇幅', icon: 'fa-sliders', keywords: 'Puppy-ThinkLess poppy thinkless 思考预算 篇幅保护 首字时间' },
  { id: 'settings:formatting', title: '高级格式化设置', parent: '常规设置', desc: '酒馆原生面板、上下文模板、指令模板和系统提示词', icon: 'fa-user-cog', keywords: '格式化 用户设置 常规设置 原版面板 回车' },
  { id: 'backup:main', title: '导出导入与世界书备份', parent: '备份', desc: '跨设备导出导入星港设置与查看世界书自动备份', icon: 'fa-box-archive', keywords: '备份 导出 导入 恢复 换设备 同步 世界书备份' },
  { id: 'notebook:main', title: '手账小剧场与金句摘录', parent: '手账', desc: '管理常用指令备忘录与聊天划线金句', icon: 'fa-book-open', keywords: '手账 小剧场 备忘 金句 摘录 指令' },
];

export interface GlobalSearchResult {
  kind: GlobalSearchKind;
  key: string;
  title: string;
  subtitle?: string;
  badge?: string;
  icon?: string;
  thumb?: string;
  /** 用于跳转的业务载荷 */
  tab?: GlobalTab;
  shortcutId?: ShortcutActionId;
  targetId?: string;
}

export interface GlobalSearchGroup {
  kind: GlobalSearchKind;
  label: string;
  items: GlobalSearchResult[];
}

export interface GlobalSearchSources {
  modules: readonly ModuleSearchEntry[];
  cards: readonly { avatar: string; name: string; thumb?: string }[];
  presets: readonly string[];
  worlds: readonly string[];
  personas: readonly { id: string; name: string; title?: string; thumb?: string }[];
  regexes: readonly { id: string; name: string; enabled: boolean }[];
  plugins: readonly { id: string; name: string; enabled: boolean }[];
  themes: readonly { name: string }[];
}

const CAPS: Record<GlobalSearchKind, number> = {
  shortcut: 6,
  module: 5,
  card: 5,
  preset: 5,
  world: 5,
  persona: 4,
  regex: 4,
  plugin: 4,
  theme: 4,
};

function rankMatch(text: string, tokens: string[]): number {
  const lower = text.toLowerCase();
  if (!tokens.every((t) => lower.includes(t))) return -1;
  const first = tokens[0] ?? '';
  if (lower === first) return 3;
  if (lower.startsWith(first)) return 2;
  return 1;
}

function pickTop<T>(
  list: readonly T[],
  textOf: (item: T) => string,
  tokens: string[],
  cap: number,
): T[] {
  const scored: { item: T; score: number }[] = [];
  for (const item of list) {
    const score = rankMatch(textOf(item), tokens);
    if (score > 0) scored.push({ item, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, cap).map((x) => x.item);
}

export function searchGlobalResources(
  rawQuery: string,
  sources: GlobalSearchSources,
): GlobalSearchGroup[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const tokens = q.split(/\s+/).filter(Boolean);
  if (!tokens.length) return [];

  const groups: GlobalSearchGroup[] = [];

  const shortcutHits = pickTop(
    FEATURE_SHORTCUTS,
    (s) => `${s.title} ${s.parent} ${s.desc} ${s.keywords}`,
    tokens,
    CAPS.shortcut,
  );
  if (shortcutHits.length) {
    groups.push({
      kind: 'shortcut',
      label: '功能直达',
      items: shortcutHits.map((s) => ({
        kind: 'shortcut',
        key: `shortcut:${s.id}`,
        title: s.title,
        subtitle: s.desc,
        badge: s.parent,
        icon: s.icon,
        shortcutId: s.id,
      })),
    });
  }

  const modHits = filterModulesByQuery(sources.modules, q).slice(0, CAPS.module);
  if (modHits.length) {
    groups.push({
      kind: 'module',
      label: '功能模块',
      items: modHits.map((m) => ({
        kind: 'module',
        key: `module:${m.id}`,
        title: m.label,
        subtitle: m.desc,
        badge: m.group,
        tab: m.id,
      })),
    });
  }

  const cardHits = pickTop(sources.cards, (c) => `${c.name} ${c.avatar}`, tokens, CAPS.card);
  if (cardHits.length) {
    groups.push({
      kind: 'card',
      label: '角色卡',
      items: cardHits.map((c) => ({
        kind: 'card',
        key: `card:${c.avatar}`,
        title: c.name,
        subtitle: '打开角色档案与配套',
        badge: '角色卡',
        thumb: c.thumb,
        targetId: c.avatar,
      })),
    });
  }

  const presetHits = pickTop(sources.presets, (p) => p, tokens, CAPS.preset);
  if (presetHits.length) {
    groups.push({
      kind: 'preset',
      label: '预设',
      items: presetHits.map((name) => ({
        kind: 'preset',
        key: `preset:${name}`,
        title: name,
        subtitle: '直达预设排序管理',
        badge: '预设',
        icon: 'fa-sliders',
        targetId: name,
      })),
    });
  }

  const worldHits = pickTop(sources.worlds, (w) => w, tokens, CAPS.world);
  if (worldHits.length) {
    groups.push({
      kind: 'world',
      label: '世界书',
      items: worldHits.map((name) => ({
        kind: 'world',
        key: `world:${name}`,
        title: name,
        subtitle: '直达世界书管理',
        badge: '世界书',
        icon: 'fa-book-atlas',
        targetId: name,
      })),
    });
  }

  const personaHits = pickTop(
    sources.personas,
    (p) => `${p.name} ${p.title ?? ''}`,
    tokens,
    CAPS.persona,
  );
  if (personaHits.length) {
    groups.push({
      kind: 'persona',
      label: '人设衣柜',
      items: personaHits.map((p) => ({
        kind: 'persona',
        key: `persona:${p.id}`,
        title: p.title ? `${p.name} · ${p.title}` : p.name,
        subtitle: '打开人设衣柜定位',
        badge: '人设',
        thumb: p.thumb,
        targetId: p.id,
      })),
    });
  }

  const regexHits = pickTop(sources.regexes, (r) => r.name, tokens, CAPS.regex);
  if (regexHits.length) {
    groups.push({
      kind: 'regex',
      label: '全局正则',
      items: regexHits.map((r) => ({
        kind: 'regex',
        key: `regex:${r.id}`,
        title: r.name,
        subtitle: r.enabled ? '运行中 · 点击编辑' : '已关闭 · 点击编辑',
        badge: '正则',
        icon: 'fa-code',
        targetId: r.id,
      })),
    });
  }

  const pluginHits = pickTop(sources.plugins, (p) => `${p.name} ${p.id}`, tokens, CAPS.plugin);
  if (pluginHits.length) {
    groups.push({
      kind: 'plugin',
      label: '已装扩展',
      items: pluginHits.map((p) => ({
        kind: 'plugin',
        key: `plugin:${p.id}`,
        title: p.name,
        subtitle: p.enabled ? '已启用 · 查看详情' : '已停用 · 查看详情',
        badge: '扩展',
        icon: 'fa-puzzle-piece',
        targetId: p.id,
      })),
    });
  }

  const themeHits = pickTop(sources.themes, (t) => t.name, tokens, CAPS.theme);
  if (themeHits.length) {
    groups.push({
      kind: 'theme',
      label: '主题美化',
      items: themeHits.map((t) => ({
        kind: 'theme',
        key: `theme:${t.name}`,
        title: t.name,
        subtitle: '打开主题详情',
        badge: '美化',
        icon: 'fa-palette',
        targetId: t.name,
      })),
    });
  }

  return groups;
}
