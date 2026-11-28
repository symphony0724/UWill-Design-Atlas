/* Each experiment produces an isolated, self-contained HTML document. */
(() => {
  'use strict';
  const groups = [];

  function register(label, terms, parameter, render, hint) {
    groups.push({
      label,
      terms: terms.split('|'),
      parameter,
      render,
      hint
    });
  }
  const speed = ['周期', 0.4, 4, 0.1, 1.8, '秒'];
  const strength = ['强度', 10, 100, 1, 55, '%'];
  const view = (html, css = '', script = '') => ({
    html,
    css,
    script
  });
  const box = '<div class="object">✦</div>';
  const button = label => '<button class="sample">' + label + '</button>';
  const series = (n, fn) => Array.from({
    length: n
  }, (_, i) => fn(i)).join('');
  const clickText = "el.onclick=()=>{note.textContent='已触发操作 · '+(++count)};";
  const base = `
    *{box-sizing:border-box} html,body{margin:0;height:100%}body{font:15px/1.45 system-ui,"Microsoft YaHei",sans-serif;color:#303c35;background:#f3f1e8}
    #stage{position:relative;isolation:isolate;display:grid;place-items:center;overflow:hidden;min-height:100%;background-image:radial-gradient(#32483c21 .8px,transparent .8px);background-size:17px 17px;padding:22px}
    :root{color-scheme:light;--green:#476957;--deep:#324d40;--red:#b95735;--pale:#d5ddbf;--gold:#e6b66b;--paper:#fffdf6;--ink:#303c35}
    button,input{font:inherit}button{cursor:pointer}button:focus-visible,[tabindex]:focus-visible{outline:3px solid #bb612e;outline-offset:3px}
    .object{display:grid;place-items:center;width:88px;height:88px;border-radius:22px;background:var(--green);color:#fffce9;font:48px Georgia,serif}
    .sample{position:relative;border:0;border-radius:8px;padding:13px 25px;background:var(--green);color:white;font-weight:650;min-height:42px}
    .sheet{background:var(--paper);border:1px solid #b6bdab;border-radius:10px;padding:16px;box-shadow:0 5px 18px #25312615}
    .row{display:flex;gap:9px;align-items:center;flex-wrap:wrap;justify-content:center}#note{position:absolute;bottom:9px;left:10px;right:10px;text-align:center;font-size:12px;color:#384c41;pointer-events:none}
    .panel{width:min(90%,360px);position:relative}.small{font-size:12px;color:#59695c}.tiles i{font-style:normal;display:grid;place-items:center;min-height:24px;background:var(--pale);border:1px solid #69806b80;border-radius:5px;font:16px Georgia,serif}.tiles i:nth-child(3n+1){background:#e6b99b}.tiles i:nth-child(3n+2){background:#b7cbb9}
    @keyframes spin{to{transform:rotate(360deg)}}@keyframes beat{50%{transform:scale(1.18)}}@keyframes appear{from{opacity:0;transform:translateY(10px)}}`;
  register('布局排版', 'Grid|Bento Grid|Masonry|Split Screen|Asymmetric|Sidebar|Single Column|Multi-Column|Overlapping|Golden Ratio|Negative Space|Alignment|Proximity|Symmetry|Radial Layout|Path Layout|Aspect Ratio', ['间距', 0, 28, 1, 9, 'px'], (t, p) => {
    const layouts = {
      'Grid': 'grid-template-columns:repeat(3,1fr)',
      'Bento Grid': 'grid-template-columns:repeat(3,1fr);grid-auto-rows:34px',
      'Masonry': 'display:block;columns:3;column-gap:' + p + 'px',
      'Split Screen': 'grid-template-columns:1fr 1fr',
      'Asymmetric': 'grid-template-columns:2fr 1fr',
      'Sidebar': 'grid-template-columns:1fr 3fr',
      'Single Column': 'grid-template-columns:1fr',
      'Multi-Column': 'grid-template-columns:repeat(3,1fr)',
      'Golden Ratio': 'grid-template-columns:1.618fr 1fr',
      'Overlapping': 'display:flex',
      'Negative Space': 'padding:' + (20 + p * 2) + 'px',
      'Alignment': 'justify-items:start',
      'Proximity': 'grid-template-columns:1fr 1fr',
      'Symmetry': 'grid-template-columns:1fr 1fr',
      'Radial Layout': 'height:180px',
      'Path Layout': 'height:160px',
      'Aspect Ratio': 'grid-template-columns:1fr 1fr'
    };
    const counts = {
      'Split Screen': 2,
      'Golden Ratio': 2,
      'Asymmetric': 2,
      'Sidebar': 2,
      'Single Column': 3,
      'Negative Space': 1,
      'Overlapping': 3,
      'Aspect Ratio': 2
    };
    let extra = '';
    if (t === 'Bento Grid') extra = '.tiles i:first-child{grid-column:span 2;grid-row:span 2}';
    if (t === 'Masonry') extra = '.tiles i{break-inside:avoid;margin-bottom:' + p + 'px;height:24px}.tiles i:nth-child(2n){height:53px}.tiles i:nth-child(3n){height:39px}';
    if (t === 'Overlapping') extra = '.tiles i{width:34%;height:90px;box-shadow:3px 4px 0 #32483c33}.tiles i+i{margin-left:-' + (p + 18) + 'px;transform:translateY(15px)}.tiles i:last-child{transform:translateY(30px)}';
    if (t === 'Proximity') extra = '.tiles{row-gap:3px}.tiles i:nth-child(n+3):nth-child(-n+4){margin-top:' + p * 2 + 'px}';
    if (t === 'Radial Layout' || t === 'Path Layout') extra = '.tiles i{position:absolute;width:36px;height:36px;transform:translate(-50%,-50%)}' + series(6, i => '.tiles i:nth-child(' + (i + 1) + '){left:' + (t === 'Path Layout' ? 12 + i * 15 : 50 + (18 + p / 2) * Math.cos(i * Math.PI / 3)) + '%;top:' + (t === 'Path Layout' ? 50 + (15 + p) * Math.sin(i) : 50 + (17 + p / 2) * Math.sin(i * Math.PI / 3)) + '%}');
    if (t === 'Aspect Ratio') extra = '.tiles i:first-child{aspect-ratio:16/9}.tiles i:last-child{aspect-ratio:1}.tiles{align-items:center}';
    if (t === 'Alignment') extra = '.tiles i{width:60%}.tiles i:nth-child(even){width:80%}';
    if (t === 'Symmetry') extra = '.tiles i:nth-child(2n){background:var(--pale)}.tiles i:nth-child(odd){background:var(--pale)}.tiles i:nth-child(3),.tiles i:nth-child(4){background:#e6b99b}';
    return view('<div class="panel tiles">' + series(counts[t] || 6, i => '<i>' + ('0' + (i + 1)) + '</i>') + '</div>', '.tiles{display:grid;gap:' + p + 'px;' + layouts[t] + '}.tiles i{min-height:34px}' + extra);
  });
  register('按钮样式', 'Filled Button|Outline Button|Text Button|Pill Button|Gradient Button|Neon Button|Glass Button|Neumorphic Button|Brutalist Button|3D Button|Metallic Button|Clay Button|Primary Button|Secondary Button|Ghost Button|Icon Button|CTA|Destructive Button|Shimmer Button|Embossed Button|Debossed Button', ['内边距', 6, 28, 1, 15, 'px'], (t, p) => {
    const styles = {
      'Outline Button': 'color:var(--green);background:transparent;border:2px solid',
      'Text Button': 'background:none;color:var(--deep);text-decoration:underline',
      'Pill Button': 'border-radius:100px',
      'Gradient Button': 'background:linear-gradient(105deg,#476957,#984d39)',
      'Neon Button': 'color:#d9ffd7;background:#274132;border:2px solid #93ffa5;box-shadow:0 0 16px #6ceb98',
      'Glass Button': 'background:#ffffff65;border:1px solid white;color:#263d30;backdrop-filter:blur(7px)',
      'Neumorphic Button': 'background:#ebe9df;color:#47564c;box-shadow:6px 6px 10px #b0b3a7,-6px -6px 10px #fff',
      'Brutalist Button': 'border:3px solid #25332b;border-radius:0;box-shadow:5px 5px #25332b;background:var(--gold);color:#25332b',
      '3D Button': 'box-shadow:0 7px #263b2d',
      'Metallic Button': 'background:linear-gradient(#64706b,#eee 40%,#a4aaa5 54%,#ddd);color:#27342c;border:1px solid #68726a',
      'Clay Button': 'border-radius:24px;background:#c47d70;box-shadow:inset 4px 5px 8px #edb4a2,inset -5px -5px 8px #995b51,0 5px 9px #9a6d5550',
      'Secondary Button': 'background:#d7e0d6;color:var(--deep)',
      'Ghost Button': 'background:#4769570e;color:var(--deep)',
      'Icon Button': 'border-radius:50%;aspect-ratio:1',
      'Destructive Button': 'background:#a9392c',
      'Shimmer Button': 'overflow:hidden',
      'Embossed Button': 'background:#71826e;text-shadow:0 1px #333;box-shadow:inset 2px 2px #b5c2ad,inset -2px -2px #394a35',
      'Debossed Button': 'background:#c2c7b6;color:#596453;box-shadow:inset 3px 3px 5px #77806b,inset -2px -2px 4px #f6f6e8'
    };
    return view(button(t === 'Icon Button' ? '＋' : t === 'Destructive Button' ? '删除草稿' : t === 'CTA' ? '立即加入 →' : t === 'Secondary Button' ? '查看详情' : '试按一下'), '.sample{padding:' + p + 'px ' + (p * 1.8) + 'px;' + (styles[t] || '') + '}.sample:active{transform:translateY(2px)}' + (t === 'Glass Button' ? '#stage{background:repeating-linear-gradient(35deg,#b8c8a7 0 15px,#eca98a 15px 30px)}' : '') + (t === 'Shimmer Button' ? '.sample:after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 25%,#fff8,transparent 75%);animation:shine 1.7s infinite}@keyframes shine{from{transform:translateX(-100%)}to{transform:translateX(100%)}}' : ''), clickText);
  }, '点击按钮，比较轮廓、层次和按下状态。');
  register('按钮反馈', 'Hover|Active / Pressed|Focus|Selected|Toggle Button|Success|Error|Ripple|Hover Lift|Magnetic Button|Magnetic Hover|Microinteraction|Loading', ['反馈时长', 100, 1200, 50, 450, 'ms'], (t, p) => {
    const styles = {
      'Hover': '.sample:hover{background:var(--red)}',
      'Active / Pressed': '.sample:active{transform:scale(.86)}',
      'Focus': '.sample:focus{outline:4px solid var(--red);outline-offset:5px}',
      'Hover Lift': '.sample:hover{transform:translateY(-12px);box-shadow:0 15px 18px #30463436}',
      'Microinteraction': '.sample.on{animation:beat ' + p + 'ms}',
      'Ripple': '.sample{overflow:hidden}.wave{position:absolute;width:12px;height:12px;margin:-6px;border-radius:50%;background:#fff8;pointer-events:none;animation:r ' + p + 'ms ease-out forwards}@keyframes r{to{opacity:0;transform:scale(25)}}',
      'Loading': '.sample.busy:before{content:"";display:inline-block;width:12px;height:12px;border:2px solid white;border-right-color:transparent;border-radius:50%;margin-right:8px;animation:spin .6s linear infinite}'
    };
    let js = clickText;
    if (['Selected', 'Toggle Button', 'Success', 'Error', 'Microinteraction'].includes(t)) js = "el.onclick=()=>{const on=el.classList.toggle('on');el.setAttribute('aria-pressed',on);el.textContent=on?" + JSON.stringify(({
      Success: '✓ 已保存',
      Error: '× 格式错误',
      Microinteraction: '♥ 已喜欢'
    })[t] || '✓ 已选中') + ":'试按一下'}";
    if (t === 'Ripple') js = "el.onclick=e=>{const r=el.getBoundingClientRect(),i=document.createElement('i');i.className='wave';i.style.left=(e.clientX?e.clientX-r.left:r.width/2)+'px';i.style.top=(e.clientY?e.clientY-r.top:r.height/2)+'px';el.append(i);i.onanimationend=()=>i.remove()}";
    if (t.includes('Magnetic')) js = "stage.onpointermove=e=>{let r=stage.getBoundingClientRect();el.style.transform='translate('+((e.clientX-r.width/2)*.12)+'px,'+((e.clientY-r.height/2)*.12)+'px)'};stage.onpointerleave=()=>el.style.transform=''";
    if (t === 'Loading') js = "el.onclick=()=>{el.classList.add('busy');el.disabled=true;el.textContent='保存中';setTimeout(()=>{el.disabled=false;el.classList.remove('busy');el.textContent='已保存，再试一次'}," + (p * 3) + ")}";
    return view(button(t === 'Focus' ? '点击或按 Tab 聚焦' : '试按一下'), '.sample{transition:transform ' + p + 'ms,background ' + p + 'ms}.sample.on{background:' + (t === 'Error' ? '#a43c2e' : '#355e48') + '}' + (styles[t] || ''), js);
  }, '悬停、按下或用 Tab 聚焦，观察状态变化。');
  register('导航', 'Navbar|Tabs|Breadcrumb|Pagination|Stepper|Segmented Control', ['入口数', 2, 5, 1, 3, '项'], (t, p) => {
    const names = ['概览', '藏品', '笔记', '索引', '设置'];
    return view('<div class="sheet panel"><nav>' + series(p, i => '<button data-i="' + i + '">' + (t === 'Pagination' ? i + 1 : t === 'Stepper' ? '0' + (i + 1) : names[i]) + '</button>') + '</nav><h2></h2></div>', 'nav{display:flex;flex-wrap:wrap;gap:4px}nav button{border:0;background:transparent;color:#475b4f;padding:6px 8px}nav button[aria-current]{background:var(--green);color:white;border-radius:4px}h2{font:26px Georgia,serif}' + (t === 'Breadcrumb' ? 'nav button+button:before{content:"／ ";color:#8c9b86}' : '') + (t === 'Tabs' ? 'nav{border-bottom:1px solid #bbb}nav button[aria-current]{border-radius:0;border-bottom:3px solid #c1744f}' : ''), "const items=[...document.querySelectorAll('nav button')];function select(i){items.forEach((b,j)=>{b.toggleAttribute('aria-current',i===j);" + (t === 'Breadcrumb' ? "b.hidden=j>i;" : "") + "});document.querySelector('h2').textContent=" + JSON.stringify(names) + "[i]" + (t === 'Pagination' ? "+' · 第 '+(i+1)+' 页'" : "") + "}items.forEach((b,i)=>b.onclick=()=>select(i));select(" + (t === 'Breadcrumb' ? p - 1 : 0) + ")");
  }, '点击不同入口，查看当前位置和内容。');
  register('卡片', 'Card-Based|Tilt|3D Tilt|Carousel|FLIP Animation', ['卡片宽度', 105, 195, 5, 145, 'px'], (t, p) => {
    const card = i => '<div class="card"><span>✳</span><strong>' + ['植物图鉴', '形态笔记', '色彩档案'][i] + '</strong></div>';
    let js = '';
    if (t.includes('Tilt')) js = "const card=document.querySelector('.card');stage.onpointermove=e=>{const r=card.getBoundingClientRect();card.style.transform='perspective(550px) rotateY('+((e.clientX-r.left-r.width/2)*.18)+'deg) rotateX('+(-(e.clientY-r.top-r.height/2)*.18)+'deg)'};stage.onpointerleave=()=>card.style.transform=''";
    if (t === 'Carousel') js = "el.onclick=()=>{let cards=[...document.querySelectorAll('.card')];count++;cards.forEach((a,i)=>a.hidden=i!==count%3)};el.click();";
    if (t === 'FLIP Animation') js = "el.onclick=()=>{const row=document.querySelector('.cards'),cards=[...row.children],before=cards.map(c=>c.getBoundingClientRect());row.append(cards[0]);cards.forEach((c,i)=>{let r=c.getBoundingClientRect();c.animate([{transform:'translate('+(before[i].left-r.left)+'px,'+(before[i].top-r.top)+'px)'},{transform:'none'}],{duration:550})})}";
    return view('<div><div class="row cards">' + series(t.includes('Tilt') ? 1 : 3, card) + '</div>' + (['FLIP Animation', 'Carousel'].includes(t) ? button(t === 'Carousel' ? '下一张 →' : '轮换排序') : '') + '</div>', '.card{border:1px solid #9aaa95;border-radius:12px;background:var(--paper);width:min(' + p + 'px,24vw);padding:10px;box-shadow:0 7px 15px #364c3525}.card span{background:#c1d3b9;color:var(--deep);font:48px Georgia;display:grid;place-items:center;height:65px;border-radius:6px}.card:nth-child(2) span{background:#e0b295}.card strong{display:block;margin-top:8px}.sample{display:block;margin:10px auto 0;padding:5px 14px;min-height:30px}.card[hidden]{display:none}', js);
  }, '将指针移入卡片，或使用预览中的切换按钮。');
  register('弹窗与提示', 'Modal|Drawer|Bottom Sheet|Popover|Tooltip|Toast|Snackbar|Accordion|Context Menu', ['面板宽度', 140, 270, 5, 210, 'px'], (t, p) => {
    const css = {
      'Modal': '.layer{inset:0;background:#263a2e66;display:grid;place-items:center}',
      'Drawer': '.layer{top:0;bottom:0;right:0}.layer .sheet{height:100%;border-radius:0;animation:drawer .3s}@keyframes drawer{from{transform:translateX(100%)}}',
      'Bottom Sheet': '.layer{bottom:0;left:0;right:0}.layer .sheet{width:100%;border-radius:16px 16px 0 0}',
      'Popover': '.layer,.tip{bottom:56%;left:50%;transform:translateX(-50%)}',
      'Tooltip': '.layer{bottom:64%;left:50%;transform:translateX(-50%)}',
      'Toast': '.layer{top:12px}',
      'Snackbar': '.layer{bottom:12px}',
      'Accordion': '.layer{position:static!important}.cluster{display:grid;gap:4px}',
      'Context Menu': '.layer{left:53%;top:50%;max-width:46%}'
    };
    const tips = {
      Modal: '确认收藏此条目？',
      Drawer: '目录　／　收藏　／　设置',
      'Bottom Sheet': '分享到　·　复制链接',
      Popover: '笔记已同步到本地',
      Tooltip: '添加到个人收藏',
      Toast: '✓ 保存成功',
      Snackbar: '条目已移出收藏',
      Accordion: '收起时仅显示标题，展开后可阅读详情。',
      'Context Menu': '复制　／　收藏　／　查看'
    };
    return view('<div class="cluster">' + button(t === 'Tooltip' ? '悬停或聚焦' : t === 'Context Menu' ? '点击或右键' : '打开' + (t === 'Accordion' ? '详情' : '面板')) + '<div class="layer" hidden><div class="sheet" ' + (t === 'Modal' ? 'role="dialog" aria-modal="true" aria-label="确认收藏"' : '') + '>' + tips[t] + (['Toast', 'Tooltip'].includes(t) ? '' : ' <button class="close">' + (t === 'Snackbar' ? '撤销' : '关闭') + '</button>') + '</div></div></div>', '.layer{position:absolute;z-index:2}.layer[hidden]{display:none!important}.layer .sheet{width:min(' + p + 'px,90vw);animation:appear .22s}.close{display:block;margin:10px 0 0 auto;border:0;background:#e3e9dc;padding:4px 10px;border-radius:4px}' + css[t], "const layer=document.querySelector('.layer'),close=document.querySelector('.close');let timer;function dismiss(){layer.hidden=true;el.focus()}function show(){layer.hidden=false;if(close)close.focus();" + (t === 'Toast' ? "clearTimeout(timer);timer=setTimeout(()=>layer.hidden=true,1600)" : "") + "}el.onclick=()=>layer.hidden?show():dismiss();if(close)close.onclick=dismiss;document.onkeydown=e=>{if(e.key==='Escape'&&!layer.hidden)dismiss();" + (t === 'Modal' ? "if(e.key==='Tab'&&!layer.hidden){e.preventDefault();close.focus()}" : "") + "};" + (t === 'Tooltip' ? "el.onmouseenter=el.onfocus=show;el.onmouseleave=el.onblur=()=>layer.hidden=true;" : "") + (t === 'Context Menu' ? "el.oncontextmenu=e=>{e.preventDefault();show()}" : ""));
  }, '操作预览中的入口，按 Esc 可关闭面板。');
  register('手势', 'Swipe|Drag and Drop|Snap|Gesture Feedback|Long Press|Hold to Confirm|Double Tap|Pinch|Momentum|Cursor Trail', ['操作阈值', 15, 85, 1, 40, '%'], (t, p) => {
    const hold = t === 'Long Press' || t === 'Hold to Confirm';
    let js;
    if (hold) js = "let timer;const start=()=>{el.classList.add('holding');timer=setTimeout(()=>{note.textContent='✓ 长按已确认';el.textContent='✓'}," + (p * 15) + ")};const stop=()=>{clearTimeout(timer);el.classList.remove('holding')};el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);start()};el.onpointerup=el.onpointercancel=stop;el.onkeydown=e=>{if(!e.repeat&&[' ','Enter'].includes(e.key)){e.preventDefault();start()}};el.onkeyup=stop;";
    else if (t === 'Double Tap') js = "let last=-1000;el.onclick=()=>{let now=performance.now();if(now-last<" + (180 + p * 5) + "){el.textContent='♥';note.textContent='已识别双击';last=-1000}else{el.textContent='♡';last=now}}";
    else if (t === 'Pinch') js = "let pts=new Map(),initial=null,scale=1;const dist=()=>{const [a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)};function zoom(n){scale=Math.max(.5,Math.min(2,n));el.style.transform='scale('+scale+')'};stage.onpointerdown=e=>{stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2)initial=dist()/scale};stage.onpointermove=e=>{if(pts.has(e.pointerId)){pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===2&&initial)zoom(dist()/initial)}};stage.onpointerup=stage.onpointercancel=e=>pts.delete(e.pointerId);stage.onwheel=e=>{e.preventDefault();zoom(scale-e.deltaY*" + (p / 20000) + ")};el.onclick=()=>zoom(scale>=1.8?.8:scale+.2)";
    else if (t === 'Cursor Trail') js = "stage.onpointermove=e=>{let i=document.createElement('i');i.className='trace';i.style.left=e.clientX+'px';i.style.top=e.clientY+'px';stage.append(i);i.onanimationend=()=>i.remove()}";
    else js = "let from=0,dx=0,prev=0,vel=0,tm=0;el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);from=e.clientX;prev=from;tm=performance.now();dx=vel=0;el.style.transition='none'};el.onpointermove=e=>{if(!el.hasPointerCapture(e.pointerId))return;dx=e.clientX-from;const now=performance.now();vel=(e.clientX-prev)/Math.max(1,now-tm);prev=e.clientX;tm=now;el.style.transform='translateX('+dx+'px)'};el.onpointerup=e=>{el.style.transition='transform .55s ease-out';" + (t === 'Drag and Drop' || t === 'Snap' ? "const target=document.querySelector('.target'),r=target.getBoundingClientRect();const hit=e.clientX>=r.left-" + p + "/3&&e.clientX<=r.right+" + p + "/3;el.style.transform=hit?'translateX('+(r.left+r.width/2-stage.clientWidth/2)+'px)':'';note.textContent=hit?'✓ 已放入目标':'再拖向右侧虚线框'" : t === 'Momentum' ? "el.style.transform='translateX('+Math.min(stage.clientWidth*.38,Math.max(-stage.clientWidth*.38,dx+vel*" + (p * 5) + "))+'px)'" : t === 'Swipe' ? "if(Math.abs(dx)>" + p + "){count+=Math.sign(-dx);el.textContent='0'+(1+(count%4+4)%4)}el.style.transform=''" : "el.style.transform='translateX('+Math.max(-stage.clientWidth*.4,Math.min(stage.clientWidth*.4,dx))+'px)'") + "}";
    const helpers = {
      Swipe: '左右划动方块',
      Pinch: '双指捏合、滚轮或点击缩放',
      'Long Press': '持续按住',
      'Hold to Confirm': '持续按住',
      'Double Tap': '快速连按两次',
      'Cursor Trail': '移动指针留下轨迹',
      Momentum: '快速拖动后松手'
    };
    return view((['Snap', 'Drag and Drop'].includes(t) ? '<i class="target"></i>' : '') + button(t === 'Double Tap' ? '♡' : hold ? '按住' : '✦'), '.sample{touch-action:none;user-select:none;min-width:60px;height:60px}.target{position:absolute;left:72%;width:70px;height:70px;border:2px dashed var(--green);border-radius:10px}#stage{touch-action:none}.holding{animation:fill ' + p * 15 + 'ms forwards}@keyframes fill{to{background:#a94729;transform:scale(1.16)}}.trace{position:absolute;width:12px;height:12px;background:var(--red);border-radius:50%;pointer-events:none;animation:trace ' + p * 14 + 'ms forwards}@keyframes trace{to{opacity:0;transform:scale(.2)}}', "note.textContent=" + JSON.stringify(helpers[t] || '拖动方块，观察松手结果') + ";" + js);
  }, '在预览内操作方块。触控设备可直接使用手势。');
  const frames = {
    Fade: '50%{opacity:.04}',
    Slide: '0%,100%{transform:translateX(-65px)}50%{transform:translateX(65px)}',
    Scale: '50%{transform:scale(.42)}',
    Rotation: 'to{transform:rotate(360deg)}',
    Bounce: '0%,100%{transform:translateY(42px) scale(1.1,.9)}48%{transform:translateY(-44px) scale(.96,1.04)}',
    Shake: '15%,45%,75%{transform:translateX(-14px)}30%,60%,90%{transform:translateX(14px)}',
    Flip: '50%{transform:perspective(420px) rotateY(180deg)}',
    Morphing: '50%{border-radius:50% 12% 51% 12%;transform:rotate(40deg)}',
    Float: '50%{transform:translateY(-26px)}',
    'Squash & Stretch': '0%,100%{transform:translateY(35px) scale(1.32,.64)}48%{transform:translateY(-35px) scale(.8,1.2)}',
    Orbit: 'from{transform:rotate(0deg) translateX(55px)}to{transform:rotate(360deg) translateX(55px)}',
    Pulse: '50%{transform:scale(1.22);box-shadow:0 0 0 13px #56765726}',
    Elastic: '0%,100%{transform:scale(.6)}22%{transform:scale(1.3)}42%{transform:scale(.85)}60%{transform:scale(1.12)}80%{transform:scale(.98)}',
    Skew: '50%{transform:skewX(29deg)}',
    Overshoot: '0%{transform:translateX(-78px)}70%{transform:translateX(50px)}100%{transform:translateX(30px)}',
    Spring: '0%{transform:translateX(-75px)}45%{transform:translateX(54px)}65%{transform:translateX(24px)}82%{transform:translateX(38px)}100%{transform:translateX(34px)}',
    Yoyo: 'to{transform:translateX(65px)}',
    Loop: '50%{opacity:.25}',
    Keyframes: '0%,100%{transform:translate(-50px,25px)}35%{transform:translate(0,-35px) rotate(90deg)}75%{transform:translate(50px,25px) rotate(180deg)}'
  };
  register('基础动效', Object.keys(frames).concat(['Linear', 'Ease-in', 'Ease-out', 'Ease-in-out', 'Cubic Bézier', 'Tween', 'Stagger', 'Delay', 'Duration']).join('|'), speed, (t, p) => {
    const timing = {
      Linear: 'linear',
      'Ease-in': 'ease-in',
      'Ease-out': 'ease-out',
      'Ease-in-out': 'ease-in-out',
      'Cubic Bézier': 'cubic-bezier(.2,1.6,.65,.8)'
    };
    return view(t === 'Stagger' ? '<div class="row">' + box.repeat(3) + '</div>' : box, '@keyframes effect{' + (frames[t] || '0%{transform:translateX(-65px)}100%{transform:translateX(65px)}') + '}.object{animation:effect ' + p + 's ' + (timing[t] || 'ease-in-out') + ' ' + (t === 'Delay' ? '.8s ' : '') + 'infinite ' + (t === 'Yoyo' || timing[t] ? 'alternate' : 'normal') + '}' + (t === 'Stagger' ? '.object{width:45px;height:45px}.object:nth-child(2){animation-delay:.22s}.object:nth-child(3){animation-delay:.44s}' : ''));
  });
  register('高级动效', 'Kinetic Typography|Typewriter|Staggered Reveal|Split Text|Marquee|Count Up|Text Scramble|SVG Path Animation|Procedural Animation|Gradient Animation', speed, (t, p) => {
    if (t === 'SVG Path Animation') return view('<svg width="220" height="120" viewBox="0 0 220 120"><path d="M12 92Q32 -22 80 64T158 50T210 27" fill="none" stroke="#496e54" stroke-width="7" pathLength="1"/></svg>', 'path{stroke-dasharray:1;animation:draw ' + p + 's infinite alternate}@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}');
    if (t === 'Count Up' || t === 'Text Scramble') return view('<strong id="title"></strong>', '#title{font:700 clamp(24px,8vw,55px) monospace}', "let elapsed=0;onframe=dt=>{elapsed=(elapsed+dt)%(" + p + "*1400);const k=Math.min(1,elapsed/(" + p + "*1000));document.querySelector('#title').textContent=" + (t === 'Count Up' ? "Math.floor(k*1024)" : "'STUDIO'.split('').map((c,i)=>k*7>i+1?c:String.fromCharCode(65+Math.floor(Math.random()*26))).join('')") + "}");
    if (t === 'Procedural Animation') return view('<div class="grass">' + series(18, i => '<i style="--i:' + i + '"></i>') + '</div>', '.grass{display:flex;align-items:end}.grass i{width:7px;margin:2px;height:calc(32px + var(--i)*2px);border-radius:100% 0 0;background:var(--green);transform-origin:bottom;animation:sway ' + p + 's calc(var(--i)*-.14s) infinite alternate}@keyframes sway{from{transform:rotate(-18deg)}to{transform:rotate(28deg)}}');
    if (t === 'Gradient Animation') return view('<div class="swatch"></div>', '.swatch{width:65%;height:100px;border-radius:20px;background:linear-gradient(110deg,#718b71,#e2a26e,#96787e,#718b71);background-size:350%;animation:shift ' + p + 's infinite alternate}@keyframes shift{to{background-position:100%}}');
    let style = {
      Typewriter: '.word{width:6ch;overflow:hidden;border-right:2px solid;animation:type ' + p + 's steps(6) infinite alternate}@keyframes type{from{width:0}to{width:6ch}}',
      Marquee: '.word{animation:mar ' + p + 's linear infinite}@keyframes mar{from{transform:translateX(60vw)}to{transform:translateX(-60vw)}}',
      'Kinetic Typography': '.word{animation:kin ' + p + 's infinite alternate}@keyframes kin{to{transform:scaleX(1.4) skewX(-14deg);letter-spacing:.08em}}'
    };
    return view('<div class="word">' + series(6, i => '<span style="--i:' + i + '">' + 'STUDIO' [i] + '</span>') + '</div>', '.word{font:700 clamp(24px,8vw,54px)/1.3 monospace;white-space:nowrap;color:var(--deep)}' + (style[t] || '.word span{display:inline-block;animation:' + (t === 'Split Text' ? 'jump' : 'reveal') + ' ' + p + 's calc(var(--i)*.12s) infinite alternate}@keyframes jump{to{transform:translateY(-18px) rotate(-9deg)}}@keyframes reveal{0%,20%{opacity:0;transform:translateY(20px)}80%,100%{opacity:1;transform:none}}'));
  });
  register('滚动动画', 'Parallax|Scroll Reveal|Scroll-Driven|Scroll Pinning|Scroll Snap|Sticky Layout|Horizontal Scroll|Scrollytelling', ['段落长度', 90, 190, 5, 130, 'px'], (t, p) => {
    return view('<div class="scroll" tabindex="0">' + (t === 'Scroll-Driven' ? '<b class="meter"></b>' : '') + (t === 'Parallax' ? '<aside>⌁　⌁　⌁</aside>' : '') + series(5, i => '<section><b>' + ('0' + (i + 1)) + '</b><span>' + ['序章', '萌芽', '生长', '盛放', '尾声'][i] + '</span></section>') + '</div>', '.scroll{position:relative;width:min(92%,370px);height:170px;overflow:auto;border-radius:8px;background:#e7ebdc;overscroll-behavior:contain;' + (t === 'Scroll Snap' ? 'scroll-snap-type:y mandatory;' : '') + (t === 'Horizontal Scroll' ? 'display:flex;' : '') + '}section{position:relative;min-height:' + p + 'px;display:flex;gap:15px;align-items:center;justify-content:center;border-bottom:1px solid #87988155;' + (t === 'Horizontal Scroll' ? 'min-width:85%;' : '') + (t === 'Scroll Snap' ? 'scroll-snap-align:start;min-height:170px;' : '') + '}section b{font:38px Georgia;color:var(--green)}section span{font-weight:650}' + (['Sticky Layout', 'Scroll Pinning'].includes(t) ? 'section{display:block;padding:8px 12px;height:230px}section b{position:sticky;top:0;display:block;background:#d4dec9}' : '') + '.meter{position:sticky;display:block;top:0;z-index:2;height:5px;background:var(--red);width:0}aside{position:absolute;left:0;right:0;top:0;height:210px;background:linear-gradient(#adc9bd,#e4c9a3);font:70px Georgia;color:#92ad97;white-space:nowrap}' + (t === 'Scroll Reveal' ? 'section span{opacity:0;transform:translateY(18px);transition:.45s}section.seen span{opacity:1;transform:none}' : ''), "const sc=document.querySelector('.scroll');function scrollDemo(){const progress=sc.scrollTop/(sc.scrollHeight-sc.clientHeight||1);" + (t === 'Scroll-Driven' ? "document.querySelector('.meter').style.width=progress*100+'%'" : t === 'Parallax' ? "document.querySelector('aside').style.transform='translateY('+sc.scrollTop*.72+'px)'" : t === 'Scroll Reveal' ? "sc.querySelectorAll('section').forEach(s=>s.classList.toggle('seen',s.offsetTop<sc.scrollTop+sc.clientHeight-15))" : t === 'Scrollytelling' ? "note.textContent='当前章节 · '+(1+Math.min(4,Math.floor(sc.scrollTop/" + p + ")))" : "") + "}sc.onscroll=scrollDemo;scrollDemo()");
  }, '在画布内滚动，观察滚动位置和画面之间的关系。');
  register('页面转场', 'Page Transition|Shared Element Transition|Blur Transition|Mask Reveal|Paper Tear|Page Curl|Cinematic Transition', speed, (t, p) => {
    const styles = {
      'Page Transition': 'transform:translateX(110%)',
      'Shared Element Transition': 'transform:translate(90px,-18px) scale(1.65)',
      'Blur Transition': 'filter:blur(18px);opacity:0',
      'Mask Reveal': 'clip-path:inset(0 100% 0 0)',
      'Paper Tear': 'clip-path:polygon(0 0,5% 0,0 20%,8% 37%,1% 58%,7% 77%,0 100%,0 100%)',
      'Page Curl': 'transform:perspective(480px) rotateY(-165deg);transform-origin:left;box-shadow:18px 0 20px #26392c66',
      'Cinematic Transition': 'clip-path:inset(49% 0);filter:brightness(.2)'
    };
    const shared = t === 'Shared Element Transition';
    return view('<div class="scene"><div class="back">林 间</div><div class="front">' + (shared ? '✦' : '山 野') + '</div></div>' + button('切换场景'), '.scene{position:relative;overflow:hidden;width:min(86%,310px);height:112px;border-radius:10px;background:#ebc198}.back,.front{position:absolute;inset:0;display:grid;place-items:center;font:29px Georgia,serif}.front{background:#516e5b;color:#fffced;transition:all ' + p + 's}' + (shared ? '.front{inset:auto;left:20%;top:44px;width:46px;height:46px;border-radius:12px}' : '') + '.front.next{' + styles[t] + '}.sample{padding:5px 14px;min-height:32px}', "el.onclick=()=>document.querySelector('.front').classList.toggle('next')");
  }, '点击切换场景，再次点击可反向比较。');
  const canvas = (code) => view('<canvas width="600" height="260"></canvas>', 'canvas{width:100%;height:auto;max-height:205px;object-fit:contain}', "const cv=document.querySelector('canvas'),ctx=cv.getContext('2d');let time=0;onframe=dt=>{time+=dt/1000;ctx.clearRect(0,0,600,260);" + code + "}");
  register('粒子效果', 'Particle System|Confetti|Trail|Speed Lines', ['粒子数量', 8, 120, 1, 52, '个'], (t, p) => canvas("const n=" + p + ";for(let i=0;i<n;i++){let s=(i*.6180339)%1,a=i*2.39996;const k=(time*.5+s)%1;ctx.fillStyle=['#527561','#d29960','#b7664e'][i%3];ctx.globalAlpha=1-k;" + (t === 'Confetti' ? "let x=(i*73+Math.sin(time+i)*13)%600,y=k*290-10;ctx.save();ctx.translate(x,y);ctx.rotate(time+i);ctx.fillRect(-4,-3,9,6);ctx.restore()" : t === 'Trail' ? "let h=time-i*.011;ctx.beginPath();ctx.arc(300+130*Math.sin(h*2),130+56*Math.sin(h*3),Math.max(1,12*(1-i/n)),0,7);ctx.globalAlpha=1-i/n;ctx.fill()" : t === 'Speed Lines' ? "ctx.fillRect(600-k*620,(i*47)%260,20+s*88,2)" : "ctx.beginPath();ctx.arc(300+Math.cos(a)*k*210,130+Math.sin(a)*k*110,2+s*4,0,7);ctx.fill()") + "}ctx.globalAlpha=1;"));
  register('流体效果', 'Liquid Morph|Gooey Effect|Ink Spread', speed, (t, p) => {
    if (t === 'Gooey Effect') return view('<svg width="250" height="125" viewBox="0 0 250 125"><defs><filter id="goo"><feGaussianBlur stdDeviation="7"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter></defs><g filter="url(#goo)" fill="#557a65"><circle cx="95" cy="65" r="34"/><circle class="drop" cx="115" cy="65" r="27"/></g></svg>', '.drop{animation:drift ' + p + 's ease-in-out infinite alternate}@keyframes drift{to{transform:translateX(70px)}}');
    return canvas("const k=" + (t === 'Ink Spread' ? '(time/' + p + ')%1' : '1') + ";ctx.fillStyle='" + (t === 'Ink Spread' ? '#38433d' : '#698c78') + "';ctx.beginPath();for(let i=0;i<=240;i++){const a=i/240*2*Math.PI,r=(78+11*Math.sin(a*3+time*" + (3 / p) + ")+8*Math.sin(5*a-time*" + (2 / p) + ")" + (t === 'Ink Spread' ? '+6*Math.sin(a*33)*Math.sin(a*21)' : '') + ") *k;let x=300+1.4*r*Math.cos(a),y=130+r*Math.sin(a);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y)}ctx.closePath();ctx.fill();");
  });
  register('三维空间', 'Perspective|Orthographic|Isometric|Orbit Camera', ['旋转角度', 0, 90, 1, 30, '°'], (t, p) => {
    return view('<div class="space"><div class="cube">' + series(6, i => '<i>' + ['A', 'B', 'C', 'D', 'E', 'F'][i] + '</i>') + '</div></div>', '.space{' + (t === 'Perspective' || t === 'Orbit Camera' ? 'perspective:380px;' : '') + '}.cube{position:relative;width:66px;height:66px;transform-style:preserve-3d;transform:rotateX(-' + (t === 'Isometric' ? 35.264 : 22) + 'deg) rotateY(' + (t === 'Isometric' ? 45 + p - 30 : p) + 'deg)}.cube i{position:absolute;inset:0;display:grid;place-items:center;border:1px solid #f5eed8;background:#809a80;color:white;font:25px Georgia}.cube i:nth-child(2n){background:#ba8d66}.cube i:nth-child(3n){background:#557765}' + ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)'].map((v, i) => '.cube i:nth-child(' + (i + 1) + '){transform:' + v + ' translateZ(33px)}').join('') + (t === 'Orbit Camera' ? '.cube{animation:orbit 6s linear infinite}@keyframes orbit{from{transform:rotateX(-22deg) rotateY(' + p + 'deg)}to{transform:rotateX(-22deg) rotateY(' + (p + 360) + 'deg)}}' : ''));
  });
  register('着色器', 'Shader|Dithering|Scanline|RGB Split|Noise Animation|Glitch|Displacement Distortion', strength, (t, p) => {
    const variants = {
      Shader: 'float v=sin(13.*length(uv-.5)-time*3.+sin(uv.x*12.+time)*amp*3.);col=mix(dark,light,.5+.5*v);',
      Dithering: 'float steps=4.+amp*10.;vec2 cell=floor(uv*vec2(180.,72.));float noise=fract(sin(dot(cell,vec2(12.9898,78.233)))*43758.5453);col=mix(dark,light,floor((uv.x+noise/steps)*steps)/steps);',
      Scanline: 'col=mix(dark,light,uv.x)*(.9-amp*.45*(.5+.5*cos(gl_FragCoord.y*1.7-time)));',
      'RGB Split': 'float d=amp*.05;col=vec3(disc(uv+vec2(d,0)),disc(uv),disc(uv-vec2(d,0)));',
      'Noise Animation': 'float n=fract(sin(dot(floor(uv*vec2(210.,94.))+floor(time*10.),vec2(21.133,74.71)))*43991.);col=mix(dark,light,n*amp);',
      Glitch: 'uv.x+=step(.88,sin(floor(uv.y*31.)+floor(time*9.)))*sin(time*18.)*.16*amp;col=mix(dark,light,disc(uv));',
      'Displacement Distortion': 'uv.x+=amp*.10*sin(uv.y*19.+time*2.);col=mix(dark,light,.5+.5*cos(uv.x*45.));'
    };
    const frag = 'precision mediump float;uniform float time;varying vec2 uv0;float disc(vec2 p){return 1.-smoothstep(.22,.24,length((p-.5)*vec2(1.8,1.)));}void main(){vec2 uv=uv0;float amp=' + (p / 100).toFixed(2) + ';vec3 dark=vec3(.17,.29,.24),light=vec3(.85,.72,.51),col;' + variants[t] + 'gl_FragColor=vec4(col,1.);}';
    return view('<canvas width="540" height="250"></canvas>', 'canvas{width:min(92%,430px);height:auto;border-radius:10px}', "const cv=document.querySelector('canvas');const gl=cv.getContext('webgl');if(!gl){note.textContent='当前浏览器未提供 WebGL，可展开源码查看片元着色器。'}else{const program=gl.createProgram();function attach(type,source){let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}attach(gl.VERTEX_SHADER,'attribute vec2 pos;varying vec2 uv0;void main(){uv0=pos*.5+.5;gl_Position=vec4(pos,0.,1.);}');attach(gl.FRAGMENT_SHADER," + JSON.stringify(frag) + ");gl.linkProgram(program);gl.useProgram(program);let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);let loc=gl.getAttribLocation(program,'pos');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);let tick=0,u=gl.getUniformLocation(program,'time');onframe=dt=>{tick+=dt/1000;gl.uniform1f(u,tick);gl.drawArrays(gl.TRIANGLES,0,3)}}");
  });
  register('光影', 'Soft Shadow|Hard Shadow|Inner Shadow|Rim Light|Backlight|Glow|Bloom|Point Light|Ambient Light|Vignette|Spotlight Effect|Lens Flare|Bokeh|Depth of Field|Ambient Occlusion', strength, (t, p) => {
    const b = Math.round(p * .45),
      styles = {
        'Soft Shadow': 'box-shadow:5px 12px ' + b + 'px #35443280',
        'Hard Shadow': 'box-shadow:' + b / 2 + 'px ' + b / 2 + 'px #354432',
        'Inner Shadow': 'box-shadow:inset 5px 5px ' + b + 'px #14281f',
        'Rim Light': 'border-right:4px solid #ffe6ae;box-shadow:5px -2px ' + b + 'px #f8d48b',
        'Backlight': 'background:#26392e;box-shadow:0 0 ' + (b + 15) + 'px 16px #f8d48b',
        'Glow': 'background:#e0edb0;box-shadow:0 0 ' + b + 'px #def5a7',
        'Bloom': 'background:#fff9bc;box-shadow:0 0 ' + b + 'px 10px #fff2a1,0 0 ' + (b * 2) + 'px 18px #ebc66a',
        'Point Light': 'background:radial-gradient(circle at 30% 22%,#fff1bf,#7d9d73 ' + p + '%,#344b3e)',
        'Ambient Light': 'background:hsl(130 16% ' + (p * .5 + 18) + '%)',
        'Ambient Occlusion': 'box-shadow:0 15px 7px -7px #203828bb,inset 0 -10px ' + b + 'px #354b3877',
        'Depth of Field': 'box-shadow:75px 0 10px -16px #b1b99c,-74px 0 ' + b + 'px -8px #83947f',
        'Lens Flare': 'background:#fffbd9;width:20px;height:20px;box-shadow:0 0 ' + b + 'px 10px #ffde7c,-40px 17px 2px 4px #d5926155,-76px 35px 2px 13px #aec7a752,44px -22px 2px 7px #b6c77e66',
        'Bokeh': 'width:38px;height:38px;background:#d2bf8e;filter:blur(' + b / 5 + 'px);box-shadow:-80px 15px 3px 10px #90b093,70px -15px 4px 1px #c88e78,32px 42px 3px 5px #a5bd8e',
        'Vignette': 'background:radial-gradient(ellipse,#d9dfb7 10%,#2d4535 ' + (110 - p / 2) + '%);width:65%;height:130px;border-radius:10px',
        'Spotlight Effect': 'width:100%;height:100%;position:absolute;border-radius:0;background:radial-gradient(circle at var(--x,50%) var(--y,50%),#f5dfa2,#3e5445 ' + (p * .6) + '%)'
      };
    return view('<div class="sphere"></div>', '.sphere{width:91px;height:91px;border-radius:50%;background:#8ca688;' + styles[t] + '}' + (['Glow', 'Bloom', 'Rim Light', 'Backlight', 'Lens Flare', 'Bokeh'].includes(t) ? '#stage{background:#293c31}' : ''), t === 'Spotlight Effect' ? "stage.onpointermove=e=>{stage.style.setProperty('--x',e.clientX+'px');stage.style.setProperty('--y',e.clientY+'px')}" : '');
  });
  register('材质纹理', 'Brushed Metal|Carbon Fiber|Wood Grain|Linen|Glossy Plastic|Matte Finish|Metallic|Iridescent Foil|Gold Foil|Emboss|Deboss|Halftone|Frosted Glass|Seamless Texture', ['纹理尺度', 2, 18, 1, 6, 'px'], (t, p) => {
    const g = 'repeating-linear-gradient',
      metal = 'linear-gradient(115deg,#77817b,#edf0e7 34%,#9ca49e 49%,#dde0d6 70%,#757e77)',
      s = p + 'px';
    const styles = {
      'Brushed Metal': 'background:' + g + '(0deg,transparent 0 ' + s + ',#2a302e30 ' + (p + 1) + 'px),' + metal,
      'Carbon Fiber': 'background:repeating-conic-gradient(#303835 0 25%,#505854 0 50%) 0 0 / ' + p * 2 + 'px ' + p + 'px',
      'Wood Grain': 'background:repeating-radial-gradient(ellipse at 0 190%,#b1835b 0 ' + s + ',#836245 ' + (p + 2) + 'px,#c09569 ' + (p + 5) + 'px)',
      'Linen': 'background:' + g + '(90deg,transparent 0 ' + s + ',#a3956e88 ' + (p + 1) + 'px),' + g + '(0deg,#cabe9e 0 ' + s + ',#dcd2b3 ' + (p + 1) + 'px)',
      'Glossy Plastic': 'background:radial-gradient(ellipse at 35% 18%,white,#b6cdb0 ' + (p * 2) + '%,#588166 46%,#405b4b)',
      'Matte Finish': 'background:hsl(145 12% ' + (28 + p) + '%);box-shadow:0 5px 12px #26352820',
      'Metallic': 'background:' + metal + ';background-size:' + (100 + p * 4) + '%',
      'Iridescent Foil': 'background:linear-gradient(' + (100 + p * 3) + 'deg,#d7c2b9,#9bbfc0,#e8d2a6,#bd9cc4,#b3d9ba)',
      'Gold Foil': 'background:conic-gradient(from ' + p * 4 + 'deg at 26% 18%,#d4ae53,#ffeb9a,#a27e32,#ebc15e,#d4ae53)',
      'Emboss': 'background:#b4b699;color:#a4a88d;text-shadow:1px 1px #f7f3d4,-1px -1px #55634d;box-shadow:' + s + ' ' + s + ' 12px #99a28d',
      'Deboss': 'background:#b4b699;color:#9da384;text-shadow:1px 1px #e2e4c6;box-shadow:inset ' + s + ' ' + s + ' 12px #78816c',
      'Halftone': 'background:radial-gradient(#56715e 29%,transparent 32%) 0 0 / ' + s + ' ' + s + ' #dcdcc7',
      'Frosted Glass': 'background:#fff5;backdrop-filter:blur(' + s + ');border:1px solid #fff8',
      'Seamless Texture': 'background:repeating-conic-gradient(#b3bea0 0 25%,#d1d6bd 0 50%) 0 0 / ' + p * 3 + 'px ' + p * 3 + 'px'
    };
    return view('<div class="material">Aa</div>', '.material{width:min(76%,260px);height:116px;display:grid;place-items:center;border-radius:13px;font:52px Georgia;color:#293d31;' + styles[t] + '}' + (t === 'Frosted Glass' ? '#stage{background:repeating-linear-gradient(37deg,#adc1a3 0 24px,#d6ae8f 24px 49px)}' : ''));
  });
  register('游戏相机', 'Camera Follow|Camera Smoothing|Dolly|FOV|Top-Down|Side-Scrolling|Day-Night Cycle', ['镜头参数', 10, 100, 1, 50, '%'], (t, p) => {
    if (t === 'Top-Down') return canvas("const s=" + (10 + p / 4) + ";for(let y=0;y<260;y+=s)for(let x=0;x<600;x+=s){ctx.fillStyle=(x/s|0)%5===(y/s|0)%4?'#8ba389':'#c1cdb2';ctx.fillRect(x+1,y+1,s-2,s-2)}ctx.fillStyle='#ac6446';ctx.beginPath();ctx.arc(300+120*Math.sin(time),130+52*Math.cos(time*.8),9,0,7);ctx.fill()");
    if (t === 'Dolly' || t === 'FOV') return canvas("ctx.fillStyle='#cbd7c4';ctx.fillRect(0,0,600,260);ctx.strokeStyle='#607c66';const f=" + (t === 'FOV' ? (330 - p * 2.4) : 190) + ";for(let i=0;i<13;i++){let z=1+(i*2" + (t === 'Dolly' ? '-time*' + (p * .03) : '') + "%26+26)%26;let w=f*2/z,h=f/z;ctx.strokeRect(300-w,130-h,w*2,h*2)}");
    return canvas("const hero=320+time*" + (35 + p * .7) + "+90*Math.sin(time*1.8),cam=" + (t === 'Camera Smoothing' ? "(window.cameraPos??=hero-230);window.cameraPos+=(hero-230-window.cameraPos)*(1-Math.exp(-dt/" + (50 + p * 8) + "));" : t === 'Camera Follow' ? 'hero-230;' : 'time*' + (35 + p * .7) + ';') + "const offset=" + (t === 'Camera Smoothing' ? 'window.cameraPos' : 'cam') + ";ctx.fillStyle=" + (t === 'Day-Night Cycle' ? "'hsl(150 18% '+(46+27*Math.cos(time/(1+" + p + "/20)))+'%)'" : "'#d7e1cf'") + ";ctx.fillRect(0,0,600,260);for(let i=-1;i<10;i++){let x=i*85-offset%85;ctx.fillStyle='#a4b99d';ctx.beginPath();ctx.moveTo(x,206);ctx.lineTo(x+35,94);ctx.lineTo(x+90,206);ctx.fill()}ctx.fillStyle='#607963';ctx.fillRect(0,205,600,55);ctx.fillStyle='#aa634b';ctx.fillRect(hero-offset-8,174+Math.sin(time*8)*3,16,31);ctx.fillStyle='#ead6a8';ctx.beginPath();ctx.arc(hero-offset,168+Math.sin(time*8)*3,9,0,7);ctx.fill()");
  });
  register('游戏手感', 'Hit Stop|Screen Shake|Knockback|Hit Flash|Damage Number|Combo Counter|Recoil|Chain Reaction', strength, (t, p) => {
    const styles = {
      'Screen Shake': '0%,100%{transform:none}20%,60%{transform:translate(-' + p / 6 + 'px,4px)}40%,80%{transform:translate(' + p / 7 + 'px,-3px)}',
      'Knockback': '28%{transform:translateX(' + p + 'px) rotate(14deg)}',
      'Recoil': '22%{transform:translateX(-' + p / 2 + 'px) rotate(-12deg)}',
      'Hit Flash': '20%,48%{filter:brightness(4)}',
      'Damage Number': '0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-' + p + 'px)}',
      'Hit Stop': '0%{transform:translateX(-65px)}30%,' + (38 + p * .44) + '%{transform:translateX(0)}100%{transform:translateX(22px)}',
      'Chain Reaction': '50%{transform:scale(1.45);background:var(--red)}',
      'Combo Counter': '50%{transform:scale(1.3)}'
    };
    let js = "let last=0;el.onclick=()=>{document.querySelectorAll('.target').forEach((n,i)=>{n.style.animation='none';void n.offsetWidth;n.style.animation='hit .65s '+i*.13+'s both'});" + (t === 'Combo Counter' ? "count=performance.now()-last<" + (350 + p * 12) + "?count+1:1;last=performance.now();document.querySelector('.target').textContent=count+' 连击'" : "") + "};";
    return view('<div class="row">' + series(t === 'Chain Reaction' ? 4 : 1, () => '<div class="target">' + (t === 'Damage Number' ? '−24' : t === 'Combo Counter' ? '0 连击' : '◆') + '</div>') + '</div>' + button('触发动作'), '.target{min-width:52px;height:52px;padding:8px;background:var(--green);color:var(--paper);display:grid;place-items:center;border-radius:12px;font-weight:750}.row{margin-top:10px}.sample{min-height:32px;padding:6px 14px}@keyframes hit{' + styles[t] + '}' + (t === 'Damage Number' ? '.target{background:transparent;color:var(--red);opacity:0;font-size:25px}' : ''), js);
  }, '触发一次或连续触发，比较命中时的反馈。');
  register('角色动画', 'Walk Cycle|Idle Animation|Anticipation|Skeletal Animation|Secondary Motion|Inverse Kinematics|Animation Blend', speed, (t, p) => canvas("const phase=time*6.283/" + p + ",idle=" + (t === 'Idle Animation' ? 'true' : 'false') + ",bend=" + (t === 'Anticipation' ? 'Math.max(0,Math.sin(phase))*18-Math.pow(Math.max(0,-Math.sin(phase)),3)*34' : '0') + ",gait=" + (t === 'Animation Blend' ? '(.5+.5*Math.sin(time*.8))' : t === 'Idle Animation' ? '0.02' : '1') + ";const hip=[300,147+bend+Math.cos(phase*2)*3*gait],shoulder=[300,hip[1]-40],head=[300,shoulder[1]-18];function limb(a,b,c,color){ctx.strokeStyle=color;ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.stroke()}for(let j=0;j<2;j++){let s=Math.sin(phase+j*Math.PI)*gait;const foot=[hip[0]+s*29,203-Math.max(0,Math.cos(phase+j*Math.PI))*18*gait];let mid=[hip[0]+s*12+9,hip[1]+26];" + (t === 'Inverse Kinematics' ? "const dx=foot[0]-hip[0],dy=foot[1]-hip[1],d=Math.min(63,Math.hypot(dx,dy)),a=Math.atan2(dy,dx)-Math.acos(d/64);mid=[hip[0]+32*Math.cos(a),hip[1]+32*Math.sin(a)];" : "") + "limb(hip,mid,foot,j?'#526d58':'#90a58c');limb(shoulder,[300-s*10-3,shoulder[1]+21],[300-s*24,shoulder[1]+32],j?'#526d58':'#99ae94')}limb(hip,shoulder,shoulder,'#466452');ctx.fillStyle='#b67755';ctx.beginPath();ctx.arc(...head,14,0,7);ctx.fill();" + (t === 'Secondary Motion' ? "limb(shoulder,[284,shoulder[1]+9],[270+Math.sin(phase-.9)*12,shoulder[1]+27],'#c09260');" : "") + "ctx.fillStyle='#7e907c';ctx.fillRect(210,209,180,2)"));
  register('奖励反馈', 'Reward Burst|Coin Fly|Floating Text|Achievement', ['反馈时长', 0.4, 2.2, 0.1, 1, '秒'], (t, p) => {
    const content = t === 'Reward Burst' ? series(18, i => '<i style="--ang:' + i * 20 + 'deg">✦</i>') : t === 'Coin Fly' ? series(5, i => '<i style="--delay:' + i * .06 + 's">●</i>') : t === 'Achievement' ? '<b>✦　获得成就</b>' : '<b>经验 +50</b>';
    return view('<div class="rewards">' + content + '</div>' + button('领取奖励') + (t === 'Coin Fly' ? '<span class="wallet">钱包　0</span>' : ''), '.rewards{position:absolute;left:50%;top:51%;pointer-events:none}.rewards>*{position:absolute;color:#a9702a;white-space:nowrap;opacity:0;font-style:normal}.wallet{position:absolute;right:8%;top:18%;background:#f3ddb1;padding:4px 9px;border-radius:20px}.run>*{animation:reward ' + p + 's var(--delay,0s) ease-out both}@keyframes reward{0%{opacity:0}15%{opacity:1}80%{opacity:1}100%{opacity:0;transform:' + (t === 'Reward Burst' ? 'rotate(var(--ang)) translateX(82px) rotate(calc(-1 * var(--ang)))' : t === 'Coin Fly' ? 'translate(33vw,-29vh)' : t === 'Achievement' ? 'translate(-50%,-63px) scale(1.1)' : 'translate(-50%,-65px)') + '}}', "const rewards=document.querySelector('.rewards');el.onclick=()=>{rewards.classList.remove('run');void rewards.offsetWidth;rewards.classList.add('run');" + (t === 'Coin Fly' ? "el.disabled=true;setTimeout(()=>{document.querySelector('.wallet').textContent='钱包　'+(count+=5);el.disabled=false}," + (p * 1000 + 250) + ")" : "") + "}");
  }, '点击领取，观察奖励从触发到结束的路径。');
  register('音效', 'UI Click|SFX|Reward Jingle|Stinger|Rising Pitch|Pitch Variation|Spatial Audio|Sonification|Audio Layering', ['音量', 0, 65, 1, 25, '%'], (t, p) => {
    let notes = {
      'UI Click': [
        [850, 0, .045]
      ],
      SFX: [
        [196, 0, .15],
        [98, .04, .17]
      ],
      'Reward Jingle': [
        [523, 0, .14],
        [659, .12, .14],
        [784, .24, .14],
        [1047, .36, .22]
      ],
      Stinger: [
        [392, 0, .22],
        [494, .17, .18],
        [587, .34, .32]
      ],
      'Audio Layering': [
        [130, 0, .32],
        [520, .035, .14],
        [1040, .065, .09]
      ]
    };
    return view('<div class="sound"><div class="bars">' + series(14, i => '<i style="--h:' + (12 + Math.abs(Math.sin(i * 3.73)) * 29) + 'px;--i:' + i + '"></i>') + '</div>' + button('试听音效　▷') + '</div>', '.sound{text-align:center}.bars{height:50px;display:flex;align-items:center;justify-content:center;gap:4px}.bars i{width:4px;height:var(--h);border-radius:9px;background:var(--green);opacity:.55}.active i{animation:bar .34s calc(var(--i)*.02s) 2 alternate}@keyframes bar{50%{transform:scaleY(.25)}}', "let ac;el.onclick=async()=>{if(!(window.AudioContext||window.webkitAudioContext)){note.textContent='此环境未提供 Web Audio';return}ac=ac||new (window.AudioContext||window.webkitAudioContext)();await ac.resume();count++;const list=" + (notes[t] ? JSON.stringify(notes[t]) : t === 'Rising Pitch' || t === 'Sonification' ? '[[260*Math.pow(2,((count-1)%9)/8),0,.22]]' : t === 'Pitch Variation' ? '[[360+Math.random()*120,0,.16]]' : '[[360,0,.25]]') + ";for(const [f,d,l] of list){let osc=ac.createOscillator(),amp=ac.createGain(),start=ac.currentTime+d;osc.frequency.value=f;osc.type=" + JSON.stringify(t === 'UI Click' ? 'triangle' : 'sine') + ";amp.gain.setValueAtTime(.00001,start);amp.gain.linearRampToValueAtTime(" + p / 200 + ",start+.01);amp.gain.exponentialRampToValueAtTime(.00001,start+l);osc.connect(amp);" + (t === 'Spatial Audio' ? "if(ac.createStereoPanner){const pan=ac.createStereoPanner();pan.pan.value=count%2?-.9:.9;amp.connect(pan).connect(ac.destination)}else amp.connect(ac.destination)" : "amp.connect(ac.destination)") + ";osc.start(start);osc.stop(start+l+.01)}const bars=document.querySelector('.bars');bars.classList.remove('active');void bars.offsetWidth;bars.classList.add('active');note.textContent=" + (t === 'Spatial Audio' ? "count%2?'左声道':'右声道'" : t === 'Sonification' ? "'数值 '+((count-1)%9+1)+' / 9'" : "'已试听 · '+count") + "};window.onLabPause=paused=>{if(ac&&paused)ac.suspend()}");
  }, '点击试听。音高、声像和节奏可通过连续试听比较。');
  register('字体排版', 'Serif|Sans Serif|Monospace|Display Font|Script Font|Font Weight|Font Size|Letter Spacing|Line Height|Tracking|Typography Scale|Oversized Typography|Outline Typography|Gradient Text|Text Stroke|Drop Cap|Vertical Typography|Tabular Numerals|Font Pairing|Fluid Type with clamp()|Balanced Wrapping', ['排版参数', 1, 10, 1, 5, '级'], (t, p) => {
    const styles = {
      'Serif': 'font-family:Georgia,serif',
      'Sans Serif': 'font-family:Arial,sans-serif',
      'Monospace': 'font-family:monospace',
      'Display Font': 'font-family:Impact,fantasy;font-weight:900',
      'Script Font': 'font-family:"Segoe Script","Brush Script MT",cursive',
      'Font Weight': 'font-weight:' + p * 100,
      'Font Size': 'font-size:' + (20 + p * 5) + 'px',
      'Letter Spacing': 'letter-spacing:' + p + 'px',
      'Line Height': 'font-size:23px;line-height:' + (1 + p * .12),
      'Tracking': 'letter-spacing:' + p * .1 + 'em',
      'Oversized Typography': 'font-size:clamp(36px,' + (5 + p) + 'vw,98px)',
      'Outline Typography': 'color:transparent;-webkit-text-stroke:' + Math.max(.5, p * .22) + 'px var(--deep)',
      'Gradient Text': 'background:linear-gradient(' + (p * 18) + 'deg,#294c3b,#b65b3e);background-clip:text;color:transparent',
      'Text Stroke': 'color:#d3ddc3;-webkit-text-stroke:' + p * .22 + 'px var(--deep)',
      'Vertical Typography': 'writing-mode:vertical-rl;font-size:' + (16 + p) + 'px;letter-spacing:.16em',
      'Tabular Numerals': 'font-family:Arial,sans-serif;font-variant-numeric:tabular-nums',
      'Fluid Type with clamp()': 'font-size:clamp(20px,' + (p + 2) + 'vw,72px)',
      'Balanced Wrapping': 'width:' + (150 + p * 8) + 'px;text-wrap:balance;font:600 24px/1.3 Georgia,serif'
    };
    const words = {
      'Vertical Typography': '山色入窗',
      'Line Height': 'Letters in bloom<br>文字的呼吸',
      'Drop Cap': 'Studio notes. A field guide to quiet forms and the rhythm of a printed page.',
      'Font Pairing': 'Field Notes<small>观察笔记 · 文字与形态</small>',
      'Typography Scale': 'Field Notes<small>Type studies</small><em>观察笔记</em>',
      'Tabular Numerals': '19:08:31',
      'Balanced Wrapping': 'A field guide to the art of type'
    };
    return view('<div class="type">' + (words[t] || 'Aa Studio') + '</div>', '.type{font:' + (25 + p * 3) + 'px/1.15 Georgia,serif;color:var(--deep);' + (styles[t] || '') + '}.type small,.type em{display:block;font:500 ' + (t === 'Typography Scale' ? 12 + p * 2 : 12 + p) + 'px/1.7 system-ui,sans-serif}.type em{font-size:' + (8 + p) + 'px}' + (t === 'Drop Cap' ? '.type{max-width:270px;font:18px/1.5 Georgia}.type:first-letter{float:left;font-size:' + (45 + p * 6) + 'px;line-height:.84;margin:4px 6px 0 0}' : ''), t === 'Tabular Numerals' ? "let elapsed=0;onframe=dt=>{elapsed+=dt;document.querySelector('.type').textContent='19:08:'+String((31+Math.floor(elapsed/300))%60).padStart(2,'0')}" : '');
  });
  register('色彩', 'Monochromatic|Analogous|Complementary|Triadic|Morandi|Macaron|Earth Tones|Traditional Chinese Colors|Dark Tech|Black & Gold|Cyberpunk Palette|Dopamine Colors|Hue|Saturation|Lightness|Opacity|Accent Color|Primary Color|Secondary Color|Semantic Color|Linear Gradient|Radial Gradient|Conic Gradient|Mesh Gradient|Contrast|60-30-10 Rule|OKLCH|Blend Mode', ['色彩参数', 0, 100, 1, 45, '%'], (t, p) => {
    const h = Math.round(p * 3.6),
      color = (off, sat, light) => 'hsl(' + ((h + off) % 360) + ' ' + sat + '% ' + light + '%)';
    const preset = {
      'Morandi': [10, 21, 37, 59],
      'Macaron': [65, 82, 110, 77],
      'Earth Tones': [28, 26, 34, 42],
      'Traditional Chinese Colors': [346, 48, 54, 38],
      'Dark Tech': [170, 75, 25, 30],
      'Black & Gold': [45, 65, 3, 30],
      'Cyberpunk Palette': [280, 90, 64, 51],
      'Dopamine Colors': [20, 91, 85, 56]
    };
    let colors = [],
      html = '',
      css = '';
    if (preset[t]) {
      const [base, sat, step, l] = preset[t];
      colors = Array.from({
        length: 4
      }, (_, i) => 'hsl(' + ((base + i * step + (p - 45) * .25) % 360) + ' ' + sat + '% ' + (t === 'Black & Gold' ? [9, 17, 47, 68][i] : l + i * 3) + '%)')
    } else colors = Array.from({
      length: t === 'Triadic' || t === '60-30-10 Rule' ? 3 : 4
    }, (_, i) => t === 'OKLCH' ? 'oklch(' + (40 + i * 12) + '% 0.12 ' + h + ')' : t === 'Opacity' ? 'hsl(' + h + ' 55% 35% / ' + Math.min(1, (p + i * 16) / 100) + ')' : t === 'Saturation' ? color(0, Math.min(100, p + i * 12), 52) : t === 'Lightness' ? color(0, 48, 14 + Math.min(82, p * .45 + i * 13)) : t === 'Hue' ? color(i * 25, 60, 50) : t === 'Analogous' ? color(i * 22, 52, 57) : t === 'Complementary' ? color(i < 2 ? 0 : 180, 54, 40 + (i % 2) * 24) : t === 'Triadic' ? color(i * 120, 54, 55) : color(0, 32, 30 + i * 15));
    if (t === 'Semantic Color') colors = ['#557b5c', '#bb8d47', '#b35342', '#527e96'].map(c => 'color-mix(in srgb,' + c + ' ' + (55 + p * .45) + '%,white)');
    if (['Accent Color', 'Primary Color', 'Secondary Color', '60-30-10 Rule'].includes(t)) {
      colors = [color(0, 20, 76), color(25, 26, 48), color(155, 60, 49)];
      css = '.swatches i:nth-child(1){flex:6}.swatches i:nth-child(2){flex:3}.swatches i:nth-child(3){flex:1}';
      if (t === 'Primary Color') colors[0] = color(0, 56, 52);
      if (t === 'Secondary Color') colors[1] = color(0, 52, 58)
    }
    if (t === 'Blend Mode') {
      html = '<div class="mix"><b></b><b></b></div>';
      css = '.mix{position:relative;isolation:isolate;width:170px;height:105px}.mix b{position:absolute;width:99px;height:99px;border-radius:50%;background:#cc8a6e}.mix b+b{left:' + p * .8 + 'px;background:#98bca0;mix-blend-mode:multiply}'
    } else if (t === 'Contrast') {
      html = '<b class="contrast">阅读 Aa</b>';
      css = '.contrast{background:hsl(75 20% 89%);color:hsl(138 16% ' + (85 - p * .75) + '%);padding:22px 40px;font-size:29px}'
    } else if (t.includes('Gradient')) {
      let fill = t === 'Linear Gradient' ? 'linear-gradient(' + h + 'deg,' + colors[0] + ',' + color(100, 55, 75) + ')' : t === 'Radial Gradient' ? 'radial-gradient(circle at ' + p + '% 50%,' + color(45, 70, 83) + ',' + colors[0] + ')' : t === 'Conic Gradient' ? 'conic-gradient(from ' + h + 'deg,' + [0, 90, 180, 270, 360].map(v => color(v, 66, 56)).join(',') + ')' : 'radial-gradient(at ' + p + '% 25%,#c68b71,transparent 65%),radial-gradient(at 78% 64%,#b5cba9,transparent 62%),#899d9b';
      html = '<div class="field"></div>';
      css = '.field{width:68%;height:118px;border-radius:12px;background:' + fill + '}'
    } else html = '<div class="swatches">' + colors.map((c, i) => '<i style="background:' + c + '"><b>' + (t === 'Semantic Color' ? ['成功', '注意', '错误', '信息'][i] : t === '60-30-10 Rule' ? ['60', '30', '10'][i] : '0' + (i + 1)) + '</b></i>').join('') + '</div>';
    return view(html, '.swatches{display:flex;width:min(88%,380px);height:108px;border-radius:10px;overflow:hidden}.swatches i{flex:1;display:flex;align-items:end;justify-content:center}.swatches b{background:#fff9;padding:2px 5px;margin:6px;font:11px monospace;color:#293a30}' + css);
  });
  const catalog = new Map();
  for (const group of groups)
    for (const term of group.terms) catalog.set(term, group);
  const dictionary = new Map((window.TERMS || []).map(term => [term.en, term]));
  const titleOf = t => dictionary.get(t)?.zh || t;
  const esc = v => String(v).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  } [c]));
  const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function documentFor(group, term, value, paused) {
    const d = group.render(term, value);
    return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(titleOf(term)) + '</title><style>' + base + d.css + '</style><body><main id="stage">' + d.html + '<output id="note" aria-live="polite"></output></main><script>\nconst stage=document.querySelector("#stage"),note=document.querySelector("#note"),el=document.querySelector(".sample");let count=0,onframe=null,paused=' + Boolean(paused) + ';\n' + d.script + '\nfunction playback(value){paused=value;document.getAnimations().forEach(a=>paused?a.pause():a.play());stage.inert=paused;if(window.onLabPause)window.onLabPause(value)}\nlet previousFrameTime=0;function frame(now){if(!paused&&onframe)onframe(previousFrameTime?Math.min(65,now-previousFrameTime):0);previousFrameTime=now;requestAnimationFrame(frame)}if(onframe){onframe(0);requestAnimationFrame(frame)}playback(paused);window.addEventListener("message",e=>{if(e.source===parent&&e.data?.type==="atlas-lab-playback")playback(!!e.data.paused)});\n<\/script></body></html>';
  }
  let active = null;

  function destroy() {
    if (active) {
      active.replaceChildren();
      active = null
    }
  }

  function mount(host, requested) {
    if (typeof host === 'string') host = document.querySelector(host);
    if (!host) return;
    destroy();
    active = host;
    let term = catalog.has(requested) ? requested : 'Bento Grid',
      group = catalog.get(term),
      value = group.parameter[4],
      paused = !!reduced();
    host.innerHTML = '<div class="lab-workbench"><aside class="lab-library"><h2>实验分类</h2><div class="lab-group-list"></div></aside><section class="lab-desk"><div class="lab-selector"><label>选择实验<select class="lab-terms"></select></label><span class="lab-count"></span></div><div class="lab-title"><h2></h2><span></span></div><p class="lab-description"></p><iframe class="lab-frame" sandbox="allow-scripts" title="互动实验预览"></iframe><p class="lab-hint"></p><div class="lab-controls"><div class="lab-transport"><button type="button" class="lab-play"></button><button type="button" class="lab-reset">↺ 重置</button></div><label class="lab-param"><span></span><input type="range"><output></output></label></div><div class="lab-prompt-row"><button type="button" class="lab-prompt">复制 AI 提示词</button><output class="lab-prompt-status" aria-live="polite"></output></div><details class="lab-source"><summary>查看示例代码</summary><div><button type="button" class="lab-copy">复制 HTML</button><output class="lab-status" aria-live="polite"></output></div><pre tabindex="0"></pre></details></section></div>';
    const $ = q => host.querySelector(q);
    const list = $('.lab-group-list'),
      select = $('.lab-terms'),
      frame = $('.lab-frame'),
      range = $('.lab-param input'),
      play = $('.lab-play'),
      details = $('.lab-source');
    let source = '';

    function syncPlay() {
      play.textContent = paused ? '▷ 继续' : 'Ⅱ 暂停';
      play.setAttribute('aria-pressed', String(paused));
      frame.contentWindow?.postMessage({
        type: 'atlas-lab-playback',
        paused
      }, '*')
    }

    function render() {
      source = documentFor(group, term, value, false);
      frame.srcdoc = paused ? documentFor(group, term, value, true) : source;
      frame.title = titleOf(term) + '互动预览';
      $('.lab-param output').textContent = value + ' ' + group.parameter[5];
      $('.lab-source pre').textContent = details.open ? source : '';
      $('.lab-status').textContent = '';
      $('.lab-prompt-status').textContent = '';
      syncPlay();
    }

    function choose(g, t) {
      group = g;
      term = t;
      value = g.parameter[4];
      paused = !!reduced();
      list.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', String(groups[i] === g)));
      select.replaceChildren(...g.terms.map(name => new Option(titleOf(name) + ' · ' + name, name)));
      select.value = term;
      $('.lab-count').textContent = g.terms.length + ' 个实验';
      $('.lab-title h2').textContent = titleOf(term);
      $('.lab-title span').textContent = term;
      const entry = dictionary.get(term);
      $('.lab-description').textContent = entry?.desc || '';
      const scope = {
        '流体效果': '本例通过轮廓变化或图形滤镜演示流动外观。真实液体的压力、黏度和碰撞需要流体求解器。',
        '光影': '本例用二维合成比较光影的视觉线索。真实场景中的遮挡和光线传输需要三维渲染器。',
        '材质纹理': '本例用 CSS 纹样和高光说明表面特征。真实材质还涉及贴图、入射光与观察方向。',
        '游戏相机': '本例在局部场景中展示投影或跟随参数的变化。完整关卡还需要处理碰撞和遮挡。'
      };
      $('.lab-hint').textContent = [g.hint || '调节下方参数，比较预览效果。', scope[g.label]].filter(Boolean).join(' ');
      if (['光影', '材质纹理'].includes(g.label) && window.ONLINE_EXAMPLES?.PBR) {
        const link = document.createElement('a');
        link.className = 'source'; link.href = window.ONLINE_EXAMPLES.PBR.url; link.target = '_blank'; link.rel = 'noopener';
        link.textContent = ' 查看 Three.js 物理渲染实例 ↗';
        $('.lab-hint').append(link);
      }
      const [label, min, max, step] = g.parameter;
      $('.lab-param span').textContent = label;
      Object.assign(range, {
        min,
        max,
        step,
        value
      });
      range.setAttribute('aria-label', label);
      render();
    }
    groups.forEach(g => {
      let b = document.createElement('button');
      b.type = 'button';
      b.textContent = g.label;
      b.onclick = () => choose(g, g.terms[0]);
      list.append(b)
    });
    select.onchange = () => choose(group, select.value);
    range.oninput = () => {
      value = Number(range.value);
      render()
    };
    play.onclick = () => {
      paused = !paused;
      syncPlay()
    };
    frame.onload = syncPlay;
    $('.lab-reset').onclick = () => choose(group, term);
    details.ontoggle = () => {
      $('.lab-source pre').textContent = details.open ? source : ''
    };
    async function copyText(text, status) {
      let ok = false;
      try {
        await navigator.clipboard.writeText(text);
        ok = true
      } catch {
        const n = document.createElement('textarea');
        n.value = text;
        host.append(n);
        n.select();
        try {
          ok = document.execCommand('copy')
        } catch {} finally {
          n.remove()
        }
      }
      status.textContent = ok ? '已复制' : '复制未成功，请手动选择文本。';
      if (!ok) {
        const n = document.createElement('textarea');
        n.value = text;
        status.append(n);
        n.select()
      }
    }
    $('.lab-copy').onclick = () => copyText(source, $('.lab-status'));
    $('.lab-prompt').onclick = () => {
      const info = dictionary.get(term);
      const text = (info?.prompt || ('实现' + titleOf(term) + '（' + term + '）。')) + '\n实验参数：' + group.parameter[0] + ' ' + value + ' ' + group.parameter[5] + '。请给出可操作的示例和验证方法。';
      copyText(text, $('.lab-prompt-status'));
    };
    choose(group, term);
  }
  window.Lab = {
    mount,
    supports: term => catalog.has(term),
    destroy
  };
})();
