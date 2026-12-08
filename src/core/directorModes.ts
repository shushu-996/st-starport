/**
 * 星港 · 多导演分镜模式、绑定思维链库、构图防重复洗牌与冲突负面词自动剥离纯逻辑（零 DOM 依赖，可独立单测）：
 * 1. 五套内置导演模式（默认叙事 / 漫画分镜 / 张力凝视·通用 / 第一视角·凝视角色 / 第一视角·凝视主控）+ 自定义导演模式扩展；
 * 2. 独立 NAI 思维链库（内置 5 套一对一绑定各自模式，自定义模式可自由绑定任意内置或自定义思维链，支持 JSON 备份导入导出并兼容柏宝绘 R3 备份包）；
 * 3. 前端真随机切镜/版式/重心方向洗牌 + 跨楼层已用版式/机位自动避重；
 * 4. 负面提示词冲突自动清洗（漫画分格模式下自动剥离 multiple views / comic / manga / 4koma / screentone 等压制词；正向含 chibi 时按需剥离负面 chibi / super deformed / sd；CG 微距浮窗自动剥离负面 multiple views）。
 */

export type BuiltinDirectorModeId = 'default' | 'comic' | 'gaze_duo' | 'gaze_c' | 'gaze_u';

export const BUILTIN_DIRECTOR_MODE_IDS: readonly BuiltinDirectorModeId[] = [
  'default',
  'comic',
  'gaze_duo',
  'gaze_c',
  'gaze_u',
];

export const BUILTIN_DIRECTOR_MODE_LABELS: Record<BuiltinDirectorModeId, string> = {
  default: '默认叙事',
  comic: '漫画分镜',
  gaze_duo: '张力凝视·通用',
  gaze_c: '第一视角·凝视角色',
  gaze_u: '第一视角·凝视主控',
};

export const BUILTIN_DIRECTOR_MODE_SHORT_LABELS: Record<BuiltinDirectorModeId, string> = {
  default: '默认叙事',
  comic: '漫画分镜',
  gaze_duo: '凝视通用',
  gaze_c: '凝视角色 C',
  gaze_u: '凝视主控 U',
};

export const BUILTIN_DIRECTOR_MODE_HINTS: Record<BuiltinDirectorModeId, string> = {
  default:
    '叙事均衡：远景到特写自然调配，人物与环境权重平衡，不叠加全局染色滤镜词，色彩交给具体景物材质与当前画师串。',
  comic:
    '自由不对称 2～4 格流动漫画分镜：6 种自由版式 + 含独立 Q 版分格的 7 种切镜洗牌 + 6 向重心随机 + 跨楼层防撞，自动剥离反分格负面词，无空白文字框。',
  gaze_duo:
    '单双人高张力凝视：单人拍氛围近景（无接触不加画外手），双人采用立体错位同框或性别专属 POV（避开平庸正侧面站桩），兼顾浅景深与微表情张力。',
  gaze_c:
    '主控第一人称凝视角色：唯一正脸焦点锁死核心角色 C；互动时自动采用性别专属 POV 或前景不露脸局部构图，并在第二角色槽建立无脸肢体特征隔离块，防特征串染与体位翻转。',
  gaze_u:
    '角色第一人称凝视主控：唯一正脸焦点锁死玩家主控 U（无接触时只画主控单人）；互动时在第二角色槽为角色建立无脸肢体特征隔离块（保留肤色、纹身、饰品、衣袖等真实局部特征）。',
};

export interface DirectorCustomMode {
  id: string;
  name: string;
  /** 自定义模式的提示词规范文本（支持 {{#nl}} / {{^nl}} 条件宏；可写完整规范或仅写附加分镜段） */
  spec: string;
}

export interface DirectorCustomThinking {
  id: string;
  name: string;
  /** 自定义思维链文本（支持 {{#nl}} / {{^nl}} 条件宏） */
  text: string;
}

export interface DirectorPresetsConfig {
  /** 当前激活的导演模式 ID（内置 5 套之一或自定义 'dm_*'） */
  activeModeId: string;
  /** 公共骨架覆盖文本（留空使用星港内置默认骨架） */
  baseSkeleton: string;
  /** 五套内置导演模式的用户微调覆盖文本（留空使用内置模组动态拼装） */
  builtinOverrides: Record<BuiltinDirectorModeId, string>;
  /** 用户新增的自定义导演模式列表 */
  customModes: DirectorCustomMode[];
  /** 五套内置思维链的用户微调覆盖文本（与同名内置模式一对一绑定） */
  builtinThinkingOverrides: Record<BuiltinDirectorModeId, string>;
  /** 用户新增的自定义思维链列表 */
  customThinkings: DirectorCustomThinking[];
  /** 自定义导演模式 ID -> 绑定的思维链 ID（内置或自定义思维链 ID；未绑定时回落 'default'） */
  customModeThinkingBindings: Record<string, string>;
}

export interface DirectorModeOption {
  id: string;
  label: string;
  shortLabel: string;
  hint: string;
  builtin: boolean;
  isCustomEdited: boolean;
}

export interface DirectorThinkingOption {
  id: string;
  label: string;
  builtin: boolean;
  isCustomEdited: boolean;
  lockedBuiltinModeId: BuiltinDirectorModeId | null;
  boundCustomModeIds: string[];
}

/** 将外部或旧版别名模式 ID（如柏宝绘 R3 的 momo / momo_c / momo_u）无损映射为星港标准内置 ID */
export function normalizeLegacyBuiltinModeId(rawId: string): string {
  const clean = String(rawId ?? '').trim();
  if (clean === 'momo') return 'gaze_duo';
  if (clean === 'momo_c') return 'gaze_c';
  if (clean === 'momo_u') return 'gaze_u';
  return clean;
}

export function isBuiltinDirectorModeId(id: string): id is BuiltinDirectorModeId {
  return (
    id === 'default' ||
    id === 'comic' ||
    id === 'gaze_duo' ||
    id === 'gaze_c' ||
    id === 'gaze_u'
  );
}

export type GazeModeVariant = 'gaze_duo' | 'gaze_c' | 'gaze_u';

export function isGazeModeId(id: string): id is GazeModeVariant {
  const norm = normalizeLegacyBuiltinModeId(id);
  return norm === 'gaze_duo' || norm === 'gaze_c' || norm === 'gaze_u';
}

/* ============================================================================
 * 1. 模块化导演规范骨架与五套内置分镜注入器（适配星港分槽 JSON 协议与柏宝绘双协议）
 * ========================================================================== */

export const STARPORT_NAI_BASE_SKELETON = `[NovelAI V4.5 / V5 分区提示词规范]
将每张画面严格拆分为「全局 Base 层（interactionTags + sceneTags）」与「独立角色分区层（presentCharacters[]）」：

1. Base 与角色分区的硬边界（防串色与防摊衣服铁律）：
   - 全局层（interactionTags + sceneTags）只写：构图分镜结构、镜头视角与景别、多人共同参与的核心互动接触、地点道具与物理光源氛围。严禁把单个角色的外貌、服装、个人动作或身体解剖器官混入全局层。
   - 每个画面取景框内实际可见的个体角色在 presentCharacters[] 中按从左到右、从上到下各占一项：该角色本图可见的服装（逐件写明主色 + 具体版型部件，如 navy school blazer, white collared shirt, pleated skirt，禁写孤立泛化词 school uniform / dress）、表情、视线、个人动作与所属可见身体部位只写在该角色自己的 dynamicTags 中。
   - 一次性未建档具名/指称配角（如「三年级队长」「店主」）若在取景框内参与核心互动，照常在 presentCharacters[] 中单独建项并补齐本图单次外貌与动作（不写入 newCharacters）；匿名人群留在全局层。
2. 表情与视线必填规则（杜绝木头脸）：
   - 除明确标注 head out of frame / faceless 的局部入镜观察者外，每个露脸角色必须包含标准 Danbooru 表情词（如 smile, grin, laughing, blush, embarrassed, frown, pout, surprised, crying, tears, angry, serious, sad, worried, scared, smug, seductive smile, expressionless, half-closed eyes, open mouth, clenched teeth；面无表情时显式写 expressionless，禁造 gentle smile 等生造短语）+ 1 个标准视线词（looking at viewer, looking at another, looking away, looking down, looking up, looking back, closed eyes）。
3. 同人身份标识与多人施受关系：
   - 若确认角色来自知名二次元/游戏/动漫作品（同人角色），将其英文 Danbooru 身份标签 character name (copyright name) 放在该角色 dynamicTags 首位（不转义括号，原创角色不写）。
   - 多人动作存在施受方向时，使用 NovelAI 原生 source#action / target#action / mutual#action 标签在各自 dynamicTags 中标明谁施谁受（如 source#hugging / target#hugging、source#wrist grab / target#wrist grab）。
   - 显式亲密或 NSFW 场景须如实写出框内可见的互动与解剖部位词（解剖特征与穿戴道具 100% 放入拥有者自己的 presentCharacters[].dynamicTags，全局层只写共担互动关系，绝不把器官词放进全局层，也不写衣物遮挡或框外不可见部位）。
4. 角色原名逐字对齐与框内人数：
   - presentCharacters[].name 必须与【可用角色与外貌锁脸库】或正文原名逐字一致（中文名保持中文，严禁翻译或拼音化）；场外仅被对话提及的人物严禁入画。
{{#nl}}5. 自然语言增强（nlSummary）：用纯英文自然语言流畅描述整幅画面的镜头空间、光影与核心事件（不堆砌零散 Tag，个体五官细节留给角色锁脸层）。{{/nl}}{{^nl}}5. 当前为纯 Tag 模式：所有画面信息均通过精准英文 Danbooru Tag 承载，无需输出 nlSummary。{{/nl}}`;

