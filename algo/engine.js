// RE:STRAW L-system engine, JS port of ls_v08.py (cells only). Same grammar, same turtle.
const RS = (function(){
const CMD="+-&^/\\|[]!@";
function splitTop(s){const parts=[];let d=0,cur="";for(const ch of s){if(ch==="(")d++;else if(ch===")")d--;if(ch===","&&d===0){parts.push(cur.trim());cur="";}else cur+=ch;}if(cur.trim())parts.push(cur.trim());return parts;}
function tokenize(s){const out=[];let i=0;const n=s.length;while(i<n){const c=s[i];if(/\s/.test(c)){i++;continue;}
 if(!(/[A-Za-z]/.test(c)||CMD.includes(c)))throw new Error("Unexpected character '"+c+"' in: "+s);
 let j=i+1,args=[];if(j<n&&s[j]==="("){let d=0,q=j;while(q<n){if(s[q]==="(")d++;else if(s[q]===")"){d--;if(d===0)break;}q++;}
 if(q>=n)throw new Error("Missing ')' in: "+s);args=splitTop(s.slice(j+1,q));j=q+1;}
 out.push([c,args]);i=j;}return out;}
function js(e){return e.replace(/\band\b/g,"&&").replace(/\bor\b/g,"||").replace(/\bnot\b/g,"!");}
function mk(expr,formals){return new Function(...formals,"min","max","abs","int","N","rand","return ("+js(expr)+");");}
function parse(lines){let axiom=null;const rules={};
 for(const raw of lines){let s=String(raw).split("#")[0].trim();if(!s)continue;
  if(/^twist/i.test(s))continue;
  if(/^axiom/i.test(s)){axiom=(axiom?axiom+" ":"")+s.split(":").slice(1).join(":").trim();continue;}
  if(!s.includes("->"))throw new Error("Rule needs '->' : "+s);
  const k=s.indexOf("->");let lhs=s.slice(0,k),rhs=s.slice(k+2),prob=1;
  if(lhs.includes("{")){const a=lhs.indexOf("{"),b=lhs.indexOf("}");prob=parseFloat(lhs.slice(a+1,b));lhs=lhs.slice(0,a)+lhs.slice(b+1);}
  let cond=null;if(lhs.includes(":")){const q=lhs.indexOf(":");cond=lhs.slice(q+1).trim()||null;lhs=lhs.slice(0,q);}
  const head=tokenize(lhs.trim());if(head.length!==1)throw new Error("Left side must be ONE symbol: "+s);
  const [sym,formals]=head[0];
  const succ=tokenize(rhs.trim()).map(([c,args])=>[c,args.map(x=>mk(x,formals))]);
  (rules[sym]=rules[sym]||[]).push({formals,prob,text:s,cond:cond?mk(cond,formals):null,succ});}
 return {axiom,rules};}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}}
function build(rulesLines,opt){
 opt=opt||{};const GEN=opt.gen==null?11:opt.gen,SEED=opt.seed==null?7:opt.seed,KEEP=opt.keep?1:0,KEEPMIN=opt.keepmin||2,TERR=opt.terr!==false,MAXC=opt.maxc||6000,MAXMOD=opt.maxmod||40000;
 const {axiom,rules}=parse(rulesLines);if(axiom==null)throw new Error("No 'axiom:' line found");
 const rnd=mulberry(SEED);const fired={};
 const call=(f,vals,fo)=>f(...fo.map((_,i)=>vals[i]),Math.min,Math.max,Math.abs,Math.trunc,GEN,rnd);
 function rewrite(word){const out=[];const par=[];const rl=[];
  for(let wi=0;wi<word.length;wi++){const [sym,vals]=word[wi];const cands=[];
   for(const ru of (rules[sym]||[])){if(ru.formals.length&&ru.formals.length!==vals.length)continue;
    if(ru.cond&&!call(ru.cond,vals,ru.formals))continue;cands.push(ru);}
   if(!cands.length){out.push([sym,vals]);par.push(wi);rl.push(null);continue;}
   let ru=cands[0];if(cands.length>1){const x=rnd()*cands.reduce((a,c)=>a+c.prob,0);let acc=0;for(ru of cands){acc+=ru.prob;if(x<=acc)break;}}
   fired[ru.text]=(fired[ru.text]||0)+1;
   for(const [c,codes] of ru.succ){out.push([c,codes.map(cd=>+call(cd,vals,ru.formals))]);par.push(wi);rl.push(ru.text);}}
  rewrite.par=par;rewrite.rl=rl;return out;}
 let word=tokenize(axiom).map(([c,args])=>[c,args.map(x=>+mk(x,[])(Math.min,Math.max,Math.abs,Math.trunc,GEN,rnd))]);
 const gens=[{word:word,fired:{}}];let gdone=0;
 for(let g=1;g<=GEN;g++){for(const k in fired)delete fired[k];const nw=rewrite(word);const PAR=rewrite.par,RL=rewrite.rl;if(nw.length>MAXMOD){gens.push({stopped:true});break;}
  word=nw;gdone=g;gens.push({word:nw,fired:Object.assign({},fired),par:PAR,rl:RL});}
 const t=turtle(word,{MAXC,KEEP,KEEPMIN,TERR});t.gens=gens;t.word=word;t.gdone=gdone;return t;}
