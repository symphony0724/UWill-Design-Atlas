/* Standalone CSS experiments. Resizing uses an actual containing block. */
(() => {
  const layouts = {
    'Subgrid': ['改变卡片宽度，观察两列的价格与按钮保持对齐。',
      '<div class="products"><section><b>桌面阅读灯</b><span>可调光的长臂阅读灯，适合在工作台精细作业。</span><strong>¥ 380</strong><details><summary>规格</summary>可调节灯臂</details></section><section><b>小夜灯</b><span>暖色光</span><strong>¥ 90</strong><details><summary>规格</summary>暖白灯珠</details></section></div>',
      '.products{display:grid;grid-template-columns:1fr 1fr;gap:8px}.products section{display:grid;grid-template-rows:subgrid;grid-row:span 4;background:#efe5d3;padding:8px}'
    ],
    'CSS Grid': ['调节容器宽度，观察网格列数自动变化。', 'grid', '.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:6px}'],
    'Flexbox': ['调节容器宽度，观察同一行的项目换行与分配空间。', 'grid', '.tiles{display:flex;flex-wrap:wrap;gap:6px}.tiles span{flex:1 1 65px}'],
    'Fluid Layout': ['以百分比分配列宽，拖动检查两栏比例。', 'pair', '.tiles{display:grid;grid-template-columns:35% 65%}'],
    'Breakpoint': ['跨过 300px 边界时切换双栏。', 'pair', '@container(min-width:300px){.tiles{display:grid;grid-template-columns:1fr 2fr}}'],
    'Mobile First': ['从单列开始，空间足够时再启用三栏。', 'grid', '@container(min-width:300px){.tiles{display:grid;grid-template-columns:repeat(3,1fr)}}'],
    'Container Query': ['调节卡片容器宽度。目标组件响应自身的可用空间。', 'pair', '@container(min-width:290px){.tiles{display:flex}.tiles span{flex:1}.tiles span:first-child{background:#485e54;color:white}}'],
    'Responsive Design': ['缩放容器，比较弹性列与折行效果。', 'grid', '.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,85px),1fr))}'],
    'Modular Layout': ['相同尺寸的模块按可用宽度重排。', 'grid', '.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:6px}.tiles span{aspect-ratio:1}'],
    'Visual Hierarchy': ['调整版心，观察标题、摘要与注释的阅读顺序。', '<article><small>建筑与空间</small><h1>一张桌子的尺度</h1><p>比例与材料决定家具如何融入房间。</p><small>设计札记 · 阅读约 2 分钟</small></article>', 'article h1{font-size:clamp(21px,8cqw,40px);line-height:1.1;margin:10px 0}article small{color:#766953}'],
    'Full-Bleed': ['调整版心宽度。作品横跨容器边界，正文保留缩进。', '<article><h3>作品手记</h3><img src="assets/kenney/pixel-platformer-1.png" alt="Pixel Platformer 横版关卡素材示例"><p>Kenney · Pixel Platformer</p></article>', 'article img{width:100%;max-height:130px;object-fit:cover}article h3,article p{margin:8px 20px}'],
    'Hero Section': ['改变首屏宽度，比较主标题、作品和行动入口。', '<article class="hero-sample"><b>Pixel Platformer</b><p>Kenney 横版平台游戏素材</p><details><summary>查看作品</summary><img src="assets/kenney/pixel-platformer-1.png" width="150" alt="Pixel Platformer 横版关卡素材示例"></details></article>', '.hero-sample{padding:18px;background:#232922;color:#fff}.hero-sample b{font-size:10cqw}.hero-sample a{color:#eed2a8}'],
    'Progressive Disclosure': ['展开条目，按需阅读附加细节。', '<details><summary>版画的套印过程</summary><p>先印主要轮廓，再依次叠印各个色版。</p></details>', 'details{padding:12px;border:1px solid #9b987f}summary{cursor:pointer}'],
    'Scroll Chaining': ['先滚动内层，再比较到达边界时外层的行为。', '<label><input type="checkbox" onchange="this.closest(\'label\').nextElementSibling.style.overscrollBehavior=this.checked?\'contain\':\'auto\'"> 阻止滚动传递</label><div class="nested">' + Array.from({
      length: 14
    }, (_, i) => '<p>内层记录 ' + (i + 1) + '</p>').join('') + '</div><p style="height:200px">外层滚动区域</p>', '.nested{overflow:auto;height:95px;border:1px solid #a78d72;padding:0 8px}'],
    'Rule of Thirds': ['勾选辅助线，在原作上比较主体与三分线的位置。', '<label><input type="checkbox" checked onchange="this.closest(\'label\').nextElementSibling.classList.toggle(\'lines\',this.checked)"> 三分辅助线</label><div class="photo"><img src="assets/kenney/pixel-platformer-1.png" alt="Pixel Platformer 横版关卡素材示例"></div>', '.photo{position:relative}.photo img{width:100%;display:block}.lines:after{content:"";position:absolute;inset:0;background:linear-gradient(to right,transparent 33%,white 33% 33.5%,transparent 33.5% 66%,white 66% 66.5%,transparent 66.5%),linear-gradient(to bottom,transparent 33%,white 33% 33.5%,transparent 33.5% 66%,white 66% 66.5%,transparent 66.5%)}'],
    'RTL Layout': ['切换书写方向，观察元素顺序与逻辑对齐。', '<button onclick="document.body.dir=document.body.dir===\'rtl\'?\'ltr\':\'rtl\'">切换 LTR / RTL</button><div class="tiles"><span>1</span><span>2</span><span>3</span></div>', '.tiles{display:flex}.tiles span{flex:1;text-align:start;border-inline-start:3px solid #916047}'],
    'Touch Target': ['切换紧凑与宽松热区，试点可见图标周围。', '<label><input type="checkbox" checked onchange="document.body.classList.toggle(\'compact\',!this.checked)"> 44px 热区</label><div><button class="target" onclick="this.nextElementSibling.textContent=Number(this.nextElementSibling.textContent)+1" aria-label="计数加一">＋</button> <output>0</output></div>', '.target{width:44px;height:44px;margin:10px;border:1px dashed #806951;background:#fff}.compact .target{width:22px;height:22px;padding:0}'],
    'Alpha Channel': ['调整透明度，观察前景颜色和棋盘格的混合。', '<input type="range" aria-label="透明度" value="65" oninput="document.querySelector(\'i\').style.opacity=this.value/100"><div class="check"><i></i></div>', '.check{background:repeating-conic-gradient(#c8c8c8 0 25%,white 0 50%) 0/20px 20px}.check i{display:block;height:85px;background:#bb542a;opacity:.65}'],
    'Pivot Point': ['调整旋转原点，然后点击图形旋转。', '<input type="range" aria-label="枢轴水平位置" oninput="document.querySelector(\'.bar\').style.transformOrigin=this.value+\'% center\'"><button class="bar" onclick="this.animate([{transform:\'rotate(0)\'},{transform:\'rotate(180deg)\'}],{duration:800})">旋转</button>', '.bar{display:block;margin:30px auto;width:45%;background:#bf6542;color:white;border:0;padding:8px}']
  };

  function mount(host, t) {
    const [hint, markup, css] = layouts[t.en];
    host.replaceChildren();
    const heading = document.createElement('h3');
    heading.textContent = '布局实验';
    const text = document.createElement('p');
    text.textContent = hint;
    const label = document.createElement('label');
    label.textContent = '容器宽度 ';
    const range = document.createElement('input');
    range.type = 'range';
    range.min = 45;
    range.max = 100;
    range.value = 85;
    const out = document.createElement('output');
    label.append(range, out);
    const frame = document.createElement('iframe');
    frame.title = t.zh + '操作样本';
    if (!markup.includes('<img')) frame.sandbox = 'allow-scripts';
    frame.style.cssText = 'display:block;height:210px;max-width:100%;border:1px solid var(--line);margin-block:10px;background:white';
    const sample = markup === 'grid' || markup === 'pair' ? '<div class="tiles">' + (markup === 'grid' ? ['标题', '摘要', '相关', '详情', '附件', '操作'] : ['导航', '内容']).map(s => '<span>' + s + '</span>').join('') + '</div>' : markup;
    const source = '<!DOCTYPE html><html lang="zh"><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:10px;color:#282b25;font:15px/1.45 system-ui;background:#fffdf8;container-type:inline-size}button,input{font:inherit}.tiles span{padding:10px;background:#dce2cf;display:block;border:1px solid #a8b39a}.tiles span:nth-child(even){background:#e5c6ad}' + css + '</style><body>' + sample + '</body></html>';
    frame.srcdoc = source;
    const code = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = '查看示例源码';
    const pre = document.createElement('pre');
    pre.textContent = source;
    pre.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere';
    code.append(summary, pre);
    host.append(heading, text, label, frame, code);

    function size() {
      out.textContent = range.value + '%';
      frame.style.width = range.value + '%'
    }
    range.oninput = size;
    size()
  }
  window.LayoutSamples = {
    has: en => Object.hasOwn(layouts, en),
    mount
  };
})();
