import { AppearanceFold } from './AppearanceFold';
import { CheckRow } from '../common';
import { InkWorkbench } from './InkWorkbench';
import { useMemo, useState } from 'preact/hooks';
import { signal } from '@preact/signals';
import { contrast, QUOTE_COLORS } from '../../core/quote';
import { validInks, availableSchemes, bindingKey, paletteForTarget, readingInks, schemeInks, uniqueSchemeNames, type ColorScheme, type ReadingInk, type ReadingPatch } from '../../core/readingPalette';
import { stThemes, themeDocument } from '../../look/themeCatalog';
import { mountedPapers } from '../../look/paperLayout';
import { ACCENTS, AUTO_ACCENT_ID, accentId, paperLooks, builtInLooks, quoteId, quoteLookKind, rgba, setAccent, setQuoteColor, setThemeColors } from '../../look/look';
import { readingContext, readingOverrides, resolvedReading } from '../../look/readingColors';
import { askText, confirmText, saveSettings, settings, toast } from '../../st/st';
import { activeFontId, currentTypography, studioTypo, themeModsMap, updateStudioTypo, updateThemePalette } from '../../tools/studio/themeStudio';

const savedTick = signal(0);
const roles = [['body','正文'],['em','斜体旁白'],['quote','引号对白']] as const;

function Sample({ ink, canvas, upright }: { ink: ReadingInk; canvas: string; upright?: boolean }) {
  return <div class="stn-ink-sample" style={{background: canvas, color: ink.body}}>
    雨停了，他把伞收起来。<span style={{color: ink.em, fontStyle: upright ? 'normal' : 'italic'}}>原来她还在等我。</span>他快步走过去，<span style={{color: ink.quote}}>“走吧，我们一起回家。”</span>
  </div>;
}

export function InkGallery({paper, library = false}: {paper: boolean; library?: boolean}) {
  const looks = paper ? paperLooks() : builtInLooks();
  return <AppearanceFold id={library ? "libraryGallery" : "inkGallery"} className="stm-ink-fold" title="同段试读" summary={looks.length + " 套默认配色"}>
    <div class="stn-ink-gallery">
      <div>{looks.map(l => <div key={l.id}>
        <strong>{(paper && mountedPapers.value[l.id]?.label) || l.label}</strong>
        <Sample ink={paper ? mountedPapers.value[l.id]?.reading ?? readingInks[l.id] : l.ink ?? readingInks[l.id]} canvas={paper ? (mountedPapers.value[l.id]?.paper || l.preview.canvas) : l.preview.canvas} upright={studioTypo.value.uprightItalics}/>
      </div>)}</div>
    </div>
  </AppearanceFold>;
}

function changeInk(ink: ReadingPatch) {
  updateStudioTypo({ customBodyColor: ink.body || '', customEmColor: ink.em || '', customQuoteColor: ink.quote || '' });
}

export function resetPalette(theme: string) {
  const c = readingContext.value;
  if (theme) updateThemePalette(theme, null);
  if (theme !== c.theme) return;
  changeInk({});
  setThemeColors(AUTO_ACCENT_ID, null);
}

function library() {
  return uniqueSchemeNames(settings().colorSchemes ?? []);
}

function nativeInk(doc: ReturnType<typeof themeDocument>) {
  const style = getComputedStyle(document.getElementById('chat') ?? document.documentElement);
  const read = (token: string, original?: string) => {
    const value = original || style.getPropertyValue(token).trim();
    const rgb = value && rgba(value);
    if (!rgb || rgb[3] < .5) return undefined;
    return '#' + rgb.slice(0,3).map(n => Math.round(n).toString(16).padStart(2,'0')).join('');
  };
  return {
    body: read('--SmartThemeBodyColor',doc?.main_text_color),
    em: read('--SmartThemeEmColor',doc?.italics_text_color),
    quote: read('--SmartThemeQuoteColor',doc?.quote_text_color),
    canvas: read('--SmartThemeChatTintColor',doc?.chat_tint_color),
  };
}

function saveList(list: ColorScheme[]) {
  settings().colorSchemes = list;
  saveSettings();
  savedTick.value++;
}

