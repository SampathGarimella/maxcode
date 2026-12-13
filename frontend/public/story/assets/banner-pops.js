(() => {
  const hover = matchMedia("(any-hover: hover) and (any-pointer: fine)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const bars = ".strip, .chapter-nav, .public-auth__header";
  const svgNS = "http://www.w3.org/2000/svg";
  const sprite = "/story/assets/banner-symbols.svg";
  const symbols = ["warehouse", "pipeline", "dashboard", "model", "erp", "table", "lake", "transform", "automation", "stream", "insights", "inventory", "catalog", "integration", "ledger", "governance"];
  let bag = [], previous, active;
  function pick() {
    if (bag.length === 0) {
      bag = [...symbols];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      const last = bag.length - 1;
      if (bag[last] === previous) [bag[0], bag[last]] = [bag[last], bag[0]];
    }
    previous = bag.pop();
    return previous;
  }
  function clear() {
    if (!active) return;
    active.animation.cancel();
    active.layer.remove();
    active = undefined;
  }
  function findBar(target) {
    return target instanceof Element ? target.closest(bars) : null;
  }
  document.addEventListener("pointerover", event => {
    if (!hover.matches || reduced.matches || event.pointerType === "touch") return;
    const bar = findBar(event.target);
    if (!bar || findBar(event.relatedTarget) === bar) return;
    clear();
    const layer = document.createElement("span");
    const wrapper = document.createElement("span");
    const icon = document.createElementNS(svgNS, "svg");
    const symbol = document.createElementNS(svgNS, "use");
    const at = (Math.random() < .5 ? 5 : 82) + Math.random() * 13;
    layer.className = "banner-pop-layer";
    layer.setAttribute("aria-hidden", "true");
    layer.style.cssText = "position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;";
    wrapper.className = "banner-pop-icon";
    wrapper.style.cssText = "position:absolute;bottom:0;left:" + at + "%;transform:translateX(-50%);width:34px;display:grid;pointer-events:none;";
    icon.setAttribute("viewBox", "0 0 128 100");
    icon.setAttribute("focusable", "false");
    icon.style.cssText = "display:block;width:100%;height:auto;";
    symbol.setAttribute("href", sprite + "#" + pick());
    symbol.setAttribute("width", "128");
    symbol.setAttribute("height", "100");
    icon.append(symbol);
    wrapper.append(icon);
    layer.append(wrapper);
    bar.prepend(layer);
    const animation = icon.animate([
      { transform: "translateY(100%)", opacity: 0 },
      { opacity: 1, offset: .5 },
      { transform: "translateY(25%)", opacity: 1 }
    ], { duration: 500, easing: "cubic-bezier(.34,1.56,.64,1)", fill: "forwards" });
    active = { bar, layer, icon, animation };
  });
  document.addEventListener("pointerout", event => {
    if (!active || active.bar !== findBar(event.target) || active.bar === findBar(event.relatedTarget)) return;
    const current = active;
    const { transform, opacity } = getComputedStyle(current.icon);
    current.animation.cancel();
    current.animation = current.icon.animate([
      { transform, opacity },
      { transform: "translateY(100%)", opacity: 0 }
    ], { duration: 300, easing: "cubic-bezier(.36,0,.66,-.56)", fill: "forwards" });
    current.animation.addEventListener("finish", () => { if (active === current) clear(); }, { once: true });
  });
  hover.addEventListener("change", clear);
  reduced.addEventListener("change", clear);
})();
