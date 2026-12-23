const PROG=[[214,182,92],[118,176,96],[132,94,62],[150,162,178],[72,162,160],[146,112,196],[82,112,162],[236,230,214]];
const PNAMES=["R/P","C","L","S","H","X","M","K"];
function iso03(cv,t,o){o=o||{};const dpr=Math.min(2,window.devicePixelRatio||1);const W=cv.clientWidth||600,H=cv.clientHeight||400;if(cv.width!==W*dpr){cv.width=W*dpr;cv.height=H*dpr;}
 const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);const dark=document.body.classList.contains('dark');
 const yaw=(o.yaw||0)*Math.PI/180,cs=Math.cos(yaw),sn=Math.sin(yaw);
 let cells=o.terr?t.full:t.cells;if(o.upto!=null)cells=t.order.slice(0,o.upto);if(!cells.length)return;
 const HZ=0.75,set=new Set(cells.map(c=>c[0]+','+c[1]+','+c[2]));
 const P=(x,y,z)=>{const a=x*cs-y*sn,b=x*sn+y*cs;return [(a-b)*0.866,(a+b)*0.5-z*HZ];};
 let minx=1e9,maxx=-1e9,miny=1e9,maxy=-1e9;const ext=(x,y,z)=>{const p=P(x,y,z);minx=Math.min(minx,p[0]);maxx=Math.max(maxx,p[0]);miny=Math.min(miny,p[1]);maxy=Math.max(maxy,p[1]);};
 for(const c of cells){ext(c[0],c[1],c[2]);ext(c[0]+1,c[1]+1,c[2]+1);ext(c[0]+1,c[1],c[2]+1);ext(c[0],c[1]+1,c[2]);}
 if(o.silos&&t.silos)for(const s of t.silos){ext(s[0]+.5,s[1]+.5,s[3]);}
 const S=Math.min((W-24)/(maxx-minx||1),(H-24)/(maxy-miny||1),o.maxS||40);const ox=W/2-(minx+maxx)/2*S,oy=H/2-(miny+maxy)/2*S;
 const Q=(x,y,z)=>{const p=P(x,y,z);return [p[0]*S+ox,p[1]*S+oy];};
 const items=cells.map(c=>({k:'c',c,d:(c[0]+.5)*(cs+sn)+(c[1]+.5)*(cs-sn)*0+ (c[1]+.5)*(sn+cs)-0}));
 items.forEach(it=>{const x=it.c[0]+.5,y=it.c[1]+.5;it.d=(x*cs-y*sn)+(x*sn+y*cs);});
 if(o.silos&&t.silos)for(const s of t.silos){const x=s[0]+.5,y=s[1]+.5;items.push({k:'s',s,d:(x*cs-y*sn)+(x*sn+y*cs)-0.3});}
 items.sort((a,b)=>a.d-b.d||(a.k==='c'&&b.k==='c'?a.c[2]-b.c[2]:0));
 const poly=(pts,fill,stroke)=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=.4;g.stroke();}};
 const slab=dark?'#1b3b35':'#ffffff',edge=dark?'rgba(143,245,207,.6)':'rgba(62,74,75,.5)';
 const faces=[[1,0],[0,1],[-1,0],[0,-1]];
 for(const it of items){
  if(it.k==='s'){const [i,j,k,h]=it.s;const r=.42,cx=i+.5,cy=j+.5;const pts=[];for(let q=0;q<6;q++)pts.push([cx+r*Math.cos(Math.PI/3*q+Math.PI/6),cy+r*Math.sin(Math.PI/3*q+Math.PI/6)]);
   for(let q=0;q<6;q++){const a=pts[q],b=pts[(q+1)%6];const nx=(a[0]+b[0])/2-cx,ny=(a[1]+b[1])/2-cy;const wx=nx*cs-ny*sn,wy=nx*sn+ny*cs;if(wx+wy<=0)continue;poly([Q(a[0],a[1],0),Q(b[0],b[1],0),Q(b[0],b[1],h),Q(a[0],a[1],h)],'rgba(114,168,159,.45)',edge);}
   poly(pts.map(p=>Q(p[0],p[1],h)),'rgba(143,200,185,.9)',edge);continue;}
  const c=it.c,[i,j,k,tag]=c;const col=PROG[((tag%8)+8)%8];const top=!set.has(i+','+j+','+(k+1));
  for(const [nx,ny] of faces){const wx=nx*cs-ny*sn,wy=nx*sn+ny*cs;if(wx+wy<=0.0001)continue;if(set.has((i+nx)+','+(j+ny)+','+k))continue;
   let a,b;if(nx===1){a=[i+1,j];b=[i+1,j+1];}else if(nx===-1){a=[i,j+1];b=[i,j];}else if(ny===1){a=[i+1,j+1];b=[i,j+1];}else{a=[i,j];b=[i+1,j];}
   const quad=(z0,z1,fill)=>poly([Q(a[0],a[1],k+z0),Q(b[0],b[1],k+z0),Q(b[0],b[1],k+z1),Q(a[0],a[1],k+z1)],fill,null);
   quad(0,1,`rgba(${col[0]},${col[1]},${col[2]},${dark?.95:.78})`);quad(0,.1,slab);
   poly([Q(a[0],a[1],k),Q(b[0],b[1],k),Q(b[0],b[1],k+1),Q(a[0],a[1],k+1)],'rgba(0,0,0,0)',edge);}
  if(top)poly([Q(i,j,k+1),Q(i+1,j,k+1),Q(i+1,j+1,k+1),Q(i,j+1,k+1)],slab,edge);}
 if(o.pipes&&t.edges){g.lineWidth=Math.max(1.2,S*.1);g.strokeStyle='#E8742C';g.lineCap='round';const inSet=(p)=>o.upto==null||set.has(p[0]+','+p[1]+','+p[2])||true;
  for(const [a,b] of t.edges){if(!set.has(a[0]+','+a[1]+','+a[2])&&!set.has(b[0]+','+b[1]+','+b[2]))continue;const p=Q(a[0]+.5,a[1]+.5,a[2]+.55),q=Q(b[0]+.5,b[1]+.5,b[2]+.55);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();}}
 if(o.trusses&&t.trusses){g.lineWidth=Math.max(1,S*.09);g.strokeStyle=dark?'#fff':'#000';for(const [a,b] of t.trusses){const p=Q(a[0]+.5,a[1]+.5,a[2]+.4),q=Q(b[0]+.5,b[1]+.5,b[2]+.4);g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();}}
 if(o.mark&&o.upto){const c=cells[cells.length-1];const p=Q(c[0]+.5,c[1]+.5,c[2]+1);g.beginPath();g.arc(p[0],p[1],6,0,7);g.fillStyle='#FFD75E';g.fill();g.strokeStyle='#000';g.stroke();}
}