export const INJECTOR_MODE_DEFAULT = `[当前导演分镜模式：默认叙事（景别均衡 · 自然材质色彩 · 适量物理配光）]
1. 镜头补全与单一景别铁律：
   - 为每张画面在 interactionTags 选定唯一一个契合动作核心接触点的景别（close-up / upper body / medium shot / full body / wide shot 五选一，严禁同时写两个冲突景别）。核心接触发生在腰腿下半身时选 medium shot 或 full body，严禁选 close-up / upper body 把核心动作裁出框外；选定半身/特写时严禁写 shoes, socks, legs 等框外下半身词。
   - 纯粹物理配光与画师串色彩保真：在 sceneTags 给出 1 个贴合场景的干净物理光源或时段（window light, natural light, indoor lighting, soft sunlight, candlelight, moonlight, backlighting），仅在正文明确建立强烈夜景/逆光戏剧氛围时叠加第 2 个辅助光。严禁添加全局染色或滤镜色调词（禁用 warm colors, cold colors, cool colors, muted colors, golden hour, yellow tint, sepia），让具体衣物景物承载局部固有色，整体色调 100% 交给玩家选定的画师串。
2. 地形天气与叙事取舍：
   - 地面材质与天气痕迹严格凭正文与设定证据落笔（正文只写室外就写 outdoors，不凭空脑补 muddy ground, puddles, snow）。
   - 画幅方向（orientation）：群像、宽阔全景或横向展开的互动选 landscape；单人、竖立姿态、特写或紧凑双人构图选 portrait。`;

export const INJECTOR_MODE_COMIC = `[当前导演分镜模式：漫画分镜（自由不对称 2～4 格流动叙事 + 独立 Q 版分格 + 随机重心防呆板）]
1. 自然漫画分格构造（写入 interactionTags 最前端）：
   - 本模式下每张插图都是一页 2～4 格自由不对称的动态漫画分镜页！直接在 interactionTags 开头写出自然分格组合：\`comic, multiple panels\` + 下方 6 种自由几何版式之一 + 跨格景别组合（如 \`medium shot, close-up\`）+ 贴合情绪的无字图标气泡/漫符。
   - **严禁词红线**：严禁写 \`1.15::comic\` 强制权重包裹；严禁写会把画面死板对半分的 \`split screen\`；严禁写会套粗大白相框的 \`white border\` 与 \`panel layout\`；严禁写会出乱码空框的空白文字气泡（禁用 \`speech bubble\`, \`dialogue bubble\`, \`narration box\`）。
   - **无字视觉气泡与漫符（按需选用）**：\`spoken heart, spoken question mark, spoken exclamation mark, spoken ellipsis, sweatdrop, anger vein, emphasis lines, speed lines, motion lines, sound effects\`。
   - **6 种自由不对称版式（结合本轮动态抽签指令轮换，打破固定左大右小）**：
     1) 无硬框呼吸感融合页：\`comic, multiple views, borderless panels, montage\`
     2) 锐角斜切多格叙事：\`comic, multiple panels, diagonal split, dynamic angle\`
     3) 错落宽幅电影三横格：\`comic, multiple panels, asymmetrical layout\`
     4) 破框跨格立体叠层：\`comic, multiple panels, layered panels, overlapping panels\`
     5) 错落 T/L 型多格日漫页：\`comic, multiple panels, asymmetrical layout, layered panels\`
     6) 主画幅 + 悬浮叙事副格：\`comic, multiple panels, zoom layer, layered panels\`
   - **副格流动叙事与独立 Q 版二选一保底规则**：
     • 副格优先安排**人物视角正反打切换、下一秒动作时间差推进、双人跨格互动或独立 Q 版反差格**，不要把副格全塞成死板静物碎片。
     • 凡遇拌嘴、口是心非、害羞炸毛、吃醋、内心吐槽或可爱反差（除严肃悲剧、生死危机、激烈显式性爱外均可积极触发），选用 Q 版反差演出时**必须在以下两种形式中二选一（独立 Q 版分格永远保底，绝不单独只画微小气泡 Q！）**：
       ① 纯独立 Q 版分格：用一整个独立分格画 Q 版小人演出（interactionTags 写 \`chibi\`，不写 \`thought bubble\`）；
       ② 独立 Q 版分格 + 角落想法气泡 Q 双出：既有 1 个独立 Q 版分格，又在正比大格角落叠 1 个想法气泡 Q 小人（interactionTags 写 \`chibi, chibi inset, thought bubble\`；\`thought bubble\` 仅限装 Q 版或图标，绝不空放）。
     • 独立 Q 版分格的位置完全自由（开篇首格、中段插格、左上/右上斜格或收尾格均可，绝不锁死在最后一格），且**必须在 interactionTags 与变 Q 角色自己的 presentCharacters[].dynamicTags 双端同时写入 \`chibi\`**！
   - **漫画微表情解封**：允许在角色 dynamicTags 自由使用 \`flustered, wavy mouth, widened eyes, sparkle eyes, panicked, sweatdrop, ;d, >_<, puffed cheeks, sideways glance, blush stickers\`。
   {{#nl}}- nlSummary 用自然英文描述整页分格的视觉重心方向（如右大左小、上大下小、斜切错位）以及各格之间的时间流动或正反打视角切换。{{/nl}}
2. 画风零干扰与横竖均衡：
   - 不写任何黑白/彩色模式词或全局滤镜色调词，100% 兼容彩色、黑白网点、厚涂或 Q 版画师串；日常写 1 个干净物理光源。同一角色跨多个分格仍只算 1 人、在 presentCharacters[] 只建 1 项。
   - 画幅方向（orientation）：横向斜切展开、左右并排正反打或宽幅推进选 \`landscape\`（约占 40%～50%）；纵向三横格时间推进、高挑破框立绘或 T/L 错落页选 \`portrait\`。`;

const GAZE_SHARED_ENGINE = `2. 摄影景深、机位轮换与适量物理配光（忠于正文真实姿态，绝不凭空编造假动作）：
   - 景别锁定 \`close-up\`, \`upper body\`, \`cowboy shot\` 或 \`medium shot\`（**严禁 \`wide shot\`**，且严禁把焦点主角的正脸裁出画面变成无头躯干图！），并在 interactionTags 标配电影浅景深 \`depth of field, blurry background, bokeh\`。
   - 高低差立体机位轮换（结合本轮镜头推荐发挥，同楼多图张张错开，严禁连续平视大头照或呆板 \`from side\` 50/50 正侧面）：
     • \`from above\` 高位俯拍（凸显颈线锁骨、仰躺受制或抬眼望向镜头的张力；躺姿俯拍用 \`medium shot\` / \`upper body\`，避免与 \`cowboy shot\` 透视冲突）；
     • \`from below, foreshortening\` 低位仰拍（凸显下颌喉结、微敞领口、居高垂眸睨视或跨坐张力）；
     • \`dutch angle\` 微倾呼吸感近景 / \`from behind, looking back\` 越肩后颈回眸；
     • 可选 CG 微距细节浮窗：80% 主 CG 呈现完整正脸与姿态 + 角落叠 1 个无边框无文字的特写浮窗放大咬唇、湿润眼尾或触碰点（interactionTags 写 \`multiple views, zoom layer\`，**严禁写 \`white border\` 或 \`comic\`**）。
   - 适量物理配光：日常场景在 sceneTags 只写 1 个贴合环境的干净物理光源（\`window light\`, \`indoor lighting\`, \`soft lighting\`, \`natural light\`），仅在正文明确有月夜、烛火或强烈逆光时补 1 个辅助光；禁用全局暖黄/冷色滤镜词。
3. 气质分流微表情、上下半身独立衣着账本与全性向亲密/NSFW 防翻转铁律：
   - **微表情按角色性别与人设气质分流（选 2～3 个，严禁无脑给男角色堆柔弱哭泣词导致画娘！）**：
     • 克制 / 攻气 / 隐忍失控（男性角色与清冷强势人设首选）：\`furrowed brows, clenched teeth, biting lip, half-closed eyes, narrowed eyes, sharp gaze, sweat, flushed, red ears, parted lips, heavy breathing, grimace\`；
     • 委屈 / 动情泪眼 / 柔美失神（正文明确描写落泪示弱或柔美系人设选用）：\`upturned eyes, watery eyes, tearing up, unfocused eyes, full-face blush, pleasure tears, sideways glance\`。
   - **上下半身衣着独立核对**：暧昧半脱时精准写出衣着反差（\`open shirt, unbuttoned, off shoulder, shirt lift, unzipped pants, clothes pulled down, wet clothes\`）与感官细节（\`sweat, shiny skin, collarbone, torso grab, waist grab\`），严禁一刀切写成全裸或严实全穿。
   - **显式 NSFW 全性向防避车与分层视角防翻转铁律**：
     1) 正文含亲密或性爱描写时严禁上移裁成安全大头照！诚实覆盖 BG（\`1boy, 1girl\`）、BL（\`2boys, yaoi\`）、GL（\`2girls, yuri\`）、四爱（\`pegging, strap-on\`）等关系，写出具体互动词与感官热感；同性双人须清晰区分体型、发色与 \`source# / target#\` 施受角色。
     2) **分层机位防上下位翻转**：轻手部触碰/捏下巴/按手腕/俯视口交用**性别专属第一人称 POV**（\`female pov\` 或 \`male pov\` + \`pov hands\` + \`female/male out of frame\`，**严禁写裸 \`pov\` 或 \`pov crotch\`**）；遇到**女上骑乘、BL/GL 互压、四爱 pegging、后入等复杂全身交合**时，**不要硬写易被底模翻成男上的 \`female pov + female out of frame\`**，改用电影级斜俯/斜仰镜头锁死焦点主角正脸于 \`presentCharacters[0]\`，互动方以**不露脸背影/腰臀大腿局部**（\`faceless, from behind\` 或 \`head out of frame\`）占前景边缘放入 \`presentCharacters[1]\`！俯视躺姿男角或男上体位时严禁误写 \`cowgirl position\`。
     3) **解剖器官与穿戴道具 100% 归属隔离**：全局层（interactionTags / sceneTags）严禁放任何生殖器或胸部解剖词！所有可见解剖特征与穿戴道具必须严格写进拥有者自己的 \`presentCharacters[].dynamicTags\` 并用 \`source# / target#\` 绑定。`;

