const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const PAL={ink:'#000',slate:'#3E4A4B',grey:'#8F9492',white:'#fff',teal:'#2f9d88',mint:'#8ff5cf',gold:'#FFD75E'};
/* ---------- isometric renderer ---------- */
function iso(cv,t,o){o=o||{};const dpr=Math.min(2,window.devicePixelRatio||1);const W=cv.clientWidth||600,H=cv.clientHeight||400;if(cv.width!==W*dpr){cv.width=W*dpr;cv.height=H*dpr;}
 const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 const dark=document.body.classList.contains('dark');const yaw=(o.yaw==null?0:o.yaw)*Math.PI/180;const cs=Math.cos(yaw),sn=Math.sin(yaw);
 let cells=o.full?t.full:t.cells;const N=o.upto==null?cells.length:o.upto;
 if(o.upto!=null&&!o.full)cells=t.order;
 cells=cells.slice(0,o.upto!=null?N:undefined);
 if(!cells.length)return;const HZ=0.75,set=new Set(cells.map(c=>c[0]+','+c[1]+','+c[2]));const fillset=o.full&&t.fill?new Set(t.fill.map(c=>c[0]+','+c[1]+','+c[2])):new Set();
 const P=(x,y,z)=>{const a=x*cs-y*sn,b=x*sn+y*cs;return [(a-b)*0.866,(a+b)*0.5-z*HZ*1.0];};
 let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;for(const c of cells){for(const [dx,dy,dz] of [[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,1,1],[1,0,1],[0,1,1]]){const p=P(c[0]+dx,c[1]+dy,c[2]+dz);minx=Math.min(minx,p[0]);maxx=Math.max(maxx,p[0]);miny=Math.min(miny,p[1]);maxy=Math.max(maxy,p[1]);}}
 const S=Math.min((W-24)/(maxx-minx||1),(H-24)/(maxy-miny||1),o.maxS||46);const ox=W/2-(minx+maxx)/2*S,oy=H/2-(miny+maxy)/2*S;
 const Q=(x,y,z)=>{const p=P(x,y,z);return [p[0]*S+ox,p[1]*S+oy];};
 const arr=cells.map(c=>({c,d:(c[0]+0.5)*cs-(c[1]+0.5)*sn+(c[0]+0.5)*sn+(c[1]+0.5)*cs}));arr.sort((a,b)=>a.d-b.d||a.c[2]-b.c[2]);
 const poly=(pts,fill,stroke)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=.5;g.stroke();}};
 const rim=dark?'#1b3b35':'#fff',glass=dark?'#59d9ae':PAL.teal,edge=dark?'rgba(143,245,207,.7)':'rgba(62,74,75,.55)';
 // ground hole marks
 if(o.holes&&t.holes.length){for(const [i,j] of t.holes){poly([Q(i,j,0),Q(i+1,j,0),Q(i+1,j+1,0),Q(i,j+1,0)],dark?'#0b1313':'#cfe3df',null);}}
 // visible side faces: normals (1,0)->(+x), (0,1)->(+y) rotated; pick by sign of view
 const faces=[[1,0],[0,1],[-1,0],[0,-1]];
 for(const {c} of arr){const [i,j,k]=c;const isfill=fillset.has(i+','+j+','+k);
  const top=!set.has(i+','+j+','+(k+1));
  for(const [nx,ny] of faces){ // normal in world
   const wx=nx*cs-ny*sn,wy=nx*sn+ny*cs; // rotated normal, visible if (wx+wy)>0 projection toward viewer(+x'+y')
   if(wx+wy<=0.0001)continue; if(set.has((i+nx)+','+(j+ny)+','+k))continue;
   let a,b;if(nx===1){a=[i+1,j];b=[i+1,j+1];}else if(nx===-1){a=[i,j+1];b=[i,j];}else if(ny===1){a=[i+1,j+1];b=[i,j+1];}else{a=[i,j];b=[i+1,j];}
   const f=(z)=>[Q(a[0],a[1],z),Q(b[0],b[1],z)];const lo=f(k),hi=f(k+1);
   const quad=(z0,z1,col)=>{const A=f(z0),B=f(z1);poly([A[0],A[1],B[1],B[0]],col,null);};
   if(isfill){quad(k,k+1,dark?'#16302b':'#9aa09e');}
   else{quad(k,k+1,glass);quad(k,k+0.12,rim);quad(k+0.88,k+1,rim);}
   g.strokeStyle=edge;g.lineWidth=.4;g.beginPath();g.moveTo(lo[0][0],lo[0][1]);g.lineTo(lo[1][0],lo[1][1]);g.lineTo(hi[1][0],hi[1][1]);g.lineTo(hi[0][0],hi[0][1]);g.closePath();g.stroke();}
  if(top)poly([Q(i,j,k+1),Q(i+1,j,k+1),Q(i+1,j+1,k+1),Q(i,j+1,k+1)],isfill?(dark?'#1d3f38':'#b7bcba'):rim,edge);}
 if(o.mark!=null&&o.upto){const c=cells[cells.length-1];const p=Q(c[0]+.5,c[1]+.5,c[2]+1);g.beginPath();g.arc(p[0],p[1],6,0,7);g.fillStyle=PAL.gold;g.fill();}
}
/* top-down grid drawer (plan) for small turtle demos */
function plan(cv,cells,o){o=o||{};const dpr=Math.min(2,window.devicePixelRatio||1);const W=cv.clientWidth,H=cv.clientHeight;if(cv.width!==W*dpr){cv.width=W*dpr;cv.height=H*dpr;}
 const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);if(!cells.length)return;
 const dark=document.body.classList.contains('dark');
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const c of cells){x0=Math.min(x0,c[0]);x1=Math.max(x1,c[0]);y0=Math.min(y0,c[1]);y1=Math.max(y1,c[1]);}
 x0=Math.min(x0,o.minx??x0);const s=Math.min((W-20)/(x1-x0+1),(H-20)/(y1-y0+1),o.maxs||40);const ox=(W-(x1-x0+1)*s)/2,oy=(H-(y1-y0+1)*s)/2;
 if(o.grid!==false){g.strokeStyle=dark?'#24433d':'#dfe5e3';g.lineWidth=1;for(let i=0;i<=x1-x0+1;i++){g.beginPath();g.moveTo(ox+i*s,oy);g.lineTo(ox+i*s,oy+(y1-y0+1)*s);g.stroke();}for(let j=0;j<=y1-y0+1;j++){g.beginPath();g.moveTo(ox,oy+j*s);g.lineTo(ox+(x1-x0+1)*s,oy+j*s);g.stroke();}}
 (o.extra||[]).forEach(c=>{g.fillStyle='rgba(255,215,94,.45)';g.fillRect(ox+(c[0]-x0)*s+1,oy+(y1-c[1])*s+1,s-2,s-2);});
 cells.forEach((c,n)=>{const last=n===cells.length-1;const lv=c[2];g.fillStyle=last?PAL.gold:(lv>0?PAL.mint:PAL.teal);g.fillRect(ox+(c[0]-x0)*s+1,oy+(y1-c[1])*s+1,s-2,s-2);if(o.num&&s>16){g.fillStyle='#fff';g.font='11px sans-serif';g.textAlign='center';g.fillText(n+1,ox+(c[0]-x0+.5)*s,oy+(y1-c[1]+.62)*s);}});
}
