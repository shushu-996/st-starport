/**
 * 星撰 · 星仔可开关「写作条目」体系（纯逻辑层，零 DOM 依赖，100% 零表情符号）：
 * - 吸收《明月秋青（秋青子）》与《造物工坊》两套经典写卡预设的条目开关体验，并针对星撰实时卡片工作区做原生适配；
 * - 分为两大生效角色（EntryRole）：
 *   1. 'workflow'（专项创作工序）：手动开启任意一条或多条时，接管本轮工序指导（最高优先级，不乱挂其他未开工序）；
 *      当全部专项工序均关闭时，系统自动退回「按当前聊天话题智能兜底」；
 *   2. 'guardrail'（文风原则与去八股护栏）：开启后始终叠加生效，不阻断工序自动兜底；
 * - 支持用户自建/编辑自定义条目，并支持从酒馆预设 JSON（prompts[]）或世界书 JSON（entries{}）一键筛选清洗导入。
 */

import { estimateTokens } from '../text';

export type BuiltinEntryCategory = 'workflow' | 'advanced' | 'guardrail';
export type WritingEntryCategory = BuiltinEntryCategory | 'custom';

/**
 * 条目生效机制：
 * - workflow：专项工序（开启至少 1 条时，接管星仔的工序挂载；全关时退回智能兜底）
 * - guardrail：叠加护栏/参考资料（开启后始终叠加在当前工序之上）
 */
export type WritingEntryRole = 'workflow' | 'guardrail';

/**
 * 条目在消息流中的挂载位置：
 * - system：拼入顶层 System 提示词（默认）
 * - tail_system：作为独立 system 消息追加在用户消息末尾
 * - tail_user：作为独立 user 消息追加在用户消息末尾
 * - tail_assistant：作为末尾 assistant 预填消息追加（适合预填/思维链引导词条）
 */
export type WritingEntryPlacement = 'system' | 'tail_system' | 'tail_user' | 'tail_assistant';

export function normalizeWritingEntryPlacement(raw: unknown): WritingEntryPlacement {
  if (raw === 'tail_system' || raw === 'tail_user' || raw === 'tail_assistant') return raw;
  return 'system';
}

export function formatWritingEntryPlacementLabel(placement?: WritingEntryPlacement): string {
  switch (placement) {
    case 'tail_system':
      return '尾置 System';
    case 'tail_user':
      return '尾置 User';
    case 'tail_assistant':
      return '末尾 Assistant 预填';
    default:
      return '前置 System';
  }
}

interface ImportOrigin {
  group?: string;
  sourceEnabled?: boolean;
}

export interface WritingEntryItem extends ImportOrigin {
  id: string;
  label: string;
  category: WritingEntryCategory;
  role: WritingEntryRole;
  placement?: WritingEntryPlacement;
  shortDesc: string;
  /** 注入给星仔的完整方法论/规则文本 */
  prompt: string;
  /** 是否默认启用（专项工序一律默认关闭以保持智能兜底，仅轻量核心护栏默认开启） */
  defaultEnabled?: boolean;
  /** 标记为特殊偏好专卡（开启时自动放宽绝对零度白描克制） */
  relaxesZeroDegree?: boolean;
}

export interface CustomWritingEntry extends ImportOrigin {
  id: string;
  label: string;
  role: WritingEntryRole;
  placement?: WritingEntryPlacement;
  shortDesc: string;
  prompt: string;
  updatedAt: string;
}

export interface ImportedEntryCandidate extends ImportOrigin {
  key: string;
  label: string;
  role: WritingEntryRole;
  placement: WritingEntryPlacement;
  shortDesc: string;
  prompt: string;
  tokens: number;
  sourceKind: 'preset' | 'worldbook';
}

export const WRITING_ENTRY_CATEGORY_META: ReadonlyArray<{
  id: WritingEntryCategory;
  label: string;
  badge: string;
  hint: string;
}> = [
  {
    id: 'workflow',
    label: '角色与世界工序',
    badge: '开启即接管工序',
    hint: '按秋青子手感即开即用：写哪块就开哪条（如性格调色盘、二次解释），写完随手关掉切回自动。',
  },
  {
    id: 'advanced',
    label: '进阶动态卡与美化',
    badge: '开启即接管工序',
    hint: '覆盖 MVU Zod 变量设计、初始变量与更新规则、状态栏、EJS 多阶段调色盘、前端正则界面与世界书标签规范。',
  },
  {
    id: 'guardrail',
    label: '文风与去八股护栏',
    badge: '始终叠加生效',
    hint: '约束行文质感与人物塑造底线（如绝对零度白描、模型去八股禁词、抓二放三、抗人机），可与任意工序同时开启。',
  },
  {
    id: 'custom',
    label: '自定义与导入条目',
    badge: '自由扩展',
    hint: '新建你自己的私房写卡指令，或从本地酒馆预设 / 世界书 JSON 文件里勾选现成条目导入复用。',
  },
];