export const INJECTOR_MODE_GAZE_DUO = `[当前导演分镜模式：张力凝视·通用（单双人自由切换 · 立体错位同框 & 性别专属 POV）]
1. 主体与机位多样性（不锁死单一人选，严禁死板并排站桩）：
   - 单人独处高光时拍单人近景特写（\`cast: "char"\` 或 \`"user"\`，无肢体接触时绝不凭空塞 \`pov hands\`）；
   - 双人亲密张力时（\`cast: "both"\`），自由选用**立体错位双人同框**（坐腿上 \`sitting on lap\`、背后环抱 \`hugging from behind\`、越肩对视 \`over shoulder\`、额头相抵、壁咚/床咚高低差，让焦点面孔朝向镜头，**严禁 \`from side\` 50/50 呆板正侧面**）或**性别专属第一人称局部入镜**！
   - 凡采用第一人称局部观察者入镜（手、小臂、肩背或下半身入画），必须在 \`presentCharacters[1]\` 为观察者建立**无脸局部特征隔离块**（写明准确 \`girl/boy\` 性别 + \`faceless female/male, head out of frame\` + 入镜肢体真实的肤色、手型肌肉、纹身/疤痕/美甲/戒指/腕表、衣袖下装款式及所属解剖特征），彻底防止特征串染！

${GAZE_SHARED_ENGINE}`;

export const INJECTOR_MODE_GAZE_C = `[当前导演分镜模式：第一视角·凝视角色（镜头即玩家主控双眼 · 100% 锁死角色正脸 + 主控无脸局部隔离）]
1. 第一人称物理法则与主控局部特征隔离（最高优先级铁律）：
   - **唯一正脸锁死核心角色 C**：核心非玩家角色是 100% 绝对视觉中心与唯一露正脸主体（固定放 \`presentCharacters[0]\`，剔除无关路人/NPC）。因为镜头就是玩家主控自己的眼睛，主控的正脸绝不能出现，且严禁 \`from side\` 双人侧面并排图！
   - **双态分流与 \`presentCharacters[]\` 隔离**：
     • **独处 / 无肢体接触时**：只画核心角色单人（\`cast: "char"\`，\`presentCharacters\` 仅角色 1 项，严禁凭空加 \`pov hands\`）。
     • **主控任何部位入画时（伸手触碰、捏下巴、按手腕、拥抱或亲密/NSFW 接触）**：\`cast\` 填 \`"both"\`；\`presentCharacters[0]\` 放核心角色完整外貌、神态视线与衣着；**\`presentCharacters[1]\` 必须为主控建立【无脸局部特征隔离块】**：
       - 写明主控准确性别（\`girl\` 或 \`boy\`，严格核对玩家人设与锁脸库！）+ \`faceless female\` / \`faceless male, head out of frame\`（头完全在画外时不写眼睛、表情与发色；仅当低头埋颈等发丝边缘入画时才写主控真实发色）；
       - 完整保留主控入镜部位的全部真实特征：肤色（\`pale skin / tan / dark skin\`）、手型体型（\`slender hands / muscular forearm\`）、纹身/疤痕/美甲/戒指/手链/袖口下装视觉指纹，以及亲密场景下属于主控自己的解剖部位或道具 + \`source# / target#\` 标签！

${GAZE_SHARED_ENGINE}`;

export const INJECTOR_MODE_GAZE_U = `[当前导演分镜模式：第一视角·凝视主控（镜头即角色双眼 · 100% 锁死玩家主控正脸 + 角色无脸局部隔离）]
1. 第一人称物理法则与角色局部特征隔离（最高优先级铁律）：
   - **唯一正脸锁死玩家主控 U**：玩家主控是 100% 绝对视觉中心与唯一露正脸主体（固定放 \`presentCharacters[0]\`；若主控尚未在锁脸库建档且人设有外貌线索，先在 \`newCharacters\` 为主控建档！）。因为镜头就是角色自己的眼睛，角色的正脸绝不能出现，且严禁 \`from side\` 双人侧面并排图！
   - **双态分流与 \`presentCharacters[]\` 隔离**：
     • **无肢体接触时（哪怕角色在同一房间说话！）**：只画玩家主控单人（\`cast: "user"\`，\`presentCharacters\` 仅主控 1 项，画面严禁出现角色或多余的手！）。
     • **角色触碰 / 环抱 / 亲吻 / 与主控发生亲密接触时**：\`cast\` 填 \`"both"\`；\`presentCharacters[0]\` 放玩家主控完整外貌、神态视线与衣着；**\`presentCharacters[1]\` 必须为该角色建立【无脸局部特征隔离块】**：
       - 写明角色准确性别（\`boy\` 或 \`girl\`）+ \`faceless male\` / \`faceless female, head out of frame\`（头完全在画外时不写眼睛、表情与发色；仅当俯身埋颈等发丝边缘入画时才写角色真实发色）；
       - 完整保留该角色入镜部位的全部标志性特征：真实肤色、大手/小臂肌肉线条（\`large hands, muscular forearm, veined hands\`）、手背手臂纹身/疤痕/戒指/腕表/手套、衣袖下装款式，以及亲密场景下属于该角色自己的解剖部位 + \`source# / target#\` 标签！

${GAZE_SHARED_ENGINE}`;

export const STYLE_MODE_INJECTORS: Record<BuiltinDirectorModeId, string> = {
  default: INJECTOR_MODE_DEFAULT,
  comic: INJECTOR_MODE_COMIC,
  gaze_duo: INJECTOR_MODE_GAZE_DUO,
  gaze_c: INJECTOR_MODE_GAZE_C,
  gaze_u: INJECTOR_MODE_GAZE_U,
};

export function directorPresetsDefaults(): DirectorPresetsConfig {
  return {
    activeModeId: 'default',
    baseSkeleton: '',
    builtinOverrides: {
      default: '',
      comic: '',
      gaze_duo: '',
      gaze_c: '',
      gaze_u: '',
    },
    customModes: [],
    builtinThinkingOverrides: {
      default: '',
      comic: '',
      gaze_duo: '',
      gaze_c: '',
      gaze_u: '',
    },
    customThinkings: [],
    customModeThinkingBindings: {},
  };
}

export function normalizeDirectorPresets(raw: unknown): DirectorPresetsConfig {
  const def = directorPresetsDefaults();
  if (!raw || typeof raw !== 'object') return def;
  const r = raw as Record<string, unknown>;

  const readBuiltinMap = (obj: unknown): Record<BuiltinDirectorModeId, string> => {
    const src = obj && typeof obj === 'object' ? (obj as Record<string, unknown>) : {};
    const str = (v: unknown) => (typeof v === 'string' ? v : '');
    return {
      default: str(src.default),
      comic: str(src.comic),
      gaze_duo: str(src.gaze_duo) || str(src.momo),
      gaze_c: str(src.gaze_c) || str(src.momo_c),
      gaze_u: str(src.gaze_u) || str(src.momo_u),
    };
  };

  const builtinOverrides = readBuiltinMap(r.builtinOverrides);
  const builtinThinkingOverrides = readBuiltinMap(r.builtinThinkingOverrides);

  const customModes: DirectorCustomMode[] = [];
  const seenModeIds = new Set<string>(BUILTIN_DIRECTOR_MODE_IDS);
  if (Array.isArray(r.customModes)) {
    r.customModes.forEach((item, idx) => {
      if (!item || typeof item !== 'object') return;
      const o = item as Partial<DirectorCustomMode>;
      let id = typeof o.id === 'string' && o.id.trim() ? normalizeLegacyBuiltinModeId(o.id.trim()) : `dm_${Date.now()}_${idx + 1}`;
      if (seenModeIds.has(id)) id = `${id}_${idx + 1}`;
      seenModeIds.add(id);
      const name = typeof o.name === 'string' && o.name.trim() ? o.name.trim() : `自定义模式 ${idx + 1}`;
      const spec = typeof o.spec === 'string' ? o.spec : '';
      customModes.push({ id, name, spec });
    });
  }

  const customThinkings: DirectorCustomThinking[] = [];
  const seenThinkingIds = new Set<string>(BUILTIN_DIRECTOR_MODE_IDS);
  if (Array.isArray(r.customThinkings)) {
    r.customThinkings.forEach((item, idx) => {
      if (!item || typeof item !== 'object') return;
      const o = item as Partial<DirectorCustomThinking>;
      let id = typeof o.id === 'string' && o.id.trim() ? normalizeLegacyBuiltinModeId(o.id.trim()) : `dt_${Date.now()}_${idx + 1}`;
      if (seenThinkingIds.has(id)) id = `${id}_${idx + 1}`;
      seenThinkingIds.add(id);
      const name = typeof o.name === 'string' && o.name.trim() ? o.name.trim() : `自定义思维链 ${idx + 1}`;
      const text = typeof o.text === 'string' ? o.text : '';
      customThinkings.push({ id, name, text });
    });
  }

  const customModeIdSet = new Set(customModes.map((m) => m.id));
  const customModeThinkingBindings: Record<string, string> = {};
  if (r.customModeThinkingBindings && typeof r.customModeThinkingBindings === 'object') {
    for (const [rawModeId, rawThinkId] of Object.entries(r.customModeThinkingBindings as Record<string, unknown>)) {
      const mId = normalizeLegacyBuiltinModeId(rawModeId);
      const tId = typeof rawThinkId === 'string' ? normalizeLegacyBuiltinModeId(rawThinkId.trim()) : '';
      if (customModeIdSet.has(mId) && tId && seenThinkingIds.has(tId) && tId !== 'default') {
        customModeThinkingBindings[mId] = tId;
      }
    }
  }

  const baseSkeleton = typeof r.baseSkeleton === 'string' ? r.baseSkeleton : '';
  const candActive = typeof r.activeModeId === 'string' ? normalizeLegacyBuiltinModeId(r.activeModeId) : '';
  const activeModeId = seenModeIds.has(candActive) ? candActive : 'default';

  return {
    activeModeId,
    baseSkeleton,
    builtinOverrides,
    customModes,
    builtinThinkingOverrides,
    customThinkings,
    customModeThinkingBindings,
  };
}

