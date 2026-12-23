const ORIG=[ 'twist: 0',
 'axiom: [ @(44,88) z(2) a(90) c(0) - f(3) + F(4) P(2,1) ]',
 'P(k,w) -> c(0) D(3,w) F(3) c(0) B(k,1,w)',
 'B(n,s,w) : n > 0 -> D(n+1,w) [ + t(4) c(1+(s-1)%4) S(3,0,w,1) ] [ - t(4) c(1+s%4) S(3,0,w,1) ] ^ + B(n-1, s+2, w)',
 'B(n,s,w) : n <= 0 -> c(5) D(2,w) ^ D(2,w) ^ D(1,w)',
 'S(m,d,w,e) : d == 0 or d == 3 -> D(m,w) F(2) [ ^ c(5) D(m-1,w) ^ D(max(1,m-2),w) ] S(m, d+1, w, e)',
 'S(m,d,w,e) : d == 1 -> D(m,w) F(2) + F(m) - S(max(2,m-1), d+1, w, e)',
 'S(m,d,w,e) : d == 2 -> D(m,w) F(2) [ - F(2) S(max(2,m-1), d+2, w, e) ] S(m, d+1, w, e)',
 'S(m,d,w,e) : d >= 4 and e == 1 -> c(6) D(m+1,w) ^ D(m,w) ^ c(7) D(max(1,m-1),w)',
 'S(m,d,w,e) : d >= 4 and e == 2 -> c(7) D(m+1,w)',
 'D(n,w) : w > 0 -> F(n) r F(n) r F(n) r F(n) r',
 'D(n,w) : w <= 0 -> [ F(n) ] [ r f(1) r r r F(n) ]'];
const DICE=[ 'twist: 0','axiom: [ @(44,88) z(2) a(90) c(0) - f(3) + F(4) P(2) ]',
 'P(k) -> c(0) D(3) F(3) c(0) B(k,1)',
 'B(n,s) : n > 0 -> D(n+1) [ + t(4) c(1+(s-1)%4) S(3,0) ] [ - t(4) c(1+s%4) S(3,0) ] ^ + B(n-1, s+2)',
 'B(n,s) : n <= 0 -> c(5) D(2) ^ D(2) ^ D(1)',
 'S(m,d) : d < 4 {0.55} -> D(m) F(2) [ ^ c(5) D(m-1) ^ D(max(1,m-2)) ] S(m, d+1)',
 'S(m,d) : d < 4 {0.25} -> D(m) F(2) + F(m) - S(max(2,m-1), d+1)',
 'S(m,d) : d < 4 {0.20} -> D(m) F(2) [ - F(2) S(max(2,m-1), d+2) ] S(m, d+1)',
 'S(m,d) : d >= 4 -> c(6) D(m+1) ^ D(m) ^ c(7) D(max(1,m-1))',
 'D(n) -> F(n) r F(n) r F(n) r F(n) r'];