function turtle(word,o){
 const CELLS=new Map(),order=[],TR=[],RINGS=[];let capped=false;const key=(i,j,k)=>i+","+j+","+k;
 let st={i:0,j:0,k:0,tag:0,x:0,y:0,ang:0,ta:90};const stack=[];let LOG=[];const trace=o.trace?[]:null;
 const occ=()=>{const kk=key(st.i,st.j,st.k);if(!CELLS.has(kk)){if(CELLS.size>=o.MAXC){capped=true;return;}CELLS.set(kk,[st.i,st.j,st.k,st.tag]);order.push(kk);}};
 const rc=v=>Math.floor(v+0.5);
 const move=(n,b)=>{for(let q=0;q<n;q++){st.x+=Math.cos(st.ang*(Math.PI/180));st.y+=Math.sin(st.ang*(Math.PI/180));st.i=rc(st.x);st.j=rc(st.y);if(b){occ();LOG.push([st.i,st.j]);}}};
 for(const [c,v] of word){const n=v&&v.length?Math.max(1,Math.round(v[0])):1;
  if(c==="F")move(n,true);else if(c==="f")move(n,false);
  else if(c==="@"){st.x=0;st.y=0;st.i=0;st.j=0;st.k=0;st.ang=0;st.ta=90;}
  else if(c==="z"){}
  else if(c==="a")st.ta=v&&v.length?v[0]:90;
  else if(c==="t"){const a=[st.i,st.j,st.k];move(n,false);TR.push([a,[st.i,st.j,st.k]]);occ();}
  else if(c==="+")st.ang+=st.ta;else if(c==="-")st.ang-=st.ta;else if(c==="r")st.ang+=90;else if(c==="|")st.ang+=180;
  else if(c==="^"){for(let q=0;q<n;q++){st.k++;occ();}}
  else if(c==="&"){for(let q=0;q<n;q++){if(st.k>0){st.k--;occ();}}}
  else if(c==="c")st.tag=v&&v.length?Math.trunc(v[0]):0;
  else if(c==="D"){LOG=[];if(v.length<2||v[1]>0){for(let q=0;q<4;q++){move(n,true);st.ang+=90;}RINGS.push({n:n,k:st.k,cells:LOG.slice()});}
   else{stack.push(Object.assign({},st));move(n,true);st=stack.pop();stack.push(Object.assign({},st));st.ang+=90;move(1,false);st.ang+=270;move(n,true);st=stack.pop();}}
  else if(c==="["){stack.push(Object.assign({},st));}
  else if(c==="]"){if(stack.length)st=stack.pop();}
 }
 const HOLES=new Map();
 if(o.KEEP){for(const r of RINGS){if(r.n<o.KEEPMIN)continue;const S=new Set(r.cells.map(p=>p[0]+","+p[1]));const xs=r.cells.map(p=>p[0]),ys=r.cells.map(p=>p[1]);
   const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
   for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++)if(!S.has(i+","+j))HOLES.set(i+","+j,Math.min(r.k,HOLES.has(i+","+j)?HOLES.get(i+","+j):99));}
  for(const [kk,c] of [...CELLS]){if(HOLES.has(c[0]+","+c[1])){CELLS.delete(kk);}}}
 const FULL=new Map(CELLS),fill=[];
 if(o.TERR){for(const [kk,c] of CELLS){for(let q=0;q<c[2];q++){const k2=key(c[0],c[1],q);if(!FULL.has(k2)&&!(o.KEEP&&HOLES.has(c[0]+","+c[1]))){FULL.set(k2,[c[0],c[1],q,c[3]]);fill.push(k2);}}}}
 return {cells:[...CELLS.values()],order:order.filter(k=>CELLS.has(k)).map(k=>CELLS.get(k)),full:[...FULL.values()],fill:fill.map(k=>FULL.get(k)),holes:[...HOLES.keys()].map(s=>s.split(",").map(Number)),rings:RINGS.length,ringList:RINGS,trusses:TR,capped};}
return {build,parse,tokenize,turtle};
})();
if(typeof module!=="undefined")module.exports=RS;
