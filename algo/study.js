/* RE:STRAW full study — every iteration, rule and generation, live in 3D + 2D */
const V03=["axiom: c(0) Y(7) f(2) Y(6) f(2) Y(5) - f(3) + F(4) P","P -> c(0) D(3) F(3) c(0) B(4,1)","B(n,s) : n > 0 -> D(n+1) [ + t(4) c(1+(s-1)%4) S(3,0) ] [ - t(4) c(1+s%4) S(3,0) ] ^ + B(n-1, s+2)","B(n,s) : n <= 0 -> c(5) D(2) ^ D(2) ^ D(1)","S(m,d) : d < 4 {0.55} -> D(m) F(2) [ ^ c(5) D(m-1) ^ D(max(1,m-2)) ] S(m, d+1)","S(m,d) : d < 4 {0.25} -> D(m) F(2) + F(m) - S(max(2,m-1), d+1)","S(m,d) : d < 4 {0.20} -> D(m) F(2) [ - F(2) S(max(2,m-1), d+2) ] S(m, d+1)","S(m,d) : d >= 4 -> c(6) D(m+1) ^ D(m) ^ c(7) D(max(1,m-1))","D(n) -> F(n) + F(n) + F(n) + F(n) +"];
const ITEMS=[
 {id:'v03',grp:'A',eng:'v03',name:'v03, the base',rules:V03,gen:9,exp:727,change:[],
  story:'The base model. A turtle that only turns 90°, three silos at the start (Y), a hub tower B that releases two streams S on truss bridges, streams that pick a step by dice (55 / 25 / 20 %). Seed 7, 9 generations: 727 cells. At G9 a few D and S symbols are still not rewritten, so some rings are missing.',
  ar:'ده الملف بتاعك زي ما هو: لفّة 90° بس، 3 silos، برج B بيطلّع جناحين S بالنرد. عند G9 فيه شوية D و S لسه متتحولوش فبعض الحلقات ناقصة.'},
 {id:'v03g11',grp:'A',eng:'v03',name:'v03, run to completion (G11)',rules:V03,gen:11,exp:833,change:['Generations 9 → 11'],
  story:'Same rules and seed, two more generations. The last D rings and S stream ends get rewritten, so nothing is left unbuilt: 833 cells. It shows what the Generations slider really does: it decides how many rewriting rounds happen before the turtle reads the string.',
  ar:'نفس الرولز، جيلين زيادة. الحلقات الناقصة بتتبني. السلايدر بتاع Generations بيحدد كام مرة نكرر الاستبدال قبل ما التيرتل يقرا.'},
 {id:'c1',grp:'B',eng:'v08',name:'Control (no dice)',rules:ORIG,opt:{},exp:419,img:'c1_axo',change:[],
  story:'The reference run of the study. Same grammar idea but the dice are removed: each stream step is chosen by its depth d (0 or 3 → A, 1 → B, 2 → C), so every run is identical. Courts are on (w = 1): rings with a hole. 419 cells.',
  ar:'ده الـ control اللي بنقارن بيه كل حاجة: من غير نرد، كل خطوة بتتحدد بالعمق d، فكل مرة بتطلع نفس الفورم. 419 خلية.'},
 {id:'c0',grp:'B',eng:'v08',name:'Courts off',rules:rep(ORIG,'P(2,1)','P(2,0)'),opt:{},exp:270,img:'c0_axo',change:['P(2,1) → P(2,0)'],
  story:'One number in the start string: w = 0. Every ring becomes a straight bar (2n cells instead of 4n, no loop). The form gets 149 cells smaller and loses all its courtyards.',
  ar:'رقم واحد بس في الـ axiom: w=0. كل حلقة بقت بار مستقيم، الفورم قلّ 149 خلية وراحت كل الكورتس.'},
 {id:'a75',grp:'B',eng:'v08',name:'Turn angle 75°',rules:rep(ORIG,'a(90)','a(75)'),opt:{},exp:407,img:'a75_axo',change:['a(90) → a(75)'],
  story:'The turn angle a in the start string. Every + and − now turns 75°, so wings leave the grid and fan out. Cells are rasterised along the new heading. 407 cells.',
  ar:'زاوية اللفّة a من 90 لـ 75. الأجنحة بتفتح بدل ما تفضل على الجريد.'},
 {id:'a60',grp:'B',eng:'v08',name:'Turn angle 60°',rules:rep(ORIG,'a(90)','a(60)'),opt:{},exp:389,img:'a60_axo',change:['a(90) → a(60)'],
  story:'a = 60°. The wings splay further and the form becomes less rectangular. 389 cells.',
  ar:'زاوية 60: الأجنحة بتتفرد أكتر والفورم بيبقى أقل مستطيل.'},
 {id:'e2',grp:'B',eng:'v08',name:'Flat-ring ending (e = 2)',rules:E2,opt:{},exp:385,img:'e2_axo',change:['S(3,0,w,1) → S(3,0,w,2) on the "−" wing'],
  story:'The wing ending parameter e. e = 1 finishes a wing with three stacked rings; e = 2 finishes it with one flat ring. Only the "−" wing of the tower is changed, so the two wings end differently. 385 cells.',
  ar:'نهاية الجناح: e=1 يعني 3 حلقات فوق بعض، e=2 حلقة واحدة مسطحة. غيّرنا جناح "−" بس.'},
 {id:'A',grp:'C',eng:'v08',name:'Open courts A · small',rules:noD(ORIG),opt:{keep:1,keepmin:3},exp:328,img:'rh_A',change:['KeepMin = 3 (engine switch, not a rule)'],
  story:'KeepCourts: the inside of a ring is kept empty on every floor and the terrace fill skips it. Only rings with n ≥ 3 stay open. This is an engine switch, not a rule, so the rule list is the same (without the D rewrite lines). 328 cells.',
  ar:'الكورت المفتوح: جوه الحلقة فاضي على كل الأدوار. ده سويتش في المحرك مش rule. الحلقات من 3 فوق بس بتفضل مفتوحة.'},
 {id:'B',grp:'C',eng:'v08',name:'Open courts B · larger',rules:noD(grow(ORIG,1)),opt:{keep:1,keepmin:3},exp:373,img:'rh_B',change:['every D(x,w) → D(x+1,w)'],
  story:'Every ring is one cell bigger, so more rings pass the n ≥ 3 test and more courts stay open. 373 cells.',
  ar:'كل حلقة أكبر بخلية، فكورتس أكتر بتعدّي شرط n≥3. 373 خلية.'},
 {id:'C',grp:'C',eng:'v08',name:'Open courts C · stacked big',rules:noD(grow(stack(ORIG),2)),opt:{keep:1,keepmin:2},exp:659,img:'rh_C',change:['stacked rings keep the same size','all rings +2','KeepMin = 2'],
  story:'Stacked rings keep the same size (not shrinking) and all rings grow by 2, so the courtyards run through several floors. The clearest courts, and the biggest form: 659 cells.',
  ar:'الحلقات فوق بعض بنفس الحجم وكلها +2، فالكورتس بتعدّي أدوار كتير. أوضح كورتس وأكبر فورم: 659.'},
 {id:'D',grp:'C',eng:'v08',name:'Open courts D · big courts',rules:noD(big(ORIG,5,8)),opt:{keep:1,keepmin:3},exp:358,img:'rh_D',change:['B rule: D(n+1) → D(n+5)','t(4) → t(8)'],
  story:'The tower ring is 4 cells bigger and the bridge is 8 long, so the central court is large and the streams start farther away. 358 cells.',
  ar:'حلقة البرج أكبر بـ4 والكوبري 8، فالكورت الكبير واضح والأجنحة بعيدة. 358.'},
 {id:'E',grp:'C',eng:'v08',name:'Open courts E · big + wing courts',rules:noD(big(wings1(ORIG),5,8)),opt:{keep:1,keepmin:3},exp:394,img:'rh_E',change:['B rule: D(n+5), t(8)','wing rings D(x+1)'],
  story:'D plus every wing ring one cell bigger, so the wings carry courts too. 394 cells.',
  ar:'زي D بس كل حلقات الأجنحة +1 فالأجنحة كمان فيها كورتس. 394.'},
 {id:'dice',grp:'D',eng:'v08',name:'With dice (seeds)',rules:DICE,opt:{},exp:445,img:'g09',change:['depth-chosen steps → dice 55 / 25 / 20 %'],dice:true,
  story:'The original stochastic version: each stream step is rolled A 55 %, B 25 %, C 20 %. The seed fixes the sequence of rolls. Real runs (Python): seed 3 → 450, 7 → 445, 11 → 416, 26 → 391 cells. The browser has its own random numbers, so the live seeds look similar but do not match cell for cell.',
  ar:'النسخة الأصلية بالنرد 55/25/20. السيد بيثبّت النتايج. الأرقام الحقيقية: 450 / 445 / 416 / 391. في المتصفح الأرقام بتبقى شبهها مش نفسها.'}];
