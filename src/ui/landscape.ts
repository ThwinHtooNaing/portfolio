import { developer } from './developer.ts'
// All geometry lives in a common space so mountains, sky and figure can move independently.
const stars = (seed = 39) => {
  const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return Array.from({ length: 110 }, (_, i) => {
    const x = Math.round(620 + next() * 825),
      y = Math.round(85 + next() * 320)
    return i % 7
      ? `<circle cx="${x}" cy="${y}" r="${(0.5 + next() * 1.4).toFixed(1)}" opacity="${(0.4 + 0.6 * next()).toFixed(1)}"/>`
      : `<use href="#spark" x="${x}" y="${y}" style="animation-delay:-${i / 23}s"/>`
  }).join('')
}
const trees = (
  startX: number,
  endX: number,
  startY: number,
  rise: number,
  count: number,
  size: number,
) =>
  Array.from({ length: count }, (_, i) => {
    const progress = i / count,
      x = startX + progress * (endX - startX),
      y = startY + progress * rise
    return `<use href="#pine" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(size * (0.3 + 0.7 * Math.abs(Math.sin(i * 59.5)))).toFixed(2)})"/>`
  }).join('')
export function landscape() {
  return `<svg class="scene" viewBox="0 0 1440 620" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <linearGradient id="sky" x2="0" y2="1">
   <stop stop-color="var(--sky)"/><stop offset=".39" stop-color="var(--haze)"/><stop offset=".68" stop-color="var(--horizon)"/>
  </linearGradient>
  <radialGradient id="halo"><stop stop-color="var(--glow)" stop-opacity=".9"/><stop offset="1" stop-color="var(--glow)" stop-opacity="0"/></radialGradient>
  <linearGradient id="coat" x2=".8" y2="1"><stop stop-color="var(--coat-light)"/><stop offset=".52" stop-color="var(--coat-mid)"/><stop offset="1" stop-color="var(--coat-shade)"/></linearGradient>
  <linearGradient id="metal" x2=".64" y2="1"><stop stop-color="var(--laptop-light)"/><stop offset="1" stop-color="#8c90cb"/></linearGradient>
  <linearGradient id="steam" x2="0" y1="1" y2="0">
   <stop stop-opacity="0"/><stop offset=".2"/><stop offset=".55" stop-opacity=".85"/><stop offset="1" stop-opacity="0"/>
  </linearGradient>
  <path id="spark" d="M0 -7Q1 -1 6 0Q1 1 0 7Q-1 1 -6 0Q-1 -1 0 -7"/>
  <path id="pine" d="M0 0L-1 -10H-18L-9 -28L-15 -25L-5 -43L-11 -41L-4 -56L-8 -54L0 -82L7 -56L4 -58L10 -42L6 -43L14 -26L8 -29L19 -10H2L1 0Z"/>
  <path id="cloud" d="M0 34q2 -6 23 -7q3 -12 20 -11q14 -28 44 -9q14 -5 23 12q18 -4 23 6q33 1 38 9Z"/>
  <path id="bird" d="M-10 -4Q-4 -4 0 2Q3 -5 12 -7Q3 -2 0 5Q-5 -2 -10 -4Z"/>
 </defs>
 <path fill="url(#sky)" d="M0 0H1440V620H0Z"/>
 <circle cx="933" cy="299" r="390" fill="url(#halo)"/>
 <g fill="#fff8db" class="night twinkles">${stars()}</g>
 <g class="day sun"><circle cx="939" cy="288" r="78" fill="#fff9d9"/><circle cx="939" cy="288" r="91" stroke="#fff8db" stroke-opacity=".6"/></g>
 <g class="night moon"><path fill="#fff4ce" d="M928 153a56 56 0 1 0 61 70a50 50 0 0 1 -61 -70Z"/><use href="#spark" fill="#fff" x="975" y="174"/></g>
 <g fill="var(--cloud)" opacity=".7" class="clouds">
  <use href="#cloud" transform="translate(597 161) scale(.87 .6)"/><use href="#cloud" transform="translate(1245 123) scale(1.6 1.1)"/>
  <use href="#cloud" transform="translate(746 240) scale(.66 .45)"/><use href="#cloud" transform="translate(1167 214) scale(.56 .34)"/>
  <use href="#cloud" transform="translate(-89 203) scale(1.04 .9)"/>
  <path d="M712 312q-3 -9 56 -9q35 -30 66 -4q31 -7 47 6l119 7ZM1082 270q82 -2 91 -10l62 -2l34 11Z"/>
 </g>
 <g class="day" fill="#625188"><use href="#bird" x="804" y="196"/><use href="#bird" transform="translate(833 177) scale(.72)"/><use href="#bird" transform="translate(842 211) scale(.55)"/></g>
 <path fill="var(--far)" d="M0 380L49 367L94 402L154 429L260 440L411 493L583 448L678 403L700 405L779 355L812 359L863 325L879 332L899 325L926 344L947 342L979 368L1064 316L1130 346L1196 308L1233 317L1306 256L1330 264L1362 219L1382 236L1411 225L1440 201V620H0Z"/>
 <path fill="var(--ridge)" d="M0 409L49 405L108 430L156 441L225 474L385 515L576 454L633 441L678 421L700 423L809 377L851 389L924 365L1003 386L1119 353L1190 378L1264 334L1299 331L1361 284L1405 293L1440 264V620H0Z"/>
 <path fill="var(--water)" d="M375 525L640 434H1190V557H375Z"/>
 <path fill="var(--glow)" opacity=".8" d="M753 442l192 -3l46 3l-129 3ZM679 469l169 -4l48 2l-149 4ZM724 485l110 -3l61 2l-150 3ZM878 451l113 -3l-47 5Z"/>
 <g fill="var(--near)">
 <path d="M0 410L110 461L240 481L377 523L519 484L608 449L703 413L733 407L765 418L839 434H630L687 456L583 485L515 524L329 537H0Z M910 445L1070 395L1212 376L1310 359L1440 292V480H1000Z"/>
 ${trees(575, 729, 468, -55, 38, 0.32)}${trees(729, 826, 414, 24, 28, 0.22)}${trees(976, 1450, 436, -124, 76, 0.56)}
 </g>
 <g fill="var(--woods)">
 <path d="M0 450Q151 467 352 536L510 524L606 498L741 513L847 527L1027 472L1164 473L1440 352V620H0Z"/>
 ${trees(0, 170, 452, 55, 28, 0.78)}${trees(1188, 1474, 475, -113, 56, 1.04)}${trees(511, 730, 538, -23, 48, 0.45)}
 </g>
 <g fill="var(--forest)">
 ${trees(-20, 125, 510, 48, 22, 1.18)}${trees(1230, 1460, 506, -68, 27, 1.51)}
 <use href="#pine" transform="translate(1359 470) scale(2.6)"/><use href="#pine" transform="translate(1406 449) scale(3.57)"/><use href="#pine" transform="translate(1304 481) scale(2.08)"/>
 <path d="M0 489L199 543L448 571L670 549L876 532L953 501L1080 487L1269 472L1440 401V620H0Z"/>
 </g>
 <g class="signals" fill="none" stroke="var(--signal)" stroke-linecap="round">
 <path id="route" d="M770 361C785 282 852 285 911 243S1053 101 1161 156S1260 229 1317 201" stroke-width="1.8" stroke-dasharray="2 8"/>
 <use href="#route" class="packet" stroke-width="4" stroke-dasharray="5 800"/>
 <g fill="var(--signal)"><circle cx="770" cy="361" r="4"/><circle cx="911" cy="243" r="5"/><circle cx="1317" cy="201" r="4"/></g>
 </g>
 <g fill="var(--spark)" class="night fireflies"><use href="#spark" x="1005" y="289"/><use href="#spark" x="1226" y="288"/><use href="#spark" x="1260" y="357"/><use href="#spark" x="867" y="378"/><use href="#spark" x="741" y="231"/><use href="#spark" x="1171" y="200"/></g>
 ${developer()}
 <g fill="var(--ground)">
 <path d="M0 518Q348 619 721 563Q877 539 963 494L998 482L1060 485L1170 466L1218 477L1296 471L1352 459L1440 435V620H0Z"/>
 ${trees(1370, 1460, 481, -42, 12, 1.32)}
 </g>
 <path fill="var(--rock)" d="M947 504L989 483L1060 485L1170 466L1218 477L1240 476L1197 487L1144 488L1085 506L1030 505Z"/>
 <path fill="var(--rock)" opacity=".45" d="M825 553L958 515L1016 514L956 525ZM1134 501L1223 489L1165 503L1141 525Z"/>
 <path fill="var(--ground)" d="M1241 483q-8 -28 -21 -37q19 7 27 27q-3 -23 8 -39q-4 17 0 31q15 -28 27 -29q-15 22 -16 41Z"/>
 <path class="shore" fill="var(--paper)" d="M0 547Q297 612 574 579T1092 567T1440 551V622H0Z"/>
 </svg>`
}
