import { cpSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { page, routes, sitemap } from '../src/render.ts'
const destination='offline'
cpSync('public',destination,{recursive:true})
for(const route of routes){
 const dir=join(destination,route.path)
 mkdirSync(dir,{recursive:true})
 const {head,body}=page(route,true)
 writeFileSync(join(dir,'index.html'),`<!doctype html><html lang="${route.locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${head}</head><body>${body}</body></html>`)
}
writeFileSync(join(destination,'sitemap.xml'),sitemap())
console.log('Built '+routes.length+' local pages. Open offline/index.html.')
