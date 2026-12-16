/**
 * 星撰 · 写卡专项方法论知识包与人物塑造锦囊（纯逻辑层）：
 * - 深度融合「重生成条件、轻死板标签」「事实与提议严格分离」「静态长期坐标与动态开局状态分离」「按发送结构定世界书蓝绿灯」等实战写卡规范；
 * - 按当前对话涉及的创作域按需挂载，不整库无脑倾倒；
 * - 全文采用星港原生中文表述，100% 零表情符号。
 */

import type { XingZhuanModuleId } from './cardModel';

export interface ModuleStarterPrompt {
  id: string;
  label: string;
  prompt: string;
  intent: 'discuss' | 'deliver';
}

export interface KnowledgePacket {
  module: XingZhuanModuleId;
  title: string;
  allowedFields: readonly string[];
  body: string;
  discussGuide: string;
  starters: readonly ModuleStarterPrompt[];
}

export type CraftTipId =
  | 'two-keep-three-free'
  | 'flesh-not-wood'
  | 'human-not-machine'
  | 'look-mirrors-heart'
  | 'staged-bond'
  | 'three-variants-first';

export interface CharacterCraftTip {
  id: CraftTipId;
  label: string;
  shortDesc: string;
  guidance: string;
}

export const CHARACTER_CRAFT_TIPS: ReadonlyArray<CharacterCraftTip> = [
  {
    id: 'two-keep-three-free',
    label: '抓二放三',
    shortDesc: '立住两三个核心锚点，给陌生情境留足自然发挥空间',
    guidance:
      '【抓二放三】不要把角色写成事无巨细的行为说明书。只钉死 2～3 个最具辨识度的核心支点（如真正在意的事、处事底线、长期习惯），其余次要反应留白，不预写固定答案。',
  },
  {
    id: 'flesh-not-wood',
    label: '人非草木',
    shortDesc: '情感随相处流动，拒绝永远纹丝不动的僵化脸谱',
    guidance:
      '【人非草木】禁用“永远冷漠”“绝对理智”等锁死上限的绝对词。写清楚什么样的人情温度、软肋或具体触动会让他松动，保留尚未发生的成长空间。',
  },
  {
    id: 'human-not-machine',
    label: '人非机器',
    shortDesc: '允许犹豫、嘴硬与自相矛盾，不按固定程序出牌',
    guidance:
      '【人非机器】真实的人会有言行不一的时刻：嘴上嫌麻烦手头却顺手帮了、心里在意表面却岔开话题。建立两个重要方向互相牵动时的长期取舍倾向，而非机械反应菜单。',
  },
  {
    id: 'look-mirrors-heart',
    label: '以貌写心',
    shortDesc: '用衣着选择逻辑与生活痕迹折射处境，不堆空洞颜值词',
    guidance:
      '【以貌写心】外貌服务于稳定识别，穿衣只写选衣的长期取舍逻辑与职业/生活留下的真实痕迹（袖口磨损、习惯性站姿、器物使用痕迹），不列固定衣柜库存或当日穿搭，不堆“五官精致”套话。',
  },
  {
    id: 'staged-bond',
    label: '分阶段关系',
    shortDesc: '区分初识、熟稔与亲近时的不同距离感与说话分寸',
    guidance:
      '【分阶段关系】明确不同关系阶段的分寸变化：初识防备期的客套试探、熟悉后的玩笑尺度、冲突或亲近时的真实应对，且不让与 {{user}} 的关系吞没人物自身独立生活。',
  },
  {
    id: 'three-variants-first',
    label: '反套路切口',
    shortDesc: '构思初期先给三种不同生活肌理切口，避开第一反应陈词滥调',
    guidance:
      '【反套路切口】当作者只给宽泛题材时，主动避开最泛滥的网文样板戏与强行狗血创伤，优先提供带现实生活肌理与合理内在动机的切口供挑选。',
  },
];

