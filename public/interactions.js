(() => {
 const doc=document.documentElement
 const all=(s,root=document)=>Array.from(root.querySelectorAll(s))
 const one=(s,root=document)=>root.querySelector(s)
 const system=matchMedia('(prefers-color-scheme: dark)')
 let mode=doc.dataset.mode||'system'
 function theme(){
  const dark=mode==='dark'||(mode==='system'&&system.matches)
  doc.dataset.theme=dark?'dark':'light'
  one('meta[name="theme-color"]').content=dark?'#141432':'#bfbcfc'
  all('[data-mode]',document.body).forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.mode)))
 }
 theme()
 system.addEventListener('change',theme)
 function remember(k,v){try{localStorage.setItem(k,v)}catch{}}
 const menus=all('nav details')
 function closeMenu(d,focus=false){
  d.open=false
  if(focus)one('summary',d).focus()
 }
 for(const d of menus){
  d.addEventListener('toggle',()=>{if(d.open)menus.forEach(other=>{if(other!==d)closeMenu(other)})})
  d.addEventListener('focusout',e=>{if(e.relatedTarget&&!d.contains(e.relatedTarget))closeMenu(d)})
 }
 document.addEventListener('click',e=>menus.forEach(d=>{if(!d.contains(e.target)||e.target.closest('a'))closeMenu(d)}))
 document.addEventListener('keydown',e=>{if(e.key==='Escape')menus.filter(d=>d.open).forEach(d=>closeMenu(d,true))})
 all('[data-mode]',document.body).forEach(b=>b.addEventListener('click',()=>{
  mode=b.dataset.mode
  remember('portfolio-theme',mode)
  theme()
  closeMenu(b.closest('details'),true)
 }))
 all('[data-lang]').forEach(a=>a.addEventListener('click',()=>remember('portfolio-language',a.dataset.lang)))
 // Keep shared URLs stable. Offer the last chosen locale first when it differs.
 try{
  const pref=localStorage.getItem('portfolio-language')
  const option=all('[data-lang]').find(a=>a.dataset.lang===pref)
  if(option&&pref!==doc.lang)option.parentElement.prepend(option)
 }catch{}
 const hero=one('.hero')
 if(hero){
  const motion=matchMedia('(prefers-reduced-motion: no-preference) and (hover:hover) and (min-width:921px)')
  const reset=()=>['--tilt','--dx','--dy','--drift'].forEach(k=>hero.style.removeProperty(k))
  hero.addEventListener('pointermove',e=>{
   if(!motion.matches)return
   const rect=hero.getBoundingClientRect()
   const x=(e.clientX-rect.left)/rect.width-.5,y=(e.clientY-rect.top)/rect.height-.5
   hero.style.setProperty('--tilt',(-y*7)+'deg')
   hero.style.setProperty('--drift',x*26+'px')
   hero.style.setProperty('--dx',x*42+'px')
   hero.style.setProperty('--dy',y*32+'px')
  })
  hero.addEventListener('pointerleave',reset)
  motion.addEventListener('change',reset)
 }
 function select(buttons,current){buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===current)))}
 const choices=all('[data-article]')
 for(const b of choices)b.addEventListener('click',()=>{
  select(choices,b)
  all('[data-story]').forEach(s=>s.hidden=s.dataset.story!==b.dataset.article)
  const note=one('.notice')
  if(note)note.hidden=b.dataset.article!=='en'
 })
 for(const flow of all('.flow')){
  const buttons=all('[data-flow]',flow)
  const panels=all('.diagram',flow)
  buttons.forEach((b,i)=>b.addEventListener('click',()=>{
   select(buttons,b)
   panels.forEach((p,index)=>p.hidden=index!==i)
  }))
  for(const panel of panels){
   const steps=all('[data-step]',panel)
   let index=0
   function show(i){
    index=i
    select(steps,steps[i])
    one('p',panel).textContent=steps[i].dataset.desc
   }
   steps.forEach((step,i)=>step.addEventListener('click',()=>show(i)))
   one('[data-next]',panel).addEventListener('click',()=>show((index+1)%steps.length))
  }
 }
 const shots=all('[data-shot]')
 if(shots.length){
  let current=0
  const show=i=>{
   current=(i+shots.length)%shots.length
   const b=shots[current],name=b.getAttribute('aria-label')
   select(shots,b)
   one('.full').href=one('img',b).src
   one('.full img').src=one('img',b).src
   one('.full img').alt=name
   one('.galleryControls strong').textContent=(current+1)+' / '+shots.length+' · '+name
  }
  shots.forEach((b,i)=>b.addEventListener('click',()=>show(i)))
  all('[data-move]').forEach(b=>b.addEventListener('click',()=>show(current+Number(b.dataset.move))))
 }
})()
