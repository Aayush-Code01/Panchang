/* Panchang: tabs (Today, Plan, Personal, Professional, Practice). Shared by all copies.
   Uses globals from the page: Astronomy, Panchang, calc, segments, verdict, TARA, VI, I, sv, ls, $, fmt, hm, ist,
   todayIST, haptic, M, render, openSheet. Per-copy config: window.ME = {name, self:true|false, her:bool} */
(function(){
const ME=Object.assign({name:'You',self:true},window.ME||{});
const NAKN=Panchang.NAK,RS=['Aries','Taurus','Gemini','Cancer','Leo','Virgo','Libra','Scorpio','Sagittarius','Capricorn','Aquarius','Pisces'];
const WDN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],WDS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const TARAN=['Janma','Sampat','Vipat','Kshema','Pratyari','Sadhana','Naidhana','Mitra','Parama Mitra'];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ic=p=>sv(p,22);
const IC={
 today:ic('<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2M12 19.2v2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M2.8 12h2M19.2 12h2M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/>'),
 plan:ic('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4"/>'),
 heart:ic('<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>'),
 work:ic('<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3.5 13h17"/>'),
 home:ic('<path d="M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5h4v5"/>'),
 car:ic('<path d="M4.5 16.5v-4l2-5h11l2 5v4zM7 16.5V19M17 16.5V19"/><circle cx="8" cy="13.3" r=".9"/><circle cx="16" cy="13.3" r=".9"/>'),
 travel:ic('<path d="M4 12l16-7-6 16-2.5-6.5z"/>'),
 health:ic('<path d="M3 12h4l2-5 4 10 2-5h6"/>'),
 learn:ic('<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/>'),
 gift:ic('<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M12 9v11M4 13h16M12 9c-1.5-3-5-3.5-5-1.2C7 9 9.5 9 12 9zm0 0c1.5-3 5-3.5 5-1.2C17 9 14.5 9 12 9z"/>'),
 coin:ic('<circle cx="12" cy="12" r="8.5"/><path d="M9 8.5h6M9 11.5h6M11 8.5c2.6 0 2.6 3 0 3h-1.5l4 4"/>'),
 back:sv('<path d="M15 5l-7 7 7 7"/>',18),
 plus:sv('<path d="M12 5v14M5 12h14"/>',18),
 check:'<svg width="13" height="10" viewBox="0 0 13 10"><path d="M1.5 5l3.5 3.5L11.5 1.5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
IC.lotus=I.lotus;IC.spark=I.spark;IC.wind=sv('<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>',20);
const gearHTML=()=>{const g=$('gearBtn');return g?g.innerHTML:''};

/* ---------- helpers ---------- */
function loc(){const v=($('loc')||{}).value||'28.4595,77.0266';const [a,b]=v.split(',').map(Number);return isFinite(a)?[a,b]:[28.4595,77.0266]}
const addDays=(ds,n)=>new Date(+new Date(ds+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const dObj=ds=>new Date(ds+'T00:00:00Z');
const SEL=()=>{const d=$('date')&&$('date').value;return d||todayIST()};
function dayLabel(ds){const d=Math.round((dObj(ds)-dObj(todayIST()))/864e5);if(d===0)return'Today';if(d===1)return'Tomorrow';return dObj(ds).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'})}
const hIST=t=>ist(t).getUTCHours()+ist(t).getUTCMinutes()/60;
function personDay(r,b){const t=((r.nak.idx-b.nak+27)%27)%9,house=((r.moonRashi.idx-b.rashi+12)%12)+1;
  return{tara:{name:TARAN[t]},chandra:{house,q:[1,3,6,7,10,11].includes(house)?'good':[4,8,12].includes(house)?'bad':'mixed',ashtama:house===8}}}
const vFor=(r,b)=>verdict(personDay(r,b));
const VK={good:'k-good',mixed:'k-mixed',slow:'k-slow'};
const vPill=(vc,vt)=>`<span class="kpill ${VK[vc]}">${VI[vc].replace(/width="\d+" height="\d+"/,'width="16" height="16"')}${vt.replace(' day','')}</span>`;
const people=()=>ls.get('people',[]);
const savePeople=a=>ls.set('people',a);
const partner=()=>people().find(p=>p.rel==='Partner');
/* who is using the app: age bands and gender shape what we suggest */
const AGE=(()=>{const b=ME.birth;if(!b||!b.dob)return null;const [y,m,d]=b.dob.split('-').map(Number),t=new Date();let n=t.getFullYear()-y;if(t.getMonth()+1<m||(t.getMonth()+1===m&&t.getDate()<d))n--;return n})();
const MINOR=AGE!=null&&AGE<18,CHILD=AGE!=null&&AGE<13,SENIOR=AGE!=null&&AGE>=65,GEN=ME.gender||'';
const REL={Partner:'#C77A6E',Child:'#D6A64E',Parent:'#7F9C77',Sibling:'#6E8FB8',Friend:'#9A86B8'};

/* ---------- birth chart for a person ---------- */
function ayan(d){const y=2000+(d.getTime()-Date.UTC(2000,0,1,12))/31557600000;return 23.853+(y-2000)*.013969}
const n360=x=>((x%360)+360)%360;
function moonSid(dt){return n360(Astronomy.Ecliptic(Astronomy.GeoVector('Moon',dt,true)).elon-ayan(dt))}
function birthChart(dob,time,lat,lon){const [y,m,d]=dob.split('-').map(Number);const [hh,mm]=(time||'12:00').split(':').map(Number);
  const dt=new Date(Date.UTC(y,m-1,d,hh,mm)-5.5*3600e3),ms=moonSid(dt),nak=Math.floor(ms/(360/27)),rashi=Math.floor(ms/30);
  let lagna=null,unsure=false;
  if(time){const lst=n360(Astronomy.SiderealTime(dt)*15+lon)*Math.PI/180,eps=23.4393*Math.PI/180,ph=lat*Math.PI/180;
    lagna=Math.floor(n360(n360(Math.atan2(Math.cos(lst),-(Math.sin(lst)*Math.cos(eps)+Math.tan(ph)*Math.sin(eps)))*180/Math.PI)-ayan(dt))/30)}
  else{const a=moonSid(new Date(Date.UTC(y,m-1,d,0,0)-5.5*3600e3)),b=moonSid(new Date(Date.UTC(y,m-1,d,23,59)-5.5*3600e3));unsure=Math.floor(a/(360/27))!==Math.floor(b/(360/27))}
  return{nak,rashi,lagna,unsure,pada:Math.floor((ms%(360/27))/(360/108))+1}}

/* ---------- compatibility (gentle, traditional) ---------- */
const GANA=[],NADI=[];[[0,4,6,7,12,14,16,21,26],[1,3,5,10,11,19,20,24,25],[2,8,9,13,15,17,18,22,23]].forEach((L,g)=>L.forEach(n=>GANA[n]=g));
[[0,5,6,11,12,17,18,23,24],[1,4,7,10,13,16,19,22,25],[2,3,8,9,14,15,20,21,26]].forEach((L,g)=>L.forEach(n=>NADI[n]=g));
const LORD=[2,5,3,1,0,3,5,2,4,6,6,4];// Su0 Mo1 Ma2 Me3 Ju4 Ve5 Sa6
const FR=[[0,1,1,0,1,-1,-1],[1,0,0,1,0,0,0],[1,1,0,-1,1,0,0],[1,-1,0,0,0,1,0],[1,1,1,-1,0,-1,0],[-1,-1,0,1,0,0,1],[-1,-1,-1,1,0,1,0]];
function match(a,b){const out=[];
  const n=((b.rashi-a.rashi+12)%12)+1,bh=[1,7,3,11,4,10].includes(n)?3:(LORD[a.rashi]===LORD[b.rashi]||FR[LORD[a.rashi]][LORD[b.rashi]]>0)?2:1;
  out.push(['Emotional bond',bh,bh===3?'Your Moon signs sit in an easy, supportive pattern. You tend to feel understood by each other.':bh===2?'Your Moon signs differ, but their ruling planets get along, which softens the gap.':'Your moods can run on different rhythms. Talking about feelings early and kindly keeps the bond close.']);
  const f1=FR[LORD[a.rashi]][LORD[b.rashi]],f2=FR[LORD[b.rashi]][LORD[a.rashi]],gm=(f1>=0&&f2>=0)?(f1+f2>=1?3:2):1;
  out.push(['Friendship',gm,gm===3?'The planets ruling your Moon signs are natural friends. Easy companionship.':gm===2?'A steady, respectful friendship that grows with shared plans.':'You see the world a little differently. Curiosity about each other\'s view helps a lot.']);
  const ga=GANA[a.nak],gb=GANA[b.nak],gn=ga===gb?3:(ga+gb===1)?2:1;
  out.push(['Temperament',gn,gn===3?'Similar natures. You handle life at a similar pace.':gn===2?'Close temperaments, with small differences that keep things interesting.':'One of you is more intense, the other gentler. Patience turns this into balance.']);
  const T=[1,3,5,7,8],t1=((b.nak-a.nak+27)%27)%9,t2=((a.nak-b.nak+27)%27)%9,tg=(T.includes(t1)?1:0)+(T.includes(t2)?1:0),tr=tg===2?3:tg===1?2:1;
  out.push(['Luck together',tr,tr===3?'Your birth stars support each other. Good things tend to happen when you plan together.':tr===2?'Mostly supportive. Pick good days for big joint decisions.':'Choose good days for important decisions together. The Plan tab helps.']);
  const nd=NADI[a.nak]!==NADI[b.nak]?3:1;
  out.push(['Health & family',nd,nd===3?'Different nadis, traditionally a healthy sign for family life.':'Same nadi. Tradition suggests looking after each other\'s rest and health a little more.']);
  const sc=out.reduce((s,x)=>s+x[1],0);
  const head=sc>=13?'A warm, natural match':sc>=10?'A good match with room to grow':'A match that grows with care';
  return{head,out}}

/* ---------- activities ---------- */
const DH=[3,11,20,25],CH=[6,14,21,22,23],LG=[0,7,12],MR=[4,13,16,26];
const U=(...a)=>[...new Set(a.flat())];
const ACT={
 love:{t:'Love & marriage',s:'dates, proposals, wedding talks',ic:'heart',a:[
  {id:'compat',t:'Compatibility finder',d:'see how two people match',special:1},
  {id:'date',t:'A date or a heart-to-heart',d:'first date, saying how you feel',naks:U(MR,LG,[3,11,14]),wds:[1,3,5]},
  {id:'propose',t:'Proposal or engagement',d:'asking the big question, roka',naks:[3,4,9,11,12,14,16,18,20,25,26],wds:[1,3,4,5],grow:1},
  {id:'talk',t:'An important conversation',d:'clearing the air, big decisions together',naks:U(LG,MR,[3,21]),wds:[1,3,4]},
  {id:'wedding',t:'Fix a wedding date',d:'for the families to discuss with their pandit',naks:[3,4,9,11,12,14,16,18,20,25,26],wds:[1,3,4,5],grow:1}]},
 home:{t:'Home & property',s:'moving, buying, building',ic:'home',a:[
  {id:'griha',t:'Move into a new home',d:'griha pravesh',naks:U(DH,MR,[21,22,23]),wds:[1,3,4,5],grow:1},
  {id:'property',t:'Buy or book property',d:'flat, house, land',naks:U(DH,[4,7,9,12,16,26]),wds:[4,5,1]},
  {id:'build',t:'Start construction or renovation',d:'foundation, big repairs',naks:U(DH,[4,7,12,13,16,21]),wds:[1,3,4,5]},
  {id:'vehicle',t:'Buy a vehicle',d:'car, bike, scooter',naks:U(CH,LG,MR),wds:[1,3,4,5]}]},
 travel:{t:'Travel',s:'trips, journeys, moving cities',ic:'travel',a:[
  {id:'trip',t:'Start a journey',d:'holiday, work trip, pilgrimage',naks:[0,4,6,7,12,16,21,22,26],wds:[1,3,4,5],travel:1},
  {id:'relocate',t:'Move to a new city',d:'relocating, a long stay abroad',naks:[0,6,7,12,16,21,26],wds:[1,3,4,5],travel:1}]},
 health:{t:'Health & body',s:'treatment, new habits',ic:'health',a:[
  {id:'treat',t:'Start a treatment',d:'a new course of care or therapy',naks:U(LG,DH,MR),wds:[0,1,3,4],note:'For anything urgent or surgical, always follow your doctor\'s timing.'},
  {id:'fit',t:'Start a fitness habit',d:'gym, yoga, running',naks:U(LG,[4,6,21,22]),wds:[0,2,4]},
  {id:'diet',t:'Begin a fast or detox',d:'vrat, a cleaner routine',naks:U(LG,[21,26]),wds:[1,4],anyT:1}]},
 learn:{t:'Learning',s:'courses, skills, exams',ic:'learn',a:[
  {id:'course',t:'Start a course or class',d:'new skill, music, language',naks:[0,6,7,12,13,14,21,22,23,26],wds:[0,3,4],grow:1},
  {id:'exam',t:'Exam or test day check',d:'see how the day looks for you',naks:U(LG,[6,21,26]),wds:[3,4]}]},
 spirit:{t:'Spiritual',s:'puja, mantra, giving',ic:'lotus',a:[
  {id:'puja',t:'Puja or havan at home',d:'katha, havan, special prayers',naks:[3,7,11,12,16,20,21,25,26],wds:[1,4,5],anyT:1},
  {id:'mantra',t:'Begin a mantra practice',d:'start a daily jap or sadhana',naks:[0,6,7,12,21,26],wds:[1,4],anyT:1},
  {id:'donate',t:'Donate or give',d:'charity, feeding, helping',naks:U(LG,MR,DH),wds:[4,6],anyT:1}]},
 family:{t:'Family events',s:'naming, mundan, functions',ic:'gift',a:[
  {id:'naming',t:'Naming ceremony',d:'namkaran',naks:[0,3,4,6,7,12,13,14,16,20,21,22,23,25,26],wds:[1,3,4,5]},
  {id:'mundan',t:'Mundan',d:'first haircut',naks:[0,4,6,7,12,13,14,21,22,23,26],wds:[1,3,4,5]},
  {id:'party',t:'Party or family function',d:'birthday, anniversary, get-together',naks:U(MR,LG,[3,21]),wds:[1,3,4,5]}]},
 career:{t:'Career',s:'jobs, meetings, launches',ic:'work',a:[
  {id:'job',t:'Interview or joining',d:'new job, internship, new role',naks:[0,3,6,7,11,12,13,16,20,21,25,26],wds:[1,3,4,5]},
  {id:'meet',t:'Important meeting',d:'boss, client, appraisal, negotiation',naks:U(LG,MR,DH,[21]),wds:[3,4,0]},
  {id:'raise',t:'Ask for a raise',d:'salary talk, promotion',naks:[3,7,12,21,26,11],wds:[4,3]},
  {id:'launch',t:'Launch something new',d:'product, business, website',naks:[0,3,7,11,12,13,20,21,25,26],wds:[3,4,5],grow:1},
  {id:'resign',t:'Resign or move on',d:'notice, exit talk',naks:U(DH,[6,7,16]),wds:[3,5]}]},
 money:{t:'Money',s:'invest, buy, borrow, sign',ic:'coin',a:[
  {id:'invest',t:'Invest',d:'stocks, gold, mutual funds, FD',naks:[0,3,7,12,21,26,11,20],wds:[3,4,5],grow:1},
  {id:'buy',t:'Big purchase',d:'phone, gadgets, jewellery',naks:U(CH,LG,MR),wds:[3,4,5]},
  {id:'loan',t:'Take a loan or start an EMI',d:'home loan, car loan, credit',naks:[6,14,21,22,23],wds:[3,4]},
  {id:'repay',t:'Repay a loan',d:'close a debt, prepay',naks:U(LG,CH,DH),wds:[2],anyT:1},
  {id:'sign',t:'Sign a contract',d:'deal, agreement, partnership',naks:U(DH,LG,[13,16]),wds:[3,4,5]}]}
};
const RIKTA=new Set(['Chaturthi','Navami','Chaturdashi','Amavasya']);
function scoreDay(r,a,b){const p=personDay(r,b);if(p.chandra.ashtama)return{s:-9,why:[]};
  if(!a.anyT&&RIKTA.has(r.tithi.name))return{s:-9,why:[]};
  let s=0;const why=[];
  if(a.naks.includes(r.nak.idx)){s+=3;why.push(`${r.nak.name} star suits it`)}
  const tq=TARA[p.tara.name][0];if(tq==='good'){s+=2;why.push('a strong day for '+(ME.self?'you':ME.name))}else if(tq==='bad')s-=3;
  if(p.chandra.q==='good')s+=1;else if(p.chandra.q==='bad')s-=2;
  if(a.wds.includes(r.wd)){s+=1;why.push(WDN[r.wd]+' suits it')}
  if(r.yoga.bad)s-=1;if(r.karana.vishti&&!a.anyT)s-=2;if(a.grow&&r.tithi.paksha==='Shukla'){s+=.5;why.push('waxing moon')}
  return{s,why}}
function windows(r,a,after){const ok=new Set(['best','good'].concat(a.travel?['ok']:[]));
  return segments(r).filter(g=>ok.has(g.cls)).map(g=>({a:Math.max(g.a,after||0),b:g.b,cls:g.cls,tag:g.tag})).filter(g=>g.b-g.a>=20*60e3&&hIST(g.a)>=6&&hIST(g.a)<21.5)
    .sort((x,y)=>(y.cls==='best')-(x.cls==='best')||(y.b-y.a)-(x.b-x.a))}
function findTimes(a,b,days=30){const [lat,lon]=loc(),t0=SEL()>todayIST()?SEL():todayIST(),now=Date.now(),out=[];
  for(let i=0;i<days;i++){const ds=addDays(t0,i),r=calc(ds,lat,lon),sc=scoreDay(r,a,b||BIRTH);if(sc.s<3)continue;const w=windows(r,a,ds===todayIST()?now:0);if(!w.length)continue;out.push({ds,r,s:sc.s,why:sc.why,w})}
  return out}
function quick(a){const L=findTimes(a,BIRTH,30),t=SEL()>todayIST()?SEL():todayIST(),td=L.find(x=>x.ds===t);return td?{tq:'good',lab:'Today'}:L.length?{tq:'mixed',lab:shortD(L[0].ds).replace(/ \w+$/,'').replace('Tomorrow','Tmrw')}:{tq:'slow',lab:'Later'}}

/* ---------- views ---------- */
const view={plan:['home'],personal:['home'],work:['home']};
const MOOD={love:['#EE8F86','#C4566C'],home:['#E9AE72','#C06B3C'],travel:['#86BCE6','#4A7FBF'],health:['#A6CF9C','#4F9467'],learn:['#A7A5EA','#6460B6'],spirit:['#F6CB6A','#E0832F'],family:['#D2A8E6','#9465B8'],money:['#8FD0B0','#2F8A6A'],career:['#97ABD3','#4E6A9C']};
const GL={love:'<path d="M12 20.5s-7.6-4.6-9.4-9.1C1.2 7.8 3.5 4.6 6.9 4.6c2 0 3.6 1 5.1 2.9 1.5-1.9 3.1-2.9 5.1-2.9 3.4 0 5.7 3.2 4.3 6.8-1.8 4.5-9.4 9.1-9.4 9.1z" fill="#fff"/><path d="M8.2 8.2c-1.4.2-2.3 1.4-2 2.8" stroke="var(--c2)" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".5"/>',
 home:'<path d="M3 11.3 12 3.6l9 7.7V20a1 1 0 0 1-1 1h-5.3v-5.6H9.3V21H4a1 1 0 0 1-1-1z" fill="#fff"/><rect x="10" y="9.2" width="4" height="3.4" rx=".7" fill="#FFD27A"/>',
 travel:'<circle cx="17.5" cy="7" r="3.2" fill="#FFE29A"/><path d="M2.5 16.5h19" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".55"/><path d="M3.5 13.2 9 12l4.6-6.2 1.6.4-2 5.4 5.3-.9 1.3 1.1-5.6 2.6-1.3 4.6-1.2.4-.6-4.1-4.7.8z" fill="#fff"/>',
 health:'<path d="M19.5 4.5C10.5 4.2 4.5 8.6 4.5 15c0 1.6.4 3 1 4.3C7 14.6 10.4 11 14.6 9.2c-3.4 2.3-6 5.8-7 10C8.8 20.4 10.3 21 12 21c5.8 0 8.6-5.5 7.5-16.5z" fill="#fff"/>',
 learn:'<path d="M12 6.4C10 5 7.2 4.4 3.5 4.7v13.6c3.7-.3 6.5.3 8.5 1.7 2-1.4 4.8-2 8.5-1.7V4.7c-3.7-.3-6.5.3-8.5 1.7z" fill="#fff"/><path d="M12 6.6v13" stroke="var(--c2)" stroke-width="1.3" opacity=".55"/><path d="M6 8.3c1.6-.1 3 .2 4 .7M6 11c1.6-.1 3 .2 4 .7M14 9c1-.5 2.4-.8 4-.7" stroke="var(--c2)" stroke-width="1" stroke-linecap="round" opacity=".4"/>',
 spirit:'<path d="M12 3.2c2.3 2.7 3.3 4.7 3.3 6.3a3.3 3.3 0 0 1-6.6 0c0-1.6 1-3.6 3.3-6.3z" fill="#FFE7A6"/><path d="M12 7.3c.9 1.1 1.3 1.9 1.3 2.6a1.3 1.3 0 0 1-2.6 0c0-.7.4-1.5 1.3-2.6z" fill="#fff"/><path d="M3 14.2c2.3 1 5.5 1.6 9 1.6s6.7-.6 9-1.6c0 3.4-4 5.8-9 5.8s-9-2.4-9-5.8z" fill="#fff"/>',
 family:'<circle cx="8" cy="7.4" r="2.6" fill="#fff"/><circle cx="16.4" cy="8.4" r="2.1" fill="#fff" opacity=".85"/><path d="M3.4 19.5c.4-3.6 2.2-5.7 4.6-5.7s4.2 2.1 4.6 5.7z" fill="#fff"/><path d="M12.6 19.5c.3-2.8 1.8-4.5 3.8-4.5s3.5 1.7 3.8 4.5z" fill="#fff" opacity=".85"/>',
 money:'<ellipse cx="12" cy="17" rx="7.5" ry="2.8" fill="#fff" opacity=".7"/><ellipse cx="12" cy="13" rx="7.5" ry="2.8" fill="#fff" opacity=".85"/><ellipse cx="12" cy="9" rx="7.5" ry="2.8" fill="#fff"/><ellipse cx="12" cy="9" rx="3.4" ry="1.1" fill="#FFD27A"/>',
 career:'<path d="M9 4h6a2 2 0 0 1 2 2v1.2h3a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.2a1 1 0 0 1 1-1h3V6a2 2 0 0 1 2-2zm.3 2v1.2h5.4V6z" fill="#fff"/><path d="M3 12.3h18" stroke="var(--c2)" stroke-width="1.2" opacity=".5"/><rect x="10.6" y="11.3" width="2.8" height="2.2" rx=".5" fill="#FFD27A"/>'};
const badge=(k,sz=46)=>{const [a,b]=MOOD[k]||MOOD.career;return`<span class="badge" style="--c1:${a};--c2:${b};width:${sz}px;height:${sz}px"><svg viewBox="0 0 24 24" width="${Math.round(sz*.58)}" height="${Math.round(sz*.58)}" aria-hidden="true">${GL[k]||GL.career}</svg></span>`};
function paneSky(){try{const [lat,lon]=loc(),r=calc(todayIST(),lat,lon),ph=window.SKY_PHASE;let h=skySVG(r,true);window.SKY_PHASE=ph;const sfx='_'+Math.random().toString(36).slice(2,6);
  return h.replace(/id="([\w-]+)"/g,`id="$1${sfx}"`).replace(/url\(#([\w-]+)\)/g,`url(#$1${sfx})`).replace(/href="#([\w-]+)"/g,`href="#$1${sfx}"`)}catch(e){return''}}
const TABMOOD={plan:'spirit',personal:'love',work:'career',practice:'health',calm:'learn'};
function dateLine(){const d=SEL(),t=todayIST(),x=dObj(d),lab=x.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}),rel=d===t?'Today':d===addDays(t,1)?'Tomorrow':d===addDays(t,-1)?'Yesterday':'';
  return`<div class="pdate${d!==t?' other':''}"><span>${IC.plan.replace(/width="\d+" height="\d+"/,'width="15" height="15"')}${rel?rel+' · ':''}${lab}</span>${d!==t?'<button type="button" data-totoday>Back to today</button>':''}</div>`}
function paneHead(tab,eyebrow,title,canBack,mood){const m=MOOD[mood||TABMOOD[tab]]||MOOD.spirit;return`<header class="card hero phero${canBack?' sub':''}" style="--c1:${m[0]};--c2:${m[1]}"><div class="pmesh"></div><button type="button" class="pill gear pgear" data-gear aria-label="Settings">${gearHTML()}</button>
  <div class="pbody">${canBack?`<button type="button" class="back" data-back="${tab}">${IC.back}Back</button>`:''}<div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${dateLine()}</div></header>`}
function wire(el,tab){el.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>{view[tab].pop();draw(tab);scrollTo(0,0)});
  el.querySelectorAll('[data-gear]').forEach(b=>b.onclick=()=>openSheet())}
function go2(tab,v){view[tab].push(v);draw(tab);scrollTo(0,0)}

function shortD(ds){const d=Math.round((dObj(ds)-dObj(todayIST()))/864e5);if(d===1)return'Tomorrow';const x=dObj(ds);return WDS[x.getUTCDay()]+' '+x.getUTCDate()+' '+x.toLocaleDateString('en-IN',{month:'short',timeZone:'UTC'})}
function nextFor(k){const t=todayIST();let best=null;for(const a of ACT[k].a){if(a.special)continue;const L=findTimes(a,BIRTH,30);if(L.length&&(!best||L[0].ds<best))best=L[0].ds;if(best===t)break}return best}
function catTiles(keys,tab){return`<div class="cgrid">${keys.map(k=>{const [a,b]=MOOD[k],n=nextFor(k);return`<button type="button" class="cat card" data-cat="${k}" style="--c1:${a};--c2:${b}"><span class="ctop">${badge(k,36)}<span class="cnext">${n?(n===todayIST()?'<i></i>Today':'<i></i>'+shortD(n)):'Later'}</span></span><span class="ct"><b>${ACT[k].t}</b><small>${ACT[k].s}</small></span></button>`}).join('')}</div>`}
function actList(k){const [c1,c2]=MOOD[k]||MOOD.career;return`<div class="card alist" style="--c1:${c1};--c2:${c2}">${ACT[k].a.map(a=>{const q=a.special?{tq:'mixed',lab:'Check'}:quick(a);return`<button type="button" class="arow" data-act="${k}:${a.id}"><span class="adot"></span><span><b>${a.t}</b><small>${a.d}</small></span><span style="display:flex;align-items:center;gap:8px"><span class="tq ${VK[q.tq]}">${q.lab}</span><span class="chv">›</span></span></button>`}).join('')}</div>`}
function wireCats(el,tab){el.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>go2(tab,'cat:'+b.dataset.cat));el.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>go2(tab,'act:'+b.dataset.act))}
function resultView(tab,k,id){const a=ACT[k].a.find(x=>x.id===id),L=findTimes(a,BIRTH,30),t=todayIST(),td=L.find(x=>x.ds===t);
  const best=L.slice().sort((x,y)=>y.s-x.s||x.ds.localeCompare(y.ds))[0];
  let top;
  if(td)top=`<span class="kpill k-good">${VI.good.replace(/width="\d+" height="\d+"/,'width="16" height="16"')}Today works</span><div class="ans">Yes, go ahead today.</div><div class="when">Best window: <b>${hm(td.w[0].a)} – ${fmt(td.w[0].b)}</b></div>`;
  else if(L.length)top=`<span class="kpill k-mixed">${VI.mixed.replace(/width="\d+" height="\d+"/,'width="16" height="16"')}A better day is coming</span><div class="ans">${dayLabel(L[0].ds)} looks better.</div><div class="when"><b>${hm(L[0].w[0].a)} – ${fmt(L[0].w[0].b)}</b> · ${L[0].why[0]||'a supportive day'}</div>`;
  else top=`<span class="kpill k-slow">${VI.slow.replace(/width="\d+" height="\d+"/,'width="16" height="16"')}Quiet month</span><div class="ans">No standout days in the next 30.</div><div class="when">Choose any calm, good window from the Today tab.</div>`;
  const slots=L.slice(0,8).map(x=>{const d=dObj(x.ds);return`<div class="slot"><div class="d"><small>${WDS[x.r.wd]}</small><b>${d.getUTCDate()}</b><small>${d.toLocaleDateString('en-IN',{month:'short',timeZone:'UTC'})}</small></div><div><div class="t">${hm(x.w[0].a)} – ${fmt(x.w[0].b)}${x===best?'<span class="tagb">Best pick</span>':''}</div><div class="w">${x.why.slice(0,3).join(' · ')||'A supportive day'}${ADV()?` · <span class="advt">${x.r.nak.name}, ${x.r.tithi.paksha} ${x.r.tithi.name}, ${personDay(x.r,BIRTH).tara.name} tara, ${x.w[0].tag}</span>`:''}${x.w[1]?` · also ${hm(x.w[1].a)} – ${fmt(x.w[1].b)}`:''}</div></div></div>`}).join('');
  CAL.k=k;CAL.id=id;CAL.m=0;CAL.sel=null;
  return paneHead(tab,ACT[k].t,a.t,true,k)+`<div class="card res-top">${top}</div><h2 class="sec-t">Calendar</h2><div class="card calc" id="calBox"></div>${slots?`<h2 class="sec-t">Good times, next 30 days</h2><div class="card slots">${slots}</div>`:''}${td?'':shubhCTA('Can’t move the date?')}<p class="note2">${a.note?a.note+' ':''}Worked out from ${ME.self?'your':ME.name+'’s'} birth star and Moon sign, the day's star, weekday and tithi, and the good choghadiya windows. Traditional guidance to help you plan, not a guarantee.</p>`}

function drawPlan(){const el=$('pane-plan'),v=view.plan[view.plan.length-1];let h;
  if(v==='home')h=paneHead('plan','Find a good time','Plan')+`<p class="pane-lead">${MINOR?'Good times for studies, travel and health':'The kindest times'} in the next 30 days${ME.self?'':' for '+ME.name}.</p>`+catTiles(MINOR?['learn','travel','health','spirit']:['love','home','travel','health','learn','spirit','family','money'],'plan')+festList()+(MINOR?'':`<p class="note2">Work and money decisions are also in Professional.</p>`);
  else if(v.startsWith('cat:')){const k=v.slice(4);h=paneHead('plan','Plan',ACT[k].t,true,k)+actList(k)}
  else{const [k,id]=v.slice(4).split(':');if(id==='compat')return drawCompat();h=resultView('plan',k,id)}
  el.innerHTML=h;wire(el,'plan');wireCats(el,'plan');if($('calBox'))drawCal()}
const CAL={k:'',id:'',m:0,sel:null,cache:{}};
function dayInfo(ds,a){const [lat,lon]=loc(),r=calc(ds,lat,lon),t=todayIST();if(ds<t)return{lv:'past',r};const sc=scoreDay(r,a,BIRTH);
  const w=sc.s>=3?windows(r,a,ds===t?Date.now():0):[];const lv=sc.s>=5&&w.length?'best':sc.s>=3&&w.length?'good':sc.s>=0?'ok':'avoid';return{lv,r,w,why:sc.why}}
const LV={best:['Best','var(--best)'],good:['Good','var(--good)'],ok:['Okay','var(--line-strong)'],avoid:['Avoid','var(--avoid)']};
function drawCal(){const box=$('calBox');if(!box)return;const a=(ACT[CAL.k]||{a:[]}).a.find(x=>x.id===CAL.id);if(!a)return;
  const t=todayIST(),t0=dObj(t),first=new Date(Date.UTC(t0.getUTCFullYear(),t0.getUTCMonth()+CAL.m,1)),y=first.getUTCFullYear(),mo=first.getUTCMonth(),nd=new Date(Date.UTC(y,mo+1,0)).getUTCDate();
  const key=CAL.k+CAL.id+y+'-'+mo+loc().join();let days=CAL.cache[key];
  if(!days){days=[];for(let d=1;d<=nd;d++){const ds=new Date(Date.UTC(y,mo,d)).toISOString().slice(0,10);days.push([ds,dayInfo(ds,a)])}CAL.cache[key]=days}
  let g='';for(let i=0;i<first.getUTCDay();i++)g+='<span></span>';
  days.forEach(([ds,inf])=>{const fz=inf.r?festOf(inf.r):null;g+=`<button type="button" class="cd lv-${inf.lv}${ds===t?' tdy':''}${ds===CAL.sel?' sel':''}${fz?' fz':''}" data-d="${ds}"${inf.lv==='past'?' disabled':''}${fz?` title="${fz.n}"`:''}>${+ds.slice(8)}</button>`});
  const nb=days.filter(x=>x[1].lv==='best').length,ng=days.filter(x=>x[1].lv==='good').length;
  let det='';if(CAL.sel){const f=days.find(x=>x[0]===CAL.sel);if(f){const inf=f[1],[l]=LV[inf.lv]||['',''];
    const fz=inf.r?festOf(inf.r):null;det=`<div class="cdet">${fz?`<div class="cfz">${fz.n}</div>`:''}<div class="cdh"><b>${dObj(CAL.sel).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})}</b><span class="tq ${inf.lv==='best'||inf.lv==='good'?'k-good':inf.lv==='avoid'?'k-slow':'k-mixed'}">${l}</span></div>
     <p>${inf.w&&inf.w.length?`Best window <b>${hm(inf.w[0].a)} – ${fmt(inf.w[0].b)}</b>${inf.w[1]?`, also ${hm(inf.w[1].a)} – ${fmt(inf.w[1].b)}`:''}. ${inf.why.slice(0,3).join(' · ')}`:inf.lv==='avoid'?'Traditionally not a good day for this. Pick a green or gold day instead.':'An ordinary day for this. Fine for small steps, but a green or gold day is better for the big moment.'}</p></div>`}}
  box.innerHTML=`<div class="calh"><button type="button" class="cnav" data-m="-1" ${CAL.m<=0?'disabled':''} aria-label="Previous month">‹</button><div><b>${first.toLocaleDateString('en-IN',{month:'long',year:'numeric',timeZone:'UTC'})}</b><small>${nb} best · ${ng} good day${ng===1?'':'s'}</small></div><button type="button" class="cnav" data-m="1" ${CAL.m>=11?'disabled':''} aria-label="Next month">›</button></div>
   <div class="cgr cwk">${['S','M','T','W','T','F','S'].map(x=>`<span>${x}</span>`).join('')}</div><div class="cgr">${g}</div>
   <div class="wkey" style="justify-content:center"><span><i style="background:var(--best)"></i>Best</span><span><i style="background:var(--good)"></i>Good</span><span><i style="background:var(--line-strong)"></i>Okay</span><span><i style="background:var(--avoid)"></i>Avoid</span><span><i class="fk"></i>Festival</span></div>${det}`;
  box.querySelectorAll('.cnav').forEach(b=>b.onclick=()=>{CAL.m=Math.max(0,Math.min(11,CAL.m+ +b.dataset.m));CAL.sel=null;box.innerHTML='<div class="calload">Working out the month…</div>';setTimeout(drawCal,20)});
  box.querySelectorAll('.cd:not([disabled])').forEach(b=>b.onclick=()=>{CAL.sel=CAL.sel===b.dataset.d?null:b.dataset.d;drawCal();const d=box.querySelector('.cdet');if(d){const r=d.getBoundingClientRect();if(r.bottom>innerHeight-110)scrollBy({top:r.bottom-innerHeight+130,behavior:'smooth'})}})}
const CMP={a:'me',b:'',nb:{name:'',dob:'',time:'',place:'28.4595,77.0266'},res:null};
function drawCompat(){const el=$('pane-plan'),P=people(),opts=$('loc').innerHTML.replace(/ selected(="")?/g,'').replace(/<option[^>]*id="nearOpt"[^>]*>.*?<\/option>/,'');
  if(!CMP.b)CMP.b=(P.find(p=>p.rel==='Partner')||P[0]||{id:'new'}).id;
  const who=(sel,val,me)=>`<select id="${sel}">${me?`<option value="me"${val==='me'?' selected':''}>${ME.self?'You':esc(ME.name)}</option>`:''}${P.map(p=>`<option value="${p.id}"${val===p.id?' selected':''}>${esc(p.name)} · ${p.rel}</option>`).join('')}${me?'':`<option value="new"${val==='new'?' selected':''}>Someone new…</option>`}</select>`;
  const nb=CMP.nb;
  let h=paneHead('plan','Love & marriage','Compatibility',true,'love')+`<p class="pane-lead">See how two people's stars meet, the traditional way. Gentle guidance, not a verdict.</p><div class="card form">
   <div class="frow"><label class="l">First person</label>${who('cA',CMP.a,true)}</div>
   <div class="frow"><label class="l">Second person</label>${who('cB',CMP.b,false)}</div>
   <div id="cNew" ${CMP.b==='new'?'':'hidden'}>
    <div class="frow"><label class="l">Their name</label><input type="text" id="cName" value="${esc(nb.name)}" placeholder="Name" autocomplete="off"></div>
    <div class="frow"><label class="l">Date of birth</label><input type="date" id="cDob" value="${nb.dob}"></div>
    <div class="frow"><label class="l">Time of birth</label><input type="time" id="cTime" value="${nb.time}"><label class="chk2"><input type="checkbox" id="cNoT" ${nb.dob&&!nb.time?'checked':''}> I don't know the time</label></div>
    <div class="frow"><label class="l">Place of birth</label><select id="cPlace">${opts}</select></div></div></div>
   <button type="button" class="btnp" id="cGo">Check compatibility</button><div id="cRes"></div>`;
  el.innerHTML=h;wire(el,'plan');const pl=$('cPlace');pl.value=nb.place;if(!pl.value)pl.selectedIndex=0;
  const keep=()=>{CMP.a=$('cA').value;CMP.b=$('cB').value;Object.assign(CMP.nb,{name:$('cName').value,dob:$('cDob').value,time:$('cNoT').checked?'':$('cTime').value,place:pl.value})};
  $('cB').onchange=()=>{keep();$('cNew').hidden=CMP.b!=='new';CMP.res=null;$('cRes').innerHTML=''};$('cA').onchange=()=>{keep();CMP.res=null;$('cRes').innerHTML=''};
  ['cName','cDob','cTime','cPlace'].forEach(i=>$(i).addEventListener('change',keep));$('cNoT').onchange=()=>{if($('cNoT').checked)$('cTime').value='';keep()};
  $('cGo').onclick=()=>{keep();const get=v=>v==='me'?{name:ME.self?'You':ME.name,nak:BIRTH.nak,rashi:BIRTH.rashi,me:1}:P.find(p=>p.id===v);
    let A=get(CMP.a),B;if(CMP.b==='new'){if(!nb.name.trim()){$('cName').focus();return}if(!nb.dob){$('cDob').focus();return}const [la,lo]=nb.place.split(',').map(Number);B=Object.assign({name:nb.name.trim(),fresh:1},birthChart(nb.dob,nb.time,la,lo))}else B=get(CMP.b);
    if(!A||!B)return;if(A.id&&A.id===B.id){$('cRes').innerHTML='<p class="note2" style="margin-top:14px">Pick two different people.</p>';return}
    CMP.res={A,B};showCompat();haptic(2);setTimeout(()=>{const r=$('cRes');if(r)r.scrollIntoView({behavior:'smooth',block:'start'})},60)};
  if(CMP.res)showCompat()}
function showCompat(){const {A,B}=CMP.res,m=match(A,B),us=A.me||B.me,other=A.me?B:A;
  const fix=t=>us?t:t.replace(/\bOne of you\b/g,'One of them').replace(/\bYour\b/g,'Their').replace(/\byour\b/g,'their').replace(/\bYou\b/g,'They').replace(/\byou\b/g,'they');
  const nm=us?`You and ${esc(other.name)}`:`${esc(A.name)} and ${esc(B.name)}`;
  $('cRes').innerHTML=`<div class="card gcard" style="margin-top:22px"><div class="sub">${nm}</div><h3 style="margin-top:2px">${m.head}</h3>
   <div class="chips3"><div><span>${esc(A.me?'You':A.name)}</span><b>${RS[A.rashi]} Moon</b><span>${NAKN[A.nak]}</span></div><div><span>${esc(B.me?'You':B.name)}</span><b>${RS[B.rashi]} Moon</b><span>${NAKN[B.nak]}</span></div></div>
   <div style="margin-top:8px">${m.out.map(([k,l,tx])=>`<div class="asp"><b>${k}</b><span class="lvl l${l}"><i></i><i></i><i></i></span><p>${fix(tx)}</p></div>`).join('')}</div>
   ${B.unsure?'<p class="note2" style="margin:8px 0 0">The Moon changed stars on that birth date, so a birth time would make this more exact.</p>':''}
   ${B.fresh?`<button type="button" class="btnp" id="cSave" style="margin-top:14px;background:var(--g-row);color:var(--ink);border:1px solid var(--g-edge)">Save ${esc(B.name)} to Personal</button>`:''}</div>
   <p class="note2" style="margin-top:14px">Based on Moon signs and birth stars (five parts of the traditional Ashtakoot match). For a wedding, families usually also consult a pandit for the full 36-point match. Every relationship is built by the two people in it.</p>`;
  const sv2=$('cSave');if(sv2)sv2.onclick=()=>{const nb=CMP.nb,rec=Object.assign({id:Date.now().toString(36),name:B.name,rel:partner()?'Friend':'Partner',dob:nb.dob,time:nb.time,place:nb.place},birthChart(nb.dob,nb.time,...nb.place.split(',').map(Number)));
    const L=people();L.push(rec);savePeople(L);CMP.b=rec.id;CMP.res.B=rec;sv2.outerHTML='<p class="note2" style="margin-top:12px">Saved to Personal ✓</p>';renderGlance()}}

/* ---------- Professional ---------- */
function workScore(r){const p=personDay(r,BIRTH),tq=TARA[p.tara.name][0];let s=(tq==='good'?2:tq==='bad'?-2:0)+(p.chandra.q==='good'?1:p.chandra.q==='bad'?-1:0)+([3,4].includes(r.wd)?1:0)-(r.yoga.bad?1:0);if(p.chandra.ashtama)s=-3;
  return s>=2?['good','Strong day for work']:s>=0?['mixed','Steady day for work']:['slow','Keep work routine']}
function drawWork(){const el=$('pane-work'),v=view.work[view.work.length-1];
  if(v!=='home'){if(v.startsWith('act:')){const [k,id]=v.slice(4).split(':');el.innerHTML=resultView('work',k,id);setTimeout(drawCal)}else{const k=v.slice(4);el.innerHTML=paneHead('work',MINOR?'Studies':'Professional',ACT[k].t,true,k)+actList(k)}wire(el,'work');wireCats(el,'work');return}
  const [lat,lon]=loc(),t=SEL(),r=calc(t,lat,lon),[vc,vt]=workScore(r),now=Date.now();
  const W=windows(r,{},now).filter(g=>g.cls!=='ok');const focus=W.slice().sort((a,b)=>a.a-b.a)[0];
  const rahuLeft=+r.rahu[1]>now;
  const line=MINOR?(vc==='good'?'Good energy for tests, presentations and starting something new.':vc==='mixed'?'A steady day for regular study and revision.':'A day for revision and practice. Save big tests for a stronger day if you can.'):vc==='good'?'Good energy for bold moves: pitch, negotiate, decide.':vc==='mixed'?'A steady day. Good for progress on what\'s already moving.':'A day for routine work and preparation. Save big moves for a stronger day.';
  let wk='';for(let i=0;i<7;i++){const ds=addDays(t,i),rr=calc(ds,lat,lon),[c]=workScore(rr),d=dObj(ds);wk+=`<div class="${i===0?'tdy':''}"><small>${WDS[rr.wd]}</small><b>${d.getUTCDate()}</b><i style="background:${c==='good'?'var(--good)':c==='mixed'?'var(--best)':'var(--avoid)'}"></i></div>`}
  el.innerHTML=paneHead('work',MINOR?'School & exams':'Work & money',MINOR?'Studies':'Professional')+`<div class="two"><div><div class="card gcard"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h3>${vt}</h3>${vPill(vc,{good:'Strong',mixed:'Steady',slow:'Routine'}[vc]+' day')}</div><p>${line}</p>
    <div class="chips3"><div><span>Best for focus</span><b>${focus?hm(focus.a)+' – '+fmt(focus.b):'Tomorrow morning'}</b></div><div><span>${rahuLeft?(MINOR?'Avoid starting':'Avoid signing'):'Rahu Kaal'}</span><b>${hm(r.rahu[0])} – ${fmt(r.rahu[1])}</b></div></div></div>
    <div class="card gcard"><h3>This week ${MINOR?'for studies':'at work'}</h3><div class="week">${wk}</div><div class="wkey"><span><i style="background:var(--good)"></i>Strong</span><span><i style="background:var(--best)"></i>Steady</span><span><i style="background:var(--avoid)"></i>Routine</span></div></div></div>
    <div>${MINOR?`<h2 class="sec-t">${badge('learn',30)}Learning</h2>${actList('learn')}`:`<h2 class="sec-t">${badge('career',30)}Career</h2>${actList('career')}<h2 class="sec-t">${badge('money',30)}Money</h2>${actList('money')}<p class="note2">Traditional timing to help you choose a good moment. It isn't financial advice: check the numbers, and talk to an advisor for big decisions.</p>`}</div></div>`;
  wire(el,'work');wireCats(el,'work')}

/* ---------- Personal ---------- */
function personSummary(p){const [lat,lon]=loc(),r=calc(SEL(),lat,lon),[vc,vt]=vFor(r,p);return{vc,vt,line:TARA[personDay(r,p).tara.name][1].replace(/for you/,'for '+p.name).replace(/your/g,'their')}}
function drawPersonal(){const el=$('pane-personal'),v=view.personal[view.personal.length-1];let h='';
  if(v==='home'){const P=people();h=paneHead('personal','Love & family','Personal');
    h+=`<p class="pane-lead">${P.length?'How today looks for the people you love.':(MINOR?'Add your parents, brothers and sisters or friends to see how each day looks for them.':'Add your partner, children or family to see how each day looks for them, and the best days for you together.')}</p>`;
    h+=`<div class="plist">${P.map(p=>{const s=personSummary(p);return`<button type="button" class="person card" data-p="${p.id}"><span class="av" style="background:${REL[p.rel]||'#B9A27C'}">${esc(p.name[0]||'?')}</span><span><b>${esc(p.name)}</b><small>${p.rel} · ${NAKN[p.nak]}, ${RS[p.rashi]} Moon</small></span>${vPill(s.vc,s.vt)}</button>`}).join('')}<button type="button" class="addp" data-add>${IC.plus}Add ${P.length?'someone':'your partner or family'}</button></div>`;
    el.innerHTML=h;wire(el,'personal');el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>go2('personal','p:'+b.dataset.p));el.querySelector('[data-add]').onclick=()=>go2('personal','edit:new');return}
  if(v.startsWith('edit:'))return drawForm(v.slice(5));
  const p=people().find(x=>x.id===v.slice(2));if(!p){view.personal=['home'];return drawPersonal()}
  const [lat,lon]=loc(),t=SEL(),r=calc(t,lat,lon),[vc,vt]=vFor(r,p),me=verdict(personDay(r,BIRTH));
  h=paneHead('personal',p.rel,esc(p.name),true);
  h+=`<div class="two"><div><div class="card gcard"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h3>Today for ${esc(p.name)}</h3>${vPill(vc,vt)}</div><p>${personSummary(p).line}.</p>
   <div class="chips3"><div><span>Moon sign</span><b>${RS[p.rashi]}</b></div><div><span>Birth star</span><b>${NAKN[p.nak]}</b></div>${p.lagna!=null?`<div><span>Rising</span><b>${RS[p.lagna]}</b></div>`:''}</div>${p.unsure?'<p class="note2" style="margin:10px 0 0">The Moon changed stars on this birth date. Adding a birth time makes this exact.</p>':''}</div>`;
  if(ME.self&&['Partner','Child','Parent','Sibling','Friend'].includes(p.rel)){
    const tog=(a,b)=>a==='slow'||b==='slow'?['slow','Be gentle']:a==='good'&&b==='good'?['good','Lovely']:['mixed','Steady'];
    let wk='';for(let i=0;i<7;i++){const ds=addDays(t,i),rr=calc(ds,lat,lon),[c]=tog(vFor(rr,p)[0],verdict(personDay(rr,BIRTH))[0]),d=dObj(ds);wk+=`<div class="${i===0?'tdy':''}"><small>${WDS[rr.wd]}</small><b>${d.getUTCDate()}</b><i style="background:${c==='good'?'var(--good)':c==='mixed'?'var(--best)':'var(--avoid)'}"></i></div>`}
    const [tc]=tog(vc,me[0]),tl={good:'A lovely day together. Plan something you both enjoy.',mixed:'A steady day together. Small kind gestures go a long way.',slow:'One of you may feel low on energy. Be extra gentle with each other today.'}[tc];
    h+=`<div class="card gcard"><h3>You and ${esc(p.name)}</h3><p>${tl}</p><div class="week">${wk}</div><div class="wkey"><span><i style="background:var(--good)"></i>Lovely</span><span><i style="background:var(--best)"></i>Steady</span><span><i style="background:var(--avoid)"></i>Be gentle</span></div></div>`}
  h+='</div><div>';
  if(ME.self&&p.rel==='Partner'){const m=match({nak:BIRTH.nak,rashi:BIRTH.rashi},p);
    h+=`<div class="card gcard"><h3>${m.head}</h3><div class="sub">Your connection, the traditional way</div><div style="margin-top:8px">${m.out.map(([k,l,tx])=>`<div class="asp"><b>${k}</b><span class="lvl l${l}"><i></i><i></i><i></i></span><p>${tx}</p></div>`).join('')}</div></div><p class="note2">Based on your Moon signs and birth stars (parts of the traditional Ashtakoot match). Every relationship is built by the two of you, not the stars.</p>`}
  if(ADV()&&p.dob){const [pla,plo]=(p.place||'28.4595,77.0266').split(',').map(Number);h+=`<div class="card gcard"><h3>${esc(p.name)}’s chart</h3>${kundliHTML({dob:p.dob,time:p.time,lat:pla,lon:plo,tz:'Asia/Kolkata'},esc(p.name)+'’s')}</div>`}
  h+=`<button type="button" class="btnp" data-edit style="background:var(--g-row);color:var(--ink);border:1px solid var(--g-edge)">Edit details</button><button type="button" class="btnd" data-del>Remove ${esc(p.name)}</button></div></div>`;
  el.innerHTML=h;wire(el,'personal');el.querySelector('[data-edit]').onclick=()=>go2('personal','edit:'+p.id);
  el.querySelector('[data-del]').onclick=()=>{savePeople(people().filter(x=>x.id!==p.id));view.personal=['home'];drawPersonal();renderGlance()}}
function drawForm(id){const el=$('pane-personal'),P=people(),p=P.find(x=>x.id===id)||{rel:partner()?'Child':'Partner',time:'',place:'28.4595,77.0266'};
  const opts=$('loc').innerHTML.replace(/ selected(="")?/g,'').replace(/<option[^>]*id="nearOpt"[^>]*>.*?<\/option>/,'');
  el.innerHTML=paneHead('personal',id==='new'?'Add someone':'Edit',id==='new'?'New person':esc(p.name),true)+`<div class="card form">
   <div class="frow"><label class="l">Name</label><input type="text" id="fName" value="${esc(p.name||'')}" placeholder="Their name" autocomplete="off"></div>
   <div class="frow"><label class="l">Relationship</label><div class="seg" id="fRel">${['Partner','Child','Parent','Sibling','Friend'].filter(x=>!(MINOR&&(x==='Partner'||x==='Child'))).map(x=>`<button type="button" data-v="${x}" aria-pressed="${x===p.rel}">${x}</button>`).join('')}</div></div>
   <div class="frow"><label class="l">Date of birth</label><input type="date" id="fDob" value="${p.dob||''}"></div>
   <div class="frow"><label class="l">Time of birth</label><input type="time" id="fTime" value="${p.time||''}"><label class="chk2"><input type="checkbox" id="fNoT" ${p.dob&&!p.time?'checked':''}> I don't know the time</label></div>
   <div class="frow"><label class="l">Place of birth</label><select id="fPlace">${opts}</select></div></div>
   <button type="button" class="btnp" id="fSave">Save</button><p class="note2">Saved only on this device${ls.get('ghTok','')?' and your private sync':''}. Indian birthplaces only for now.</p>`;
  wire(el,'personal');const pl=$('fPlace');pl.value=p.place||'28.4595,77.0266';if(!pl.value)pl.selectedIndex=0;
  el.querySelectorAll('#fRel button').forEach(b=>b.onclick=()=>el.querySelectorAll('#fRel button').forEach(x=>x.setAttribute('aria-pressed',x===b)));
  $('fNoT').onchange=()=>{if($('fNoT').checked)$('fTime').value=''};$('fTime').oninput=()=>{if($('fTime').value)$('fNoT').checked=false};
  $('fSave').onclick=()=>{const name=$('fName').value.trim(),dob=$('fDob').value,time=$('fNoT').checked?'':$('fTime').value,rel=(el.querySelector('#fRel [aria-pressed="true"]')||{}).dataset?.v||'Partner';
    if(!name){$('fName').focus();return}if(!dob){$('fDob').focus();return}
    const [la,lo]=pl.value.split(',').map(Number),ch=birthChart(dob,time,la,lo);
    const rec=Object.assign({id:id==='new'?Date.now().toString(36):id,name,rel,dob,time,place:pl.value},ch);
    const L=people().filter(x=>x.id!==rec.id);L.push(rec);L.sort((a,b)=>['Partner','Child','Parent','Sibling','Friend'].indexOf(a.rel)-['Partner','Child','Parent','Sibling','Friend'].indexOf(b.rel));savePeople(L);
    haptic(2);view.personal=['home','p:'+rec.id];drawPersonal();renderGlance();scrollTo(0,0)}}

/* ---------- Practice: kind acts ---------- */
function kindActs(ds){const p=partner(),kid=people().find(x=>x.rel==='Child'),par=people().find(x=>x.rel==='Parent');
  const pool=[['Say one kind thing to yourself','Out loud, in the mirror. Mean it.'],['Thank someone for something small','A colleague, the guard, the delivery person.'],['Write down 3 good things','From today, however small.'],['Give someone your full attention','10 minutes, phone away.'],['Do one thing your future self will thank you for','Small counts.'],['Compliment someone\'s work','Be specific about what you liked.'],['Message an old friend','Just to say you thought of them.'],['Let something go','One worry you can\'t control today.']];
  if(p)pool.push([`Tell ${p.name} one thing you love about them`,'Something you haven\'t said in a while.'],[`Make ${p.name}\'s day a little easier`,'Take one task off their plate.']);
  if(kid)pool.push([`10 phone-free minutes with ${kid.name}`,'Play, read or just be together.']);
  pool.push([par?`Call ${par.name}`:'Call a parent or an elder','Ask how their day was, and listen.']);
  const n=Math.floor(dObj(ds)/864e5),pick=[];let i=n*7;while(pick.length<3){const x=pool[(i*5+3)%pool.length];if(!pick.includes(x))pick.push(x);i++}
  if(p&&!pick.some(x=>x[0].includes(p.name)))pick[1]=pool.find(x=>x[0].includes(p.name));return pick}
function drawKind(){const box=$('kindBox');if(!box)return;const ds=$('date').value||todayIST(),k='habit:'+ds,done=ls.get(k,[]),acts=kindActs(ds);
  box.innerHTML=acts.map((a,i)=>`<button type="button" class="ka${done.includes(i)?' done':''}" data-i="${i}"><span class="cb">${done.includes(i)?IC.check:''}</span><span><b>${esc(a[0])}</b><small>${esc(a[1])}</small></span></button>`).join('');
  box.querySelectorAll('.ka').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,d=ls.get(k,[]),j=d.indexOf(i);if(j<0)d.push(i);else d.splice(j,1);ls.set(k,d);if(j<0&&d.length===acts.length)haptic(2);drawKind();renderGlance()})}

/* ---------- Practice: breathing ---------- */
const BR=[
 {id:'calm',t:'Calm breath',g:['Anxiety','Stress','Sleep'],s:'4 in · 6 out',c:['#9CC9D9','#4F8FB0'],p:[['in',4],['out',6]],how:'Breathe in gently through the nose, and out a little longer. A longer out-breath tells the body it is safe to relax.'},
 {id:'box',t:'Box breathing',g:['Nervousness','Focus'],s:'4 · 4 · 4 · 4 · before big moments',c:['#B4B2E6','#6B68B8'],p:[['in',4],['hold',4],['out',4],['hold',4]],how:'Even breaths with short pauses. Steadies the mind before a meeting, call or decision.'},
 {id:'anulom',t:'Anulom Vilom',g:['Balance','Clarity','Mornings'],s:'alternate nostril',c:['#A9D3A0','#4F9467'],p:[['in',4,'through the left nostril'],['out',4,'through the right nostril'],['in',4,'through the right nostril'],['out',4,'through the left nostril']],how:'Use your right thumb to close the right nostril and your ring finger to close the left. Switch sides as the guide says. No holding.'},
 {id:'bhramari',t:'Bhramari',g:['Racing thoughts','Anger','Winding down'],s:'humming bee',c:['#F4C77A','#D98A3C'],p:[['in',4],['out',7,'with a soft hum, like a bee']],how:'Sit tall, close your eyes, and hum softly on the out-breath with your lips closed. Feel the gentle buzz in your head.'}];
const BL={in:'Breathe in',out:'Breathe out',hold:'Hold'};
function drawBreath(){const box=$('breathBox');if(!box)return;const ds=todayIST(),m=ls.get('breath:'+ds,0);$('brToday').textContent=m?`${m} min today`:'';
  const row=(b,k)=>`<button type="button" class="arow brow" data-${k}="${b.id}" style="--c1:${b.c[0]};--c2:${b.c[1]}"><span class="bth">${window.CalmThumb?CalmThumb(b.id):'<span class="borb"></span>'}</span><span><b>${b.t}</b><small>${b.s}</small><span class="bgood">${b.g.map(x=>`<i>${x}</i>`).join('')}</span></span><span class="chv">›</span></button>`;
  const mb=$('medBox');if(mb){box.innerHTML=BR.map(b=>row(b,'b')).join('');mb.innerHTML=MED.map(m=>row(m,'md')).join('');mb.querySelectorAll('[data-md]').forEach(x=>x.onclick=()=>openMed(MED.find(m=>m.id===x.dataset.md)))}else box.innerHTML='<div class="calm-h">Breathe</div>'+BR.map(b=>row(b,'b')).join('')+'<div class="calm-h">Meditate</div>'+MED.map(m=>row(m,'md')).join('');
  box.querySelectorAll('[data-b]').forEach(x=>x.onclick=()=>openBreath(BR.find(b=>b.id===x.dataset.b)));box.querySelectorAll('[data-md]').forEach(x=>x.onclick=()=>openMed(MED.find(m=>m.id===x.dataset.md)))}
let BS=null,BWL=null;
function brOverlay(){let o=$('brOv');if(o)return o;o=document.createElement('div');o.id='brOv';o.className='brov';o.hidden=true;document.body.appendChild(o);return o}
// a soft bell with a few partials, through a limiter, so it carries on phone speakers; plays even on silent like the chanting bell
let BUS=null;function bus(){if(BUS&&BUS.context===AC)return BUS;const c=AC.createDynamicsCompressor();c.threshold.value=-10;c.knee.value=6;c.ratio.value=8;c.attack.value=.003;c.release.value=.25;
 const g=AC.createGain();g.gain.value=1.6;c.connect(g);g.connect(AC.destination);BUS=c;return c}
function tone(f){try{audioInit();if(!AC||!ls.get('brSound',true))return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){}if(AC.state==='suspended')AC.resume();
 const t=AC.currentTime+.02,f2=f*1.5,out=bus();
 [[1,.55,2.2],[2,.18,1.4],[3.01,.08,.9],[5.4,.03,.5]].forEach(([m,g,d])=>{const o=AC.createOscillator(),v=AC.createGain();o.type='sine';o.frequency.value=f2*m;
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(v);v.connect(out);o.start(t);o.stop(t+d+.05)})}catch(e){}}
function endChime(){try{audioInit();if(!AC)return;try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){}const out=AC.createGain();out.gain.value=1.1;out.connect(bus());const t0=AC.currentTime+.05;
  [[523.25,0],[659.25,.22],[783.99,.44],[1046.5,.7]].forEach(([f,dt])=>{[[1,.22,2.6],[2.76,.05,1.2]].forEach(([m,g,d])=>{const o=AC.createOscillator(),v=AC.createGain();o.type='sine';o.frequency.value=f*m;v.gain.setValueAtTime(0,t0+dt);v.gain.linearRampToValueAtTime(g,t0+dt+.01);v.gain.exponentialRampToValueAtTime(.0001,t0+dt+d);o.connect(v);v.connect(out);o.start(t0+dt);o.stop(t0+dt+d+.05)})});
  if(navigator.vibrate)navigator.vibrate([30,80,30,80,60]);setTimeout(()=>{try{if(navigator.audioSession)navigator.audioSession.type='auto'}catch(_){}},5000)}catch(e){}}
