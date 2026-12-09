/* Shubhly Calm: scenes for breathing and meditation, posture figures, and the recorded voice.
   The look is Shubhly's own: a sun behind a frosted-glass horizon with a smile of light on the glass.
   CalmScene(svg,kind,opts) -> {breath(ph,sec), progress(p), cue(i), side(s), ripple(), start(), stop(), still()}
   CalmPose(kind) -> svg string of a posture figure. CalmThumb(kind,c1,c2) -> small list icon. CalmVoice -> recorded clips. */
(function(){
let N=0;const NS='http://www.w3.org/2000/svg';
const cl=x=>x<0?0:x>1?1:x,lerp=(a,b,p)=>a+(b-a)*p,eio=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,p)=>{const A=hx(a),B=hx(b);return'#'+A.map((x,i)=>Math.round(lerp(x,B[i],p)).toString(16).padStart(2,'0')).join('')};
// sky palettes: top, middle, horizon glow, glass tint
const PAL={
 calm:['#24406E','#5F87B8','#F2CFAE','#C9DDEE'],box:['#302B6A','#7470BE','#F0C9BE','#DAD6F2'],anulom:['#1E4A52','#5A968A','#F3DBAE','#CDE5DA'],
 bhramari:['#4E3058','#B9705E','#FFD49C','#F4DCC4'],sunrise:['#232560','#4A3C7E','#E79A7C','#E9C9D2'],mindful:['#3E6488','#9DBFD4','#F5E4CE','#D8E7EF'],
 om:['#231E55','#5E4FAE','#E7B2A4','#D8D0F0'],body:['#244C40','#73A68B','#F0DFC0','#D6E7DC'],sleep:['#0B0E28','#1D2257','#3B356E','#7F86C8']};
const SUNRISE_END=['#5C86C2','#A9C4E4','#FFE2B8','#F3E6DA'];

/* ---------- posture figures (pictograms drawn as soft capsules) ---------- */
const POSE={
 floor:{base:'<ellipse cx="50" cy="80" rx="31" ry="4.6" class="pz-mat"/>',
  torso:'M41.5 28.5Q50 26 58.5 28.5Q61.5 29.6 61 33.5L58.2 52.5Q60.6 58 60.4 62.5L39.6 62.5Q39.4 58 41.8 52.5L39 33.5Q38.5 29.6 41.5 28.5Z',
  limbs:[['M44.5 63 L21 70.5',10.5],['M55.5 63 L79 70.5',10.5],['M21 71 L57 76.5',8],['M79 71 L43 76.5',8],['M41 32 L33.5 49',6.6],['M33.5 49 L25 64.5',5.6],['M59 32 L66.5 49',6.6],['M66.5 49 L75 64.5',5.6]],head:[50,17,8]},
 chair:{base:'<path d="M28.5 29.5 L30.5 66 M30 66 L73 66 M34 66 L34 92 M70 66 L70 92" class="pz-prop"/>',
  torso:'M42.5 27.6Q48.5 25.4 54.4 27.4Q57 28.6 56.6 32L55.2 56Q55 61.4 49 61.6L44.6 61.6Q40.4 61.4 40.6 57L40 32.4Q40 28.6 42.5 27.6Z',
  limbs:[['M46 57.5 L71 57.8',11],['M72 58.5 L73 87.5',8.6],['M73.6 89.4 L82.5 89.4',5.6],['M48.6 31.5 L54 46.5',6.4],['M54 46.5 L65 53',5.4]],head:[49,16.5,8]},
 lie:{base:'<rect x="4" y="66" width="92" height="5" rx="2.5" class="pz-mat"/><ellipse cx="13" cy="64.6" rx="9.5" ry="3" class="pz-prop2"/>',
  torso:'M23 52.6Q28 50.8 34 51.6L47 53.6Q53.4 54.4 53.6 58.6L53.6 61Q53 65 47.4 65L25 65Q21 64.6 21 60.4L21 56Q21.2 53.4 23 52.6Z',
  limbs:[['M52 59.6 L86.5 61',8.6],['M87.4 61.2 L89.4 54',5.4],['M27 63.6 L49.5 64.4',5]],head:[12.5,56.6,7.6]},
 stand:{base:'<ellipse cx="50" cy="93" rx="20" ry="3.2" class="pz-mat"/>',
  torso:'M41.5 23.6Q50 21.4 58.5 23.6Q61.2 24.6 60.8 28.4L58 49Q59.4 53.6 59 57L41 57Q40.6 53.6 42 49L39.2 28.4Q38.8 24.6 41.5 23.6Z',
  limbs:[['M46 57 L45.4 90',8.6],['M54 57 L54.6 90',8.6],['M41 27 L37.4 42',6.2],['M37.4 42 L36.4 55.5',5.4],['M59 27 L62.6 42',6.2],['M62.6 42 L63.6 55.5',5.4]],head:[50,12.6,7.6]}};
function poseInner(k,id,mat='#1C1A2E'){const P=POSE[k];return`${P.base.replace(/class="pz-mat"/,`fill="${mat}" opacity=".12"`).replace(/class="pz-prop2"/,`fill="${mat}" opacity=".16"`).replace(/class="pz-prop"/,`fill="none" stroke="${mat}" stroke-opacity=".28" stroke-width="3" stroke-linecap="round"`)}<g stroke="url(#${id})" fill="none" stroke-linecap="round" stroke-linejoin="round">${P.limbs.map(([d,w])=>`<path d="${d}" stroke-width="${w}"/>`).join('')}</g><path d="${P.torso}" fill="url(#${id})"/><circle cx="${P.head[0]}" cy="${P.head[1]}" r="${P.head[2]}" fill="url(#${id})"/>`}
window.CalmPose=function(k,c1='#F2B36B',c2='#D9773A'){const id='pz'+(++N);return`<svg viewBox="0 0 100 100" class="pz" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>${poseInner(k,id)}</svg>`};

/* ---------- small icons for the lists ---------- */
window.CalmThumb=function(k){const p=PAL[k]||PAL.calm,id='ct'+(++N),hz=26,sunY={sunrise:27,sleep:15,om:20,mindful:17}[k]||22;
 let extra='';
 if(k==='sleep')extra=`<circle cx="22" cy="15" r="6.5" fill="#FFF6E2"/><circle cx="25" cy="13" r="5.8" fill="${p[1]}"/>`+[[9,9],[30,24],[12,20],[33,8]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".9" fill="#fff" opacity=".85"/>`).join('');
 else extra=`<circle cx="22" cy="${sunY}" r="${k==='om'?7.5:6.5}" fill="url(#${id}s)"/>`;
 if(k==='om')extra+=`<circle cx="22" cy="20" r="11" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width=".9"/><circle cx="22" cy="20" r="14.5" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".8"/>`;
 if(k==='box')extra+=`<rect x="12.5" y="12.5" width="19" height="19" rx="4" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.1"/><circle cx="31.5" cy="12.5" r="1.8" fill="#fff"/>`;
 if(k==='anulom')extra+=`<circle cx="9" cy="${hz}" r="2" fill="#fff" opacity=".9"/><circle cx="35" cy="${hz}" r="2" fill="#fff" opacity=".45"/>`;
 if(k==='bhramari')extra+=`<path d="M12 12a14 14 0 0 0 0 20M32 12a14 14 0 0 1 0 20" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1"/>`;
 if(k==='sunrise')extra+=[0,1,2,3,4].map(i=>{const a=Math.PI+(i+1)*Math.PI/6;return`<path d="M${22+Math.cos(a)*10} ${sunY+Math.sin(a)*10}L${22+Math.cos(a)*13} ${sunY+Math.sin(a)*13}" stroke="#FFE6B8" stroke-width="1.4" stroke-linecap="round"/>`}).join('');
 if(k==='mindful')extra+=`<ellipse cx="22" cy="33" rx="9" ry="2" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width=".9"/><ellipse cx="22" cy="33" rx="15" ry="3.4" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width=".8"/>`;
 const fig=k==='body'?`<g transform="translate(4 4) scale(.36)">${poseInner('lie',id+'f','#FFFFFF')}</g>`:'';
 return`<svg viewBox="0 0 44 44" class="cthumb" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p[0]}"/><stop offset=".55" stop-color="${p[1]}"/><stop offset="1" stop-color="${p[2]}"/></linearGradient>
  <radialGradient id="${id}s" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#FFF1CF"/><stop offset=".45" stop-color="#FFC56A"/><stop offset="1" stop-color="#E9803A"/></radialGradient>
  <linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF6E6"/><stop offset="1" stop-color="#FFE1B8"/></linearGradient><clipPath id="${id}c"><rect width="44" height="44" rx="12"/></clipPath></defs>
  <g clip-path="url(#${id}c)"><rect width="44" height="44" fill="url(#${id})"/>${k==='body'?'':extra}<rect y="${hz}" width="44" height="${44-hz}" fill="${p[3]}" opacity=".55"/><path d="M0 ${hz}H44" stroke="#fff" stroke-opacity=".8" stroke-width=".8"/>${k==='body'?fig:''}${k==='sleep'?'':`<path d="M15 ${hz+5}q7 4 14 0" fill="none" stroke="#FFF3DC" stroke-opacity=".8" stroke-width="1.2" stroke-linecap="round"/>`}</g></svg>`};

/* ---------- the big scene ---------- */
window.CalmScene=function(svg,kind,o){o=Object.assign({pose:'lie'},o||{});
 const W=400,H=400,hz=kind==='body'?262:250,R=66,cx=200,id='cs'+(++N),P=PAL[kind]||PAL.calm,night=kind==='sleep';
 const sk=(x,y,r,a)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${a}" class="cz-st"/>`;
 let stars='';if(night){const rs=[17,83,131,47,201,257,311,353,29,167,229,283,337,97,149,373,61,241];rs.forEach((v,i)=>{stars+=sk((v*7+i*53)%380+10,(v*13+i*31)%(hz-40)+14,i%4?1.1:1.7,.35+(i%5)*.12)})}
 const rays=Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return`<path data-a="${a}" stroke="#FFE7BE" stroke-width="5" stroke-linecap="round"/>`}).join('');
 const fig=kind!=='body'?'':o.pose==='lie'?`<g id="${id}fig" transform="translate(34 ${hz-128}) scale(3.32)">${poseInner('lie',id+'fg','#FFFFFF')}</g>`:`<g id="${id}fig" transform="translate(${o.pose==='chair'?88:95} ${hz-190}) scale(2.1)">${poseInner(o.pose==='chair'?'chair':'floor',id+'fg','#FFFFFF')}</g>`;
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
 svg.innerHTML=`<defs>
  <linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="${hz}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${P[0]}"/><stop offset=".62" stop-color="${P[1]}"/><stop offset="1" stop-color="${P[2]}"/></linearGradient>
  <radialGradient id="${id}glow" cx="${cx}" cy="${hz}" r="${R*2.9}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${night?'#C9CCFF':'#FFB35C'}" stop-opacity=".6"/><stop offset=".45" stop-color="${night?'#8C90E0':'#F0805A'}" stop-opacity=".16"/><stop offset="1" stop-color="#F0805A" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id}sun" cx=".36" cy=".3" r=".85"><stop offset="0" stop-color="#FFF4D8"/><stop offset=".34" stop-color="#FFC970"/><stop offset=".74" stop-color="#F5953A"/><stop offset="1" stop-color="#DE6E2C"/></radialGradient>
  <radialGradient id="${id}moon" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#FFFBF0"/><stop offset="1" stop-color="#E6DCC6"/></radialGradient>
  <linearGradient id="${id}fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8EC"/><stop offset="1" stop-color="#FFE6C2"/></linearGradient>
  <linearGradient id="${id}band" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFB85C" stop-opacity="0"/><stop offset=".5" stop-color="#FFB24F" stop-opacity="1"/><stop offset="1" stop-color="#FFB85C" stop-opacity="0"/></linearGradient>
  <linearGradient id="${id}bandv" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FFB85C" stop-opacity="0"/><stop offset=".5" stop-color="#FFB24F" stop-opacity="1"/><stop offset="1" stop-color="#FFB85C" stop-opacity="0"/></linearGradient>
  <filter id="${id}frost" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="13"/></filter>
  <filter id="${id}soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>
  <radialGradient id="${id}mh"><stop offset=".3" stop-color="#D6D8FF" stop-opacity=".22"/><stop offset="1" stop-color="#D6D8FF" stop-opacity="0"/></radialGradient>
  <mask id="${id}mm" maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120"><circle r="34" fill="#fff"/><circle cx="15" cy="-9" r="30" fill="#000"/></mask>
  <clipPath id="${id}win"><rect width="${W}" height="${H}" rx="46"/></clipPath>
  <clipPath id="${id}top"><rect width="${W}" height="${hz}"/></clipPath><clipPath id="${id}low"><rect y="${hz}" width="${W}" height="${H-hz}"/></clipPath>
  ${fig?`<mask id="${id}fm" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><g class="cz-fmask">${fig.replace(`id="${id}fig"`,'')}</g></mask>`:''}
  <g id="${id}W">
   <rect width="${W}" height="${H}" fill="url(#${id}sky)" class="cz-sky"/>
   ${stars}
   <circle class="cz-glow" cx="${cx}" cy="${hz}" r="${R*2.9}" fill="url(#${id}glow)"/>
   <g class="cz-rings" fill="none" stroke="#FFF3DC" stroke-width="2"></g>
   <g class="cz-rays" opacity="0">${rays}</g>
   ${night?`<g class="cz-moon"><circle r="80" fill="url(#${id}mh)"/><circle r="34" fill="url(#${id}moon)" mask="url(#${id}mm)"/></g>`:`<circle class="cz-sun" r="${R}" fill="url(#${id}sun)"/>`}
   ${kind==='om'?`<text class="cz-omg" text-anchor="middle" dominant-baseline="central" font-size="58" fill="#FFF8EA" opacity=".92" font-family="'Noto Sans Devanagari','Kohinoor Devanagari','Devanagari Sangam MN',serif">ॐ</text>`:''}
   ${kind==='box'?`<rect class="cz-boxp" x="${cx-112}" y="${hz-206}" width="224" height="224" rx="34" fill="none" stroke="#FFF3DC" stroke-opacity=".4" stroke-width="2.2"/><circle class="cz-boxd" r="7" fill="#FFF6E4"/>`:''}
  </g></defs>
  <g clip-path="url(#${id}win)">
   <use href="#${id}W" clip-path="url(#${id}top)"/>
   <g clip-path="url(#${id}low)"><rect y="${hz}" width="${W}" height="${H-hz}" fill="${P[1]}"/><use href="#${id}W" filter="url(#${id}frost)" opacity=".92"/>
    <rect y="${hz}" width="${W}" height="${H-hz}" fill="${P[3]}" opacity=".34"/><rect y="${hz}" width="${W}" height="${H-hz}" fill="url(#${id}sky)" opacity=".08"/>
    <g class="cz-ripples" fill="none" stroke="#fff" stroke-width="1.6"></g>
    <path class="cz-smile" d="M${cx-62} ${hz+30} Q${cx} ${hz+66} ${cx+62} ${hz+30}" fill="none" stroke="#FFF3DC" stroke-width="5" stroke-linecap="round" filter="url(#${id}soft)"/>
    <path class="cz-smile2" d="M${cx-56} ${hz+30} Q${cx} ${hz+62} ${cx+56} ${hz+30}" fill="none" stroke="#FFF8EA" stroke-width="2" stroke-linecap="round"/>
    <g class="cz-sides"><ellipse class="cz-sL" cx="70" cy="${hz+6}" rx="70" ry="16" fill="#FFF0D0" filter="url(#${id}soft)" opacity="0"/><ellipse class="cz-sR" cx="330" cy="${hz+6}" rx="70" ry="16" fill="#FFF0D0" filter="url(#${id}soft)" opacity="0"/></g>
   </g>
   <path d="M0 ${hz+.5}H${W}" stroke="#fff" stroke-opacity=".75" stroke-width="1.6"/><path d="M0 ${hz+2.5}H${W}" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>
   ${fig?`<g class="cz-figwrap"><g filter="url(#${id}soft)" opacity=".35" transform="translate(0 6)">${fig.replace(`id="${id}fig"`,'').replace(/url\(#[\w]+fg\)/g,'#2A2140')}</g>${fig}<g mask="url(#${id}fm)"><rect class="cz-band" x="0" y="0" width="120" height="${H}" fill="url(#${id}band${o.pose==='lie'?'':'v'})" opacity="0"/></g></g>`:''}
   <rect width="${W}" height="${H}" rx="46" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
  </g>`;
 const q=s=>svg.querySelector(s),Wg=q('#'+id+'W'),sun=Wg.querySelector('.cz-sun'),moon=Wg.querySelector('.cz-moon'),glow=Wg.querySelector('.cz-glow'),raysG=Wg.querySelector('.cz-rays'),rayEls=[...raysG.children],
  rings=Wg.querySelector('.cz-rings'),omg=Wg.querySelector('.cz-omg'),boxd=Wg.querySelector('.cz-boxd'),stops=[...svg.querySelectorAll(`#${id}sky stop`)],
  rip=q('.cz-ripples'),smile=q('.cz-smile'),smile2=q('.cz-smile2'),sL=q('.cz-sL'),sR=q('.cz-sR'),band=q('.cz-band'),starEls=[...Wg.querySelectorAll('.cz-st')];
 // state
 const S={h:kind==='sunrise'?-.9:kind==='sleep'?.9:kind==='om'?.55:kind==='mindful'?.75:kind==='body'?.3:.15,from:0,to:0,t0:0,dur:1,ph:'rest',phT0:0,phDur:1,prog:0,cue:-1,side:'',em:[],rip:[],band:-1,bandTo:-1,lastRing:0,hum:false,boxI:0,run:false,raf:0};
 S.from=S.to=S.h;
 const baseH=S.h,LOW=kind==='calm'||kind==='box'||kind==='anulom'||kind==='bhramari'?-.05:baseH-.2,HIGH=kind==='calm'||kind==='box'||kind==='anulom'||kind==='bhramari'?1:baseH+.12;
 function draw(now){const tt=now/1000;
  // sun height: tweened on breath; sunrise rises with the session
  const p=cl((now-S.t0)/(S.dur*1000));S.h=lerp(S.from,S.to,eio(p));
  let h=S.h;if(kind==='sunrise')h=lerp(-.9,1.05,eio(cl(S.prog)))+(S.h-baseH)*.25;
  if(kind==='sleep')h=lerp(.9,.35,cl(S.prog));
  const cy=hz-h*R*1.25;
  if(sun){sun.setAttribute('cx',cx);sun.setAttribute('cy',cy)}
  if(moon)moon.setAttribute('transform',`translate(${cx+40} ${cy-30})`);
  if(omg){omg.setAttribute('x',cx);omg.setAttribute('y',cy+3)}
  const lift=cl((h+.3)/1.3);glow.setAttribute('cy',cy);glow.setAttribute('opacity',(night?.55:.45+.55*lift).toFixed(3));
  // rays breathe in with the in-breath and rest on hold
  const rOn=S.ph==='in'?cl((now-S.phT0)/(S.phDur*1000)):S.ph==='hold'?1:S.ph==='out'?1-cl((now-S.phT0)/(S.phDur*700)):kind==='sunrise'?cl(S.prog*1.6-.3):0;
  raysG.setAttribute('opacity',(night||kind==='om'?0:rOn*.85).toFixed(3));
  const shim=S.ph==='hold'?Math.sin(tt*3)*3:0;
  rayEls.forEach((r,i)=>{const a=+r.dataset.a,r1=R+16,r2=R+30+rOn*8+(i%2?0:shim);r.setAttribute('d',`M${(cx+Math.cos(a)*r1).toFixed(1)} ${(cy+Math.sin(a)*r1).toFixed(1)}L${(cx+Math.cos(a)*r2).toFixed(1)} ${(cy+Math.sin(a)*r2).toFixed(1)}`);r.setAttribute('opacity',i%2?.65:1)});
  // the smile of light on the glass brightens as the sun rises
  const sm=night?.12:.25+.75*lift;smile.setAttribute('opacity',(sm*.9).toFixed(3));smile2.setAttribute('opacity',(sm*.7).toFixed(3));
  // sky colours
  if(kind==='sunrise'){const k=eio(cl(S.prog));[PAL.sunrise[0],PAL.sunrise[1],PAL.sunrise[2]].forEach((c,i)=>stops[i].setAttribute('stop-color',mix(c,SUNRISE_END[i],k)))}
  if(night){starEls.forEach((s,i)=>s.setAttribute('opacity',((.3+.5*(.5+.5*Math.sin(tt*(.6+i%5*.17)+i)))*(1-S.prog*.55)).toFixed(3)))}
  // emitted rings (om chant, bhramari hum)
  if(S.hum&&now-S.lastRing>(kind==='om'?2200:900)){S.em.push(now);S.lastRing=now}
  S.em=S.em.filter(t=>now-t<5200);rings.innerHTML=S.em.map(t=>{const a=(now-t)/5200;return`<circle cx="${cx}" cy="${cy}" r="${(R+8+a*150).toFixed(1)}" stroke-opacity="${(.55*(1-a)).toFixed(3)}"/>`}).join('');
  // ripples on the glass (mindful)
  if(kind==='mindful'&&S.run&&now-S.lastRing>7000){S.rip.push(now);S.lastRing=now}
  S.rip=S.rip.filter(t=>now-t<7000);rip.innerHTML=S.rip.map(t=>{const a=(now-t)/7000;return`<ellipse cx="${cx}" cy="${hz+58}" rx="${(10+a*190).toFixed(1)}" ry="${(3+a*36).toFixed(1)}" stroke-opacity="${(.7*(1-a)).toFixed(3)}"/>`}).join('');
  // box breathing: a point of light walks the square, one side per phase
  if(boxd){const s=(S.boxI+(S.ph==='rest'?0:cl((now-S.phT0)/(S.phDur*1000))))%4,x0=cx-112,y0=hz-206,L=224,side=Math.floor(s),f=s-side;
   const pt=[[x0,y0+L-f*L],[x0+f*L,y0],[x0+L,y0+f*L],[x0+L-f*L,y0+L]][side];boxd.setAttribute('cx',pt[0].toFixed(1));boxd.setAttribute('cy',pt[1].toFixed(1))}
  // anulom: which side of the glass is lit
  const sl=S.side==='L'?1:0,sr=S.side==='R'?1:0;sL.setAttribute('opacity',lerp(+sL.getAttribute('opacity'),sl*.9,.08).toFixed(3));sR.setAttribute('opacity',lerp(+sR.getAttribute('opacity'),sr*.9,.08).toFixed(3));
  // body scan band
  if(band){S.band=S.band<0?S.bandTo:lerp(S.band,S.bandTo,.025);const on=S.bandTo>=0&&S.bandTo<=1,all=S.bandTo>1;
   const bo=+band.getAttribute('opacity'),target=on?.85:all?.55:0;band.setAttribute('opacity',lerp(bo,target,.04).toFixed(3));
   if(o.pose==='lie'){const x=lerp(334,64,cl(S.band));band.setAttribute('x',(all?0:x-60).toFixed(1));band.setAttribute('width',all?W:120)}
   else{const y=lerp(hz-20,hz-170,cl(S.band));band.setAttribute('y',(all?0:y-55).toFixed(1));band.setAttribute('height',all?H:110);band.setAttribute('width',W)}}}
 function loop(now){draw(now);if(S.run)S.raf=requestAnimationFrame(loop)}
 const api={
  breath(ph,sec){const now=performance.now();S.from=S.h;S.t0=now;S.dur=sec;S.ph=ph;S.phT0=now;S.phDur=sec;
   if(ph==='in')S.to=HIGH;else if(ph==='out')S.to=LOW;else S.to=S.h;
   if(kind==='box'&&ph!=='rest')S.boxI=(S.boxI+(S._b?1:0))%4,S._b=1;S.hum=(ph==='out'&&(kind==='bhramari'))||ph==='chant';if(ph==='chant'){S.ph='out';S.to=LOW}
   if(!S.run)draw(now)},
  rest(){api.breath('rest',2);S.to=baseH;S.hum=false},
  progress(p){S.prog=p},
  cue(i){S.cue=i;if(kind==='body'){const U=[-1,0,.18,.36,.5,.66,.6,.82,.95,2,2,-1];S.bandTo=U[i]??-1}
   if(kind==='om')S.hum=i>=2&&i<=4},
  side(s){S.side=s},
  start(){if(S.run)return;S.run=true;S.raf=requestAnimationFrame(loop)},
  stop(){S.run=false;cancelAnimationFrame(S.raf)},
  still(){draw(performance.now())}};
 api.still();return api};

/* ---------- recorded voice ---------- */
const BASE=(()=>{try{const sc=[...document.scripts].find(x=>/calm\.js/.test(x.src));return new URL('med/',sc.src).href}catch(e){return'med/'}})();
const CACHE={};
window.CalmVoice={base:BASE,
 load(names,ctx){names.forEach(n=>{if(!CACHE[n])CACHE[n]=fetch(BASE+n+'.m4a').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,no)=>ctx.decodeAudioData(a,ok,no))).catch(()=>{delete CACHE[n];return null})})},
 // play a clip after `delay` seconds; resolves to the source node (or null if it could not play in time)
 play(name,ctx,delay=0,dest){const p=CACHE[name];if(!p||!ctx)return Promise.resolve(null);const t0=Date.now();
  return p.then(b=>{if(!b||Date.now()-t0>3000)return null;try{if(ctx.state==='suspended')ctx.resume();const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;g.gain.value=1;s.connect(g);g.connect(dest||ctx.destination);s.start(ctx.currentTime+delay);return s}catch(e){return null}})},
 has(name){return!!CACHE[name]}};
})();