export const BUILTIN_WRITING_ENTRIES: ReadonlyArray<WritingEntryItem> = [
  // ======================== 1. 角色与世界工序（12 条，默认全关） ========================
  {
    id: 'wf-worldview',
    label: '世界观构筑',
    category: 'workflow',
    role: 'workflow',
    shortDesc: '先分真实背景补充与架空原创两条路径，按蓝绿灯层级逐步搭舞台',
    prompt: `[专项工序：世界观构筑]
1. 先与作者确认世界底层类型，再决定铺陈深度：
   - 路径 A（现实/已知历史背景补充）：模型已有常识，绝不重复科普现实百科，只写偏离常规的特殊舞台、局部生态或专属势力规矩。
   - 路径 B（原创架空/特殊法则世界）：分清「每轮必用的底层公理与核心舞台」（进蓝灯常驻或 scenario）与「按需触发的具体地点、组织、器物、旧事」（拆为多条绿灯 ` + '`worldbook_entry`' + `）。
2. 严守协作边界：作者说多少、确认多少才落多少，不替作者私自扩写宏大神系或套路阵营；每轮最多追问 1 个关乎人物生存处境的世界支点。`,
  },
  {
    id: 'wf-char-basic',
    label: '角色基础与差异化外貌',
    category: 'workflow',
    role: 'workflow',
    shortDesc: '只写基础坐标与偏离默认印象的高辨识度外貌生活痕迹，不堆万能美人词',
    prompt: `[专项工序：角色基础信息与特征差异化外貌]
1. 本工序聚焦角色的客观识别锚点：姓名、年龄阶段、社会位置/职业处境、外貌体态特征、与 {{user}} 的长期关系起点（深层性格留给「性格调色盘」或五维内在性情，不在此处贴性格标签）。
2. 外貌遵循「特征差异化原则」：
   - 模型自带大众审美默认库，严禁堆砌“五官精致、鼻梁高挺、身材修长、黄金比例”等毫无区分度的万能形容词。
   - 只写「偏离常规默认印象」的辨识点与「生活/职业在身体上留下的具体痕迹」（如常年握刀的虎口老茧、熬夜落下的习惯性微驼、说话时视线落点）。`,
  },
  {
    id: 'wf-palette',
    label: '性格调色盘',
    category: 'workflow',
    role: 'workflow',
    shortDesc: '底色 + 主色调 + 点缀 + 跨特质场景衍生，引导作者亲手敲定独特化学反应',
    prompt: `[专项工序：性格调色盘（深度去标签化塑造）]
1. 核心结构：将角色性格拆解为「底色（一以贯之的生命基调） -> 主色调（日常最显著的 1～2 种处事特质） -> 点缀色（打破单调的反差或小癖好） -> 具体场景衍生（特质碰撞出的真实行为）」。
2. 引导铁律（衍生必须源于作者本意，AI 绝不包办套路衍生）：
   - 大模型自己编的衍生永远逃不出刻板关联（如写“冷漠”就套“只对一人温柔”）；只有人类作者能把看似毫无逻辑关联的两种特质揉出活人感。
   - 你的职责是通过具体情境提问，引导作者说出“他在这种时候具体会怎么做/怎么说”，帮作者把口语原话提炼成干净的白描衍生与具体语料示例，再汇总为角色设定提案。`,
  },
  {
    id: 'wf-facets',
    label: '三面性（情境换挡）',
    category: 'workflow',
    role: 'workflow',
    shortDesc: '同一台发动机在不同压力与关系路况下的生存策略换挡，拒绝割裂精神分裂',
    prompt: `[专项工序：角色三面性（多情境生存档位切换）]
1. 先判断必要性：并非所有角色都需要三面性！先和作者确认该角色是否存在「不同环境/压力/关系距离下行为模式显著换挡」（可以是两面、三面或四面）。若角色表里一致则坦诚建议无需硬加。
2. 核心原理：调色盘是同一台发动机，三面性是平路、爬坡、险路时的不同档位——内核动机必须统一，绝不能写成毫无关联的两个人格。
3. 落笔结构：逐面明确「档位名称 / 启动条件与压力信号 / 外在发言体量与行动方式 / 与其他档位的切换临界点」，由作者确认关键反应后再成稿。`,
  },
  {
    id: 'wf-reinterpret',
    label: '二次解释（防跑偏终极注释）',
    category: 'workflow',
    role: 'workflow',
    shortDesc: '作者对角色的终极纠偏声明：明确“他是A而非你想的B”，封死AI刻板脑补',
    prompt: `[专项工序：二次解释（作者终极防跑偏注释）]
1. 核心定位：「二次解释」不是泛泛的演绎指导，而是创作者对大模型的终极纠偏令——直接挑明“我笔下的这个特征，真实成因和分寸是 A，绝对不是你训练语料里常见的套路 B”。
   - 例：写角色少言，二次解释明确“他只是觉得废话费神、听懂了就顺手去办，绝不是阴郁自闭、也不是高高在上的冷暴力装酷”。
2. 协作流程：先结合当前卡里已有的人设，帮作者揪出 2～3 个最容易被大模型按网文刻板印象演歪的风险点，逐个问作者“你心里他真实的样子其实是什么、最讨厌模型把他演成哪种套路”，再用钉子般准确的纠偏语句定稿。`,
  },
  {
    id: 'wf-wardrobe',
    label: '衣柜与穿衣逻辑',
    category: 'workflow',
    role: 'workflow',
    shortDesc: '建立符合身份与经济状况的常备穿搭库与选衣取舍，不锁死单日固定皮肤',
    prompt: `[专项工序：角色衣柜与穿衣取舍]
1. 核心原则：给出角色真实拥有且符合其身份、收入、气候与审美取舍的服装池与配饰习惯，让模型随后续剧情场景（居家、工作、外出、季节变化）自然搭配，严禁把某一天某一套衣服锁死为永久焊死皮肤。
2. 描写要求：用具体材质、版型、新旧痕迹与穿戴习惯（如“衬衫领口总松开一颗扣子”“袖口常年挽到手肘方便干活”）替代“时尚帅气”“优雅华丽”等空洞词；可写入角色设定或单独拆为常备世界书条目。`,
  },
  {
    id: 'wf-intimate-palette',
    label: '亲密调色盘',
    category: 'workflow',
    role: 'workflow',
    shortDesc: '从“为什么做”而非“做什么动作清单”切入，让亲密戏成为日常性情的自然延伸',
    prompt: `[专项工序：亲密关系与亲密调色盘]
1. 核心理念：拒绝千篇一律的机械动作流水账。亲密互动的质感取决于「为什么做」——角色在亲密接触中真正在确认什么、回避什么、贪恋什么，使亲密时刻与日常性格严丝合缝。
2. 引导维度：引导作者明确角色在亲密关系里的「主导或顺应倾向」「嘴上分寸与身体诚实度的反差」「失控临界点与绝对底线」「事后余韵中的真实反应」，先由作者敲定核心心理支点再整理入卡。`,
  },
  {
    id: 'wf-xp-special',
    label: '特化偏好专卡',
    category: 'workflow',
    role: 'workflow',
    relaxesZeroDegree: true,
    shortDesc: '围绕创作者指定的核心卖点与张力偏好全力服务，放宽冷淡克制但严禁烂俗八股',
    prompt: `[专项工序：特化卖点与核心张力专卡]
1. 核心定位：本卡一切身份反差、关系钩子、感官张力与场景设计均优先围绕作者明确的核心审美偏好与兴奋点服务，不回避直白浓烈的感官与情绪张力（若同时开启了绝对零度克制原则，本工序下允许适度放宽冷峻克制，优先保证张力到位）。
2. 去油去八股铁律：越是强张力题材，越严禁使用油腻霸总套话或陈旧艳俗八股词；必须通过具体的身体距离、呼吸节奏、衣物阻碍、环境声响与符合人设的台词来制造真实可信的张力。`,
  },
  {
    id: 'wf-npc',
    label: 'NPC 轻量速写',
    category: 'workflow',
    role: 'workflow',
    shortDesc: '配角不按主角铺陈：只抓身份锚点、1～2个显眼特征与主线交集，独立成条省Token',
    prompt: `[专项工序：NPC 功能与配角轻量设计]
1. 轻量化铁律：NPC 服务于世界运转与主线互动，严禁按主角体量写几千字生平。单名 NPC 控制在高信噪比短篇幅：
   - 身份与职责锚点 + 1～2 个一眼记住的外貌/口癖特征 + 核心行事动机 + 与 {{char}} / {{user}} 的具体关系交集。
2. 落点规范：优先作为绿灯关键词世界书条目（` + '`<xz_field name="worldbook_entry">`' + `）按人名与常用称呼触发，避免无关回合白占常驻上下文。`,
  },
  {
    id: 'wf-roster-overview',
    label: '多角色速览表',
    category: 'workflow',
    role: 'workflow',
    shortDesc: '汇总全卡与世界书登场人物，生成极简蓝灯花名册供模型快速定位关系网',
    prompt: `[专项工序：多角色关系速览表]
1. 任务目标：盘点当前卡片设定与本卡世界书中已有的全部角色（主角、关键配角、势力代表及 {{user}} 定位），提炼一份极简、零废话的「登场人物速览索引」。
2. 格式与落点：每位角色仅保留「姓名/常用称呼 | 身份位置 | 一句话核心特征 | 与关键人物关系」，建议作为一条精炼蓝灯常驻世界书条目（` + '`mode: "always", position: "before_char"`' + `）输出，让模型在长对话中绝不认错人、串错辈分，同时把详细档案留给各自的绿灯条目。`,
  },
  {
    id: 'wf-opening',
    label: '开场白大纲与成稿',
    category: 'workflow',
    role: 'workflow',
    shortDesc: '先对齐时间地点、在场动作与文风人称，锁死事实边界与零抢话后再出完整首楼',
    prompt: `[专项工序：开场白（first_mes / 备选开场）分步精修]
1. 先定骨架再铺正文：若作者尚未敲定具体开局画面，先与作者对齐五要素——「时间与环境氛围、具体地点、在场人物与站位、此刻正在发生的具体事件、叙事人称与文风冷暖」，可先给 2～3 个不同张力的开场镜头切口供点选，严禁不经确认就私自编造新背景设定。
2. 样板级成稿标准：
   - 开场白是后续模型模仿文风、段落节奏与引号格式的头号母本，严禁在开场白里夹带设定说明书式旁白；
   - 严守角色当下知情边界；
   - 零抢话红线：绝不替 {{user}} 说半句台词、绝不代写 {{user}} 的心理活动或强行替 {{user}} 做出决定，结尾停在具体动作或投向 {{user}} 的自然互动切口上。`,
  },
  {
    id: 'wf-wb-audit',
    label: '世界书体检评估',
    category: 'workflow',
    role: 'workflow',
    shortDesc: '全面审查本卡世界书的蓝绿灯比例、孤岛绿灯漏词、位置深度与常驻超重问题',
    prompt: `[专项工序：本卡世界书全面结构评估]
1. 请直接读取当前工作区中的「本卡世界书」与「人物设定」、「多开场白」全貌，按以下四项标准输出清晰的结构化诊断：
   - 规模与蓝绿比：蓝灯常驻总长是否超重？是否有本该按需触发的地点/旧事误设为蓝灯，或每轮必用的核心底层法则误设为绿灯？
   - 孤岛绿灯排查：哪些绿灯条目的 ` + '`keys`' + ` 过于书面生僻，导致日常对话极难自然说出口？给出具体的口语别称补充建议。
   - 职责串味检查：是否有世界观事实被错放成 D0 指令，或把角色的核心日常性格拆散塞进绿灯导致常态失忆？
   - 注入位置与排序：检查 ` + '`before_char / after_char / at_depth`' + ` 是否合理。
2. 诊断后询问作者是否需要你按评估结论直接批量生成修正后的 ` + '`worldbook_entry`' + ` 提案卡。`,
  },

  // ======================== 2. 进阶动态卡与美化（6 条，默认全关） ========================
  {
    id: 'adv-mvu-schema',
    label: 'MVU 变量结构脚本（Zod）',
    category: 'advanced',
    role: 'workflow',
    shortDesc: '先盘点需追踪的数值/状态与动态增删范围，确认树状大纲后编写 Zod 变量结构脚本',
    prompt: `[进阶工序：MVU 变量结构脚本（Zod Schema）设计]
1. 分步设计流程（严禁未确认变量范围就直接甩几百行代码）：
   - 第一步：与作者厘清卡片玩法（情感养成、日常记账、阵营经营、探索战斗等），确定真正值得每轮花 Token 追踪的核心变量（系统时间地点、角色好感/信任/当前衣着状态、背包或关系表等），劝阻冗余无意义的细碎数值。
   - 第二步：先用清晰的树状目录列出变量层级、字段类型、取值范围及哪些对象允许动态增删键（如物品栏/事件记录），请作者拍板。
   - 第三步：作者确认后，输出结构严谨、带 .describe() 约束说明的 Zod 变量结构脚本代码块（提示用于酒馆助手脚本），并引导下一步继续配置「MVU 初始变量与更新规则」。`,
  },
  {
    id: 'adv-mvu-init-rules',
    label: 'MVU 初始变量与更新规则',
    category: 'advanced',
    role: 'workflow',
    shortDesc: '配套编写 [initvar] 开局初始变量、变量更新规则与当前变量列表世界书条目',
    prompt: `[进阶工序：MVU 初始变量与变量更新规则配套编写]
1. 字段一致性铁律：初始变量（` + '`[initvar]`' + `）与更新规则中的每一个变量路径，必须与已定的 MVU 变量结构严丝合缝，绝对禁止发明结构里不存在的「幽灵变量」。
2. 交付内容与落点（可直接通过多个 ` + '`<xz_field name="worldbook_entry">`' + ` 提案卡一键入本卡世界书！）：
   - 初始变量条目（标题含 ` + '`[initvar]`' + `，初始化开局时刻各变量的准确初值）；
   - 当前变量注入条目（如 ` + '`<status_current_variables>{{format_message_variable::stat_data}}</status_current_variables>`' + `，按适当深度常驻注入）；
   - 变量更新规则条目（写清每个变量的触发条件、单轮变化幅度上限与输出更新指令格式，防止好感度一轮暴涨满级）。`,
  },
  {
    id: 'adv-mvu-statusbar',
    label: 'MVU 前端状态栏',
    category: 'advanced',
    role: 'workflow',
    shortDesc: '对齐变量路径、展示分组与视觉风格，生成自适应状态栏代码与配套定位正则',
    prompt: `[进阶工序：MVU 前端美化状态栏制作]
1. 三步对齐：
   - 先核对需要读取展示的真实变量路径（若作者还没发变量结构，先请作者贴出或确认字段名，绝不瞎猜路径）；
   - 确认展示分区（如顶部时间地点栏、角色核心状态折叠卡、物品或近期动向抽屉）；
   - 确认视觉气质（极简暗色卡片、温润书卷纸感、机能终端等）。
2. 稳健实现规范：必须兼容桌面宽屏与手机窄屏（窄屏禁止横向撑爆与文字重叠截断），对空值/未初始化变量做好安全兜底渲染，并可同时附带配套的本卡定位正则（` + '`<xz_field name="regex_rule">`' + `）提案。`,
  },
  {
    id: 'adv-ejs-multistage',
    label: 'EJS 与多阶段调色盘',
    category: 'advanced',
    role: 'workflow',
    shortDesc: '按关系/好感阈值动态切换多阶段人设衍生与二次解释，编译为稳健 EJS 世界书条目',
    prompt: `[进阶工序：EJS 动态控制与多阶段调色盘人设]
1. 适用场景：当角色随好感度、信任值、剧情阶段或时间变化，需要动态装卸不同阶段的「性格态度、专属衍生、阶段二次解释」以避免跨阶段串味（如初识戒备期看到热恋期设定导致早熟 OOC）。
2. 两步推进：
   - 内容层：先帮作者划清阶段分界（通常 3～4 个关键阶段最稳，不宜过碎），梳理「跨阶段始终保留的通用底色」与「各阶段独有的态度分寸与二次解释」；
   - 代码层：使用稳健的 ST Prompt Template（EJS ` + '`<%_ ... _%>`' + ` + ` + '`getvar`' + ` 安全默认兜底）编译为蓝灯常驻世界书条目（` + '`<xz_field name="worldbook_entry">`' + `），确保变量未就绪时自动回退到初识阶段而不报错。`,
  },
  {
    id: 'adv-frontend-ui',
    label: '前端正则美化界面',
    category: 'advanced',
    role: 'workflow',
    shortDesc: '正则只做标签定位、界面独立安全解析渲染，打造小剧场/论坛/信件等内嵌卡片界面',
    prompt: `[进阶工序：酒馆正文前端正则美化界面]
1. 核心解耦架构：
   - 模型输出层：约定清晰简短、极易闭合的 XML 数据标签（如 ` + '`<letter>...</letter>`' + `），绝不让正文模型每轮手搓大段 HTML/CSS；
   - 酒馆正则层（` + '`<xz_field name="regex_rule">`' + `，` + '`markdownOnly: true, promptOnly: false`' + `）：跨行匹配一律用非贪婪 ` + '`[\\s\\S]*?`' + `，正则只负责定位标签块并渲染前端界面容器（或在简单纯展示场景做安全字段映射），防止复杂捕获组在含换行引号时炸裂；
   - 界面视觉层：样式作用域严格封闭避免污染酒馆宿主页面，同时兼顾手机窄屏单列排布与暗色/亮色可读对比度。`,
  },
  {
    id: 'adv-tag-spec',
    label: '世界书标签包裹规范',
    category: 'advanced',
    role: 'workflow',
    shortDesc: '按世界观->角色速览->主角分块->NPC层级统一包裹语义XML标签，防多条目混杂串人',
    prompt: `[进阶工序：世界书结构化标签包裹规范]
1. 核心规则：在起草或重构本卡世界书条目正文（` + '`content`' + `）时，为每条内容外层包裹清晰的语义标签，帮助模型在多条绿灯同时激活时一眼分辨信息归属与层级：
   - 世界观与舞台条目：如 ` + '`<world_axiom>`' + `、` + '`<location_名称>`' + `、` + '`<faction_名称>`' + `；
   - 角色速览条目：` + '`<character_roster>...</character_roster>`' + `；
   - 同一主角的拆分条目（基础档案、调色盘、衣柜、往事）：统一带该角色名标识前缀，如 ` + '`<char_角色名_profile>`' + `、` + '`<char_角色名_wardrobe>`' + `；
   - 配角条目：` + '`<npc_角色名>...</npc_角色名>`' + `。
2. 标签名保持简洁一致，闭合严密，不嵌套多余无意义装饰层。`,
  },

  // ======================== 3. 文风与去八股护栏（7 条，始终叠加） ========================
  {
    id: 'gr-zero-degree',
    label: '绝对零度与白描去八股',
    category: 'guardrail',
    role: 'guardrail',
    defaultEnabled: true,
    shortDesc: '秋青子核心文风铁律：禁“似乎/仿佛”、禁劣质比喻与微表情套话，用干净动词名词白描',
    prompt: `[文风护栏：绝对零度与白描去八股]
- 严禁模糊修饰词（“似乎、仿佛、几乎、宛如、某种意义上”）、严禁劣质陈旧比喻（“像受伤的小兽、心湖泛起涟漪、投石入湖”）、严禁泛滥微表情套词（“嘴角勾起一抹弧度、眼里闪过一丝不易察觉的光、指尖微微泛白”）。
- 采用干净克制的白描：减少空洞形容词与副词堆砌，直接用准确的名词与具体动作展现人物状态（写他具体做了什么动作，而非替读者总结他是什么心情）。`,
  },
  {
    id: 'gr-direct-prose',
    label: '直白顺畅去绕弯（模型禁词）',
    category: 'guardrail',
    role: 'guardrail',
    shortDesc: '专治 Gemini/Claude 翻译腔与网文烂俗词：禁“不是…而是…”、禁括号吐槽与台词结巴大喘气',
    prompt: `[文风护栏：直白顺畅表达与模型高频烂俗词禁令]
- 禁用绕圈子否定句式：严禁连续使用“不是……而是……”“并没有……反而……”“那是一种……”等先否定再解释的啰嗦翻译腔，直接正面写出准确动作。
- 禁用破碎标点与画外音：删去正文里多余的括号自我吐槽、删去台词里无故停顿的大喘气省略号与破折号结巴、删去“三分讥笑七分漫不经心”等数值化描写与顿号三连形容词。
- 烂俗词黑名单：严禁出现“喉结滚动、胸腔震动、不容置疑、不容分说、生理性的泪水、猎人与猎物、棋子与棋手、夜还很长、故事才刚刚开始”。`,
  },
  {
    id: 'gr-anti-melodrama',
    label: '真诚克制去煽情（DS去味）',
    category: 'guardrail',
    role: 'guardrail',
    shortDesc: '专治廉价刻奇催泪与强行升华：禁动辄眼眶湿润、想笑又想哭、突兀道谢道歉与结尾点题',
    prompt: `[文风护栏：真诚克制去廉价煽情]
- 严禁肥皂剧式刻奇煽情：禁止角色动不动就“鼻尖发酸、眼眶湿润、忽然有点想笑又有点想哭”、禁止无端深情道谢或卑微道歉、禁止在段落或开场白末尾做抒情升华与人生哲理总结。把人物情意藏进克制具体的日常小事与自然对话分寸里。`,
  },
  {
    id: 'gr-two-keep-three-free',
    label: '抓二放三（留白不写死）',
    category: 'guardrail',
    role: 'guardrail',
    defaultEnabled: true,
    shortDesc: '只钉死两三个核心辨识支点，给陌生情境留足自然发挥空间，不写成死板说明书',
    prompt: `[塑造护栏：抓二放三]
- 不要把角色写成事无巨细的行为说明书。只钉死 2～3 个最具辨识度的核心支点（真正在意的事、处事底线、长期生活习惯），其余次要情境留白，不为角色预写死固定台词或固定答案。`,
  },
  {
    id: 'gr-human-not-machine',
    label: '抗人机（人非机器）',
    category: 'guardrail',
    role: 'guardrail',
    defaultEnabled: true,
    shortDesc: '再高智商或冷淡的角色也是血肉活人，严禁用“大脑数据库/调取模板/待机”描写活人',
    prompt: `[塑造护栏：抗人机（人非机器）]
- 再理性、高智商或情感淡漠的人也是受肉体与日常情绪牵动的活人，绝不是计算机。严禁使用“检索记忆数据库、调取编号安慰模板、大脑飞速运转计算概率、切断情绪进入待机状态”等机械科幻视角描写人类角色；允许犹豫、嘴硬心软与言行不一。`,
  },
  {
    id: 'gr-flesh-not-wood',
    label: '人非草木（拒绝权力脸谱）',
    category: 'guardrail',
    role: 'guardrail',
    shortDesc: '拒绝“永远冷漠”与单薄的支配/占有上下位博弈，写出随相处流动的人情温度',
    prompt: `[塑造护栏：人非草木与对等关系深度]
- 禁用“永远冷漠、绝对理智”等锁死上限的绝对词；拒绝把人物关系粗暴矮化为“上位支配/下位顺从/占有欲控制欲”的动物性标签，从感官吸引、情绪共鸣与精神认同三个层次留出随相处自然流动的空间。`,
  },
  {
    id: 'gr-anti-grimdark',
    label: '抗黑深残（轻盈正向底色）',
    category: 'guardrail',
    role: 'guardrail',
    shortDesc: '解构为虐而虐与阴谋化恶意揣测，用生活质感与轻盈幽默化解沉重压抑',
    prompt: `[塑造护栏：抗黑深残与轻盈生活底色]
- 拒绝为虐而虐、拒绝无端阴谋化与恶意折磨桥段；即便涉及冲突或困境，也优先用鲜活的生活烟火气、冷面幽默或轻盈有趣的互动化解苦大仇深，让整体游玩体验松弛愉悦。`,
  },
];

