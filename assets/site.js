{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement,body=document.body;
const calm=matchMedia('(prefers-reduced-motion: reduce)'),mouse=matchMedia('(hover:hover) and (pointer:fine)');
const saver=()=>!!navigator.connection?.saveData;

/* Tema */
const themeBtn=$('.theme');
const label=()=>themeBtn.setAttribute('aria-label',root.dataset.theme==='light'?'Koyu temaya geç':'Açık temaya geç');
label();
themeBtn.addEventListener('click',()=>{
  if(root.dataset.theme==='light')delete root.dataset.theme;else root.dataset.theme='light';
  label();try{localStorage.setItem('tema',root.dataset.theme||'dark')}catch{}
});

/* Etkin sekmeyi mobilde görünür tut */
const showTab=t=>{const n=$('.tabs');if(t)n.scrollTo({left:t.offsetLeft-n.offsetLeft-60})};
showTab($('.tabs [aria-current]'));

/* Oynatıcı */
const media=(d)=>{
  if(d.embed){const f=document.createElement('iframe');f.src=d.embed;f.title=d.title;f.allow='autoplay; fullscreen; picture-in-picture';f.allowFullscreen=true;return f}
  const v=document.createElement('video');v.src=d.video;v.controls=true;v.playsInline=true;v.autoplay=true;v.setAttribute('aria-label',d.title);return v;
};
const dlg=$('dialog');
const watch=d=>{stopStage();dlg.classList.toggle('d',d.shape==='dikey'&&!d.embed);dlg.setAttribute('aria-label',d.title);$('div',dlg).replaceChildren(media(d));dlg.showModal()};
if(dlg){
  $('button',dlg).addEventListener('click',()=>dlg.close());
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{$('div',dlg).replaceChildren();playStage()});
}
$$('.player button').forEach(b=>b.addEventListener('click',()=>{const m=media(b.dataset);b.replaceWith(m);m.focus()}));
/* Aynı anda tek video sesli çalsın */
$$('.gal video').forEach(v=>v.addEventListener('play',()=>$$('.gal video').forEach(o=>o!==v&&o.pause())));

