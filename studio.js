(() => {
  'use strict';
  const axes = [
    ['美术风格', 'Art direction', ['网页视觉风格', '游戏美术']],
    ['页面布局', 'Layout', ['布局与构图']],
    ['配色', 'Color', ['色彩']],
    ['字体', 'Typography', ['字体排版']],
    ['材质', 'Material', ['材质纹理']],
    ['光影', 'Lighting', ['光影渲染']],
    ['按钮', 'Buttons', ['按钮设计']],
    ['交互', 'Interaction', ['交互反馈', 'UI组件']],
    ['动效', 'Motion', ['基础动效', '高级动效', '游戏手感动画']],
    ['游戏视角', 'Camera', ['游戏视角场景']],
    ['游戏机制', 'Game mechanics', ['游戏UI与玩法']],
    ['音效', 'Sound', ['音效']],
    ['开发技术', 'Technology', ['工程与资源']]
  ];
  const formats = ['AI视觉', 'Codex', 'Claude', 'AI图像', 'UI规范', 'Design Tokens', 'Markdown', 'JSON'];
  const palettes = {
    '单色配色': ['#eff6ff', '#172554', '#1d4ed8'],
    '类似色': ['#effaf5', '#164e63', '#0d766a'],
    '互补色': ['#f3f0e9', '#163d91', '#b75013'],
    '三角色': ['#fff0c9', '#263950', '#bd3141'],
    '莫兰迪': ['#ded4c8', '#393d39', '#546d61'],
    '马卡龙': ['#fff1f5', '#392f49', '#734e99'],
    '大地色': ['#ede4d2', '#4b362d', '#79603c'],
    '中国传统色': ['#f1ead8', '#334b6c', '#a93639'],
    '暗黑科技': ['#090e1a', '#e7eef7', '#67e8f9'],
    '黑金': ['#101010', '#f4e7ce', '#d4af6c'],
    '赛博配色': ['#100d26', '#f3f0ff', '#07e5e2'],
    '多巴胺': ['#fff4dc', '#362030', '#ad2c4e']
  };
  const baseColor = ['#f8f4eb', '#292a26', '#995132'];
  const shelfKey = 'design-atlas.studio.projects.v1';
  const draftKey = 'design-atlas.studio.draft.v1';
  const emptyProject = () => ({
    name: '',
    brief: '',
    choices: {},
    format: formats[0]
  });

  function normalize(raw) {
    const project = emptyProject();
    if (!raw || typeof raw !== 'object') return project;
    for (const key of ['name', 'brief'])
      if (typeof raw[key] === 'string') project[key] = raw[key];
    if (formats.includes(raw.format)) project.format = raw.format;
    for (const [axis] of axes) {
      if (Array.isArray(raw.choices?.[axis])) project.choices[axis] = [...new Set(raw.choices[axis].filter(x => typeof x === 'string' && x.trim()))];
    }
    return project;
  }

  function read(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  }

  function archive() {
    const entries = read(shelfKey);
    return Array.isArray(entries) ? entries.filter(p => typeof p?.id === 'string' && p.design) : [];
  }

  function describe(project) {
    const rows = axes.filter(([axis]) => project.choices[axis]?.length);
    return rows.map(([axis, , cats]) => {
      const chosen = project.choices[axis].map(name => {
        const term = (window.TERMS || []).find(t => cats.includes(t.cat) && t.zh === name);
        return term ? name + '（' + term.en + '） · ' + term.desc : name;
      });
      return [axis, chosen.join('；')];
    });
  }

  function tokens(project) {
    const chosen = project.choices;
    const colorScheme = (chosen['配色'] || []).find(x => palettes[x]);
    const colors = [...(palettes[colorScheme] || baseColor)];
    const customColors = (chosen['配色'] || []).flatMap(x => x.match(/#[0-9a-f]{6}\b/gi) || []);
    customColors.slice(0, 3).forEach((value, i) => {
      colors[i] = value;
    });
    const color = hex => ({
      $type: 'color',
      $value: {
        colorSpace: 'srgb',
        components: [1, 3, 5].map(i => Number((parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(5))),
        alpha: 1,
        hex
      }
    });
    const dimension = value => ({
      $type: 'dimension',
      $value: {
        value,
        unit: 'px'
      }
    });
    const selected = axis => (chosen[axis] || []).join('、');
    const serif = /衬线|宋体|Serif/i.test(selected('字体')) && !/无衬线/.test(selected('字体'));
    const mono = /等宽|Mono/i.test(selected('字体'));
    const instant = /无动效|即时|减弱|减少/.test(selected('动效'));
    return {
      $description: (project.name || '未命名项目') + ' 的起始设计变量。未指定的度量值采用工作室默认值。',
      $extensions: {
        'designatlas.project': {
          brief: project.brief,
          axes: chosen
        }
      },
      color: {
        background: color(colors[0]),
        text: color(colors[1]),
        accent: color(colors[2])
      },
      typography: {
        body: {
          $type: 'fontFamily',
          $value: mono ? ['Consolas', 'monospace'] : serif ? ['Songti SC', 'SimSun', 'serif'] : ['Microsoft YaHei', 'sans-serif']
        },
        bodySize: dimension(16)
      },
      space: {
        small: dimension(8),
        medium: dimension(16),
        large: dimension(32)
      },
      button: {
        radius: dimension(/药丸|胶囊|Pill/.test(selected('按钮')) ? 999 : /粗野|直角/.test(selected('按钮')) ? 0 : 8)
      },
      motion: {
        duration: {
          $type: 'duration',
          $value: {
            value: instant ? 0 : 220,
            unit: 'ms'
          }
        },
        reducedDuration: {
          $type: 'duration',
          $value: {
            value: 0,
            unit: 'ms'
          }
        }
      }
    };
  }

  function output(raw, format) {
    const p = normalize(raw);
    const name = p.name.trim() || '未命名项目';
    const rows = describe(p);
    const brief = p.brief.trim() || '目标用户与场景待补充';
    const spec = rows.map(([a, b]) => a + '：' + b).join('\n') || '设计维度待选择';
    const context = name + '\n项目目标：' + brief + '\n\n' + spec;
    switch (format) {
      case 'JSON':
        return JSON.stringify({
          version: 1,
          name,
          brief: p.brief,
          choices: p.choices,
          format: p.format
        }, null, 2);
      case 'Design Tokens':
        return JSON.stringify(tokens(p), null, 2);
      case 'Markdown':
        return '# ' + name + '\n\n## 项目目标\n\n' + brief + '\n\n## 设计决策\n\n' + (rows.map(([a, b]) => '- **' + a + '**　' + b).join('\n') || '待选择') + '\n\n## 验收\n\n- [ ] 核对所选维度的可见表现\n- [ ] 检查键盘焦点与移动端操作\n- [ ] 检查减少动态效果设置';
      case 'Codex':
        return '在当前代码库实现以下设计。\n\n' + context + '\n\n实现步骤\n1. 确认现有入口、组件和样式变量，将所选维度映射到对应文件。\n2. 先构建主流程，再实现加载、空、成功、错误与禁用状态。\n3. 为选择的交互编写触发条件，处理键盘、触摸与减少动态效果设置。\n4. 运行项目已有检查，在窄屏与宽屏验证主流程，列出改动文件及结果。';
      case 'Claude':
        return '你是负责交付的产品设计师，请为下列项目撰写设计简报。\n\n' + context + '\n\n按用户任务组织信息架构，为主界面写出从进入到完成的操作步骤。列出每一步的界面变化、反馈和异常恢复方式。若所选维度冲突，请说明取舍，并用一张「决策 / 原因 / 验收方法」表交付。';
      case 'AI图像':
        return '为「' + name + '」创作一幅原创概念画面。\n画面用途：' + brief + '\n\n' + spec + '\n\n用前、中、后景安排主体、操作区和环境。按照所选配色安排大面积底色与局部强调色，用材质和光影建立焦点。将音效、交互或游戏机制转译为可见的动作瞬间。留出标题安全区，避免水印与无关文字。';
      case 'UI规范':
        return name + ' · UI 规范\n\n使用场景：' + brief + '\n\n设计约束\n' + spec + '\n\n布局：窄屏以单列呈现，宽屏沿用所选布局，正文与操作均保留安全边距。\n排版：正文起始 16px，标题与正文至少区分两个层级。\n组件：为核心按钮定义默认、悬停、按下、焦点和禁用状态；错误信息邻近对应字段。\n动效与声音：标注触发与停止条件，为减少动态效果和静音设置提供替代反馈。\n验收：键盘可完成主任务；在 360px 和 1280px 宽度下检查内容与操作。';
      default:
        return '为「' + name + '」制作一套可执行的视觉方案。\n项目目标：' + brief + '\n\n' + spec + '\n\n先给出主画面的构图、视觉焦点与阅读顺序，再说明配色和材质如何作用在背景、正文及主要操作上。用一个关键操作示例呈现前后状态，并描述窄屏适配。';
    }
  }

  function element(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function option(value, label) {
    const el = element('option', '', label);
    el.value = value;
    return el;
  }

  function action(label, fn, cls) {
    const el = element('button', cls || '', label);
    el.type = 'button';
    el.onclick = fn;
    return el;
  }

  function labeled(title, control) {
    const label = element('label', 'ds-label');
    label.append(element('span', '', title), control);
    return label;
  }
  let memoryDraft;

  function mount(container) {
    let project = normalize(memoryDraft || read(draftKey));
    let saved = archive();
    const shell = element('section', 'ds-studio');
    container.replaceChildren(shell);
    const layout = element('div', 'ds-layout');
    const form = element('div', 'ds-form');
    const preview = element('section', 'ds-preview');
    const status = element('p', 'ds-status');
    status.setAttribute('role', 'status');
    const projectList = element('select');
    const title = element('input');
    title.placeholder = '例如：山间书店';
    title.maxLength = 120;
    const brief = element('textarea');
    brief.rows = 2;
    brief.placeholder = '为谁设计？他们需要完成什么？';
    const axisList = element('div', 'ds-axes');
    const format = element('select');
    formats.forEach(f => format.append(option(f, f)));
    const content = element('textarea', 'ds-output');
    content.readOnly = true;
    content.setAttribute('aria-label', '生成结果');
    const update = () => {
      content.value = output(project, project.format);
      memoryDraft = project;
      try {
        localStorage.setItem(draftKey, JSON.stringify(project));
      } catch {
        status.textContent = '浏览器存储不可用，请下载结果备份。';
      }
    };

    function refreshShelf() {
      projectList.replaceChildren(option('', '打开已保存方案（' + saved.length + '）'));
      saved.forEach(entry => projectList.append(option(entry.id, entry.design.name || '未命名项目')));
    }

    function drawAxis([axis, en, cats]) {
      const card = element('section', 'ds-axis');
      const label = element('div', 'ds-axis-title');
      label.append(element('strong', '', axis), element('small', '', en));
      const chooser = element('select');
      chooser.setAttribute('aria-label', '选择' + axis);
      chooser.append(option('', '添加词条…'));
      for (const term of (window.TERMS || []).filter(t => cats.includes(t.cat))) chooser.append(option(term.zh, term.zh + ' · ' + term.en));
      chooser.append(option('__custom', '自定义…'));
      const custom = element('input');
      custom.placeholder = '输入后按 Enter';
      custom.setAttribute('aria-label', '自定义' + axis);
      const customRow = element('div', 'ds-custom');
      const chips = element('div', 'ds-chips');

      function renderChips() {
        chips.replaceChildren();
        for (const value of (project.choices[axis] || [])) {
          const chip = action(value + ' ×', () => {
            project.choices[axis] = project.choices[axis].filter(x => x !== value);
            if (!project.choices[axis].length) delete project.choices[axis];
            renderChips();
            update();
            chooser.focus();
          }, 'ds-chip');
          chip.setAttribute('aria-label', '移除' + axis + '的' + value);
          chips.append(chip);
        }
      }

      function add(value) {
        if (!value.trim()) return;
        project.choices[axis] = [...new Set([...(project.choices[axis] || []), value.trim()])];
        custom.value = '';
        customRow.hidden = true;
        chooser.value = '';
        renderChips();
        update();
        chooser.focus();
      }
      chooser.onchange = () => {
        if (chooser.value === '__custom') {
          customRow.hidden = false;
          custom.focus();
        } else if (chooser.value) add(chooser.value);
      };
      custom.onkeydown = e => {
        if (e.key === 'Enter' && !e.isComposing) {
          e.preventDefault();
          add(custom.value);
        }
      };
      customRow.hidden = true;
      customRow.append(custom, action('添加', () => add(custom.value)));
      renderChips();
      card.append(label, chooser, customRow, chips);
      return card;
    }

    function refresh() {
      title.value = project.name;
      brief.value = project.brief;
      format.value = project.format;
      axisList.replaceChildren(...axes.map(drawAxis));
      update();
    }
    title.oninput = () => {
      project.name = title.value;
      update();
    };
    brief.oninput = () => {
      project.brief = brief.value;
      update();
    };
    format.onchange = () => {
      project.format = format.value;
      update();
    };
    projectList.onchange = () => {
      const entry = saved.find(x => x.id === projectList.value);
      if (entry) {
        project = normalize(entry.design);
        refresh();
        status.textContent = '已打开「' + (project.name || '未命名项目') + '」。';
      }
    };

    function save() {
      if (!project.name.trim()) {
        title.focus();
        status.textContent = '请先填写项目名称。';
        return;
      }
      const id = window.crypto?.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2);
      const next = [{
        id,
        design: normalize(project)
      }, ...archive()];
      try {
        localStorage.setItem(shelfKey, JSON.stringify(next));
        saved = next;
        refreshShelf();
        projectList.value = id;
        status.textContent = '已保存「' + project.name + '」的独立副本。';
      } catch {
        status.textContent = '保存失败，请下载 JSON 备份。';
      }
    }
    async function copy() {
      try {
        await navigator.clipboard.writeText(content.value);
        status.textContent = '已复制' + project.format + '。';
      } catch {
        content.focus();
        content.select();
        try {
          if (document.execCommand('copy')) {
            status.textContent = '已复制' + project.format + '。';
            return;
          }
        } catch {}
        status.textContent = '已选中输出，请按 Ctrl+C 或使用系统复制操作。';
      }
    }

    function download() {
      const ext = ['JSON', 'Design Tokens'].includes(project.format) ? 'json' : project.format === 'Markdown' ? 'md' : 'txt';
      const url = URL.createObjectURL(new Blob([content.value], {
        type: ext === 'json' ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8'
      }));
      const anchor = element('a');
      anchor.href = url;
      anchor.download = (project.name.trim() || '设计方案').replace(/[<>:"/\\|?*]/g, '_') + '-' + project.format + '.' + ext;
      shell.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      status.textContent = '已生成 ' + ext.toUpperCase() + ' 下载文件。';
    }
    const shelf = element('div', 'ds-shelf');
    shelf.append(labeled('项目方案', projectList), action('保存为新方案', save));
    const meta = element('div', 'ds-meta');
    meta.append(labeled('项目名称', title), labeled('设计目标与补充要求', brief));
    form.append(meta, element('h2', '', '设计维度'), element('p', 'ds-help', '每个维度均可多选、留空或添加自定义要求。'), axisList);
    const buttons = element('div', 'ds-actions');
    buttons.append(action('复制结果', copy, 'ds-primary'), action('下载文件', download));
    preview.append(element('h2', '', '指令预览'), labeled('输出格式', format), content, buttons);
    layout.append(form, preview);
    shell.append(shelf, status, layout);
    refreshShelf();
    refresh();
  }
  window.Studio = {
    mount,
    output,
    axes: axes.map(([name]) => name),
    formats: formats.slice()
  };
})();