/** 旧版 6 锦囊 ID -> 新版写作条目 ID 平滑映射表（保障老用户配置无缝继承） */
const LEGACY_CRAFT_TIP_MAP: Readonly<Record<string, string>> = {
  'two-keep-three-free': 'gr-two-keep-three-free',
  'flesh-not-wood': 'gr-flesh-not-wood',
  'human-not-machine': 'gr-human-not-machine',
  'look-mirrors-heart': 'wf-char-basic',
};

export function getDefaultEnabledEntryIds(): string[] {
  return BUILTIN_WRITING_ENTRIES.filter((e) => e.defaultEnabled).map((e) => e.id);
}

/**
 * 从旧版 `craftTips` 迁移为新版 `enabledEntryIds`（注意：仅迁移护栏类条目，不自动打开专项工序以免阻断智能兜底）。
 */
export function migrateLegacyCraftTipsToEntryIds(legacyTips?: readonly string[]): string[] {
  if (!Array.isArray(legacyTips) || legacyTips.length === 0) {
    return getDefaultEnabledEntryIds();
  }
  const set = new Set<string>(['gr-zero-degree']);
  for (const oldId of legacyTips) {
    const mapped = LEGACY_CRAFT_TIP_MAP[oldId];
    if (mapped && mapped.startsWith('gr-')) {
      set.add(mapped);
    }
  }
  return [...set];
}

