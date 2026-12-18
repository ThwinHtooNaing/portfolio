// All geometry lives in a common space so mountains, sky and figure can move independently.
const stars = (seed=39) => {
 const next=()=>((seed=seed*16807%2147483647)/2147483647)
 return Array.from({length:110},(_,i)=>{
  const x=Math.round(620+next()*825),y=Math.round(85+next()*320)
  return i%7 ? `<circle cx="${x}" cy="${y}" r="${(.5+next()*1.4).toFixed(1)}" opacity="${(.4+.6*next()).toFixed(1)}"/>` :
   `<use href="#spark" x="${x}" y="${y}" style="animation-delay:-${i/23}s"/>`
 }).join('')
}
const trees=(a,b,y,dy,n,size)=>Array.from({length:n},(_,i)=>{
 const t=i/n,x=a+t*(b-a),h=y+t*dy
 return `<use href="#pine" transform="translate(${x.toFixed(1)} ${h.toFixed(1)}) scale(${(size*(.3+.7*Math.abs(Math.sin(i*59.5)))).toFixed(2)})"/>`
}).join('')
export function landscape(){
 return `<svg class="scene" viewBox="0 0 1440 620" preserveAspectRatio="none" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <linearGradient id="sky" x2="0" y2="1">
   <stop stop-color="var(--sky)"/><stop offset=".39" stop-color="var(--haze)"/><stop offset=".68" stop-color="var(--horizon)"/>
  </linearGradient>
  <radialGradient id="halo"><stop stop-color="var(--glow)" stop-opacity=".9"/><stop offset="1" stop-color="var(--glow)" stop-opacity="0"/></radialGradient>
  <linearGradient id="coat" x2=".8" y2="1"><stop stop-color="#ffcb6a"/><stop offset=".52" stop-color="#ff9652"/><stop offset="1" stop-color="#d8503d"/></linearGradient>
  <linearGradient id="metal" x2=".64" y2="1"><stop stop-color="#dee0ff"/><stop offset="1" stop-color="#8c90cb"/></linearGradient>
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
 ${trees(575,729,468,-55,38,.32)}${trees(729,826,414,24,28,.22)}${trees(976,1450,436,-124,76,.56)}
 </g>
 <g fill="var(--woods)">
 <path d="M0 450Q151 467 352 536L510 524L606 498L741 513L847 527L1027 472L1164 473L1440 352V620H0Z"/>
 ${trees(0,170,452,55,28,.78)}${trees(1188,1474,475,-113,56,1.04)}${trees(511,730,538,-23,48,.45)}
 </g>
 <g fill="var(--forest)">
 ${trees(-20,125,510,48,22,1.18)}${trees(1230,1460,506,-68,27,1.51)}
 <use href="#pine" transform="translate(1359 470) scale(2.6)"/><use href="#pine" transform="translate(1406 449) scale(3.57)"/><use href="#pine" transform="translate(1304 481) scale(2.08)"/>
 <path d="M0 489L199 543L448 571L670 549L876 532L953 501L1080 487L1269 472L1440 401V620H0Z"/>
 </g>
 <g class="signals" fill="none" stroke="var(--signal)" stroke-linecap="round">
 <path id="route" d="M770 361C785 282 852 285 911 243S1053 101 1161 156S1260 229 1317 201" stroke-width="1.8" stroke-dasharray="2 8"/>
 <use href="#route" class="packet" stroke-width="4" stroke-dasharray="5 800"/>
 <g fill="var(--signal)"><circle cx="770" cy="361" r="4"/><circle cx="911" cy="243" r="5"/><circle cx="1317" cy="201" r="4"/></g>
 </g>
 <g fill="var(--spark)" class="fireflies"><use href="#spark" x="1005" y="289"/><use href="#spark" x="1226" y="288"/><use href="#spark" x="1260" y="357"/><use href="#spark" x="867" y="378"/><use href="#spark" x="741" y="231"/><use href="#spark" x="1171" y="200"/></g>
 ${developer()}
 <g fill="var(--ground)">
 <path d="M0 518Q348 619 721 563Q877 539 963 494L998 482L1060 485L1170 466L1218 477L1296 471L1352 459L1440 435V620H0Z"/>
 ${trees(1370,1460,481,-42,12,1.32)}
 </g>
 <path fill="var(--rock)" d="M947 504L989 483L1060 485L1170 466L1218 477L1240 476L1197 487L1144 488L1085 506L1030 505Z"/>
 <path fill="var(--rock)" opacity=".45" d="M825 553L958 515L1016 514L956 525ZM1134 501L1223 489L1165 503L1141 525Z"/>
 <path fill="var(--ground)" d="M1241 483q-8 -28 -21 -37q19 7 27 27q-3 -23 8 -39q-4 17 0 31q15 -28 27 -29q-15 22 -16 41Z"/>
 ⦃developer()} <path fill="var(--paper)" d="M0 547Q297 612 574 579T1092 567T1440 551V622H0Z"/>
 </svg>`
}