/* ---------- Calm sessions: a Shubhly scene, the right posture, and a recorded voice ---------- */
// postures checked against NHS (MBSR sitting handout), Calm, Healthline, Art of Living and Medical News Today guidance
const POS={calm:['floor','chair','lie'],box:['chair','floor'],anulom:['floor','chair'],bhramari:['floor','chair','lie'],sunrise:['floor','chair'],mindful:['chair','floor','stand'],om:['floor','chair'],body:['lie','floor','chair'],sleep:['lie']};
const POSN={floor:'On the floor',chair:'On a chair',lie:'Lying down',stand:'Standing'};
const POST={floor:'Sit on a cushion so your knees are lower than your hips. Spine tall, not stiff. Hands rest on your knees.',chair:'Feet flat on the floor, sit a little forward from the backrest. Spine tall, shoulders soft, hands on your thighs.',lie:'Lie on your back, arms a little away from your sides, palms up. Bend your knees if your lower back aches.',stand:'Feet hip-width apart, knees soft, arms loose by your sides.'};
const POSX={'bhramari:lie':'Lie on your back or your right side. Skip the fingers on the ears and simply hum.','bhramari:floor':'Sit tall. Rest your index fingers on the small flap at the front of each ear.','bhramari:chair':'Sit tall, feet flat. Rest your index fingers on the small flap at the front of each ear.','anulom:floor':'Sit tall, cross-legged. Right thumb closes the right nostril, ring finger the left.','anulom:chair':'Sit tall, feet flat. Right thumb closes the right nostril, ring finger the left.','sleep:lie':'Lie on your back in bed, arms by your sides. A pillow under your knees can help.','body:lie':'Lie on your back on a bed or mat, arms by your sides, palms up. A pillow under your knees eases the lower back.','sunrise:floor':'Sit on a cushion facing east if you can. Spine tall, hands resting on your knees.'};
const SAFE={calm:'Breathe comfortably. Stop if you feel dizzy.',box:'Has short breath holds. If you are pregnant or have high blood pressure, ask your doctor first, or skip the holds.',anulom:'Best on an empty stomach. Never force the breath. Stop if you feel light-headed.',bhramari:'Fingers rest on the flap at the front of the ear, never inside it. Press gently.'};
function posOf(id){const L=POS[id]||['floor'],v=ls.get('pose:'+id,'');return L.includes(v)?v:(SENIOR&&L.includes('chair')?'chair':L[0])}
function posTip(id,k){return POSX[id+':'+k]||POST[k]}
function poseUI(id){const cur=posOf(id),L=POS[id]||[];return`<div class="pzrow${L.length<2?' one':''}" role="radiogroup" aria-label="Position">${L.map(k=>`<button type="button" class="pzb" role="radio" data-pz="${k}" aria-checked="${k===cur}">${CalmPose(k)}<span>${POSN[k]}</span></button>`).join('')}</div><p class="pztip" id="pzTip">${posTip(id,cur)}</p>`}
function wirePose(o,id,after){o.querySelectorAll('[data-pz]').forEach(x=>x.onclick=()=>{ls.set('pose:'+id,x.dataset.pz);o.querySelectorAll('[data-pz]').forEach(y=>y.setAttribute('aria-checked',y===x));$('pzTip').textContent=posTip(id,x.dataset.pz);if(after)after(x.dataset.pz)})}
let CS=null;function mountScene(kind,pose){if(CS)CS.stop();CS=window.CalmScene?CalmScene($('brScene'),kind,{pose}):null;return CS}
const tg=(k,l,def=true)=>`<button type="button" class="ctg" data-tg="${k}" aria-pressed="${ls.get(k,def)}">${l}</button>`;
function wireTg(o){o.querySelectorAll('[data-tg]').forEach(b=>b.onclick=()=>{const v=b.getAttribute('aria-pressed')!=='true';ls.set(b.dataset.tg,v);b.setAttribute('aria-pressed',v)})}
function shell(o,c,title,sub,below,pre){o.style.setProperty('--c1',c[0]);o.style.setProperty('--c2',c[1]);o.classList.toggle('shunya',!!ls.get('shunya',false));
 o.innerHTML=`<div class="brtop"><button type="button" class="brx" data-x>Close</button><div class="brleft" id="brLeft"></div><button type="button" class="brdark" data-dk>${ls.get('shunya',false)?'Shunya on':'Shunya'}</button></div>
  <div class="brmain"><div class="brname">${title}<small>${sub}</small></div><div class="cstage"><svg class="cscene" id="brScene" role="img" aria-label="${title}"></svg><div class="cbar"><i id="cBar"></i></div></div>${below}<div class="pzwrap" id="pzWrap">${pre}</div></div>
  <div class="brbot" id="brBot"></div>`;
 o.hidden=false;document.documentElement.style.overflow='hidden';requestAnimationFrame(()=>o.classList.add('on'));
 o.querySelector('[data-x]').onclick=closeBreath;
 o.querySelector('[data-dk]').onclick=e=>{const on=!ls.get('shunya',false);ls.set('shunya',on);o.classList.toggle('shunya',on);e.target.textContent=on?'Shunya on':'Shunya'}}