function useReadingEditor(typography = false) {
  const c = readingContext.value;
  const cfg = studioTypo.value;
  const patch = readingOverrides(cfg, c.key);
  const hasSample = c.built || c.paper;
  const doc = hasSample ? undefined : themeDocument(stThemes.value.find(t => t.name === c.theme));
  const native = useMemo(() => hasSample ? undefined : nativeInk(doc), [c.key,doc]);
  const pal = themeModsMap.value[c.theme]?.palette;
  const ink = { ...c.defaults, ...validInks(native),
    ...(!hasSample ? validInks({body:pal?.mainText, em:pal?.italicsText, quote:pal?.quoteText}) : {}),
    ...resolvedReading(cfg) };
  const canvas = hasSample ? c.canvas : pal?.chatTint || native?.canvas ||
    (contrast(native?.body ?? ink.body,'#181b24') > contrast(native?.body ?? ink.body,'#fafafa') ? '#181b24' : '#fafafa');
  const edit = (key: keyof ReadingInk, value: string) => {
    if (key === 'quote' && c.built && quoteId.value) setQuoteColor(null);
    if (!typography && !hasSample && c.theme) {
      const field = {body:'mainText',em:'italicsText',quote:'quoteText'}[key];
      updateThemePalette(c.theme, { [field]: value || undefined });
      if (!patch[key]) return;
      value = '';
    }
    changeInk({ ...readingOverrides(studioTypo.value, c.key), [key]: value });
  };
  const typo = currentTypography.value;
  const fontKey = [activeFontId.value,typo.fontSize,typo.lineHeight,typo.letterSpacing,typo.boldBody].join('/');
  return {c,cfg,patch,hasSample,ink,canvas,edit,native,fontKey};
}

export function ReadingInkPanel() {
  const {c,cfg,ink,canvas,edit,fontKey}=useReadingEditor(true);
  return <InkWorkbench key={c.key} ink={ink} canvas={canvas} upright={cfg.uprightItalics}
    fontKey={fontKey} onChange={edit} onReset={key => edit(key,'')}/>;
}