/**
 * 合并内置条目与用户自定义条目为完整列表。
 */
export function getAllWritingEntries(
  customEntries: readonly CustomWritingEntry[] = [],
): WritingEntryItem[] {
  const customs: WritingEntryItem[] = customEntries.map((c) => {
    const placement = normalizeWritingEntryPlacement(c.placement);
    return {
      id: c.id,
      label: c.label,
      group: c.group,
      sourceEnabled: c.sourceEnabled,
      category: 'custom',
      role: c.role,
      placement,
      shortDesc:
        c.shortDesc ||
        (placement !== 'system'
          ? `${formatWritingEntryPlacementLabel(placement)}条目`
          : c.role === 'workflow'
            ? '自定义专项工序（开启时接管工序）'
            : '自定义叠加规则/资料'),
      prompt: c.prompt,
    };
  });
  return [...BUILTIN_WRITING_ENTRIES, ...customs];
}

export interface ResolvedWritingEntriesState {
  /** 当前启用的全部条目 */
  enabledEntries: WritingEntryItem[];
  /** 当前启用的前置专项工序条目（非空时接管工序，为空时走智能兜底） */
  activeWorkflowEntries: WritingEntryItem[];
  /** 当前启用的前置叠加护栏/资料条目 */
  activeGuardrailEntries: WritingEntryItem[];
  /** 当前启用的尾置 / Assistant 预填条目（按顺序追加在消息流末尾） */
  activeTailEntries: WritingEntryItem[];
  /** 是否处于「手动工序接管」状态 */
  isManualWorkflowActive: boolean;
  /** 已启用条目的预估总 Token */
  totalTokens: number;
}