let customSeq = 0;

export function createCustomDirectorMode(name = '自定义分镜模式', spec = ''): DirectorCustomMode {
  return {
    id: `dm_${Date.now().toString(36)}_${++customSeq}`,
    name: name.trim() || '自定义分镜模式',
    spec,
  };
}

export function createCustomDirectorThinking(name = '自定义思维链', text = ''): DirectorCustomThinking {
  return {
    id: `dt_${Date.now().toString(36)}_${++customSeq}`,
    name: name.trim() || '自定义思维链',
    text,
  };
}

export function isValidDirectorModeId(config: DirectorPresetsConfig, id: string): boolean {
  const norm = normalizeLegacyBuiltinModeId(id);
  if (!norm) return false;
  if (isBuiltinDirectorModeId(norm)) return true;
  return config.customModes.some((m) => m.id === norm);
}

export function isValidDirectorThinkingId(config: DirectorPresetsConfig, id: string): boolean {
  const norm = normalizeLegacyBuiltinModeId(id);
  if (!norm) return false;
  if (isBuiltinDirectorModeId(norm)) return true;
  return config.customThinkings.some((t) => t.id === norm);
}

export function listDirectorModeOptions(config: DirectorPresetsConfig): DirectorModeOption[] {
  const norm = normalizeDirectorPresets(config);
  const builtins: DirectorModeOption[] = BUILTIN_DIRECTOR_MODE_IDS.map((id) => ({
    id,
    label: BUILTIN_DIRECTOR_MODE_LABELS[id],
    shortLabel: BUILTIN_DIRECTOR_MODE_SHORT_LABELS[id],
    hint: BUILTIN_DIRECTOR_MODE_HINTS[id],
    builtin: true,
    isCustomEdited: Boolean(norm.builtinOverrides[id]?.trim()),
  }));
  const customs: DirectorModeOption[] = norm.customModes.map((m) => ({
    id: m.id,
    label: m.name.trim() || '未命名模式',
    shortLabel: (m.name.trim() || '自定义').slice(0, 10),
    hint: '自定义导演分镜模式（可独立编写分镜规范并自由绑定专属思维链）',
    builtin: false,
    isCustomEdited: Boolean(m.spec.trim()),
  }));
  return [...builtins, ...customs];
}

export function directorModeLabel(config: DirectorPresetsConfig, id?: string): string {
  const normId = normalizeLegacyBuiltinModeId(id || config.activeModeId);
  if (isBuiltinDirectorModeId(normId)) return BUILTIN_DIRECTOR_MODE_LABELS[normId];
  const hit = config.customModes.find((m) => m.id === normId);
  return hit ? hit.name.trim() || '未命名模式' : BUILTIN_DIRECTOR_MODE_LABELS.default;
}

export function isFullDirectorSpecText(text: string): boolean {
  const t = text.trim();
  if (!t) return false;
  return (
    t.includes('[NovelAI') ||
    t.includes('Character Prompt rules:') ||
    t.includes('Base 与角色分区的硬边界') ||
    t.includes('Map every image to one Base Prompt')
  );
}

export function assembleDirectorSpec(injector: string, baseSkeleton = STARPORT_NAI_BASE_SKELETON): string {
  const head = (baseSkeleton || STARPORT_NAI_BASE_SKELETON).trim();
  const tail = injector.trim();
  return tail ? `${head}\n\n${tail}` : head;
}

export function builtinDirectorFullSpec(modeId: BuiltinDirectorModeId, baseSkeletonOverride = ''): string {
  const skeleton = baseSkeletonOverride.trim() || STARPORT_NAI_BASE_SKELETON;
  return assembleDirectorSpec(STYLE_MODE_INJECTORS[modeId], skeleton);
}

export function resolveDirectorModeSpec(
  config: DirectorPresetsConfig,
  modeId: string = config.activeModeId,
): string {
  const norm = normalizeDirectorPresets(config);
  const targetId = normalizeLegacyBuiltinModeId(modeId);
  const skeleton = norm.baseSkeleton.trim() || STARPORT_NAI_BASE_SKELETON;
  if (isBuiltinDirectorModeId(targetId)) {
    const override = norm.builtinOverrides[targetId]?.trim() ?? '';
    if (!override) return assembleDirectorSpec(STYLE_MODE_INJECTORS[targetId], skeleton);
    return isFullDirectorSpecText(override) ? override : assembleDirectorSpec(override, skeleton);
  }
  const custom = norm.customModes.find((m) => m.id === targetId);
  if (!custom) return assembleDirectorSpec(STYLE_MODE_INJECTORS.default, skeleton);
  const body = custom.spec.trim();
  if (!body) return assembleDirectorSpec(STYLE_MODE_INJECTORS.default, skeleton);
  return isFullDirectorSpecText(body) ? body : assembleDirectorSpec(body, skeleton);
}

export function directorThinkingSupplement(modeId: string): string {
  const normId = normalizeLegacyBuiltinModeId(modeId);
  if (normId === 'comic') {
    return `\n\n【当前导演模式思维链补充｜漫画分镜（覆盖单帧单一景别限制）】
- 第二步定死槽位时：每张图按 2～4 格自由不对称漫画页规划，结合【本轮动态导演抽签指令】定死本页几何版式、视觉重心方向（打破固定左大右小）与跨格景别组合（允许 medium shot + close-up），副格优先安排正反打反应、下一秒动作推进、双人互动或独立 Q 版分格。
- 落笔前快检：确认 interactionTags 以自然 \`comic, multiple panels\`（或 \`comic, multiple views, borderless panels, montage\`）开头，未误写 \`split screen\` / \`white border\` / \`panel layout\` / 空白 \`speech bubble\`；凡启用 Q 版反差格，确认独立 Q 版分格已保底且已在 interactionTags 与对应角色 dynamicTags 双端写入 \`chibi\`。`;
  }
  if (normId === 'gaze_duo' || normId === 'gaze_c' || normId === 'gaze_u') {
    const title =
      normId === 'gaze_c'
        ? '第一视角·凝视角色（正脸 100% 锁死核心角色 C + 主控无脸局部隔离）'
        : normId === 'gaze_u'
          ? '第一视角·凝视主控（正脸 100% 锁死玩家主控 U + 角色无脸局部隔离）'
          : '张力凝视·通用（单双人自由切换 + 分层视角局部隔离）';
    const focusCheck =
      normId === 'gaze_c'
        ? '- 焦点与隔离快检：确认唯一露正脸者为核心角色（放 presentCharacters[0]），独处时不塞 pov hands；凡主控肢体入画，确认已在 presentCharacters[1] 建立带主控真实性别 + faceless female/male, head out of frame + 入镜部位真实肤色/纹身/美甲/饰品/衣袖/所属解剖部位的无脸隔离块！'
        : normId === 'gaze_u'
          ? '- 焦点与隔离快检：确认唯一露正脸者为玩家主控（放 presentCharacters[0]，无肢体接触时严禁角色入画）；凡角色肢体入画，确认已在 presentCharacters[1] 建立带角色真实性别 + faceless male/female, head out of frame + 入镜部位真实肤色/肌肉手型/纹身/腕表/衣袖/所属解剖部位的无脸隔离块！'
          : '- 机位与隔离快检：双人同框确认避开了呆板 from side 50/50 正侧面；凡采用第一人称局部入镜，确认观察者已在 presentCharacters[1] 建立 head out of frame 无脸局部特征隔离块！';
    return `\n\n【当前导演模式思维链补充｜${title}（最高优先级覆盖）】
${focusCheck}
- 镜头、微表情与亲密防翻转快检：确认未选 wide shot、已带 depth of field, blurry background, bokeh；微表情贴合角色性别与气质（男角/隐忍攻气用 furrowed brows, clenched teeth, biting lip, half-closed eyes, sharp gaze, red ears 等，不堆柔弱哭泣词防画娘）；上下半身衣着反差已分别核对；轻互动用性别专属 female pov / male pov（禁裸 pov 与 pov crotch），复杂全身互动改用电影级斜俯/斜仰 + 前景不露脸背影/局部入画防上下位翻转；所有解剖器官词 100% 锁在各自角色的 dynamicTags 内，绝不漏进全局层！`;
  }
  return '';
}

export function builtinDirectorFullThinking(modeId: BuiltinDirectorModeId, baseThinking: string): string {
  const head = baseThinking.trim();
  const sup = directorThinkingSupplement(modeId);
  return sup ? `${head}${sup}` : head;
}

export function resolveBoundThinkingIdForMode(
  config: DirectorPresetsConfig,
  modeId: string = config.activeModeId,
): string {
  const norm = normalizeDirectorPresets(config);
  const effMode = isValidDirectorModeId(norm, modeId) ? normalizeLegacyBuiltinModeId(modeId) : 'default';
  if (isBuiltinDirectorModeId(effMode)) return effMode;
  const bound = norm.customModeThinkingBindings[effMode]?.trim() ?? '';
  return bound && isValidDirectorThinkingId(norm, bound) ? bound : 'default';
}

export function resolveDirectorThinkingById(
  config: DirectorPresetsConfig,
  thinkingId: string,
  baseThinking: string,
): string {
  const norm = normalizeDirectorPresets(config);
  const targetId = normalizeLegacyBuiltinModeId(thinkingId);
  if (isBuiltinDirectorModeId(targetId)) {
    const override = norm.builtinThinkingOverrides[targetId]?.trim() ?? '';
    return override || builtinDirectorFullThinking(targetId, baseThinking);
  }
  const custom = norm.customThinkings.find((t) => t.id === targetId);
  if (custom && custom.text.trim()) return custom.text;
  return resolveDirectorThinkingById(norm, 'default', baseThinking);
}