const clip=(n,d)=>AC&&window.CalmVoice?CalmVoice.play(n,AC,d||0):Promise.resolve(null);
const BRCLIPS=['in','out','hold','in2','out2','inL','outR','inR','outL','hum','chant','end'].map(x=>'br-'+x);
function openBreath(b){audioInit();const o=brOverlay();o.classList.remove('med');const mins=ls.get('brMins',3);
 shell(o,b.c,b.t,'Good for '+b.g.join(', ').toLowerCase(),`<div class="brtxt"><b id="brPh"></b><span id="brCt"></span></div><div class="brsub" id="brSub">${b.how}</div>`,poseUI(b.id));
 $('brBot').innerHTML=`<div class="seg brmins">${[1,3,5,10].map(x=>`<button type="button" data-m="${x}" aria-pressed="${x===mins}">${x} min</button>`).join('')}</div><button type="button" class="btnp" data-go>Begin</button><div class="ctgs">${tg('brVoice','Voice guide')}${tg('brSound','Chime')}</div><p class="brsafe">${SAFE[b.id]||SAFE.calm}</p>`;
 mountScene(b.id);wirePose(o,b.id);wireTg(o);
 if(AC&&window.CalmVoice)CalmVoice.load([...BRCLIPS,'br-i-floor','br-i-chair','br-i-lie','br-i-bh','br-i-an'],AC);
 o.querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>{ls.set('brMins',+x.dataset.m);o.querySelectorAll('[data-m]').forEach(y=>y.setAttribute('aria-pressed',y===x))});
 o.querySelector('[data-go]').onclick=()=>startBreath(b)}
