/* ---------- visibility: what a given camera can see ----------
   Render-side only. Nothing here reads or writes game state (simulation, collision, interaction),
   and it takes the camera as an argument, so every client in a shared world culls for its own view
   and hidden things keep living as usual.
   frustum: axis-aligned boxes against the six planes.
   occlusion: solid house bodies and hills drawn into a tiny depth buffer on the CPU, then boxes are
   tested against it in the same frame (no GPU queries, so nothing pops in a frame late). */
const occluders=[];
/* a solid, see-nothing-through block, in the frame of the current raise(); shrunk so it never over-hides */
function occluder(x,y,z,w,h,d){const[wx,wz]=toW(x,z),o={x:wx,z:wz,y0:y+(F?F.y:0)+.1,y1:y+(F?F.y:0)+h-.1,c:F?F.c:1,s:F?F.s:0,hw:w/2-.2,hd:d/2-.2};if(o.hw>.3&&o.hd>.3)occluders.push(o)}

/* hills: a 12 m grid lying at or below the real ground, kept only where the land actually rises */
const HC=12,HN=81,HH=new Float32Array(HN*HN),hillCells=[];
function buildOccluders(){for(let j=0;j<HN;j++)for(let i=0;i<HN;i++){let m=1e9;const x=i*HC-480,z=j*HC-480;for(let v=-HC;v<=HC;v+=2)for(let u=-HC;u<=HC;u+=2)m=min(m,ground(x+u,z+v));HH[j*HN+i]=m-.3}
 for(let j=0;j<HN-1;j++)for(let i=0;i<HN-1;i++){const h=[HH[j*HN+i],HH[j*HN+i+1],HH[(j+1)*HN+i+1],HH[(j+1)*HN+i]];if(max(...h)>2.5)hillCells.push({x:i*HC-480,z:j*HC-480,h})}}