export function ReadingPalette() {
  void savedTick.value;
  const {c,cfg,patch,hasSample,ink,canvas,edit,native,fontKey}=useReadingEditor();
  const accent = ACCENTS.find(a => a.id === accentId.value);
  const scope = bindingKey(c.key);
  const [bindOnSave, setBindOnSave] = useState('');
  const bound = bindOnSave === scope;
  const list = availableSchemes(library(), c.key);
  const kind = c.photo ? 'dark' : quoteLookKind(c.id);
  const save = async () => {
    const scheme = {
      scope: c.key, boundTo: bound ? scope : undefined, accent: accentId.value,
      ink: hasSample ? ink : patch,
      nativeInk: hasSample ? undefined : validInks(native),
      palette: c.theme ? structuredClone(themeModsMap.value[c.theme]?.palette) : undefined,
    };
    const title = bound ? '保存并绑定「' + c.label + '」' : '保存通用调色方案';
    const name = (await askText(title, c.label + ' ' + (list.length + 1), '保存'))?.trim();
    if (!name) return;
    const existing = library().find(item => item.name === name);
    if (existing && existing.boundTo === scheme.boundTo) {
      if (!await confirmText('覆盖「' + name + '」？', '已有同名调色方案。', '覆盖')) return;
    }
    const keep = library().filter(item => item.name !== name || item.boundTo !== scheme.boundTo);
    const next = uniqueSchemeNames([...keep, { ...scheme, name }]);
    const saved = next.pop()!;
    saveList([saved, ...next]);
    setBindOnSave('');
    toast('success', '已保存「' + saved.name + '」');
  };
  const apply = (s: ColorScheme) => {
    const target = paletteForTarget(s, c.key, themeModsMap.value[c.theme]?.palette);
    if (c.theme && target.palette !== undefined) updateThemePalette(c.theme, target.palette, true);
    changeInk(target.ink);
    setThemeColors(s.accent, null);
    toast('success', '已应用「' + s.name + '」');
  };
  return <section data-stn-part="card" class="stm-flat-card stn-ink-editor">
    <AppearanceFold id="ink" className="stm-ink-fold" title="文字调色与试读" summary={c.label}>
      <InkWorkbench key={c.key} ink={ink} canvas={canvas} upright={cfg.uprightItalics}
        fontKey={fontKey} onChange={edit} onReset={key => edit(key,'')}/>
      {!hasSample && <small class="stn-muted">按主题色模拟底色，背景图和自定义 CSS 可能影响实际效果。</small>}
      {c.photo && <small class="stn-muted">背景图单独调色，试读使用模拟暗底。</small>}
      <div class="stn-ink-actions">
        <small class="stn-muted">点段落选文字，拖动试色，松手应用。也可输入色号。</small>
        <button data-stn-intent="reset" type="button" class="stm-ghost-pill" onClick={() => {
          changeInk({});
          if (!hasSample && c.theme) updateThemePalette(c.theme,{mainText:undefined,italicsText:undefined,quoteText:undefined});
          if (c.built) setQuoteColor(null);
        }}>还原文字颜色</button>
      </div>
    </AppearanceFold>
    <AppearanceFold id="quote" className="stm-ink-fold" title="对白快捷色">
        {hasSample && (c.id === 'dark' || c.id === 'twilight' || c.id === 'warmblack') && <div class="stn-ink-actions">
          {Object.entries({ '珍珠白': '#f3efe9', '月白': '#f2eff4', '柔白': '#e6e5e4', '冰川蓝': '#88caff', '浅海青': '#83dcd2', '月光紫': '#c0b2ff' }).map(([label, color]) =>
            <button key={label} type="button" class={'stm-ghost-pill' + (ink.quote === color ? ' primary' : '')}
              aria-pressed={ink.quote === color} onClick={() => edit('quote', color)}>
              <i style={{display:'inline-block', background:color, marginRight:6}}/>{label}
            </button>)}
        </div>}
        <div class="stn-look-accents">{QUOTE_COLORS.map(q =>
          <button key={q.id} type="button" title={q.label} aria-label={q.label} aria-pressed={ink.quote === q[kind]}
            class={'stn-accent-dot ' + (ink.quote === q[kind] ? 'on' : '')} style={{'--c':q[kind]}} onClick={() => edit('quote',q[kind])}/>)}
          <button data-stn-intent="reset" type="button" class="stm-ghost-pill" onClick={() => edit('quote','')}>还原对白</button>
        </div>
    </AppearanceFold>
    <AppearanceFold id="accent" className="stm-ink-fold" title="强调色" summary={accent?.label ?? '自动跟随'}>
      <div class="stn-ink-actions">
        <small>仅影响当前主题的选中项与按钮</small>
        <button data-stn-intent="reset" type="button" class="stm-ghost-pill" onClick={() => setAccent(AUTO_ACCENT_ID)}>恢复跟随主题</button>
      </div>
      <div class="stn-look-accents">{ACCENTS.map(a =>
        <button key={a.id} type="button" class={'stn-accent-dot ' + (accent?.id === a.id ? 'on' : '')}
          title={a.label} aria-label={a.label} aria-pressed={accent?.id === a.id} style={{'--c':a.color}}
          onClick={() => setAccent(accent?.id === a.id ? AUTO_ACCENT_ID : a.id)}/>)}</div>
    </AppearanceFold>
    <AppearanceFold id="schemes" className="stm-ink-fold" title="我的调色方案" summary={list.length + " 套"}>
      <CheckRow label="保存时仅绑定当前主题" checked={bound} onChange={on => setBindOnSave(on ? scope : '')}/>
      <div class="stn-ink-actions">
        <button data-stn-intent="save" type="button" class="stm-ghost-pill primary" onClick={save}>保存调色方案</button>
        <button data-stn-intent="reset" type="button" class="stm-ghost-pill" onClick={() => resetPalette(c.theme)}>还原全部颜色</button>
      </div>
      <small class="stn-muted">默认通用，可跨主题应用。每套主题单独记住上次的颜色。还原不会删除方案。</small>
      {list.map(s => {
        const colors = schemeInks(s);
        return <div class="stn-ink-scheme" key={s.name}>
          <div class="stn-ink-actions">
            <strong>{s.name}</strong>
            <small>{s.boundTo ? '本主题专用' : '通用'}</small>
            {roles.map(([key,label]) => colors[key] && <i key={key} title={label} style={{background:colors[key]}}/>)}
          </div>
          <div class="stn-ink-actions">
            <button type="button" class="stm-ghost-pill" onClick={() => apply(s)}>应用</button>
            <button type="button" class="stm-ghost-pill" onClick={() => {
              const boundTo = s.boundTo ? undefined : scope;
              saveList(library().map(item => item.name === s.name ? { ...item, boundTo } : item));
              toast('success', boundTo ? '已绑定「' + c.label + '」' : '已改为通用方案');
            }}>{s.boundTo ? '解除绑定' : '绑定当前主题'}</button>
            <button data-stn-intent="delete" type="button" class="stm-ghost-pill" onClick={async () => {
              if (await confirmText('删除「' + s.name + '」？','各主题当前颜色保持不变。','删除'))
                saveList(library().filter(item => item.name !== s.name));
            }}>删除</button>
          </div>
        </div>;
      })}
    </AppearanceFold>
    <InkGallery paper={c.paper}/>
  </section>;
}