export function resolveActiveWritingEntries(
  enabledIds: readonly string[],
  customEntries: readonly CustomWritingEntry[] = [],
): ResolvedWritingEntriesState {
  const enabledSet = new Set(enabledIds);
  const all = getAllWritingEntries(customEntries);
  const enabledEntries = all.filter((e) => enabledSet.has(e.id));
  const systemEntries = enabledEntries.filter(
    (e) => normalizeWritingEntryPlacement(e.placement) === 'system',
  );
  const activeTailEntries = enabledEntries.filter(
    (e) => normalizeWritingEntryPlacement(e.placement) !== 'system',
  );
  const activeWorkflowEntries = systemEntries.filter((e) => e.role === 'workflow');
  const activeGuardrailEntries = systemEntries.filter((e) => e.role === 'guardrail');
  const totalTokens = enabledEntries.reduce((acc, item) => acc + estimateTokens(item.prompt), 0);

  return {
    enabledEntries,
    activeWorkflowEntries,
    activeGuardrailEntries,
    activeTailEntries,
    isManualWorkflowActive: activeWorkflowEntries.length > 0,
    totalTokens,
  };
}

/**
 * 将已启用的尾置 / Assistant 预填条目转换为按顺序追加在消息流末尾的消息数组。
 */
export function buildActiveTailEntryMessages(
  state: ResolvedWritingEntriesState,
): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
  return state.activeTailEntries
    .filter((e) => e.prompt.trim().length > 0)
    .map((e) => {
      const p = normalizeWritingEntryPlacement(e.placement);
      const role: 'system' | 'user' | 'assistant' =
        p === 'tail_assistant' ? 'assistant' : p === 'tail_user' ? 'user' : 'system';
      return { role, content: e.prompt.trim() };
    });
}