const rep=(rs,a,b)=>rs.map(r=>r.split(a).join(b));
const RHS=(r,f)=>{const k=r.indexOf('->');return r.slice(0,k+2)+f(r.slice(k+2));};
const DRE=/D\(([^,()]*(?:\([^()]*\))?[^,()]*),w\)/g;
const grow=(rs,a)=>rs.map(r=>r.startsWith('D(')?r:RHS(r,t=>t.replace(DRE,(m,x)=>'D('+x+'+'+a+',w)')));
const stack=rs=>rs.map(r=>r.replace('c(6) D(m+1,w) ^ D(m,w) ^ c(7) D(max(1,m-1),w)','c(6) D(m+1,w) ^ D(m+1,w) ^ c(7) D(m+1,w)').replace('[ ^ c(5) D(m-1,w) ^ D(max(1,m-2),w) ]','[ ^ c(5) D(m,w) ^ D(m,w) ]').replace('c(5) D(2,w) ^ D(2,w) ^ D(1,w)','c(5) D(2,w) ^ D(2,w) ^ D(2,w)'));
const big=(rs,add,t)=>rs.map(r=>r.startsWith('B(n,s,w) : n > 0')?r.replace('D(n+1,w)','D(n+'+add+',w)').split('t(4)').join('t('+t+')'):r);
const wings1=rs=>rs.map(r=>r.startsWith('S(')?RHS(r,t=>t.replace(DRE,(m,x)=>'D('+x+'+1,w)')):r);
const noD=rs=>rs.filter(r=>!r.startsWith('D('));
const E2=ORIG.map(r=>r.startsWith('B(n,s,w) : n > 0')?r.replace('[ - t(4) c(1+s%4) S(3,0,w,1) ]','[ - t(4) c(1+s%4) S(3,0,w,2) ]'):r);
const VAR={
 c1:{name:'Control',rules:ORIG,opt:{},cells:419,img:'c1_axo',what:'Reference run: dice removed, every wing step chosen by depth d. Courts closed (the ring bridges fill in).'},
 c0:{name:'Courts off',rules:rep(ORIG,'P(2,1)','P(2,0)'),opt:{},cells:270,img:'c0_axo',what:'Start module P(2,0): w = 0 makes every ring a straight bar (2n cells, no loop) instead of a ring (4n cells).',chg:['P(2,1) → P(2,0)']},
 a75:{name:'Turn 75°',rules:rep(ORIG,'a(90)','a(75)'),opt:{},cells:407,img:'a75_axo',what:'Start string a(90) → a(75): every + and − turns 75° instead of 90°, so wings fan out off the grid.',chg:['a(90) → a(75)']},
 a60:{name:'Turn 60°',rules:rep(ORIG,'a(90)','a(60)'),opt:{},cells:389,img:'a60_axo',what:'a(60): the turn angle is 60°, wings splay further and the cells rasterise along the new headings.',chg:['a(90) → a(60)']},
 e2:{name:'Flat-ring ending',rules:E2,opt:{},cells:385,img:'e2_axo',what:'Only the "−" wing of the tower gets e = 2: its last step becomes one flat ring, not three stacked rings.',chg:['S(3,0,w,1) → S(3,0,w,2)  (the "−" branch only)']}};
const OPEN={
 A:{name:'A · small courts',rules:noD(ORIG),opt:{keep:1,keepmin:3},cells:328,chg:['KeepMin = 3 (engine switch, not a rule)'],what:'Same rules. Only rings with n ≥ 3 keep their inside open from the ground up.'},
 B:{name:'B · larger courts',rules:noD(grow(ORIG,1)),opt:{keep:1,keepmin:3},cells:373,chg:['every D(x,w) → D(x+1,w)'],what:'Every ring is one cell bigger, so more rings pass the n ≥ 3 test.'},
 C:{name:'C · stacked big courts',rules:noD(grow(stack(ORIG),2)),opt:{keep:1,keepmin:2},cells:659,chg:['stacked rings keep the same size  D(m+1) ^ D(m+1) ^ D(m+1)','all rings +2','KeepMin = 2'],what:'Rings stack at the same size and grow by 2, so the courts run through several floors.'},
 D:{name:'D · big courts',rules:noD(big(ORIG,5,8)),opt:{keep:1,keepmin:3},cells:358,chg:['B rule: D(n+1) → D(n+5)','t(4) → t(8)'],what:'The tower ring is 4 cells bigger and the bridge is 8 long, so the court is large.'},
 E:{name:'E · big + wing courts',rules:noD(big(wings1(ORIG),5,8)),opt:{keep:1,keepmin:3},cells:394,chg:['B rule: D(n+5), t(8)','wing rings D(x+1)'],what:'D plus every wing ring one cell bigger.'}};
const PRESETS={
 'Control (419 cells)':{rules:ORIG,opt:{}},
 'Courts off P(2,0) (270)':{rules:rep(ORIG,'P(2,1)','P(2,0)'),opt:{}},
 'Turn 75° (407)':{rules:rep(ORIG,'a(90)','a(75)'),opt:{}},
 'Turn 60° (389)':{rules:rep(ORIG,'a(90)','a(60)'),opt:{}},
 'Flat-ring ending (385)':{rules:E2,opt:{}},
 'Open courts A (328)':{rules:noD(ORIG),opt:{keep:1,keepmin:3}},
 'Open courts B (373)':{rules:noD(grow(ORIG,1)),opt:{keep:1,keepmin:3}},
 'Open courts C (659)':{rules:noD(grow(stack(ORIG),2)),opt:{keep:1,keepmin:2}},
 'Open courts D (358)':{rules:noD(big(ORIG,5,8)),opt:{keep:1,keepmin:3}},
 'Open courts E (394)':{rules:noD(big(wings1(ORIG),5,8)),opt:{keep:1,keepmin:3}},
 'With dice (55/25/20)':{rules:DICE,opt:{}}};
