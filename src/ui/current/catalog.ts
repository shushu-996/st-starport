import type { CurrentPage } from './navigation';

type Route = CurrentPage | 'catalog' | 'bonus' | 'diagnostics' | 'inspect' | 'folders' | 'writer' | 'orbit';
export type Task = { label: string; route: Route; keywords?: string; hint?: string };
const task = (label: string, route: Route, keywords?: string, hint?: string): Task => ({ label, route, keywords, hint });
type Group = { name: string; desc: string; icon: string; entries: Task[]; search?: Task[] };

/** 按常做的事分组。具体操作留在所属页面，搜索时才能直接找；不会在首屏把所有按钮摊开。 */
export const taskGroups: Group[] = [
  { name: '角色与开场', desc: '编辑设定、开场白、头像', icon: 'fa-user', entries: [
    task('星撰写卡台', 'writer', '星撰 写卡 改卡 新建卡 孤岛绿灯 体检 创作', '写卡与改卡'),
    task('编辑角色设定', { id: 'edit' }, '写卡 场景 性格 角色描述 作者备注'),
    task('开场白', { id: 'greetings' }, '开头 第一段 编辑 分组'),
    task('头像与轮换', { id: 'rotation' }, '角色头像 轮换池 头像池'),
    task('分类与标签', 'folders', '文件夹 分组'),
    task('角色卡管理', { id: 'manage' }, '重命名 改名 复制 更新 替换 删除 助理 导出 PNG JSON 酒馆原生角色卡管理', '更新与导出'),
  ], search: [
    task('备注与来源', { id: 'remarks' }, '链接 地址'),
    task('角色封面', { id: 'cover' }, '更换封面头像'),
    task('原卡资料', { id: 'original' }, '作者 版本 联系人'),
  ] },
  { name: '对话设置', desc: '人设、预设、模型、世界书', icon: 'fa-sliders', entries: [
    task('我的人设', { id: 'pick', field: '用户人设' }, '用户人设 用户 UU USER 玩家 主控'),
    task('预设与模型', { id: 'conversation' }, 'API 站点 连接'),
    task('世界书', { id: 'worlds' }, '绑定 解绑 换绑 主世界书 附加 角色卡 世界书'),
    task('正则、脚本与插件', { id: 'rules' }, '依赖 开关'),
    task('主题与聊天背景', { id: 'appearance' }, '美化 背景图 绑定'),
    task('本卡全部设置', { id: 'all' }, '衣柜快照 龙血模板 剧情推进 恢复跟随全局 本卡配套 副API'),
  ], search: [
    task('切换对话预设', { id: 'pick', field: '对话预设' }),
    task('切换模型', { id: 'pick', field: '对话模型' }, '大模型'),
    task('预设与生成参数', { id: 'local', view: { kind: 'preset', tab: 'params' } }, '上下文 回复长度'),
    task('人设衣柜', { id: 'local', view: { kind: 'personas' } }, 'UU USER 玩家 人设头像轮换'),
    task('API 管理', { id: 'local', view: { kind: 'models' } }, '连接 拉取模型 测试连接 接口'),
    task('主题管理', { id: 'local', view: { kind: 'looks' } }, '美化 配色'),
    task('背景画廊', { id: 'local', view: { kind: 'backgrounds' } }, '更换背景'),
    task('正则管理', { id: 'local', view: { kind: 'regex', scope: 'character' } }),
    task('脚本管理', { id: 'local', view: { kind: 'scripts' } }),
    task('依赖插件', { id: 'local', view: { kind: 'plugins' } }, '扩展'),
  ] },
  { name: '画图与配音', desc: '星绘、画廊、星声、音色', icon: 'fa-image', entries: [
    task('配图与角色库', { id: 'draw' }, '星绘 生成插图 生图'),
    task('画风与方案', { id: 'local', view: { kind: 'illust', tab: 'styles' } }, '画师串 编辑 导入 导出 星绘'),
    task('角色画廊', { id: 'gallery' }, '相册 图片'),
    task('番外工坊', 'bonus', '特典 词库 番外 抽取'),
    task('星声与朗读', { id: 'voice', tab: 'conn' }, '系统 内置 语音接口 设备 TTS'),
    task('音色与配音', { id: 'voice', tab: 'voices' }, '试听 音色库 新建音色'),
  ], search: [
    task('Vibe 参考图', { id: 'vibe' }, '氛围参考 NovelAI'),
    task('绘图角色库', { id: 'roster' }, '外貌 角色卡'),
    task('本卡画风', { id: 'pick', field: '生图画风' }, '画风 绑定'),
    task('NAI 原图解析台', 'inspect', 'NovelAI 原图 隐写 提取'),
    task('绘图连接与模型', { id: 'local', view: { kind: 'illust', tab: 'conn' } }, '星绘 NAI 设计台 NovelAI 生图参数 采样'),
    task('分镜导演', { id: 'local', view: { kind: 'illust', tab: 'director' } }, '星绘 导演 副 API'),
    task('角色音色', { id: 'pick', field: '角色配音' }, '选择声音 本卡'),
    task('群像配音', { id: 'voice', tab: 'cast' }, '多角色 语音'),
    task('朗读设置', { id: 'voice', tab: 'read' }, '语速 音量 自动播报'),
  ] },
  { name: '剧情与手账', desc: '星忆总结、书签、备忘、金句', icon: 'fa-book-bookmark', entries: [
    task('星忆记忆档案', { id: 'memory' }, '总结 记忆 归档 重修 伏笔 知情 时间线 星忆'),
    task('星轨', 'orbit', 'NPC 离场 幕后 活动 世界动态 知情'),
    task('剧情目录与书签', 'catalog', '楼层 定位 阅读'),
    task('小剧场备忘', { id: 'notes' }, '手账 笔记 记录'),
    task('金句摘录', { id: 'quotes' }, '手账 语录'),
    task('备份与导入', { id: 'noteIO' }, '手账 导出 JSON'),
  ] },
  { name: '用量与变量', desc: '花费、上下文、台账、快照', icon: 'fa-layer-group', entries: [
    task('聊天用量', { id: 'usage' }, 'Token 用量明细 费用 花费 上下文 消耗'),
    task('下一轮输入预览', { id: 'preview' }, '预览下一轮 输入明细'),
    task('楼层与底栏统计', { id: 'display' }, '显示 token 字数 花费 秒数 用时'),
    task('变量状态', { id: 'vars' }, 'MVU 变量'),
    task('剧情台账', { id: 'ledger' }, '数据库 龙血 柏宝书 人物 物品'),
    task('变量急救与快照', { id: 'aid' }, 'MVU 还原 重算 回档'),
  ], search: [task('导出诊断文件', 'diagnostics', '版本 日志 排查')] },
];

const normalize = (text: string) => text.toLowerCase().replace(/[\s·、._/（）]/g, '');
const index = taskGroups.flatMap(({ name, entries, search }) => [...entries, ...(search || [])]
  .map((entry) => ({ entry, group: name, label: normalize(entry.label), keywords: normalize(entry.keywords || ''), category: normalize(name) })));
export function findTasks(input: string) {
  const query = normalize(input);
  if (!query) return [];
  return index.map(({ entry, group, label, keywords, category }) => ({
    entry, group, score: label === query ? 10 : label.startsWith(query) ? 8 : label.includes(query) ? 6
      : keywords.includes(query) ? 4 : category.includes(query) ? 2 : 0,
  })).filter(({ score }) => score).sort((a, b) => b.score - a.score);
}
