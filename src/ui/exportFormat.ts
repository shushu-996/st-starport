export type ExportFormat = 'json'|'zip';

export function chooseExport(label:string,count:number):Promise<ExportFormat|null> {
  return new Promise(resolve=>{
    const dialog=document.createElement('dialog');
    dialog.setAttribute('data-stn-part', 'dialog');
    dialog.className='stn-scope stm-api-v5-dialog stn-export-choice';
    dialog.setAttribute('aria-label','选择导出格式');
    const panel=document.createElement('div');
    panel.className='stm-api-v5-dialog-inner';
    const title=document.createElement('strong');
    title.textContent='导出'+label+' · '+count+' 项';
    panel.append(title);
    const done=(format:ExportFormat|null)=>{dialog.close();dialog.remove();resolve(format);};
    function option(format:ExportFormat,title:string,hint:string) {
      const button=document.createElement('button');
      button.type='button';
      button.className='stn-btn';
      button.dataset.stnPart='option';
      button.dataset.stnIntent='export';
      const heading=document.createElement('b');
      heading.textContent=title;
      const detail=document.createElement('small');
      detail.textContent=hint;
      button.append(heading,detail);
      button.onclick=()=>done(format);
      panel.append(button);
    }
    const cards=label==='角色卡', users=label==='人设';
    option('json','JSON 文件',users?'一个分享包，保留头像、描述和衣柜分组。':
      (count>1?'每项单独下载，浏览器可能询问是否允许多个下载。':'直接保存，无需解压。')+
      (cards?'角色 JSON 不含卡图。':label==='脚本'?'脚本保留原文件夹。':'迁移分组请选 ZIP。'));
    option('zip','ZIP 压缩包',users?'打包人设分享文件，保留衣柜分组。':
      (cards?'保留 PNG 卡图和角色分类。':'一次下载，保留已有分组。')+'可直接导入星港。');
    const cancel=document.createElement('button');
    cancel.type='button';
    cancel.className='stn-linkbtn';
    cancel.dataset.stnAction='text';
    cancel.textContent='取消';
    cancel.onclick=()=>done(null);
    panel.append(cancel);
    dialog.append(panel);
    dialog.oncancel=e=>{e.preventDefault();done(null);};
    dialog.onclick=e=>{if(e.target===dialog)done(null);};
    document.body.append(dialog);
    dialog.showModal();
  });
}
