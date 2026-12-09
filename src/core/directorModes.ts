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
将每张画面严格拆分为「全局 Base 层（interactionTags + sceneTags{{#nl}} + nlSummary{{/nl}}）」与「独立角色分区层（presentCharacters[]）」：

1. Base 与角色分区的硬边界（防串色、防摊衣服与防特征克隆铁律）：
   - 全局层（interactionTags + sceneTags）只放：取景框内实际可见总人数、唯一景别、相机视角与构图、多人共同参与的核心接触动作、具体场景道具与物理光源氛围。严禁把任何一个角色的外貌、服装、个人姿态或任何身体解剖器官混入全局层（混入全局层等于把该衣服或特征强摊给同框所有人）。
   - 每个在当前取景框内实际可见的个体角色在 presentCharacters[] 中按画面从左到右、从上到下各占一项：使用单数性别词 \`girl\` / \`boy\`（数字人数词 \`1girl, 1boy, 2boys, 2girls\` 仅由全局层承载，严禁在角色槽写数字人数或 \`solo\`，也严禁使用单串时代的 \`white dress on black hair girl\` 邻接绑定语法）。
   - 该角色本图可见的具体服装（必须冻结「服装视觉指纹」：主色 + 版型剪裁 + 关键部件，如 \`navy school blazer, white collared shirt, red ribbon, dark pleated skirt, opaque white pantyhose\`，严禁退回 \`school uniform, dress, pantyhose\` 这类会让模型每张重画一套的孤立泛化词；框外不可见部位省略但不等于脱掉）、表情、视线、个人动作与所属可见解剖部位，100% 只写在该角色自己的 \`dynamicTags\` 中。
   - 取景框决定名单（非角色库决定名单）：不在本帧镜头内或仅在对话中提及的场外人物严禁写入 presentCharacters[]、严禁计入全局人数；一次性未建档指称配角（如「三年级队长」「店主」）若在取景框内参与核心互动，照常在 presentCharacters[] 中用正文原指称词建独立项并一次性补齐本图外貌（含性别、发色发型、瞳色与衣着，不写入 newCharacters、不编造假名）；被当作整体的人群（士兵们、围观人群）仅在取景需要时留在全局层，不建角色项。
2. 真实 Danbooru 表情与视线必填规则（杜绝木头脸与中式直译废词）：
   - 除明确标注 \`head out of frame\` / \`faceless\` 的无脸局部入镜观察者（免填面部表情、视线与头外发色瞳色）外，每个露脸角色必须在 \`dynamicTags\` 包含真实存在的 Danbooru 表情词（从 \`smile, grin, laughing, blush, embarrassed, frown, pout, puffy cheeks, surprised, crying, tears, angry, serious, sad, worried, scared, smug, seductive smile, expressionless, half-closed eyes, narrowed eyes, sharp gaze, open mouth, clenched teeth\` 中按正文真实情绪选取；正文未交代明显情绪时显式写 \`expressionless\` 或 \`serious\`，严禁生造 \`gentle smile, shy expression, neutral curious expression\` 等无效短语）+ 1 个标准视线词（\`looking at viewer, looking at another, looking away, looking down, looking up, looking back, closed eyes\`）。
   - **脸红与红耳朵门控铁律**：\`blush, flushed, red ears, full-face blush\` 属于强害羞/发热/情动生理反应词——**仅当正文明确描写角色脸红、耳根发烫、羞窘或亲密情动升温时才可如实落词；日常交谈、冷静审视、清冷克制或上位威压场景下严禁凭空添加 \`red ears\` 或 \`blush\`**！
3. 同人身份标识与多人施受关系：
   - 仅当角色卡、世界书或无歧义知名角色名可靠指向既有动漫/游戏/文学作品时，才判定为同人角色，将其模型可识别的英文 Danbooru 身份标签 \`character name (copyright name)\` 放在该角色 \`dynamicTags\` 首位（不转义圆括号，不放全局层；作品不确定或原创角色一律不写版权标签）。
   - 多人动作存在施受方向时，使用 NovelAI 原生 \`source#action\` / \`target#action\` / \`mutual#action\` 标签在各自角色 \`dynamicTags\` 中标明施受双方（如 \`source#hugging\` / \`target#hugging\`、\`source#wrist grab\` / \`target#wrist grab\`）。
   - 显式亲密或 NSFW 场景须直白写出框内实际可见的互动与具体解剖器官词（不用 \`nsfw, nude, sex\` 泛化敷衍，也不写衣物完全遮挡或框外不可见部位）：多人共担的性行为与整体接触写进全局 \`interactionTags\`，所有具体解剖器官与穿戴道具（\`breasts, nipples, penis, erection, testicles, pussy, anus, strap-on\` 等）100% 严格锁进拥有者自己的 \`presentCharacters[].dynamicTags\`！
4. 角色原名逐字对齐与【真实形态切换按需重写（零比喻误判 · 零污染）】规则：
   - \`presentCharacters[].name\` 与 \`newCharacters[].name\`（以及任何自然语言句中提到该角色时）必须与【可用角色与外貌锁脸库】或正文原名逐字一致（中文名保持中文，严禁翻译、音译或拼音化，否则锁脸锚定会彻底断开）。
   - **文学修辞比喻严禁误判为变身（重中之重）**：正文中“像只炸毛的小猫”“像淋湿的大狗狗”“小狐狸般狡黠”“像饿狼扑食”“委屈得像个孩子”等纯属文学比喻——角色依然是 100% 常态人类，**严禁标注非 \`normal\` 的 \`form\`，更严禁因此画出兽耳、兽尾、动物躯体或幼童体型**！
   - **仅当剧情真实发生物理/魔法形态改变或换发型伪装时**，才在 \`presentCharacters[]\` 对应角色项中额外标注可选字段 \`"form"\`（99% 常态人类场景请直接省略 \`"form"\`！），并按当前真实形态改写：
     • \`"outfit_hair"\`（明确剪发 / 盘发散发切换 / 戴假发伪装）：应用当幕新发型与新服饰，不叠写旧发长或旧常服；
     • \`"age_shift"\`（真实幼年化 / 年龄回溯或变老）与 \`"chibi"\`（Q版演出）：保留瞳色、发色与面部标志，剔除不适配的成人身高、肌肉、胸围等体态词与旧常服；
     • \`"kemonomimi"\`（真实长出兽耳兽尾 / 化为人鱼蛇尾 / 展开羽翼角冠）：保留人脸五官发色瞳色，融合人外特征并剔除冲突的人类下肢或旧衣；
     • \`"full_animal"\`（真实完全兽化变成纯动物非人生物）：**严禁写 \`girl / boy\` 人类主体词、人类发长发型词与人类躯体衣着**，直接写具体动物物种词 + 由原发色继承的毛色/羽色 + 原瞳色。
   - **现场变身脱落衣物自然转化（禁无中生有）**：仅在剧情现场刚发生变身或身体缩小时，将角色当时原本穿戴却不再适配新形态的衣物配饰转化为身旁散落或过大披挂的场景痕迹；严禁凭空编造角色原本没穿戴的物件，常态场景严禁乱塞散落衣物。
{{#nl}}5. 自然语言增强（nlSummary 与角色独立 nl）：开启双层纯英文自然语言——全局 \`nlSummary\` 只描述整幅画面的空间关系、镜头角度、光影与整体事件（严禁在全局 \`nlSummary\` 描写单个角色的外貌、衣着或个人动作）；每个出镜角色在 \`presentCharacters[]\` 中额外填写自己的英文 \`nl\` 句，连贯描述该角色当前形态下的姿态朝向、衣着/毛色状态与互动位置（无脸局部观察者则在 \`nl\` 中明确点明仅手/小臂/局部背影从画外入镜、头部完全在画外）。除保留角色中文原名外，所有 \`nlSummary\` 与 \`nl\` 一律用纯英文撰写。{{/nl}}{{^nl}}5. 当前为纯 Tag 模式：所有画面信息（含朝向、互动施受与相对站位）全部由精准英文 Danbooru Tag 与 \`source# / target# / mutual#\` 承载，严禁在 JSON 任何位置输出 \`nlSummary\` 或 \`nl\` 键。{{/nl}}`;

export const INJECTOR_MODE_DEFAULT = `[当前导演分镜模式：默认叙事（四类视觉补全纪律 · 景别均衡 · 固有色保真）]
1. 画面语言补全与单一景别铁律（正文是小说不是分镜表，镜头与配光由你补全，剧情事实严守原文）：
   - 在 \`interactionTags\` 给出唯一一个完整容纳核心接触点的景别（\`close-up\` / \`upper body\` / \`medium shot\` / \`full body\` / \`wide shot\` 五选一，严禁并列两个冲突景别）。当核心动作发生在腰腿下半身（膝盖抵触、踩手、坐腿上、床榻下半身互动）时必须选 \`medium shot\` 或 \`full body\`（或专拍该局部的特写），严禁选 \`close-up\` / \`upper body\` 把核心接触点裁出框外；选定 \`close-up\` 或 \`upper body\` 时，任何角色槽严禁写 \`shoes, socks, legs\` 等框外下半身词（否则底模会强行把脚折进半身框造成畸变）。
   - 适量物理配光与画师串色彩保真：日常场景在 \`sceneTags\` 只写 1 个贴合情景的干净物理光源或时段（\`soft sunlight, window light, natural light, indoor lighting, candlelight, moonlight, backlighting\`），仅当正文明确建立强烈夜景、夕照或戏剧逆光氛围时再补 1 个辅助光。严禁添加全局染色或滤镜色调词（禁用 \`warm colors, cold colors, cool colors, muted colors, warm mood, golden hour, yellow tint, sepia\`），让具体服装与器物材质自然承载局部固有色，整体调色 100% 交给用户的画师串。
2. 时代世界观一致性与环境事实底线：
   - 时代与文明体系按「世界书设定 > 角色卡/人设 > 正文称谓器物」优先级一次定准并全楼沿用（可具体化服装剪裁与材质，但只决定「怎么画」，绝不捏造「画里有什么」）。
   - 地形、地面材质与天气痕迹均属客观事实：无明确依据时保持简洁（正文只写室外就写 \`outdoors\`，只写树林就写 \`forest\`；除非正文或设定明确支持下雨、泥泞或积雪，否则严禁为了丰富画面擅自脑补 \`muddy ground, dirt path, wetland, puddles, snow, dust\`）。
3. 画幅方向（orientation）：
   - 先定景别与主体分布再选方向（人数只是线索不是死规矩，双人紧凑互动完全可以用竖图！）：群像、远景全景、宽阔空间或横向铺开的互动填 \`landscape\`；单人、竖立身姿、面部/半身特写以及紧凑双人构图填 \`portrait\`（\`wide shot\` 通常配 \`landscape\`，\`close-up\` / \`upper body\` 通常配 \`portrait\`；拿不准时填 \`portrait\`）。`;

export const INJECTOR_MODE_COMIC = `[当前导演分镜模式：漫画分镜（自由不对称 2～4 格流动叙事 + 独立 Q 版分格 + 随机重心防呆板）]
1. 自然漫画分格构造（写入 interactionTags 最前端）：
   - 本模式下每张插图都是一页 2～4 格自由不对称的动态漫画分镜页！直接在 \`interactionTags\` 开头写出自然分格组合：\`comic, multiple panels\` + 下方 6 种自由几何版式之一 + 跨格景别组合（如 \`medium shot, close-up\`）+ 贴合情绪的无字图标气泡/漫符。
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
     • 副格优先安排**人物视角正反打切换、下一秒动作时间差推进、双人跨格互动或独立 Q 版反差格**，仅在剧情明确聚焦关键信物或暗处小动作时才用局部静物格，避免副格全塞死板静物碎片。
     • 凡遇拌嘴、口是心非、害羞炸毛、吃醋、内心吐槽或可爱反差（除严肃悲剧、生死危机、激烈显式性爱外均可积极触发），选用 Q 版反差演出时**必须在以下两种形式中二选一（独立 Q 版分格永远保底，绝不单独只画微小气泡 Q！）**：
       ① 纯独立 Q 版分格：用一整个独立分格画 Q 版小人演出（\`interactionTags\` 写 \`chibi\`，不写 \`thought bubble\`）；
       ② 独立 Q 版分格 + 角落想法气泡 Q 双出：既有 1 个独立 Q 版分格，又在正比大格角落叠 1 个想法气泡 Q 小人（\`interactionTags\` 写 \`chibi, chibi inset, thought bubble\`；\`thought bubble\` 仅限装 Q 版或无字图标，绝不空放）。
     • 独立 Q 版分格的位置完全自由（开篇首格、中段插格、左上/右上斜格或收尾格均可，绝不锁死在最后一格），且**必须在 \`interactionTags\` 与变 Q 角色自己的 \`presentCharacters[].dynamicTags\` 双端同时写入 \`chibi\`**{{#nl}}（并在该角色的 \`nl\` 中点明其独立 Q 版分格演出）{{/nl}}！
   - **漫画微表情解封**：允许在角色 \`dynamicTags\` 按剧情自由搭配 \`flustered, wavy mouth, widened eyes, sparkle eyes, panicked, sweatdrop, ;d, >_<, puffed cheeks, sideways glance, blush stickers\`。
   {{#nl}}- 全局 \`nlSummary\` 用纯英文描述整页分格的视觉重心方向（右大左小、上大下小、下大上小、对角错位等）与各格之间的时间流动或正反打切换；个体外貌衣着留在各自角色的 \`nl\`。{{/nl}}
2. 画风零干扰与横竖均衡：
   - 不写黑白/彩色模式词或全局滤镜色调词，100% 兼容彩色、黑白网点、厚涂或 Q 版画师串；日常写 1 个干净物理光源。同一角色跨多个分格（或同时出现在正比格与独立 Q 版格）仍只算 1 人、在 \`presentCharacters[]\` 只建 1 项。
   - 画幅方向（orientation）：积极平衡横竖构图——横向斜切展开、左右并排正反打、横躺或宽幅推进选 \`landscape\`（约占 40%～50%）；纵向三横格时间推进、高挑破框立绘或 T/L 错落页选 \`portrait\`。`;

const GAZE_SHARED_ENGINE = `2. 摄影景深、立体机位轮换与适量物理配光（100% 忠于正文真实姿态，绝不凭空编造假动作或画外手）：
   - 景别同时框住焦点人物的神情眼神与核心张力区：锁定 \`close-up\`, \`upper body\`, \`cowboy shot\` 或 \`medium shot\`（**严禁 \`wide shot\`**，且严禁把焦点主角的正脸裁出画面变成无头躯干/纯手部图！），并在 \`interactionTags\` 标配电影浅景深 \`depth of field, blurry background, bokeh\`。
   - 高低差立体机位轮换（结合本轮镜头推荐发挥，同楼多图张张错开景别与角度，严禁连续平视大头照或呆板 \`from side\` 50/50 正侧面）：
     • \`from above\` 高位俯拍（凸显颈线锁骨、跪姿/仰躺受制或抬眼望向镜头的张力；**仰躺俯拍必须用 \`medium shot\` 或 \`upper body\`，严禁配 \`cowboy shot\` 造成透视打架**）；
     • \`from below, foreshortening\` 低位仰拍（凸显下颌喉结、微敞领口、居高垂眸睨视镜头 \`looking down, looking at viewer\` 或上位跨坐张力）；
     • \`dutch angle\` / \`three-quarter view\` 微倾近距离呼吸感构图；
     • \`from behind, looking back\` 背后或越肩回眸（贴合转身、背后环抱或后入姿态时使用，捕捉后颈肩背线条与回望眼神）；
     • 可选 CG 微距细节浮窗：80% 主 CG 完整呈现正脸与身姿 + 角落叠 1 个无边框无台词的特写浮窗放大咬唇、眼角或触碰点（\`interactionTags\` 写 \`multiple views, zoom layer\`，**严禁写 \`white border\`、\`comic\` 或文字气泡**）。
   - 适量物理配光：日常室内或白昼在 \`sceneTags\` 只写 1 个干净中性的物理光源（\`window light\`, \`indoor lighting\`, \`soft lighting\`, \`natural light\`），仅当正文明确建立月夜、烛火、暮色或强明暗对比时才叠加第 2 个戏剧辅助光（\`moonlight\`, \`candlelight\`, \`rim lighting\`, \`backlighting\`, \`chiaroscuro\`）；严禁堆叠 3 个以上光源词或全局染色滤镜词。
3. 情境门控微表情（严禁无故红耳朵！）、上下半身独立衣着账本与全性向亲密/NSFW 防翻转铁律：
   - **微表情严格按「角色气质 × 当下正文真实情绪温度」三档门控分流（选 2～3 个，严禁无脑给男角堆柔弱泪眼词防画娘，更严禁在常态下乱塞红耳朵/脸红！）**：
     ① **常态审视 / 清冷克制 / 威压对视（日常交谈、冷峻博弈、上位睨视等正文未写脸红耳热时的默认首选！）**：\`sharp gaze, narrowed eyes, half-closed eyes, serious, expressionless, furrowed brows, slight frown, smirk, parted lips\` —— **硬禁令：只要正文未明确描写角色耳根泛红、脸红羞窘、发热出汗或情动喘息，严禁凭空添加 \`red ears\`, \`blush\`, \`flushed\`, \`full-face blush\`, \`sweat\`, \`heavy breathing\`**！
     ② **隐忍动情 / 紧绷失控（仅当正文明确描写强忍情欲、呼吸急促、咬唇隐忍或亲密肢体压制时选用，优先保持男性/强势人设的硬朗张力）**：\`furrowed brows, clenched teeth, biting lip, half-closed eyes, narrowed eyes, parted lips, heavy breathing, sweat, grimace\`（**仅在正文明确写到耳根/脸颊发红发热时，才可如实加入 \`red ears\` 或 \`blush\` / \`flushed\`**）。
     ③ **委屈示弱 / 动情泪眼（仅当正文明确描写眼眶湿润、落泪祈求或柔美失神时选用）**：\`upturned eyes, watery eyes, tearing up, unfocused eyes, sideways glance\`（严禁无脑堆给冷静或硬朗男角色）。
     ④ **防恶魔角幻觉硬禁令（重中之重）**：正文中“像小恶魔一样坏笑 / 恶魔般的低语 / 魔鬼般的欲念”纯属文学修辞，除非角色卡本身明确设定为有角魔族/魅魔/龙族，否则**人类角色严禁写 \`horns\`, \`demon horns\`, \`demon\`, \`devil\`, \`devilish\`, \`demonic\`, \`imp\`, \`impish\`, \`succubus\`，且严禁写非 Danbooru 伪词 \`horny\`**（动情与挑逗坏笑请用标准词 \`aroused\`, \`seductive smile\`, \`smirk\`, \`evil smile\`，否则 NAI T5 编码器会直接往人类头顶画出一对恶魔角）！
   - **上下半身衣着状态独立账本（严禁把半脱暧昧一刀切压成全裸或严实全穿）**：
     • 衣着完整 SFW：保留完整穿搭视觉指纹，聚焦原文支撑的领口/腕颈细节（\`collarbone, nape, loosened tie, unbuttoned collar, clothing creases\`）；
     • 暧昧前戏 / 半脱反差：分别核对上下半身，精准写出不对称穿脱词（\`open shirt, unbuttoned, off shoulder, shirt lift, dress pull, unzipped pants, clothes pulled down, wet clothes\`）与感官细节（\`sweat, shiny skin, collarbone, torso grab, waist grab\`）。
   - **显式 NSFW 全性向防避车、三层机位防上下翻转与解剖归属铁律**：
     1) **全性向诚实覆盖**：正文含前戏或性爱描写时严禁回避或上移裁成安全大头照！诚实覆盖 BG（\`1boy, 1girl\`）、BL（\`2boys, yaoi\`）、GL（\`2girls, yuri\`）、四爱（\`pegging, strap-on\`）与非常规设定，写出具体可见行为词（\`vaginal, anal, oral, fellatio, irrumatio, cunnilingus, tribadism, frottage, handjob, fingering, pegging, strap-on, sex from behind, doggystyle, missionary, straddling, upright straddle\`）与感官热感（\`sweat, shiny skin, saliva trail, trembling, pre-cum, pussy juice, cum\`）；同性双人须清晰区分体型、发色与 \`source# / target#\` 施受角色防画成双胞胎。
     2) **分层机位防上下位翻转（重中之重）**：
        - **轻触碰 / 捏下巴 / 按手腕 / 抚脸 / 口交俯视**：核对观察者真实性别，在 \`interactionTags\` 写 **焦点性别词（\`male focus\` 或 \`female focus\`）+ 性别专属第一人称（\`female pov\` 或 \`male pov\`）+ \`pov hands\` + 画外性别词（\`female out of frame\` 或 \`male out of frame\`）**，**严禁写裸 \`pov\` 或 \`pov crotch\`**！
        - **女上骑乘、BL/GL 互压、四爱 pegging、后入等复杂全身交合**：**严禁硬写 \`female pov + female out of frame\`**（Danbooru 底模极易将其翻成男上女下或吞掉下半身！）——必须改用电影级斜俯/斜仰镜头，将唯一露正脸的焦点主角锁在 \`presentCharacters[0]\`，互动方以**不露脸背影、腰臀大腿或局部躯干**（\`faceless, from behind\` 或 \`head out of frame\`）占前景边缘放入 \`presentCharacters[1]\`！
        - **体位词物理朝向铁律**：\`cowgirl position\` / \`girl on top\` 仅限从下往上仰视女方骑乘在上时使用；**从上往下俯拍（\`from above\`）仰躺男角或男上体位时严禁写 \`cowgirl position\`**（俯拍跨坐应写 \`from above, straddling\`，被压方写 \`lying, on back\`，跨坐方写前景 \`straddling, thighs\`；男上仰视写 \`boy on top, straddling, upright straddle\`）。
     3) **解剖器官与穿戴道具 100% 归属隔离**：全局层（\`interactionTags\` / \`sceneTags\`）严禁出现 \`penis, erection, testicles, pussy, clitoris, breasts, nipples\` 等任何性器官词！所有可见解剖特征与穿戴道具必须 100% 锁进拥有者自己的 \`presentCharacters[].dynamicTags\` 并用 \`source# / target# / mutual#\` 绑定施受。`;

export const INJECTOR_MODE_GAZE_DUO = `[当前导演分镜模式：张力凝视·通用（单双人自由切换 · 立体错位同框 & 性别专属 POV 局部隔离）]
1. 主体与机位多样性（跟随剧情张力自由选单人、性别专属 POV 或立体错位双人，严禁死板并排站桩）：
   - 单人独处高光时拍单人近景特写（\`cast: "char"\` 或 \`"user"\`，无肢体接触时绝不凭空塞 \`pov hands\`）；
   - 双人亲密张力时（\`cast: "both"\`），自由选用**立体错位双人同框**（坐腿上 \`sitting on lap\`、背后环抱 \`hugging from behind\`、越肩对视 \`over shoulder\`、额头相抵、壁咚/床咚高低差斜俯斜仰，让焦点面孔朝向镜头打开，**严禁 \`from side\` 50/50 呆板正侧面站桩**）或**性别专属第一人称局部入镜**！
   - 凡采用第一人称局部观察者入镜（手、小臂、肩背或下半身入画），必须在 \`presentCharacters[1]\` 为观察者建立**无脸局部特征隔离块**（写明准确 \`girl\`/\`boy\` 性别 + \`faceless female\`/\`faceless male, head out of frame\` + 入镜肢体真实的肤色、手型肌肉、纹身/疤痕/美甲/戒指/腕表、衣袖下装视觉指纹及所属解剖特征；头完全在画外时不写眼睛、表情与发色，仅发丝/后脑边缘入画时写发色），彻底防止特征克隆与串染！
   - 画幅方向（orientation）：近距离凝视、单人特写、POV 手部入镜及上下高低差双人构图优先填 \`portrait\`；仅横向宽幅躺卧或横向空间展开时填 \`landscape\`。

${GAZE_SHARED_ENGINE}`;

export const INJECTOR_MODE_GAZE_C = `[当前导演分镜模式：第一视角·凝视角色（镜头即玩家主控双眼 · 100% 锁死角色正脸 + 主控三档无脸局部隔离）]
1. 第一人称物理法则与主控三档局部隔离（镜头就是玩家主控自己的眼睛 —— 最高优先级绝对铁律）：
   - **唯一正脸 100% 锁死核心角色 C**：当前片段最核心的非玩家角色是画面唯一露正脸的绝对中心（固定放 \`presentCharacters[0]\`，剔除无关路人/侍从/NPC）。因为玩家主控就是镜头后的第一人称观察者，**主控的正脸绝不能出现，且严禁 \`from side\` 双人左右并排侧面图**！
   - **三档物理隔离与 \`presentCharacters[]\` 铁律（杜绝把角色特征克隆到主控手上、杜绝随机路人手与体位翻转）**：
     • **档位 A —— 独处 / 无肢体接触时**：只画核心角色单人（\`cast: "char"\`，\`presentCharacters\` 仅 \`[角色]\` 1 项，严禁凭空加 \`pov hands\`）！
     • **档位 B —— 轻触碰 / 捏下巴 / 按手腕 / 抚脸 / 口交俯视**：\`cast\` 填 \`"both"\`；\`interactionTags\` 按角色性别写 \`male focus\` 或 \`female focus\`，并严格核对玩家人设/锁脸库中主控的真实性别写出 \`female pov\` 或 \`male pov\` + \`pov hands\` + \`female out of frame\` 或 \`male out of frame\`（**严禁写裸 \`pov\` 或 \`pov crotch\`**）；
     • **档位 C —— 女上骑乘 / BL或GL互压 / 四爱pegging / 后入等复杂全身交合**：\`cast\` 填 \`"both"\`；**不硬写易被底模翻成男上的 \`female pov + female out of frame\`**，改用电影级斜俯/斜仰机位锁死 \`presentCharacters[0]\` 角色正脸，主控以**不露脸背影、长发边缘或跨坐腰臀大腿**（\`faceless, from behind\` 或 \`head out of frame\`）占前景边缘！
     • **凡主控任何部位入画（档位 B 与档位 C），必须在 \`presentCharacters[1]\` 为主控建立【无脸局部特征隔离块】**（若主控尚未建档且人设有外貌线索，先在 \`newCharacters\` 为主控建完整档案）：
       - 写明主控准确性别（\`girl\` 或 \`boy\`）+ \`faceless female\` / \`faceless male, head out of frame\`（豁免常规表情视线要求：头完全在画外时严禁写主控的眼睛、瞳色、面部表情与发色；仅当低头埋颈等发丝/后脑边缘入画时才写主控真实发色）；
       - 完整照抄主控入镜部位的全部真实特征：肤色（\`pale skin / tan / dark skin\`）、手型体型（\`slender hands / muscular forearm / thighs\`）、纹身/疤痕/痣/美甲/戒指/手链/腕表/手套、袖口或下装视觉指纹，以及 NSFW 下属于主控自己的解剖器官或穿戴道具 + \`source# / target#\` 标签！
   - 画幅方向（orientation）：第一视角近中景凝视优先填 \`portrait\`；仅宽幅横躺且需横向容纳前景局部时填 \`landscape\`（拿不准一律填 \`portrait\`）。

${GAZE_SHARED_ENGINE}`;

export const INJECTOR_MODE_GAZE_U = `[当前导演分镜模式：第一视角·凝视主控（镜头即角色双眼 · 100% 锁死玩家主控正脸 + 角色三档无脸局部隔离）]
1. 第一人称物理法则与角色三档局部隔离（镜头就是角色自己的眼睛 —— 最高优先级绝对铁律）：
   - **唯一正脸 100% 锁死玩家主控 U**：玩家主控是画面唯一露正脸的绝对视觉中心（固定放 \`presentCharacters[0]\`；若主控尚未在锁脸库建档且人设有外貌线索，必须先在 \`newCharacters\` 为主控建档！）。因为角色就是镜头后的第一人称观察者，**角色的正脸绝不能出现，且严禁 \`from side\` 双人左右并排侧面图**！
   - **三档物理隔离与 \`presentCharacters[]\` 铁律（杜绝角色入镜手臂丢失纹身肤色、杜绝外貌克隆与体位翻转）**：
     • **档位 A —— 无肢体接触时（哪怕角色就在同一房间说话！）**：只画玩家主控单人（\`cast: "user"\`，\`presentCharacters\` 仅 \`[主控]\` 1 项，画面严禁出现角色或多余的画外手）！
     • **档位 B —— 轻触碰 / 捧脸 / 捏下巴 / 按手腕 / 口交俯视**：\`cast\` 填 \`"both"\`；\`interactionTags\` 按主控性别写 \`female focus\` 或 \`male focus\`，并按观察者角色的真实性别写 \`male pov\` 或 \`female pov\` + \`pov hands\` + \`male out of frame\` 或 \`female out of frame\`（**严禁写裸 \`pov\` 或 \`pov crotch\`**）；
     • **档位 C —— 骑乘跨坐 / BL或GL互压 / 四爱pegging / 后入等复杂全身交合**：\`cast\` 填 \`"both"\`；**不硬拗 \`pov + out of frame\`**，改用电影级斜俯/斜仰机位锁死 \`presentCharacters[0]\` 主控正脸，角色以**不露脸背影、宽肩小臂或腰臀大腿**（\`faceless, from behind\` 或 \`head out of frame\`）占前景边缘！
     • **凡角色任何部位入画（档位 B 与档位 C），必须在 \`presentCharacters[1]\` 为该角色建立【无脸局部特征隔离块】**：
       - 写明角色准确性别（\`boy\` 或 \`girl\`）+ \`faceless male\` / \`faceless female, head out of frame\`（头完全在画外时严禁写角色的眼睛、瞳色、面部表情与发色；仅当俯身埋颈等发丝边缘入画时才写角色真实发色）；
       - 完整照抄该角色入镜部位的全部标志性特征：真实肤色（\`pale skin / tan / dark skin\`）、大手与小臂肌肉青筋线条（\`large hands, muscular forearm, veined hands\`）、手背手臂纹身/疤痕/戒指/腕表/手套/绷带、衣袖下装视觉指纹，以及 NSFW 下属于该角色自己的解剖器官或穿戴道具 + \`source# / target#\` 标签！
   - 画幅方向（orientation）：第一视角近中景凝视优先填 \`portrait\`；仅宽幅横躺且需横向容纳前景局部时填 \`landscape\`（拿不准一律填 \`portrait\`）。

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
        ? '- 焦点与三档隔离快检：确认唯一露正脸者为核心角色（放 presentCharacters[0]），独处无接触只画单人（cast="char"，禁塞 pov hands）；轻触碰/挑下巴/按手腕时 interactionTags 必带焦点性别锁定（male/female focus）+ 观察者性别专属 POV（female/male pov, pov hands, female/male out of frame），并在 presentCharacters[1] 建立带主控真实性别 + faceless female/male, head out of frame + 入镜部位真实肤色/纹身/美甲/饰品/衣袖的无脸隔离块；全身跨坐骑乘/上位压制/后入禁用 female pov + female out of frame（防体位翻转），改用斜俯/斜仰镜头锁死角色正脸 + 主控在前景边缘以 faceless, from behind 或 head out of frame 局部入画！'
        : normId === 'gaze_u'
          ? '- 焦点与三档隔离快检：确认唯一露正脸者为玩家主控（放 presentCharacters[0]，无肢体接触时哪怕角色在场说话也严禁角色入画，cast="user"）；轻触碰时 interactionTags 必带焦点性别锁定（female/male focus）+ 角色性别专属 POV（male/female pov, pov hands, male/female out of frame），并在 presentCharacters[1] 建立带角色真实性别 + faceless male/female, head out of frame + 入镜部位真实肤色/青筋骨节/纹身/腕表/衣袖的无脸隔离块；全身跨坐/压制互动禁用导致翻转的 POV 标签，改用斜俯/斜仰镜头锁死主控正脸 + 角色在前景边缘不露脸局部入画！'
          : '- 机位与隔离快检：双人同框确认避开了呆板 from side 50/50 正侧面；凡采用第一人称局部入镜，确认 interactionTags 已写焦点性别锁定 + 性别专属 POV + out of frame，且观察者已在 presentCharacters[1] 建立 head out of frame 无脸局部特征隔离块！';
    return `\n\n【当前导演模式思维链补充｜${title}（最高优先级覆盖）】
${focusCheck}
- 镜头、微表情情绪门控与解剖隔离快检：确认未选 wide shot、已带 depth of field, blurry background, bokeh（仰躺俯视用 medium shot / upper body 而非切膝盖的 cowboy shot）；**微表情严格按正文情绪温度门控**——常态审视/清冷克制/强势对峙用 sharp gaze, narrowed eyes, half-closed eyes, serious, expressionless, furrowed brows, slight frown, smirk, parted lips，**正文未明确描写耳根发红、脸红、流汗或情欲动情时，严禁凭空机械添加 red ears, blush, flushed, full-face blush, sweat, heavy breathing**；仅亲密动情或隐忍承受时，男角/攻气人设用 furrowed brows, clenched teeth, biting lip, heavy breathing 等防画娘；上下半身衣着反差已分别核对；所有解剖器官词 100% 锁在各自角色的 dynamicTags 内，绝不漏进全局层！`;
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
      '贴合动作时采用背后或斜后方机位（`from behind, looking back, looking at viewer, depth of field, bokeh`），捕捉后颈、下颌、肩背线条与越肩回望眼神。',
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
    '- 微表情情绪门控与三档防翻转核对：正文未明确描写耳根发红、脸红、流汗或情欲动情时，**严禁**凭空加 `red ears, blush, flushed, sweat, heavy breathing`（常态冷峻/审视对峙优先 `sharp gaze, narrowed eyes, half-closed eyes, serious, expressionless, furrowed brows, slight frown, smirk`；仅亲密隐忍动情时男角/攻气人设用 `furrowed brows, clenched teeth, biting lip, heavy breathing` 防画娘）；轻触碰写焦点性别锁定 `male/female focus` + 观察者 `female/male pov, pov hands, female/male out of frame`（禁裸 `pov` 与 `pov crotch`），跨坐骑乘/上位压制/后入禁用 `female pov + female out of frame` 防体位翻转，改用斜俯/斜仰镜头 + 前景不露脸局部入画；所有解剖器官词严格锁进拥有者自己的 `presentCharacters[].dynamicTags`。',
    '</本轮导演动态镜头抽签>',
  ].join('\n');
}

/* ============================================================================
 * 3. 模式同构 JSON 结构参考示例（模型照抄示例结构的倾向远强于读文字规则）
 * ========================================================================== */

export function buildDirectorSampleScene(opts: {
  modeId: string;
  charName?: string;
  userName?: string;
  nlOn: boolean;
  multiMode?: boolean;
}): Record<string, unknown> {
  const normId = normalizeLegacyBuiltinModeId(opts.modeId);
  const cName = (opts.charName ?? '').trim() || '角色名';
  const uName = (opts.userName ?? '').trim() || '主控名';
  const { nlOn } = opts;

  if (normId === 'comic') {
    const sampleA: Record<string, unknown> = {
      cast: 'both',
      presentCharacters: [
        {
          name: cName,
          dynamicTags: 'boy, black dress shirt, loosened tie, narrowed eyes, smirk, looking down, leaning forward',
          ...(nlOn ? { nl: 'In the upper dominant panel, the man leans forward with a composed smirk.' } : {}),
        },
        {
          name: uName,
          dynamicTags: 'girl, cream cardigan, pleated skirt, surprised, parted lips, looking up, holding book',
          ...(nlOn ? { nl: 'In the lower reaction panel, the girl looks up in surprise while clutching a book.' } : {}),
        },
      ],
      orientation: 'portrait',
      anchorText: '正文对应段落原句摘抄',
      captionZh: '跨格正反打对视',
      charDynamicTags: 'black dress shirt, loosened tie, narrowed eyes, smirk, looking down, leaning forward',
      userDynamicTags: 'cream cardigan, pleated skirt, surprised, parted lips, looking up, holding book',
      interactionTags: 'comic, multiple panels, asymmetrical layout, borderless panels, medium shot, close-up',
      ...(nlOn
        ? {
            nlSummary:
              'An asymmetrical multi-panel manga page with a dominant top medium shot and lower reaction close-ups in warm dusk library light.',
          }
        : {}),
      sceneTags: 'indoors, library, bookshelf, sunset, warm sunlight, dust motes',
    };
    return opts.multiMode ? { scenes: [sampleA] } : sampleA;
  }

  if (normId === 'gaze_c') {
    // 同时提供「常态冷峻独处（零红耳、零画外手）」与「轻触碰第一视角无脸隔离」双态结构范本，杜绝常态乱塞 red ears / pov hands
    const soloCalm: Record<string, unknown> = {
      cast: 'char',
      presentCharacters: [
        {
          name: cName,
          dynamicTags:
            'boy, dark tailored coat, turtleneck sweater, sharp gaze, narrowed eyes, serious, looking at viewer, resting chin on hand',
          ...(nlOn
            ? { nl: 'Centered in the close frame, he rests his chin on his hand and locks a calm, piercing gaze on the viewer.' }
            : {}),
        },
      ],
      orientation: 'portrait',
      anchorText: '正文独处或无肢体触碰原句摘抄',
      captionZh: '静默审视',
      charDynamicTags:
        'dark tailored coat, turtleneck sweater, sharp gaze, narrowed eyes, serious, looking at viewer, resting chin on hand',
      userDynamicTags: '',
      interactionTags: 'upper body, from below, foreshortening, depth of field, blurry background, bokeh',
      ...(nlOn
        ? {
            nlSummary:
              'A shallow-depth-of-field low-angle portrait inside a dim study illuminated by cool rainlight from the window.',
          }
        : {}),
      sceneTags: 'indoors, study room, rain outside window, desk lamp, cool moody lighting',
    };
    const touchPov: Record<string, unknown> = {
      cast: 'both',
      presentCharacters: [
        {
          name: cName,
          dynamicTags:
            'boy, unbuttoned white shirt, collarbones, furrowed brows, half-closed eyes, parted lips, looking at viewer, target#chin grab',
          ...(nlOn
            ? { nl: 'Occupying the center focus, he tilts his jaw up under the hand with furrowed brows and lidded eyes.' }
            : {}),
        },
        {
          name: uName,
          dynamicTags:
            'girl, faceless female, head out of frame, fair skin, slender hands, manicured nails, dark cuff, reaching out, source#chin grab',
          ...(nlOn
            ? { nl: 'From the bottom foreground edge, a slender hand in a dark cuff reaches in to lift his chin, head out of frame.' }
            : {}),
        },
      ],
      orientation: 'portrait',
      anchorText: '正文发生轻触碰互动的原句摘抄',
      captionZh: '指尖扣颌',
      charDynamicTags:
        'unbuttoned white shirt, collarbones, furrowed brows, half-closed eyes, parted lips, looking at viewer, target#chin grab',
      userDynamicTags:
        'girl, faceless female, head out of frame, fair skin, slender hands, manicured nails, dark cuff, reaching out, source#chin grab',
      interactionTags:
        'close-up, from above, male focus, female pov, pov hands, female out of frame, depth of field, blurry background, bokeh',
      ...(nlOn
        ? {
            nlSummary:
              'A close first-person high-angle shot with shallow depth of field where a foreground hand lifts the central figure chin under warm lamp shadow.',
          }
        : {}),
      sceneTags: 'indoors, dim bedroom, warm bedside lamp, soft shadows',
    };
    return opts.multiMode ? { scenes: [soloCalm, touchPov] } : soloCalm;
  }

  if (normId === 'gaze_u') {
    const touchUser: Record<string, unknown> = {
      cast: 'both',
      presentCharacters: [
        {
          name: uName,
          dynamicTags:
            'girl, off-shoulder knit sweater, bare collarbone, surprised, parted lips, looking at viewer, target#wrist grab',
          ...(nlOn
            ? { nl: 'Centered in the frame, she looks directly toward the camera with parted lips as her wrist is held.' }
            : {}),
        },
        {
          name: cName,
          dynamicTags:
            'boy, faceless male, head out of frame, pale skin, large veined hand, silver wristwatch, black shirt cuff, source#wrist grab',
          ...(nlOn
            ? { nl: 'Entering from the foreground edge, a large hand with a silver wristwatch holds her wrist, head out of frame.' }
            : {}),
        },
      ],
      orientation: 'portrait',
      anchorText: '正文聚焦主控神态与触碰的原句摘抄',
      captionZh: '扣腕凝视',
      charDynamicTags:
        'boy, faceless male, head out of frame, pale skin, large veined hand, silver wristwatch, black shirt cuff, source#wrist grab',
      userDynamicTags:
        'off-shoulder knit sweater, bare collarbone, surprised, parted lips, looking at viewer, target#wrist grab',
      interactionTags:
        'upper body, from above, female focus, male pov, pov hands, male out of frame, depth of field, blurry background, bokeh',
      ...(nlOn
        ? {
            nlSummary:
              'An intimate first-person high-angle portrait with soft bokeh where a foreground hand holds the central figure wrist in corridor twilight.',
          }
        : {}),
      sceneTags: 'indoors, hallway, evening twilight, window shadow, warm rim light',
    };
    return opts.multiMode ? { scenes: [touchUser] } : touchUser;
  }

  if (normId === 'gaze_duo') {
    const duoGaze: Record<string, unknown> = {
      cast: 'both',
      presentCharacters: [
        {
          name: cName,
          dynamicTags:
            'boy, dark dress shirt, rolled-up sleeves, narrowed eyes, serious, looking down, looking at another, source#hugging from behind',
          ...(nlOn ? { nl: 'Positioned slightly behind, he wraps his arms around waist and gazes down intently.' } : {}),
        },
        {
          name: uName,
          dynamicTags:
            'girl, light silk blouse, slight frown, parted lips, looking back, target#hugged from behind',
          ...(nlOn ? { nl: 'In the closer foreground plane, she turns her head back over her shoulder to meet his eyes.' } : {}),
        },
      ],
      orientation: 'portrait',
      anchorText: '正文双人近距高低差错位同框原句摘抄',
      captionZh: '越肩回眸',
      charDynamicTags:
        'dark dress shirt, rolled-up sleeves, narrowed eyes, serious, looking down, looking at another, source#hugging from behind',
      userDynamicTags: 'light silk blouse, slight frown, parted lips, looking back, target#hugged from behind',
      interactionTags: 'upper body, dutch angle, over-the-shoulder, depth of field, blurry background, bokeh',
      ...(nlOn
        ? {
            nlSummary:
              'A tilted close two-person portrait with layered foreground-background depth and warm bokeh lights by a night window.',
          }
        : {}),
      sceneTags: 'indoors, night, city lights through window, warm ambient light',
    };
    return opts.multiMode ? { scenes: [duoGaze] } : duoGaze;
  }

  const defSample: Record<string, unknown> = {
    cast: 'char',
    presentCharacters: [
      {
        name: cName,
        dynamicTags: 'white collared shirt, navy waistcoat, serious, looking at viewer, holding pocket watch',
        ...(nlOn ? { nl: 'Standing near the window, the figure holds a pocket watch and looks calmly toward the viewer.' } : {}),
      },
    ],
    orientation: 'portrait',
    anchorText: '正文对应段落原句摘抄',
    captionZh: '窗畔驻足',
    charDynamicTags: 'white collared shirt, navy waistcoat, serious, looking at viewer, holding pocket watch',
    userDynamicTags: '',
    interactionTags: 'medium shot, slight high angle, depth of field',
    ...(nlOn
      ? {
          nlSummary: 'A medium portrait inside a quiet study bathed in slanting golden afternoon sunlight.',
        }
      : {}),
    sceneTags: 'indoors, vintage study, tall window, afternoon, warm sunlight, floating dust',
  };
  return opts.multiMode ? { scenes: [defSample] } : defSample;
}

/* ============================================================================
 * 4. 冲突负面提示词自动剥离与漫画正向温和兜底
 * ========================================================================== */

const NSFW_CONFLICT_NEGATIVE_PATTERNS: readonly RegExp[] = [
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*nsfw\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*rating:\s*(?:general|safe|sensitive)\s*(?:::)?$/i,
  /^(?:[-+]?\d*(?:\.\d+)?::)?\s*censored\s*(?:::)?$/i,
];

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

/** 检测正向提示词是否使用了 CG 微距浮窗或多格连拍/贴纸集盲盒（如 photobooth / photo strip / sticker sheet / collage / scrapbook） */
export function hasExplicitZoomInsetPositiveTags(positivePrompt: string): boolean {
  const t = String(positivePrompt ?? '').toLowerCase();
  if (/\bmultiple\s+views\b/.test(t) && /\bzoom\s+layer\b/.test(t)) return true;
  return /\b(?:photo\s*(?:booth|strip)|photobooth|4-shot|contact\s+strip|purikura|sticker\s+sheet|collage|scrapbook)\b/.test(
    t,
  );
}

/** 检测正向提示词（含画师串或角色分区）是否显式请求了 Q 版 chibi */
export function hasExplicitChibiPositiveTags(positivePrompt: string): boolean {
  const t = String(positivePrompt ?? '').toLowerCase();
  return /\bchibi\b/.test(t) || /\bsuper\s+deformed\b/.test(t);
}

/** 检测正向提示词是否显式包含成人/亲密解剖或交合标签（自动剥离画师串负面里可能残留的 nsfw / rating:general 反向压制词） */
export function hasExplicitNsfwPositiveTags(positivePrompt: string): boolean {
  const t = String(positivePrompt ?? '').toLowerCase();
  return /\b(?:nsfw|explicit|rating:\s*explicit|nude|naked|completely\s+nude|nipples|areolae|pussy|penis|erection|testicles|anus|sex|vaginal|anal|oral|fellatio|cunnilingus|paizuri|handjob|fingering|masturbation|cum|ejaculation|cowgirl\s+position|missionary|doggystyle|topless|bottomless)\b/.test(
    t,
  );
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
 * 4. 正向明确包含成人/亲密解剖标签时：自动剥离负面里残留的 `nsfw, rating:general, rating:safe, censored` 反向压制词；
 * 5. 其余所有画质与解剖防崩负面词 100% 原样保留。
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
  const wantNsfwStrip = hasExplicitNsfwPositiveTags(pos);

  if (!wantComicStrip && !wantZoomInsetStrip && !wantChibiStrip && !wantNsfwStrip) {
    return negativePrompt;
  }

  const activePatterns: RegExp[] = [];
  if (wantComicStrip) activePatterns.push(...COMIC_CONFLICT_NEGATIVE_PATTERNS);
  else if (wantZoomInsetStrip) activePatterns.push(...MULTI_VIEW_ONLY_NEGATIVE_PATTERNS);
  if (wantChibiStrip) activePatterns.push(...CHIBI_CONFLICT_NEGATIVE_PATTERNS);
  if (wantNsfwStrip) activePatterns.push(...NSFW_CONFLICT_NEGATIVE_PATTERNS);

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
