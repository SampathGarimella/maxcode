(() => {
  const $ = (s, n=document) => n.querySelector(s);
  const $$ = (s,n=document) => [...n.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0,Math.min(1,n));
  const ease = x => x*x*(3-2*x);
  const px = x => x.toFixed(2)+'px';
  const set = (el,k,v) => el.style.setProperty(k,v);
  const scenes = $$('[data-drift]').map((el,i)=>({el,i,flip:i%2?-1:1}));
  const model = $('[data-pyramid]');
  const map = $('.map',model);
  const pieces = $$('.eng-object',map);
  const anchors = $$('.map-link',map);
  const methodStages = $$('.editorial-method .method-tabs a').map(a=>({a,section:$(a.getAttribute('href'))}));
  let raf=0;
  let motionWasOff = false;
  function schedule(){if(!raf) raf=requestAnimationFrame(render);}
  function render(){
    raf=0;
    const quiet=reduced.matches;
    const h=window.innerHeight;
    const vw=document.documentElement.clientWidth;
    const compact=vw<700;
    const bounds=scenes.map(s=>s.el.getBoundingClientRect());
    const mapRect=map.getBoundingClientRect();
    const heading=model.getBoundingClientRect();
    const stages=methodStages.map(s=>s.section.getBoundingClientRect());
    const field=clamp((h*.93-mapRect.top)/(h*.56+mapRect.height*.32));
    const exit=clamp((h*.31-mapRect.bottom)/(h*.31));
    const top=clamp((h*.98-heading.top)/(h*.53));
    let current=0;
    stages.forEach((r,i)=>{if(r.top<=h*.55)current=i;});
    methodStages.forEach(({a},i)=>{
      const on=i===current;
      a.toggleAttribute('data-current',on);
      if(on) a.setAttribute('aria-current','step');
      else a.removeAttribute('aria-current');
    });
    if (quiet) {
      if(!motionWasOff){
        scenes.forEach(({el})=>['--image-x','--image-y','--visual-alpha','--copy-x','--copy-alpha'].forEach(k=>el.style.removeProperty(k)));
        pieces.forEach(el=>['--px','--py','--pr','--ps','--pa'].forEach(k=>el.style.removeProperty(k)));
        anchors.forEach(el=>el.style.removeProperty('--label-x'));
        model.style.removeProperty('--p-title');
      }
      motionWasOff=true;
      return;
    }
    motionWasOff=false;
    scenes.forEach(({el,flip},i)=>{
      const b=bounds[i], r=clamp((h*.94-b.top)/(h*.53+b.height*.15));
      const settle=ease(r);
      const drift=clamp((h-b.top)/(h+b.height))-.5;
      set(el,'--image-x',px(flip*((1-settle)*(compact?43:146)-drift*(compact?13:45))));
      set(el,'--image-y',px((.5-r)*(compact?8:27)));
      set(el,'--visual-alpha',(.58+.42*settle).toFixed(3));
      set(el,'--copy-x',px(-flip*(1-ease(clamp((r-.06)/.9)))*(compact?23:83)));
      set(el,'--copy-alpha',(.73+.27*settle).toFixed(3));
    });
    set(model,'--p-title',px((1-ease(top))*(compact?-28:-115)));
    pieces.forEach((el,i)=>{
      const lead=ease(clamp((field-(i%5)*.058)/.77));
      const fromX=(i%3===0?-1:i%3===1?1:(i%2?-1:1))*(compact?55:240)*(1-i*.026);
      const scatter=i%2?1:-1;
      set(el,'--px',px((1-lead)*fromX+exit*scatter*(compact?20:92)));
      set(el,'--py',px((1-lead)*(i%2===0?39:-27)-exit*(i%4)*8));
      set(el,'--pr',((1-lead)*scatter*32+exit*scatter*8).toFixed(1)+'deg');
      set(el,'--ps',(.73+lead*.27).toFixed(3));
      set(el,'--pa',(.17+.83*lead).toFixed(3));
    });
    anchors.forEach((el,i)=>set(el,'--label-x',px((1-ease(field))*(i===1?1:-1)*(compact?14:52))));
  }
  const faqRows=$$('.faqs details').map((el,i)=>{
    const summary=$('summary',el), panel=$('.faq-answer',el);
    panel.id ||= 'faq-answer-'+(i+1);
    summary.setAttribute('aria-controls',panel.id);
    summary.setAttribute('aria-expanded',String(el.open));
    return {el,summary,panel,motion:null,intent:el.open};
  });
  function settleFaq(row){
    row.el.open=row.intent;
    row.el.removeAttribute('data-closing');
    row.panel.inert=!row.intent;
    schedule();
  }
  function changeFaq(row, on){
    if(row.intent===on)return;
    const {el,summary,panel}=row;
    const oldHeight=el.open?panel.getBoundingClientRect().height:0;
    const oldOpacity=el.open?Number(getComputedStyle(panel).opacity):0;
    if(row.motion){row.motion.onfinish=null;row.motion.cancel();row.motion=null;}
    row.intent=on;
    summary.setAttribute('aria-expanded',String(on));
    if(reduced.matches||!panel.animate){settleFaq(row);return;}
    if(on)el.open=true;
    el.toggleAttribute('data-closing',!on);
    panel.inert=!on;
    const goal=on?panel.scrollHeight:0;
    const motion=panel.animate(
      [{height:px(oldHeight),opacity:oldOpacity},{height:px(goal),opacity:on?1:0}],
      {duration:on?560:480,easing:'cubic-bezier(.22,.72,.22,1)',fill:'both'}
    );
    row.motion=motion;
    motion.onfinish=()=>{
      if(row.motion!==motion)return;
      row.motion=null;
      settleFaq(row);
      motion.cancel();
    };
  }
  for(const row of faqRows){
    row.summary.addEventListener('click', e=>{
      e.preventDefault();
      const opening=!row.intent;
      if(opening)for(const other of faqRows)if(other!==row)changeFaq(other,false);
      changeFaq(row,opening);
    });
  }
  reduced.addEventListener('change',()=>{
    if(!reduced.matches)return;
    for(const row of faqRows){
      if(row.motion){row.motion.onfinish=null;row.motion.cancel();row.motion=null;}
      settleFaq(row);
    }
  });
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  addEventListener('pageshow',schedule);
  reduced.addEventListener('change',schedule);
  document.addEventListener('toggle',schedule,true);
  schedule();
})();