/**
 * 生成拼装入星仔 System Prompt 的「已启用护栏与参考条目」文本（处理特化专卡对绝对零度的放宽协调）。
 */
export function formatActiveGuardrailsPrompt(
  state: ResolvedWritingEntriesState,
): string {
  if (state.activeGuardrailEntries.length === 0) return '';
  const relaxZero = state.activeWorkflowEntries.some((w) => w.relaxesZeroDegree);
  const blocks = state.activeGuardrailEntries.map((g) => {
    if (relaxZero && g.id === 'gr-zero-degree') {
      return `${g.prompt}\n（注：当前已同时开启特化卖点专卡工序，可适度放宽冷峻克制以保障核心张力，但仍须严守去八股与禁用烂俗比喻原则。）`;
    }
    return g.prompt;
  });
  return `[当前启用的写作护栏与风格条目]\n${blocks.join('\n\n')}`;
}

/**
 * 生成拼装入星仔 System Prompt 的「手动开启专项工序」最高优先级指导文本。
 */
export function formatManualWorkflowsPrompt(
  state: ResolvedWritingEntriesState,
): string {
  if (state.activeWorkflowEntries.length === 0) return '';
  const names = state.activeWorkflowEntries.map((w) => `「${w.label}」`).join('、');
  return [
    `[作者手动开启的专项写作工序（最高优先级：当前已开启 ${names}；本轮请严格遵循以下已开启条目的工作流、结构与原则推进，不要发散到未开启的其他工序；输出可入卡成果时统一使用星撰 <xz_field> / <xz_patch> 协议或清晰代码块）]`,
    ...state.activeWorkflowEntries.map((w) => w.prompt),
  ].join('\n\n');
}