const GROUPS={A:'v03 engine',B:'Study · parameter changes',C:'Study · open courtyards',D:'Dice and seeds'};
const CACHE2={};
function B(it,gen,seed,terr){const k=[it.id,gen,seed,terr,it.rules.join('\n')].join('|');if(CACHE2[k])return CACHE2[k];
 const t=it.eng==='v03'?E03.build(it.rules,{gen,seed,terr,maxc:2500}):RS.build(it.rules,Object.assign({seed},it.opt,{gen,terr}));return CACHE2[k]=t;}
const S={it:ITEMS[0],gen:9,seed:7,yaw:0,style:'program',terr:true,full:true,upto:null,floor:0,tour:-1};
const el=id=>document.getElementById(id);
/* ---------- 2D drawers ---------- */
function planLevel(cv,t,k,holes){const dpr=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 const all=t.full;if(!all.length)return;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const c of all){x0=Math.min(x0,c[0]);x1=Math.max(x1,c[0]);y0=Math.min(y0,c[1]);y1=Math.max(y1,c[1]);}
 const s=Math.min((W-16)/(x1-x0+1),(H-16)/(y1-y0+1),30),ox=(W-(x1-x0+1)*s)/2,oy=(H-(y1-y0+1)*s)/2;const dark=document.body.classList.contains('dark');
 const R=(c,col,a)=>{g.fillStyle=col;g.globalAlpha=a;g.fillRect(ox+(c[0]-x0)*s,oy+(y1-c[1])*s,s,s);g.globalAlpha=1;};
 const hs=new Set((t.holes||[]).map(h=>h[0]+','+h[1]));
 for(const c of all){if(c[2]<k)R(c,dark?'#234640':'#c7cdcb',1);}
 for(const c of all){if(c[2]===k){const p=PROG[((c[3]%8)+8)%8];R(c,`rgb(${p})`,1);}}
 g.strokeStyle=dark?'#071412':'#fff';g.lineWidth=.6;for(const c of all){if(c[2]===k){g.strokeRect(ox+(c[0]-x0)*s,oy+(y1-c[1])*s,s,s);}}
 if(holes)for(const [i,j] of t.holes){if(i<x0||i>x1||j<y0||j>y1)continue;g.fillStyle='rgba(255,215,94,.55)';g.fillRect(ox+(i-x0)*s+s*.2,oy+(y1-j)*s+s*.2,s*.6,s*.6);}
}
function elev(cv,t,axis){const dpr=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 const m=new Map();for(const c of t.full){const u=axis?c[1]:c[0],kk=u+','+c[2],d=axis?c[0]:c[1];if(!m.has(kk)||m.get(kk)[1]>d)m.set(kk,[c,d]);}
 const cs=[...m.values()].map(v=>v[0]);if(!cs.length)return;let u0=1e9,u1=-1e9,k1=0;for(const c of cs){const u=axis?c[1]:c[0];u0=Math.min(u0,u);u1=Math.max(u1,u);k1=Math.max(k1,c[2]);}
 const hz=.75,s=Math.min((W-16)/(u1-u0+1),(H-16)/((k1+1)*hz),22),ox=(W-(u1-u0+1)*s)/2,base=H-(H-(k1+1)*hz*s)/2;const dark=document.body.classList.contains('dark');
 for(const c of cs){const u=axis?c[1]:c[0];const p=PROG[((c[3]%8)+8)%8];g.fillStyle=`rgb(${p})`;g.fillRect(ox+(u-u0)*s,base-(c[2]+1)*hz*s,s,hz*s);g.fillStyle=dark?'#1b3b35':'#fff';g.fillRect(ox+(u-u0)*s,base-(c[2]+1)*hz*s,s,hz*s*.12);}
 g.strokeStyle=dark?'#8F9492':'#3E4A4B';g.beginPath();g.moveTo(ox-4,base);g.lineTo(ox+(u1-u0+1)*s+4,base);g.stroke();}
