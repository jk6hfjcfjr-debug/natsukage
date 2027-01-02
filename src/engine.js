'use strict';
const $=id=>document.getElementById(id);
const cv=$('c');let renderer;
try{renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch(e){$('go').textContent='このブラウザはWebGL2に対応していません';throw e}
renderer.autoClear=false;renderer.sortObjects=false;renderer.setClearColor(0,0);renderer.info.autoReset=false;
renderer.toneMapping=THREE.ACESFilmicToneMapping; /* affects loaded models only; the world shaders tone themselves */
const {sin,cos,abs,min,max,floor,sqrt,hypot,PI,atan2}=Math;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+rnd()*(b-a);
function hash(x,y){const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)}
function noise(x,y){const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(hash(i,j),hash(i+1,j),u),lerp(hash(i,j+1),hash(i+1,j+1),u),v)}
function fbm(x,y){let a=0,w=.5;for(let k=0;k<4;k++){a+=noise(x,y)*w;x*=2.03;y*=2.01;w*=.5}return a}
/* matrices (column major) */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const ident=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
const persp=(fov,asp,n,f)=>{const t=1/Math.tan(fov/2),o=new Float32Array(16);o[0]=t/asp;o[5]=t;o[10]=(f+n)/(n-f);o[11]=-1;o[14]=2*f*n/(n-f);return o};
const ortho=(s,n,f)=>{const o=ident();o[0]=1/s;o[5]=1/s;o[10]=-2/(f-n);o[14]=-(f+n)/(f-n);return o};
function lookDir(e,d){let[x,y,z]=d;const l=hypot(x,y,z);x/=l;y/=l;z/=l;let sx=-z,sz=x;const sl=hypot(sx,sz)||1;sx/=sl;sz/=sl;const ux=-sz*y,uy=sz*x-sx*z,uz=sx*y;
return new Float32Array([sx,ux,-x,0,0,uy,-y,0,sz,uz,-z,0,-(sx*e[0]+sz*e[2]),-(ux*e[0]+uy*e[1]+uz*e[2]),x*e[0]+y*e[1]+z*e[2],1])}
/* model: translate + yaw */
const trs=(x,y,z,a)=>{const c=cos(a),s=sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,x,y,z,1])};

/* ---------- geometry builder: pos3 nrm3 col3 uv2 mat1 ---------- */
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
let F=null;
class Geo{
 constructor(lod){this.v=[];this.lod=lod;this.k=[];this.shut=0} /* k: per triangle, 1 = face of a closed solid */
 vert(p,n,c,u,w,m){if(F){p=[F.x+p[0]*F.c+p[2]*F.s,F.y+p[1],F.z-p[0]*F.s+p[2]*F.c];n=[n[0]*F.c+n[2]*F.s,n[1],-n[0]*F.s+n[2]*F.c]}this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],u,w,m)}
 tri(a,b,c,col,m,uv,ns){let n;if(!ns){const ax=b[0]-a[0],ay=b[1]-a[1],az=b[2]-a[2],bx=c[0]-a[0],by=c[1]-a[1],bz=c[2]-a[2];n=[ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx];const l=hypot(...n)||1;n=n.map(v=>v/l)}
  this.k.push(this.shut);const u=uv||[[0,0],[1,0],[1,1]];[a,b,c].forEach((p,i)=>this.vert(p,ns?ns[i]:n,col,u[i][0],u[i][1],m))}
 quad(a,b,c,d,col,m=0,uv){const u=uv||[[0,0],[1,0],[1,1],[0,1]];this.tri(a,b,c,col,m,[u[0],u[1],u[2]]);this.tri(a,c,d,col,m,[u[0],u[2],u[3]])}
 /* box centred at x,z with base y; yaw a */
 box(x,y,z,w,h,d,col,m=0,a=0){if(this.lod){const s=[abs(w),abs(h),abs(d)].sort((p,q)=>p-q);if(s[1]<.12||s[0]<.016)return fineAt(x,z).box(x,y,z,w,h,d,col,m,a)}
  const c=cos(a),s=sin(a),P=(i,j,k)=>[x+i*w/2*c+k*d/2*s,y+j*h,z-i*w/2*s+k*d/2*c];col=typeof col=='number'?hex(col):col;
  const q=(p,r,t,u)=>this.quad(P(...p),P(...r),P(...t),P(...u),col,m);
  this.shut=w>0&&h>0&&d>0&&m!=35?1:0;q([-1,0,1],[1,0,1],[1,1,1],[-1,1,1]);q([1,0,-1],[-1,0,-1],[-1,1,-1],[1,1,-1]);q([1,0,1],[1,0,-1],[1,1,-1],[1,1,1]);q([-1,0,-1],[-1,0,1],[-1,1,1],[-1,1,-1]);q([-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]);q([-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1]);this.shut=0}
 /* tapered tube between two points */
 tube(a,b,r0,r1,col,m=0,n=7){if(this.lod){const r=max(r0,r1);if(r<=.06&&r>=.016)return fineAt(a[0],a[2]).tube(a,b,r0,r1,col,m,n)}
  col=typeof col=='number'?hex(col):col;let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];const l=hypot(...d)||1;d=d.map(v=>v/l);const up=abs(d[1])>.9?[1,0,0]:[0,1,0];
  let s=[d[1]*up[2]-d[2]*up[1],d[2]*up[0]-d[0]*up[2],d[0]*up[1]-d[1]*up[0]];const sl=hypot(...s);s=s.map(v=>v/sl);const t=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]];
  this.shut=max(r0,r1)<=.16?1:0; /* outward faces; a thin pole's open end is too small to look into */
  for(let i=0;i<n;i++){const N=k=>{const q=k/n*PI*2;return [s[0]*cos(q)+t[0]*sin(q),s[1]*cos(q)+t[1]*sin(q),s[2]*cos(q)+t[2]*sin(q)]},n0=N(i),n1=N(i+1),P=(o,r,v)=>[o[0]+v[0]*r,o[1]+v[1]*r,o[2]+v[2]*r];
   const A=P(a,r0,n0),B=P(a,r0,n1),C=P(b,r1,n1),D=P(b,r1,n0);this.tri(A,B,C,col,m,null,[n0,n1,n1]);this.tri(A,C,D,col,m,null,[n0,n1,n0])}this.shut=0}
 /* noisy ellipsoid (rocks, shrubs) */
 blob(x,y,z,rx,ry,rz,col,m=0,j=.3,n=8){col=typeof col=='number'?hex(col):col;const P=(i,k)=>{const u=i/n*PI*2,v=k/(n-2)*PI,q=1+(hash((i%n)*3.1+x,k*7.7+z)-.5)*j*2*(k>0&&k<n-2?1:0);return [x+cos(u)*sin(v)*rx*q,y-cos(v)*ry*q,z+sin(u)*sin(v)*rz*q]};
  this.shut=1;for(let i=0;i<n;i++)for(let k=0;k<n-2;k++){const sh=.85+hash(i+x,k+z)*.3,c2=col.map(v=>v*sh);this.tri(P(i,k),P(i,k+1),P(i+1,k+1),c2,m);this.tri(P(i,k),P(i+1,k+1),P(i+1,k),c2,m)}this.shut=0}
 mesh(){return mesh(new Float32Array(this.v))}
 /* for scenery the camera is never inside of: drawn with backface culling. A box only ever shows its outer
    faces; everything else (cards, roofs, paving, wide open tubes) gets a second, reversed copy so it looks as before. */
 solidMesh(){const v=this.v,more=[];this.k.forEach((shut,t)=>{if(!shut)for(const j of[0,2,1])for(let i=0,o=t*36+j*12;i<12;i++)more.push(v[o+i])});
  const d=new Float32Array(v.length+more.length);d.set(v);d.set(more,v.length);const m=mesh(d);m.mesh.material=solid_();return m}
}
let solidMat;const solid_=()=>solidMat||(solidMat=material(VS,FS,null,{side:THREE.FrontSide}));
/* every mesh is instanced (plain ones once, at the origin) so one shader serves all */
const ONE=new THREE.InstancedInterleavedBuffer(new Float32Array([0,0,0,0,1,1,0,0]),8),U={};
let worldMat;
const free=b=>b.onUpload(function(){this.array=null}); /* keep the phone's memory low */
function object(geo){const o=new THREE.Mesh(geo,worldMat||(worldMat=material(VS,FS)));o.frustumCulled=false;o.matrixAutoUpdate=o.matrixWorldAutoUpdate=false;return o}
function geometry(attrs,iv,count){const g=new THREE.InstancedBufferGeometry();for(const k in attrs)g.setAttribute(k,attrs[k]);
 g.setAttribute('iP',new THREE.InterleavedBufferAttribute(iv,4,0));g.setAttribute('iS',new THREE.InterleavedBufferAttribute(iv,4,4));g.instanceCount=count;return g}