/* Sahne + timeline */
const stage=$('.stage');let current=null,paused=calm.matches||saver(),seen=true;
const vid=stage&&$('video',stage),pauseBtn=$('.pause');
function stopStage(){vid?.pause()}
function playStage(){if(vid&&current&&!paused&&seen&&!document.hidden&&!dlg?.open)vid.play().catch(()=>{})}
if(stage){
  const tl=$('.tl'),intro=$('.intro',stage),shown=$('.shown',stage),clips=$$('.clip');
  const cards=$$('.card'),heading=$('.gh h2'),grid=$('.grid');
  const pic=$('.poster',stage),blur=$('.blur',stage),hero=$('.hero',stage),title=$('.t',shown),meta=$('.meta',stage),more=$('.more',stage);
  const load=c=>{
    clips.forEach(x=>{x.removeAttribute('aria-current');x.style.removeProperty('--p')});
    current=c;const on=!!c;
    intro.hidden=on;shown.hidden=!on;hero.hidden=on;pic.hidden=blur.hidden=vid.hidden=!on;pauseBtn.hidden=!on;
    if(!on){vid.pause();vid.removeAttribute('src');stage.dataset.shape='yatay';return}
    const d=c.dataset;c.setAttribute('aria-current','true');
    stage.dataset.shape=d.shape;title.textContent=d.title;title.dataset.len=d.title.length<13?'s':d.title.length<27?'m':'l';
    meta.textContent=d.meta;more.href=c.href;pic.src=blur.src=d.poster;
    vid.style.opacity=0;vid.src=d.clip;playStage();
    const tr=c.parentElement;if(tr.scrollWidth>tr.clientWidth)tr.scrollTo({left:c.offsetLeft-tr.offsetLeft-20,behavior:calm.matches?'auto':'smooth'});
  };
  const step=()=>{const a=$$('.clip',current.parentElement);load(a[(a.indexOf(current)+1)%a.length])};
  vid.addEventListener('playing',()=>vid.style.opacity=1);
  vid.addEventListener('ended',step);
  const tick=()=>{if(current&&vid.duration)current.style.setProperty('--p',Math.min(vid.currentTime/vid.duration,.985));requestAnimationFrame(tick)};tick();
  const setPause=p=>{paused=p;pauseBtn.setAttribute('aria-pressed',p);pauseBtn.setAttribute('aria-label',p?'Önizlemeyi oynat':'Önizlemeyi duraklat');p?vid.pause():playStage()};
  setPause(paused);pauseBtn.addEventListener('click',()=>setPause(!paused));
  clips.forEach(c=>c.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();load(c)}));
  $('.watch',stage).addEventListener('click',()=>watch(current.dataset));
  $('.reel',stage)?.addEventListener('click',e=>{const d=e.currentTarget.dataset;if(d.embed){e.preventDefault();watch(d)}});
  new IntersectionObserver(([e])=>{seen=e.isIntersecting;seen?playStage():stopStage()}).observe(stage);
  document.addEventListener('visibilitychange',()=>document.hidden?stopStage():playStage());

  const pick=cat=>{
    body.dataset.cat=cat;
    const all=cat==='tumu';let tab;
    $$('.tabs a').forEach(a=>{if(a.dataset.cat===cat){a.setAttribute('aria-current','true');tab=a}else a.removeAttribute('aria-current')});
    tl.classList.toggle('solo',!all);
    $$('.track').forEach(t=>t.classList.toggle('on',t.dataset.cat===cat));
    let n=0;cards.forEach(c=>{const off=!all&&c.dataset.cat!==cat;c.classList.toggle('off',off);n+=!off});
    heading.textContent=all?'Tüm işler':tab.dataset.name;grid.dataset.show=cat;
    load(all?null:$(`.track[data-cat=${cat}] .clip`));showTab(tab);
  };
  const cats=['tumu','kisa-film','belgesel','reklam','reels'];
  if(body.dataset.home!==undefined){
    const go=(cat,soft)=>{const f=()=>pick(cat);soft&&document.startViewTransition&&!calm.matches?document.startViewTransition(f):f()};
    $$('.tabs a').forEach(a=>a.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();
      const c=a.dataset.cat;history.pushState(null,'',c==='tumu'?'#tumu':'#'+c);
      go(c,true);
      /* Izgaradayken basılırsa ızgarada kal, değilse sahneye dön */
      const y=$('.gh').getBoundingClientRect().top;
      if(scrollY>200)(y<innerHeight*.6&&grid.getBoundingClientRect().bottom>0?$('#isler'):body).scrollIntoView({behavior:'instant'});
    }));
    const fromHash=()=>{const h=location.hash.slice(1);if(cats.includes(h))pick(h);else if(!h)pick('tumu')};
    addEventListener('popstate',fromHash);
    const h=location.hash.slice(1);pick(cats.includes(h)?h:'tumu');
  }else pick(body.dataset.cat);
}

/* Kart önizlemeleri: masaüstünde üzerine gelince, telefonda ekranın ortasındayken */
const start=c=>{if(calm.matches||saver())return;const v=$('video',c);if(!v)return;if(!v.src)v.src=v.dataset.src;v.play().then(()=>c.classList.add('live')).catch(()=>{})};
const stop=c=>{$('video',c)?.pause();c.classList.remove('live')};
$$('.card').forEach(c=>{c.addEventListener('pointerenter',()=>mouse.matches&&start(c));c.addEventListener('pointerleave',()=>mouse.matches&&stop(c));c.addEventListener('focus',()=>mouse.matches&&start(c));c.addEventListener('blur',()=>stop(c))});
if(!mouse.matches){const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting?start(e.target):stop(e.target)),{rootMargin:'-42% 0px -42% 0px'});$$('.card').forEach(c=>io.observe(c))}

/* WhatsApp düğmesi: ilk ekranda ve iletişim bölümünde gizli */
const wa=$('.wa'),con=$('.contact');
if(wa&&con){let inC=false;const f=()=>wa.classList.toggle('gone',inC||(stage&&scrollY<innerHeight*.6));new IntersectionObserver(([e])=>{inC=e.isIntersecting;f()}).observe(con);addEventListener('scroll',f,{passive:true});f()}
}
