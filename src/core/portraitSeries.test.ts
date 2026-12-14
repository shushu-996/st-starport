import { describe, expect, it } from 'vitest';
import { series, latestTwo, normalizeLabels } from './portraitSeries';
import { buildBigAvatarCss, normalizeBigAvatarConfig } from './themeCssScan';

describe('Starport portrait pairs',()=>{
  it('keeps both speakers in each preset and excludes rejected samples',()=>{
    expect(Object.keys(series)).toHaveLength(5);
    expect(series.vinyl.slice(1)).toEqual(['序曲','落针时刻']);
    expect(series.premiere.slice(1)).toEqual(['青豆','红樱']);
    for(const mode of Object.keys(series)) {
      const cfg=normalizeBigAvatarConfig({mode} as any);
      expect(cfg.mode).toBe(mode);
      expect(buildBigAvatarCss(cfg)).toContain('.stm-portrait');
    }
    expect(normalizeBigAvatarConfig({mode:'more'} as any).mode).toBe('off');
  });
  it('counts floors rather than speakers, and rolls back after deletion',()=>{
    const floors=[{who:'C'},{who:'U'},{who:'U'}];
    expect([...latestTwo(floors)]).toEqual(floors.slice(1));
    floors.pop();
    expect([...latestTwo(floors)]).toEqual(floors);
    expect(latestTwo([]).size).toBe(0);
  });
  it('round-trips lettering, including intentional blanks, and clamps independent crops',()=>{
    const cfg=normalizeBigAvatarConfig({mode:'issue',labels:normalizeLabels({mast:'暮色',label:'',post:'港口'}),
      characterCrop:{x:13,y:45,zoom:210},userCrop:{x:150,y:-2,zoom:120},ticketTheme:false});
    expect(normalizeBigAvatarConfig(JSON.parse(JSON.stringify(cfg)))).toEqual(cfg);
    expect(cfg.labels.label).toBe('');
    expect(cfg.labels.mast).toBe('暮色');
    expect(cfg.userCrop).toEqual({x:100,y:0,zoom:120});
    expect(cfg.characterCrop.zoom).toBe(200);
    expect(buildBigAvatarCss({...cfg,mode:'poster'})).toContain('[data-stm-small-avatar]');
  });
});

describe('paired header controls',()=>{
  it.each(Object.keys(series))('keeps expanded actions inline and suppresses duplicate counts for %s',mode=>{
    const css=buildBigAvatarCss(normalizeBigAvatarConfig({mode: mode as keyof typeof series}));
    expect(css).toContain('.stn-mes-usage[data-extra=""]');
    expect(css).toContain('content:attr(data-extra)');
    expect(css).toContain('backdrop-filter:none!important');
    expect(css).toContain('position:static!important');
    expect(css).toContain('.extraMesButtons.visible');
  });
});
