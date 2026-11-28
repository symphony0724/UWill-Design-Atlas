/* Native controls run in isolated local documents. Each entry defines its own interaction. */
(() => {
  const samples = new Map();

  function add(name, html, script = '', css = '') {
    samples.set(name, {
      html,
      script,
      css
    })
  }
  add('Checkbox', '<label><input type="checkbox"> 显示辅助线</label><output>已隐藏</output>', "control.onchange=()=>result.textContent=control.checked?'已显示':'已隐藏'");
  add('Switch', '<label><input role="switch" type="checkbox"> 自动保存</label><output>已关闭</output>', "control.onchange=()=>result.textContent=control.checked?'已开启':'已关闭'");
  add('Radio', '<fieldset><legend>画面质量</legend><label><input name="q" type="radio" value="标准" checked> 标准</label><label><input name="q" type="radio" value="精细"> 精细</label></fieldset><output>标准</output>', "document.onchange=e=>result.textContent=e.target.value");
  add('Select', '<label>工作空间 <select><option>绘图</option><option>动画</option><option>渲染</option></select></label><output>绘图</output>', "control.onchange=()=>result.textContent=control.value");
  add('Slider', '<label>预览亮度 <input type="range" min="20" max="100" value="75"></label><output>75%</output><div class="light"></div>', "control.oninput=()=>{result.textContent=control.value+'%';document.querySelector('.light').style.filter='brightness('+control.value+'%)'}", '.light{width:120px;height:24px;background:#d49152;filter:brightness(75%)}');
  add('Disabled', '<label><input type="checkbox"> 同意保存草稿</label><button disabled>保存</button><output>请先勾选</output>', "control.onchange=()=>{button.disabled=!control.checked;result.textContent=control.checked?'可以保存':'请先勾选'};button.onclick=()=>result.textContent='草稿已保存'");
  add('Optimistic UI', '<label><input type="checkbox"> 模拟写入失败</label><button>收藏作品</button><output>尚未收藏</output>', "button.onclick=()=>{button.disabled=true;result.textContent='★ 已收藏 · 正在同步';setTimeout(()=>{result.textContent=control.checked?'☆ 同步失败，收藏已回滚':'★ 同步成功';button.disabled=false},700)}");
  add('Debounce', '<label>输入关键词 <input type="search"></label><output>等待输入</output>', "let timer;control.oninput=()=>{clearTimeout(timer);result.textContent='等待输入结束…';timer=setTimeout(()=>result.textContent='已检索：'+control.value,400)}");
  add('Throttle', '<button>连续点击采样</button><output>点击 0 次，采样 0 次</output>', "let count=0,taken=0,last=-Infinity;button.onclick=()=>{count++;if(performance.now()-last>=600){taken++;last=performance.now()}result.textContent='点击 '+count+' 次，采样 '+taken+' 次（间隔 600ms）'}");
  add('Split Button', '<div><button>保存草稿</button><button aria-expanded="false" aria-label="更多保存方式">▾</button></div><div hidden><button>另存副本</button></div><output></output>', "const [save,toggle,copy]=document.querySelectorAll('button');toggle.onclick=()=>{const menu=copy.parentElement;menu.hidden=!menu.hidden;toggle.setAttribute('aria-expanded',!menu.hidden)};save.onclick=()=>result.textContent='草稿已保存';copy.onclick=()=>{result.textContent='已生成副本';toggle.click()}");
  add('FAB', '<button aria-label="新建笔记" class="fab">＋</button><output>笔记 0 篇</output>', "let n=0;button.onclick=()=>result.textContent='笔记 '+(++n)+' 篇'", '.fab{position:fixed;right:18px;bottom:16px;border-radius:50%;font-size:25px;width:48px;height:48px;background:#ab482c;color:white}');
  add('FAB Speed Dial', '<div hidden><button>新建笔记</button> <button>新建色板</button></div><button aria-expanded="false" class="fab">＋ 工具</button><output></output>', "const menu=document.querySelector('div'),fab=document.querySelector('.fab');fab.onclick=()=>{menu.hidden=!menu.hidden;fab.setAttribute('aria-expanded',!menu.hidden)};menu.onclick=e=>{if(e.target.matches('button')){result.textContent=e.target.textContent+' · 已创建';fab.click()}}");
  add('Chip / Tag', '<div><button>布局 ×</button> <button>色彩 ×</button> <button>字体 ×</button></div><output>已选 3 个标签</output>', "document.querySelector('div').onclick=e=>{if(!e.target.matches('button'))return;e.target.remove();result.textContent='已选 '+document.querySelectorAll('button').length+' 个标签'}");
  add('Badge', '<p>收件箱 <b>3</b></p><button>读下一封</button><output></output>', "let n=3;button.onclick=()=>{document.querySelector('b').textContent=--n;button.disabled=!n;result.textContent=n?'还有未读邮件':'全部已读'}", 'b{background:#b74d2d;color:white;border-radius:16px;padding:2px 8px}');
  add('Empty State', '<button>添加第一份草稿</button><output>暂无草稿</output>', "button.onclick=()=>{result.textContent='草稿 01 · 刚刚创建';button.disabled=true}");
  add('Spinner', '<button>载入图层</button><i hidden></i><output>等待载入</output>', "button.onclick=()=>{const i=document.querySelector('i');button.disabled=true;i.hidden=false;result.textContent='加载中';setTimeout(()=>{i.hidden=true;result.textContent='图层已载入';button.disabled=false},1000)}", 'i:not([hidden]){display:block;border:4px solid #e0ddd5;border-top-color:#b04c2d;width:26px;height:26px;border-radius:50%;animation:spin .7s linear infinite}@keyframes spin{to{transform:rotate(1turn)}}');
  add('Skeleton', '<button>重新载入</button><article>设计简报 · 第一期</article>', "button.onclick=()=>{const a=document.querySelector('article');a.textContent='';a.className='skeleton';button.disabled=true;setTimeout(()=>{a.className='';a.textContent='设计简报 · 第一期';button.disabled=false},1000)}", '.skeleton{height:42px;background:linear-gradient(#ccc 0 12px,transparent 12px 20px,#ddd 20px 32px,transparent 32px);width:75%}');
  add('Command Palette', '<label>搜索命令 <input type="search"></label><div></div><output></output>', "const commands=['新建色板','导出色板','导出图像'];function list(){const d=document.querySelector('div');d.replaceChildren(...commands.filter(v=>v.includes(control.value)).map(v=>{const b=document.createElement('button');b.textContent=v;b.onclick=()=>result.textContent='执行：'+v;return b}))}control.oninput=list;control.onkeydown=e=>{if(e.key==='Enter')document.querySelector('button')?.click()};list()");
  add('Onboarding', '<strong></strong><button>上一步</button><button>下一步</button><output></output>', "let i=0;const steps=['选择画布尺寸','选取主色','确认并进入编辑器'];const [back,forward]=document.querySelectorAll('button');function show(){document.querySelector('strong').textContent=steps[i];result.textContent=(i+1)+' / 3';back.disabled=i===0;forward.disabled=i===2}back.onclick=()=>{i--;show()};forward.onclick=()=>{i++;show()};show()");
  add('Infinite Scroll', '<div class="scroll" tabindex="0"><ul></ul></div><output></output>', "let n=0;const sc=document.querySelector('.scroll');function append(){for(let i=0;i<8;i++){const li=document.createElement('li');li.textContent='本地词条 '+(++n);sc.firstChild.append(li)}result.textContent='已加载 '+n+' 条'}sc.onscroll=()=>{if(sc.scrollTop+sc.clientHeight>=sc.scrollHeight-2)append()};append()", '.scroll{overflow:auto;height:85px;border:1px solid #aaa}li{padding:4px}');
  add('Choice Menu', '<p>在岔路口选择一条路线。</p><button>走向森林</button> <button>沿河前进</button><output></output>', "document.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>result.textContent=i?'河岸 · 发现渡口':'林间 · 发现营地')");
  add('Locked State', '<button>领取钥匙</button> <button disabled>进入档案室</button><output>档案室已锁定</output>', "const [key,door]=document.querySelectorAll('button');key.onclick=()=>{door.disabled=false;key.disabled=true;result.textContent='已解锁'};door.onclick=()=>result.textContent='已进入档案室'");
  add('Leaderboard', '<button>提交成绩</button><ol></ol><output></output>', "let score=60;const names=[['林',92],['周',78],['你',score]];function rank(){document.querySelector('ol').innerHTML=names.sort((a,b)=>b[1]-a[1]).map(r=>'<li>'+r.join(' · ')+'</li>').join('')}button.onclick=()=>{names.find(r=>r[0]==='你')[1]=score+=10;rank();result.textContent='新成绩已排序'};rank()");
  add('Risk-Reward', '<button>继续探索</button> <button>返回营地</button><output>携带 0，入库 0</output>', "let held=0,bank=0;const [explore,leave]=document.querySelectorAll('button');function show(msg){result.textContent=msg+' · 携带 '+held+'，入库 '+bank}explore.onclick=()=>{if(Math.random()<.25){held=0;show('遇到陷阱')}else{held+=2;show('获得 2 枚宝石')}};leave.onclick=()=>{bank+=held;held=0;show('安全结算')}");
  add('Haptic Feedback', '<button>触发 40ms 触感</button><output>需设备支持振动</output>', "button.onclick=()=>{const supported=typeof navigator.vibrate==='function'&&navigator.vibrate(40);result.textContent=supported?'浏览器已接收振动请求，实际触感取决于设备':'当前设备或浏览器不支持振动'}");

  function mount(host, t) {
    if(t.study) return Studies.mount(host,t);
    let {
      html,
      script,
      css
    } = samples.get(t.en);
    const source = '<!DOCTYPE html><html lang="zh"><meta charset="utf-8"><style>:root{color-scheme:light}*{box-sizing:border-box}body{margin:16px;display:grid;align-content:center;gap:8px;font:15px/1.5 system-ui;background:#f4f1e9;color:#252821}button,input,select{font:inherit}button{padding:5px 10px;cursor:pointer}button:disabled{cursor:default}fieldset{display:flex;gap:12px}output{display:block;color:#554d43}' + css + '</style><body>' + html + '<script>const control=document.querySelector("input,select"),button=document.querySelector("button"),result=document.querySelector("output");' + script + '<\/script></body></html>';
    const h = document.createElement('h3');
    h.textContent = '操作样本';
    const f = document.createElement('iframe');
    f.sandbox = 'allow-scripts';
    f.title = t.zh + '交互样本';
    f.style.cssText = 'display:block;width:100%;height:190px;border:1px solid var(--line)';
    const reset = document.createElement('button');
    reset.textContent = '重置样本';
    reset.onclick = () => f.srcdoc = source;
    const detail = document.createElement('details'),
      summary = document.createElement('summary'),
      pre = document.createElement('pre');
    summary.textContent = '查看示例源码';
    pre.textContent = source;
    pre.style.cssText = 'white-space:pre-wrap;overflow-wrap:anywhere';
    detail.append(summary, pre);
    host.replaceChildren(h, f, reset, detail);
    f.srcdoc = source;
  }
  window.Widgets = {
    has: name => samples.has(name) || !!window.Studies?.has(name),
    mount
  };
})();