const Viewer=(()=>{
 const NEAR=.6,cull={frustum:true,occlusion:true,parts:true,stats:{tested:0,outside:0,hidden:0}};
 let M,P,W=0,H=0,D=new Float32Array(1),useOcc=false,eye;
 /* clip-space points; w is kept for depth (1/w is linear across the screen) */
 const clip=(x,y,z)=>[M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[3]*x+M[7]*y+M[11]*z+M[15]];
 function tri(a,b,c){const ax=a[0],ay=a[1],bx=b[0],by=b[1],cx=c[0],cy=c[1];let area=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(abs(area)<1e-3)return;
  const x0=max(0,floor(min(ax,bx,cx))),x1=min(W-1,floor(max(ax,bx,cx))),y0=max(0,floor(min(ay,by,cy))),y1=min(H-1,floor(max(ay,by,cy))),k=1/area;
  for(let y=y0;y<=y1;y++){const py=y+.5;for(let x=x0;x<=x1;x++){const px=x+.5,u=((bx-px)*(cy-py)-(by-py)*(cx-px))*k,v=((cx-px)*(ay-py)-(cy-py)*(ax-px))*k,w=1-u-v;if(u<0||v<0||w<0)continue;
    const d=u*a[2]+v*b[2]+w*c[2],i=y*W+x;if(d>D[i])D[i]=d}}}
 /* world polygon: clip against the near distance, project, fan */
 function poly(pts){const q=pts.map(p=>clip(p[0],p[1],p[2])),o=[];for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],ia=a[2]>NEAR,ib=b[2]>NEAR;if(ia)o.push(a);if(ia!=ib){const t=(NEAR-a[2])/(b[2]-a[2]);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,NEAR])}}
  if(o.length<3)return;const s=o.map(p=>[(p[0]/p[2]*.5+.5)*W,(p[1]/p[2]*.5+.5)*H,1/p[2]]);for(let i=1;i<s.length-1;i++)tri(s[0],s[i],s[i+1])}
 const outside=(x0,y0,z0,x1,y1,z1)=>{for(const p of P)if(p[0]*(p[0]>0?x1:x0)+p[1]*(p[1]>0?y1:y0)+p[2]*(p[2]>0?z1:z0)+p[3]<0)return true;return false};
 function drawOccluders(){D.fill(0);const[ex,ey,ez]=eye;
  for(const o of occluders){const dx=o.x-ex,dz=o.z-ez;if(dx*dx+dz*dz>150*150)continue;const r=o.hw+o.hd;if(outside(o.x-r,o.y0,o.z-r,o.x+r,o.y1,o.z+r))continue;
   /* camera in the block's own frame: only the faces turned toward it are drawn */
   const u=-dx*o.c+dz*o.s,v=-dx*o.s-dz*o.c;if(abs(u)<o.hw+.6&&abs(v)<o.hd+.6&&ey>o.y0-.6&&ey<o.y1+.6)continue;
   const p=(i,y,k)=>[o.x+i*o.hw*o.c+k*o.hd*o.s,y,o.z-i*o.hw*o.s+k*o.hd*o.c],face=(a,b,c,d)=>poly([a,b,c,d]);
   for(const i of[-1,1])if(u*i>o.hw)face(p(i,o.y0,-1),p(i,o.y0,1),p(i,o.y1,1),p(i,o.y1,-1));
   for(const k of[-1,1])if(v*k>o.hd)face(p(-1,o.y0,k),p(1,o.y0,k),p(1,o.y1,k),p(-1,o.y1,k));
   if(ey>o.y1)face(p(-1,o.y1,-1),p(1,o.y1,-1),p(1,o.y1,1),p(-1,o.y1,1))}
  for(const c of hillCells){const dx=c.x+HC/2-ex,dz=c.z+HC/2-ez;if(dx*dx+dz*dz>260*260)continue;const h=c.h,x=c.x,z=c.z;if(outside(x,min(...h),z,x+HC,max(...h),z+HC))continue;
   const a=[x,h[0],z],b=[x+HC,h[1],z],d=[x+HC,h[2],z+HC],e=[x,h[3],z+HC];poly([a,b,d]);poly([a,d,e])}}
 /* true when every pixel the box could touch already has something nearer */
 function covered(x0,y0,z0,x1,y1,z1){let l=1e9,r=-1e9,b=1e9,t=-1e9,near=0;
  for(let k=0;k<8;k++){const q=clip(k&1?x1:x0,k&2?y1:y0,k&4?z1:z0);if(q[2]<=NEAR)return false;const i=1/q[2],x=(q[0]*i*.5+.5)*W,y=(q[1]*i*.5+.5)*H;if(x<l)l=x;if(x>r)r=x;if(y<b)b=y;if(y>t)t=y;if(i>near)near=i}
  const X0=max(0,floor(l)-1),X1=min(W-1,floor(r)+1),Y0=max(0,floor(b)-1),Y1=min(H-1,floor(t)+1);if(X0>X1||Y0>Y1)return false;near*=1.002;
  for(let y=Y0;y<=Y1;y++)for(let x=X0,i=y*W+X0;x<=X1;x++,i++)if(D[i]<=near)return false;return true}
 /* set up for one camera. occlude: only for the view the player actually sees (never shadows or mirrors) */
 cull.begin=(vp,planeSet,camPos,occlude,aspect)=>{M=vp;P=planeSet;eye=camPos;useOcc=occlude&&cull.occlusion;
  if(useOcc){const w=aspect<1?112:200,h=clamp(Math.round(w/aspect),64,240);if(w!=W||h!=H){W=w;H=h;D=new Float32Array(W*H)}cull.stats.tested=cull.stats.outside=cull.stats.hidden=0;drawOccluders()}};
 cull.box=(x0,y0,z0,x1,y1,z1)=>{const count=useOcc;if(count)cull.stats.tested++;
  if(cull.frustum&&outside(x0,y0,z0,x1,y1,z1)){if(count)cull.stats.outside++;return false}
  if(useOcc&&covered(x0,y0,z0,x1,y1,z1)){cull.stats.hidden++;return false}return true};
 /* anything built by mesh()/instanced() */
 cull.see=m=>{if(!cull.box(m.mn[0],m.mn[1],m.mn[2],m.mx[0],m.mx[1],m.mx[2]))return false;if(!m.parts||!cull.parts)return true;
  for(const b of m.parts){if(cull.frustum&&outside(...b))continue;if(useOcc&&covered(...b))continue;return true}if(useOcc)cull.stats.hidden++;return false};
 /* moving things (vehicles, trains, later other players): a centre and a reach */
 cull.sphere=(x,y,z,r)=>cull.box(x-r,y-r,z-r,x+r,y+r,z+r);
 return cull})();