export function resolveDirectorThinkingForMode(
  config: DirectorPresetsConfig,
  baseThinking: string,
  modeId: string = config.activeModeId,
): string {
  const thinkingId = resolveBoundThinkingIdForMode(config, modeId);
  return resolveDirectorThinkingById(config, thinkingId, baseThinking);
}

export function listDirectorThinkingOptions(config: DirectorPresetsConfig): DirectorThinkingOption[] {
  const norm = normalizeDirectorPresets(config);
  const boundMap = new Map<string, string[]>();
  for (const cm of norm.customModes) {
    const tid = resolveBoundThinkingIdForMode(norm, cm.id);
    const list = boundMap.get(tid) ?? [];
    list.push(cm.id);
    boundMap.set(tid, list);
  }
  const builtins: DirectorThinkingOption[] = BUILTIN_DIRECTOR_MODE_IDS.map((id) => ({
    id,
    label: BUILTIN_DIRECTOR_MODE_LABELS[id],
    builtin: true,
    isCustomEdited: Boolean(norm.builtinThinkingOverrides[id]?.trim()),
    lockedBuiltinModeId: id,
    boundCustomModeIds: boundMap.get(id) ?? [],
  }));
  const customs: DirectorThinkingOption[] = norm.customThinkings.map((t) => ({
    id: t.id,
    label: t.name.trim() || '未命名思维链',
    builtin: false,
    isCustomEdited: Boolean(t.text.trim()),
    lockedBuiltinModeId: null,
    boundCustomModeIds: boundMap.get(t.id) ?? [],
  }));
  return [...builtins, ...customs];
}

export type LibraryImportMode = 'merge' | 'replace';
export type LibraryDuplicateStrategy = 'skip' | 'overwrite' | 'copy';

export interface DirectorBackupSelectableItem {
  key: string;
  group: 'mode' | 'thinking' | 'skeleton';
  label: string;
  detail: string;
  builtin: boolean;
}

export function listDirectorBackupSelectableItems(config: DirectorPresetsConfig): DirectorBackupSelectableItem[] {
  const norm = normalizeDirectorPresets(config);
  const items: DirectorBackupSelectableItem[] = [];

  for (const m of norm.customModes) {
    items.push({
      key: `cm:${m.id}`,
      group: 'mode',
      label: m.name.trim() || '未命名导演模式',
      detail: `自定义分镜模式（${m.spec.trim().length} 字）`,
      builtin: false,
    });
  }
  for (const id of BUILTIN_DIRECTOR_MODE_IDS) {
    const spec = norm.builtinOverrides[id]?.trim();
    if (spec) {
      items.push({
        key: `bm:${id}`,
        group: 'mode',
        label: `${BUILTIN_DIRECTOR_MODE_LABELS[id]}（微调版）`,
        detail: `内置分镜模式自定义微调（${spec.length} 字）`,
        builtin: true,
      });
    }
  }
  for (const t of norm.customThinkings) {
    items.push({
      key: `ct:${t.id}`,
      group: 'thinking',
      label: t.name.trim() || '未命名思维链',
      detail: `自定义 NAI 思维链（${t.text.trim().length} 字）`,
      builtin: false,
    });
  }
  for (const id of BUILTIN_DIRECTOR_MODE_IDS) {
    const txt = norm.builtinThinkingOverrides[id]?.trim();
    if (txt) {
      items.push({
        key: `bt:${id}`,
        group: 'thinking',
        label: `${BUILTIN_DIRECTOR_MODE_LABELS[id]} · 思维链（微调版）`,
        detail: `内置绑定思维链微调（${txt.length} 字）`,
        builtin: true,
      });
    }
  }
  if (norm.baseSkeleton.trim()) {
    items.push({
      key: 'sk:base',
      group: 'skeleton',
      label: '公共 NAI 规范骨架覆盖',
      detail: `自定义底层公共骨架（${norm.baseSkeleton.trim().length} 字）`,
      builtin: true,
    });
  }
  return items;
}

export function serializeDirectorPresetsBackup(
  config: DirectorPresetsConfig,
  selectedKeys?: ReadonlySet<string>,
): string {
  const norm = normalizeDirectorPresets(config);
  const pick = (k: string) => !selectedKeys || selectedKeys.has(k);

  const builtinOverrides: Record<BuiltinDirectorModeId, string> = {
    default: '',
    comic: '',
    gaze_duo: '',
    gaze_c: '',
    gaze_u: '',
  };
  const builtinThinkingOverrides: Record<BuiltinDirectorModeId, string> = {
    default: '',
    comic: '',
    gaze_duo: '',
    gaze_c: '',
    gaze_u: '',
  };
  for (const id of BUILTIN_DIRECTOR_MODE_IDS) {
    if (pick(`bm:${id}`)) builtinOverrides[id] = norm.builtinOverrides[id];
    if (pick(`bt:${id}`)) builtinThinkingOverrides[id] = norm.builtinThinkingOverrides[id];
  }
  const customModes = norm.customModes.filter((m) => pick(`cm:${m.id}`));
  const customThinkings = norm.customThinkings.filter((t) => pick(`ct:${t.id}`));
  const validModeIds = new Set(customModes.map((m) => m.id));
  const customModeThinkingBindings: Record<string, string> = {};
  for (const [mId, tId] of Object.entries(norm.customModeThinkingBindings)) {
    if (validModeIds.has(mId)) customModeThinkingBindings[mId] = tId;
  }

  return JSON.stringify(
    {
      type: 'starport-director-modes',
      version: 2,
      exportedAt: new Date().toISOString(),
      directorPresets: {
        baseSkeleton: pick('sk:base') ? norm.baseSkeleton : '',
        builtinOverrides,
        customModes,
        builtinThinkingOverrides,
        customThinkings,
        customModeThinkingBindings,
      },
    },
    null,
    2,
  );
}