function startBreath(b){audioInit();const o=$('brOv'),mins=ls.get('brMins',3),pose=posOf(b.id),voice=!!(AC&&ls.get('brVoice',true));o.classList.add('run');
 $('brBot').innerHTML='<button type="button" class="brstop" data-stop>Finish early</button>';o.querySelector('[data-stop]').onclick=()=>finishBreath(b,true);
 try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>BWL=l).catch(()=>{})}catch(e){}try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){}
 BS={b,i:0,end:0,start:Date.now(),t:null,ct:null,lt:null,voice};const tot=mins*60e3;
 const tickLeft=()=>{if(!BS||!BS.end)return;const ms=Math.max(0,BS.end-Date.now()),sec=Math.ceil(ms/1000);$('brLeft').textContent=ms>0?`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')} left`:'Last breath';$('cBar').style.width=(Math.min(1,1-ms/tot)*100).toFixed(2)+'%'};
 if(CS)CS.start();$('brPh').textContent='Settle in';$('brSub').textContent=posTip(b.id,pose);
 const step=()=>{if(!BS)return;if(!BS.end){BS.end=Date.now()+tot;BS.lt=setInterval(tickLeft,500);tickLeft()}
   if(Date.now()>=BS.end&&BS.i%b.p.length===0)return finishBreath(b,false);
   const k=BS.i%b.p.length,[ph,sec,note]=b.p[k],c=Math.floor(BS.i/b.p.length);BS.i++;
   if(CS){CS.breath(ph,sec);if(b.id==='anulom')CS.side(/left/.test(note)?'L':'R')}
   $('brPh').textContent=BL[ph];$('brSub').textContent=note?note.charAt(0).toUpperCase()+note.slice(1):(ph==='hold'?'Stay soft and still':'');
   tone(ph==='in'?392:ph==='out'?294:330);if(navigator.vibrate)navigator.vibrate(ph==='hold'?8:15);
   if(BS.voice){const v=b.id==='anulom'?['inL','outR','inR','outL'][k]:ph==='hold'?'hold':b.id==='bhramari'&&ph==='out'?(c<2?'hum':null):(c<2?ph:ph+'2');if(v)clip('br-'+v,.12)}
   let left=sec;$('brCt').textContent=left;clearInterval(BS.ct);BS.ct=setInterval(()=>{left--;if(left>0)$('brCt').textContent=left},1000);
   BS.t=setTimeout(step,sec*1000)};
 if(voice){const intro=b.id==='bhramari'&&pose!=='lie'?'br-i-bh':b.id==='anulom'?'br-i-an':'br-i-'+pose;clip(intro,.2).then(src=>{if(!BS)return;BS.t=setTimeout(step,((src&&src.buffer?src.buffer.duration:0)+1.4)*1000)})}
 else BS.t=setTimeout(step,1500)}
function finishBreath(b,early){if(!BS)return;clearTimeout(BS.t);clearInterval(BS.ct);clearInterval(BS.lt);$('brLeft').textContent='';const voice=BS.voice,m=Math.max(early?0:1,Math.round((Date.now()-BS.start)/60e3));BS=null;try{BWL&&BWL.release()}catch(e){}BWL=null;
 if(m>0){const k='breath:'+todayIST();ls.set(k,ls.get(k,0)+m)}if(!early){endChime();if(voice)clip('br-end',1.2)}
 const o=$('brOv');o.classList.remove('run');if(CS)CS.rest();$('brPh').textContent=m?'Well done':'Rest a moment';$('brCt').textContent='';
 $('brSub').textContent=m?`${m} minute${m>1?'s':''} of ${b.t.toLowerCase()}. Notice how you feel.`:'Come back whenever you like.';o.classList.add('done');
 $('brBot').innerHTML='<button type="button" class="btnp" data-x>Done</button>';$('brBot').querySelector('[data-x]').onclick=closeBreath;if(m)haptic(2);drawBreath();renderGlance()}
function closeBreath(){if(MS){MS.ts.forEach(clearTimeout);clearInterval(MS.lt);medStop();MS=null}if(BS){clearTimeout(BS.t);clearInterval(BS.ct);clearInterval(BS.lt);BS=null}if(CS){CS.stop();CS=null}try{BWL&&BWL.release()}catch(e){}const o=$('brOv');o.classList.remove('on','run','done');setTimeout(()=>{o.hidden=true;o.classList.remove('med')},300);document.documentElement.style.overflow=''}
/* ---------- Guided meditations: timed guidance with a recorded voice, paced breaths, a soft drone ----------
   cue: [second, text, breaths?] where breaths = [seconds after the cue, rounds, in, out, 'chant'?] */
const MED=[
 {id:'sunrise',t:'Sunrise meditation',s:'5 min · gratitude and intention',g:['Mornings','Gratitude'],c:['#FFD49A','#E8873A'],len:315,how:'Morning light, or a window facing east, is perfect.',
  cues:[[0,'Sit comfortably and close your eyes. Let your shoulders drop.'],[14,'Take three slow breaths. In through the nose, and a long breath out.',[11,3,4,6]],[58,'Picture the sun rising in front of you, soft and golden.'],[90,'Feel its warmth on your face, your chest, your hands.'],[125,'With each breath in, let that light fill you. With each breath out, let tiredness go.',[13,3,4,6]],[172,'Think of one thing you are grateful for this morning. Stay with it.'],[215,'Now set one simple intention for today. Say it quietly in your mind.'],[260,'Let the light settle in your heart. Breathe normally.'],[300,'Slowly open your eyes. Begin your day gently.']]},
 {id:'mindful',t:'Mindful pause',s:'3 min · for a stressful moment',g:['Stress','Overwhelm'],c:['#B7D8E8','#5B93B5'],len:180,how:'Wherever you are. Eyes open or closed.',
  cues:[[0,'Stop what you are doing. Just notice that you are here.'],[18,'Feel your feet on the ground. Feel the weight of your body.'],[40,'Notice your breath, without changing it. In… and out.'],[75,'Name what you are feeling, gently: “this is stress”, “this is worry”.'],[105,'Let the breath out be a little longer than the breath in.',[9,3,4,6]],[147,'Ask yourself: what is the one next step? Only one.'],[168,'Come back when you are ready.']]},
 {id:'om',t:'Om meditation',s:'5 min · chant and silence',g:['Focus','Calm mind'],c:['#C9BEFF','#6B5BB8'],len:300,how:'Chant Om aloud, or silently in your mind if you prefer.',
  cues:[[0,'Close your eyes and take a slow breath in.'],[12,'On the breath out, chant a long Om: ah… oh… then a soft hum.',[12,3,4,9,'chant']],[65,'Feel the sound move from your belly to your chest to your head.'],[85,'Keep going at your own pace: breathe in, chant Om on the breath out.'],[150,'Let the chant become softer and softer.'],[190,'Now stop chanting. Sit in the silence the sound leaves behind.'],[260,'Notice how still the mind feels. Rest here.'],[290,'Gently open your eyes.']]},
 {id:'body',t:'Body scan',s:'7 min · release tension',g:['Tension','Rest'],c:['#A9D3A0','#4F9467'],len:420,how:'Somewhere quiet where no one will disturb you for a few minutes.',
  cues:[[0,'Settle in and let your breathing slow down on its own.',[9,2,4,6]],[32,'Bring your attention to your feet. Let them soften.'],[60,'Move up to your calves and knees. Let them be heavy.'],[95,'Your thighs and hips. Let them sink and relax.'],[130,'Your belly. Let it rise and fall freely.'],[165,'Your back and shoulders. Let them drop away from your ears.'],[205,'Your arms and hands. Let the fingers rest, open.'],[240,'Your neck, jaw and tongue. Unclench them.'],[275,'Your eyes, forehead and scalp. Smooth them out.'],[315,'Now feel your whole body at once, soft and at ease.'],[380,'Take a deeper breath, wiggle your fingers and toes.'],[410,'Open your eyes when you are ready.']]},
 {id:'sleep',t:'Before sleep',s:'8 min · let the day go',g:['Sleep','Winding down'],c:['#9FA6E0','#3E4592'],len:480,how:'In bed, lights low. Turn on Shunya to darken the screen.',
  cues:[[0,'Lie still and close your eyes. This time is only for rest.'],[25,'Breathe in for four, and out for six. Slow and soft.',[10,4,4,6]],[80,'Let the bed hold the full weight of your body.'],[110,'Think back over today, without judging. Morning… afternoon… evening.'],[170,'Thank the day for what went well, however small.'],[215,'For what didn’t, say quietly: “I let it go for tonight.”'],[265,'Feel your body becoming heavier and warmer.'],[320,'Let your breath slow down even more on its own.'],[380,'There is nothing more to do today. Simply rest.'],[440,'Drift towards sleep. Goodnight.']]}];
let MS=null;
function droneOn(){try{if(!AC||!ls.get('medDrone',true)||MS.drone)return;const out=AC.createGain(),lp=AC.createBiquadFilter(),t=AC.currentTime;lp.type='lowpass';lp.frequency.value=900;out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(.05,t+5);lp.connect(out);out.connect(AC.destination);
 const osc=[[130.81,1],[196,.5],[261.63,.32],[392,.1]].map(([f,g],i)=>{const o=AC.createOscillator(),gg=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain(),sw=AC.createOscillator(),sg=AC.createGain();o.frequency.value=f;gg.gain.value=g*.55;
  l.frequency.value=.07*(i+1);lg.gain.value=1.4;l.connect(lg);lg.connect(o.detune);sw.frequency.value=1/11+i*.013;sg.gain.value=g*.4;sw.connect(sg);sg.connect(gg.gain);o.connect(gg);gg.connect(lp);[o,l,sw].forEach(x=>x.start());return[o,l,sw]}).flat();
 MS.drone={out,osc}}catch(e){}}
