(() => {
  'use strict';
  const main = document.querySelector('main'),
    modal = document.querySelector('#detail'),
    body = document.querySelector('#detailBody');
  const art = [...window.WORKS],
    terms = window.TERMS,
    resources = window.RESOURCES || [],
    categories = [...new Set(terms.map(t => t.cat))];
  const styles = terms.filter(t => categories.slice(0, 2).includes(t.cat));
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  } [c]));

  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback
    } catch {
      return fallback
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true
    } catch {
      notify('当前浏览器限制本地保存');
      return false
    }
  }
  const stored = read('atlas-favs', read('design-favs', [])),
    fav = new Set(Array.isArray(stored) ? stored : []);
  const state = {
    query: '',
    cat: '',
    tag: '',
    fav: false,
    limit: 40,
    artCat: '',
    kind: '',
    artQuery: '',
    artLimit: 12,
    resourceType: ''
  };
  const theme = document.querySelector('#theme');

  function setTheme(dark) {
    document.body.classList.toggle('dark', dark);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    theme.setAttribute('aria-pressed', dark)
  }
  setTheme(read('atlas-dark', false));
  theme.onclick = () => {
    setTheme(!document.body.classList.contains('dark'));
    write('atlas-dark', document.body.classList.contains('dark'))
  };
  let timer, feature = Math.max(0, art.findIndex(item => item.src === 'assets/game-screens/42276628.jpg')),
    view;

  function notify(msg) {
    clearTimeout(timer);
    document.querySelector('#notice').textContent = msg;
    timer = setTimeout(() => document.querySelector('#notice').textContent = '', 2200)
  }

  function head(zh, en, subtitle, count = '') {
    return '<div class="pagehead"><div><h1>' + zh + '<em>' + en + '</em></h1><p>' + subtitle + '</p></div><span class="mono">' + count + '</span></div>'
  }
  const section = (zh, en, count = '') => '<div class="sectionhead"><h2>' + zh + '<small>' + en + '</small></h2><span class="mono">' + count + '</span></div>';

  function options(items, current, first) {
    return ['<option value="">' + esc(first) + '</option>', ...items.map(v => '<option ' + (current === v ? 'selected' : '') + ' value="' + esc(v) + '">' + esc(v) + '</option>')].join('')
  }
  const byStyle = en => art.filter(a => a.styles.includes(en));
  const guidesFor = term => window.GAME_GUIDES.filter(game => game.terms.includes(term.en));
  function guideList(items) {
    return items.map(game => '<li>' + external(game.url, game.title + ' ↗') + ' <span>' + esc(game.note) + '</span></li>').join('');
  }
  function guideBlock(items) {
    if (!items.length) return '';
    return '<section class="game-guides"><strong>官方游戏案例</strong><ul>' + guideList(items.slice(0, 2)) + '</ul>' +
      (items.length > 2 ? '<details><summary>其余 ' + (items.length-2) + ' 个案例</summary><ul>' + guideList(items.slice(2)) + '</ul></details>' : '') + '</section>';
  }

  function work(a) {
    return '<button class="work" data-art="' + art.indexOf(a) + '"><img loading="lazy" data-atlas-src="' + esc(a.src) + '" alt="' + esc(a.title) + '"><span class="cap">' + esc(a.kind + ' / ' + a.styles[0]) + '</span><strong>' + esc(a.displayTitle || a.title) + '</strong></button>'
  }

  function hero() {
    if (!art.length) return '';
    const a = art[feature],
      t = styles.find(t => a.styles.includes(t.en));
    return '<section class="hero"><button class="heroVisual" data-art="' + feature + '" aria-label="放大 ' + esc(a.title) + '"><img data-atlas-src="' + esc(a.src) + '" alt="' + esc(a.title) + '"><span class="zoom">⛶</span></button><div class="heroInfo"><span class="cap">' + esc(a.kind) + ' &nbsp; / &nbsp; FEATURED WORK</span><h2>' + esc(a.displayTitle || a.title) + '</h2><div class="heroBy">' + esc(a.author) + ' · ' + esc(t?.zh || a.styles[0]) + '</div><p>' + esc(a.caption || t?.desc || a.styles.join(' / ')) + '</p><div class="heroFooter"><span class="mono"><b>' + String(feature + 1).padStart(2, '0') + '</b> / ' + String(art.length).padStart(2, '0') + '</span><div><button data-step="-1" aria-label="上一个图例">←</button> <button data-step="1" aria-label="下一个图例">→</button></div></div></div></section>'
  }

  function gallery() {
    main.innerHTML = head('美术图鉴', 'Visual Atlas', '浏览真实作品，找到描述设计风格的词。', styles.length + ' 种风格 &nbsp; / &nbsp; ' + art.length + ' 幅图例') + '<div id="feature">' + hero() + '</div>' + section('作品索引', 'Collection') + '<div class="filters"><input id="artQuery" type="search" aria-label="搜索作品" placeholder="搜索作品、作者或风格" value="' + esc(state.artQuery) + '"><select id="artCat" aria-label="风格">' + options(styles.filter(t => byStyle(t.en).length).map(t => t.zh), state.artCat, '全部风格') + '</select><select id="artKind" aria-label="案例来源">' + options([...new Set(art.map(a => a.kind))],state.kind,'全部案例来源') + '</select></div><div id="workResults"></div>' + section('风格收录表', 'Style index') + '<details><summary>查看 ' + styles.length + ' 种风格的图例收录情况</summary><div class="missingList">' + styles.map(t => '<button data-term="' + t.id + '">' + esc(t.zh) + ' <small>' + (byStyle(t.en).length + ' 幅图例').replace('0 幅图例', '待收录') + '</small></button>').join('') + '</div></details>';
    document.querySelector('#artQuery').oninput = e => {
      state.artQuery = e.target.value;
      state.artLimit = 12;
      works()
    };
    document.querySelector('#artKind').onchange = e => {
      state.kind = e.target.value;
      state.artLimit = 12;
      works();
    };
    document.querySelector('#artCat').onchange = e => {
      state.artCat = e.target.value;
      state.artLimit = 12;
      works()
    };
    works()
  }

  function works() {
    const q = state.artQuery.trim().toLowerCase(),
      match = styles.find(t => t.zh === state.artCat);
    const prioritized = ['assets/researched-cases/steam-757310.jpg','assets/researched-cases/html5up-editorial.jpg','assets/researched-cases/clay.jpg','assets/researched-cases/steam-504690.jpg','assets/store-pages/268910.jpg','assets/web-products/neumorphism-io.jpg','assets/store-pages/48000.jpg','assets/web-products/vuejs-docs.jpg','assets/game-screens/40687953.png','assets/web-products/godotengine-godot-website.jpg','assets/game-screens/107459608.png','assets/web-products/open-doodles.jpg','assets/store-pages/1850510.jpg','assets/web-products/excalidraw-excalidraw.jpg','assets/game-screens/123693568.png'];
    const arranged = [...art].sort((a, b) => (prioritized.includes(a.src) ? prioritized.indexOf(a.src) : 99) - (prioritized.includes(b.src) ? prioritized.indexOf(b.src) : 99));
    const hits = arranged.filter(a => (!match || a.styles.includes(match.en)) && (!state.kind || a.kind === state.kind) && [a.title, a.displayTitle, a.searchAlias, a.author, a.caption, window.GAME_GUIDES.find(g=>g.title===a.game)?.searchAlias, ...a.styles, ...styles.filter(t => a.styles.includes(t.en)).map(t => t.zh)].join(' ').toLowerCase().includes(q));
    document.querySelector('#workResults').innerHTML = (hits.length ? '<div class="works">' + hits.slice(0, state.artLimit).map(work).join('') + '</div>' : '<p class="empty">没有符合条件的本地图例。</p>') + (hits.length > state.artLimit ? '<button class="more" data-more-art>继续浏览作品（已显示 ' + state.artLimit + ' / ' + hits.length + '）</button>' : '')
  }

  function library() {
    main.innerHTML = head('术语百科', 'Glossary', '按名称或场景检索，对照释义、实例与作品图例。', terms.length + ' 条 &nbsp; / &nbsp; ' + categories.length + ' 类') + '<div class="filters"><input type="search" id="query" aria-label="全文搜索" placeholder="搜索术语或案例，如 茶杯头、Grid…" value="' + esc(state.query) + '"><select id="category" aria-label="分类">' + options(categories, state.cat, '全部分类') + '</select><select id="tag" aria-label="标签">' + options([...new Set(terms.flatMap(t => t.tags.slice(1))), '有本地图例', '旧对话案例', '有官方游戏案例', '有专属演示'], state.tag, '全部标签') + '</select><button id="onlyFav" aria-pressed="' + state.fav + '" class="' + (state.fav ? 'on' : '') + '">★ 我的收藏</button></div><div id="results"></div>';
    for (const [id, key, event] of [
        ['query', 'query', 'input'],
        ['category', 'cat', 'change'],
        ['tag', 'tag', 'change']
      ]) document.getElementById(id).addEventListener(event, e => {
      state[key] = e.target.value;
      state.limit = 40;
      results()
    });
    document.querySelector('#onlyFav').onclick = () => {
      state.fav = !state.fav;
      state.limit = 40;
      library()
    };
    results()
  }
  const inlineDemo = t => [window.Widgets, window.LayoutSamples, window.Specimens].find(module => module?.has(t.en));
  const hasLab = t => window.Lab?.supports(t.en) || !!inlineDemo(t);

  function glossaryRow(t) {
    const examples = byStyle(t.en);
    const online = window.ONLINE_EXAMPLES[t.en];
    const preview = window.LAB_PREVIEWS[t.en];
    const study = (t.study || (!preview && !examples.length && inlineDemo(t))) ? '<div data-study="' + t.id + '"></div>' : '';
    const sample = preview ? `<figure class="demo-sample"><a href="#lab/${encodeURIComponent(t.en)}"><img loading="lazy" data-atlas-src="${esc(preview.src)}" alt="${esc(preview.caption)}"></a><figcaption>本地交互实验 · ${esc(preview.caption)} <a class="source" href="#lab/${encodeURIComponent(t.en)}">操作 ↗</a></figcaption></figure>` : '';
    const illustrations = examples.map(a => {
      const title = a.displayTitle || a.title;
      return `<figure>
        <button type="button" data-art="${art.indexOf(a)}" aria-label="放大：${esc(title)}">
          <img loading="lazy" decoding="async" data-atlas-src="${esc(a.src)}" alt="${esc(title)}">
        </button>
        <figcaption><small>${esc(a.kind)}</small> ${esc(title)}${a.caption ? '<span class="case-note">' + esc(a.caption) + '</span>' : ''}</figcaption>
      </figure>`;
    }).join('');
    return `<article class="row${(examples.length || preview || study) ? ' illustrated' : ''}">
      <div class="entry-copy">
        <small>${esc(t.cat)}</small>
        <h3><button data-term="${t.id}">${esc(t.zh)}</button> <span lang="en">${esc(t.en)}</span></h3>
        <p>${esc(t.desc)}</p>
        <p class="entry-example"><b>例</b> ${esc(t.ex)}</p>
        ${!examples.length && styles.includes(t) ? '<small>图例待收录</small>' : ''}
        ${guideBlock(guidesFor(t))}
        ${online ? '<p class="entry-example"><b>在线参考</b> ' + external(online.url, online.title + ' ↗') + '<br>' + esc(online.note) + '</p>' : ''}
      </div>
      ${(illustrations || sample || study) ? '<div class="entry-art">' + illustrations + sample + study + '</div>' : ''}
      ${star(t)}
    </article>`;
  }

  const searchIndex = new Map(terms.map(t => [t.id, [
    ...Object.values(t), ...byStyle(t.en).flatMap(a => [a.title, a.displayTitle, a.searchAlias, a.caption]), ...guidesFor(t).flatMap(game => [game.title, game.searchAlias])
  ].join(' ').toLowerCase()]));

  function results() {
    const qs = state.query.toLowerCase().trim().split(/\s+/).filter(Boolean),
      rows = terms.filter(t => (!state.cat || t.cat === state.cat) && (!state.fav || fav.has(t.id)) && (!state.tag || t.tags.includes(state.tag) || state.tag === '有本地图例' && byStyle(t.en).length || state.tag === '旧对话案例' && byStyle(t.en).some(a=>a.fromReference) || state.tag === '有专属演示' && hasLab(t) || state.tag === '有官方游戏案例' && guidesFor(t).length) && qs.every(q => searchIndex.get(t.id).includes(q)));
    document.querySelector('#results').innerHTML = section('词条目录', 'Index', rows.length + ' 条结果') + '<div class="list">' + rows.slice(0, state.limit).map(glossaryRow).join('') + '</div>' + (!rows.length ? '<p class="empty">没有匹配词条。可以调整搜索词、分类或收藏筛选。</p>' : '') + (rows.length > state.limit ? '<button data-more class="more">继续显示词条</button>' : '')
    for(const node of document.querySelectorAll('#results [data-study]')){
      const term = terms.find(t=>t.id===Number(node.dataset.study));
      inlineDemo(term).mount(node,term);
    }
  }

  function star(t) {
    return '<button class="star" aria-label="' + (fav.has(t.id) ? '取消收藏' : '收藏') + esc(t.zh) + '" aria-pressed="' + fav.has(t.id) + '" data-fav="' + t.id + '">' + (fav.has(t.id) ? '★' : '☆') + '</button>'
  }

  function open(html) {
    body.innerHTML = html;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0
  }

  function term(id) {
    const t = terms.find(v => v.id === id);
    if (!t) return;
    const online = window.ONLINE_EXAMPLES[t.en],
      ref = window.REFERENCES[t.en],
      examples = byStyle(t.en),
      isStyle = styles.includes(t),
      related = terms.filter(x => x.id !== id && (x.cat === t.cat || x.tags.slice(2).some(tag => t.tags.includes(tag)))).sort((a, b) => b.tags.slice(2).filter(tag => t.tags.includes(tag)).length - a.tags.slice(2).filter(tag => t.tags.includes(tag)).length || Math.abs(a.id - id) - Math.abs(b.id - id)).slice(0, 4);
    open('<div class="kicker">' + esc(t.cat) + '</div><h2 class="detailTitle">' + esc(t.zh) + ' ' + star(t) + '</h2><p class="detailEn">' + esc(t.en) + '</p><dl class="detailGrid">' + [
      ['通俗解释', t.desc],
      ['应用场景', t.scene],
      ['标签', t.tags.slice(1).join(' · ')],
      ['具体实例', t.ex],
      ['术语来源', t.source]
    ].map(([k, v]) => '<dt>' + k + '</dt><dd>' + esc(v) + '</dd>').join('') + '</dl>' + (t.url ? external(t.url, '查阅官方文档 ↗') : '') + guideBlock(guidesFor(t)) + (online ? '<p>' + external(online.url, online.title + ' ↗') + '</p><p class="quiet">' + esc(online.note) + '</p>' : '') + (ref ? '<p>原版案例参考 · ' + external(ref.url, ref.title + ' ↗') + '</p>' : '') + (examples.length ? '<h3>本地图例</h3><div class="thumbs">' + examples.map(a => '<button data-art="' + art.indexOf(a) + '"><img data-atlas-src="' + esc(a.src) + '" alt="' + esc(a.title) + '"></button>').join('') + '</div>' : isStyle ? '<p class="hint">本风格的授权图例待收录。</p>' : '') + (window.Lab?.supports(t.en) ? '<button class="primary" data-lab="' + esc(t.en) + '">进入专属实验 →</button>' : inlineDemo(t) ? '<div id="specimen"></div>' : !isStyle ? '<p class="quiet">该词条暂未提供独立演示。</p>' : '') + '<h3>AI 提示词</h3><div class="promptBox">' + esc(t.prompt) + '</div><p><button data-copy="' + t.id + '">复制提示词</button></p><h3>相关术语</h3><div class="related">' + related.map(r => '<button data-term="' + r.id + '">' + esc(r.zh) + '</button>').join('') + '</div>');
    if (document.querySelector('#specimen')) inlineDemo(t).mount(document.querySelector('#specimen'), t)
  }

  function external(url, label) {
    return '<a class="source" target="_blank" rel="noopener noreferrer" href="' + esc(url) + '">' + esc(label) + '</a>'
  }

  function showArt(i) {
    const a = art[i];
    if (!a) return;
    open('<span class="kicker">' + esc(a.kind + ' · ' + a.styles.join(' / ')) + '</span><h2 class="detailTitle">' + esc(a.displayTitle || a.title) + '</h2><img class="artLarge" data-atlas-src="' + esc(a.src) + '" alt="' + esc(a.title) + '"><p>' + esc(a.caption) + '</p><p><button data-full>全屏预览</button> ' + external(a.source, '作品原始来源 ↗') + (a.projectUrl && a.projectUrl !== a.source ? ' · ' + external(a.projectUrl, '项目原页 ↗') : '') + '</p><dl class="detailGrid"><dt>作者</dt><dd>' + esc(a.author) + '</dd><dt>许可</dt><dd>' + esc(a.license) + (a.licenseUrl ? ' · ' + external(a.licenseUrl, '查阅来源与权利说明 ↗') : '') + '</dd><dt>使用限制</dt><dd>' + esc(a.restrictions) + '</dd></dl><div class="related">' + terms.filter(t => a.styles.includes(t.en)).map(t => '<button data-term="' + t.id + '">' + esc(t.zh) + '</button>').join('') + '</div>')
  }

  function resourcePage() {
    const types = [...new Set(resources.map(r => r.type))];
    main.innerHTML = head('资源索引', 'Directory', '查找灵感、源码与素材，并在使用前核对具体项目的许可。', resources.length + ' 个来源') + '<div class="filters"><select id="rtype" aria-label="资源类型">' + options(types, state.resourceType, '全部资源类型') + '</select></div>' + resources.filter(r => !state.resourceType || r.type === state.resourceType).map(r => '<article class="res"><div><small class="kicker">' + esc(r.type) + '</small><h3>' + external(r.url, r.name + ' ↗') + '</h3></div><p>' + esc(r.note) + '</p>' + external(r.licenseUrl || r.url, '查阅说明 ↗') + '</article>').join('');
    document.querySelector('#rtype').onchange = e => {
      state.resourceType = e.target.value;
      resourcePage()
    }
  }

  function route() {
    const [page = 'gallery', parameter = ''] = location.hash.slice(1).split('/');
    if (modal.open) modal.close();
    window.Lab?.destroy();
    view = page || 'gallery';
    for (const a of document.querySelectorAll('nav a,.studioLink')) a.classList.toggle('active', a.hash === '#' + view);
    if (view === 'terms') {
      if(parameter==='reference') {
        state.tag='旧对话案例'; state.query=''; state.cat=''; state.fav=false; state.limit=40;
      }
      library();
    }
    else if (view === 'resources') resourcePage();
    else if (view === 'studio') {
      main.innerHTML = head('AI 工作台', 'Design Studio', '组合设计选择，生成项目规范与开发指令。') + '<div id="mount"></div>';
      window.Studio.mount(document.querySelector('#mount'))
    } else if (view === 'lab') {
      main.innerHTML = head('交互实验室', 'Motion Lab', '操作示例，比较参数如何改变视觉与手感。') + '<div id="mount"></div>';
      let name = '';
      try {
        name = decodeURIComponent(parameter)
      } catch {}
      window.Lab.mount(document.querySelector('#mount'), name)
    } else gallery();
    window.scrollTo(0, 0)
  }
  async function copy(s) {
    try {
      await navigator.clipboard.writeText(s);
      notify('提示词已复制')
    } catch {
      const field = document.createElement('textarea');
      field.value = s;
      (modal.open ? modal : document.body).append(field);
      field.select();
      const ok = document.execCommand('copy');
      field.remove();
      notify(ok ? '提示词已复制' : '请选中提示词手动复制')
    }
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if ('term' in d) term(+d.term);
    else if ('fav' in d) {
      const id = +d.fav;
      fav.has(id) ? fav.delete(id) : fav.add(id);
      write('atlas-favs', [...fav]);
      if (view === 'terms') results();
      if (modal.open) term(id)
    } else if ('art' in d) showArt(+d.art);
    else if ('step' in d) {
      feature = (feature + Number(d.step) + art.length) % art.length;
      document.querySelector('#feature').innerHTML = hero()
    } else if ('more' in d) {
      state.limit += 40;
      results()
    } else if ('moreArt' in d) {
      state.artLimit += 12;
      works()
    } else if ('lab' in d) {
      modal.close();
      location.hash = 'lab/' + encodeURIComponent(d.lab)
    } else if ('copy' in d) {
      copy(terms[+d.copy].prompt)
    } else if ('full' in d) {
      const img = body.querySelector('.artLarge');
      if (img.requestFullscreen) img.requestFullscreen().catch(() => notify('浏览器未允许全屏'));
      else window.open(img.src, '_blank', 'noopener')
    }
  });
  modal.querySelector('.close').onclick = () => modal.close();
  modal.onclick = e => {
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close()
    }
  };
  window.addEventListener('hashchange', route);
  route();
})();