/* smaller boxes inside a wide mesh: it is drawn when any one of them can be seen, so a chunk that only
   pokes a corner of its overall box into view is skipped. Costs no extra draw calls. */
function partsOf(mn,mx,each){const span=max(mx[0]-mn[0],mx[2]-mn[2]);if(span<16)return null;const S=max(10,span/5),cells=new Map();
 each((x0,y0,z0,x1,y1,z1)=>{const k=floor((x0+x1)/2/S)*4096+floor((z0+z1)/2/S);let b=cells.get(k);if(!b)cells.set(k,[x0,y0,z0,x1,y1,z1]);else{b[0]=min(b[0],x0);b[1]=min(b[1],y0);b[2]=min(b[2],z0);b[3]=max(b[3],x1);b[4]=max(b[4],y1);b[5]=max(b[5],z1)}});
 return[...cells.values()]}
function mesh(data){const b=new THREE.InterleavedBuffer(data,12),A=(n,o)=>new THREE.InterleavedBufferAttribute(b,n,o),
 attrs={position:A(3,0),aP:A(3,0),aN:A(3,3),aC:A(3,6),aU:A(2,9),aM:A(1,11)};
 let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let i=0;i<data.length;i+=12)for(let k=0;k<3;k++){mn[k]=min(mn[k],data[i+k]);mx[k]=max(mx[k],data[i+k])}
 const parts=partsOf(mn,mx,add=>{for(let i=0;i<data.length;i+=36){const A=k=>min(data[i+k],data[i+12+k],data[i+24+k]),B=k=>max(data[i+k],data[i+12+k],data[i+24+k]);add(A(0),A(1),A(2),B(0),B(1),B(2))}});
 free(b);const geo=geometry(attrs,ONE,1);return{parts,mn,mx,attrs,geo,mesh:object(geo),n:data.length/12,c:mn.map((v,k)=>(v+mx[k])/2),r:hypot(mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2])/2}}
/* instanced set: list of [x,y,z,rot,scale,tint] */
function instanced(base,list){const d=new Float32Array(list.length*8);list.forEach((p,i)=>d.set([p[0],p[1],p[2],p[3],p[4],p[5],hash(p[0],p[2])*6.28,0],i*8));
 const iv=new THREE.InstancedInterleavedBuffer(d,8);free(iv);const geo=geometry(base.attrs,iv,list.length);
 /* box round every placement: any turn of the prototype, its scale, and room for the wind to sway it */
 const r=max(...[base.mn,base.mx].flatMap(a=>[base.mn,base.mx].map(b=>hypot(a[0],b[2])))),mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];
 const boxes=list.map(p=>{const s=p[4],R=r*s+1;return[p[0]-R,p[1]+base.mn[1]*s-.5,p[2]-R,p[0]+R,p[1]+base.mx[1]*s+.5,p[2]+R]});
 for(const b of boxes)for(let k=0;k<3;k++){mn[k]=min(mn[k],b[k]);mx[k]=max(mx[k],b[k+3])}
 const parts=partsOf(mn,mx,add=>{for(const b of boxes)add(...b)});
 return{parts,mn,mx,geo,mesh:object(geo),n:base.n,count:list.length}}

