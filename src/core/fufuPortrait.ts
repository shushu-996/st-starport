export const fufuPortraits = {
  photo: '芙芙的拍立得',
} as const;
export type FufuPortrait = keyof typeof fufuPortraits;

// Both the live header and the picker use this same native avatar DOM.
// Artwork comes from the active paper package and changes with its ink.
export function fufuPortraitCss(mes: string) {
  const head = mes+' > .mes_block > .ch_name';
  const wrap = head+' > .mesAvatarWrapper';
  const avatar = wrap+' > .avatar';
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
    ${wrap}{margin:1px 11px 2px 3px!important;padding:3px 3px 8px!important;rotate:-5deg;
      background:#fffdf7;border:1px solid #71593f38;border-radius:3px;box-shadow:0 2px 4px #4b342328}
    ${wrap}::before{width:36px;height:15px;top:-8px;left:-6px;rotate:-13deg;background-image:var(--fv-tape)}
    ${wrap}::after{width:39px;height:32px;bottom:-5px;right:-17px;rotate:6deg;background-image:var(--fv-laughCat)}
    ${mes}[is_user=true] .ch_name>.mesAvatarWrapper::after{background-image:var(--fv-openCat)}
    ${avatar},${avatar} img{border-radius:2px!important}
    ${head} .name_text{padding-bottom:3px;background:var(--page-highlight)!important}
    ${head} .name_text::after{content:"";display:inline-block;width:14px;height:14px;margin-left:7px;
      background:var(--ff-paper-paw) center/contain no-repeat;rotate:13deg}
  `;
}