function view3(cv,t,o){if(S.style==='program')iso03(cv,t,{yaw:S.yaw,terr:S.full&&o.n,upto:o.upto,pipes:o.pipes,trusses:o.trusses,silos:o.silos,mark:o.upto!=null,maxS:o.maxS||40});
 else iso(cv,t,{yaw:S.yaw,full:S.full&&o.n,upto:o.upto,holes:t.holes&&t.holes.length>0,mark:o.upto!=null,maxS:o.maxS||40});}
/* ---------- stage ---------- */
function stage(){const it=S.it,t=B(it,S.gen,S.seed,true);const n=t.order.length;const up=S.upto==null?n:Math.min(S.upto,n);S.floor=Math.min(S.floor,t.kmax!=null?t.kmax:Math.max(...t.full.map(c=>c[2])));
 const kmax=t.full.reduce((m,c)=>Math.max(m,c[2]),0);el('floor').max=kmax;S.floor=Math.min(S.floor,kmax);el('floor').value=S.floor;el('floorv').textContent='level '+S.floor+' of '+kmax;
 el('build').max=n;el('build').value=up;el('buildv').textContent=up+' / '+n+' cells';
 view3(el('cv3'),t,{n:true,upto:up<n?up:null,pipes:el('pipes').checked,trusses:el('trus').checked,silos:el('silo').checked&&up>=n});
 planLevel(el('cvp'),t,S.floor,true);elev(el('cve1'),t,0);elev(el('cve2'),t,1);
 el('title').textContent=it.name;el('story').textContent=it.story;el('ar').textContent=it.ar;
 const ctl=B(ITEMS.find(x=>x.id==='c1'),11,7,true);
 el('facts').innerHTML=`<div><b>${t.cells.length}</b><span>cells built${it.exp&&!it.dice&&S.gen===(it.gen||11)&&S.seed===7?'':''}</span></div><div><b>${t.full.length}</b><span>with terrace fill</span></div><div><b>${kmax+1}</b><span>levels · ${((kmax+1)*4.5).toFixed(1)} m</span></div><div><b>${t.word.length}</b><span>symbols in the word</span></div>`+(t.holes&&t.holes.length?`<div><b>${t.holes.length}</b><span>open court columns</span></div>`:'')+(t.rings?`<div><b>${t.rings}</b><span>rings</span></div>`:'');
 el('chg').innerHTML=it.change.length?it.change.map(x=>`<code class=chg>${x}</code>`).join(''):'<span class=dim>baseline: nothing changed</span>';
 const rh=it.img;el('rh').style.display=rh?'':'none';if(rh)el('rhimg').src='img/'+rh+'.png';el('rhcap').textContent=it.dice?'Rhino render, seed 7 (445 cells), generation 9':'Rhino render';
 el('simpler').textContent=it.eng==='v03'?'Engine: v03 (90° turtle)':'Engine: study (any angle, courtyard switch)';
 genpanel(t);rulesTable(t);}