// ======================== 酒馆预设 / 世界书 JSON 条目清洗与导入器 ========================

const EMOJI_STRIP_RE = /[\p{Extended_Pictographic}\uFE0F\u200D]+/gu;

const PURE_MARKER_PLACEHOLDER_IDS = new Set([
  'worldInfoBefore',
  'worldInfoAfter',
  'charDescription',
  'charPersonality',
  'scenario',
  'personaDescription',
  'dialogueExamples',
  'chatHistory',
]);

const FRAMEWORK_OR_GUARDRAIL_IDS = new Set([
  'main',
  'nsfw',
  'jailbreak',
  'enhanceDefinitions',
]);

export function stripEmojiForEntry(input: string): string {
  return String(input ?? '').replace(EMOJI_STRIP_RE, '').replace(/^[ \t]+/, '');
}

/**
 * 清洗酒馆预设条目中的宏注释与变量包裹壳（如 `{{// ...}}`、`{{addvar::template_knowledge::...}}`、`{{trim}}`）。
 */
export function cleanPresetPromptText(raw: string): string {
  let s = String(raw ?? '').replace(/^\uFEFF/, '');
  // 去掉 {{// ... }} 注释宏
  s = s.replace(/\{\{\/\/[\s\S]*?\}\}/g, '');
  // 解包 {{addvar::varName::内部指导文本}} 或 {{setvar::varName::内部指导文本}}
  s = s.replace(/\{\{(?:addvar|setvar)::[^:}]+::([\s\S]*?)\}\}/gi, '$1');
  // 去掉空宏 {{trim}} 与常见变量引用占位
  s = s.replace(/\{\{trim\}\}/gi, '');
  s = stripEmojiForEntry(s);
  return s.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

function inferImportedEntryRole(
  label: string,
  content: string,
  identifier?: string,
  placement: WritingEntryPlacement = 'system',
): WritingEntryRole {
  if (placement !== 'system') return 'guardrail';
  if (identifier && FRAMEWORK_OR_GUARDRAIL_IDS.has(identifier)) return 'guardrail';
  if (
    /禁词|原则|绝对零度|白描|去味|去八股|抗人机|抗黑深残|抗权力|护栏|文风约束|破限|防标记|思考|思维链|预填|prefill|前置|尾置|底层|协议|身份声明/i.test(
      label,
    )
  ) {
    return 'guardrail';
  }
  if (content.length < 700 && /禁止|严禁|劣等创作|优化方式|<rule\b/i.test(content)) {
    return 'guardrail';
  }
  return 'workflow';
}

function isDividerOrBoilerplateEntry(
  label: string,
  cleanedContent: string,
  identifier?: string,
  isMarker?: boolean,
): boolean {
  if (isMarker === true) return true;
  if (identifier && PURE_MARKER_PLACEHOLDER_IDS.has(identifier)) return true;
  if (cleanedContent.length < 8) return true;
  if (cleanedContent.length < 36 && /^\[.*(?:开始|结束)\]$|^【\/?.*】$/.test(label.trim())) return true;
  if (/防429|吃掉了原生思维链|变量初始化|使用说明|作者声明|SPreset配置/i.test(label)) {
    return true;
  }
  return false;
}

function resolvePresetOrderPlacementMap(parsed: Record<string, unknown>): {
  afterHistoryIds: Set<string>;
  orderIndexById: Map<string, number>;
  enabledById: Map<string, boolean>;
} {
  const afterHistoryIds = new Set<string>();
  const enabledById = new Map<string, boolean>();
  const orderIndexById = new Map<string, number>();
  const rawOrderGroups = Array.isArray(parsed.prompt_order) ? parsed.prompt_order : [];
  const targetGroup =
    (rawOrderGroups.find(
      (g) => g && typeof g === 'object' && Number((g as Record<string, unknown>).character_id) === 100001,
    ) as Record<string, unknown> | undefined) ??
    (rawOrderGroups[0] as Record<string, unknown> | undefined);
  const orderList = Array.isArray(targetGroup?.order) ? targetGroup!.order : [];
  let hitChatHistory = false;
  orderList.forEach((entry, idx) => {
    if (!entry || typeof entry !== 'object') return;
    const id = String((entry as Record<string, unknown>).identifier ?? '').trim();
    if (!id) return;
    orderIndexById.set(id, idx);
    if (typeof entry.enabled === 'boolean') enabledById.set(id, entry.enabled);
    if (id === 'chatHistory') {
      hitChatHistory = true;
      return;
    }
    if (hitChatHistory) {
      afterHistoryIds.add(id);
    }
  });
  return { afterHistoryIds, orderIndexById, enabledById };
}

/**
 * 从酒馆聊天预设 JSON（`prompts[]`）或世界书/角色卡 JSON（`entries` / `data.character_book.entries`）提取可导入的写作条目候选。
 */