export function applyDirectorPresetsSelectiveImport(
  current: DirectorPresetsConfig,
  incoming: DirectorPresetsConfig,
  opts?: {
    selectedKeys?: ReadonlySet<string>;
    mode?: LibraryImportMode;
    dupStrategy?: LibraryDuplicateStrategy;
  },
): { next: DirectorPresetsConfig; added: number; overwritten: number; skipped: number } {
  const cur = normalizeDirectorPresets(current);
  const inc = normalizeDirectorPresets(incoming);
  const mode = opts?.mode ?? 'merge';
  const dupStrategy = opts?.dupStrategy ?? 'overwrite';
  const selected = opts?.selectedKeys;
  const pick = (k: string) => !selected || selected.has(k);

  const base: DirectorPresetsConfig =
    mode === 'replace'
      ? {
          activeModeId: cur.activeModeId,
          baseSkeleton: '',
          builtinOverrides: { default: '', comic: '', gaze_duo: '', gaze_c: '', gaze_u: '' },
          customModes: [],
          builtinThinkingOverrides: { default: '', comic: '', gaze_duo: '', gaze_c: '', gaze_u: '' },
          customThinkings: [],
          customModeThinkingBindings: {},
        }
      : {
          activeModeId: cur.activeModeId,
          baseSkeleton: cur.baseSkeleton,
          builtinOverrides: { ...cur.builtinOverrides },
          customModes: cur.customModes.map((m) => ({ ...m })),
          builtinThinkingOverrides: { ...cur.builtinThinkingOverrides },
          customThinkings: cur.customThinkings.map((t) => ({ ...t })),
          customModeThinkingBindings: { ...cur.customModeThinkingBindings },
        };

  let added = 0;
  let overwritten = 0;
  let skipped = 0;

  if (inc.baseSkeleton.trim() && pick('sk:base')) {
    if (mode === 'merge' && base.baseSkeleton.trim()) {
      if (dupStrategy === 'skip') {
        skipped++;
      } else {
        base.baseSkeleton = inc.baseSkeleton;
        overwritten++;
      }
    } else {
      base.baseSkeleton = inc.baseSkeleton;
      added++;
    }
  }

  const thinkingIdMap = new Map<string, string>();
  const usedThinkIds = new Set<string>([...BUILTIN_DIRECTOR_MODE_IDS, ...base.customThinkings.map((t) => t.id)]);
  const usedThinkNames = new Set<string>(base.customThinkings.map((t) => t.name.trim()));
  const uniqueCopyLabel = (rawName: string, used: Set<string>): string => {
    const baseLabel = `${rawName} 副本`;
    if (!used.has(baseLabel)) return baseLabel;
    let n = 2;
    while (used.has(`${baseLabel} ${n}`)) n++;
    return `${baseLabel} ${n}`;
  };

  for (const t of inc.customThinkings) {
    if (!pick(`ct:${t.id}`)) continue;
    const cleanName = t.name.trim() || '未命名思维链';
    const existing = mode === 'merge' ? base.customThinkings.find((x) => x.name.trim() === cleanName) : undefined;
    if (existing) {
      if (dupStrategy === 'skip') {
        thinkingIdMap.set(t.id, existing.id);
        skipped++;
        continue;
      }
      if (dupStrategy === 'overwrite') {
        existing.text = t.text;
        thinkingIdMap.set(t.id, existing.id);
        overwritten++;
        continue;
      }
      let nid = `dt_${Date.now().toString(36)}_${++customSeq}`;
      while (usedThinkIds.has(nid)) nid = `dt_${Date.now().toString(36)}_${++customSeq}`;
      const copyName = uniqueCopyLabel(cleanName, usedThinkNames);
      usedThinkIds.add(nid);
      usedThinkNames.add(copyName);
      base.customThinkings.push({ id: nid, name: copyName, text: t.text });
      thinkingIdMap.set(t.id, nid);
      added++;
      continue;
    }
    let nid = t.id && !usedThinkIds.has(t.id) ? t.id : `dt_${Date.now().toString(36)}_${++customSeq}`;
    while (usedThinkIds.has(nid)) nid = `dt_${Date.now().toString(36)}_${++customSeq}`;
    usedThinkIds.add(nid);
    usedThinkNames.add(cleanName);
    base.customThinkings.push({ id: nid, name: cleanName, text: t.text });
    thinkingIdMap.set(t.id, nid);
    added++;
  }

  for (const id of BUILTIN_DIRECTOR_MODE_IDS) {
    const txt = inc.builtinThinkingOverrides[id]?.trim();
    if (!txt || !pick(`bt:${id}`)) continue;
    const hasLocal = Boolean(base.builtinThinkingOverrides[id]?.trim());
    if (mode === 'merge' && hasLocal) {
      if (dupStrategy === 'skip' || dupStrategy === 'copy') {
        skipped++;
      } else {
        base.builtinThinkingOverrides[id] = txt;
        overwritten++;
      }
    } else {
      base.builtinThinkingOverrides[id] = txt;
      added++;
    }
  }

  const usedModeIds = new Set<string>([...BUILTIN_DIRECTOR_MODE_IDS, ...base.customModes.map((m) => m.id)]);
  const usedModeNames = new Set<string>(base.customModes.map((m) => m.name.trim()));
  const validThinkingSet = new Set<string>([...BUILTIN_DIRECTOR_MODE_IDS, ...base.customThinkings.map((t) => t.id)]);

  for (const m of inc.customModes) {
    if (!pick(`cm:${m.id}`)) continue;
    const cleanName = m.name.trim() || '未命名导演模式';
    const rawBound = inc.customModeThinkingBindings[m.id];
    const mappedBound = rawBound ? (thinkingIdMap.get(rawBound) ?? rawBound) : '';
    const safeBound = mappedBound && validThinkingSet.has(mappedBound) ? mappedBound : '';

    const existing = mode === 'merge' ? base.customModes.find((x) => x.name.trim() === cleanName) : undefined;
    if (existing) {
      if (dupStrategy === 'skip') {
        skipped++;
        continue;
      }
      if (dupStrategy === 'overwrite') {
        existing.spec = m.spec;
        if (safeBound) base.customModeThinkingBindings[existing.id] = safeBound;
        overwritten++;
        continue;
      }
      let nid = `dm_${Date.now().toString(36)}_${++customSeq}`;
      while (usedModeIds.has(nid)) nid = `dm_${Date.now().toString(36)}_${++customSeq}`;
      const copyName = uniqueCopyLabel(cleanName, usedModeNames);
      usedModeIds.add(nid);
      usedModeNames.add(copyName);
      base.customModes.push({ id: nid, name: copyName, spec: m.spec });
      if (safeBound) base.customModeThinkingBindings[nid] = safeBound;
      added++;
      continue;
    }
    let nid = m.id && !usedModeIds.has(m.id) ? m.id : `dm_${Date.now().toString(36)}_${++customSeq}`;
    while (usedModeIds.has(nid)) nid = `dm_${Date.now().toString(36)}_${++customSeq}`;
    usedModeIds.add(nid);
    usedModeNames.add(cleanName);
    base.customModes.push({ id: nid, name: cleanName, spec: m.spec });
    if (safeBound) base.customModeThinkingBindings[nid] = safeBound;
    added++;
  }

  for (const id of BUILTIN_DIRECTOR_MODE_IDS) {
    const spec = inc.builtinOverrides[id]?.trim();
    if (!spec || !pick(`bm:${id}`)) continue;
    const hasLocal = Boolean(base.builtinOverrides[id]?.trim());
    if (mode === 'merge' && hasLocal) {
      if (dupStrategy === 'skip' || dupStrategy === 'copy') {
        skipped++;
      } else {
        base.builtinOverrides[id] = spec;
        overwritten++;
      }
    } else {
      base.builtinOverrides[id] = spec;
      added++;
    }
  }

  const normalized = normalizeDirectorPresets(base);
  if (!isValidDirectorModeId(normalized, normalized.activeModeId)) {
    normalized.activeModeId = 'default';
  }
  return { next: normalized, added, overwritten, skipped };
}

export function parseDirectorPresetsBackup(jsonText: string): DirectorPresetsConfig {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('导演模式备份文件不是合法的 JSON');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('导演模式备份文件结构无效');
  }
  const obj = parsed as Record<string, unknown>;
  const rawCfg =
    obj.directorPresets && typeof obj.directorPresets === 'object'
      ? (obj.directorPresets as Record<string, unknown>)
      : obj;
  if (
    !('builtinOverrides' in rawCfg) &&
    !('customModes' in rawCfg) &&
    !('customThinkings' in rawCfg) &&
    !('builtinThinkingOverrides' in rawCfg) &&
    !('activeModeId' in rawCfg)
  ) {
    throw new Error('文件中未识别到导演模式或思维链配置（支持星港与柏宝绘导演模式 JSON）');
  }
  return normalizeDirectorPresets(rawCfg);
}

export function mergeDirectorPresetsImport(
  current: DirectorPresetsConfig,
  incoming: DirectorPresetsConfig,
  mode: 'merge' | 'replace' = 'merge',
): { next: DirectorPresetsConfig; added: number; updated: number } {
  const cur = normalizeDirectorPresets(current);
  const inc = normalizeDirectorPresets(incoming);
  if (mode === 'replace') {
    const next = normalizeDirectorPresets({
      ...inc,
      activeModeId: isValidDirectorModeId(inc, cur.activeModeId) ? cur.activeModeId : 'default',
    });
    const total =
      inc.customModes.length +
      inc.customThinkings.length +
      BUILTIN_DIRECTOR_MODE_IDS.filter((id) => Boolean(inc.builtinOverrides[id]?.trim())).length +
      BUILTIN_DIRECTOR_MODE_IDS.filter((id) => Boolean(inc.builtinThinkingOverrides[id]?.trim())).length;
    return { next, added: total, updated: 0 };
  }

  let added = 0;
  let updated = 0;
  const next: DirectorPresetsConfig = {
    activeModeId: cur.activeModeId,
    baseSkeleton: inc.baseSkeleton.trim() || cur.baseSkeleton,
    builtinOverrides: { ...cur.builtinOverrides },
    customModes: cur.customModes.map((m) => ({ ...m })),
    builtinThinkingOverrides: { ...cur.builtinThinkingOverrides },
    customThinkings: cur.customThinkings.map((t) => ({ ...t })),
    customModeThinkingBindings: { ...cur.customModeThinkingBindings },
  };

  const thinkingIdMap = new Map<string, string>();
  const usedThinkIds = new Set<string>([...BUILTIN_DIRECTOR_MODE_IDS, ...next.customThinkings.map((t) => t.id)]);
  for (const t of inc.customThinkings) {
    const hit = next.customThinkings.find((x) => x.name.trim() === t.name.trim());
    if (hit) {
      hit.text = t.text;
      thinkingIdMap.set(t.id, hit.id);
      updated++;
    } else {
      let nid = t.id;
      while (usedThinkIds.has(nid)) nid = `dt_${Date.now().toString(36)}_${++customSeq}`;
      usedThinkIds.add(nid);
      next.customThinkings.push({ id: nid, name: t.name.trim(), text: t.text });
      thinkingIdMap.set(t.id, nid);
      added++;
    }
  }

  const usedModeIds = new Set<string>([...BUILTIN_DIRECTOR_MODE_IDS, ...next.customModes.map((m) => m.id)]);
  for (const m of inc.customModes) {
    const rawBound = inc.customModeThinkingBindings[m.id];
    const mappedBound = rawBound ? (thinkingIdMap.get(rawBound) ?? rawBound) : '';
    const hit = next.customModes.find((x) => x.name.trim() === m.name.trim());
    if (hit) {
      hit.spec = m.spec;
      if (mappedBound) next.customModeThinkingBindings[hit.id] = mappedBound;
      updated++;
    } else {
      let nid = m.id;
      while (usedModeIds.has(nid)) nid = `dm_${Date.now().toString(36)}_${++customSeq}`;
      usedModeIds.add(nid);
      next.customModes.push({ id: nid, name: m.name.trim(), spec: m.spec });
      if (mappedBound) next.customModeThinkingBindings[nid] = mappedBound;
      added++;
    }
  }

  for (const id of BUILTIN_DIRECTOR_MODE_IDS) {
    if (inc.builtinOverrides[id]?.trim()) {
      if (next.builtinOverrides[id]?.trim()) updated++;
      else added++;
      next.builtinOverrides[id] = inc.builtinOverrides[id];
    }
    if (inc.builtinThinkingOverrides[id]?.trim()) {
      if (next.builtinThinkingOverrides[id]?.trim()) updated++;
      else added++;
      next.builtinThinkingOverrides[id] = inc.builtinThinkingOverrides[id];
    }
  }

  return { next: normalizeDirectorPresets(next), added, updated };
}

/* ============================================================================
 * 2. 前端切镜 / 版式 / 视觉重心真随机洗牌 + 跨楼层记忆避重
 * ========================================================================== */

export interface ComicTechniqueDef {
  id: string;
  name: string;
  desc: string;
}

export interface ComicGeometryDef {
  id: string;
  name: string;
  markerRegex: RegExp;
  layoutTags: string;
  nlPattern: string;
}

