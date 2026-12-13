(() => {
  const section=document.querySelector('.editorial-resources');
  if(!section)return;
  const stack=section.querySelector('.guide-stack');
  const slots=[...stack.querySelectorAll('.cover-position')];
  const cards=slots.map(slot=>slot.querySelector('button'));
  const narrow=matchMedia('(max-width: 700px), (max-height: 620px)');
  const stickyPhone=matchMedia('(max-width: 800px) and (orientation: portrait)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=n=>Math.min(1,Math.max(0,n));
  const ease=n=>n*n*(3-2*n);
  let request=0;
  function schedule(){if(!request)request=requestAnimationFrame(render);}
  function render(){
    request=0;
    const rect=section.getBoundingClientRect();
    const h=window.innerHeight;
    if(stickyPhone.matches){
      slots.forEach(slot=>{
        slot.style.removeProperty('opacity');
        slot.removeAttribute('inert');
        slot.removeAttribute('aria-hidden');
      });
      return;
    }
    if(rect.top>h*1.2||rect.bottom<-h*.2)return;
    const compact=narrow.matches;
    const sr=stack.getBoundingClientRect();
    const phase=compact?clamp((h-sr.top)/(h*.67)):clamp(-rect.top/Math.max(1,rect.height-h));
    const stops=compact?[[16,-38,-8],[-15,-7,5],[8,26,-3],[-6,59,5]]:[[27,-100,-8],[-24,-43,5],[9,13,-3],[-8,69,5]];
    const starts=compact?[-.12,.01,.14,.27]:[-.09,.015,.135,.36];
    const spans=compact?[.45,.50,.55,.61]:[.18,.24,.30,.39];
    slots.forEach((slot,i)=>{
      const p=reduced.matches?1:ease(clamp((phase-starts[i])/spans[i]));
      const [x,y,rot]=stops[i];
      const offset=compact?(1-p)*(102+i*27):(1-p)*(h*.78+i*66);
      slot.style.setProperty('--rx',(x*p).toFixed(2)+'px');
      slot.style.setProperty('--ry',(y*p+offset).toFixed(2)+'px');
      slot.style.setProperty('--rr',(rot*p).toFixed(2)+'deg');
      slot.style.opacity=compact?(0.21+0.79*p).toFixed(3):'1';
      const visible=compact||p>.18||slot.contains(document.activeElement);
      slot.toggleAttribute('inert',!visible);
      if(!visible)slot.setAttribute('aria-hidden','true');
      else slot.removeAttribute('aria-hidden');
    });
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  addEventListener('pageshow',schedule);
  narrow.addEventListener('change',schedule);
  stickyPhone.addEventListener('change',schedule);
  reduced.addEventListener('change',schedule);
  schedule();

  const dialog=section.querySelector('.guide-reader');
  if(!dialog?.showModal)return;
  const cover=dialog.querySelector('.reader-cover');
  const title=dialog.querySelector('#reader-title');
  const description=dialog.querySelector('#reader-description');
  const close=dialog.querySelector('.reader-close');
  const details={
    pilot:'Define the outcome, acceptance criteria, and what you need before kickoff.',
    team:'Compare an embedded squad, a scoped AI pilot, and a specialist on contract.',
    cadence:'See how demos, written updates, and overlap hours keep work visible.',
    discovery:'Bring the outcomes and constraints that make the first call useful.'
  };
  let returnFocus=null;
  [...cards,...section.querySelectorAll('.guide-links button')].forEach(control=>{
    control.setAttribute('aria-haspopup','dialog');
    control.addEventListener('click',()=>{
      const key=control.dataset.guide;
      const card=cards.find(c=>c.dataset.guide===key);
      if(!card||dialog.open)return;
      returnFocus=control;
      const style=getComputedStyle(card);
      cover.style.setProperty('--cover',style.getPropertyValue('--cover'));
      cover.style.setProperty('--cover-ink',style.getPropertyValue('--cover-ink'));
      cover.replaceChildren(...[...card.children].map(el=>el.cloneNode(true)));
      title.textContent=card.querySelector('strong').textContent;
      description.textContent=details[key];
      dialog.showModal();
      close.focus({preventScroll:true});
    });
  });
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>returnFocus?.focus({preventScroll:true}));
})();
