/* The glossary and detail view use the same native CSS specimen. */
window.Studies = (() => {
  function mount(host, term) {
    const {prop, values, kind, text, css} = term.study;
    const box = document.createElement('div');
    box.className = 'study-stage';
    let specimen = document.createElement(kind==='image' ? 'img' : kind==='list' ? 'li' : 'div');
    specimen.className = 'study-target';
    specimen.style.cssText = css;
    specimen.textContent = text;
    if(kind==='image'){
      specimen.src='assets/game-screens/42276628.jpg';
      specimen.alt='SuperTuxKart 海滨赛道游戏截图，用于比较媒体裁切';
    }
    if(kind==='list'){
      const list=document.createElement('ul');
      list.append(specimen);
      box.append(list);
    } else {
      box.append(specimen);
    }
    if(kind==='float') box.append('设计手记从这里开始。观察每行文字的左边缘，切换形状时，行首将沿着浮动元素的新轮廓重新排列。'.repeat(3));
    const label=document.createElement('label');
    label.append(prop+' ');
    const select=document.createElement('select');
    for(const value of values) select.add(new Option(value,value));
    label.append(select);
    const change=()=>specimen.style.setProperty(prop, select.value);
    select.value=values[1] || values[0];
    select.onchange=change;
    change();
    host.classList.add('live-study');
    host.replaceChildren(label,box);
  }
  const terms=new Map(TERMS.filter(t=>t.study).map(t=>[t.en,t]));
  return {mount,has:en=>terms.has(en)};
})();

