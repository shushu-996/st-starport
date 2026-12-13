import type { AssembledPrompt, DirectorScenePlan, MessageIllustration } from './illust';
import { BUILTIN_BONUS_THEMES, listResolvedBonusThemes, resolveBuiltinBonusId, type BonusSettings, type BonusThemePreset } from './illustBonus';

// Only check stock concepts with concrete, recognizable visual subjects.
// Mood, style and custom prompts are not a keyword contract. No extra API call.
const subjects = new Map<string,RegExp>([
  ['bn_carousel_night',/carousel|merry[ -]?go[ -]?round|旋转木马/i],
  ['bn_claw_machine_battle',/claw (?:machine|game|crane)|crane game|ufo catcher|抓娃娃|娃娃机/i],
  ['bn_convenience_store_night',/convenience (?:store|shop|mart)|konbini|mini[ -]?mart|7[ -]?eleven|便利店|便利商店/i],
  ['bn_rainy_transparent_umbrella',/umbrella|parasol|雨伞|透明伞/i],
  ['bn_cat_cafe_buried',/\b(?:cats?|kittens?|felines?|kitt(?:y|ies))\b|猫/i],
  ['bn_tarot_exlibris',/tarot|arcana|(?:ex |ex-)?libris|bookplate|塔罗|藏书票/i],
  ['bn_purikura_4cut',/purikura|photo ?booth|four[ -]?(?:cut|frame|panel|shot)|4[ -]?(?:cut|panel)|photo ?strip|拍贴|四连拍|四格/i],
]);

const ocean = /under[ -]?(?:water|sea)|submerged|deep[ -]?sea|ocean|aquatic|sea ?bed|beneath the waves|jellyfish|coral reef|水下|海中|深海|海底|海洋|水母/i;
const merfolk = /\b(?:mermaid|merman|mermen|merfolk|merpeople|merperson|mermaids|siren|fishtail)\b|(?:fish|fin|scaled|scaly|aquatic|iridescent|pearlescent)[ -]?(?:like )?tails?|人鱼|鲛人|鱼尾/i;

export function matchesBonusScene(theme: BonusThemePreset, cast: DirectorScenePlan['cast'], positive: string): boolean {
  if (!theme.builtin) return true;
  const stock=BUILTIN_BONUS_THEMES.find(t=>t.id===theme.id);
  if (!stock || stock.prompt!==theme.prompt) return true;
  const text=positive.replace(/_/g,' ');
  if (theme.id==='bn_deepsea_mermaid') {
    return ocean.test(text) && (cast==='scenery' || merfolk.test(text));
  }
  return subjects.get(theme.id)?.test(text) ?? true;
}

export function bonusPlanMatches(theme:BonusThemePreset, plan:DirectorScenePlan) {
  // Never count the preset ID, the decorative caption, or a negative prompt.
  const text=[plan.sceneTags,plan.interactionTags,plan.charDynamicTags,plan.userDynamicTags,plan.nlSummary,
    ...(plan.presentCharacters??[]).flatMap(c=>[c.dynamicTags,c.nl])].filter(Boolean).join('\n');
  return matchesBonusScene(theme,plan.cast,text);
}

export function bonusOutputMatches(theme:BonusThemePreset, plan:DirectorScenePlan, output:AssembledPrompt, nai:boolean) {
  const text=nai ? [output.basePrompt || output.fullPrompt,...(output.characterPrompts ?? []).flatMap(c=>[c.prompt,c.nl])].join('\n') : output.fullPrompt;
  return matchesBonusScene(theme,plan.cast,text);
}

export function staleBonusRedraw(item:Pick<MessageIllustration,'bonusMeta'|'plan'|'assembled'|'backend'>, cfg?:Partial<BonusSettings>) {
  if (!item.bonusMeta || !item.assembled || item.plan.bonusPromptEdited) return false;
  const id=resolveBuiltinBonusId(item.bonusMeta.themeId);
  const theme=listResolvedBonusThemes(cfg).find(t=>t.id===id);
  return Boolean(theme && theme.name===item.bonusMeta.themeName &&
    !bonusOutputMatches(theme,item.plan,item.assembled,item.backend==='novelai'));
}
