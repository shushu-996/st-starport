"""Self-contained report navigation. Keep screenshots and JSON alongside it."""
import html
from pathlib import Path

STATES={'':'初始画面','scroll':'固定表头与两侧列','list':'列表视图','multi':'多选','dock':'收窄右栏','collapsed':'收起左栏','typing':'输入草稿','warm':'燕麦拿铁','twilight':'暮紫','seasalt':'海盐蓝','keyboard':'模拟键盘与大字号','pressed':'按住','released':'松手停留','classic':'点按经典版式','single':'顶栏下拉','native-list':'酒馆内的星港下拉',
        'font-form':'网络字体','font-large':'长名称与大字号','opened':'预设操作栏','copy':'编辑副本','choice':'搜索候选','mixed':'勾选对照','values':'手输数值','body':'留白与对齐','grid':'标签筛选与画廊','bold':'正文加粗',
        'free':'拖出','left':'左侧吸附','stacked':'通知收起','mini':'最小化','modal':'弹窗内通知','failure':'失败现场'}
MODES={'fufu-desktop':'芙芙桌面三栏','fufu':'芙芙纸张','paper':'通用纸张','base':'普通布局','desktop':'桌面布局'}


def write_gallery(out,results):
    cards=[]
    failed=sum(bool(row['errors']) for row in results)
    skipped=sum('skipped' in row for row in results)
    count=len(results)-failed-skipped
    selectors=sum(row.get('checkedSelects',0) for row in results)
    physical=sum(row.get('physicalSelects',0) for row in results)
    for row in results:
        status='失败' if row['errors'] else '跳过' if row.get('skipped') else '通过'
        info=' · '.join([row['host'],row['pointer'],MODES.get(row.get('mode'),'未运行'),
                       '含交互' if row['transitions'] else '基础检查'])
        name=html.escape(row['name'])
        message=html.escape(row.get('skipped') or ' / '.join(row['errors']))
        images=sorted(row['images'],key=lambda n:n!=row['name']+'.png')
        nav=[]
        for image in images:
            key=Path(image).stem[len(row['name']):].lstrip('-')
            label=STATES.get(key,key)
            nav.append(f'<a href="{html.escape(image)}" aria-current="{str(not nav).lower()}">{html.escape(label)}</a>')
        details=[]
        if row.get('selectedControls'):
            details.append('选中控件 '+str(len(row['selectedControls'])))
        if row.get('checkedSelects'):
            details.append(f"指针命中 {row['physicalSelects']}/{row['checkedSelects']} 个单选")
        if row.get('notices'):
            details.append('通知首行距纸边 '+' / '.join(str(x['inset']) for x in row['notices'])+' px')
        for field,caption in [('edgeFields','贴边'),('surfaceReview','底色'),('discs','圆底')]:
            if row.get(field):
                details.append(caption+'待核 '+str(len(row[field])))
        thumb=''
        if images:
            first=html.escape(images[0])
            thumb=f'<a class="zoom" href="{first}"><img loading="lazy" alt="{name}" src="{first}"></a>'
        cards.append(f'''<article data-status="{status}">
            <h2><b>{status}</b> {name}</h2><small>{html.escape(info)}</small>
            <div class="message">{message}</div><p>{' · '.join(details)}</p>
            <nav>{''.join(nav)}</nav>{thumb}</article>''')
    summary=f'{count} 通过　{failed} 失败　{skipped} 跳过'
    if selectors:
        summary+=f'　单选扫描 {selectors} 次，其中 {physical} 次由触屏或鼠标命中'
    template=Path(__file__).with_name('gallery.html').read_text('utf8')
    (out/'index.html').write_text(template.replace('<!--summary-->',summary).replace('<!--cards-->',''.join(cards)),encoding='utf8')