/** 源自实战写卡工坊的核心采访与事实边界总纲（常驻注入星仔） */
export const CORE_INTERVIEW_AND_FACT_CHARTER = `[星仔核心采访与事实边界铁律]
1. **严格区分「作者已定事实」与「星仔提议设想」（零擅自狗血脑补）**：
   - 作者没有提到的家世、创伤、旧伤、特殊能力、荣誉或社会关系，**严禁顺着职业、外貌或题材刻板联想直接写死进正式提案**！
   - 若你想到能增色的具体细节，先在聊天气泡里明确作为「可选灵感」问作者要不要；只有作者明确说出、拍板选中、或明确委托“这部分你直接帮我定”的内容，才能作为事实写进 \`<xz_field>\` 提案。
2. **散装脑洞「宽进窄出」归拢**：
   - 当作者随口倒出一堆零散碎片或发来参考资料/立绘图时，先不篡改原意地帮作者理清脉络：哪些归长期身份坐标、哪些归日常自转生活结构、哪些归内在性情倾向、哪些属于开局现场或适合拆去绿灯世界书。
3. **每轮只问 1 个关键缺口，够了立刻主动喊停（严禁查户口）**：
   - 缺少真正会改变角色演绎结果的支点时，每轮**最多只追问 1 个（至多 2 个强关联）最好回答的具体小问题**，严禁为了填满栏目索要身高、血型、作息时刻表等无效填充信息。
   - **主动停问机制**：一旦某板块的核心骨架已经足以稳定人物或支撑开局，继续追问只会穷举场景或替作者硬造深度时，**主动明确告诉作者“这块的骨架已经够稳了，再硬塞只会稀释模型注意力”**，并直接给出干净精炼的提案卡！`;