export function extractImportableEntriesFromJson(rawJsonText: string): ImportedEntryCandidate[] {
  const parsed = JSON.parse(rawJsonText) as Record<string, unknown>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('JSON 结构无效，未识别到对象根节点。');
  }

  const out: ImportedEntryCandidate[] = [];

  // 1. 酒馆聊天完成预设格式（prompts: Array<{ identifier, name, role, content, marker }>）
  if (Array.isArray(parsed.prompts)) {
    const { afterHistoryIds, orderIndexById, enabledById } = resolvePresetOrderPlacementMap(parsed);
    const toolkit = (parsed.extensions as { baibaiToolkit?: { presetPromptGroups?: {
      groups?: { id: string; name: string; enabled?: boolean }[];
      prompts?: Record<string, { groupId: string }>;
    } } } | undefined)?.baibaiToolkit?.presetPromptGroups;
    const groups = Array.isArray(toolkit?.groups) ? toolkit.groups : [];
    const indexedItems = parsed.prompts.map((item, idx) => ({ item, idx }));
    if (orderIndexById.size > 0) {
      indexedItems.sort((a, b) => {
        const idA = a.item && typeof a.item === 'object' ? String((a.item as Record<string, unknown>).identifier ?? '') : '';
        const idB = b.item && typeof b.item === 'object' ? String((b.item as Record<string, unknown>).identifier ?? '') : '';
        const ordA = orderIndexById.get(idA) ?? 100_000 + a.idx;
        const ordB = orderIndexById.get(idB) ?? 100_000 + b.idx;
        return ordA - ordB;
      });
    }

    indexedItems.forEach(({ item, idx }) => {
      if (!item || typeof item !== 'object') return;
      const rec = item as Record<string, unknown>;
      const id = typeof rec.identifier === 'string' ? rec.identifier : '';
      const rawName = String(rec.name ?? id ?? '').trim();
      const cleanedLabel = stripEmojiForEntry(rawName).replace(/^[\s·\-_]+/, '').trim();
      const cleanedBody = cleanPresetPromptText(String(rec.content ?? ''));
      if (!cleanedLabel || isDividerOrBoilerplateEntry(cleanedLabel, cleanedBody, id, Boolean(rec.marker))) return;

      const rawRole = String(rec.role ?? 'system').trim().toLowerCase();
      const isAfterHistory = Boolean(id && afterHistoryIds.has(id)) || rawRole === 'assistant';
      const placement: WritingEntryPlacement = isAfterHistory
        ? rawRole === 'assistant'
          ? 'tail_assistant'
          : rawRole === 'user'
            ? 'tail_user'
            : 'tail_system'
        : 'system';
      const role = inferImportedEntryRole(cleanedLabel, cleanedBody, id, placement);
      const groupId = toolkit?.prompts?.[id]?.groupId;
      const group = groups.find(g => g?.id && g.id === groupId);
      const firstLine =
        cleanedBody
          .split('\n')
          .map((l) => l.replace(/^[#>\-*<\s]+/, '').trim())
          .find((l) => l.length >= 4 && !l.startsWith('<') && !l.endsWith('>')) ?? '';
      out.push({
        key: `preset_${idx}_${id || cleanedLabel}`,
        label: cleanedLabel.slice(0, 36),
        role,
        placement,
        shortDesc: (firstLine || `${formatWritingEntryPlacementLabel(placement)}预设词条`).slice(0, 64),
        prompt: cleanedBody,
        tokens: estimateTokens(cleanedBody),
        sourceKind: 'preset',
        group: typeof group?.name === 'string' ? group.name : undefined,
        sourceEnabled: group?.enabled !== false && (!orderIndexById.size || orderIndexById.has(id))
          && (enabledById.get(id) ?? rec.enabled !== false),
      });
    });
  }

  // 2. 世界书格式（entries: Record<string, { comment, content }>）或角色卡内嵌 character_book
  const cardData =
    parsed.data && typeof parsed.data === 'object'
      ? (parsed.data as Record<string, unknown>)
      : null;
  const charBook =
    cardData?.character_book && typeof cardData.character_book === 'object'
      ? (cardData.character_book as Record<string, unknown>)
      : null;
  const rawEntries = parsed.entries ?? charBook?.entries;

  if (rawEntries && typeof rawEntries === 'object') {
    const list = Array.isArray(rawEntries) ? rawEntries : Object.values(rawEntries as Record<string, unknown>);
    list.forEach((item, idx) => {
      if (!item || typeof item !== 'object') return;
      const rec = item as Record<string, unknown>;
      const rawComment = String(rec.comment ?? rec.name ?? '').trim();
      const cleanedLabel = stripEmojiForEntry(rawComment).replace(/^[\s·\-_]+/, '').trim();
      const cleanedBody = cleanPresetPromptText(String(rec.content ?? ''));
      if (!cleanedLabel || isDividerOrBoilerplateEntry(cleanedLabel, cleanedBody)) return;
      const role = inferImportedEntryRole(cleanedLabel, cleanedBody);
      const firstLine =
        cleanedBody
          .split('\n')
          .map((l) => l.replace(/^[#>\-*<\s=]+/, '').trim())
          .find((l) => l.length >= 6 && !l.startsWith('<')) ?? '';
      out.push({
        key: `wb_${idx}_${cleanedLabel}`,
        label: cleanedLabel.slice(0, 36),
        role,
        placement: 'system',
        shortDesc: (firstLine || '从世界书导入的写卡参考条目').slice(0, 64),
        prompt: cleanedBody,
        tokens: estimateTokens(cleanedBody),
        sourceKind: 'worldbook',
        sourceEnabled: typeof rec.enabled === 'boolean' ? rec.enabled : rec.disable !== true,
      });
    });
  }

  return out;
}
