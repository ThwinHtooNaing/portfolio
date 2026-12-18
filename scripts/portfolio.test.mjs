import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {runInNewContext,Script} from 'node:vm'
import {routes,page,translated,sitemap,origin} from '../src/render.ts'
import {projects} from '../src/content/projects.ts'
const root=new URL('https://preview.invalid/')
const pages=new Map(routes.map(route=>[route.path,page(route)]))

test('all public pages have one title, H1 and valid structured data',()=>{
 assert.equal(pages.size,21)
 for(const [path,{head,body}] of pages){
  assert.equal(body.match(/<h1\b/g)?.length,1,path)
  assert.equal(head.match(/<title>/g)?.length,1,path)
  assert.match(head,/name="description"/)
  const ids=[...body.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
  assert.equal(new Set(ids).size,ids.length,path)
  for(const m of head.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/g))JSON.parse(m[1])
  for(const m of body.matchAll(/<img [^>]+>/g))assert.match(m[0],/\balt="/)
 }
})
for(const portable of [false,true])test((portable?'offline':'web')+' links, icons, gallery, anchors and CV resolve',()=>{
 for(const route of routes){
  const {head,body}=page(route,portable)
  const here=new URL((route.path?route.path+'/':'')+(portable?'index.html':''),root)
  for(const m of (head+body).matchAll(/\s(?:href|src)="([^"]+)"/g)){
   const url=new URL(m[1],here)
   if(url.origin!==root.origin)continue
   const path=url.pathname.slice(1).replace(/index\.html$/,'').replace(/\/$/,'')
   if(!pages.has(path)){
    assert.ok(existsSync(join('public',path)),route.path+' → '+path)
   }else if(url.hash){
    assert.ok(pages.get(path).body.includes('id="'+url.hash.slice(1)+'"'),route.path+' → '+url)
   }
  }
 }
})
test('language fallbacks point at English and stay out of the sitemap',()=>{
 for(const r of routes){
  const {head,body}=pages.get(r.path)
  const inMap=sitemap().includes('<loc>'+origin+'/'+(r.path?r.path+'/':'')+'</loc>')
  assert.equal(inMap,translated(r))
  if(!translated(r)){
   assert.ok(head.includes('noindex,follow'))
   assert.ok(head.includes('rel="canonical" href="'+origin+'/'+r.slug+'/"'))
   assert.match(body,/data-story="en" lang="en" >/)
  }else assert.ok(head.includes('hreflang="x-default"'))
 }
})
test('theme follows OS, respects manual override and handles blocked storage',()=>{
 const js=pages.get('').head.match(/<script>(.*?)<\/script>/)[1]
 for(const [saved,pref,want] of [['system',true,'dark'],['dark',false,'dark'],['light',true,'light'],['bad',false,'light'],[null,true,'dark']]){
  const dataset={}
  runInNewContext(js,{document:{documentElement:{dataset}},localStorage:{getItem(){if(saved===null)throw Error();return saved}},matchMedia:()=>({matches:pref})})
  assert.equal(dataset.theme,want)
 }
})
test('all case studies have labeled paths and complete step descriptions',()=>{
 for(const p of projects)for(const story of Object.values(p.stories)){
  assert.ok(story.flows.length)
  for(const [name,steps] of story.flows){
   assert.ok(name&&steps.length>=3)
   for(const [label,desc] of steps)assert.ok(label&&desc.length>=5)
  }
 }
 new Script(readFileSync('public/interactions.js','utf8'))
})