function developer(){
 return `<g stroke="#211e3f" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.5">
 <!-- Sneakers and folded legs -->
 <path fill="#232440" d="M1077 413Q1014 407 990 432L949 478L970 491L1040 456L1098 470Z"/>
 <path fill="#f5e9cf" d="M960 462L940 477L956 495L979 481Z"/>
 <path fill="#474984" d="M948 473L961 494Q949 514 902 515Q892 501 917 493L932 478Z"/>
 <path stroke="#fff3db" stroke-width="6" d="M904 511L957 495"/><path stroke="#ffe9cf" d="M928 487l6 4m-12 1l5 3"/>
 <path fill="#343664" d="M1156 422Q1171 472 1135 479L1068 482L1025 439L983 504L952 495L987 399Q995 378 1019 384L1093 421Z"/>
 <path stroke="#58568a" d="M971 474L997 407Q1003 396 1017 402L1052 431"/>
 <path fill="#fff3de" d="M956 480L945 502L967 512L980 487Z"/>
 <path fill="#50528b" d="M948 492L972 504L968 532Q952 538 903 525Q901 514 911 510L933 507Z"/>
 <path stroke="#fff3db" stroke-width="6" d="M907 522Q929 530 965 529"/><path stroke="#fff3db" d="M937 505l6 6m-15 -2l4 4"/>
 <!-- Hoodie -->
 <path fill="#ed7542" d="M1096 316Q1063 321 1053 363L1005 387L1032 410L1100 384Z"/>
 <path fill="url(#coat)" d="M1093 299Q1145 277 1165 334Q1182 361 1172 400Q1194 446 1165 453L1087 454L1071 413Q1052 375 1072 340Z"/>
 <path fill="#ca4d38" stroke="none" d="M1162 346Q1180 381 1164 404L1176 432L1124 442L1090 427L1115 405Z"/>
 <path fill="#fb8848" d="M1081 439Q1126 451 1175 432L1179 449Q1136 469 1087 457Z"/>
 <path fill="#ef9265" d="M1086 278L1087 312L1116 329L1131 287Z"/>
 <path fill="#ffb155" d="M1107 302Q1149 275 1177 315Q1191 342 1164 355L1121 335Z"/>
 <path stroke="#d65837" d="M1168 324Q1169 315 1145 315"/>
 <path fill="#ffc07d" d="M1043 387Q1004 374 985 394L990 407L1043 408Z"/>
 <path fill="url(#coat)" d="M1110 332Q1092 340 1092 372L1036 383L1043 417L1111 413Q1147 405 1148 352"/>
 <path fill="#ffb355" d="M1028 383L1045 381L1054 416L1034 418Z"/>
 <path stroke="#cf5834" d="M1092 373l18 7m-13 -15l15 8"/>
 <path stroke="#fff1b8" d="M1069 343l-4 21"/>
 <!-- Face, hair and headphones -->
 <g class="head">
 <path fill="#ffbc87" d="M1050 237Q1043 258 1047 269L1038 279L1047 283Q1048 311 1074 310L1096 298L1129 282L1124 229Z"/>
 <path fill="#24203f" d="M1057 250Q1038 255 1026 233Q1039 237 1046 223Q1029 221 1031 209Q1043 215 1056 204Q1069 192 1085 196Q1083 184 1073 181Q1093 178 1104 193Q1123 182 1142 201L1156 200L1151 210Q1175 219 1164 253L1170 264L1159 265Q1152 296 1131 303L1106 290L1091 273L1075 264L1069 236Z"/>
 <path fill="#40375b" stroke="none" d="M1039 229Q1051 230 1064 214Q1080 195 1100 206Q1082 205 1070 220L1051 236ZM1137 208Q1167 220 1156 248L1149 226Z"/>
 <path fill="none" stroke="#f9b45b" stroke-width="7" d="M1076 204Q1126 173 1125 259"/>
 <ellipse cx="1113" cy="263" rx="25" ry="30" fill="#38345c"/>
 <ellipse cx="1120" cy="264" rx="20" ry="26" fill="#9186dc"/>
 <ellipse cx="1122" cy="264" rx="12" ry="17" fill="#55508c" stroke="none"/>
 <path d="M1053 256q5 -4 10 0M1053 292q6 2 11 -3" stroke-width="2.7"/>
 <ellipse class="eye" fill="#211e3f" cx="1058" cy="269" rx="2" ry="4"/>
 <path stroke="#f38b6a" stroke-width="5" d="M1068 279l5 -1"/>
 </g>
 <!-- Laptop -->
 <path fill="url(#metal)" d="M929 335L992 344Q1000 345 1003 354L1024 409L1065 410L1067 416L1014 417L947 403L924 341Q922 334 929 335Z"/>
 <path stroke="#f7f6ff" stroke-width="4" d="M962 366l-6 5l9 7m8 -10l9 7l-5 5"/>
 <!-- Coffee -->
 <path fill="#ffda89" d="M1225 443Q1248 437 1241 455Q1236 464 1222 461Z"/>
 <path fill="#fff2d4" d="M1193 438L1228 438L1226 472Q1210 477 1197 472Z"/>
 <ellipse fill="#915244" cx="1210" cy="438" rx="18" ry="4"/>
 <path class="steam" stroke="#fff4e2" d="M1206 425Q1198 417 1206 408T1205 389M1216 426Q1224 415 1216 409"/>
 </g>`
}
