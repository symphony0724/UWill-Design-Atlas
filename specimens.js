/* Editable specimens that live alongside the glossary definition. */
(() => {
  const palettes = {
    Morandi: ['#a9a69a', '#bda9a5', '#82998a', '#91a3b1', '#ded4c8'],
    Macaron: ['#f8c7d6', '#cfc4f5', '#c3e8d8', '#ffe6ad', '#c8dff8'],
    'Earth Tones': ['#4b362d', '#98745b', '#c7b28c', '#78846a', '#ede4d2'],
    'Traditional Chinese Colors': ['#a93639', '#d4b16c', '#54736d', '#334b6c', '#f1ead8'],
    'Dark Tech': ['#090e1a', '#1e293b', '#3949ab', '#6366f1', '#67e8f9'],
    'Black & Gold': ['#101010', '#272727', '#967442', '#d4af6c', '#f4e7ce'],
    'Cyberpunk Palette': ['#100d26', '#681ce7', '#f229b5', '#07e5e2', '#eaff44'],
    'Dopamine Colors': ['#ff5d43', '#ffcc28', '#f657a8', '#8261f8', '#36cf98'],
    Monochromatic: ['#172554', '#1d4ed8', '#60a5fa', '#bfdbfe', '#eff6ff'],
    Analogous: ['#164e63', '#0891b2', '#0d9488', '#22c55e', '#a3e635'],
    Complementary: ['#163d91', '#3676dd', '#f3f0e9', '#ffae36', '#e87519'],
    Triadic: ['#e94250', '#f8c74a', '#377ce5', '#fff0c9', '#e3edff']
  };
  const css = {
    Serif: n => 'font-family:Georgia,serif;font-size:' + n + 'px',
    'Sans Serif': n => 'font-family:Arial,sans-serif;font-size:' + n + 'px',
    Monospace: n => 'font-family:Consolas,monospace;font-size:' + n + 'px',
    'Script Font': n => 'font-family:"Segoe Script",cursive;font-size:' + n + 'px',
    'Font Weight': n => 'font-weight:' + (n > 42 ? 900 : n > 29 ? 600 : 300),
    'Font Size': n => 'font-size:' + n + 'px',
    'Letter Spacing': n => 'letter-spacing:' + n / 8 + 'px',
    Tracking: n => 'letter-spacing:' + (n - 30) / 5 + 'px',
    'Line Height': n => 'line-height:' + n / 20,
    'Oversized Typography': n => 'font-size:' + n * 1.4 + 'px',
    'Outline Typography': n => '-webkit-text-stroke:' + n / 20 + 'px currentColor;-webkit-text-fill-color:transparent',
    'Gradient Text': n => 'background:linear-gradient(' + n * 4 + 'deg,#c34d2d,#407c88);background-clip:text;color:transparent',
    'Text Stroke': n => '-webkit-text-stroke:' + n / 22 + 'px #c04c2d',
    'Vertical Typography': n => 'writing-mode:vertical-rl;font-size:' + n / 2 + 'px',
    'Tabular Numerals': n => 'font-family:Arial;font-variant-numeric:tabular-nums;font-size:' + n + 'px',
    Kerning: n => 'font-family:Georgia;font-kerning:' + (n > 35 ? 'normal' : 'none') + ';font-size:48px',
    'Balanced Wrapping': n => 'width:' + n * 1.4 + '%;text-wrap:balance;font-size:22px',
    'Fluid Type with clamp()': n => 'font-size:clamp(16px,' + n / 8 + 'vw,60px)'
  };
  const colors = {
    Hue: n => 'hsl(' + n * 3.6 + ' 65% 55%)',
    Saturation: n => 'hsl(20 ' + n + '% 50%)',
    Lightness: n => 'hsl(20 65% ' + n + '%)',
    Opacity: n => 'rgb(189 83 45 / ' + n + '%)',
    'Linear Gradient': n => 'linear-gradient(' + n * 3.6 + 'deg,#fdc979,#ad4936)',
    'Radial Gradient': n => 'radial-gradient(circle at ' + n + '% 50%,#fff1bc,#8d4d57)',
    'Conic Gradient': n => 'conic-gradient(from ' + n * 3.6 + 'deg,#ae4938,#efc878,#527e80,#ae4938)',
    'Mesh Gradient': n => 'radial-gradient(at ' + n + '% 10%,#eabe85,transparent 60%),radial-gradient(at 80% 90%,#617ea0,transparent 60%),#bc817a',
    OKLCH: n => 'oklch(65% 0.14 ' + n * 3.6 + ')'
  };
  const states = {
    Inventory: ['背包中有 3 瓶药水。', '使用 1 瓶', n => '剩余 ' + (3 - Math.min(n, 3)) + ' 瓶', 3],
    'Equipment Slot': ['饰品栏为空。', '装备 / 卸下护符', n => n % 2 ? '饰品栏 ◆ 铜护符 · 防御 +2' : '饰品栏为空。'],
    Achievement: ['收集 3 枚徽章以达成成就。', '收集徽章', n => n >= 3 ? '已达成「初次收集」' : '收集进度 ' + n + ' / 3', 3],
    Unlock: ['完成两次练习解锁挑战。', '完成练习', n => n >= 2 ? '挑战关卡已解锁' : '已完成 ' + n + ' / 2', 2],
    'Combo Counter': ['在 1 秒内连续点击来累计连击。', '击打', null],
    'Core Loop': ['采集木材 → 建造 → 提升采集效率。', '执行下一步', n => ['第 ' + (1 + Math.floor(n / 3)) + ' 轮 · 采集木材', '木材入库 · 建造工坊', '工坊就绪 · 获得效率加成'][n % 3]],
    Stepper: ['数量 0', '增加数量', n => '数量 ' + n],
    'Progress Bar': ['任务进度 0%', '完成一步', n => '任务进度 ' + Math.min(100, n * 20) + '%', 5],
    'Dialogue Box': ['向导：从这条小路出发吧。', '继续对话', n => ['向导：从这条小路出发吧。', '旅人：山顶就是观测站吗？', '向导：是的，日落前抵达就能看见星图。'][n % 3]],
    'Daily Challenge': ['今日目标 · 完成三次探索', '探索一次', n => n >= 3 ? '今日挑战完成' : '今日探索 ' + n + ' / 3', 3],
    'Quest Log': ['委托 · 寻找地图碎片（0/2）', '取得碎片', n => n === 2 ? '委托完成 · 地图已修复' : '委托 · 寻找地图碎片（' + n + '/2）', 2],
    'Damage Number': ['目标生命值 100', '造成 20 点伤害', n => '−20　生命值 ' + Math.max(0, 100 - n * 20), 5]
  };

  function mount(root, t) {
    const name = t.en;
    root.innerHTML = '<h3>操作样本</h3><div class="specView"></div><div class="filters specTools"></div>';
    const stage = root.querySelector('.specView'),
      tools = root.querySelector('.specTools');
    stage.style.cssText = 'background:var(--soft);padding:20px;overflow:hidden;min-height:90px';
    const make = (tag, label) => {
      const el = document.createElement(tag);
      el.textContent = label;
      tools.append(el);
      return el
    };
    if (palettes[name]) {
      const label = make('output', '选择色块查看色值');
      stage.style.display = 'flex';
      palettes[name].forEach(hex => {
        const b = document.createElement('button');
        b.style.cssText = 'background:' + hex + ';min-height:75px;flex:1';
        b.setAttribute('aria-label', hex);
        stage.append(b);
        b.onclick = () => label.textContent = hex
      });
      return
    }
    if (states[name]) {
      const [initial, action, update, max] = states[name];
      let n = 0,
        last = 0;
      stage.textContent = initial;
      const b = make('button', action);
      b.onclick = () => {
        if (name === 'Combo Counter' && performance.now() - last > 1000) n = 0;
        last = performance.now();
        n++;
        stage.textContent = update ? update(n) : n + ' 连击';
        b.disabled = n === max
      };
      make('button', '重置').onclick = () => {
        n = 0;
        b.disabled = false;
        stage.textContent = initial
      };
      return
    }
    const slider = make('input', '');
    slider.type = 'range';
    slider.setAttribute('aria-label', '调整样本参数');
    slider.min = css[name] ? 18 : 0;
    slider.max = css[name] ? 58 : 100;
    slider.value = css[name] ? 35 : 50;
    const out = make('output', ''),
      sample = document.createElement('div');
    stage.append(sample);
    if (css[name]) {
      sample.textContent = name === 'Tabular Numerals' ? '110.00　888.88' : name === 'Vertical Typography' ? '字形与阅读' : 'Atlas AV · Design in Motion';
      if (name === 'Line Height') sample.innerHTML = 'Design Atlas<br>Type & Space';
      sample.contentEditable = 'plaintext-only';
      sample.setAttribute('aria-label', '编辑预览文字')
    }

    function paint() {
      const n = +slider.value;
      if (css[name]) sample.style.cssText = css[name](n);
      else sample.style.cssText = 'height:90px;background:' + colors[name](n);
      out.textContent = css[name] ? css[name](n) : colors[name](n)
    }
    slider.oninput = paint;
    make('button', '重置参数').onclick = () => {
      slider.value = css[name] ? 35 : 50;
      paint()
    };
    paint()
  }
  window.Specimens = {
    has: en => Object.hasOwn(css, en) || Object.hasOwn(colors, en) || Object.hasOwn(palettes, en) || Object.hasOwn(states, en),
    mount
  };
})();
