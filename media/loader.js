/* Classic scripts also load from file:// when the repository is opened offline. */
(() => {
  const packs = window.ATLAS_PACKS;
  const pending = new Map();
  const entries = new Map();
  const urls = new Map();
  const mime = {jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp'};
  function load(pack) {
    if (!pending.has(pack)) {
      const script = document.createElement('script');
      script.src = 'media/' + pack + '.js';
      pending.set(pack, new Promise((resolve, reject) => {
        script.onload = resolve;
        script.onerror = () => {
          pending.delete(pack);
          reject(new Error('图片包载入失败：' + pack));
        };
      }));
      document.head.append(script);
    }
    return pending.get(pack);
  }
  async function resolveImage(path) {
    if (!(path in packs)) return path;
    const pack = packs[path];
    await load(pack);
    if (!urls.has(path)) {
      const records = entries.get(pack);
      const raw = atob(records[path]);
      const bytes = Uint8Array.from(raw, ch => ch.charCodeAt(0));
      const blob = new Blob([bytes], {type: mime[path.split('.').pop()]});
      urls.set(path, URL.createObjectURL(blob));
      delete records[path];
    }
    return urls.get(path);
  }
  window.AtlasMedia = {
    register(pack, data) { entries.set(pack, data); },
    resolveImage
  };
  const observer = new IntersectionObserver(rows => {
    for (const row of rows) {
      if (!row.isIntersecting) continue;
      const img = row.target;
      observer.unobserve(img);
      resolveImage(img.dataset.atlasSrc).then(url => { img.src = url; });
    }
  }, {rootMargin: '400px'});
  function visit(node, callback) {
    if (node.nodeType !== 1) return;
    if (node.matches('img[data-atlas-src]')) callback(node);
    node.querySelectorAll('img[data-atlas-src]').forEach(callback);
  }
  new MutationObserver(records => {
    for (const record of records) {
      record.removedNodes.forEach(node => visit(node, img => observer.unobserve(img)));
      record.addedNodes.forEach(node => visit(node, img => observer.observe(img)));
    }
  }).observe(document.body, {childList: true, subtree: true});
})();
