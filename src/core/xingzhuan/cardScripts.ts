type Obj = Record<string, unknown>;

/** 保持原卡的酒馆助手脚本容器形状及同级数据。 */
export function cardScripts(ext: Obj): Obj[] {
  if (!ext.tavern_helper && Array.isArray(ext.TavernHelper_scripts)) return ext.TavernHelper_scripts;
  const th = ext.tavern_helper ??= {};
  if (!th || typeof th !== 'object') throw Error('原卡酒馆助手格式不支持，已停止打包');
  let scripts: Obj[];
  if (Array.isArray(th)) {
    let pair = th.find(p => Array.isArray(p) && p[0] === 'scripts');
    if (!pair) { pair = ['scripts', []]; th.push(pair); }
    scripts = pair[1];
  } else scripts = ((th as Obj).scripts ??= []) as Obj[];
  if (!Array.isArray(scripts)) throw Error('原卡脚本列表格式无效');
  return scripts;
}
