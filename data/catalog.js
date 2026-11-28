/* The library keeps product captures, game art, and asset previews identifiable. */
function galleryCollection(items, kind) {
  return items.map(item => ({...item, kind: item.kind || kind}));
}
window.WORKS = [
  ...window.RESEARCHED_CASES,
  ...galleryCollection(window.GAME_SCREENS,'游戏截图'),
  ...galleryCollection(window.STORE_PAGES,'游戏商店网页').map(item=>({...item,displayTitle:item.game})),
  ...galleryCollection(window.WEB_PRODUCTS,'网页实景'),
  ...galleryCollection(window.COMPONENT_WORKS,'网页组件'),
  ...galleryCollection(window.PURE_WORKS,'网页布局示例'),
  ...galleryCollection(window.KENNEY,'游戏素材包')
];

const knownGamePages = new Set(window.GAME_GUIDES.map(g=>g.url));
for (const work of window.RESEARCHED_CASES) {
  if (!work.game || knownGamePages.has(work.source)) continue;
  window.GAME_GUIDES.push({title:work.game, officialName:work.game, url:work.source,
    terms:work.styles, note:work.caption, searchAlias:work.searchAlias || ''});
  knownGamePages.add(work.source);
}

const referencedProjects = new Set([
  'html5up-read-only','html5up-editorial','html5up-massively','html5up-ethereal',
  'html5up-aerial','html5up-solid-state','html5up-multiverse','html5up-phantom',
  'html5up-paradigm-shift','sb-freelancer','sb-sb-admin-2','magnetic','cod-grid',
  'cod-parallax','ken-cube','ken-modular','ken-retro','ken-farm','ken-mini','ken-iso'
]);
const referencedPacks = /^assets\/kenney\/(pixel-platformer|voxel-pack|space-kit|scribble-platformer|simplified-platformer-pack)-\d+\.png$/;
for (const work of WORKS) {
  work.fromReference = referencedProjects.has(work.slug) || referencedPacks.test(work.src) || work.source === 'https://www.opendoodles.com/';
}
