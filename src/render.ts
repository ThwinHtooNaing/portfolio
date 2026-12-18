import {copy,languages,owner,github,linkedin,gallery,skillSets} from './content/site.ts'
import type {Locale} from './content/site.ts'
import {projects} from './content/projects.ts'
import type {Project,Story} from './content/projects.ts'
import {landscape} from './ui/landscape.mjs'
import {icon,shine,artwork} from './ui/art.ts'

export const origin='https://thwinhtoonaing.me'
export const locales=Object.keys(languages) as Locale[]
const url=(locale:Locale,slug:string)=>[locale==='en'?'':locale,slug].filter(Boolean).join('/')
export const routes=locales.flatMap(locale=>['','projects',...projects.map(p=>'projects/'+p.slug)].map(slug=>({locale,slug,path:url(locale,slug)})))
export type Route=typeof routes[number]
export const translated=(route:Route)=>!route.slug.includes('/')||!!projects.find(p=>route.slug==='projects/'+p.slug)?.stories[route.locale]
const absolute=(path:string)=>origin+'/'+(path?path+'/':'')
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')

export function page(route:Route, offline=false){
 const {locale:l,slug,path}=route
 const t=copy[l],home=!slug,listing=slug==='projects',p=projects.find(p=>slug==='projects/'+p.slug)
 const root=offline?(path?'../'.repeat(path.split('/').length):'./'):'/'
 const link=(where='',language=l)=>root+(url(language,where)?url(language,where)+'/':'')+(offline?'index.html':'')
 const assets=root+'assets/'
 const anchor=(id:string)=> (home?'':link())+'#'+id
 const title=(p?p.name:listing?t.all:l==='en'?'Java Backend Developer':t.role)+' | '+owner
 const description=p?p.summaries[l]:listing?t.allIntro:t.role+' '+t.bio
 const canonical=absolute(translated(route)?path:slug)
 const alternates=routes.filter(r=>r.slug===slug&&translated(r)).map(r=>`<link rel="alternate" hreflang="${r.locale}" href="${absolute(r.path)}">`).join('')
 const data=home?{'@context':'https://schema.org','@type':'Person',name:owner,url:origin,sameAs:[github,linkedin],jobTitle:'Java backend developer'}:p?{'@context':'https://schema.org','@type':'SoftwareSourceCode',name:p.name,description,codeRepository:github+'/'+p.repo,author:{'@type':'Person',name:owner}}:null
 const head=`<title>${escape(title)}</title>
 <meta name="description" content="${escape(description)}">
 <meta name="theme-color" content="#bcbafb">
 <link rel="canonical" href="${canonical}">
 ${translated(route)?alternates+'<link rel="alternate" hreflang="x-default" href="'+absolute(slug)+'">':'<meta name="robots" content="noindex,follow">'}
 <meta property="og:title" content="${escape(title)}"><meta property="og:description" content="${escape(description)}"><meta property="og:type" content="website"><meta property="og:url" content="${canonical}">
 <meta property="og:image" content="${origin}/share.jpg"><meta property="og:image:alt" content="Thwin Htoo Naing, Java backend developer, illustrated beside a mountain lake"><meta name="twitter:card" content="summary_large_image">
 <link rel="icon" href="${root}mark.svg">
 ${data?' <script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>':''}
 <script>{let mode='system';try{let pref=localStorage.getItem('portfolio-theme');if(pref==='light'||pref==='dark')mode=pref}catch{}document.documentElement.dataset.mode=mode;document.documentElement.dataset.theme=mode==='system'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark' :'light'):mode}</script>
 <link rel="stylesheet" href="${root}portfolio.css">
 <script src="${root}interactions.js" defer></script>`
 const brand=`<a class="brand" href="${link()}" aria-label="${owner} · ${t.home}" lang="en">thn<span>.</span></a>`
 const links=`<a href="${home?'#projects':link('projects')}">${t.projects}</a><a href="${anchor('about')}">${t.about}</a><a href="#contact">${t.contact}</a>`
 const header=`<a class="skip" href="#main">${t.skip}</a>
 <header id="top" class="${home?'overlay':'solid'}"><nav class="wrap">
 ${brand}<div class="navlinks">${links}</div>
 <div class="tools">
 <a class="git" href="${github}" aria-label="GitHub">${icon('github')}</a>
 <details><summary aria-label="${t.language} · ${languages[l]}">${icon('globe')}<b>${l.toUpperCase()}</b>${icon('chevron')}</summary>
 <div class="popup">${locales.map(lang=>`<a lang="${lang}" href="${link(slug,lang)}" data-lang="${lang}" ${l===lang?'aria-current="page"':''}>${languages[lang]}</a>`).join('')}</div></details>
 <details><summary class="theme" aria-label="${t.theme}">${icon('sun')}${icon('moon')}</summary><div class="popup">${(['system','light','dark'] as const).map(mode=>`<button type="button" data-mode="${mode}">${t[mode]}</button>`).join('')}</div></details>
 <details class="mobile"><summary aria-label="${t.menu}">${icon('menu')}</summary><div class="popup">${links}</div></details>
 </div></nav></header>`
 const footer=`<footer id="contact"><div class="wrap"><div class="contact">
 <div><h2>${t.contactTitle}</h2><p>${t.contactText}</p></div><div class="actions"><a class="btn" href="${linkedin}">LinkedIn ${icon('external')}</a><a class="btn secondary" href="${github}">${icon('github')} GitHub</a></div>
 </div><div class="foot">${brand}<span>© ${new Date().getFullYear()} ${owner}</span><a href="#top">${t.top} ${icon('up')}</a></div></div></footer>`
 const tags=(tags:string[])=>`<ul class="tags" lang="en">${tags.map(tag=>`<li>${tag}</li>`).join('')}</ul>`
 const card=(item:Project,i:number)=>`<article class="card" id="${item.anchor}">
 <a href="${link('projects/'+item.slug)}">${artwork(i,assets)}
 <div class="cardCopy"><span class="label">${t.labels[i]}</span><${home?"h3":"h2"} lang="en">${item.name}</${home?"h3":"h2"}><p>${item.summaries[l]}</p>
 ${tags(item.tags.slice(0,3))}<span class="textlink">${t.read} ${icon('arrow')}</span></div></a></article>`
 const grid=`<div class="grid">${(home?projects.slice(0,3):projects).map(card).join('')}</div>`
 const about=`<section class="about wrap" id="about"><div><h2>${t.aboutTitle}</h2><p>${t.aboutText}</p><p>${t.aboutMore}</p></div>
 <dl id="skills">${skillSets.map((s,i)=>`<div><dt>${t.skills[i]}</dt><dd lang="en">${s}</dd></div>`).join('')}</dl></section>`
 const homepage=()=>`<div class="hero"><div class="sky">${landscape()}</div>
 <div class="wrap intro"><div class="hello"><span class="wave" aria-hidden="true">👋</span> ${t.intro}</div>
 <h1 lang="en">${owner}<span>.</span></h1>
 <p class="role">${t.role}</p><p class="bio">${t.bio}</p>
 <div class="actions"><a class="btn primary" href="#projects">${t.explore} ${icon('down')}</a>
 <a class="btn secondary" href="${assets}Thwin-Htoo-Naing-CV.pdf" download>${icon('download')} ${t.cv}</a></div></div></div>
 <section id="projects" class="wrap selected"><div class="sectionHead"><h2>${shine}${t.featured}</h2><a class="textlink" href="${link('projects')}">${t.all} ${icon('arrow')}</a></div>${grid}
 <div class="moreWork">${projects.slice(3).map(item=>`<a id="${item.anchor}" class="textlink" href="${link('projects/'+item.slug)}" lang="en">${item.name} ${icon('arrow')}</a>`).join('')}</div></section>${about}`
 const archive=()=>`<section id="projects" class="wrap listing"><a class="textlink" href="${link()}">${icon('back')} ${t.home}</a><h1>${t.all}</h1><p>${t.allIntro}</p>${grid}</section>`
 function details(item:Project){
  const i=projects.indexOf(item),next=projects[(i+1)%projects.length]
  const articleLang=item.stories[l]?l:'en'
  const available=locales.filter(key=>item.stories[key])
  const storyHTML=(lang:Locale,story:Story)=>{
   const txt=copy[lang], headings={en:['The problem','How I built it','Testing and trade-offs'],ja:['課題','実装方法','検証と課題'],th:['โจทย์','วิธีพัฒนา','การทดสอบและข้อแลกเปลี่ยน']}[lang]
   return `<div class="story" data-story="${lang}" lang="${lang}" ${lang!==articleLang?'hidden':''}>
    <h2>${story.title}</h2>
    <h3>${headings[0]}</h3><p>${story.problem}</p>
    <h3>${headings[1]}</h3><p>${story.decision}</p>
    <section class="flow"><h3>${txt.walk}</h3>
    <div class="choices">${story.flows.map(([name],j)=>`<button type="button" aria-pressed="${j===0}" data-flow="${j}">${name}</button>`).join('')}</div>
    ${story.flows.map(([name,nodes],j)=>`<div class="diagram" ${j?'hidden':''}><ol aria-label="${name}">${nodes.map(([node,desc],k)=>`<li><button type="button" aria-pressed="${k===0}" data-step="${k}" data-desc="${escape(desc)}"><span>0${k+1}</span>${node}</button></li>`).join('')}</ol>
    <p aria-live="polite">${nodes[0][1]}</p><button class="textlink" data-next>${txt.next} ${icon('arrow')}</button>
    <noscript><ol>${nodes.map(([node,desc])=>`<li>${node} — ${desc}</li>`).join('')}</ol></noscript></div>`).join('')}</section>
    <h3>${headings[2]}</h3><p>${story.check}</p></div>`
  }
  return `<article class="wrap study"><a class="textlink" href="${link('projects')}">${icon('back')} ${t.back}</a>
  <div class="studyHead"><div><span class="label">${t.detail} · ${t.labels[i]}</span><h1 lang="en">${item.name}</h1><p>${item.summaries[l]}</p>${tags(item.tags)}
  <div class="actions"><a class="btn" href="${github}/${item.repo}">${icon('github')} ${t.source}</a>
  ${item.demo?`<a class="btn secondary" href="${item.demo}">${i===4?t.open:t.demo} ${icon('external')}</a>`:''}</div></div>${artwork(i,assets)}</div>
  <div class="column">${l!==articleLang?`<p class="notice">${t.fallback}</p>`:''}
  ${available.length>1?`<div class="choices langchoice"><strong>${t.story}</strong>${available.map(lang=>`<button type="button" data-article="${lang}" lang="${lang}" aria-pressed="${lang===articleLang}">${languages[lang]}</button>`).join('')}</div>`:''}
  ${available.map(lang=>storyHTML(lang,item.stories[lang]!)).join('')}
  ${item.slug==='city-star'?`<section class="gallery"><h2>${t.gallery}</h2><a class="full" href="${assets}dashboard.webp"><img alt="Admin dashboard" src="${assets}dashboard.webp" width="1520" height="801" loading="lazy"></a><div class="galleryControls"><button aria-label="${t.previous}" data-move="-1">${icon('back')}</button><strong aria-live="polite" lang="en">1 / 10 · Admin dashboard</strong><button aria-label="${t.next}" data-move="1">${icon('arrow')}</button></div>
  <div class="thumbs">${gallery.map(([file,name],j)=>`<button aria-pressed="${!j}" data-shot="${j}" aria-label="${name}" lang="en"><img alt="" width="152" height="80" src="${assets}${file}.webp" loading="lazy"></button>`).join('')}</div></section>`:''}
  ${item.articles?.length?`<h2>${t.notes}</h2>${item.articles.map(a=>`<a href="${escape(a.url)}">${escape(a.title)}</a>`).join('')}`:''}
  <a class="textlink nextProject" href="${link('projects/'+next.slug)}">${t.another} · ${next.name} ${icon('arrow')}</a></div></article>`
 }
 return {head,body:header+'<main id="main">'+(p?details(p):listing?archive():homepage())+'</main>'+footer}
}
export const sitemap=()=>`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.filter(translated).map(r=>'<url><loc>'+absolute(r.path)+'</loc></url>').join('')}</urlset>`