function genpanel(t){const it=S.it,box=el('gstrip');box.innerHTML='';t.gens.forEach((g,i)=>{const b=document.createElement('button');b.textContent='G'+i;b.className=i===S.gen?'hi':'';b.title=g.word?g.word.length+' symbols':'stopped';b.onclick=()=>{S.gen=i;S.upto=null;el('gen').value=i;stage();};box.appendChild(b);});
 const g=t.gens[Math.min(S.gen,t.gens.length-1)];const wb=el('wordbox');wb.innerHTML='';if(!g||!g.word)return;
 const lim=Math.min(g.word.length,700);for(let i=0;i<lim;i++){const x=g.word[i];const s=document.createElement('span');s.className='tk t-'+(/[A-Z]/.test(x[0])?x[0]:(x[0]==='['||x[0]===']'?'br':'cmd'));s.textContent=x[0]+(x[1]&&x[1].length?'('+x[1].map(v=>Math.round(v*100)/100).join(',')+')':'');s.onclick=()=>{[...wb.children].forEach(q=>q.classList.remove('hi'));s.classList.add('hi');lineage(t,S.gen,i);};wb.appendChild(s);}
 if(g.word.length>lim){const s=document.createElement('span');s.className='tk more';s.textContent='… +'+(g.word.length-lim)+' more';wb.appendChild(s);}
 el('lin').innerHTML='<span class=dim>Click any symbol: which rule made it and where it came from.</span>';
 const cnt={};for(const [c] of g.word)if(/[A-Z]/.test(c))cnt[c]=(cnt[c]||0)+1;el('wmods').innerHTML=`<b>G${S.gen}</b> · ${g.word.length} symbols · `+Object.entries(cnt).map(([k,v])=>`<span class="tk t-${k}">${k}×${v}</span>`).join(' ');
 const lens=t.gens.map(q=>q.word?q.word.length:0),m=Math.max(...lens,1);el('grow').innerHTML=lens.map((l,i)=>`<div class="bar ${i===S.gen?'cur':''}"><i style="height:${l/m*100}%"></i><b>${l}</b><u>G${i}</u></div>`).join('');}
function lineage(t,g,i){let idx=i;const ch=[];for(let k=g;k>=0;k--){const G=t.gens[k];ch.push({k,tok:G.word[idx],rule:k>0?G.rl[idx]:null});if(k>0)idx=G.par[idx];}
 el('lin').innerHTML=ch.map(c=>`<div class=lrow><b>G${c.k}</b><span class="tk t-${/[A-Z]/.test(c.tok[0])?c.tok[0]:'cmd'}">${c.tok[0]+(c.tok[1]&&c.tok[1].length?'('+c.tok[1].map(v=>Math.round(v*100)/100).join(',')+')':'')}</span><code>${c.rule?'made by  '+c.rule:'axiom'}</code></div>`).join('');}
function rulesTable(t){const P=(S.it.eng==='v03'?E03:RS).parse(S.it.rules).rules;const rules=Object.values(P).flat().map(r=>r.text);const gs=t.gens.slice(1).filter(g=>g.word);let mx=1;gs.forEach(g=>rules.forEach(r=>mx=Math.max(mx,g.fired[r]||0)));
 let h='<table><tr><th>rule</th>'+gs.map((_,i)=>`<th>G${i+1}</th>`).join('')+'<th>total</th></tr>';for(const r of rules){let tot=0;const cs=gs.map(g=>{const v=g.fired[r]||0;tot+=v;return `<td style="background:rgba(63,178,146,${v?.15+.85*v/mx:0})">${v||''}</td>`;}).join('');h+=`<tr><td class=rt>${r.replace(/->/,'→')}</td>${cs}<td><b>${tot}</b></td></tr>`;}
 el('heat').innerHTML=h+'</table>';}
/* ---------- item list ---------- */
function list(){const box=el('items');box.innerHTML='';for(const g of Object.keys(GROUPS)){const h=document.createElement('div');h.className='gh';h.textContent=GROUPS[g];box.appendChild(h);for(const it of ITEMS.filter(x=>x.grp===g)){const b=document.createElement('button');b.className='item'+(it===S.it?' hi':'');b.innerHTML=`<b>${it.name}</b><span>${it.exp} cells</span>`;b.onclick=()=>pick(it);box.appendChild(b);}}}
function pick(it){S.it=it;S.gen=it.gen||11;S.seed=7;S.upto=null;el('gen').value=S.gen;el('seed').value=7;el('seedv').textContent=7;el('genv').textContent=S.gen;
 const v3=it.eng==='v03';el('pipesrow').style.display=v3?'':'none';el('styleBoard').disabled=false;if(v3&&S.style==='board')S.style='program';
 list();stage();ruleTabs();startRun();}
