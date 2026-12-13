(() => {
  const hover = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const library = new Map();
  document.querySelectorAll('[data-symbol]').forEach(item => {
    const svg = item.querySelector('svg');
    if (svg) library.set(item.dataset.symbol, svg);
  });
  if (!library.size) return;
  let bag = [], previous, serial = 0, activeBar;
  function pick() {
    if (!bag.length) {
      bag = [...library.values()];
      for (let i = bag.length - 1; i > 0; --i) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag.length > 1 && bag[bag.length - 1] === previous) {
        const last = bag.length - 1;
        [bag[0], bag[last]] = [bag[last], bag[0]];
      }
    }
    previous = bag.pop();
    const icon = previous.cloneNode(true);
    const newIds = new Map();
    icon.querySelectorAll('[id]').forEach(el => {
      const old = el.id;
      el.id = 'banner-pop-' + serial++;
      newIds.set(old, el.id);
    });
    icon.querySelectorAll('*').forEach(el => [...el.attributes].forEach(attr => {
      const value = attr.value.replace(/url\(#([^)]+)\)/g, (original, id) => newIds.has(id) ? 'url(#' + newIds.get(id) + ')' : original);
      if (value !== attr.value) el.setAttribute(attr.name, value);
    }));
    return icon;
  }
  document.querySelectorAll('.strip, .chapter-nav').forEach(bar => {
    const layer = document.createElement('span');
    layer.className = 'banner-pop-layer';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.cssText = 'position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;';
    bar.prepend(layer);
    let wrapper, animation;
    function clear() {
      animation?.cancel();
      wrapper?.remove();
      wrapper = animation = undefined;
      if (activeBar === clear) activeBar = undefined;
    }
    bar.addEventListener('pointerenter', e => {
      if (!hover.matches || reduced.matches || e.pointerType === 'touch') return;
      activeBar?.();
      clear();
      activeBar = clear;
      wrapper = document.createElement('span');
      wrapper.className = 'banner-pop-icon';
      const at = (Math.random() < .5 ? 5 : 82) + Math.random() * 13;
      wrapper.style.cssText = 'position:absolute;bottom:0;left:' + at + '%;transform:translateX(-50%);width:34px;display:grid;pointer-events:none;';
      const icon = pick();
      icon.style.cssText = 'display:block;width:100%;height:auto;';
      wrapper.append(icon);
      layer.append(wrapper);
      animation = icon.animate([
        {transform:'translateY(100%)', opacity:0},
        {opacity:1, offset:.5},
        {transform:'translateY(25%)', opacity:1}
      ], {duration:500, easing:'cubic-bezier(.34,1.56,.64,1)', fill:'forwards'});
    });
    bar.addEventListener('pointerleave', () => {
      if (!wrapper) return;
      const node = wrapper;
      const icon = node.firstElementChild;
      const {transform, opacity} = getComputedStyle(icon);
      animation?.cancel();
      animation = icon.animate([{transform, opacity}, {transform:'translateY(100%)', opacity:0}], {
        duration:300, easing:'cubic-bezier(.36,0,.66,-.56)', fill:'forwards'
      });
      animation.addEventListener('finish', () => { if (wrapper === node) clear(); }, {once:true});
    });
    reduced.addEventListener('change', clear);
    hover.addEventListener('change', clear);
  });
})();
