import type { EnvProfile } from '../../st/st';

export function profileEmpty(p: EnvProfile): boolean {
  return !p.preset && !p.model && !p.apiStation && !p.illustTarget && !p.directorChoice && !p.ttsVoice && !p.wardrobeSnap && !p.acuTemplate && !p.acuPlot && !p.theme && !Object.keys(p.worlds ?? {}).length && !Object.keys(p.regex ?? {}).length;
}
