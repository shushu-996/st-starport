export const fufuPortraits = {
  photo: '芙芙的拍立得',
  yarn: '毛线小憩',
  grid: '格纸来信',
} as const;
export type FufuPortrait = keyof typeof fufuPortraits;

// Both the live header and the picker use this same native avatar DOM.
// Artwork comes from the active paper package and changes with its ink.
export function fufuPortraitCss(style: FufuPortrait, mes: string) {
  const head = mes+' > .mes_block > .ch_name';
  const wrap = head+' > .mesAvatarWrapper';
  const avatar = wrap+' > .avatar';
  const art = {
    photo: `
      ${wrap}{margin:1px 11px 2px 3px!important;padding:3px 3px 8px!important;rotate:-5deg;
        background:#fffdf7;border:1px solid #71593f38;border-radius:3px;box-shadow:0 2px 4px #4b342328}
      ${wrap}::before{width:36px;height:15px;top:-8px;left:-6px;rotate:-13deg;background-image:var(--fv-tape)}
      ${wrap}::after{width:39px;height:32px;bottom:-5px;right:-17px;rotate:6deg;background-image:var(--fv-laughCat)}
      ${mes}[is_user=true] .ch_name>.mesAvatarWrapper::after{background-image:var(--fv-openCat)}
      ${avatar},${avatar} img{border-radius:2px!important}
      ${head} .name_text{padding-bottom:3px;background:var(--page-highlight)!important}
      ${head} .name_text::after{content:"";display:inline-block;width:14px;height:14px;margin-left:7px;
        background:var(--ff-paper-paw) center/contain no-repeat;rotate:13deg}
    `,
    yarn: `
      ${wrap}{margin:0 5px 0 3px!important;padding:3px!important;border-radius:50%;
        border:1px dashed var(--page-accent);box-shadow:0 0 0 2px var(--page-base),0 0 0 3px var(--page-rule)}
      ${wrap}::after{bottom:-6px;right:-12px;width:34px;height:23px;background-image:var(--ff-paper-ball)}
      ${avatar},${avatar} img{border-radius:50%!important}
      ${head}::after{content:"";pointer-events:none;flex:none;width:clamp(54px,18%,82px);height:56px;
        background:var(--fv-wait) center bottom 7px/100% auto no-repeat,var(--ff-paper-string) bottom center/100% 14px no-repeat}
      ${head} .name_text{background:none!important;letter-spacing:.08em}
    `,
    grid: `
      ${head}{--square:color-mix(in srgb,var(--page-accent) 10%,transparent);
        padding:12px 12px 12px 15px!important;margin:7px 0 9px!important;box-sizing:border-box;
        border:1px solid var(--page-rule);border-image:var(--page-outline);border-radius:12px;
        background:linear-gradient(var(--square) 1px,transparent 1px) center/15px 15px,
          linear-gradient(90deg,var(--square) 1px,transparent 1px) center/15px 15px,var(--page-paper)}
      ${head}::before{content:"";position:absolute;top:-8px;right:12px;width:44px;height:15px;
        rotate:9deg;background:var(--fv-tape) center/contain no-repeat;pointer-events:none}
      ${head}::after{content:"";flex:none;width:clamp(46px,16%,68px);height:56px;
        background:var(--fv-flower) center bottom/contain no-repeat;pointer-events:none}
      ${mes}[is_user=true] .ch_name::after{background-image:var(--fv-scope)}
      ${wrap}{padding:4px!important;border:1px dashed var(--page-accent);background:var(--page-base);rotate:-2deg}
      ${avatar},${avatar} img{border-radius:1px!important}
      ${avatar}{width:46px!important;height:53px!important}
      ${head} .name_text{background:none!important}
    `,
  };
  return `
    ${head}{gap:6px 12px!important;padding:12px 6px 8px!important;min-height:78px!important;
      box-sizing:border-box;margin-bottom:4px!important;line-height:1.4;color:var(--page-ink)}
    ${head} .alignItemsBaseline,${head}>.flex-container{min-width:0!important;flex:1 1 0!important}
    ${head} .name_text{font:600 18px/1.4 var(--page-type)!important;color:var(--page-ink)!important;
      max-width:100%!important;white-space:normal!important;overflow-wrap:anywhere;text-shadow:none!important}
    ${head} .stn-mes-meta{font:12px/1.5 var(--page-type);color:var(--page-sub)}
    ${head} .stn-mes-meta>*{opacity:1}
    ${head} .stn-mes-meta[data-paper-fields]>[data-paper-field=timestamp]{margin-left:0!important}
    ${head}>.mes_buttons{order:3;align-self:flex-start!important}
    ${wrap}{position:relative!important;overflow:visible!important;align-items:center!important;box-sizing:content-box}
    ${wrap}::before,${wrap}::after{content:"";position:absolute;pointer-events:none;z-index:1;
      background-position:center;background-size:contain;background-repeat:no-repeat}
    ${avatar}{width:54px!important;height:54px!important;box-sizing:border-box!important;border:none!important;box-shadow:none!important}
    ${art[style]}
    ${style==='photo'?'':`
      ${head}:has(>.mes_buttons){
        display:grid!important;grid-template-columns:auto minmax(0,1fr) auto;
        grid-template-rows:auto 1fr;row-gap:1px!important;align-items:center!important}
      ${head}>:is(.mesAvatarWrapper,.alignItemsBaseline,.flex-container:not(.mes_buttons)){grid-row:1/-1}
      ${head}>.mes_buttons{grid-column:3;grid-row:1;justify-self:center;margin:0!important}
      ${head}:has(>.mes_buttons)::after{grid-column:3;grid-row:2;align-self:center;justify-self:center;
        width:${style==='yarn'?'67px':'50px'};height:${style==='yarn'?'45px':'44px'}}
    `}
  `;
}