/* ---------- rules inspector ---------- */
const EXPL03=[['axiom','Where it starts','Tag c(0), three silos Y(7) Y(6) Y(5) with jumps f(2) between them, turn right, jump 3, turn left, build 4 cells F(4), then P.'],['P','Start module','First ring D(3), walk 3, then the hub B(4,1): 4 tower levels.'],['B','Hub floor (n > 0)','A ring D(n+1), two streams (left [+…] and right [−…]) each on a 4-cell truss t(4) starting S(3,0), then up one floor, turn, B(n−1).'],['B','Hub top (n ≤ 0)','Three stacked rings 2 · 2 · 1, tag 5 (X).'],['S','Stream step · 55 %','Ring D(m), walk 2, a side tower of two smaller rings, stream continues one step deeper.'],['S','Stream step · 25 %','Ring D(m), walk 2, shift sideways m cells, continue with a smaller ring.'],['S','Stream step · 20 %','Ring D(m), walk 2, a side branch that skips one depth, stream continues.'],['S','Stream end (d ≥ 4)','Small tower: ring (tag 6 M), up, ring, up, ring (tag 7 K).'],['D','Ring','F(n) + F(n) + F(n) + F(n) +: a square loop of 4n cells with a hole (n−1)².']];
const EXPL08=[['axiom','Where it starts','[ @(44,88) z(2) a(90) c(0) − f(3) + F(4) P(2,1) ]: reset the turtle, zone 2, turn angle a = 90°, jump 3, build 4, start module with k = 2 floors and courts w = 1.'],['P','Start module','First ring D(3,w), walk 3, then the hub B(k,1,w).'],['B','Hub floor (n > 0)','Ring D(n+1,w), two wings on t(4) bridges, up one floor, turn, B(n−1).'],['B','Hub top (n ≤ 0)','Three stacked rings (2 · 2 · 1).'],['S','Wing step A (d = 0 or 3)','Ring, walk 2, side tower of two rings, continue the wing.'],['S','Wing step B (d = 1)','Ring, walk 2, shift sideways m cells, continue smaller.'],['S','Wing step C (d = 2)','Ring, walk 2, side branch, skip a depth.'],['S','Wing ending e = 1','Three stacked rings: the wing ends as a small tower.'],['S','Wing ending e = 2','One flat ring.'],['D','Ring (w > 0)','F(n) r F(n) r F(n) r F(n) r: loop of 4n cells with a hole (n−1)²; the turn r is a fixed 90°.'],['D','Bar (w ≤ 0)','Two parallel bars, 2n cells, no loop.']];
let RI={cur:1};
function ruleTabs(){const v3=S.it.eng==='v03',ex=v3?EXPL03:EXPL08,rl=v3?V03:ORIG;const box=el('rsel');box.innerHTML='';RI.cur=Math.min(RI.cur,ex.length-1);
 ex.forEach((e,i)=>{const b=document.createElement('button');b.innerHTML=`<code>${e[0]}</code> ${e[1]}`;b.className=i===RI.cur?'hi':'';b.onclick=()=>{RI.cur=i;ruleTabs();};box.appendChild(b);});
 const par=el('rpar');par.innerHTML='';const forms=[[],[],['n','s'],['n','s'],['m','d'],['m','d'],['m','d'],['m','d'],['n']];
 const f08=[[],[],['n','s','w'],['n','s','w'],['m','d','w','e'],['m','d','w','e'],['m','d','w','e'],['m','d','w','e'],['m','d','w','e'],['n','w'],['n','w']];
 const names=(v3?forms:f08)[RI.cur]||[];const DEF={n:3,s:1,m:3,d:0,w:1,e:1};RI.val=RI.val||{};names.forEach(k=>{if(RI.val[k]==null)RI.val[k]=DEF[k];const lab=document.createElement('label');lab.dataset.k=k;lab.style.display='block';lab.innerHTML=`${k} = <b>${RI.val[k]}</b> <input type=range min=${k==='d'||k==='w'?0:1} max=${k==='d'?5:k==='w'||k==='e'?(k==='e'?2:1):8} value=${RI.val[k]}>`;lab.querySelector('input').oninput=e=>{RI.val[k]=+e.target.value;lab.querySelector('b').textContent=RI.val[k];ruleShow();};par.appendChild(lab);});
 ruleShow();}
function evalRule(val){const v3=S.it.eng==='v03',ex=v3?EXPL03:EXPL08,rl=v3?V03:ORIG;val=Object.assign({},val);if(!v3&&RI.cur===10)val.w=0;if(!v3&&RI.cur===9)val.w=1;
 const srcLine=v3?rl[RI.cur===0?0:RI.cur]:rl[RI.cur===0?1:RI.cur+1];let word;
 if(RI.cur===0){word=(srcLine.split(':').slice(1).join(':').trim()).replace(/\bP(\(.*?\))?(?=\s*\])?/,'');}
 else{const rhs=srcLine.split('->')[1],head=(v3?E03:RS).tokenize(srcLine.split('->')[0].split(':')[0].trim())[0],f=head[1];
  word=(v3?E03:RS).tokenize(rhs).map(([c,args])=>{if(!args.length)return c;const vv=args.map(x=>{try{return Math.round(new Function(...f,'min','max','return ('+x+')')(...f.map(k=>val[k]==null?3:val[k]),Math.min,Math.max)*100)/100;}catch(er){return 0;}});return c+'('+vv.join(',')+')';}).join(' ');}
 const keep=word.replace(/\b[PBS]\([^()]*\)|\bP\b/g,'');let t;try{t=v3?E03.build(['axiom: '+keep,V03[8]],{gen:1,terr:true}):RS.build(['axiom: '+keep],{gen:0,terr:true});}catch(er){return {err:String(er),word,srcLine};}
 return {t,word,srcLine};}