function droneOff(d){try{if(!d||!AC)return;const t=AC.currentTime;d.out.gain.cancelScheduledValues(t);d.out.gain.setValueAtTime(d.out.gain.value,t);d.out.gain.linearRampToValueAtTime(0,t+2.5);setTimeout(()=>d.osc.forEach(x=>{try{x.stop()}catch(e){}}),2800)}catch(e){}}
function say(t){try{if(!ls.get('medVoice',true)||!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.rate=.8;u.pitch=.95;
 const V=speechSynthesis.getVoices(),v=V.find(x=>/^en/i.test(x.lang)&&/premium|enhanced|natural|neural|samantha|google uk english female/i.test(x.name))||V.find(x=>/en[-_]IN/i.test(x.lang))||speechSynthesis.getVoices().find(x=>/^en/i.test(x.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
function medStop(){if(!MS)return;try{MS.src&&MS.src.stop()}catch(e){}droneOff(MS.drone);try{speechSynthesis.cancel()}catch(e){}}
function medSpeak(name,txt){if(!MS||!MS.voice)return;clip(name,.6).then(src=>{if(!MS)return;if(src)MS.src=src;else if(!CalmVoice.has(name))say(txt)})}
function openMed(m){audioInit();const o=brOverlay();o.classList.add('med');const pose=posOf(m.id);
 shell(o,m.c,m.t,m.s,`<div class="medph" id="medPh"></div><div class="medcue" id="medCue">${m.how}</div>`,poseUI(m.id));
 $('brBot').innerHTML=`<button type="button" class="btnp" data-go>Begin</button><div class="ctgs">${tg('medVoice','Voice guide')}${tg('brSound','Chime')}${tg('medDrone','Drone')}</div>`;
 mountScene(m.id,pose);wirePose(o,m.id,k=>{if(m.id==='body')mountScene('body',k)});wireTg(o);
 if(AC&&window.CalmVoice)CalmVoice.load([...m.cues.map((c,n)=>m.id+'-'+n),'br-in','br-out','br-in2','br-out2','br-chant'],AC);
 o.querySelector('[data-go]').onclick=()=>startMed(m)}
function medBreath(ph,sec,c){if(!MS)return;if(CS)CS.breath(ph,sec);const el=$('medPh');el.textContent=ph==='in'?'Breathe in':ph==='chant'?'Chant Om':'Breathe out';el.classList.add('on');
 if(MS.voice)clip(ph==='chant'?'br-chant':'br-'+ph+(c<1?'':'2'),.1)}
function startMed(m){audioInit();const o=$('brOv');o.classList.add('run');$('brBot').innerHTML='<button type="button" class="brstop" data-stop>Finish early</button>';
 o.querySelector('[data-stop]').onclick=()=>finishMed(m,true);try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>BWL=l).catch(()=>{})}catch(e){}
 const start=Date.now();MS={m,start,ts:[],lt:null,voice:!!(AC&&ls.get('medVoice',true))};try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){}droneOn();if(CS)CS.start();
 const tick=()=>{if(!MS)return;const ms=Math.max(0,start+m.len*1e3-Date.now()),sec=Math.ceil(ms/1000),p=Math.min(1,1-ms/(m.len*1e3));$('brLeft').textContent=`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')} left`;$('cBar').style.width=(p*100).toFixed(2)+'%';if(CS)CS.progress(p)};tick();MS.lt=setInterval(tick,500);
 m.cues.forEach(([at,txt,br],i)=>{MS.ts.push(setTimeout(()=>{if(!MS)return;const c=$('medCue');c.classList.remove('in');void c.offsetWidth;c.textContent=txt;c.classList.add('in');if(CS)CS.cue(i);if(i)tone(i%2?330:392);medSpeak(m.id+'-'+i,txt)},at*1e3));
  if(br){const [off,n,a,b,k]=br;for(let r=0;r<n;r++){const t0=(at+off+r*(a+b))*1e3;MS.ts.push(setTimeout(()=>medBreath('in',a,r),t0),setTimeout(()=>medBreath(k==='chant'?'chant':'out',b,r),t0+a*1e3))}
   MS.ts.push(setTimeout(()=>{if(!MS)return;if(CS)CS.rest();$('medPh').classList.remove('on')},(at+off+n*(a+b))*1e3))}});
 MS.ts.push(setTimeout(()=>finishMed(m,false),m.len*1e3))}
function finishMed(m,early){if(!MS)return;MS.ts.forEach(clearTimeout);clearInterval(MS.lt);const mins=Math.round((Date.now()-MS.start)/60e3);medStop();MS=null;try{BWL&&BWL.release()}catch(e){}BWL=null;
 if(mins>0){const k='breath:'+todayIST();ls.set(k,ls.get(k,0)+mins)}if(!early)endChime();
 const o=$('brOv');o.classList.remove('run');o.classList.add('done');if(CS)CS.rest();$('brLeft').textContent='';$('medPh').classList.remove('on');$('medCue').textContent=early?'Rest a moment. Come back whenever you like.':'Well done. Carry this calm with you.';
 $('brBot').innerHTML='<button type="button" class="btnp" data-x2>Done</button>';o.querySelector('[data-x2]').onclick=closeBreath;drawBreath()}

/* ---------- Mantra best practices ---------- */
function openBP(){let o=$('bpOv');if(!o){o=document.createElement('div');o.id='bpOv';o.className='bpov';o.hidden=true;document.body.appendChild(o)}
  const it=(ic,t,d)=>`<div class="bpi"><span class="bpic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ic}</svg></span><div><b>${t}</b><p>${d}</p></div></div>`;
  o.innerHTML=`<div class="bpbg" data-x></div><div class="bpsh" role="dialog" aria-label="Best practices"><div class="grab"></div><div class="bph"><h3>Best practices</h3><button type="button" data-x>Done</button></div>
   <p class="bplead">These are ideals, not conditions. Do what fits your day. A sincere, attentive chant matters most.</p>
   ${it('<path d="M12 3.5c3 4 5 6.6 5 9.2a5 5 0 0 1-10 0c0-2.6 2-5.2 5-9.2z"/>','Freshen up','A bath is ideal, especially in the morning. At other times, washing your hands, feet and face, and sipping a little water (achamana), is the traditional quick way to begin.')}
   <div class="bpmantra"><div class="bpk">When you can’t wash</div><div class="hi">ॐ अपवित्रः पवित्रो वा सर्वावस्थां गतोऽपि वा।<br>यः स्मरेत् पुण्डरीकाक्षं स बाह्याभ्यन्तरः शुचिः॥</div><div class="bpen">Om apavitrah pavitro va,<br>sarvavastham gato’pi va.<br>Yah smaret pundarikaksham,<br>sa bahyabhyantarah shuchih.</div><p>“Pure or impure, in whatever state, whoever remembers the lotus-eyed Lord becomes pure inside and out.” Say this once (Padma Purana), or simply picture clean light washing over you.</p></div>
   ${it('<path d="M3.5 19h17M6 19l1.2-3h9.6l1.2 3"/><circle cx="12" cy="6.5" r="2.2"/><path d="M8.8 15.5c0-2.6 1.4-4.6 3.2-4.6s3.2 2 3.2 4.6"/>','A clean seat','Sit on a mat, folded cloth or cushion kept for the purpose, rather than the bare floor or the bed.')}
   ${it('<circle cx="12" cy="12" r="8.5"/><path d="M14.9 9.1 13 13l-3.9 1.9L11 11z"/>','Face east or north','If you can. Sit upright and steady, with a calm breath.')}<button type="button" class="cmpbtn" data-cmp><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M14.9 9.1 13 13l-3.9 1.9L11 11z"/></svg>Find east with the compass</button>
   ${it('<path d="M3 12c2-3.2 4-3.2 6 0s4 3.2 6 0 4-3.2 6 0"/>','Slow and clear','Say each word clearly, without hurrying. If you’re unsure of a word, listen first or learn from a teacher.')}
   ${it('<path d="M12 4c-4 0-7 3-7 7 0 3 2 5.5 5 6.6V20h4v-2.4c3-1.1 5-3.6 5-6.6 0-4-3-7-7-7z"/><path d="M9.5 11h5"/>','In your mind, any time','Name chants like Om Namah Shivaya can be repeated silently anywhere: on a walk, in traffic, before sleep. No rules apply to the mind.')}
   <p class="bpnote">Customs vary between families and traditions. Follow your own elders where they differ.</p></div>`;
  o.hidden=false;document.documentElement.style.overflow='hidden';requestAnimationFrame(()=>o.classList.add('on'));
  o.querySelectorAll('[data-x]').forEach(x=>x.onclick=()=>{o.classList.remove('on');setTimeout(()=>{o.hidden=true},280);document.documentElement.style.overflow=''});
  o.querySelector('[data-cmp]').onclick=()=>openCompass()}

/* ---------- Compass ---------- */
let CMPS=null;
function openCompass(){let o=$('cmpOv');if(!o){o=document.createElement('div');o.id='cmpOv';o.className='cmpov';o.hidden=true;document.body.appendChild(o)}
  let ticks='';for(let d=0;d<360;d+=5){const L=d%30===0?14:d%15===0?9:5,w=d%30===0?1.6:1;ticks+=`<line x1="150" y1="${18}" x2="150" y2="${18+L}" transform="rotate(${d} 150 150)" stroke="currentColor" stroke-width="${w}" opacity="${d%30===0?.7:.35}"/>`}
  const lab=(t,d,cls='')=>`<text x="150" y="58" text-anchor="middle" transform="rotate(${d} 150 150)" class="${cls}">${t}</text>`;
  o.innerHTML=`<div class="cmptop"><button type="button" data-x>Done</button></div><div class="cmpmain"><div class="cmpname">Face east</div><div class="cmpsub" id="cmpMsg">Hold your phone flat in front of you.</div>
   <div class="cmpwrap"><div class="cmpptr"></div><svg class="cmpdial" id="cmpDial" viewBox="0 0 300 300"><circle cx="150" cy="150" r="140" class="cmpface"/>${ticks}
   <path d="M150 6 l9 16 h-18z" transform="rotate(90 150 150)" class="cmpE"/>${lab('N',0,'cN')}${lab('E',90,'cEt')}${lab('S',180)}${lab('W',270)}
   <circle cx="150" cy="150" r="4" fill="currentColor" opacity=".5"/></svg><div class="cmpdeg" id="cmpDeg">–</div></div>
   <div class="cmphint">Gold marks east, towards sunrise. North is fine too. Keep away from metal and magnets for a steady reading.</div></div><div class="cmpbot" id="cmpBot"></div>`;
  o.hidden=false;requestAnimationFrame(()=>o.classList.add('on'));
  o.querySelector('[data-x]').onclick=closeCompass;
  const start=()=>{CMPS={h:null,last:0,ok:false};const on=e=>{let h=null;if(e.webkitCompassHeading!=null)h=e.webkitCompassHeading;else if(e.absolute&&e.alpha!=null)h=360-e.alpha;if(h==null)return;CMPS.got=1;
      if(CMPS.h==null)CMPS.h=h;else{let d=((h-CMPS.h+540)%360)-180;CMPS.h=(CMPS.h+d*.18+360)%360}drawCmp()};
    CMPS.fn=on;window.addEventListener('deviceorientationabsolute',on);window.addEventListener('deviceorientation',on);$('cmpBot').innerHTML='';
    setTimeout(()=>{if(CMPS&&!CMPS.got)$('cmpMsg').textContent='No compass found on this device. Try on your phone.'},2500)};
  if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){
    $('cmpBot').innerHTML='<button type="button" class="btnp" id="cmpGo">Start compass</button><p class="cmpnote">Your phone will ask to use motion and orientation. It stays on your phone.</p>';
    $('cmpGo').onclick=()=>DeviceOrientationEvent.requestPermission().then(st=>{if(st==='granted')start();else $('cmpMsg').textContent='Compass access was declined. You can allow it in Settings → Safari → Motion & Orientation.'}).catch(()=>{$('cmpMsg').textContent='Couldn’t start the compass.'})}
  else start()}
function drawCmp(){if(!CMPS||CMPS.h==null)return;const h=CMPS.h,dial=$('cmpDial');if(!dial)return;dial.style.transform=`rotate(${-h}deg)`;$('cmpDeg').textContent=Math.round(h)+'°';
  const dE=((90-h+540)%360)-180,dN=((0-h+540)%360)-180,ok=Math.abs(dE)<=8,okN=Math.abs(dN)<=8,m=$('cmpMsg'),o=$('cmpOv');
  o.classList.toggle('aligned',ok||okN);
  m.textContent=ok?'You’re facing east ✓':okN?'You’re facing north ✓ (east is ideal)':`Turn ${dE>0?'right':'left'} ${Math.abs(Math.round(dE))}°`;
  if((ok||okN)&&!CMPS.ok){CMPS.ok=true;if(navigator.vibrate)navigator.vibrate([20,60,20])}else if(!ok&&!okN)CMPS.ok=false}
function closeCompass(){if(CMPS&&CMPS.fn){window.removeEventListener('deviceorientationabsolute',CMPS.fn);window.removeEventListener('deviceorientation',CMPS.fn)}CMPS=null;const o=$('cmpOv');o.classList.remove('on');setTimeout(()=>{o.hidden=true},280)}

/* ---------- Depth: Simple vs Advanced ---------- */
const ADV=()=>ls.get('depth','simple')==='advanced';
const HORA_ORD=['Sun','Venus','Mercury','Moon','Saturn','Jupiter','Mars'],DAYLORD=['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];
const HORA_Q={Sun:'authority, government work',Moon:'travel, public dealings',Mars:'courage, property, sport',Mercury:'writing, trade, study',Jupiter:'learning, finance, rituals',Venus:'love, arts, purchases',Saturn:'labour, discipline, old matters'};
function horaAt(r,t){const rise=+r.rise,set=+r.set,next=+r.chog[15].b;let i,a,b;if(t>=rise&&t<set){const L=(set-rise)/12;i=Math.floor((t-rise)/L);a=rise+i*L;b=a+L}else if(t>=set&&t<next){const L=(next-set)/12;i=12+Math.floor((t-set)/L);a=set+(i-12)*L;b=a+L}else return null;
  const start=HORA_ORD.indexOf(DAYLORD[r.wd]);return{lord:HORA_ORD[(start+i)%7],a:new Date(a),b:new Date(b)}}
const ORD=n=>n+(['th','st','nd','rd'][(n%100-20)%10]||['th','st','nd','rd'][n%100]||'th');
function applyDepth(){document.documentElement.dataset.depth=ADV()?'advanced':'simple';try{chartPanel()}catch(e){console.error(e)}
  const [lat,lon]=loc(),ds=SEL(),r=calc(ds,lat,lon),p=personDay(r,BIRTH),why=$('why');
  document.querySelectorAll('.advx').forEach(x=>x.remove());
  if(!ADV())return;
  const ti=TARAN.indexOf(p.tara.name)+1;
  if(why)why.insertAdjacentHTML('afterend',`<p class="advx advline">Tara bala: ${p.tara.name} (${ORD(ti)}) · Chandra bala: Moon in ${ORD(p.chandra.house)} from natal Moon · ${r.nak.name} nakshatra · ${r.tithi.paksha} ${r.tithi.name}</p>`);
  const det=$('details');if(det){const h=ds===todayIST()?horaAt(r,Date.now()):null,ay=(23.853+((+r.rise-Date.UTC(2000,0,1,12))/31557600000)*.013969);
    const rows=[['Tara bala','Star strength',`${p.tara.name} (${ORD(ti)})`,TARA[p.tara.name][0]==='good'?'favourable':TARA[p.tara.name][0]==='bad'?'unfavourable':'neutral'],
      ['Chandra bala','Moon strength',`${ORD(p.chandra.house)} house`,p.chandra.q==='good'?'favourable':p.chandra.q==='bad'?'unfavourable':'neutral'],
      h?['Hora now','Planetary hour',h.lord,`until ${fmt(h.b)} · ${HORA_Q[h.lord]}`]:null,
      ['Abhijit muhurat','Midday window',r.abhijitValid?hm(r.abhijit[0])+' – '+fmt(r.abhijit[1]):'Not used on Wednesdays',''],
      ['Sun sign','Sidereal',r.sunRashi,''],
      ['Ayanamsa','Lahiri',ay.toFixed(2)+'°',''],
      ['Choghadiya','Day periods',r.chog.slice(0,8).map(c=>c.name).join(', '),'sunrise to sunset']].filter(Boolean);
    det.insertAdjacentHTML('beforeend',rows.map(([k,ks,v,vs])=>`<div class="kv advx"><div class="k">${k}<small>${ks}</small></div><div class="v num">${v}${vs?`<small>${vs}</small>`:''}</div></div>`).join(''))}
  document.querySelectorAll('.d-det,.d-chart').forEach(d=>{if(!d.dataset.auto){d.open=true;d.dataset.auto=1}})}
function depthSetting(){const g=[...document.querySelectorAll('.grp-t')].find(x=>x.textContent.trim()==='Appearance');if(!g||$('segDepth'))return;
  g.nextElementSibling.insertAdjacentHTML('beforeend',`<div class="row"><span>Detail level<small>Advanced adds tara and chandra bala, hora and more</small></span><div class="seg" id="segDepth"><button type="button" data-v="simple">Simple</button><button type="button" data-v="advanced">Advanced</button></div></div>`);
  const sync=()=>$('segDepth').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===ls.get('depth','simple')));sync();
  $('segDepth').onclick=e=>{const b=e.target.closest('button');if(!b)return;ls.set('depth',b.dataset.v);sync();document.querySelectorAll('.d-det,.d-chart').forEach(d=>{delete d.dataset.auto;if(b.dataset.v==='simple')d.open=false});applyDepth();if(cur!=='today')draw(cur)}}

/* ---------- Kundli (advanced): birth chart, navamsa, transits, planets, dasha ---------- */
const GR=[['Su','Sun','Sun'],['Mo','Moon','Moon'],['Ma','Mars','Mars'],['Me','Mercury','Mercury'],['Ju','Jupiter','Jupiter'],['Ve','Venus','Venus'],['Sa','Saturn','Saturn'],['Ra','Rahu',null],['Ke','Ketu',null]];
function tzOff(tz,y,m,d,hh,mm){try{const dt=new Date(Date.UTC(y,m-1,d,hh,mm));const f=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(dt).reduce((a,p)=>(a[p.type]=p.value,a),{});return(Date.UTC(+f.year,+f.month-1,+f.day,+f.hour,+f.minute)-dt)/60000}catch(e){return 330}}
function birthDate(b){const [y,m,d]=b.dob.split('-').map(Number),[hh,mm]=(b.time||'12:00').split(':').map(Number);return new Date(Date.UTC(y,m-1,d,hh,mm)-tzOff(b.tz||'Asia/Kolkata',y,m,d,hh,mm)*60000)}
function grahas(dt,lat,lon,withLagna){const A=Astronomy,ay=ayan(dt),out={};
  GR.forEach(([k,,body])=>{if(!body)return;const L=t=>k==='Su'?A.SunPosition(t).elon:A.Ecliptic(A.GeoVector(body,t,true)).elon;const l=n360(L(dt)-ay),l2=n360(L(new Date(+dt+864e5))-ay);out[k]={lon:l,retro:k!=='Su'&&k!=='Mo'&&((l2-l+540)%360-180)<0}});
  const T=(dt-Date.UTC(2000,0,1,12))/(36525*864e5),node=n360(125.04452-1934.136261*T+.0020708*T*T-ay);out.Ra={lon:node,retro:true};out.Ke={lon:n360(node+180),retro:true};
  if(withLagna){const lst=n360(Astronomy.SiderealTime(dt)*15+lon)*Math.PI/180,eps=23.4393*Math.PI/180,ph=lat*Math.PI/180;out.As={lon:n360(n360(Math.atan2(Math.cos(lst),-(Math.sin(lst)*Math.cos(eps)+Math.tan(ph)*Math.sin(eps)))*180/Math.PI)-ay)}}
  return out}
