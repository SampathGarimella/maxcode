(() => {
  'use strict';
  const $ = (q, root = document) => root.querySelector(q);
  const all = (q, root = document) => Array.from(root.querySelectorAll(q));
  const clamp = n => Math.min(1, Math.max(0, n));
  const range = (n, a, b) => clamp((n - a) / (b - a));
  const smooth = n => n * n * (3 - 2 * n);
  const set = (el, name, n) => el.style.setProperty(name, n);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const stage = $('[data-media-stage]');
  const facts = $('[data-count-group]');
  const stats = all('article', facts).map(el => ({ el, bar: $('.bar', el), label: $('[data-count]', el) }));
  const approach = $('.approach');
  const problem = $('.problem-track');
  const answer = $('.answer-track');
  const model = $('.models');
  const art = all('.map-art');
  const chapters = all('.model-chapter');
  const outro = $('.work-outro');
  const deck = $('.hiring-deck');
  const heading = $('#approach-title');
  const phrase = heading.innerText.trim().replace(/\s+/g, ' ');
  const words = [];
  for (const node of Array.from(heading.childNodes)) {
    if (node.nodeType !== Node.TEXT_NODE) continue;
    const children = document.createDocumentFragment();
    for (const token of node.textContent.split(/(\s+)/)) {
      if (!token.trim()) { children.append(token); continue; }
      const word = document.createElement('span');
      word.className = 'word';
      word.textContent = token;
      word.setAttribute('aria-hidden', 'true');
      words.push(word);
      children.append(word);
    }
    node.replaceWith(children);
  }
  heading.setAttribute('aria-label', phrase);
  const nav = $('.chapter-nav');
  const links = all('a[href^="#"]', nav).map(el => {
    const label = document.createElement('span');
    label.className = 'nav-label';
    const title = document.createElement('span');
    title.className = 'nav-title';
    title.textContent = el.textContent.trim();
    label.append(title);
    label.setAttribute('aria-hidden', 'true');
    const dot = document.createElement('span');
    dot.className = 'nav-dot';
    dot.setAttribute('aria-hidden', 'true');
    el.setAttribute('aria-label', title.textContent);
    el.title = title.textContent;
    el.replaceChildren(label, dot);
    return {el, target: $(el.getAttribute('href'))};
  });
  const phoneNav = $('.phone-chapters');
  const phoneToggle = $('.phone-chapter-toggle', phoneNav);
  const phoneLabel = $('.phone-chapter-name', phoneNav);
  const phonePanel = $('.phone-chapter-panel', phoneNav);
  const phoneList = $('.phone-chapter-links', phoneNav);
  const phoneViewport = matchMedia('(max-width: 900px)');
  const phoneLinks = links.map(({el}) => {
    const link = document.createElement('a');
    link.href = el.getAttribute('href');
    link.textContent = el.getAttribute('aria-label');
    phoneList.append(link);
    return link;
  });
  const portalMenu = $('.portal-menu');
  const phoneLogin = document.createElement('a');
  phoneLogin.href = '#top';
  phoneLogin.textContent = 'Login';
  phoneLogin.addEventListener('click', () => {
    togglePhone(false);
    portalMenu.open = true;
  });
  phoneList.append(phoneLogin);
  document.addEventListener('pointerdown', e => {
    if (portalMenu.open && !portalMenu.contains(e.target) && e.target !== phoneLogin) portalMenu.open = false;
  });
  portalMenu.addEventListener('keydown', e => {
    if (e.key === 'Escape' && portalMenu.open) {
      portalMenu.open = false;
      portalMenu.querySelector('summary').focus();
    }
  });
  phoneNav.hidden = false;
  root.classList.add('has-phone-chapters');
  let phoneOpen = false;
  function togglePhone(open, restore = false) {
    phoneOpen = open;
    phoneToggle.setAttribute('aria-expanded', String(open));
    phoneToggle.setAttribute('aria-label', (open ? 'Close' : 'Open') + ' chapter menu, current chapter: ' + phoneLabel.textContent);
    if (restore) phoneToggle.focus({preventScroll:true});
    phonePanel.inert = !open;
  }
  phoneToggle.addEventListener('click', () => togglePhone(!phoneOpen));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && phoneOpen) { e.preventDefault(); togglePhone(false, true); }
  });
  document.addEventListener('pointerdown', e => {
    if (phoneOpen && !phoneNav.contains(e.target)) togglePhone(false, phonePanel.contains(document.activeElement));
  });
  phoneViewport.addEventListener('change', () => togglePhone(false));
  let active = -1;
  let expandNow = null;
  let pendingChapter = -1;
  let settleTimer = 0;
  function clearPending() {
    pendingChapter = -1;
    clearTimeout(settleTimer);
    schedule();
  }
  links.forEach(({el}, i) => [el, phoneLinks[i]].forEach(control => control.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    clearTimeout(settleTimer);
    if (control !== el && phoneOpen) togglePhone(false, true);
    pendingChapter = i;
    settleTimer = setTimeout(clearPending, 1400);
    schedule();
  })));
  addEventListener('wheel', clearPending, {passive:true});
  addEventListener('touchstart', (event) => { if (!nav.contains(event.target)) clearPending(); }, {passive:true});
  addEventListener('scrollend', () => { if (pendingChapter >= 0) clearPending(); }, {passive:true});
  const progress = (rect, vp) => clamp(-rect.top / Math.max(1, rect.height - vp));
  const box = el => el.getBoundingClientRect();
  let frame = 0;
  function schedule() { if (!frame) frame = requestAnimationFrame(render); }
  function render() {
    frame = 0;
    const vp = window.innerHeight;
    const stageBox = box(stage);
    const showNav = stageBox.top < vp * .38 || window.scrollY > vp * .83;
    nav.classList.toggle('visible', showNav);
    phoneNav.classList.toggle('visible', showNav || phoneOpen);
    let next = 0;
    const readingLine = Math.min(vp * .48, vp - 90);
    links.forEach(({target}, i) => {
      if (target && box(target).top <= readingLine) next = i;
    });
    const paintSample = document.elementsFromPoint(document.documentElement.clientWidth / 2, 65)
      .find(node => !nav.contains(node) && node !== nav);
    const light = Boolean(paintSample?.closest('.models,.resources,.questions,.talk'));
    const underlay = light ? 'light' : 'dark';
    if (nav.dataset.underlay !== underlay) nav.dataset.underlay = phoneNav.dataset.underlay = underlay;
    if (pendingChapter >= 0) next = pendingChapter;
    if (active !== next) {
      const offset = next > active ? '8px' : '-8px';
      active = next;
      const chapterName = phoneLinks[next].textContent;
      if (!reduced.matches && phoneViewport.matches && Boolean(phoneLabel.animate)) phoneLabel.animate([{opacity:.45,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:270,easing:'ease-out'});
      phoneLabel.textContent = chapterName;
      phoneToggle.setAttribute('aria-label',(phoneOpen ? 'Close' : 'Open') + ' chapter menu, current chapter: ' + chapterName);
      phoneLinks.forEach((link,i) => i === active ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'));
      links.forEach(({el}, i) => {
        if (i === active) {
          set(el, '--dock-offset',offset);
          el.setAttribute('aria-current', 'true');
        } else {
          set(el, '--dock-offset', offset === '8px' ? '-8px' : '8px');
          el.removeAttribute('aria-current');
        }
      });
    }

    const noMotion = reduced.matches;
    const expand = noMotion ? 0 : smooth(range(vp - stageBox.top, vp * .12, vp * .79));
    if (expandNow === null || noMotion) expandNow = expand;
    else expandNow += (expand - expandNow) * .22;
    if (Math.abs(expand - expandNow) < .0018) expandNow = expand;
    set(stage, '--expand', expandNow.toFixed(4));
    if (expandNow !== expand) schedule();
    const statBox = box(facts);
    const rise = noMotion ? 1 : range(vp - statBox.top, vp * .24, vp * .75);
    stats.forEach(({bar,label}, i) => {
      const shown = smooth(range(rise, .13 * i, .67 + .13 * i));
      bar.style.transform = 'scaleY(' + Math.max(0, shown).toFixed(4) + ')';
      const val = String(Math.round(Number(label.dataset.count) * shown));
      if (label.textContent !== val) label.textContent = val;
    });
    const problemBox=box(problem);
    const entrance = noMotion ? 1 : smooth(range(vp-problemBox.top, vp*.11, vp*.96));
    const pinned = noMotion ? 0 : smooth(progress(problemBox, vp));
    const turn = entrance * .73 + pinned * .27;
    set(deck, '--hiring-enter', entrance.toFixed(4));
    set($('[data-old-way]'), '--card-y', ((1-entrance)*35-16*turn).toFixed(2) + 'px');
    set($('[data-old-way]'), '--tilt', (-8*turn).toFixed(2) + 'deg');
    const line = noMotion ? 1 : progress(box(answer), vp);
    words.forEach((word,i) => set(word,'--word', noMotion ? 1 : (.31 + .69 * smooth(range(line, .055 + i * .098, .27 + i * .098))).toFixed(3)));
    set($('.answer .copy', approach), '--answer', noMotion ? 1 : (.55 + .45 * smooth(range(line, .42, .81))).toFixed(3));
    const modelBox = box(model);
    set(model,'--iris',noMotion ? 1 : smooth(range(vp - modelBox.top, 0, vp * .65)));
    const map = box($('.map', model));
    const settle = noMotion ? 1 : smooth(range(vp - map.top, vp * .12, vp * .66));
    const mobile = matchMedia('(max-width: 670px)').matches;
    art.forEach((el,i) => {
      set(el,'--shift', ((1-settle) * (mobile ? 18 : 70) * (i === 0 ? -.9 : i === 1 ? 1 : 0)).toFixed(1)+'px');
      set(el,'--rise', ((1-settle) * (mobile ? 34 : 160)).toFixed(1)+'px');
      set(el,'--turn', ((1-settle) * (13 - 11 * i)).toFixed(1)+'deg');
    });
    chapters.forEach((chapter,i) => {
      const rect = box(chapter);
      const offset = noMotion ? .5 : range(vp - rect.top, 0, vp + rect.height);
      const image = $('.service-art', chapter);
      set(image, '--lift', ((.5-offset) * (mobile ? 63 : 155)).toFixed(1) + 'px');
      set(image, '--tilt', ((.5-offset) * (i % 2 ? -18 : 18)).toFixed(1) + 'deg');
    });
    const outroBox = box(outro);
    const end = noMotion ? 1 : smooth(range(vp - outroBox.top, vp * .13, vp * 1.16));
    outro.classList.toggle('outro-floating', !noMotion && !document.hidden && end > .75 && outroBox.bottom > 0);
    set(outro,'--gather',end.toFixed(4));
  }
  if (!reduced.matches) root.classList.add('js-motion');
  if (!reduced.matches && (!location.hash || location.hash==='#top') && window.scrollY < 50)
    root.classList.add('has-icon-intro');
  const stopIntro = () => root.classList.add('icon-intro-dismissed');
  if (root.classList.contains('has-icon-intro')) {
    addEventListener('wheel', stopIntro, {once:true,passive:true});
    addEventListener('touchmove', stopIntro, {once:true,passive:true});
    document.addEventListener('focusin', stopIntro, {once:true});
  }

  reduced.addEventListener('change', () => { root.classList.toggle('js-motion', !reduced.matches); schedule(); });
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule, {passive:true});
  addEventListener('pageshow', schedule);
  document.addEventListener('visibilitychange', schedule);
  schedule();
})();