const sig=t=>t.cells.map(c=>c.join(',')).join(';');
function ruleShow(){const v3=S.it.eng==='v03',ex=v3?EXPL03:EXPL08,e=ex[RI.cur];const r=evalRule(RI.val||{});el('rtitle').textContent=e[1];el('rtext').textContent=e[2];
 el('rrhs').textContent=(RI.cur===0?'':r.srcLine.split('->')[0].trim()+' → ')+r.word;if(r.err){el('rcount').textContent=r.err;return;}const t=r.t;
 el('rcount').textContent=t.cells.length+' cells · '+(t.full.reduce((m,c)=>Math.max(m,c[2]),0)+1)+' level(s)'+(/[BS]\(/.test(r.word)?'  (B / S are the next modules, not drawn here)':'');
 // which sliders really change THIS picture?
 const base=sig(t),vals=RI.val||{};[...el('rpar').children].forEach(lab=>{const k=lab.dataset.k;if(!k)return;const alt=Object.assign({},vals,{[k]:(vals[k]>=(k==='e'?2:k==='w'?1:k==='d'?5:8))?vals[k]-1:vals[k]+1});const q=evalRule(alt);const eff=q.t&&sig(q.t)!==base;let h=lab.querySelector('.eff');if(!h){h=document.createElement('em');h.className='eff';lab.appendChild(h);}h.textContent=eff?'  ✓ changes this picture':'  – no change here (only passed on / colour)';h.style.color=eff?'var(--te)':'var(--gr)';});
 iso03(el('ri3'),t,{yaw:S.yaw,terr:true,pipes:v3,trusses:true,silos:v3,maxS:46});planLevel(el('rp2'),t,0,false);elev(el('re2'),t,0);window.ruleExtra&&ruleExtra(r);}
/* ---------- compare ---------- */
function cmpInit(){const a=el('cmpA'),b=el('cmpB');ITEMS.forEach(it=>{a.add(new Option(it.name,it.id));b.add(new Option(it.name,it.id));});a.value='c1';b.value='C';
 function upd(){const A=ITEMS.find(x=>x.id===a.value),Bb=ITEMS.find(x=>x.id===b.value);const ta=B(A,A.gen||11,7,true),tb=B(Bb,Bb.gen||11,7,true);const o=S.style==='program'?iso03:iso;
  const draw=(cv,t)=>S.style==='program'?iso03(cv,t,{yaw:S.yaw,terr:true,maxS:40}):iso(cv,t,{yaw:S.yaw,full:true,holes:true,maxS:40});draw(el('cA'),ta);draw(el('cB'),tb);
  el('lA').textContent=A.name+' · '+ta.cells.length;el('lB').textContent=Bb.name+' · '+tb.cells.length;
  const d=tb.cells.length-ta.cells.length;el('cdiff').innerHTML=`<b>${d>0?'+':''}${d}</b> cells · rule changes in B: `+(Bb.change.length?Bb.change.map(x=>`<code class=chg>${x}</code>`).join(''):'none');}
 a.onchange=b.onchange=upd;el('cclip').oninput=()=>el('cmp').style.setProperty('--p',el('cclip').value+'%');window._cmp=upd;upd();}
/* ---------- start-string runner ---------- */
const TOKX={'[':'Open a branch: remember this position.',']':'Close the branch: return to the remembered position.','@':'Reset the turtle to the origin.','z':'Select zone.','a':'Set the turn angle.','c':'Set colour / program tag.','-':'Turn right.','+':'Turn left.','f':'Jump forward, build nothing.','F':'Walk forward and build a cell on each step.','P':'Start module (rewritten by its rule).','Y':'Silo of h levels at this position.'};
function startRun(){const v3=S.it.eng==='v03';const ax=S.it.rules.find(r=>/^axiom/i.test(r)).split(':').slice(1).join(':').trim();const tok=(v3?E03:RS).tokenize(ax);const box=el('stok');box.innerHTML='';tok.forEach(([c,a],i)=>{const b=document.createElement('button');b.className='tk t-'+(/[A-Z]/.test(c)?c:'cmd');b.textContent=c+(a.length?'('+a.join(',')+')':'');b.onclick=()=>draw(i+1);box.appendChild(b);});
 const sl=el('sslide');sl.max=tok.length;sl.value=0;function draw(n){sl.value=n;[...box.children].forEach((b,i)=>b.classList.toggle('hi',i===n-1));const pre='axiom: '+tok.slice(0,n).map(([c,a])=>c+(a.length?'('+a.join(',')+')':'')).join(' ');let t;try{t=(v3?E03:RS).build([pre],{gen:0,terr:false});}catch(er){return;}
  const tk=tok[n-1];el('stxt').textContent=n?(tk[0]+(tk[1].length?'('+tk[1].join(',')+')':'')+' — '+(TOKX[tk[0]]||'')):'Drag the slider or click a symbol.';plan(el('sc'),t.order.length?t.order:[[0,0,0]],{maxs:34,num:1,minx:-3});el('scount').textContent=t.cells.length+' cells so far';}
 sl.oninput=()=>draw(+sl.value);window._start=()=>draw(+sl.value);draw(tok.length);el('splay').onclick=()=>{let n=0;clearInterval(window._st);window._st=setInterval(()=>{n++;draw(n);if(n>=tok.length)clearInterval(window._st);},650);};}
/* ---------- edit rules -> whole form ---------- */
GROUPS.E='Your edits';
el('edit').onclick=()=>{const p=el('editp');p.style.display=p.style.display==='none'?'block':'none';if(p.style.display==='block'){el('ruleta').value=S.it.rules.join('\n');el('eerr').textContent='';}};
el('apply').onclick=()=>{const lines=el('ruleta').value.split('\n');const base=S.it;const it={id:'custom',name:'Edited rules',grp:'E',eng:base.eng,rules:lines,opt:base.opt||{},gen:S.gen,exp:'—',change:['edited (from '+base.name+')'],story:'Your edited rules, computed live by the same engine. Compare with the iteration you started from in Compare.',ar:'القواعد اللي إنت عدّلتها، متحسوبة على طول.',dice:base.dice};
 try{(it.eng==='v03'?E03:RS).parse(lines);const t=B(it,S.gen,S.seed,true);}catch(er){el('eerr').textContent='⚠ '+er.message;return;}
 const i=ITEMS.findIndex(x=>x.id==='custom');if(i>=0)ITEMS.splice(i,1);ITEMS.push(it);S.it=it;list();stage();window._cmp&&0;el('eerr').textContent='Applied: '+B(it,S.gen,S.seed,true).cells.length+' cells';};
document.querySelectorAll('[data-sub]').forEach(b=>b.onclick=()=>{const [a,c]=b.dataset.sub.split('=>');el('ruleta').value=el('ruleta').value.split(a).join(c);});
/* ---------- controls ---------- */
el('gen').oninput=e=>{S.gen=+e.target.value;S.upto=null;el('genv').textContent=S.gen;stage();};
el('seed').oninput=e=>{S.seed=+e.target.value;S.upto=null;el('seedv').textContent=S.seed;stage();};
el('yaw').oninput=e=>{S.yaw=+e.target.value;stage();ruleShow();window._cmp();};
['pipes','trus','silo'].forEach(i=>el(i).onchange=stage);el('full').onchange=e=>{S.full=e.target.checked;stage();};
el('styleProgram').onclick=()=>{S.style='program';stage();window._cmp();};el('styleBoard').onclick=()=>{S.style='board';stage();window._cmp();};
el('build').oninput=e=>{S.upto=+e.target.value;stage();};el('floor').oninput=e=>{S.floor=+e.target.value;stage();};
el('play').onclick=()=>{clearInterval(window._pl);const t=B(S.it,S.gen,S.seed,true);let n=0;window._pl=setInterval(()=>{n+=Math.max(1,Math.round(t.order.length/90));if(n>=t.order.length){n=t.order.length;clearInterval(window._pl);S.upto=null;}else S.upto=n;stage();},60);};
el('theme').onclick=()=>{document.body.classList.toggle('dark');stage();ruleShow();window._cmp();window._start();};
addEventListener('resize',()=>{stage();ruleShow();window._cmp();window._start();});
/* ---------- present mode ---------- */
const STEPS=[['#sec-hist','Where the idea came from','The stages the algorithm went through and what is on this page.','الفكرة والترتيب اللي هنمشي عليه.',null],
 ['#sec-toy','What is an L-system?','A text that rewrites itself: all letters are replaced at once by their rules, generation after generation. Then a turtle reads the final text and draws. Change the rule and the drawing changes.','L-system = نص بيبدّل نفسه، والتيرتل بيرسمه.',null],
 ['#sec-letters','The turtle\'s letters','In our model the turtle builds 6 m cells: F builds, f jumps, + and - turn, ^ goes up, [ ] branch, t is a truss bridge, D is a ring of cells.','حروف التيرتل: F, f, +, -, ^, [ ], t, D.',null],
 ['#sec-how','Our start string','The one short sentence everything grows from.','أول جملة بيتبني منها كل حاجة.',null],
 ['#sec-rules','The rules, one by one','What each rule says, who creates whom, where each parameter goes, and what happens to the whole form when one number changes.','كل rule بتقول إيه وبتكلم مين.',null],
 ['#sec-studio','Generations','The same rules applied again and again. Move Generations from 0 up.','الأجيال: نفس الرولز بتتطبق كذا مرة.','c1'],
 ['#sec-story','Question, change, result','Every iteration: the question, the exact change, and the cells it produced.','كل تجربة: السؤال والتغيير والنتيجة.',null],
 ['#sec-crt','Courts','The terrace fill closed the courts. KeepCourts keeps the inside of big rings open. Which rule makes which ring, and why the seed does nothing here.','الكورتس: المشكلة والحل.',null],
 ['#sec-dice','Dice and seeds','Where randomness lives: only when two rules compete for the same symbol.','النرد والسيد.',null],
 ['#sec-eng','Two engines','v03 and the study engine.','المحركين.',null],
 ['#sec-gal','Rhino renders','The forms rendered in Rhino.','الصور الحقيقية.',null],
 ['#sec-cmp','Compare any two','Drag the line between any two iterations, live in 3D.','قارن بين أي اتنين.',null]];
function tour(i){S.tour=i;const bar=el('tourbar');if(i<0||i>=STEPS.length){bar.classList.remove('on');S.tour=-1;return;}const s=STEPS[i];bar.classList.add('on');el('tt').textContent=(i+1)+'/'+STEPS.length+' · '+s[1];el('tx').textContent=s[2];el('tar').textContent=s[3];if(s[4])pick(ITEMS.find(x=>x.id===s[4]));document.querySelector(s[0]).scrollIntoView({behavior:'smooth',block:'start'});}
el('present').onclick=()=>tour(0);el('tnext').onclick=()=>tour(S.tour+1);el('tprev').onclick=()=>tour(Math.max(0,S.tour-1));el('tclose').onclick=()=>tour(-1);
addEventListener('keydown',e=>{if(S.tour<0)return;if(e.key==='ArrowRight')tour(S.tour+1);if(e.key==='ArrowLeft')tour(Math.max(0,S.tour-1));if(e.key==='Escape')tour(-1);});
/* boot */
cmpInit();pick(ITEMS[0]);

/* ---------- courts section ---------- */
(function(){
const FAM=[[/^P\(/,'Ground ring  (P rule)'],[/^B\(.*n > 0/,'Tower ring  (B rule, one per level, grows)'],[/^B\(.*n <= 0/,'Crown rings  (top of the tower)'],[/^S\(.*d == 0 or d == 3/,'Wing side rings  (stepped up with ^)'],[/^S\(.*d == 1/,'Wing straight rings'],[/^S\(.*d == 2/,'Wing branch rings'],[/^S\(.*e == 1/,'Wing end: 3 stacked rings, big to small'],[/^S\(.*e == 2/,'Wing end: one flat ring'],[/^S\(.*d >= 4/,'Wing end (dice version)'],[/^S\(/,'Wing rings (dice version)']];
const fam=r=>{if(!r)return'Start string';for(const [re,n] of FAM)if(re.test(r))return n;return r.slice(0,28);};
const C=['c1','c0','A','B','C','D','E','dice'].map(id=>ITEMS.find(x=>x.id===id));
const sel=document.getElementById('cv');C.forEach(it=>{const o=document.createElement('option');o.value=it.id;o.textContent=it.name;sel.appendChild(o);});
const q={it:C[2],gen:11,seed:7,km:3,keep:true};
function build(it,seed,gen,km,keep){const base=it.opt||{};const opt=Object.assign({seed,gen,terr:true},base,{keep:keep?1:0,keepmin:km});
 const rules=keep?noD(it.rules):it.rules;
 return RS.build(rules,opt);}
function draw(){const it=q.it;const el=document.getElementById.bind(document);
 const t=build(it,q.seed,q.gen,q.km,q.keep);
 iso03(el('c3d'),t,{yaw:0,terr:true,pipes:false,trusses:false,silos:false,maxS:40});planLevel(el('cpl'),t,0,true);
 el('cfacts').innerHTML=`<div><b>${t.cells.length}</b><span>cells</span></div><div><b>${t.rings}</b><span>rings</span></div><div><b>${new Set((t.holes||[]).map(h=>h.join())).size}</b><span>open court columns</span></div>`;
 const w=t.word,G=t.gdone,L=t.gens[G];const rows={};
 let ri=0;w.forEach((tok,i)=>{if(tok[0]!=='D')return;const v=tok[1];if(v.length>1&&v[1]<=0)return;const n=Math.round(v[0]);let idx=i,rule=null;for(let k=G;k>=1&&rule==null;k--){const g=t.gens[k];if(g.rl[idx]!=null)rule=g.rl[idx];else idx=g.par[idx];}const f=fam(rule);const r=rows[f]||(rows[f]={n:{}});r.n[n]=(r.n[n]||0)+1;});
 let H='<table><tr><th>made by</th><th>ring sizes n  (count)</th></tr>';
 Object.keys(rows).forEach(f=>{H+='<tr><td>'+f+'</td><td>'+Object.keys(rows[f].n).sort((a,b)=>a-b).map(n=>`<span style="display:inline-block;margin:2px 6px 2px 0;padding:1px 7px;border-radius:3px;border:1px solid var(--line);color:${q.keep&&+n>=q.km?'#02110d':'var(--sl)'};background:${q.keep&&+n>=q.km?'#8ff5cf':'transparent'}">n=${n} × ${rows[f].n[n]}</span>`).join('')+'</td></tr>';});
 if(!Object.keys(rows).length)H+='<tr><td colspan=2>No D rings reach the turtle in this variant (w = 0 bars only, or D was rewritten).</td></tr>';
 el('ctab').innerHTML=H+'</table>';}
sel.value='A';sel.onchange=()=>{q.it=C.find(x=>x.id===sel.value);q.km=(q.it.opt&&q.it.opt.keepmin)||3;q.gen=q.it.gen||11;q.seed=7;q.keep=!!(q.it.opt&&q.it.opt.keep);
 const g=document.getElementById.bind(document);g('ckm').value=q.km;g('ckmv').textContent=q.km;g('cg').value=q.gen;g('cgv').textContent=q.gen;g('cs').value=7;g('csv').textContent=7;g('ckeep').checked=q.keep;document.getElementById('stres').innerHTML='';draw();};
document.getElementById('ckm').oninput=e=>{q.km=+e.target.value;document.getElementById('ckmv').textContent=q.km;draw();};
document.getElementById('cg').oninput=e=>{q.gen=+e.target.value;document.getElementById('cgv').textContent=q.gen;draw();};
document.getElementById('cs').oninput=e=>{q.seed=+e.target.value;document.getElementById('csv').textContent=q.seed;draw();};
document.getElementById('ckeep').onchange=e=>{q.keep=e.target.checked;draw();};
document.getElementById('seedtest').onclick=()=>{const out=[];for(let s=1;s<=12;s++)out.push(build(q.it,s,q.gen,q.km,q.keep).cells.length);
 const u=[...new Set(out)];document.getElementById('stres').innerHTML='<p style="font-size:15px">Cells for seeds 1 to 12:<br><code>'+out.join(' · ')+'</code></p><p style="font-size:15px"><b>'+(u.length===1?'All identical ('+u[0]+'). The seed has no effect on this variant.':u.length+' different results ('+Math.min(...out)+' to '+Math.max(...out)+'). This variant rolls dice, so the seed matters.')+'</b></p>';};
sel.onchange();
})();
