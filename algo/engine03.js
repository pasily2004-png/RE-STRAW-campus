/* JS port of RiceStraw_LSystem_Experiment_v03 engine (parse -> parallel rewrite -> orthogonal turtle). Python-exact random (MT19937). */
const E03=(function(){
function MT(seed){const N=624,M=397,mt=new Uint32Array(N);let idx=N;
 function initg(s){mt[0]=s>>>0;for(let i=1;i<N;i++){const p=mt[i-1]^(mt[i-1]>>>30);mt[i]=(Math.imul(1812433253,p)+i)>>>0;}}
 function initarr(key){initg(19650218);let i=1,j=0;for(let k=Math.max(N,key.length);k;k--){const p=mt[i-1]^(mt[i-1]>>>30);mt[i]=((mt[i]^Math.imul(p,1664525))+key[j]+j)>>>0;i++;j++;if(i>=N){mt[0]=mt[N-1];i=1;}if(j>=key.length)j=0;}
  for(let k=N-1;k;k--){const p=mt[i-1]^(mt[i-1]>>>30);mt[i]=((mt[i]^Math.imul(p,1566083941))-i)>>>0;i++;if(i>=N){mt[0]=mt[N-1];i=1;}}mt[0]=0x80000000;}
 let s=Math.abs(seed),key=[];if(s===0)key=[0];while(s>0){key.push(s%4294967296);s=Math.floor(s/4294967296);}initarr(key);
 function gen(){if(idx>=N){let y,k=0;for(;k<N-M;k++){y=(mt[k]&0x80000000)|(mt[k+1]&0x7fffffff);mt[k]=mt[k+M]^(y>>>1)^((y&1)?0x9908b0df:0);}for(;k<N-1;k++){y=(mt[k]&0x80000000)|(mt[k+1]&0x7fffffff);mt[k]=mt[k+(M-N)]^(y>>>1)^((y&1)?0x9908b0df:0);}y=(mt[N-1]&0x80000000)|(mt[0]&0x7fffffff);mt[N-1]=mt[M-1]^(y>>>1)^((y&1)?0x9908b0df:0);idx=0;}
  let y=mt[idx++];y^=y>>>11;y^=(y<<7)&0x9d2c5680;y^=(y<<15)&0xefc60000;y^=y>>>18;return y>>>0;}
 return ()=>{const a=gen()>>>5,b=gen()>>>6;return (a*67108864+b)/9007199254740992;};}
const CMD="+-&^/\\|[]!";
function splitTop(s){const parts=[];let d=0,cur="";for(const ch of s){if(ch==="(")d++;else if(ch===")")d--;if(ch===","&&d===0){parts.push(cur.trim());cur="";}else cur+=ch;}if(cur.trim())parts.push(cur.trim());return parts;}
function tokenize(s){const out=[];let i=0;const n=s.length;while(i<n){const c=s[i];if(/\s/.test(c)){i++;continue;}
 if(!(/[A-Za-z]/.test(c)||CMD.includes(c)))throw new Error("Unexpected character '"+c+"' in: "+s);
 let j=i+1,args=[];if(j<n&&s[j]==="("){let d=0,q=j;while(q<n){if(s[q]==="(")d++;else if(s[q]===")"){d--;if(d===0)break;}q++;}
 if(q>=n)throw new Error("Missing ')' in: "+s);args=splitTop(s.slice(j+1,q));j=q+1;}
 out.push([c,args]);i=j;}return out;}
const js=e=>e.replace(/\band\b/g,"&&").replace(/\bor\b/g,"||").replace(/\bnot\b/g,"!").replace(/\bTrue\b/g,"true").replace(/\bFalse\b/g,"false");
const mk=(expr,formals)=>new Function(...formals,"min","max","abs","int","N","rand","pi","sqrt","return ("+js(expr)+");");
function parse(lines){let axiom=null;const rules={};
 for(const raw of lines){const s=String(raw).split("#")[0].trim();if(!s)continue;
  if(/^axiom/i.test(s)){axiom=s.split(":").slice(1).join(":").trim();continue;}
  if(!s.includes("->"))throw new Error("Rule needs '->' : "+s);
  const k=s.indexOf("->");let lhs=s.slice(0,k),rhs=s.slice(k+2),prob=1;
  if(lhs.includes("{")){const a=lhs.indexOf("{"),b=lhs.indexOf("}");prob=parseFloat(lhs.slice(a+1,b));lhs=lhs.slice(0,a)+lhs.slice(b+1);}
  let cond=null;if(lhs.includes(":")){const q=lhs.indexOf(":");cond=lhs.slice(q+1).trim()||null;lhs=lhs.slice(0,q);}
  const head=tokenize(lhs.trim());if(head.length!==1)throw new Error("Left side must be ONE symbol: "+s);
  const [sym,formals]=head[0];
  const succ=tokenize(rhs.trim()).map(([c,args])=>[c,args.map(x=>mk(x,formals))]);
  (rules[sym]=rules[sym]||[]).push({formals,prob,text:s,cond:cond?mk(cond,formals):null,succ});}
 return {axiom,rules};}
const pyround=x=>{const f=Math.floor(x),d=x-f;return d<0.5?f:d>0.5?f+1:(f%2===0?f:f+1);};
const fmt3g=v=>{let s=Number(v).toPrecision(3);if(s.includes('e')){return String(parseFloat(s));}if(s.includes('.'))s=s.replace(/0+$/,'').replace(/\.$/,'');return s;};
function wordStr(word,limit){limit=limit||900;const s=word.map(([c,v])=>c+(v&&v.length?'('+v.map(fmt3g).join(',')+')':'')).join('');return s.length<=limit?s:s.slice(0,limit)+' ... ('+s.length+' chars)';}
function build(lines,o){o=o||{};const GEN=Math.max(0,Math.min(14,o.gen==null?9:o.gen)),SEED=o.seed==null?7:o.seed,TERR=o.terr!==false,MAXC=Math.max(50,o.maxc||2500);
 const {axiom,rules}=parse(lines);if(axiom==null||axiom==="")throw new Error("No 'axiom:' line found in Rules");
 const rnd=MT(SEED);const call=(f,fo,vals)=>f(...fo.map((_,i)=>vals[i]),Math.min,Math.max,Math.abs,Math.trunc,GEN,rnd,Math.PI,Math.sqrt);
 let fired={};
 function rewrite(word){const out=[],par=[],rl=[];
  for(let wi=0;wi<word.length;wi++){const [sym,vals]=word[wi];const cands=[];
   for(const ru of (rules[sym]||[])){if(ru.formals.length&&ru.formals.length!==vals.length)continue;if(ru.cond&&!call(ru.cond,ru.formals,vals))continue;cands.push(ru);}
   if(!cands.length){out.push([sym,vals]);par.push(wi);rl.push(null);continue;}
   let ru=cands[0];if(cands.length>1){const x=rnd()*cands.reduce((a,c)=>a+c.prob,0);let acc=0;for(ru of cands){acc+=ru.prob;if(x<=acc)break;}}
   fired[ru.text]=(fired[ru.text]||0)+1;
   for(const [c,codes] of ru.succ){out.push([c,codes.map(cd=>+call(cd,ru.formals,vals))]);par.push(wi);rl.push(ru.text);}}
  return {out,par,rl};}
 let word=tokenize(axiom).map(([c,args])=>[c,args.map(x=>+mk(x,[])(Math.min,Math.max,Math.abs,Math.trunc,GEN,rnd,Math.PI,Math.sqrt))]);
 const gens=[{word,fired:{}}];let gdone=0,stopped=null;
 for(let g=1;g<=GEN;g++){fired={};const r=rewrite(word);if(r.out.length>40000){stopped=`G${g} stopped: string too long (${r.out.length} modules)`;gens.push({stopped:true});break;}word=r.out;gdone=g;gens.push({word,fired,par:r.par,rl:r.rl});}
 const strings=gens.map((g,i)=>g.stopped?stopped:(i===0?'G0 (axiom):  ':'G'+i+':  ')+wordStr(g.word));
 // turtle (orthogonal)
 const DIRS=[[1,0],[0,1],[-1,0],[0,-1]],CELLS=new Map(),order=[],EDGES=new Map(),SILOS=[],TR=[];let capped=false;const key=(i,j,k)=>i+","+j+","+k;
 let st={i:0,j:0,k:0,d:0,tag:0};const stack=[];
 const occ=()=>{const kk=key(st.i,st.j,st.k);if(!CELLS.has(kk)){if(CELLS.size>=MAXC){capped=true;return;}CELLS.set(kk,[st.i,st.j,st.k,st.tag]);order.push(kk);}};
 const edge=(a,b)=>{const ka=key(...a),kb=key(...b);EDGES.set(ka<kb?ka+"|"+kb:kb+"|"+ka,[a,b]);};
 occ();
 for(const [c,v] of word){const n=v&&v.length?Math.max(1,pyround(v[0])):1;
  if(c==="F"){for(let q=0;q<n;q++){const a=[st.i,st.j,st.k];st.i+=DIRS[st.d][0];st.j+=DIRS[st.d][1];occ();edge(a,[st.i,st.j,st.k]);}}
  else if(c==="f"){st.i+=DIRS[st.d][0]*n;st.j+=DIRS[st.d][1]*n;}
  else if(c==="t"){const a=[st.i,st.j,st.k];st.i+=DIRS[st.d][0]*n;st.j+=DIRS[st.d][1]*n;TR.push([a,[st.i,st.j,st.k]]);occ();}
  else if(c==="+")st.d=(st.d+1)%4;else if(c==="-")st.d=(st.d+3)%4;else if(c==="|")st.d=(st.d+2)%4;
  else if(c==="^"){for(let q=0;q<n;q++){const a=[st.i,st.j,st.k];st.k++;occ();edge(a,[st.i,st.j,st.k]);}}
  else if(c==="&"){for(let q=0;q<n;q++){if(st.k>0){st.k--;occ();}}}
  else if(c==="c")st.tag=v&&v.length?Math.trunc(v[0]):0;
  else if(c==="Y")SILOS.push([st.i,st.j,st.k,v&&v.length?v[0]:4]);
  else if(c==="[")stack.push(Object.assign({},st));
  else if(c==="]"){if(stack.length)st=stack.pop();}}
 const FULL=new Map(CELLS),fill=[];
 if(TERR){for(const c of CELLS.values()){for(let q=0;q<c[2];q++){const k2=key(c[0],c[1],q);if(!FULL.has(k2)){FULL.set(k2,[c[0],c[1],q,c[3]]);fill.push(FULL.get(k2));}}}}
 const cells=[...CELLS.values()],full=[...FULL.values()];const kmax=full.reduce((m,c)=>Math.max(m,c[2]),0);
 const counts={};for(const [c] of word)if(/[A-Za-z]/.test(c))counts[c]=(counts[c]||0)+1;
 const NAMES=["R/P","C","L","S","H","X","M","K"],pc={};for(const c of cells){const nm=NAMES[((c[3]%8)+8)%8];pc[nm]=(pc[nm]||0)+1;}
 const cnt=Object.keys(counts).sort().map(k=>k+":"+counts[k]).join("  ");
 const report=[`L-SYSTEM v03 Modular Process Machine | generations ${gdone}/${GEN} | seed ${SEED}`,`string: ${word.length} modules (${cnt})`,`cells built: ${cells.length}${capped?"  !! capped by MaxCells":""}  (with terrace ${full.length})   levels: ${kmax+1}   height ${((kmax+1)*4.5).toFixed(1)} m`,"program cells: "+Object.keys(pc).sort().map(k=>k+" "+pc[k]).join("  "),`trusses ${TR.length}  silos ${SILOS.length}  path edges ${EDGES.size}`].join("\n");
 return {cells,order:order.map(k=>CELLS.get(k)),full,fill,holes:[],rings:0,trusses:TR,silos:SILOS,edges:[...EDGES.values()],gens,strings,word,capped,kmax,report,counts};}
return {build,parse,tokenize};})();
if(typeof module!=="undefined")module.exports=E03;