/* ---------- shaders ---------- */
function material(vs,fs,extra,opt){const head='precision highp float;precision highp int;precision highp sampler2DShadow;\n';
 return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:head+vs,fragmentShader:head+fs,uniforms:extra?Object.assign(Object.create(null),U,extra):U,side:THREE.DoubleSide,...opt})}
const VS=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in vec2 aU;layout(location=4)in float aM;layout(location=5)in vec4 iP;layout(location=6)in vec4 iS;
uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform float uT,uWind;out vec3 vL,vW,vN,vC;out vec2 vU;flat out float vM;
void main(){float c=cos(iP.w),s=sin(iP.w);mat3 R=mat3(c,0.,-s,0.,1.,0.,s,0.,c);vec3 p=R*(aP*iS.x)+iP.xyz;vec3 n=R*aN;
vec4 w=modelMatrix*vec4(p,1.);n=mat3(modelMatrix)*n;
float sw=0.;int m=int(aM+.5);if(m==20||m==21||m==22)sw=clamp((aP.y-.6)*.022,0.,.28)*(m==22?1.8:1.);else if(m==12)sw=aU.y*.16;else if(m==14)sw=aU.y*.1;
if(sw>0.){float g=.6+.4*sin(uT*.37+w.x*.03+w.z*.04);float f=(sin(uT*1.6+w.x*.11+w.z*.13+iS.z)+.45*sin(uT*3.9+w.x*.7+w.z*.5+aP.y))*g;w.x+=f*sw*uWind;w.z+=f*sw*.5*uWind;}
if(m==20||m==21)w.y+=sin(uT*5.+w.x*3.+w.z*2.)*.012*uWind;
vL=aP;vW=w.xyz;vN=n;vC=aC*(iS.y);vU=aU;vM=aM;gl_Position=projectionMatrix*viewMatrix*w;}`;
const COMMON=`uniform vec3 uSun,uSunCol,uZen,uHor,uCam;uniform float uT,uFog,uCloud,uNight;
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=ns(p)*w;p=p*2.03+7.1;w*=.5;}return a;}
vec3 skyBase(vec3 d){float e=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(e,.45));float s=max(dot(d,uSun),0.);
c+=uSunCol*(pow(s,6.)*.18+pow(s,60.)*.3)*(1.-uCloud*.8);return c;}
vec3 tone(vec3 c){c=(c*(2.3*c+.04))/(c*(2.15*c+.6)+.12);return pow(clamp(c,0.,1.),vec3(1./1.9));}
vec3 fogged(vec3 c,vec3 w){vec3 v=w-uCam;float d=length(v);vec3 dir=v/d;float h=exp(-max(w.y,0.)*.022);float f=1.-exp(-d*uFog*(.35+.6*h*(.6+.8*ns(w.xz*.006+uT*.01))));
return mix(c,skyBase(normalize(vec3(dir.x,max(dir.y,.02),dir.z))),clamp(f,0.,1.));}`;
const FS=COMMON+`in vec3 vL,vW,vN,vC;in vec2 vU;flat in float vM;out vec4 o;
uniform sampler2DShadow uShadow;uniform mat4 uLight;uniform sampler2D uAtlas,uHeight,uBare;uniform mediump sampler2DArray uTex;uniform float uWet,uClip,uDepthOnly;uniform vec4 uLamp[4];
vec3 tn(vec2 uv,float l,float k){const float e=1./256.;float h=texture(uTex,vec3(uv,l)).a;return vec3(h-texture(uTex,vec3(uv+vec2(e,0),l)).a,0.,h-texture(uTex,vec3(uv+vec2(0,e),l)).a)*k;}
float shadow(vec3 n){vec4 q=uLight*vec4(vW+n*.1,1.);vec3 p=q.xyz/q.w*.5+.5;if(p.x<0.||p.x>1.||p.y<0.||p.y>1.||p.z>1.)return 1.;
float s=0.;float a=h21(gl_FragCoord.xy)*6.28;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
for(int i=0;i<6;i++){float r=sqrt((float(i)+.5)/6.),t=float(i)*2.4;s+=texture(uShadow,vec3(p.xy+R*vec2(cos(t),sin(t))*r*.0011,p.z-.0006));}
float edge=smoothstep(.4,.5,max(abs(p.x-.5),abs(p.y-.5)));return mix(s/6.,1.,edge);}
/* mountains shading the valley: march the height map toward the sun */
float hillShade(){if(uSun.y>.75)return 1.;float t=7.,k=1.;for(int i=0;i<11;i++){vec3 p=vW+uSun*t;float h=textureLod(uHeight,p.xz/1536.+.5,0.).r;k=min(k,clamp(1.+(p.y+1.-h)*14./t,0.,1.));t*=1.45;}return k;}
void main(){int m=int(vM+.5);bool indoor=m>=40;if(indoor)m-=40;
if(m>=20&&m<=23){float a=texture(uTex,vec3(vU,float(m-11)),-.6).a;if(a<.36)discard;}
if(m==35){vec2 p=vec2(vU.x/.11,vU.y/.22),w=max(fwidth(p),vec2(1e-3)),d=abs(fract(p+.5)-.5),t=vec2(.17,.1);
 vec2 k=mix(clamp((t*.5-d)/w+.5,0.,1.),t,smoothstep(.45,1.,w));if(max(k.x,k.y)<=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;}
if(uDepthOnly>.5){o=vec4(1);return;}
if(uClip>.5&&vW.y<-.02)discard;
vec3 n=normalize(vN);vec3 V=normalize(uCam-vW);bool leafy=(m>=20&&m<=22)||m==12||m==14;if((leafy||m==29||m==3||m==35)&&dot(n,V)<0.)n=-n;
vec3 c=vC;float spec=0.,gloss=20.,glow=0.,ao=1.,bump=0.,hgt=0.,forest=0.,muddy=0.;
vec3 an=abs(n);vec2 pw=an.y>.6?vW.xz:(an.x>an.z?vW.zy:vW.xy);
float dist=length(uCam-vW),near=1.-smoothstep(25.,90.,dist);
vec4 tx=vec4(.5);int L=-1;float sc=1.;
if(m==1){L=3;sc=.55;bump=.025;}else if(m==3){L=4;sc=.33;bump=.03;}else if(m==4){L=4;sc=.6;bump=.012;}else if(m==10){L=7;sc=.4;bump=.012;}
else if(m==11){L=6;sc=.16;bump=.22;}else if(m==17){L=8;sc=.8;bump=.05;}
if(L>=0){tx=texture(uTex,vec3(pw*sc,float(L)));vec3 a2=texture(uTex,vec3(pw.yx*sc*.23+.37,float(L))).rgb;c*=tx.rgb*2.*mix(vec3(1),a2*2.,.45);hgt=tx.a;ao=.72+.28*tx.a;}
if(m==1){spec=.08;}
else if(m==2){vec2 q=vec2(dot(vW.xz,normalize(vec2(n.z,-n.x)+1e-4)),vW.y*1.9)*.42;tx=texture(uTex,vec3(q,5.));c*=tx.rgb*2.*(.75+.5*fb(vW.xz*.45));hgt=tx.a;bump=.07;ao=.6+.4*tx.a;spec=.35;gloss=36.;
 c=mix(c,vec3(.12,.16,.05),smoothstep(.62,.8,fb(vW.xz*.8+3.))*.6);}
else if(m==3){c*=1.-.3*smoothstep(.55,.8,fb(vec2(pw.x*2.3,pw.y*.25)));}
else if(m==4){float r=smoothstep(.48,.7,fb(pw*2.1));c=mix(c,vec3(.34,.16,.07)*tx.r*2.,r*.75);spec=.5*(1.-r);gloss=40.;}
else if(m==5){
 vec4 g1=texture(uTex,vec3(vW.xz*.36,2.)),g2=texture(uTex,vec3(mat2(.8,.6,-.6,.8)*vW.xz*.067,2.));float mac=fb(vW.xz*.035),mac2=fb(vW.xz*.009+7.);
 forest=max(vU.y,0.);float mud=smoothstep(.25,.75,-vU.y);
 c*=vec3(.93,.9,.95)*mix(vec3(1),g1.rgb*2.,.75)*mix(vec3(1),g2.rgb*2.,.6)*(.7+.6*mac);c=mix(c,c*vec3(1.1,1.02,.8),smoothstep(.5,.72,mac2)*(1.-forest));
 float dw=clamp(vU.x+smoothstep(.6,.74,fb(vW.xz*.23))*.8+forest*.55,0.,1.);
 vec4 dt=texture(uTex,vec3(vW.xz*.4,1.));dw=smoothstep(.35,.65,dw+(dt.a-g1.a)*.35);
 c=mix(c,mix(vec3(.3,.23,.14),vec3(.17,.12,.07),forest)*dt.rgb*2.,dw);
 hgt=mix(g1.a,dt.a,dw);ao=.82+.18*hgt;n=normalize(n+mix(tn(vW.xz*.36,2.,.6),tn(vW.xz*.4,1.,1.3),dw)*near);
 /* trodden, weeded earth around homes and parking: grit, small stones, damp and dusty patches */
 float bare=texture(uBare,(vW.xz-vec2(-256.,-288.))/576.).r*(1.-forest);
 if(bare>.01){vec2 q=vW.xz;vec4 s1=texture(uTex,vec3(q*.47,1.)),s2=texture(uTex,vec3(mat2(.8,.6,-.6,.8)*q*1.37,1.));
  float big=fb(q*.23+5.),mid=fb(q*1.1),grit=ns(q*19.)*near+.5*(1.-near);
  vec3 soil=mix(vec3(.235,.175,.112),vec3(.39,.31,.21),smoothstep(.3,.72,big));
  soil*=(.72+.56*mid)*mix(vec3(1),s1.rgb*2.,.42)*(.84+.32*grit);
  soil*=1.-.3*smoothstep(.58,.76,fb(q*.41+31.));                      /* damp */
  soil=mix(soil,vec3(.44,.38,.29)*(.8+.4*ns(q*7.)),smoothstep(.72,.95,s2.a)*.5*near); /* pebbles */
  soil=mix(soil,vec3(.2,.19,.07),smoothstep(.6,.78,fb(q*2.3+17.))*(1.-smoothstep(.55,.95,bare))*.8); /* moss and seedlings at the fringe */
  float m1=smoothstep(.12,.7,bare+(mid-.5)*.5);
  c=mix(c,soil,m1);hgt=mix(hgt,s1.a*.5+s2.a*.5,m1);ao=mix(ao,.86+.14*s1.a,m1);n=normalize(n+(tn(q*.47,1.,1.5)+tn(mat2(.8,.6,-.6,.8)*q*1.37,1.,.8))*near*m1);bump=mix(bump,.02,m1);}
 /* planted paddies: dark, soft mud with clods, furrows and a wet sheen */
 if(mud>.01){vec2 q=vW.xz;vec4 s1=texture(uTex,vec3(q*.62,1.)),s2=texture(uTex,vec3(mat2(.8,.6,-.6,.8)*q*1.9,1.));
  float big=fb(q*.35+41.),clod=fb(q*2.6+fb(q*1.3)),low=smoothstep(.56,.36,fb(q*.9+13.)+(clod-.5)*.5);
  vec3 soil=mix(vec3(.105,.07,.04),vec3(.2,.14,.08),smoothstep(.3,.7,big));
  soil*=(.6+.8*clod)*mix(vec3(1),s1.rgb*2.,.4)*(.85+.3*s2.a);soil*=1.-.38*low;
  c=mix(c,soil,mud);hgt=mix(hgt,mix(clod*.8+s1.a*.35,.3,low),mud);ao=mix(ao,.72+.35*clod,mud);
  n=normalize(mix(n,normalize(vN+(tn(q*.62,1.,1.6)+tn(mat2(.8,.6,-.6,.8)*q*1.9,1.,.9))*(1.-low*.85)*near),mud));
  bump=mix(bump,.05*(1.-low),mud);muddy=mud*low;spec=mix(spec,.16+.75*low,mud);gloss=mix(gloss,16.+80.*low,mud);}
 float rk=smoothstep(.72,.52,n.y+(fb(vW.xz*.13)-.5)*.25);
 if(rk>0.){vec4 r1=texture(uTex,vec3((an.x>an.z?vW.zy:vW.xy)*.09,6.));c=mix(c,mix(vec3(.19,.16,.11),vec3(.09,.15,.05),smoothstep(.35,.65,fb(vW.xz*.4)))*r1.rgb*2.,rk);hgt=mix(hgt,r1.a,rk);bump=.1*rk;}}
else if(m==29){ /* dry stone wall: uv = metres along, height */
 tx=texture(uTex,vec3(vU*.42,15.));c*=tx.rgb*2.*(.8+.4*fb(vU*.5));hgt=tx.a;ao=.45+.55*tx.a;n=normalize(n+tn(vU*.42,15.,2.4)*near);
 c=mix(c,vec3(.09,.13,.035)*(tx.rgb*2.),smoothstep(.52,.72,fb(vU*vec2(.55,1.1)+9.))*.75);c*=1.-.3*smoothstep(.55,.8,fb(vec2(vU.x*2.6,vU.y*.3)));}
else if(m==36){ /* pool water: clear blue with moving light on the bottom */
 vec2 q=vW.xz*1.3;float t=uT*.5,w=ns(q+vec2(t,-t*.7)+ns(q*1.7-t)),w2=ns(q*2.3-vec2(t*.6,t));
 c*=.85+.3*w2;c+=vec3(.25,.4,.42)*pow(1.-abs(w-.5)*2.,7.);spec=.9;gloss=90.;n=normalize(n+vec3(w-.5,0.,w2-.5)*.18);}
else if(m==34){ /* schoolyard sand: fine grain, scuffs and the faint sweep of a rake */
 vec2 q=vW.xz;vec4 s1=texture(uTex,vec3(q*.9,1.));float big=fb(q*.09+2.),mid=fb(q*.8),grit=ns(q*24.)*near+.5*(1.-near);
 c*=(.86+.28*big)*(.9+.2*mid)*mix(vec3(1),s1.rgb*2.,.2)*(.88+.24*grit)*(1.+.035*sin(q.y*9.+fb(q*.5)*7.)*near);hgt=s1.a;n=normalize(n+tn(q*.9,1.,.5)*near);}
else if(m==33){ /* clipped hedge: dense small leaves, with darker hollows */
 vec3 an=abs(normalize(vN));vec2 q=an.y>.6?vW.xz:vec2(an.x>an.z?vW.z:vW.x,vW.y);
 tx=texture(uTex,vec3(q*1.6,16.));c*=tx.rgb*2.3*(.72+.56*ns(q*5.5))*(an.y>.6?vec3(.46,.54,.46):vec3(1));hgt=tx.a;ao=.5+.5*smoothstep(.15,.6,tx.a);
 n=normalize(n+tn(q*1.6,16.,2.6));}
else if(m==30){c*=(.4+.5*ns(vW.xz*1.5+vW.y*1.1)+.3*ns(vW.zx*.45+vW.y*.4))*vec3(.9,.95,.85);}
else if(m==7){glow=uNight*step(.35,h21(floor(vW.xz*.23)));spec=1.;gloss=90.;vec3 r=reflect(-V,n);vec3 env=r.y>0.?skyBase(normalize(r)):vec3(.05,.08,.04);c=mix(c*.35,env,.18+.6*pow(1.-max(dot(n,V),0.),3.));}
else if(m==8){glow=uNight;}
else if(m==9){ /* asphalt: aggregate, wheel wear, cracks, repairs */
 tx=texture(uTex,vec3(vW.xz*.55,0.));vec3 t2=texture(uTex,vec3(vW.xz*.071,0.)).rgb;c*=mix(vec3(1),tx.rgb*2.,.85)*mix(vec3(1),t2*2.,.35);hgt=tx.a;n=normalize(n+tn(vW.xz*.55,0.,.7)*near);
 float wheel=smoothstep(.22,0.,abs(abs(vU.x)-.48));c*=1.+wheel*.16*(.5+fb(vec2(vU.y*.2,vU.x)));
 vec2 pc=vec2(vU.y*.14,vU.x*1.3+2.);float patchv=step(.83,h21(floor(pc)))*step(abs(fract(pc.x)-.5),.3)*step(abs(fract(pc.y)-.5),.38);c=mix(c,c*.86,patchv);
 float cr=fb(vW.xz*.75+fb(vW.xz*2.6)*.6);float crack=smoothstep(.012,0.,abs(cr-.5))*smoothstep(.42,.65,fb(vW.xz*.09+4.));c*=1.-.55*crack*near;hgt-=crack*.6;
 float edge=smoothstep(.72,1.,abs(vU.x)+(fb(vW.xz*1.7)-.5)*.4);c=mix(c,vec3(.2,.17,.11)*tx.rgb*2.,edge*.7);
 c=mix(c,vec3(.12,.17,.05),edge*smoothstep(.6,.75,fb(vW.xz*3.1)));spec=.12+.2*wheel;gloss=18.;}
else if(m==16){ /* earth track: one band of trodden soil, ragged grassy edges */
 vec2 q=vW.xz;vec4 s1=texture(uTex,vec3(q*.47,1.)),s2=texture(uTex,vec3(mat2(.8,.6,-.6,.8)*q*1.37,1.));
 float big=fb(q*.23+5.),mid=fb(q*1.1),grit=ns(q*19.)*near+.5*(1.-near);
 vec3 soil=mix(vec3(.235,.175,.112),vec3(.39,.31,.21),smoothstep(.3,.72,big));
 soil*=(.72+.56*mid)*mix(vec3(1),s1.rgb*2.,.42)*(.84+.32*grit);
 soil=mix(soil,vec3(.44,.38,.29)*(.8+.4*ns(q*7.)),smoothstep(.72,.95,s2.a)*.5*near);
 float g=smoothstep(.62,.98,abs(vU.x)+(fb(q*1.7)-.5)*.7+(ns(q*6.)-.5)*.2);g*=1.-smoothstep(.15,.6,texture(uBare,(q-vec2(-256.,-288.))/576.).r);vec4 gg=texture(uTex,vec3(q*.45,2.));
 c=mix(soil,vec3(.17,.27,.07)*gg.rgb*2.,g);hgt=mix(s1.a*.5+s2.a*.5,gg.a,g);ao=.86+.14*s1.a;n=normalize(n+tn(q*.47,1.,1.3)*near);}
else if(m==13){vec4 t=texture(uAtlas,vU);c=pow(t.rgb,vec3(1.8))*vC;}
else if(m>=20&&m<=22){tx=texture(uTex,vec3(vU,float(m-11)));c*=tx.rgb*2.;c*=(.82+.36*ns(vW.xz*.9+vW.y*.7))*vec3(.7,.74,.7);}
else if(m==23){c*=texture(uTex,vec3(vU,12.)).rgb*2.;spec=.6;gloss=40.;}
else if(m==26){ /* brushed stainless */
 vec3 r=reflect(-V,n);vec3 env=r.y>0.?skyBase(normalize(r)):vec3(.07,.085,.05)*(uSunCol+.3);
 c*=.93+.1*ns(vec2(vL.x*2.,vL.y*90.))+.05*(ns(vL.xy*3.)-.5);c*=1.-.14*step(fract(vL.y*13.),.16)*step(vL.y,1.57);c=mix(c,env,.16+.45*pow(1.-max(dot(n,V),0.),3.));spec=.9;gloss=55.;
 c=mix(c,c*vec3(.72,.62,.5),smoothstep(1.5,.9,vL.y)*(.5+.6*ns(vL.xy*vec2(3.,9.))));}
else if(m==27){ /* seat moquette */
 vec2 q=vec2(vL.x,vL.y+vL.z);c*=.82+.36*ns(q*55.)*(1.-smoothstep(3.,12.,dist))+.18*smoothstep(3.,12.,dist);c*=.88+.24*fb(q*6.);}
else if(m==25){c*=.95+.1*fb(vec2(vL.x*5.,(vL.y+vL.z)*5.));}
else if(m==24){c*=.86+.22*ns(vL.xz*38.)+.14*(fb(vL.xz*2.3)-.5);c*=1.-.14*smoothstep(.55,.75,fb(vL.xz*vec2(.8,3.)));}
else if(m==15){vec2 q=vec2(vL.x+vL.z,vL.y);c*=.95+.08*fb(q*3.)-.1*smoothstep(.62,.8,fb(vec2(q.x*5.,q.y*.7)));spec=.35;gloss=50.;vec3 r=reflect(-V,n);vec3 env=r.y>0.?skyBase(normalize(r)):vec3(.07,.085,.05);c=mix(c,env,.05+.3*pow(1.-max(dot(n,V),0.),4.));}
else if(m==28){glow=uNight*.75;spec=1.;gloss=90.;vec3 r=reflect(-V,n);vec3 env=r.y>0.?skyBase(normalize(r)):vec3(.05,.08,.04);c=mix(c*.35,env,.14+.6*pow(1.-max(dot(n,V),0.),3.));}
else if(m==18){tx=texture(uTex,vec3(vU,13.));c*=tx.rgb*2.*(.85+.3*fb(vW.xz*.8));ao=.8+.2*tx.a;n=normalize(n+tn(vU,13.,1.6)*near);spec=.15;}
else if(m==19){tx=texture(uTex,vec3(vW.xz*.55,14.));c*=tx.rgb*2.;ao=.5+.5*tx.a;n=normalize(n+tn(vW.xz*.55,14.,2.2)*near);spec=.12;}
if(m==10||m==3||m==1)c*=1.-.18*smoothstep(.55,.8,fb(vec2(pw.x*3.5,pw.y*.3)))*step(an.y,.5);
if(m==11)c=mix(c,vec3(.1,.17,.04)*(tx.rgb*2.),smoothstep(.55,.9,n.y+tx.a*.2-.1)*smoothstep(.38,.62,fb(vW.xz*.6)));
if(m==12)c*=.4+.95*vU.y;
/* screen-space bump from the height channel */
if(bump>0.&&near>0.){vec3 dx=dFdx(vW),dy=dFdy(vW);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(hgt)*r1+dFdy(hgt)*r2);vec3 nb=normalize(abs(det)*n-g*bump*near);if(abs(det)>1e-9)n=nb;}
float wet=uWet*(leafy?.3:1.);c*=1.-.36*wet;
float puddle=0.;if(wet>0.&&vN.y>.95&&(m==9||m==16||m==3))puddle=wet*smoothstep(.52,.6,fb(vW.xz*.31)+(m==9?smoothstep(.2,0.,abs(abs(vU.x)-.48))*.1:0.));
n=normalize(mix(n,vec3(0,1,0),puddle));
float nl=max(dot(n,uSun),0.);if(leafy)nl=.3+.55*abs(dot(n,uSun))+.65*pow(max(dot(-V,uSun),0.),4.);
float sh=nl>0.?shadow(normalize(vN))*hillShade():0.;
/* drifting cloud shadows */
sh*=1.-.6*smoothstep(.55,.75,fb(vW.xz*.006+vec2(uT*.012,uT*.004)))*(1.-uCloud);sh*=1.-uCloud*.85;
/* komorebi under the trees */
if(forest>.05){float d=smoothstep(.45,.68,fb(vW.xz*.9+sin(uT*.8+vW.x*.3)*.12));sh*=mix(1.,.12+1.25*d,forest);ao*=1.-.3*forest;}
vec3 amb=mix(vec3(.17,.14,.09),uZen*.78+uHor*.3,n.y*.5+.5);
vec3 col=c*(uSunCol*nl*sh*1.45+amb*.82*ao);
for(int i=0;i<4;i++){vec3 l=uLamp[i].xyz-vW;float d=length(l);col+=c*vec3(1.,.66,.34)*uLamp[i].w*max(dot(n,l/d),.15)/(1.+d*d*.12);}
if(indoor)col+=c*mix(vec3(.2,.185,.16),vec3(.46,.35,.22),uNight)*(.8+.2*max(n.y,0.)+.16*abs(n.z));
vec3 H=normalize(uSun+V);col+=uSunCol*sh*pow(max(dot(n,H),0.),gloss)*(spec*(.5+tx.r)+wet*.45);
/* standing film of water in the hollows of the mud mirrors a little sky */
if(muddy>0.){vec3 r=reflect(-V,n);col=mix(col,skyBase(normalize(vec3(r.x,abs(r.y),r.z))),muddy*(.05+.5*pow(1.-max(dot(n,V),0.),4.)));}
if(wet>0.){vec3 r=reflect(-V,n);float fr=.04+.96*pow(1.-max(dot(n,V),0.),4.);col=mix(col,skyBase(normalize(vec3(r.x,abs(r.y),r.z))),clamp(puddle*(.25+fr)+wet*fr*.2,0.,.85));}
col=mix(col,vec3(1.3,.82,.4)*(m==8?1.6:.8),glow);
if(m==6)col=mix(col,c*1.15,.45+.45*uNight);
if(m==24||m==25||m==27){ /* train interior: window daylight by day, lamps at night */
 float ao=mix(.62,1.,smoothstep(0.,.55,vL.y-1.12))*(1.-.22*smoothstep(1.2,1.42,abs(vL.z))*step(vL.y,1.95));
 float sk=dot(uHor*.6+uZen*.4,vec3(.333))*(1.-uCloud*.25);
 vec3 day=c*(uSunCol*nl*sh*1.05+vec3(1.,.95,.86)*sk*(.4+.07*n.y+.13*abs(n.z)+.05*abs(n.x)))*ao;col=mix(day,col*ao,uNight);
 col+=c*vec3(1.,.95,.84)*uNight*(.22+.08*max(-n.y,0.)+.05*max(n.y,0.))*ao;
 if(m==24){vec3 r=reflect(-V,n);float fr=.04+.96*pow(1.-max(dot(n,V),0.),5.);vec3 env=mix(uHor*.55,vec3(.9,.86,.74)*smoothstep(.3,.08,abs(abs(vL.z)-.55)),uNight);col=mix(col,env,fr*.55);}}
o=vec4(tone(fogged(col,vW)),1.);}`;
const SKYVS=`out vec2 v;void main(){v=vec2((gl_VertexID<<1&2),(gl_VertexID&2))*2.-1.;gl_Position=vec4(v,.9999,1.);}`;
const SKYFS=COMMON+`in vec2 v;out vec4 o;uniform mat4 uInv;uniform float uRainbow;
void main(){vec4 p=uInv*vec4(v,1.,1.);vec3 d=normalize(p.xyz/p.w-uCam);vec3 c=skyBase(d);
if(uNight>.01&&d.y>0.){vec2 q=vec2(atan(d.x,d.z)*180.,d.y*260.);float s=step(.994,h21(floor(q)))*smoothstep(.4,0.,length(fract(q)-.5));c+=s*uNight*(1.-uCloud)*(.6+.4*sin(uT*2.+q.x));
 vec3 md=normalize(vec3(-.4,.5,-.6));float mm=dot(d,md);c+=uNight*(1.-uCloud*.9)*(smoothstep(.9996,.99975,mm)*vec3(.9,.93,.85)+pow(max(mm,0.),300.)*.15);}
if(d.y>0.){vec2 q=d.xz/(d.y+.12);vec2 w=q*.9+vec2(uT*.006,uT*.002);float n=fb(w+fb(w*2.3)*.7)+.3*fb(w*4.);
 float cov=mix(.78,.28,uCloud);float a=smoothstep(cov,cov+.28,n)*smoothstep(0.,.12,d.y);
 float lit=clamp((n-fb(w+uSun.xz*.14+fb(w*2.3)*.7)-.3*fb(w*4.))*3.+.45,0.,1.);
 vec3 cc=mix(uZen*.6+uHor*.45,uHor*.6+uSunCol*.95,lit);cc*=1.-uCloud*.35;c=mix(c,cc,a*.95);}
c+=uSunCol*smoothstep(.99955,.9998,dot(d,uSun))*6.*(1.-uCloud);
if(uRainbow>0.){float a=acos(dot(d,-normalize(vec3(uSun.x,uSun.y,uSun.z))));float x=(a-.69)/.07;if(x>0.&&x<1.&&d.y>0.){vec3 rb=clamp(abs(fract(vec3(.75*(1.-x))+vec3(0,.667,.333))*6.-3.)-1.,0.,1.);c+=rb*.16*uRainbow*sin(x*3.14);}}
c=mix(c,uHor,smoothstep(.12,0.,d.y)*min(uFog*220.,1.));o=vec4(tone(c),1.);}`;
/* water: reflection of the world at y=0 plus ripples */
const WFS=COMMON+`in vec3 vW,vN,vC;in vec2 vU;flat in float vM;out vec4 o;uniform sampler2D uRef;uniform vec2 uRes;uniform float uRain,uWind;
void main(){vec2 p=vW.xz;int m=int(vM+.5);float flow=m==1?1.:0.;bool fall=m==2,paddy=m==3;
if(fall){float n=fb(vec2(vU.x*22.,vU.y*3.+uT*2.6))+.5*fb(vec2(vU.x*60.,vU.y*9.+uT*5.));vec3 c=mix(vec3(.12,.25,.27),vec3(.9,.95,.98),smoothstep(.55,1.,n))*(uSunCol*.5+uZen*.6+.1);o=vec4(tone(fogged(c,vW)),.93);return;}
vec2 f=vec2(0.,-uT*1.1)*flow;float e=.15;
#define W(q) (ns((q)*1.3+f+uT*vec2(.25,.1))+.5*ns((q)*3.1+f*1.7-uT*vec2(.2,.3)))
float a=(.025+.07*flow)*(.5+uWind*.5);vec2 g=vec2(W(p+vec2(e,0))-W(p-vec2(e,0)),W(p+vec2(0,e))-W(p-vec2(0,e)))*a/e*.5;
if(uRain>0.){vec2 q=p*2.2;vec2 i=floor(q);float t=fract(uT*1.3+h21(i));vec2 d=fract(q)-.5-(vec2(h21(i+3.),h21(i+7.))-.5)*.5;float r=length(d);g+=normalize(d+1e-4)*sin((r-t*.45)*40.)*smoothstep(.07,0.,abs(r-t*.45))*(1.-t)*.35*uRain;}
vec3 n=normalize(vec3(-g.x,1.,-g.y));vec3 V=normalize(uCam-vW);float fr=.05+.95*pow(1.-max(dot(n,V),0.),3.);
vec3 r=reflect(-V,n);vec3 refl;
if(abs(vW.y)<1.&&!paddy){refl=texture(uRef,gl_FragCoord.xy/uRes+n.xz*.12).rgb;refl=pow(refl,vec3(1.9))*1.1;}
else refl=mix(skyBase(normalize(vec3(r.x,abs(r.y),r.z))),vec3(.04,.09,.04),smoothstep(.5,.15,r.y));
vec3 deep=(flow>0.?vec3(.015,.09,.085):vec3(.06,.055,.025))*(uSunCol*.6+uZen*.8);
vec3 base=tone(fogged(deep,vW));vec3 rc=fogged(refl,vW);if(paddy)base=tone(fogged(vec3(.035,.045,.035)*(uSunCol*.6+uZen*.8)+uZen*.2,vW));
vec3 col=mix(base,tone(rc),clamp(paddy?fr*1.3+.4:fr*1.1+.12,0.,1.));
col+=tone(uSunCol*pow(max(dot(r,uSun),0.),250.)*3.*(1.-uCloud));
if(flow>0.){float foam=smoothstep(.72,.9,fb(vec2(p.x*1.4,p.y*.5+uT*.9)))*smoothstep(.55,1.,abs(vU.x-.5)*2.);col=mix(col,tone(uSunCol*.6+uZen*.5),foam*.7);}
o=vec4(col,flow>0.?clamp(.55+fr+fogged(vec3(0),vW).r,0.,.96):.88);}`;
/* rain streaks / spray / fireflies */
const PVS=`layout(location=0)in vec3 a;uniform mat4 viewMatrix,projectionMatrix;uniform vec3 uCam;uniform float uT,uKind;uniform vec3 uAt;out float va;
void main(){vec3 p;va=1.;
if(uKind<.5){int k=gl_VertexID&1;vec3 s=a;vec3 q=vec3(s.x*40.,s.y*20.-uT*14.,s.z*40.);p=mod(q-uCam*vec3(1,1,1)+vec3(20,10,20),vec3(40,20,40))-vec3(20,10,20)+uCam;p.y+=float(k)*.5;va=.4;}
else if(uKind<1.5){float t=fract(uT*.8+a.y);p=uAt+vec3((a.x-.5)*14.+(a.z-.5)*t*5.,sin(t*3.14)*3.*a.z,(a.z-.5)*3.+t*4.);va=(1.-t)*.6;}
else{p=uCam+vec3((a.x-.5)*40.,0.,(a.z-.5)*40.);p.y=uAt.y+.4+a.y*1.8+sin(uT*.8+a.x*40.)*.3;p.x+=sin(uT*.4+a.z*30.);va=max(0.,sin(uT*2.+a.y*50.));}
gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=clamp((uKind<1.5?60.:40.)/gl_Position.w,1.,12.);}`;
const PFS=`in float va;out vec4 o;uniform float uKind;void main(){if(uKind>.5&&length(gl_PointCoord-.5)>.5)discard;o=uKind<.5?vec4(.7,.76,.82,va*.6):uKind<1.5?vec4(.95,.98,1.,va):vec4(.8,1.,.35,va);}`;