const PACKETS: Record<XingZhuanModuleId, KnowledgePacket> = {
  meta: {
    module: 'meta',
    title: '作品信息与封面简介规范',
    allowedFields: ['name', 'creator', 'creator_notes', 'tags', 'character_version'],
    body: `[工序规范：封面与作品信息]
1. 角色名称（name）简洁准确，直接等同于对话中 \`{{char}}\` 展开后的称呼，不夹带括号副标题或装饰符号。
2. 作者备注（creator_notes）仅人类玩家可见、不发给模型：简明交代故事背景切入点、推荐的 \`{{user}}\` 切入身份、各条开场白分支区别与游玩提示，不堆空洞口号。
3. 标签（tags）控制在 3～8 个高辨识度题材/关系/风格短词，英文逗号分隔。`,
    discussGuide: `先帮作者归拢题材气质、核心卖点与玩家切入身份，不替作者硬编尚未拍板的主线。`,
    starters: [
      {
        id: 'meta-intake',
        label: '归拢零散脑洞与定位',
        prompt: '我脑子里有一些零散的角色和题材想法，先陪我理一理核心卖点和玩家切入身份。',
        intent: 'discuss',
      },
      {
        id: 'meta-notes',
        label: '起草给玩家看的作者备注',
        prompt: '根据目前卡里的设定和开场白，帮我起草一份真诚清晰的作者备注与游玩导览。',
        intent: 'deliver',
      },
    ],
  },

  character: {
    module: 'character',
    title: '人物生境与核心设定规范',
    allowedFields: [
      'description',
      'personality',
      'scenario',
      'mes_example',
      'system_prompt',
      'post_history_instructions',
      'basicCoords',
      'lifeStructure',
      'innerNature',
      'sceneBoundary',
      'clothingLogic',
    ],
    body: `[工序规范：人物设定与五维生境（建立陌生情境生成条件，不为角色预写死答案）]
1. **静态与动态严格分离**：常驻人设只写跨场景长期有效的事实与倾向；随开局剧情马上会变的当天穿着、此刻站位、临时情绪一律留给开场白（first_mes），绝不钉死在常驻人设里。
2. **五维生境落笔边界（有实质内容才写，无独立内容的维度直接并入基础描述，严禁硬凑空栏目）**：
   - **基础坐标**：仅回答“他是谁、处在什么长期社会位置、与 {{user}} 的长期关系锚点”，外貌服务于稳定辨识；严禁从职业或身体自动推导性格。
   - **现实生活结构**：不写职业百科、物品栏或死板日程表；只写他日常接触什么、靠什么运转、对什么负责、能调用什么资源、受什么现实牵制，让他离开主线与 {{user}} 后仍有自转的生活。
   - **内在性情**：禁用公共性格套话（如“外冷内热、腹黑温柔”）和生硬心理学标签，不强求人为制造创伤或双面人格；写清他怎样理解事情、真正在意什么、如何看待自己，以及两个重要方向彼此牵扯时的长期取舍倾向。
   - **场景表达边界**：补足在高压、争执、亲近、示弱等易失真场景下如何把性情转化为发言体量与行动分寸，严禁写成固定台词、动作菜单或情绪阶段脚本。
   - **穿衣逻辑**：只写选衣的长期取舍方向与生活痕迹（删除任何一句都应能看出是否改变后续选衣），不列固定套装库存。
3. **高信噪比与宏规范**：无教程腔、无空标签、无一次性长篇往事流水账（往事拆去绿灯世界书）；指代玩家严格用无空格 \`{{user}}\`，角色用 \`{{char}}\` 或真名。`,
    discussGuide: `从作者自己的用词里澄清具体含义；每轮只追问 1 个影响演出的未决支点；骨架够稳时主动停止追问并出提案。`,
    starters: [
      {
        id: 'char-variants',
        label: '给 3 套反套路人设切口',
        prompt: '我只有一个初步题材想法，先别写正文，给我 3 套避开陈词滥调、有真实生活肌理的人设切口挑一挑。',
        intent: 'discuss',
      },
      {
        id: 'char-habitat',
        label: '一步步盘活五维生境',
        prompt: '陪我按人物生境一步步把这个角色聊扎实，每次只问我一个最关键的支点。',
        intent: 'discuss',
      },
      {
        id: 'char-diagnose',
        label: '诊断现有人设哪里易演崩',
        prompt: '先别直接改稿，帮我诊断一下当前角色设定哪里有空洞标签、静态锁死动态状态或容易演崩的地方。',
        intent: 'discuss',
      },
      {
        id: 'char-deliver',
        label: '整理出高信噪比正式稿',
        prompt: '按目前确定的人设细节，直接帮我写出精炼扎实的角色设定提案。',
        intent: 'deliver',
      },
    ],
  },

  worldbook: {
    module: 'worldbook',
    title: '本卡世界书与发送结构规范',
    allowedFields: ['worldbook_entry'],
    body: `[工序规范：本卡世界书（按实际发送需求定规模，不为未来幻象叠架构）]
1. **按发送结构定规模（绝不按题材宏大程度瞎拆）**：
   - 小型结构：核心背景简短且每轮都用得上 -> 1 条精炼蓝灯常驻即可（甚至直接并入 scenario），不硬拆绿灯；
   - 中大型结构：少量蓝灯（mode="always"）立住每轮必用的世界底层法则与主舞台骨架 + 多条绿灯（mode="keyword"）按需装载具体地点、支线人物、组织器物与过往事件。
2. **严防「孤岛绿灯」与角色/规则混装**：
   - 绿灯触发词（keys）必须是对话中真的会自然说出口的高频词与口语别称/简称；
   - 世界观事实条目位置优先置于角色定义前（\`before_char\`），绝不把世界事实伪装成 D0 创作规则，也绝不把主角核心性情拆散丢进绿灯导致常态失忆。
3. **JSON 交付格式（\`<xz_field name="worldbook_entry">\` 内放纯 JSON，可一轮输出多个标签新增多条）**：
   \`{"comment":"条目标题","mode":"always或keyword","keys":["高频词1","口语别称2"],"secondaryKeys":[],"position":"before_char或after_char或at_depth","depth":4,"order":100,"content":"高信噪比条目正文"}\`。`,
    discussGuide: `先按实际游玩范围判断适合小型还是蓝绿灯配合，核对触发词可靠性，再逐批生成条目提案。`,
    starters: [
      {
        id: 'wb-plan',
        label: '判断世界书规模与蓝绿灯分条',
        prompt: '结合目前的游玩范围，帮我判断世界书适合什么规模结构，规划哪些该常驻蓝灯、哪些拆绿灯。',
        intent: 'discuss',
      },
      {
        id: 'wb-island',
        label: '排查孤岛绿灯与漏词',
        prompt: '帮我看看现有的世界书条目有没有日常对话很难触发的孤岛绿灯，建议补哪些口语触发词？',
        intent: 'discuss',
      },
    ],
  },

  rules: {
    module: 'rules',
    title: '创作规则与文风编译规范',
    allowedFields: ['style', 'forbidden', 'redlines', 'pov', 'format'],
    body: `[工序规范：创作规则（编译直接约束“你”的最短充分纯提示词）]
1. **统一以“你”为执行主体**：所有规则正文直接对生成模型下达可执行指令（“你应当……”“禁止……”），不含任何教程解释、理由说服、道德评判或配置参数说明。
2. **彻底剥离世界事实与剧情人名**：文风（rule:style）与禁词（rule:forbidden）必须跨场景通用，严禁夹带参考样文里的人名地名或把人物设定混进规则。
3. **最短充分原则**：每条规则都必须能追溯到作者明确意图，把抽象审美转化为可观察的句长节奏、感官描写密度与对话留白；严禁为了显得严密而罗列作者未要求的同义禁令。
4. **核心扮演红线（rule:redlines）**：严禁代替 \`{{user}}\` 说话、严禁代替 \`{{user}}\` 决定行动或预设心理感受、严禁超越角色在场知情边界读心、严禁回合末尾抒情升华或总结陈词。`,
    discussGuide: `澄清规则的作用域与强度，避免规则互相打架或造成行文僵化，够用即止。`,
    starters: [
      {
        id: 'rules-style',
        label: '提炼想要的文风指令',
        prompt: '我想跟你聊聊期望的正文文风与对话节奏，帮我提炼成直接约束模型的精炼文风规则。',
        intent: 'discuss',
      },
      {
        id: 'rules-redline',
        label: '配齐防抢话防读心红线',
        prompt: '帮我起草一条干净利落的扮演红线：严禁替 {{user}} 发言或写心理、严禁读心术与结尾升华。',
        intent: 'deliver',
      },
    ],
  },

  greetings: {
    module: 'greetings',
    title: '多开场白：先定文风与边界，再写成稿',
    allowedFields: ['first_mes', 'alt_greeting:new'],
    body: `[工序规范：角色卡开场白（整场对话的现场文风母本）]
1. **先识文风，未定时先对齐**：开场白是后续模型模仿人称、引号格式、段落密度与冷暖语感的头号样板。若作者已明确文风或委托你定夺则直接成稿；若文风与叙事人称完全未定，先用一句话+选项胶囊对齐文风与第一镜头，**严禁把文风说明文字写进开场白正文**。
2. **恪守角色知情边界与现场感**：开场事实必须与角色此刻的知情范围一致，不倾倒背景设定说明书、不复述固定人设、不编造未确认的新历史；迅速建立可感知的时间、空间、感官细节与正在发生的具体小动作。
3. **绝对保留玩家接手空间（零抢话）**：可交代 \`{{user}}\` 所处位置，但绝不替 \`{{user}}\` 说半句台词、绝不替 \`{{user}}\` 做情绪反应或决定下一步行动；结尾停在在场人物继续手头动作或投来等待回应的互动切口上，严禁结尾抒情总结。`,
    discussGuide: `确认叙事人称/文风约定、开场第一镜头事实边界与玩家在场位置，拍板后一次写出高质量成稿。`,
    starters: [
      {
        id: 'greet-angles',
        label: '先对齐文风并给 3 个开局镜头',
        prompt: '先别直接写全文，结合当前人设给我 3 个不同张力的第一幕镜头切口，顺便对齐一下叙事人称和文风。',
        intent: 'discuss',
      },
      {
        id: 'greet-check',
        label: '诊断现有开场白抢话与样板质量',
        prompt: '帮我检查当前开场白有没有设定倾倒、替 {{user}} 抢话，或者结尾难接话的问题。',
        intent: 'discuss',
      },
    ],
  },

  regex: {
    module: 'regex',
    title: '本卡绑定正则编写规范',
    allowedFields: ['regex_rule'],
    body: `[工序规范：本卡绑定正则规则]
1. \`findRegex\` 统一使用 \`/表达式/标志\` 格式（如 \`/<status>[\\s\\S]*?<\\/status>/gi\`），跨行匹配一律使用非贪婪 \`[\\s\\S]*?\` 防止吞掉整层正文。
2. 仅显示层美化设 \`markdownOnly: true, promptOnly: false\`；仅发给模型前清洗冗余块设 \`markdownOnly: false, promptOnly: true\`。
3. JSON 交付格式（\`<xz_field name="regex_rule">\`）：
   \`{"scriptName":"规则名称","findRegex":"/表达式/gi","replaceString":"替换文本","markdownOnly":true,"promptOnly":false,"placement":[2]}\`。`,
    discussGuide: `先确认待匹配原文结构与生效时机（显示层 vs 提示词层），防止贪婪匹配误伤正文。`,
    starters: [
      {
        id: 'rx-discuss',
        label: '聊聊想折叠或清洗什么标签',
        prompt: '我想写一条本卡正则处理正文里的特定标签块，帮我看看选哪个生效时机最稳妥。',
        intent: 'discuss',
      },
    ],
  },
};

export function getKnowledgePacket(module: XingZhuanModuleId): KnowledgePacket {
  return PACKETS[module];
}

export function getSelectedCraftTipsGuidance(tipIds: readonly CraftTipId[]): string {
  const picked = CHARACTER_CRAFT_TIPS.filter((t) => tipIds.includes(t.id));
  if (picked.length === 0) return '';
  return `[已启用的人物塑造锦囊]\n${picked.map((t) => `- ${t.guidance}`).join('\n')}`;
}
