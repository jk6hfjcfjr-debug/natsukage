/* ---------- where people live the ground is bare: weeded yards, gaps people walk through, places cars stand ---------- */
const BARE={x0:-256,z0:-288,w:576,n:1152,a:null};
const bareAt=(x,z)=>{const i=floor((x-BARE.x0)*BARE.n/BARE.w),j=floor((z-BARE.z0)*BARE.n/BARE.w);return BARE.a&&i>=0&&j>=0&&i<BARE.n&&j<BARE.n?BARE.a[j*BARE.n+i]/255:0};
function buildBare(){const N=BARE.n,s=BARE.w/N,a=BARE.a=new Uint8Array(N*N);
 /* paint everything with sd(x,z)<0, with a ragged soft edge; R bounds the shape */
 const paint=(cx,cz,R,sd,k=1)=>{R+=1.6;for(let j=max(0,floor((cz-R-BARE.z0)/s));j<min(N,(cz+R-BARE.z0)/s);j++)for(let i=max(0,floor((cx-R-BARE.x0)/s));i<min(N,(cx+R-BARE.x0)/s);i++){const x=BARE.x0+(i+.5)*s,z=BARE.z0+(j+.5)*s,d=sd(x,z);if(d>1.4)continue;
   const v=255*k*smooth(1,-.5,d+(noise(x*.8,z*.8)-.5)*1.6+(noise(x*2.7+5,z*2.7)-.5)*.7);if(v>a[j*N+i])a[j*N+i]=v}};
 const box=(x,z,ang,hw,hd,k)=>{const c=cos(ang),sn=sin(ang);paint(x,z,hypot(hw,hd),(px,pz)=>{const dx=px-x,dz=pz-z,u=abs(dx*c-dz*sn)-hw,v=abs(dx*sn+dz*c)-hd;return hypot(max(u,0),max(v,0))+min(max(u,v),0)},k)};
 const path=(ax,az,bx,bz,r,k)=>{const ex=bx-ax,ez=bz-az,l2=ex*ex+ez*ez||1;paint((ax+bx)/2,(az+bz)/2,hypot(ex,ez)/2+r,(x,z)=>{const t=clamp(((x-ax)*ex+(z-az)*ez)/l2,0,1);return hypot(x-ax-ex*t,z-az-ez*t)-r},k)};
 for(const L of lots){box(L.x,L.z,L.a,L.hw+.5,L.hd+.7);box(L.x,L.z,L.a,L.w/2+1.3,L.d/2+1.3)}
 /* the ways between neighbouring houses */
 for(let i=0;i<lots.length;i++)for(let j=i+1;j<lots.length;j++){const p=lots[i],q=lots[j],d=hypot(p.x-q.x,p.z-q.z);if(d<(p.hw+q.hw)+7&&abs(p.y-q.y)<.6)path(p.x,p.z,q.x,q.z,2.6)}
 for(const k in FAC){const[x,z,ang,hw,hd]=FAC[k];box(x,z,ang,hw+.8,hd+.8)}
 for(const v of vehicles){const T=VEH[v.type];box(v.x,v.z,v.a,T.hw+1.1,T.hl+1.3)}
 for(const p of[PARK,...parked])box(p[0],p[1],p[2]+PI/2,2,3.2)}