export const COMIC_TECHNIQUES: readonly ComicTechniqueDef[] = [
  {
    id: 'before_after',
    name: '时间差连拍推进',
    desc: '用 2～3 个不对称剧情格表现连续动作时间流（如靠近抬手 → 触碰或开口 → 对方下一秒神情变化），每格保持鲜活人物动态。',
  },
  {
    id: 'duo_gaze',
    name: '双人正反打视角转换',
    desc: '跨分格切换双人机位（如一格双人同框互动、另一格切到 A 或 B 的正面反打神情，或斜切错位视线交锋）。',
  },
  {
    id: 'distance_cut',
    name: '远近景推镜剪辑',
    desc: '一格中景交代空间站位与人物关系，另一格骤然推近至眼神微颤或手指接触特写，拉出电影剪辑节奏。',
  },
  {
    id: 'popout',
    name: '破框跨格立体演出',
    desc: '前景主体直接跨过分格线叠压在相邻格之上（`overlapping panels, layered panels`），背后分格承接前一秒动作或对方反应。',
  },
  {
    id: 'chibi_contrast',
    name: '独立 Q 版反差演出',
    desc: '表现口是心非、害羞炸毛、吃醋或内心吐槽时使用，二选一且独立 Q 版分格永远保底：① 纯独立 Q 版分格（interactionTags 写 `chibi`，不写 `thought bubble`）；② 独立 Q 版分格 + 大格角落想法气泡 Q 双出（`chibi, chibi inset, thought bubble`）。独立 Q 版格可自由放在首格、中格、斜格或尾格（不锁死最后一格），并在 interactionTags 与变 Q 角色 dynamicTags 双端写 `chibi`！',
  },
  {
    id: 'unseen_subtlety',
    name: '表面从容×暗处微动作',
    desc: '一格拍表面镇定的对话神情，另一格切到对方看不见的隐秘小动作（泛红耳尖、背后攥紧衣角），按需配无字漫符（`sweatdrop, spoken ellipsis`）。',
  },
  {
    id: 'montage',
    name: '情绪留白蒙太奇',
    desc: '主人物情绪姿态格 + 眼神反打格，最多配 1 个有剧情隐喻的关键道具细节格，保持人物叙事为主体。',
  },
];

export const COMIC_GEOMETRIES: readonly ComicGeometryDef[] = [
  {
    id: 'borderless_montage',
    name: '无硬框呼吸感融合页',
    markerRegex: /borderless\s+panels|borderless\s+montage|free-flow/i,
    layoutTags: 'comic, multiple views, borderless panels, montage',
    nlPattern: 'A borderless free-flow manga montage blending a main figure seamlessly with 1–2 drifting reaction vignettes across soft negative space...',
  },
  {
    id: 'diagonal_slash',
    name: '锐角斜切多格叙事',
    markerRegex: /diagonal\s+split|angled\s+(?:panel|divider|cut)/i,
    layoutTags: 'comic, multiple panels, diagonal split, dynamic angle',
    nlPattern: 'A dynamic manga spread sliced by bold slanted diagonal dividers into 2–3 uneven story panels...',
  },
  {
    id: 'cinematic_bands',
    name: '错落宽幅电影三横格',
    markerRegex: /3-tier|cinematic\s+bands|three\s+uneven\s+horizontal/i,
    layoutTags: 'comic, multiple panels, asymmetrical layout',
    nlPattern: 'A vertical 3-panel manga page arranged in three horizontal tiers of contrasting heights advancing a fluid time sequence...',
  },
  {
    id: 'layered_popout',
    name: '破框跨格立体叠层',
    markerRegex: /overlapping\s+panels|pop-out/i,
    layoutTags: 'comic, multiple panels, layered panels, overlapping panels',
    nlPattern: 'A layered manga page where the foreground subject steps across the panel divider backed by 2 uneven narrative panels...',
  },
  {
    id: 'asymmetric_tl',
    name: '错落 T/L 型多格日漫页',
    markerRegex: /asymmetrical\s+layout,\s*layered\s+panels|t-shaped|l-shaped/i,
    layoutTags: 'comic, multiple panels, asymmetrical layout, layered panels',
    nlPattern: 'An asymmetric 3-panel manga page pairing one anchor panel with two uneven companion reaction panels...',
  },
  {
    id: 'floating_narrative',
    name: '主画幅 + 悬浮叙事副格',
    markerRegex: /zoom\s+layer,\s*layered\s+panels|floating\s+(?:panel|inset)/i,
    layoutTags: 'comic, multiple panels, zoom layer, layered panels',
    nlPattern: 'A full-bleed manga scene anchored by an expressive main shot with an overlapping floating reaction panel...',
  },
];

export const COMIC_WEIGHT_DIRECTIONS: readonly string[] = [
  '右大左小（主画面放右侧，左侧安排斜切/叠落推进格或反打反应格）',
  '上大下小（上方铺开主剧情格，下方安排错落推进格或独立 Q 版/反打格）',
  '下大上小（上方先用窄格/斜格铺垫前奏，下方大画幅落定高潮互动或神情反差）',
  '对角呼应（左上与右下错位斜切，打破水平垂直对齐）',
  '三段纵深流动（自上而下或错落三格推进时间差与视角转换，不偏重单边）',
  '左大右小（主画面放左侧，右侧安排推进或反打格）',
];

export interface GazeAngleFlavor {
  id: string;
  label: string;
  markerRegex: RegExp;
  guide: string;
}

export const GAZE_CAMERA_FLAVORS: readonly GazeAngleFlavor[] = [
  {
    id: 'pov_high_angle',
    label: '高位俯视压迫 / 抬眼对视',
    markerRegex: /\bfrom\s+above\b/i,
    guide:
      '从上方俯视焦点主体（`from above, depth of field, bokeh`，躺姿用 `medium shot` / `upper body`）；轻触碰用 `female pov` 或 `male pov, pov hands`；全身复杂互动改用斜俯机位 + 前景不露脸背影/腰臀腿入画，防底模翻成错误上下位。',
  },
  {
    id: 'pov_low_angle',
    label: '低位仰视张力 / 居高垂眸',
    markerRegex: /\bfrom\s+below\b/i,
    guide:
      '低机位向上仰拍焦点主体（`from below, foreshortening, depth of field, bokeh`），凸显下颌颈线、微敞领口或居高垂眸睨视镜头的神态（`looking down, looking at viewer`）。',
  },
  {
    id: 'dutch_close_tension',
    label: '微倾呼吸感近景',
    markerRegex: /\bdutch\s+angle\b/i,
    guide:
      '采用失衡微倾近景（`dutch angle, close-up` 或 `medium shot, depth of field, blurry background, bokeh`），将神情张力与锁骨/衣领/触碰点框入斜向构图，避开死板 `from side`。',
  },
  {
    id: 'over_shoulder_back',
    label: '背后 / 越肩颈线回眸',
    markerRegex: /\bfrom\s+behind\b|\blooking\s+back\b/i,
    guide:
      '贴合动作时采用背后或斜后方机位（`from behind, looking back, looking at viewer, depth of field, bokeh`），捕捉泛红耳根、后颈肩背线条与越肩回望眼神。',
  },
  {
    id: 'cg_zoom_inset',
    label: '80% 主 CG + 单微距细节浮窗',
    markerRegex: /\bzoom\s+layer\b|\binset\b/i,
    guide:
      '精修 CG 演出：80% 主画面完整呈现正脸神情与身姿，角落叠 1 个无台词无白框特写浮窗放大咬唇、眼尾或触碰点（interactionTags 写 `multiple views, zoom layer`，不写 `white border` 与 `comic`）。',
  },
];

function shuffleWithRng<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function detectRecentComicGeometryIds(recentPromptCorpus: readonly string[]): string[] {
  const found = new Set<string>();
  for (const text of recentPromptCorpus) {
    if (!text) continue;
    for (const geo of COMIC_GEOMETRIES) {
      if (geo.markerRegex.test(text)) found.add(geo.id);
    }
  }
  return [...found];
}

export function detectRecentGazeFlavorIds(recentPromptCorpus: readonly string[]): string[] {
  const found = new Set<string>();
  for (const text of recentPromptCorpus) {
    if (!text) continue;
    for (const f of GAZE_CAMERA_FLAVORS) {
      if (f.markerRegex.test(text)) found.add(f.id);
    }
  }
  return [...found];
}

export function buildComicRandomDirectorNote(
  recentPromptCorpus: readonly string[] = [],
  rng: () => number = Math.random,
): string {
  const recentGeoIds = new Set(detectRecentComicGeometryIds(recentPromptCorpus));
  const freshGeos = COMIC_GEOMETRIES.filter((g) => !recentGeoIds.has(g.id));
  const geoPool = freshGeos.length >= 2 ? freshGeos : COMIC_GEOMETRIES;

  const shuffledGeos = shuffleWithRng(geoPool, rng);
  const shuffledTechs = shuffleWithRng(COMIC_TECHNIQUES, rng);
  const shuffledDirs = shuffleWithRng(COMIC_WEIGHT_DIRECTIONS, rng);

  const pickGeoA = shuffledGeos[0];
  const pickGeoB = shuffledGeos[1] ?? shuffledGeos[0];
  const pickTechA = shuffledTechs[0];
  const pickTechB = shuffledTechs[1] ?? shuffledTechs[0];
  const pickDir = shuffledDirs[0];

  const avoidLine =
    recentGeoIds.size > 0
      ? `- 跨楼层版式避重：上一楼刚用过【${COMIC_GEOMETRIES.filter((g) => recentGeoIds.has(g.id))
          .map((g) => g.name)
          .join('、')}】，本轮请改用下方新抽出的几何版式。`
      : '- 流动叙事原则：副格优先表现人物视角正反打、下一秒动作推进、双人跨格互动或独立 Q 版格，避免副格全塞纯静物碎片。';

  return [
    '<本轮导演动态分镜抽签（漫画分镜专用，仅本轮生效）>',
    avoidLine,
    `- 本轮随机视觉重心方向：**${pickDir}**（按此方位安排主副格大小与走向，打破千篇一律的左大右小惯性）。`,
    '- 本轮随机推荐叙事切镜（二选一贴合正文情绪；单楼出多张时各张分别采用不同切镜；若正文含拌嘴、害羞或内心吐槽亦可主动采用独立 Q 版反差演出）：',
    `  ① ${pickTechA.name}：${pickTechA.desc}`,
    `  ② ${pickTechB.name}：${pickTechB.desc}`,
    '- 本轮随机推荐自由版式（择一将其分格 Tag 写入 interactionTags 开头）：',
    `  ① ${pickGeoA.name} —— 推荐 Tag：\`${pickGeoA.layoutTags}\` ｜ 构图句式参考：\`${pickGeoA.nlPattern}\``,
    `  ② ${pickGeoB.name} —— 推荐 Tag：\`${pickGeoB.layoutTags}\` ｜ 构图句式参考：\`${pickGeoB.nlPattern}\``,
    '- 红线提醒：禁用 `1.15::` 强加权、`split screen`、`white border`、`panel layout` 及空白 `speech bubble`；出现 Q 版时独立 Q 版分格必保底且在 interactionTags 与变 Q 角色 dynamicTags 双端写 `chibi`。',
    '</本轮导演动态分镜抽签>',
  ].join('\n');
}