const DL=['Ke','Ve','Su','Mo','Ma','Ra','Ju','Sa','Me'],DY={Ke:7,Ve:20,Su:6,Mo:10,Ma:7,Ra:18,Ju:16,Sa:19,Me:17},DN={Su:'Sun',Mo:'Moon',Ma:'Mars',Me:'Mercury',Ju:'Jupiter',Ve:'Venus',Sa:'Saturn',Ra:'Rahu',Ke:'Ketu'};
function dasha(moonLon,born,at){const span=360/27,ni=Math.floor(moonLon/span),f=(moonLon%span)/span,Y=365.2425*864e5;let i=ni%9,start=+born-f*DY[DL[i]]*Y;
  for(let k=0;k<20;k++){const L=DL[(i+k)%9],len=DY[L]*Y;if(at<start+len){let s2=start;for(let j=0;j<9;j++){const A=DL[(i+k+j)%9],l2=len*DY[A]/120;if(at<s2+l2)return{maha:L,mEnd:new Date(start+len),antar:A,aEnd:new Date(s2+l2)};s2+=l2}}start+=len}return null}
function northChart(pos,asc,title){const S=300,cx=S/2,H=[[150,78],[78,36],[34,78],[78,150],[34,222],[78,264],[150,222],[222,264],[266,222],[222,150],[266,78],[222,36]],N=[[150,128],[78,62],[60,78],[128,150],[60,222],[78,238],[150,172],[222,238],[240,222],[172,150],[240,78],[222,62]];
  const by=Array.from({length:12},()=>[]);Object.entries(pos).forEach(([k,v])=>{if(k==='As')return;const h=((Math.floor(v.lon/30)-asc+12)%12);by[h].push(k+(v.retro&&k!=='Ra'&&k!=='Ke'?'℞':''))});
  let g=`<svg viewBox="0 0 ${S} ${S}" class="kchart" role="img" aria-label="${title}"><rect x="2" y="2" width="${S-4}" height="${S-4}" rx="10" class="kc-box"/><path d="M2 2L${S-2} ${S-2}M${S-2} 2L2 ${S-2}M${cx} 2L${S-2} ${cx}L${cx} ${S-2}L2 ${cx}Z" class="kc-line"/>`;
  H.forEach(([x,y],h)=>{const sign=(asc+h)%12+1,[nx,ny]=N[h];g+=`<text x="${nx}" y="${ny+4}" class="kc-sign">${sign}</text>`;const L=by[h],n=L.length;L.forEach((p,i)=>{const cols=n>3?2:1,r=Math.floor(i/cols),c=i%cols,rows=Math.ceil(n/cols);g+=`<text x="${x+(cols>1?(c?14:-14):0)}" y="${y-(rows-1)*7+r*14+4}" class="kc-pl${p.startsWith('As')?' as':''}">${p}</text>`})});
  g+=`<text x="${H[0][0]}" y="${H[0][1]-24}" class="kc-asc">Asc</text></svg>`;return g}
function kundliHTML(b,who){if(!b||!b.dob)return'';const dt=birthDate(b),P=grahas(dt,b.lat,b.lon,!!b.time),asc=P.As?Math.floor(P.As.lon/30):Math.floor(P.Mo.lon/30);
  const nine={};Object.entries(P).forEach(([k,v])=>nine[k]={lon:n360(Math.floor(v.lon*9/30)%12*30+15),retro:v.retro});const ascD9=P.As?Math.floor(P.As.lon*9/30)%12:Math.floor(P.Mo.lon*9/30)%12;
  const now=new Date(),T=grahas(now,b.lat,b.lon,false);
  const da=dasha(P.Mo.lon,dt,+now),fd=d=>d.toLocaleDateString('en-IN',{month:'short',year:'numeric'});
  const rows=['As',...GR.map(g=>g[0])].filter(k=>P[k]).map(k=>{const v=P[k],sg=Math.floor(v.lon/30),dg=v.lon%30,nk=Math.floor(v.lon/(360/27)),pd=Math.floor((v.lon%(360/27))/(360/108))+1,hs=(sg-asc+12)%12+1;
    return`<tr><td><b>${k==='As'?'Ascendant':DN[k]}</b>${v.retro&&k!=='Ra'&&k!=='Ke'?' <span class="kc-r">℞</span>':''}</td><td>${RS[sg]} ${Math.floor(dg)}°${String(Math.round((dg%1)*60)).padStart(2,'0')}′</td><td>${NAKN[nk]} ${pd}</td><td>${k==='As'?'1':hs}</td></tr>`}).join('');
  const id='k'+Math.random().toString(36).slice(2,7);
  return`<div class="kund" id="${id}"><div class="seg ktabs"><button type="button" data-k="d1" aria-pressed="true">Birth chart</button><button type="button" data-k="d9" aria-pressed="false">Navamsa</button><button type="button" data-k="tr" aria-pressed="false">Today’s sky</button></div>
   <div class="kpanes"><div data-p="d1">${northChart(P,asc,'Birth chart')}</div><div data-p="d9" hidden>${northChart(nine,ascD9,'Navamsa chart')}</div><div data-p="tr" hidden>${northChart(T,asc,'Transits over the birth chart')}<p class="knote">Today’s planets placed in ${who||'your'} birth houses (gochar).</p></div></div>
   <p class="knote">North Indian style. Numbers are signs (1 = Aries). ℞ = retrograde.${b.time?'':' No birth time, so houses are counted from the Moon sign.'}</p>
   ${da?`<div class="kdasha"><div><span>Mahadasha</span><b>${DN[da.maha]}</b><small>until ${fd(da.mEnd)}</small></div><div><span>Antardasha</span><b>${DN[da.antar]}</b><small>until ${fd(da.aEnd)}</small></div></div>`:''}
   <div class="ktable"><table><thead><tr><th>Planet</th><th>Sign</th><th>Nakshatra</th><th title="House">H</th></tr></thead><tbody>${rows}</tbody></table></div></div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.ktabs button');if(!b)return;const k=b.closest('.kund');k.querySelectorAll('.ktabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));k.querySelectorAll('.kpanes > div').forEach(p=>p.hidden=p.dataset.p!==b.dataset.k)});
function chartPanel(){const box=document.querySelector('.d-chart');if(!box)return;let k=box.querySelector('.kwrap');if(!ADV()||!ME.birth){if(k)k.remove();return}
  if(k&&k.dataset.v===JSON.stringify(ME.birth))return;if(k)k.remove();box.insertAdjacentHTML('beforeend',`<div class="kwrap" data-v='${JSON.stringify(ME.birth).replace(/'/g,'')}'>${kundliHTML(ME.birth,ME.self?'your':ME.name+'’s')}</div>`)}

/* ---------- Today: at a glance ---------- */
function renderGlance(){const box=$('glance');if(!box)return;const [lat,lon]=loc(),t=SEL(),r=calc(t,lat,lon),[wc,wt]=workScore(r),p=partner()||people()[0];
  const ds=$('date').value||t,done=ls.get('ritual:'+ds,[]).length,tot=document.querySelectorAll('#prac .pi').length||4,kd=ls.get('habit:'+ds,[]).length;
  const dot=c=>`<i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${c==='good'?'var(--good)':c==='mixed'?'var(--best)':'var(--avoid)'}"></i>`;
  let ph;if(p){const [vc,vt]=vFor(r,p);ph=`<button type="button" class="gl card" data-go="personal"><span class="k">${IC.heart}${esc(p.name)}</span><b>${dot(vc)} ${vt}</b><small>${personSummary(p).line}</small></button>`}
  else ph=`<button type="button" class="gl card" data-go="personal"><span class="k">${IC.heart}Personal</span><b>Add your partner</b><small>See how each day looks for them</small></button>`;
  box.innerHTML=(ME.noWork?'':`<button type="button" class="gl card" data-go="work"><span class="k">${IC.work}Work</span><b>${dot(wc)} ${wt}</b><small>${MINOR?'Study timing':'Career and money timing'}</small></button>`)+`${ph}
   <button type="button" class="gl card" data-go="practice"><span class="k">${IC.lotus}Practice</span><b>${done} of ${tot} done</b><small>${kd?kd+' kind act'+(kd>1?'s':'')+' today':'Mantras, kind acts, intention'}</small></button>
   <button type="button" class="gl card" data-go="plan"><span class="k">${IC.plan}Plan</span><b>Planning something?</b><small>Find a good time</small></button>`;
  box.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>setTab(b.dataset.go))}

/* ---------- tabs ---------- */
const TABS=[['today','Today',IC.today],['practice','Practice',IC.lotus],['calm','Calm',IC.wind],['plan','Plan',IC.plan],['personal','Personal',IC.heart],['work',MINOR?'Studies':'Professional',IC.work]].filter(t=>!(ME.noWork&&t[0]==='work'));
function draw(tab){if(tab==='plan')drawPlan();else if(tab==='work')drawWork();else if(tab==='personal')drawPersonal();else if(tab==='practice'){drawKind()}}
let cur='today';
function setTab(t){if(t===cur){if(t!=='today'&&view[t]&&view[t].length>1){view[t]=['home'];draw(t)}scrollTo({top:0,behavior:'smooth'});return}
  cur=t;document.body.dataset.tab=t;document.querySelectorAll('.tabbar button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));placeInd();draw(t);scrollTo(0,0);try{sessionStorage.setItem('tab',t)}catch(e){}}
window.setTab=setTab;
function introBar(){if(window._tlIntro)return;const tl=$('tl');if(!tl||!tl.querySelector('.tl-seg'))return;window._tlIntro=1;
  tl.querySelectorAll('.tl-seg').forEach((x,i)=>x.style.setProperty('--i',i));tl.classList.add('tl-intro');if(!ls.get('tlUsed',false))tl.classList.add('tl-nudge');
  setTimeout(()=>tl.classList.remove('tl-intro','tl-nudge'),3800);
  tl.addEventListener('pointerdown',()=>ls.set('tlUsed',true),{once:true})}
function nameEyebrow(){const e=$('eyebrow'),h=$('title');if(!e||!ME.first)return;const T=h.textContent.trim();
  let t=e.textContent.replace(' · until sunrise','').replace(/^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)/,m=>m.slice(0,3)).replace(/ (January|February|March|April|May|June|July|August|September|October|November|December)/,(m,mo)=>' '+mo.slice(0,3));
  if(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)/.test(t)&&!['Today','Tomorrow','Yesterday'].includes(T))t=t.replace(/^\w{3} /,'');
  if(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) /.test(t)&&T!=='Today'&&T!=='Tomorrow'&&T!=='Yesterday')t=t.slice(4);
  e.innerHTML=`<b class="eb-name">${esc(ME.self?'Hi '+ME.first:ME.first+'’s day')}</b>`;
  h.innerHTML=`${esc(T)}<span class="tdate">${esc(t)}</span>`}
function placeInd(){const nav=document.querySelector('.tabbar');if(!nav)return;const b=nav.querySelector(`[data-t="${cur}"]`),i=nav.querySelector('.tind');if(!b||!i)return;i.style.width=b.offsetWidth+'px';i.style.transform=`translateX(${b.offsetLeft}px)`}
function dragTabs(nav){let sx=0,on=false,dragging=false,last=null,ind=nav.querySelector('.tind');const btns=()=>[...nav.querySelectorAll('button')];
  const at=x=>btns().find(b=>{const r=b.getBoundingClientRect();return x>=r.left&&x<r.right});
  let sy=0;nav.addEventListener('pointerdown',e=>{on=true;dragging=false;sx=e.clientX;sy=e.clientY;last=null});
  nav.addEventListener('pointermove',e=>{if(!on)return;if(!dragging){const dx=Math.abs(e.clientX-sx),dy=Math.abs(e.clientY-sy);if(dy>6&&dy>dx){on=false;return}if(dx<10)return}
    if(!dragging){dragging=true;nav.classList.add('drag');try{nav.setPointerCapture(e.pointerId)}catch(_){}}
    const nr=nav.getBoundingClientRect(),w=ind.offsetWidth,x=Math.max(5,Math.min(nr.width-5-w,e.clientX-nr.left-w/2));ind.style.transform=`translateX(${x}px) scale(1.06,1.08)`;
    const b=at(Math.max(nr.left+6,Math.min(nr.right-6,e.clientX)));if(b&&b!==last){btns().forEach(x=>x.classList.toggle('hov',x===b));last=b;if(typeof hapticTick==='function')hapticTick()}});
  const end=e=>{if(!on)return;on=false;nav.classList.remove('drag');btns().forEach(x=>x.classList.remove('hov'));
    if(dragging){const b=last;dragging=false;if(b){nav._skip=Date.now();if(b.dataset.t===cur)placeInd();else setTab(b.dataset.t);haptic()}else placeInd()}};
  nav.addEventListener('pointerup',end);nav.addEventListener('pointercancel',end);
  nav.addEventListener('click',e=>{if(nav._skip&&Date.now()-nav._skip<400){e.stopPropagation();e.preventDefault()}},true);
  addEventListener('resize',placeInd);
  let ly=scrollY,acc=0;addEventListener('scroll',()=>{const y=scrollY,d=y-ly;ly=y;if(innerWidth>=1080)return;acc=(Math.sign(d)===Math.sign(acc)?acc:0)+d;
    if(y<60||acc<-24)document.body.classList.remove('mini');else if(acc>24&&y+innerHeight<document.documentElement.scrollHeight-40)document.body.classList.add('mini')},{passive:true})}

function init(){const app=document.querySelector('.app');
  ['plan','personal','work','practice','calm'].forEach(k=>{const s=document.createElement('section');s.className='pane';s.id='pane-'+k;app.appendChild(s)});
  // practice pane: header + mantras + kind acts + intention
  const pp=$('pane-practice'),sp=document.querySelector('.s-prac'),sa=document.querySelector('.s-aff');
  pp.innerHTML=paneHead('practice','Small acts, every day','Practice')+'<div class="two"><div id="ppL"></div><div id="ppR"></div></div>';
  wire(pp,'practice');
  const kind=document.createElement('section');kind.className='s-kind';kind.innerHTML=`<div class="sec-title"><h2><span class="hic">${IC.heart}</span>Kind acts</h2><span>3 for today</span></div><div class="card kact" id="kindBox"></div>`;
  $('ppL').appendChild(sp);const br=document.createElement('section');br.className='s-breath';br.innerHTML=`<div class="sec-title"><h2><span class="hic">${IC.wind}</span>Breathe</h2><span id="brToday"></span></div><div class="card alist" id="breathBox"></div>`;{const sh=document.createElement('section');sh.className='s-shubh';sh.innerHTML=`<div class="sec-title"><h2><span class="hic">${IC.spark}</span>When it can’t wait</h2></div><div class="card sh-card"><p>Not a good time, but something important can’t move? A short traditional way to begin with a calm mind.</p>${shubhCTA('Any time, anywhere')}</div>`;$('ppL').appendChild(sh)}$('ppR').appendChild(kind);$('ppR').appendChild(sa);{const cp=$('pane-calm');cp.innerHTML=paneHead('calm','Breathe, slow down, rest','Calm')+'<p class="pane-lead">A few quiet minutes, any time of day. Headphones help.</p>';wire(cp,'calm');const md=document.createElement('section');md.className='s-med';md.innerHTML=`<div class="sec-title"><h2><span class="hic">${IC.lotus}</span>Meditate</h2><span>guided, with voice</span></div><div class="card alist" id="medBox"></div>`;const two=document.createElement('div');two.className='two';two.innerHTML='<div></div><div></div>';two.children[0].appendChild(md);two.children[1].appendChild(br);cp.appendChild(two)}drawBreath();
  // today: glance section in column 3
  const gl=document.createElement('section');gl.className='s-glance';gl.innerHTML='<div class="sec-title"><h2><span class="hic">'+IC.spark+'</span>At a glance</h2></div><div class="glance" id="glance"></div>';
  const c3=document.querySelector('.c3');if(c3){c3.prepend(gl);const dd=document.querySelector('.d-det'),dc=document.querySelector('.d-chart');if(dd)c3.appendChild(dd);if(dc)c3.appendChild(dc)}else app.appendChild(gl);gl.style.order=5;
  const nav=document.createElement('nav');nav.className='tabbar';nav.setAttribute('role','tablist');
  nav.innerHTML='<span class="tind"></span>'+TABS.map(([k,l,i])=>`<button type="button" role="tab" data-t="${k}" aria-selected="${k==='today'}">${i}<span>${l}</span></button>`).join('');
  document.body.appendChild(nav);const fitL=()=>nav.querySelectorAll('span').forEach(sp=>{const b=sp.parentElement;if(b.dataset.t==='work'){sp.textContent=MINOR?'Studies':'Professional';if(sp.scrollWidth>sp.clientWidth+1)sp.textContent=MINOR?'Studies':'Work'}});requestAnimationFrame(fitL);addEventListener('resize',fitL);if(document.fonts)document.fonts.ready.then(fitL);nav.querySelectorAll('button').forEach(b=>b.onclick=()=>setTab(b.dataset.t));dragTabs(nav);requestAnimationFrame(placeInd);if(document.fonts)document.fonts.ready.then(placeInd);
  document.body.dataset.tab='today';
  // best practices sheet for mantras
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.bpbtn'))openBP()});
  // mantra rules: tap a sign to read it
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.rule');if(!b)return;const box=b.closest('.mrules'),on=!b.classList.contains('sel');box.querySelectorAll('.rule').forEach(x=>x.classList.toggle('sel',x===b&&on));box.querySelector('.rtxt').textContent=on?b.dataset.t:'Tap a sign to read more. Simple name chants can also be said silently in the mind, any time.';box.classList.toggle('open',on)});
  // after eyes-closed mode, sync the small counters with what was counted
  {const fc=$('focusClose');if(fc)fc.addEventListener('click',()=>setTimeout(()=>{const ds=$('date').value||todayIST(),c=ls.get('japa:'+ds,{});
    document.querySelectorAll('#prac .pi').forEach(p=>{const t=p.querySelector('.tap2');if(!t)return;const n=+p.dataset.n,id=p.dataset.id,v=c[id==='free'?'free':id]||0,cur=id==='free'?(v&&v%n===0?n:v%n):Math.min(v,n);
      t.querySelector('.cnt').innerHTML=cur+'<small> / '+n+'</small>';t.querySelector('.fill').style.width=Math.min(100,cur/n*100)+'%';t.classList.toggle('full',id==='free'?!!v&&v%n===0:v>=n);
      const fs=p.querySelector('.fjs');if(fs){const r=Math.floor(v/n);fs.innerHTML=v?`<b>${v}</b> today${r?` · ${r} ${r>1?'rounds':'round'} of ${n}`:''}`:`Any mantra · bell every ${n}`}});
    if(typeof SY!=='undefined'&&SY.pending){SY.pending=false;const y=scrollY;go();scrollTo(0,y)}},0))}
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-totoday]')){$('date').value=todayIST();go()}});
  // sankalp chip opens Practice
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.daynav .dsk')){setTab('practice')}},true);
  // re-render hooks
  const R=window.render;window.render=function(){const x=R.apply(this,arguments);try{{const L=[...document.querySelectorAll('#tl .tl-seg')].pop();if(L)L.style.borderRight='0'}introBar();nameEyebrow();applyDepth();document.querySelectorAll('.pane .pdate').forEach(x=>{x.outerHTML=dateLine()});renderGlance();festCard();if(cur!=='today'&&(!view[cur]||view[cur].length===1))draw(cur)}catch(e){console.error(e)}return x};
  try{{const L=[...document.querySelectorAll('#tl .tl-seg')].pop();if(L)L.style.borderRight='0'}depthSetting();applyDepth();nameEyebrow();renderGlance();drawKind();introBar()}catch(e){console.error(e)}
  try{window.render($('date').value)}catch(e){console.error(e)}
  let t0=null;try{t0=sessionStorage.getItem('tab')}catch(e){}if(t0&&t0!=='today')setTab(t0)}
