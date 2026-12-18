const icons = {
 arrow:'M4 12h16m-6-6 6 6-6 6',down:'M12 4v16m-6-6 6 6 6-6',up:'M12 20V4m-6 6 6-6 6 6',back:'M20 12H4m6-6-6 6 6 6',
 external:'M5 19 19 5M6 5h13v13',download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',menu:'M3 6h18M3 12h18M3 18h18',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
 moon:'M21.5 13.4A9.5 9.5 0 0 1 10.6 2.5 9.6 9.6 0 1 0 21.5 13.4Z',
 chevron:'m6 9 6 6 6-6',code:'m7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
 github:'M9 21.5v-3.3c-4.5 1.4-4.5-2-6-2.5M15 21.5V18a3.5 3.5 0 0 0-1-2.6c3.3-.4 6.8-1.6 6.8-7a5.3 5.3 0 0 0-1.4-3.6c.4-1.2.3-2.4-.1-3.4-1 0-2.6.5-4.2 1.7a15 15 0 0 0-6.2 0C7.3 1.9 5.7 1.4 4.7 1.4c-.4 1-.5 2.2-.1 3.4a5.3 5.3 0 0 0-1.4 3.6c0 5.4 3.5 6.6 6.8 7A3.5 3.5 0 0 0 9 18v3.5'
}
export const icon=(id:keyof typeof icons)=>`<svg aria-hidden="true" class="icon ${id}" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.85"><path d="${icons[id]}"/></svg>`
export const shine = `<svg class="shine" width="40" height="40" viewBox="0 0 40 40" fill="currentColor" aria-hidden="true"><path d="M15 7Q16 20 29 22Q16 24 15 38Q13 24 1 22Q13 20 15 7"/><path d="M30 0Q31 8 39 9Q31 10 30 18Q29 10 21 9Q29 8 30 0"/></svg>`

// Lightweight project covers. The clinic uses its actual dashboard.
export function artwork(i:number,assets:string){
 if(i===1)return `<div class="art a1"><img src="${assets}dashboard.webp" alt="" width="1520" height="801"></div>`
 const covers=[
 `<g transform="rotate(-10 200 110)"><rect x="106" y="54" width="153" height="112" rx="18" fill="#6473cb"/><path d="M106 92V52q0-15 16-15h44l20 18h59q15 0 15 15v35Z" fill="#fff"/><rect x="104" y="75" width="160" height="94" rx="14" fill="#97a7fd"/><path d="M104 94Q104 79 118 79H249Q264 79 264 92V143Q264 166 245 166H122Q104 166 104 144Z" fill="#5663da"/><path fill="#d8ddff" d="M134 102H200V109H134ZM134 119H180V126H134Z"/></g>
 <g transform="rotate(10 250 135)"><rect x="200" y="83" width="99" height="85" rx="20" fill="#177990"/><rect x="200" y="78" width="99" height="84" rx="20" fill="#55d6ce"/><path fill="#fff" d="M240 102q0 -5 6 -2l28 17q6 4 0 8l-28 16q-6 3 -6 -2Z"/></g>`,
 '',
 `<path d="M116 83H284V177H116Z" fill="#ad564e"/><path d="M123 84H277V171H123Z" fill="#fff2d7"/><path d="M141 108h56v63h-56zM211 108h51v45h-51z" fill="#544675"/><path d="M145 113h48v58h-48zM216 113h41v35h-41z" fill="#aca1e9"/><path d="M110 77l20 -42h140l20 42v12H110Z" fill="#fff7df"/>${[0,1,2,3,4,5].map(j=>`<path fill="${j%2?'#fff6db':'#ec6b53'}" d="M${110+30*j} 76L${130+23.33*j} 35h23.33L${140+30*j} 76v7a15 15 0 0 1-30 0Z"/>`).join('')}<path d="M274 140v-9a11 11 0 1 1 22 0v9" fill="none" stroke="#744255" stroke-width="5"/><path d="M262 137h46l5 38h-56Z" fill="#e65a47"/><path d="M109 176H314" stroke="#813e52" stroke-width="6" stroke-linecap="round"/>`,
 `<path d="M104 78L200 39L296 78L200 119Z" fill="#453282"/><path d="M139 103v36q61 39 122 0V103l-61 24Z" fill="#7362c3"/><path d="M282 85v48" stroke="#ffbd45" stroke-width="5"/><circle cx="282" cy="140" r="9" fill="#ed9059"/>`,
 `<rect x="87" y="36" width="128" height="101" rx="22" fill="#7752b3"/><rect x="183" y="88" width="130" height="92" rx="22" fill="#e46e65"/><g fill="white" font-size="62" font-family="system-ui" font-weight="bold"><text x="124" y="105">ก</text><text x="225" y="156">A</text></g>`
 ]
 return `<div class="art a${i}"><svg aria-hidden="true" viewBox="0 0 400 210"><ellipse cx="205" cy="179" rx="120" ry="9" fill="#563771" opacity=".12"/><g fill="#fff"><path d="M315 34q2 16 15 17q-13 2-15 17q-2-15-15-17q13-1 15-17ZM75 117q2 12 12 14q-10 2-12 14q-2-12-12-14q10-2 12-14Z"/><circle cx="98" cy="57" r="4"/><circle cx="333" cy="122" r="5"/></g>${covers[i]}</svg></div>`
}
