import {sitemap} from '../render.ts'
export function GET(){
 return new Response(sitemap(),{headers:{'Content-Type':'application/xml; charset=utf-8'}})
}