/* ---------- Festivals and vrats ----------
   Each festival is fixed by its lunar month (amanta, as the app computes it) and tithi (0 = Shukla Pratipada … 14 = Purnima,
   15 = Krishna Pratipada … 29 = Amavasya). North-Indian (purnimanta) names are shown, so a Krishna-paksha festival's amanta
   month is one before its usual name (Ahoi Ashtami, "Kartik Krishna Ashtami", is amanta Ashwin K8).
   at: 'rise' = the tithi at sunrise (or skipped between two sunrises), 'eve' = the tithi at sunset (pradosh / moonrise /
   stars), 'mid' = the tithi at midnight (nishita). A tithi that covers two sunrises/sunsets is kept on the first day. */
const FEST=[
 {n:'Hindu New Year',sn:'New Year',m:'Chaitra',t:0,at:'rise',d:'The first day of Chaitra: Ugadi, Gudi Padwa and the start of Chaitra Navratri.',how:'Begin the year with a clean home, a small puja and something sweet. Navratri runs for nine days.'},
 {n:'Ram Navami',sn:'Ram Navami',m:'Chaitra',t:8,at:'noon',d:'Lord Rama’s birthday, the last day of Chaitra Navratri.',how:'Midday prayer to Rama; read or listen to a few verses of the Ramayana.',tm:'noon'},
 {n:'Hanuman Jayanti',sn:'Hanuman',m:'Chaitra',t:14,at:'rise',d:'Hanuman’s birthday, celebrated on the full moon of Chaitra.',how:'Recite the Hanuman Chalisa and offer something sweet.'},
 {n:'Akshaya Tritiya',sn:'Akshaya',m:'Vaishakha',t:2,at:'noon',d:'One of the most auspicious days of the year: what you begin today is said to grow and never fade.',how:'A great day to start something new, buy gold or give in charity, no muhurat needed.'},
 {n:'Buddha Purnima',sn:'Buddha',m:'Vaishakha',t:14,at:'rise',d:'The full moon of Vaishakha, honouring the Buddha’s birth and enlightenment.',how:'A quiet day for kindness, giving and a few minutes of stillness.'},
 {n:'Vat Savitri Vrat',fast:1,who:'married women',sn:'Vat Savitri',m:'Vaishakha',t:29,at:'rise',d:'Married women fast and pray at a banyan tree for their husband’s long life, remembering Savitri.',how:'Tie a thread around a banyan tree and walk around it; break the fast after the puja.'},
 {n:'Ganga Dussehra',sn:'Ganga',m:'Jyeshtha',t:9,at:'rise',d:'The day the Ganga is said to have descended to earth.',how:'A dip in a river, or a little Ganga jal in your bath water, and a prayer for cleansing.'},
 {n:'Nirjala Ekadashi',fast:1,sn:'Nirjala',m:'Jyeshtha',t:10,at:'rise',d:'The strictest Ekadashi: devotees fast without water. Said to equal all the year’s Ekadashis.',how:'Fast as much as your health allows; giving water or a pot to someone in need is part of the day.'},
 {n:'Jagannath Rath Yatra',sn:'Rath Yatra',m:'Ashadha',t:1,at:'rise',d:'Lord Jagannath’s chariot festival, famous in Puri.',how:'Watch the yatra or offer a simple prayer to Jagannath.'},
 {n:'Devshayani Ekadashi',fast:1,sn:'Devshayani',m:'Ashadha',t:10,at:'rise',d:'Vishnu begins his four-month rest (Chaturmas). Weddings pause until Dev Uthani Ekadashi.',how:'Fast or eat light and chant a Vishnu mantra. Plan weddings and housewarmings for after Chaturmas.'},
 {n:'Guru Purnima',sn:'Guru',m:'Ashadha',t:14,at:'rise',d:'A day to honour your teachers and guides.',how:'Thank a teacher, mentor or parent; touch their feet or send them a message.'},
 {n:'Hariyali Teej',fast:1,who:'married women',sn:'Teej',m:'Shravana',t:2,at:'rise',d:'A monsoon festival of Shiva and Parvati, loved by married women.',how:'Green clothes, mehendi, swings and a prayer to Parvati.'},
 {n:'Nag Panchami',sn:'Nag Panchami',m:'Shravana',t:4,at:'rise',d:'A day to honour serpents and the protection they symbolise.',how:'Offer milk at a Shiva temple and pray for your family’s safety.'},
 {n:'Raksha Bandhan',sn:'Rakhi',m:'Shravana',t:14,at:'rise',d:'Sisters tie a rakhi on their brothers’ wrists for protection and love.',how:'Tie the rakhi after Bhadra ends; exchange sweets and gifts.',bhadra:true},
 {n:'Kajari Teej',fast:1,who:'married women',sn:'Kajari Teej',m:'Shravana',t:17,at:'rise',d:'A monsoon Teej of fasting and folk songs, especially in UP and Bihar.',how:'Married women fast and pray to the neem tree and Parvati.'},
 {n:'Janmashtami',fast:1,sn:'Janmashtami',m:'Shravana',t:22,at:'mid',d:'Lord Krishna’s birthday, born at midnight.',how:'Fast through the day and break it after the midnight puja, with makhan-mishri.',tm:'mid'},
 {n:'Hartalika Teej',fast:1,who:'women',sn:'Hartalika',m:'Bhadrapada',t:2,at:'rise',d:'Women fast for a happy marriage, remembering Parvati’s devotion to Shiva.',how:'A waterless fast for many; evening puja to Shiva and Parvati.'},
 {n:'Ganesh Chaturthi',sn:'Ganesh',m:'Bhadrapada',t:3,at:'noon',w:2,d:'Ganesha’s birthday and the start of the ten-day Ganeshotsav.',how:'Welcome Ganesha home or visit a pandal; offer modak. Tradition says don’t look at the Moon tonight.',tm:'noon'},
 {n:'Anant Chaturdashi',sn:'Anant',m:'Bhadrapada',t:13,at:'rise',d:'The last day of Ganeshotsav, when Ganesha idols are immersed, and a day for Vishnu.',how:'Tie an anant thread (14 knots) on your arm and pray to Vishnu.'},
 {n:'Pitru Paksha begins',sn:'Pitru Paksha',m:'Bhadrapada',t:15,at:'rise',d:'Fifteen days to remember and thank your ancestors.',how:'Offer water and food in their memory; many avoid big new starts and purchases in these days.'},
 {n:'Sarva Pitru Amavasya',sn:'Mahalaya',m:'Bhadrapada',t:29,at:'rise',d:'The last day of Pitru Paksha, for all ancestors whose date you don’t know.',how:'Offer food to a cow, crows or someone in need in your ancestors’ name.'},
 {n:'Sharad Navratri begins',fast:1,sn:'Navratri',m:'Ashwin',t:0,at:'rise',d:'Nine nights of the Goddess. Ghatasthapana is done this morning.',how:'Light a lamp for the nine days; many fast or eat satvik food.'},
 {n:'Durga Ashtami',sn:'Ashtami',m:'Ashwin',t:7,at:'rise',d:'The eighth day of Navratri, for Maha Gauri. Kanya puja is done today or tomorrow.',how:'Invite young girls home, wash their feet and offer them a meal and a gift.'},
 {n:'Maha Navami',sn:'Navami',m:'Ashwin',t:8,at:'aft',d:'The ninth day of Navratri, for Siddhidatri.',how:'Kanya puja and havan to close Navratri.'},
 {n:'Dussehra',sn:'Dussehra',m:'Ashwin',t:9,at:'aft',w:2,d:'Vijayadashami: the victory of good over evil. One of the year’s most auspicious days.',how:'A good day to start something new or buy vehicles and tools; watch Ravan Dahan in the evening.'},
 {n:'Sharad Purnima',sn:'Sharad Purnima',m:'Ashwin',t:14,at:'eve',d:'The brightest full moon of the year, said to shower nectar.',how:'Leave kheer in the moonlight overnight and eat it in the morning.',tm:'moon'},
 {n:'Karva Chauth',fast:1,who:'married women',sn:'Karva Chauth',m:'Ashwin',t:18,at:'eve',d:'Married women fast from sunrise to moonrise for their husband’s long life.',how:'Sargi before dawn, evening puja, and break the fast after seeing the moon.',tm:'moon'},
 {n:'Ahoi Ashtami',fast:1,who:'mothers',sn:'Ahoi Ashtami',m:'Ashwin',t:22,at:'eve',d:'Mothers fast for the long life and wellbeing of their children, praying to Ahoi Mata.',how:'Draw or place the Ahoi Mata picture, do the evening puja, and break the fast after seeing the stars.',tm:'stars'},
 {n:'Dhanteras',sn:'Dhanteras',m:'Ashwin',t:27,at:'eve',d:'The first day of Diwali, for Dhanvantari and Lakshmi.',how:'Buy something in metal, gold or a new utensil; light a lamp for Yama at the door in the evening.',tm:'pradosh'},
 {n:'Choti Diwali',sn:'Choti Diwali',m:'Ashwin',t:28,at:'rise',w:0,d:'Narak Chaturdashi, the day before Diwali.',how:'An early oil bath before sunrise and a few lamps in the evening.'},
 {n:'Diwali',sn:'Diwali',m:'Ashwin',t:29,at:'eve',w:3,d:'The festival of lights. Lakshmi and Ganesha are worshipped in the evening.',how:'Clean and light up the home; do Lakshmi puja after sunset, in pradosh kaal.',tm:'pradosh'},
 {n:'Govardhan Puja',sn:'Govardhan',m:'Kartik',t:0,at:'rise',d:'Krishna lifting Govardhan hill; Annakut, a mountain of food, is offered.',how:'Offer a variety of dishes to Krishna and share them.'},
 {n:'Bhai Dooj',sn:'Bhai Dooj',m:'Kartik',t:1,at:'rise',d:'Sisters pray for their brothers; brothers visit and bring gifts.',how:'Tilak on the brother’s forehead, a meal together and blessings.'},
 {n:'Chhath Puja',sn:'Chhath',m:'Kartik',t:5,at:'rise',d:'Worship of the Sun and Chhathi Maiya, with offerings at sunset today and sunrise tomorrow.',how:'Arghya to the setting sun from a river or pond; many keep a strict fast.',tm:'sunset'},
 {n:'Dev Uthani Ekadashi',fast:1,sn:'Dev Uthani',m:'Kartik',t:10,at:'rise',d:'Vishnu wakes from his four-month rest; Tulsi Vivah is celebrated and the wedding season opens.',how:'Fast or eat light, decorate the tulsi plant and light lamps.'},
 {n:'Kartik Purnima',sn:'Kartik Purnima',m:'Kartik',t:14,at:'rise',d:'Dev Deepawali, when the gods are said to celebrate Diwali; also Guru Nanak Jayanti.',how:'A holy dip or a bath at sunrise, and lamps in the evening.'},
 {n:'Vivah Panchami',sn:'Vivah',m:'Margashirsha',t:4,at:'rise',d:'The wedding day of Rama and Sita.',how:'Read the Ram–Sita wedding from the Ramayana; a lovely day for couples to pray together.'},
 {n:'Gita Jayanti',sn:'Gita Jayanti',m:'Margashirsha',t:10,at:'rise',d:'The day Krishna spoke the Bhagavad Gita; also Mokshada Ekadashi.',how:'Read one chapter, or even one verse, of the Gita.'},
 {n:'Mauni Amavasya',sn:'Mauni',m:'Pausha',t:29,at:'rise',d:'A day of silence and holy dips, especially at the Sangam.',how:'Keep a little silence today and give warm clothes or food.'},
 {n:'Vasant Panchami',sn:'Vasant',m:'Magha',t:4,at:'rise',d:'Saraswati puja and the arrival of spring.',how:'Wear yellow, pray to Saraswati and begin a new study or skill.'},
 {n:'Maha Shivratri',fast:1,sn:'Shivratri',m:'Magha',t:28,at:'mid',d:'The great night of Shiva.',how:'Fast, offer water and bel leaves to Shiva and chant Om Namah Shivaya, especially at night.',tm:'mid'},
 {n:'Holika Dahan',sn:'Holika',m:'Phalguna',t:14,at:'rise',d:'The bonfire on the eve of Holi, for the victory of devotion over ego.',how:'Walk around the bonfire after Bhadra ends and offer grains and coconut.',tm:'sunset'},
 {n:'Holi',sn:'Holi',m:'Phalguna',t:15,at:'rise',w:2,d:'The festival of colours.',how:'Play with colours, forgive and forget, and share gujiya.'}
];
const SANK=[{n:'Makar Sankranti',sn:'Sankranti',s:9,d:'The Sun enters Capricorn: Makar Sankranti, Pongal and Uttarayan.',how:'A bath, sesame and jaggery sweets, and giving in charity. Fly a kite.'},
 {n:'Baisakhi',sn:'Baisakhi',s:0,d:'The Sun enters Aries: the solar new year, Baisakhi and Vishu.',how:'Visit a gurdwara or temple and celebrate the harvest.'}];
const fTithi=t=>Math.floor(Astronomy.MoonPhase(t)/12)%30;
const fSunSign=t=>{const y=t.getUTCFullYear()+t.getUTCMonth()/12;return Math.floor((((Astronomy.SunPosition(t).elon-(23.853+(y-2000)*.013969))%360)+360)%360/30)};
const fCache={};
function festAll(r){if(!r||!r.rise)return [];const key=+r.rise;if(key in fCache)return fCache[key];const out=[];
 try{const rise=r.rise,set=r.set,next=r.chog&&r.chog[15]?r.chog[15].b:new Date(+rise+864e5),day=864e5,dl=set-rise;
  const at={noon:new Date(+rise+dl*.5),aft:new Date(+rise+dl*.6),eve:set,mid:new Date((+set+ +next)/2)};
  const a=r.tithi.idx,b=fTithi(next),present=[a];if((b-a+30)%30===2)present.push((a+1)%30);
  const ord=MASA_N.indexOf(r.masa.amanta),mon=t=>(t<a&&a>=24&&t<=5)?MASA_N[(ord+1)%12]:r.masa.amanta;
  for(const F of FEST){let ok=false;
   if(F.at==='rise')ok=present.includes(F.t)&&fTithi(new Date(+rise-day))!==F.t;
   else{const T=at[F.at],c=fTithi(T),p=fTithi(new Date(+T-day));
    // the tithi at the festival's hour today; if the tithi slipped between two such hours, the day it rose on
    ok=(c===F.t&&p!==F.t)||(p===(F.t+29)%30&&c===(F.t+1)%30&&present.includes(F.t))}
   if(ok&&mon(F.t)===F.m&&!(r.masa.adhik&&mon(F.t)===r.masa.amanta))out.push(F)}
  {const s1=fSunSign(set),s0=fSunSign(new Date(+set-day));if(s1!==s0){const S=SANK.find(x=>x.s===s1);if(S)out.push(S)}}
  out.sort((x,y)=>(y.w??1)-(x.w??1));
 }catch(e){console.warn('fest',e)}
 return fCache[key]=out}
function festOf(r){return festAll(r)[0]||null}
const MASA_N=['Chaitra','Vaishakha','Jyeshtha','Ashadha','Shravana','Bhadrapada','Ashwin','Kartik','Margashirsha','Pausha','Magha','Phalguna'];
function festTime(F,r){const [lat,lon]=loc();try{
  if(F.tm==='moon'){const m=Astronomy.SearchRiseSet('Moon',new Astronomy.Observer(lat,lon,0),+1,new Date(+r.set-2*3600e3),1);return m?'Moonrise around '+fmt(m.date):''}
  if(F.tm==='stars')return 'Stars are out from about '+fmt(new Date(+r.set+28*60e3));
  if(F.tm==='pradosh')return 'Pradosh kaal '+fmt(r.set)+' – '+fmt(new Date(+r.set+144*60e3));
  if(F.tm==='sunset')return 'Sunset at '+fmt(r.set);
  if(F.tm==='mid'){const next=r.chog[15].b,m=(+r.set+ +next)/2;return 'Midnight puja around '+fmt(new Date(m-24*60e3))+' – '+fmt(new Date(m+24*60e3))}
  if(F.tm==='noon'){const d=(r.set-r.rise)/5;return 'Midday puja '+fmt(new Date(+r.rise+2*d))+' – '+fmt(new Date(+r.rise+3*d))}
 }catch(e){}return ''}
window.festOf=festOf;
function festNote(F){const o=[];
 if(F.who&&GEN==='m')o.push(`Traditionally kept by ${F.who}. You can join the puja, help with the preparations and share the meal after.`);
 else if(F.who&&GEN==='f'&&MINOR)o.push(`Traditionally kept by ${F.who}. You can join the puja with your family.`);
 if(F.fast){if(CHILD)o.push('Children don’t need to fast. Join the puja and enjoy the prasad.');else if(MINOR)o.push('At your age a light version is enough: fruit and milk rather than a full fast.');
  else if(SENIOR)o.push('Keep it light rather than a strict fast, and check with your doctor if you have a health condition.');
  else if(F.n==='Nirjala Ekadashi')o.push('Skip the waterless fast if you’re pregnant, unwell or on medication; fruit and water are fine.')}
 return o.join(' ')}
const TN=['Pratipada','Dwitiya','Tritiya','Chaturthi','Panchami','Shashthi','Saptami','Ashtami','Navami','Dashami','Ekadashi','Dwadashi','Trayodashi','Chaturdashi'];
function festTithi(F){if(F.t==null)return '';const k=F.t>=15,m=k?MASA_N[(MASA_N.indexOf(F.m)+1)%12]:F.m;return m+' '+(k?'Krishna':'Shukla')+' '+(F.t===14?'Purnima':F.t===29?'Amavasya':TN[F.t%15])}
// observance() (Ekadashi, Pradosh…) is defined by the page; a festival takes its place on the day it falls
if(typeof window.observance==='function'){const O=window.observance;window.observance=function(r){const F=ls.get('special',true)?festOf(r):null;if(!F){const o=O(r);if(o&&o.n==='Ekadashi'&&(MINOR||SENIOR))return Object.assign({},o,{d:CHILD?'A Vishnu day. Children don’t need to fast; a short prayer is enough.':MINOR?'A Vishnu day. A light day of fruit and milk is plenty at your age, or simply skip rice.':'A Vishnu day. Eat light rather than fasting fully: skipping rice and wheat is enough.'});return o}
  const tm=festTime(F,r);return{n:F.sn||F.n,full:F.n,fest:true,d:F.d+' '+F.how+(tm?' '+tm+'.':''),F,tm}}}
function festCard(){let el=$('festBox');if(!el){const al=$('alerts');if(!al)return;el=document.createElement('div');el.id='festBox';al.parentNode.insertBefore(el,al)}el.innerHTML='';const ds=$('date').value,[lat,lon]=loc(),r=calc(ds,lat,lon),ob=observance(r);if(!ob||!ob.fest)return;
 const isT=ds===todayIST();
 el.innerHTML=`<div class="fest-card"><div class="fc-k">${isT?'Today':'This day'} · ${festTithi(ob.F)||(r.masa.purnimanta+' '+r.tithi.paksha+' '+r.tithi.name)}</div><h3>${ob.full}</h3><p>${ob.F.d}</p><p class="fc-how"><b>How to observe.</b> ${ob.F.how}</p>${festNote(ob.F)?`<p class="fc-note">${festNote(ob.F)}</p>`:''}${ob.tm?`<div class="fc-tm">${ob.tm}</div>`:''}${guideBtn(ob.F,ds)}${festAll(r).length>1?`<p class="fc-also">Also ${isT?'today':'this day'}: ${festAll(r).slice(1).map(x=>x.n).join(', ')}</p>`:''}</div>`}