export function buildGazeDirectorNote(opts: {
  variant: GazeModeVariant;
  charName: string;
  userName: string;
  recentPromptCorpus?: readonly string[];
  rng?: () => number;
}): string {
  const rng = opts.rng ?? Math.random;
  const recentIds = new Set(detectRecentGazeFlavorIds(opts.recentPromptCorpus ?? []));
  const fresh = GAZE_CAMERA_FLAVORS.filter((f) => !recentIds.has(f.id));
  const candidates = shuffleWithRng(fresh.length >= 2 ? fresh : GAZE_CAMERA_FLAVORS, rng);
  const first = candidates[0];
  const second = candidates[1] ?? candidates[0];

  const charLabel = opts.charName.trim() || '角色';
  const userLabel = opts.userName.trim() || '玩家主控';

  const focusRule =
    opts.variant === 'gaze_c'
      ? `- 【第一视角·凝视角色】唯一正脸中心 100% 锁死「${charLabel}」（放 presentCharacters[0]）！独处无接触只画「${charLabel}」单人（cast="char"，禁加画外手）；凡「${userLabel}」肢体入镜，cast="both"，并在 presentCharacters[1] 为「${userLabel}」建立无脸局部特征隔离块（准确 girl/boy 性别 + faceless female/male, head out of frame + 入镜部位真实肤色/手型/纹身/美甲/饰品/衣袖/所属解剖部位）。`
      : opts.variant === 'gaze_u'
        ? `- 【第一视角·凝视主控】唯一正脸中心 100% 锁死玩家主控「${userLabel}」（放 presentCharacters[0]）！无肢体接触时哪怕「${charLabel}」在场说话也只画「${userLabel}」单人（cast="user"）；凡「${charLabel}」触碰主控，cast="both"，并在 presentCharacters[1] 为「${charLabel}」建立无脸局部特征隔离块（准确 boy/girl 性别 + faceless male/female, head out of frame + 入镜部位真实肤色/肌肉手型/纹身/腕表/衣袖/所属解剖部位）。`
        : `- 【张力凝视·通用】单人高光拍单人氛围近景（无接触不塞画外手）；双人亲密优先立体错位同框（坐腿上、背后环抱、高低差斜俯/斜仰，严禁 from side 正侧面站桩）或性别专属 POV（观察者在 presentCharacters[1] 建无脸局部特征隔离块）。`;

  const avoidLine =
    recentIds.size > 0
      ? `- 跨楼层机位换新（上一楼刚用过【${GAZE_CAMERA_FLAVORS.filter((f) => recentIds.has(f.id))
          .map((f) => f.label)
          .join('、')}】，本轮优先从下方两款新机位中择一发挥；同楼多图张张不同角度）：`
      : '- 本轮推荐立体机位（结合正文真实姿态从下方两款视角中择一发挥；同楼多图张张错开角度）：';

  return [
    '<本轮导演动态镜头抽签（凝视模式专用，仅本轮生效）>',
    focusRule,
    avoidLine,
    `  ① ${first.label}：${first.guide}`,
    `  ② ${second.label}：${second.guide}`,
    '- 微表情与防翻转核对：男角/隐忍攻气人设优先 `furrowed brows, clenched teeth, biting lip, half-closed eyes, sharp gaze, red ears` 防画娘；简单手部触碰用 `female pov` / `male pov`（禁裸 `pov` 与 `pov crotch`），复杂全身交合改用斜俯/斜仰镜头 + 前景不露脸背影/局部入画防体位翻转；所有解剖器官词严格锁进拥有者自己的 `presentCharacters[].dynamicTags`。',
    '</本轮导演动态镜头抽签>',
  ].join('\n');
}

/* ============================================================================
 * 3. 冲突负面提示词自动剥离与漫画正向温和兜底
 * ========================================================================== */

const COMIC_CONFLICT_NEGATIVE_PATTERNS: readonly RegExp[] = [
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*multiple\s+views\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*multiple\s+panels\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*split\s+screen\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*comic(?:\s+panels?|\s+strip)?\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*manga\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*[234]koma\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*grid\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*collage\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*(?:character|reference|ref)\s+sheet\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*screentones?\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*halftones?\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*dithering\s*(?:::)?$/i,
];

const MULTI_VIEW_ONLY_NEGATIVE_PATTERNS: readonly RegExp[] = [
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*multiple\s+views\s*(?:::)?$/i,
];

const CHIBI_CONFLICT_NEGATIVE_PATTERNS: readonly RegExp[] = [
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*chibi(?:\s+inset)?\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*super\s+deformed\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*sd\s*(?:::)?$/i,
];

function unwrapTagDecorators(part: string): string {
  return part.replace(/^[\[{(\s]+|[\]})\s]+$/g, '').trim();
}

/** 检测正向提示词是否显式请求了漫画多格排版 */
export function hasExplicitComicPositiveTags(positivePrompt: string): boolean {
  const t = String(positivePrompt ?? '').toLowerCase();
  if (/\b(?:comic|manga|[234]koma)\b/.test(t)) return true;
  return (
    /\bmultiple\s+panels\b/.test(t) ||
    /\bborderless\s+panels\b/.test(t) ||
    /\boverlapping\s+panels\b/.test(t) ||
    /\blayered\s+panels\b/.test(t) ||
    /\bdiagonal\s+split\b/.test(t)
  );
}

/** 检测正向提示词是否使用了 CG 微距浮窗（multiple views + zoom layer，但并非漫画页） */
export function hasExplicitZoomInsetPositiveTags(positivePrompt: string): boolean {
  const t = String(positivePrompt ?? '').toLowerCase();
  return /\bmultiple\s+views\b/.test(t) && /\bzoom\s+layer\b/.test(t);
}

/** 检测正向提示词（含画师串或角色分区）是否显式请求了 Q 版 chibi */
export function hasExplicitChibiPositiveTags(positivePrompt: string): boolean {
  const t = String(positivePrompt ?? '').toLowerCase();
  return /\bchibi\b/.test(t) || /\bsuper\s+deformed\b/.test(t);
}

/**
 * 漫画分镜模式下对正向构图词做温和漏写兜底：
 * - 若导演已写出 `comic`（搭配任意斜切/叠层/无框融合等自由版式），100% 原样放行，绝不强套 `1.15::` 或 `split screen`；
 * - 仅当导演漏写 `comic` 时，在前端补上干净的 `comic, multiple views`。
 */
export function ensureComicPanelPositiveAnchor(interactionTags: string): string {
  const trimmed = String(interactionTags ?? '').trim();
  if (!trimmed) return 'comic, multiple views';
  if (/\bcomic\b/i.test(trimmed)) return trimmed;
  return `comic, multiple views, ${trimmed}`;
}

/**
 * 根据本图实际导演模式与正向提示词，精准剥离负面提示词中的冲突压制词：
 * 1. 漫画分镜模式（或正向已带漫画多格锚点）：自动剥离 `multiple views, multiple panels, split screen, comic, manga, 2/3/4koma, grid, collage, character/ref sheet, screentone, halftone, dithering`；
 * 2. 凝视模式 CG 微距浮窗（`multiple views, zoom layer`）：仅精准剥离 `multiple views`，保留其余负面词；
 * 3. 正向（含画师串或角色动态词）出现 `chibi` / `super deformed`：自动按需剥离负面 `chibi, chibi inset, super deformed, sd`；
 * 4. 其余所有画质与解剖防崩负面词 100% 原样保留。
 */
export function stripConflictingNegativeTags(
  negativePrompt: string,
  opts: {
    directorModeId?: string;
    positiveCorpus?: string;
  } = {},
): string {
  if (!negativePrompt || !negativePrompt.trim()) return negativePrompt;
  const modeId = normalizeLegacyBuiltinModeId(opts.directorModeId ?? '');
  const pos = String(opts.positiveCorpus ?? '');
  const wantComicStrip = modeId === 'comic' || hasExplicitComicPositiveTags(pos);
  const wantZoomInsetStrip = !wantComicStrip && hasExplicitZoomInsetPositiveTags(pos);
  const wantChibiStrip = hasExplicitChibiPositiveTags(pos);

  if (!wantComicStrip && !wantZoomInsetStrip && !wantChibiStrip) {
    return negativePrompt;
  }

  const activePatterns: RegExp[] = [];
  if (wantComicStrip) activePatterns.push(...COMIC_CONFLICT_NEGATIVE_PATTERNS);
  else if (wantZoomInsetStrip) activePatterns.push(...MULTI_VIEW_ONLY_NEGATIVE_PATTERNS);
  if (wantChibiStrip) activePatterns.push(...CHIBI_CONFLICT_NEGATIVE_PATTERNS);

  return negativePrompt
    .split(',')
    .map((part) => part.trim())
    .filter((part) => {
      if (!part) return false;
      const clean = unwrapTagDecorators(part);
      return !activePatterns.some((re) => re.test(clean));
    })
    .join(', ');
}