function festAhead(days){const [lat,lon]=loc(),t=todayIST(),L=[];for(let i=0;i<days;i++){const ds=addDays(t,i),r=calc(ds,lat,lon);festAll(r).forEach(F=>{if(!L.some(x=>x.F.n===F.n))L.push({ds,r,F})})}return L}
function festList(){const L=festAhead(60);if(!L.length)return'';
 return `<h2 class="sec-t">Festivals ahead</h2><div class="card fest-list">${L.slice(0,6).map(({ds,r,F})=>{const d=dObj(ds),n=Math.round((d-dObj(todayIST()))/864e5),tm=festTime(F,r);
  return `<details class="fl-row"><summary><div class="d"><small>${WDS[r.wd]}</small><b>${d.getUTCDate()}</b><small>${d.toLocaleDateString('en-IN',{month:'short',timeZone:'UTC'})}</small></div><div class="fl-t"><b>${F.n}</b><small>${n===0?'Today':n===1?'Tomorrow':'In '+n+' days'}</small></div><span class="fl-c" aria-hidden="true">›</span></summary><div class="fl-b"><p>${F.d}</p><p><b>How to observe.</b> ${F.how}</p>${festNote(F)?`<p class="fl-note">${festNote(F)}</p>`:''}${tm?`<p class="fl-tm">${tm}</p>`:''}${guideBtn(F,ds,'fl-guide')}</div></details>`}).join('')}</div>`}
/* ---------- Month calendar (the calendar button): each day's tone, festivals and vrats; tap a day to open it ---------- */
const MC={m:0};
function mcDay(ds){const [lat,lon]=loc(),r=calc(ds,lat,lon),[vc]=verdict(r),fs=festAll(r),ob=fs.length?null:observance(r);return{ds,r,vc,fs,ob}}
function mcDraw(){const o=$('mcOv');if(!o)return;const t=todayIST(),sel=$('date').value,t0=dObj(t),first=new Date(Date.UTC(t0.getUTCFullYear(),t0.getUTCMonth()+MC.m,1)),
  y=first.getUTCFullYear(),mo=first.getUTCMonth(),nd=new Date(Date.UTC(y,mo+1,0)).getUTCDate(),days=[];
 for(let d=1;d<=nd;d++)days.push(mcDay(new Date(Date.UTC(y,mo,d)).toISOString().slice(0,10)));
 let g='';for(let i=0;i<first.getUTCDay();i++)g+='<span></span>';
 days.forEach(x=>{const lab=x.fs.length?(x.fs[0].sn||x.fs[0].n):x.ob?x.ob.n:'';
  g+=`<button type="button" class="mc-d v-${x.vc}${x.ds===t?' tdy':''}${x.ds===sel?' sel':''}${x.fs.length?' has-f':''}" data-d="${x.ds}" aria-label="${dObj(x.ds).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})}${lab?', '+lab:''}"><b>${+x.ds.slice(8)}</b><i class="dot"></i>${lab?`<small>${lab}</small>`:''}</button>`});
 const fl=days.flatMap(x=>x.fs.map(F=>({x,F})));
 o.querySelector('.mc-body').innerHTML=`<div class="mc-h"><button type="button" class="cnav" data-m="-1" aria-label="Previous month">‹</button><b>${first.toLocaleDateString('en-IN',{month:'long',year:'numeric',timeZone:'UTC'})}</b><button type="button" class="cnav" data-m="1" aria-label="Next month">›</button></div>
  <div class="mc-g mc-wk">${['S','M','T','W','T','F','S'].map(x=>`<span>${x}</span>`).join('')}</div><div class="mc-g">${g}</div>
  <div class="mc-key"><span><i style="background:var(--good)"></i>Good</span><span><i style="background:var(--best)"></i>Balanced</span><span><i style="background:var(--avoid)"></i>Take it easy</span><span><i class="fk"></i>Festival</span></div>
  ${fl.length?`<h3 class="mc-st">Festivals this month</h3><div class="mc-fl">${fl.map(({x,F})=>{const d=dObj(x.ds);return`<button type="button" class="mc-f" data-d="${x.ds}"><span class="d"><small>${WDS[x.r.wd]}</small><b>${d.getUTCDate()}</b></span><span class="t"><b>${F.n}</b><small>${F.d}</small></span><span class="go" aria-hidden="true">›</span></button><button type="button" class="mc-gd" data-guide="${esc(F.n)}" data-gd="${x.ds}" aria-label="${esc(F.n)} puja guide">${GD_IC}</button>`}).join('')}</div>`:''}`;
 o.querySelectorAll('.cnav').forEach(b=>b.onclick=()=>{haptic();MC.m=Math.max(-12,Math.min(12,MC.m+ +b.dataset.m));o.querySelector('.mc-body').classList.add('busy');setTimeout(mcDraw,16)});
 o.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{haptic();$('date').value=b.dataset.d;mcClose();go(false);if(typeof setTab==='function')setTab('today');scrollTo(0,0)});
 o.querySelector('.mc-body').classList.remove('busy')}
function mcClose(){const o=$('mcOv');if(!o)return;o.classList.remove('on');document.documentElement.classList.remove('sh-lock');setTimeout(()=>{o.hidden=true},280)}
function mcOpen(){let o=$('mcOv');if(!o){o=document.createElement('div');o.id='mcOv';o.className='mcov';o.hidden=true;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Calendar');
  o.innerHTML='<div class="mc-scrim"></div><div class="mc-sheet"><div class="mc-grab"></div><div class="mc-top"><b>Calendar</b><button type="button" class="mc-today">Today</button><button type="button" class="mc-x" aria-label="Close">✕</button></div><div class="mc-body"></div></div>';
  document.body.appendChild(o);o.querySelector('.mc-scrim').onclick=mcClose;o.querySelector('.mc-x').onclick=()=>{haptic();mcClose()};
  o.querySelector('.mc-today').onclick=()=>{haptic();MC.m=0;$('date').value=todayIST();mcClose();go(false);scrollTo(0,0)}}
 const sel=$('date').value||todayIST(),t0=dObj(todayIST()),s0=dObj(sel);MC.m=(s0.getUTCFullYear()-t0.getUTCFullYear())*12+s0.getUTCMonth()-t0.getUTCMonth();
 o.hidden=false;document.documentElement.classList.add('sh-lock');o.querySelector('.mc-body').innerHTML='<div class="calload">Working out the month…</div>';
 requestAnimationFrame(()=>{o.classList.add('on');setTimeout(mcDraw,30)})}
window.mcOpen=mcOpen;
// the calendar button opens this instead of the phone's plain date picker
{const pill=document.querySelector('label.pill[aria-label="Pick any date"]');if(pill){const inp=pill.querySelector('input');if(inp){inp.tabIndex=-1;inp.style.pointerEvents='none'}
 pill.setAttribute('role','button');pill.tabIndex=0;pill.addEventListener('click',e=>{e.preventDefault();haptic();mcOpen()});pill.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();mcOpen()}})}}
/* ---------- Puja guide sheet: best times for your place, what you need, vidhi, mantra, fast, story ---------- */
function guideTimes(keys,r,F){const out=[],rg=(a,b)=>fmt(a)+' – '+fmt(b),day=r.set-r.rise,dmu=day/15,next=r.chog[15].b,mid=(+r.set+ +next)/2,[lat,lon]=loc();
 const T={evePuja:()=>['Puja time',rg(r.set,new Date(+r.set+78*60e3))],stars:()=>['Stars visible from about',fmt(new Date(+r.set+28*60e3))],
  moon:()=>{try{const m=Astronomy.SearchRiseSet('Moon',new Astronomy.Observer(lat,lon,0),+1,new Date(+r.set-2*3600e3),1);return m?['Moonrise',fmt(m.date)]:null}catch(e){return null}},
  sargi:()=>['Sargi, before sunrise',rg(r.brahma[0],r.rise)],pradosh:()=>['Pradosh kaal',rg(r.set,new Date(+r.set+144*60e3))],
  nishita:()=>['Midnight (Nishita) puja',rg(new Date(mid-24*60e3),new Date(mid+24*60e3))],
  noon:()=>['Midday (Madhyahna) muhurat',rg(new Date(+r.rise+day*.4),new Date(+r.rise+day*.6))],aft:()=>['Afternoon (Aparahna)',rg(new Date(+r.rise+day*.6),new Date(+r.rise+day*.8))],
  morning:()=>['Morning muhurat',rg(r.rise,new Date(+r.rise+day*.2))],morningT:()=>['Ghatasthapana muhurat',rg(r.rise,new Date(+r.rise+day/3))],
  purvahna:()=>['Puja muhurat',rg(r.rise,new Date(+r.rise+day*.5))],abhijit:()=>r.abhijitValid?['Abhijit muhurat',rg(r.abhijit[0],r.abhijit[1])]:null,
  vijay:()=>['Vijay muhurat',rg(new Date(+r.rise+10*dmu),new Date(+r.rise+11*dmu))],kutup:()=>['Kutup and Rohina muhurat',rg(new Date(+r.rise+7*dmu),new Date(+r.rise+9*dmu))],
  sunsetW:()=>['Sunset',fmt(r.set)],nextrise:()=>['Sunrise tomorrow',fmt(next)],brahma:()=>['Before sunrise (Brahma muhurat)',rg(r.brahma[0],r.brahma[1])],
  sandhi:()=>r.tithi.idx===7&&r.tithi.end?['Sandhi puja',rg(new Date(+r.tithi.end-24*60e3),new Date(+r.tithi.end+24*60e3))]:null,
  prahar:()=>{const q=(next-r.set)/4;return['Four prahars of the night',[0,1,2,3].map(i=>rg(new Date(+r.set+i*q),new Date(+r.set+(i+1)*q))).join(' · ')]}};
 keys.forEach(k=>{const v=T[k]&&T[k]();if(v)out.push(v)});
 if(!out.length){const tm=festTime(F,r);if(tm)out.push(['Timing',tm.replace(/^[A-Z][a-z]+ [a-z ]*?(around|at|from about) /,'')])}
 if(!out.length)out.push(['Sunrise',fmt(r.rise)],['Sunset',fmt(r.set)]);return out}
function openGuide(name,ds){const F=FEST.concat(SANK).find(x=>x.n===name);if(!F)return;const [lat,lon]=loc(),r=calc(ds,lat,lon),G=(window.GUIDE||{})[name]||{},T=guideTimes(G.times||[],r,F),note=festNote(F);
 const steps=G.steps||['Bathe and wear clean clothes; light a diya and incense at your puja place.','Offer water, flowers and a little sweet bhog.',F.how,'Do the aarti and share the prasad.'];
 let o=$('gdOv');if(!o){o=document.createElement('div');o.id='gdOv';o.className='mcov gdov';o.hidden=true;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
  o.innerHTML='<div class="mc-scrim"></div><div class="mc-sheet"><div class="mc-grab"></div><div class="mc-top"><b>Puja guide</b><button type="button" class="mc-x" aria-label="Close">✕</button></div><div class="gd-body"></div></div>';document.body.appendChild(o);
  const cl=()=>{o.classList.remove('on');document.documentElement.classList.remove('sh-lock');setTimeout(()=>{o.hidden=true},280)};o.querySelector('.mc-scrim').onclick=cl;o.querySelector('.mc-x').onclick=()=>{haptic();cl()}}
 o.setAttribute('aria-label',name+' puja guide');
 o.querySelector('.gd-body').innerHTML=`<div class="gd-hero"><div class="fc-k">${dObj(ds).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'})}${festTithi(F)?' · '+festTithi(F):''}</div><h2>${F.n}</h2><p>${F.d}</p></div>
  <h3 class="gd-h">Best time <small>for ${esc($('cityName')?$('cityName').textContent.replace(/ · IST$/,''):'your place')}</small></h3><div class="gd-times">${T.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
  ${G.need?`<h3 class="gd-h">What you need</h3><ul class="gd-need">${G.need.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}
  <h3 class="gd-h">Puja vidhi</h3><ol class="gd-steps">${steps.map(x=>`<li>${x}</li>`).join('')}</ol>
  ${G.mantra?`<h3 class="gd-h">Mantra</h3><div class="sh-verse"><div class="dv">${G.mantra.dv}</div><div class="tr">${G.mantra.tr}</div><div class="mn">${G.mantra.mn} Chant 11 or 108 times.</div></div>`:''}
  ${G.fast||F.fast?`<h3 class="gd-h">The fast</h3><p class="gd-p">${G.fast||'Many keep a fast or eat light today, with fruit and milk.'}</p>`:''}
  ${note?`<p class="gd-note">${note}</p>`:''}
  ${G.avoid?`<h3 class="gd-h">Keep in mind</h3><ul class="gd-need">${G.avoid.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}
  ${G.katha?`<h3 class="gd-h">The story</h3><p class="gd-p">${G.katha}</p>`:''}
  <p class="gd-foot">Traditions vary by family and region. Where your elders do it differently, follow their way.</p>`;
 o.hidden=false;document.documentElement.classList.add('sh-lock');o.querySelector('.mc-sheet').scrollTop=0;requestAnimationFrame(()=>o.classList.add('on'))}
window.openGuide=openGuide;
const GD_IC='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3c-1.6 2.2-1.6 3.6 0 5 1.6-1.4 1.6-2.8 0-5zM5 12.5c2.3 0 4.6.9 7 2.6 2.4-1.7 4.7-2.6 7-2.6-.4 4-3.3 7-7 7s-6.6-3-7-7z" fill="currentColor"/></svg>';
function guideBtn(F,ds,cls='fc-guide'){return `<button type="button" class="${cls}" data-guide="${esc(F.n)}" data-gd="${ds}">${GD_IC}<span>Puja guide &amp; best time</span><i aria-hidden="true">›</i></button>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-guide]');if(!b)return;e.preventDefault();e.stopPropagation();haptic();openGuide(b.dataset.guide,b.dataset.gd)},true);
/* ---------- Make it shubh: when the time isn't right but the work can't wait ----------
   Tradition: remember Ganesha before any beginning, recite "Tadeva lagnam" (said before ceremonies so that whatever the hour,
   it becomes auspicious), begin with something sweet and step out right foot first. A calm 2-minute guided flow. */
const SHUBH_SUN='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="14" r="5.2" fill="#F09A3E"/><path d="M8.6 14.6q3.4 2.6 6.8 0" stroke="#FFF4DD" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M12 4.6v2.2M5.6 7.6l1.5 1.5M18.4 7.6l-1.5 1.5M3.6 13.2h2M18.4 13.2h2" stroke="#F09A3E" stroke-width="1.7" stroke-linecap="round"/><path d="M15.8 3.6l-1.3 3.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>';
function shubhCTA(q){return `<button type="button" class="shubh-cta" data-shubh><span class="sc-ic">${SHUBH_SUN}</span><span class="sc-t"><small>${q}</small><b>Make it shubh</b></span><span class="sc-go" aria-hidden="true">›</span></button>`}
window.shubhCTA=shubhCTA;
const SHUBH_STEPS=[
 {k:'Before you begin',t:'Make this moment shubh',b:`<p>When the clock isn’t ideal but the work can’t wait, tradition offers a simple way through: remember the divine, set your intention, and begin with a calm mind.</p><p class="sh-soft">It takes about two minutes. Intention matters more than the hour.</p>`,btn:'Begin'},
 {k:'Step 1 of 4',t:'Breathe and set your intention',b:`<div class="sh-breath" aria-hidden="true"><i></i></div><p>Three slow breaths. With each one, say to yourself what you are about to do, and why it matters.</p>`,btn:'Next'},
 {k:'Step 2 of 4',t:'Ask Ganesha to clear the way',b:`<div class="sh-verse"><div class="dv">वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ&nbsp;।<br>निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा&nbsp;॥</div><div class="tr">Vakratuṇḍa mahākāya sūryakoṭi samaprabha,<br>nirvighnaṃ kuru me deva sarva-kāryeṣu sarvadā.</div><div class="mn">O Ganesha, of the curved trunk and mighty form, bright as a million suns: remove the obstacles from all my work, always.</div></div><div class="sh-count" data-n="3"><span>Say it once or three times</span><span class="dots"><button type="button" aria-label="Once"></button><button type="button" aria-label="Twice"></button><button type="button" aria-label="Three times"></button></span></div>`,btn:'Next'},
 {k:'Step 3 of 4',t:'Make the hour shubh',b:`<div class="sh-verse"><div class="dv">तदेव लग्नं सुदिनं तदेव<br>ताराबलं चन्द्रबलं तदेव&nbsp;।<br>विद्याबलं दैवबलं तदेव<br>लक्ष्मीपते तेऽङ्घ्रियुगं स्मरामि&nbsp;॥</div><div class="tr">Tadeva lagnaṃ sudinaṃ tadeva,<br>tārābalaṃ candrabalaṃ tadeva,<br>vidyābalaṃ daivabalaṃ tadeva,<br>lakṣmīpate te’ṅghriyugaṃ smarāmi.</div><div class="mn">That very hour is the right hour and that very day a good day; the strength of the stars and the Moon, of learning and of grace, are all with me, O Vishnu, when I remember your feet.</div></div><p class="sh-soft">Traditionally said before ceremonies so that whatever the hour, it becomes auspicious.</p>`,btn:'Next'},
 {k:'Step 4 of 4',t:'A sweet first step',b:`<ul class="sh-acts"><li><b>Something sweet.</b> A spoon of curd with a little sugar, a piece of jaggery, or any sweet, with a sip of water.</li><li><b>Right foot first.</b> As you leave or begin, take the first step with your right foot.</li><li><b>Go with a light heart.</b> Do your best and leave the rest.</li></ul>`,btn:'I’m ready'},
 {k:'',t:'Your moment is shubh',b:`<div class="sh-scene"><svg></svg></div><p>Go ahead with a calm, clear mind.</p>`,btn:'Done'}];
function openShubh(){let o=$('shOv');if(!o){o=document.createElement('div');o.id='shOv';o.className='shov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Make it shubh');document.body.appendChild(o)}
 let i=0;const close=()=>{o.classList.remove('on');setTimeout(()=>{o.hidden=true;o.innerHTML=''},300);document.documentElement.classList.remove('sh-lock')};
 const show=()=>{const s=SHUBH_STEPS[i],last=i===SHUBH_STEPS.length-1;
  o.innerHTML=`<div class="sh-top"><button type="button" class="sh-x" aria-label="Close">✕</button><div class="sh-prog">${[1,2,3,4].map(n=>`<i class="${n<=i?'on':''}"></i>`).join('')}</div><span></span></div>
   <div class="sh-body" key="${i}">${s.k?`<div class="sh-k">${s.k}</div>`:''}<h2>${s.t}</h2>${s.b}</div>
   <div class="sh-foot">${i>0&&!last?'<button type="button" class="sh-back">Back</button>':'<span></span>'}<button type="button" class="btnp sh-next">${s.btn}</button></div>`;
  o.querySelector('.sh-x').onclick=()=>{haptic();close()};
  const bk=o.querySelector('.sh-back');if(bk)bk.onclick=()=>{haptic();i--;show()};
  o.querySelector('.sh-next').onclick=()=>{if(last){haptic();close();return}i++;haptic(i===SHUBH_STEPS.length-1?2:1);show()};
  o.querySelectorAll('.sh-count .dots button').forEach((b,j,all)=>b.onclick=()=>{haptic();all.forEach((x,k)=>x.classList.toggle('on',k<=j))});
  if(last){try{const sv=o.querySelector('.sh-scene svg'),sc=ShubhlyScene(sv,{W:640,H:330,cx:320,hz:236,R:74,mode:'quick'});matchMedia('(prefers-reduced-motion: reduce)').matches?sc.frame(9):sc.play(false)}catch(e){o.querySelector('.sh-scene').remove()}}};
 o.hidden=false;document.documentElement.classList.add('sh-lock');show();requestAnimationFrame(()=>o.classList.add('on'))}
window.openShubh=openShubh;
document.addEventListener('click',e=>{const b=e.target.closest('[data-shubh]');if(b){e.preventDefault();haptic();openShubh()}});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
