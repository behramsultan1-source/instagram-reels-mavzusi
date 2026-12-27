import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';
import {Font} from 'three/addons/loaders/FontLoader.js';
import {TTFLoader} from 'three/addons/loaders/TTFLoader.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),PI=Math.PI;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),seg=(t,a,b)=>cl((t-a)/(b-a));
const io=x=>x*x*(3-2*x),out=x=>1-Math.pow(1-x,4),back=x=>x<=0?0:x>=1?1:1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2),mix=(a,b,x)=>a+(b-a)*x;
let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
await document.fonts.load('40px IB');await document.fonts.load('40px IE');
const font=new Font(await new TTFLoader().loadAsync('Inter-Black.otf'));
const q=new URLSearchParams(location.search),S=+(q.get('s')||1);
const r=new THREE.WebGLRenderer({canvas:document.getElementById('c'),preserveDrawingBuffer:true});
r.setPixelRatio(S);r.setSize(1080,1920,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.22;
// studio environment: softboxes
const pm=new THREE.PMREMGenerator(r);
function env(warm,cool){const s=new THREE.Scene();s.background=new THREE.Color(0x05070b);
 const p=(c,i,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 p(warm,9,3,7,-6,2,3);p(cool,6,2,8,6,1,2);p(0xffffff,5,6,2,0,7,2);p(cool,2,8,1,0,-5,5);return pm.fromScene(s,.03).texture}
const E1=env(0xffb070,0x5fa8ff);
const std=(c,ro=.5,me=0,x={})=>new THREE.MeshStandardMaterial({color:c,roughness:ro,metalness:me,...x});
const glow=(c,i)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i)});
const mesh=(g,m,x=0,y=0,z=0,p)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p&&p.add(o);return o};
const box=(w,h,d,ra=.05)=>new RoundedBoxGeometry(w,h,d,4,ra);
function txt(s,size,m,depth=.22){const g=new TextGeometry(s,{font,size,depth:size*depth,curveSegments:8,bevelEnabled:true,bevelThickness:size*.035,bevelSize:size*.02,bevelSegments:3});g.center();return mesh(g,m)}
function noiseTex(w,h,base,amp,rep,streak=1){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);
 for(let j=0;j<h;j++){let v=0;for(let i=0;i<w;i++){if(i%streak==0)v=(R()-.5)*amp;const k=(j*w+i)*4;for(let n=0;n<3;n++)d.data[k+n]=base+v;d.data[k+3]=255}}x.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=1000;t.repeat.set(rep,rep);return t}
const plaster=noiseTex(256,256,128,90,5),brush=noiseTex(512,128,150,80,2,40);
const dotTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.3,'#fff8');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
function pts(n,size,color,op){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const p=new THREE.Points(g,new THREE.PointsMaterial({fog:false,size,color,map:dotTex,transparent:true,opacity:op,depthWrite:false,blending:THREE.AdditiveBlending}));p.frustumCulled=false;p.seed=[...Array(n)].map(()=>[R(),R(),R(),R()]);
 p.upd=f=>{const a=g.attributes.position;p.seed.forEach((s,i)=>{const v=f(s,i);a.setXYZ(i,v[0],v[1],v[2])});a.needsUpdate=true};return p}
const halo=(c,s,op)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:dotTex,color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false}));m.scale.setScalar(s);return m};
function base(bg,fog){const s=new THREE.Scene();s.background=new THREE.Color(bg);s.fog=new THREE.Fog(bg,fog[0],fog[1]);s.environment=E1;s.environmentIntensity=.42;s.cam=new THREE.PerspectiveCamera(45,1080/1920,.05,100);return s}
function spot(s,c,i,x,y,z,tx,ty,tz,an=.6,sh=true){const l=new THREE.SpotLight(c,i*.36,0,an,.7,1.6);l.position.set(x,y,z);l.target.position.set(tx,ty,tz);s.add(l,l.target);if(sh){l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.bias=-.0004;l.shadow.normalBias=.02;l.shadow.radius=5}return l}
function room(s){mesh(new THREE.PlaneGeometry(30,16),std(0x24343f,.85,0,{bumpMap:plaster,bumpScale:1.2}),0,5,-.42,s);
 const f=mesh(new THREE.PlaneGeometry(30,20),std(0x2a1c14,.28,.1,{roughnessMap:brush,bumpMap:brush,bumpScale:.5}),0,-3,9,s);f.rotation.x=-PI/2;
 mesh(box(30,.28,.1,.03),std(0x10161b,.4),0,-2.86,-.36,s)}
const metal=std(0xd9dee3,.25,1),copper=std(0xe08a55,.22,1),brass=std(0xe0b050,.25,1),dark=std(0x0b0d10,.35,.4);
function boiler(){const g=new THREE.Group();
 const body=new THREE.MeshPhysicalMaterial({color:0xf2f3f5,roughness:.28,clearcoat:1,clearcoatRoughness:.06});
 mesh(box(1.9,3.1,.72,.16),body,0,0,0,g);mesh(box(1.94,.05,.74,.02),metal,0,-.98,0,g);
 mesh(box(1.5,1.5,.06,.1),new THREE.MeshPhysicalMaterial({color:0x040506,roughness:.08,clearcoat:1}),0,.45,.355,g);
 const c=document.createElement('canvas');c.width=c.height=768;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
 const sm=new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,color:new THREE.Color(.95,.95,.95)});
 const sc=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.4),sm);sc.position.set(0,.45,.392);g.add(sc);
 const led=mesh(box(1.1,.035,.03,.014),glow(0xff7a20,3),0,-.72,.365,g);led.castShadow=false;g.led=led;
 [-.62,-.2,.2,.62].forEach((px,i)=>{const m=i%3?copper:metal;mesh(new THREE.CylinderGeometry(.065,.065,2.2,24),m,px,-2.5,0,g);mesh(new THREE.CylinderGeometry(.11,.11,.16,6),brass,px,-1.65,0,g);mesh(new THREE.CylinderGeometry(.095,.095,.22,24),brass,px,-2.05,0,g);
  mesh(box(.06,.05,.3,.02),std(i%3?0xd0342a:0x2a62d0,.35),px,-2.05,.2,g)});
 g.draw=(o)=>{x.clearRect(0,0,768,768);x.lineCap='round';x.textAlign='center';const on=o.on,cx=384,cy=384;
  x.globalAlpha=o.p;x.lineWidth=26;x.strokeStyle='#1c2126';x.beginPath();x.arc(cx,cy,290,.75*PI,2.25*PI);x.stroke();
  const gr=x.createLinearGradient(80,0,690,0);on?(gr.addColorStop(0,'#ffb340'),gr.addColorStop(1,'#ff4a12')):(gr.addColorStop(0,'#3aa0ff'),gr.addColorStop(1,'#7fd4ff'));
  x.strokeStyle=gr;x.beginPath();x.arc(cx,cy,290,.75*PI,.75*PI+1.5*PI*cl((o.T-20)/60)*o.p+.001);x.stroke();
  x.fillStyle='#fff';x.font='230px IB';x.fillText(Math.round(o.T)+'°',cx+18,cy+70);
  x.fillStyle=on?'#ff8a30':'#62b8ff';x.font='54px IB';x.fillText(on?'ISITMOQDA':'KUTISH',cx,cy+172);
  x.beginPath();const bx=cx,by=610;[[14,-62],[-34,8],[-4,8],[-14,62],[34,-12],[4,-12]].forEach((p,i)=>x[i?'lineTo':'moveTo'](bx+p[0],by+p[1]));x.closePath();x.fill();
  x.globalAlpha=1;t.needsUpdate=true;led.material.color.set(on?0xff6a18:0x2f8dff).multiplyScalar(.2+3*o.p)};
 return g}
function dust(s,n=140){const p=pts(n,.035,0xffd9b0,.5);s.add(p);s.dust=t=>p.upd(a=>[(a[0]-.5)*8+Math.sin(t*.3+a[3]*9)*.2,(a[1]*8+t*.08*(.5+a[2]))%8-3,a[2]*5+.2])}
const ambient=(s,c,i)=>s.add(new THREE.HemisphereLight(c,0x120a05,i));
const shots=[];

// 1 — macro panel, power on
{const s=base(0x070b10,[7,22]);room(s);dust(s);ambient(s,0x6f9cd0,.35);const b=boiler();s.add(b);
 const k=spot(s,0xffc490,90,-4,4,5,0,0,0),rim=spot(s,0x4f9cff,70,5,2,3,0,0,0,.6,false);const pl=new THREE.PointLight(0xff7020,0,6,1.6);pl.position.set(0,.4,1.3);s.add(pl);const h=halo(0xff7a20,5,0);h.position.set(0,.45,.5);s.add(h);
 const bolts=[...Array(5)].map(()=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),glow(0x9fd0ff,6));s.add(m);return m});
 const sp=pts(90,.05,0xffc070,1);s.add(sp);
 shots.push({a:0,b:3,dy:300,s,f(t){const p=out(seg(t,.35,1));b.draw({p,on:true,T:mix(20,38,io(seg(t,.4,3)))});k.intensity=mix(3,26,p);rim.intensity=mix(8,26,p);pl.intensity=p*1.6;h.material.opacity=.3*Math.exp(-Math.max(0,t-.35)*3)*(t>.35)+.05*p;
  const fr=Math.floor(t*12);bolts.forEach((m,i)=>{sd=fr*97+i*911+13;R();const vis=t>.2&&t<1.15&&R()>.3;m.visible=vis;if(!vis)return;const an=i/5*2*PI+R(),P=[];for(let j=0;j<9;j++){const q=.65+j*.13;P.push(V(Math.cos(an)*q+(R()-.5)*.16,.45+Math.sin(an)*q+(R()-.5)*.16,.42+j*.03+(R()-.5)*.1))}m.geometry.dispose();m.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P,false,'catmullrom',0),40,.011,5)});
  const u=Math.max(0,t-.35);sp.material.opacity=cl(1.2-u);sp.upd(a=>{const an=a[0]*2*PI,v=(1+a[1]*3)*(1-Math.exp(-u*2.2));return[Math.cos(an)*v*.8,.45+Math.sin(an)*v*.8-u*u*.6,.5+a[2]*v*.7]});
  const e=io(seg(t,0,3));s.cam.position.set(mix(.55,-.75,e),mix(.75,.35,e),mix(3.4,7,e));s.cam.lookAt(0,mix(.45,-.2,e),0);s.cam.rotation.z+=mix(.06,0,e)}})}

// 2 — clock 24 soat, X
{const s=base(0x070b10,[9,24]);room(s);dust(s);ambient(s,0x6f9cd0,.4);const b=boiler();b.position.set(0,-1.35,0);b.scale.setScalar(.8);s.add(b);b.draw({p:1,on:true,T:58});
 spot(s,0xffc490,130,-4,5,6,0,0,0);spot(s,0x4f9cff,80,5,3,3,0,0,0,.6,false);
 const c=new THREE.Group();c.position.set(0,1.0,1.5);s.add(c);
 const rim=mesh(new THREE.TorusGeometry(1.15,.11,24,96),brass,0,0,0,c);const face=mesh(new THREE.CylinderGeometry(1.13,1.13,.12,96),std(0x0d1218,.3,.3),0,0,-.05,c);face.rotation.x=PI/2;
 for(let i=0;i<24;i++){const a=i/24*2*PI,m=mesh(box(i%6?.03:.06,i%6?.1:.2,.04,.01),i%6?metal:glow(0xffa040,1.6),Math.sin(a)*.95,Math.cos(a)*.95,.04,c);m.rotation.z=-a}
 const hand=(l,w,m,z)=>{const g=new THREE.Group();mesh(box(w,l,.04,.015),m,0,l/2-.1,z,g);c.add(g);return g};const h1=hand(.6,.08,metal,.08),h2=hand(.9,.05,glow(0xff7a20,2),.13);
 mesh(new THREE.SphereGeometry(.08,24,16),brass,0,0,.14,c);
 const red=new THREE.MeshPhysicalMaterial({color:0xff1a12,roughness:.2,clearcoat:1,emissive:0xff1408,emissiveIntensity:.55});const X=new THREE.Group();[-1,1].forEach(d=>{const m=mesh(box(.34,2.7,.24,.08),red,0,0,0,X);m.rotation.z=d*PI/4});X.position.z=.45;c.add(X);
 const pl=new THREE.PointLight(0xff2010,0,7,1.5);pl.position.set(0,1.3,3);s.add(pl);
 shots.push({a:3,b:8,dy:200,s,f(t){const u=t-3;c.scale.setScalar(back(seg(u,0,.6)));const w=u<2.6?u*u*1.6+u:2.6*2.6*1.6+2.6+out(seg(u,2.6,3))*.3;h2.rotation.z=-w*2.2;h1.rotation.z=-w*2.2/12;c.rotation.y=mix(-.45,.18,io(seg(u,0,5)));
  const x=seg(u,2.65,2.95);X.visible=x>0;X.scale.setScalar(mix(3.2,1,x*x));X.rotation.z=mix(.7,0,x);const k=x>=1?Math.exp(-(u-2.95)*5):0;pl.intensity=(x>=1?1.5:0)+22*k;
  s.cam.position.set(mix(.9,-.3,io(seg(u,0,5)))+Math.sin(u*70)*.09*k,mix(1.5,.7,io(seg(u,0,5)))+Math.cos(u*63)*.09*k,mix(9.6,8.7,seg(u,0,5)));s.cam.lookAt(0,.05,0)}})}

// 3 — heat cycle: boiler + pipes + radiator
{const s=base(0x070b10,[9,26]);room(s);dust(s);ambient(s,0x6f9cd0,.4);const b=boiler();b.position.set(0,1.25,0);b.scale.setScalar(.8);s.add(b);
 spot(s,0xffc490,130,-4,5,6,0,0,0);spot(s,0x4f9cff,70,5,3,3,0,0,0,.6,false);
 const rad=new THREE.Group();rad.position.set(0,-1.75,.15);s.add(rad);const rm=[];for(let i=0;i<9;i++){const m=new THREE.MeshPhysicalMaterial({color:0xe9ebee,roughness:.3,clearcoat:.8,emissive:0xff3a08,emissiveIntensity:0});rm.push(m);mesh(box(.235,1.35,.26,.08),m,(i-4)*.27,0,0,rad)}
 const pipe=(P)=>{const m=std(0xe08a55,.25,1,{emissive:0xff4a10,emissiveIntensity:0});const cv=new THREE.CurvePath();for(let i=0;i<P.length-1;i++)cv.add(new THREE.LineCurve3(P[i],P[i+1]));mesh(new THREE.TubeGeometry(cv,120,.06,16),m,0,0,0,s);P.slice(1,-1).forEach(p=>mesh(new THREE.SphereGeometry(.1,20,14),brass,p.x,p.y,p.z,s));return{m,cv}};
 const A=pipe([V(-.5,-.45,.1),V(-1.55,-.45,.1),V(-1.55,-1.25,.1),V(-1.1,-1.25,.1)]),B=pipe([V(1.1,-2.25,.1),V(1.55,-2.25,.1),V(1.55,-.45,.1),V(.5,-.45,.1)]);
 const fl=pts(60,.16,0xff8030,.9);s.add(fl);const wave=pts(130,.09,0xff7a30,.7);s.add(wave);const pl=new THREE.PointLight(0xff6018,0,8,1.4);pl.position.set(0,-1.6,1.6);s.add(pl);
 const T=u=>u<2.4?mix(38,60,io(seg(u,0,2.4))):u<4.7?mix(60,50,io(seg(u,2.4,4.7))):mix(50,58,io(seg(u,4.7,7)));
 shots.push({a:8,b:15,s,f(t){const u=t-8,on=u<2.4||u>4.7,H=(T(u)-36)/24;b.draw({p:1,on,T:T(u)});rm.forEach((m,i)=>m.emissiveIntensity=cl(H*1.5-i*.05)*.75);A.m.emissiveIntensity=H*.5*(on?1:.6);B.m.emissiveIntensity=H*.18;pl.intensity=H*2.2;
  fl.material.opacity=on?.95:.25;fl.material.color.set(on?0xff8030:0x4fa8ff);const fp=u<2.4?u:u<4.7?2.4+(u-2.4)*.15:2.75+(u-4.7);
  fl.upd((a,i)=>{const c=i%2?A.cv:B.cv,p=c.getPoint((i/60+fp*.35)%1);return[p.x,p.y,p.z+.1]});
  wave.material.opacity=.55*cl(H);wave.upd(a=>{const l=(a[1]+u*.25*(.6+a[2]))%1;return[(a[0]-.5)*2.6+Math.sin(l*8+a[3]*7)*.12,-1.1+l*2.2,.4+a[2]*.5]});
  const e=io(seg(u,0,7));s.cam.position.set(mix(-1.6,1.3,e),mix(.9,.1,e),mix(9.2,9.8,e));s.cam.lookAt(0,mix(.25,.05,e),0)}})}

// 4 — equation
{const s=base(0x080a12,[10,30]);ambient(s,0x7fa6e0,.4);dust(s,200);const fl=mesh(new THREE.PlaneGeometry(60,60),std(0x0c1018,.22,.5,{roughnessMap:brush}),0,-3.2,0,s);fl.rotation.x=-PI/2;
 spot(s,0xffc490,260,-5,7,8,0,0,0);spot(s,0x4f9cff,200,6,3,4,0,0,0,.7,false);const rl=spot(s,0xff7a30,120,0,5,-6,0,0,0,.8,false);
 const or=new THREE.MeshPhysicalMaterial({color:0xff7a1c,roughness:.22,clearcoat:1,emissive:0xff5a08,emissiveIntensity:.25}),wh=new THREE.MeshPhysicalMaterial({color:0xf4f5f7,roughness:.2,clearcoat:1}),bl=new THREE.MeshPhysicalMaterial({color:0x3d9bff,roughness:.22,clearcoat:1,emissive:0x1050c0,emissiveIntensity:.3});
 const card=(n,l,m,y,at)=>{const g=new THREE.Group();mesh(box(3.5,1.42,.3,.16),std(0x161d28,.3,.5),0,0,0,g);const a=txt(n,.92,m);a.position.set(-.85,0,.3);g.add(a);const c=txt(l,.46,wh);c.position.set(.88,0,.26);g.add(c);g.y=y;g.at=at;s.add(g);return g};
 const cs=[card('6','kVt',or,2.35,.3),card('8','soat',bl,.45,2),card('30','kun',wh,-1.45,3.8)];
 const xs=[1.4,-.5].map((y,i)=>{const m=txt('×',.6,or);m.position.set(0,y,.65);m.at=2.2+i*1.8;s.add(m);return m});
 const big=new THREE.Group();s.add(big);const nums={};const num=v=>{for(const k in nums)nums[k].visible=false;if(!nums[v]){nums[v]=txt(String(v),1.18,or,.3);big.add(nums[v])}nums[v].visible=true;return nums[v]};
 const un=txt('kVt·soat',.52,wh);un.position.y=-1.25;big.add(un);const oy=txt('OYIGA',.42,bl);oy.position.y=1.2;big.add(oy);
 const ring=mesh(new THREE.TorusGeometry(2.3,.035,12,160),glow(0xff7a20,2.4),0,0,-.7,big);const pl=new THREE.PointLight(0xff8030,0,12,1.4);pl.position.set(0,.3,2.6);s.add(pl);
 const sp=pts(260,.09,0xffb060,1);s.add(sp);
 shots.push({a:15,b:26,s,f(t){const u=t-15;const g=io(seg(u,5.6,6.3));cs.forEach((c,i)=>{const p=seg(u,c.at,c.at+.6);c.visible=p>0&&g<1;c.position.set(mix(i%2?6:-6,0,back(p))*(1-g),mix(c.y,.3,g),0);c.rotation.y=mix(i%2?-1.6:1.6,0,out(p))+Math.sin(u*.9+i)*.07+g*3;c.scale.setScalar(1-g*.95)});
  xs.forEach(m=>{const p=back(seg(u,m.at,m.at+.4))*(1-g);m.visible=p>.01;m.scale.setScalar(Math.max(.01,p));m.rotation.z=(1-p)*3});
  big.visible=u>6.2;const p=back(seg(u,6.2,6.8));big.scale.setScalar(Math.max(.01,p)*.93);const v=seg(u,6.3,7.7),n=u<6.3?48:v>=1?1440:Math.round(mix(48,1440,out(v))/24)*24;if(big.visible)num(n);big.position.y=.3;big.rotation.y=Math.sin((u-6.2)*.8)*.16;
  ring.scale.setScalar(1+.04*Math.sin(u*5));ring.rotation.set(.25*Math.sin(u),.3*Math.cos(u*.8),0);const w=u-7.7;pl.intensity=(big.visible?1.5:0)+(w>0?30*Math.exp(-w*4):0);
  sp.visible=w>0;sp.material.opacity=cl(1.3-w*.6);sp.upd(a=>{const an=a[0]*2*PI,ph=Math.acos(2*a[1]-1),d=(2+a[2]*3.5)*(1-Math.exp(-Math.max(0,w)*2.4));return[Math.cos(an)*Math.sin(ph)*d,.3+Math.cos(ph)*d-Math.max(0,w)**2*.35,Math.sin(an)*Math.sin(ph)*d]});
  const e=seg(u,0,6),k=w>0?Math.exp(-w*6):0;s.cam.position.set(mix(-1.5,1.2,io(e))*(1-g),mix(1.8,.7,io(e))+Math.sin(u*60)*.07*k,mix(mix(10.6,11.4,e),mix(12.4,11.4,seg(u,6,11)),g));s.cam.lookAt(0,mix(.35,.2,g),0)}})}

// house
const snowM=std(0xdfeaf5,.75);
function house(warm){const g=new THREE.Group(),wall=std(warm?0xd9b48c:0x8d98a3,.8,0,{bumpMap:plaster,bumpScale:.8});mesh(box(2.6,1.7,2.2,.03),wall,0,.85,0,g);
 const sh=new THREE.Shape();sh.moveTo(-1.6,0);sh.lineTo(0,1.3);sh.lineTo(1.6,0);sh.closePath();const rg=new THREE.ExtrudeGeometry(sh,{depth:2.6,bevelEnabled:false});mesh(rg,std(warm?0x7c2f22:0x3c444d,.6),0,1.7,-1.3,g);
 const L=Math.hypot(1.6,1.3)+.1,an=Math.atan2(1.3,1.6);[-1,1].forEach(d=>{const m=mesh(box(L,.16,2.75,.07),snowM,d*.82,2.42,0,g);m.rotation.z=-d*an});
 mesh(box(.32,.9,.32,.03),std(0x6b4034,.8),.8,2.8,-.4,g);mesh(box(.4,.12,.4,.05),snowM,.8,3.28,-.4,g);
 g.win=glow(warm?0xffa040:0xff9a50,warm?2.4:.8);[-.75,.75].forEach(x=>{mesh(box(.62,.66,.06,.02),std(0xf0f0f0,.5),x,.98,1.1,g);const w=mesh(new THREE.PlaneGeometry(.5,.54),g.win,x,.98,1.14,g);w.castShadow=false;mesh(box(.03,.54,.02,.005),std(0xf0f0f0,.5),x,.98,1.15,g);mesh(box(.5,.03,.02,.005),std(0xf0f0f0,.5),x,.98,1.15,g)});
 mesh(box(.5,1.05,.08,.02),std(warm?0x4a2415:0x2a2f35,.5),0,.53,1.1,g);const l=new THREE.PointLight(0xff9a40,warm?1.6:.5,5,1.5);l.position.set(0,.8,2);g.add(l);return g}
const tree=(s,x,z,k)=>{const g=new THREE.Group();mesh(new THREE.CylinderGeometry(.08,.1,.4,10),std(0x3d2617,.9),0,.2,0,g);[0,1,2].forEach(i=>{mesh(new THREE.ConeGeometry(.62-i*.15,.8,14),std(0x173a2c,.85),0,.7+i*.42,0,g);mesh(new THREE.ConeGeometry(.42-i*.11,.4,14),snowM,0,.92+i*.42,0,g)});g.position.set(x,0,z);g.scale.setScalar(k);s.add(g)};
function winter(){const s=base(0x0b1626,[9,30]);ambient(s,0x7fb0ff,.7);const gr=mesh(new THREE.PlaneGeometry(80,80,80,80),std(0xb9cee6,.8,0,{bumpMap:plaster,bumpScale:2}),0,0,0,s);gr.rotation.x=-PI/2;const a=gr.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i);if(y>3)a.setZ(i,(Math.sin(x*.5)+Math.cos(y*.4+x*.2)+2)*.35*cl((y-3)/4))}gr.geometry.computeVertexNormals();
 spot(s,0x9cc4ff,420,-8,12,8,0,0,0,.7);const sn=pts(900,.11,0xffffff,.85);s.add(sn);s.snow=t=>sn.upd(a=>[(a[0]-.5)*22+Math.sin(t+a[3]*9)*.3,9-((a[1]*9+t*(.8+a[2]))%9),(a[3]-.4)*16]);return s}
// 5 — two houses
{const s=winter();const A=house(true),B=house(false);A.position.x=-3.6;A.rotation.y=.35;B.position.x=3.6;B.rotation.y=-.35;s.add(A,B);[[-6.4,-1,1.4],[-1,-2.5,1.6],[.9,-3,1.2],[6.6,-1.5,1.5],[-5.5,-5,2],[4.5,-5.5,2.1],[0,-7,2.3]].forEach(a=>tree(s,...a));
 const dome=new THREE.Mesh(new THREE.SphereGeometry(2.75,48,32),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{o:{value:0}},vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float o;varying vec3 n,v;void main(){float f=pow(1.-abs(dot(n,v)),2.6);gl_FragColor=vec4(vec3(1.,.5,.15)*f*o*1.6,1.);}'}));dome.position.set(-3.6,.9,0);s.add(dome);
 const lk=pts(240,.17,0xff5a20,.7);s.add(lk);const cd=pts(120,.13,0x60b0ff,.8);s.add(cd);
 shots.push({a:26,b:31,s,f(t){const u=t-26;s.snow(t);dome.material.uniforms.o.value=out(seg(u,.3,1.2))*(1+.12*Math.sin(u*4));dome.scale.setScalar(mix(.7,1,back(seg(u,.3,1))));
  lk.upd((a,i)=>{const l=(a[0]+u*.45*(.6+a[1]))%1,sd2=i%3;return sd2==0?[3.6+(a[2]-.5)*2+l*.8,2.3+l*2.4,(a[3]-.5)*2]:[3.6+(sd2==1?-.75:.75)*(1+l*.9)+(a[2]-.5)*.4-l*.4,1+l*1.7+(a[3]-.5)*.4,1.2+l*1.4]});cd.upd(a=>{const l=(a[0]+u*.5)%1;return[7.4-l*2.6,.5+a[1]*1.6+Math.sin(l*7)*.1,1.6-a[2]*2]});
  const e=io(seg(u,1.7,3));s.cam.position.set(mix(-3.9,3.9,e)+mix(-.5,.5,seg(u,0,5)),mix(2.6,2.3,seg(u,0,5)),mix(11.6,11,seg(u,0,5))+Math.sin(e*PI)*1.6);s.cam.lookAt(mix(-3.6,3.6,e),1.75,0)}})}
// 6 — question, CTA
{const s=winter();s.fog.near=12;const H=house(true);H.position.set(0,0,-.4);s.add(H);[[-3.2,-2,1.5],[3.3,-2.4,1.7],[-4.6,-5,2.2],[4.9,-5.5,2.2],[-2.4,1.2,.8]].forEach(a=>tree(s,...a));
 const or=new THREE.MeshPhysicalMaterial({color:0xff7a1c,roughness:.22,clearcoat:1,emissive:0xff5a08,emissiveIntensity:.35});const Q=txt('? m²',.95,or,.28);s.add(Q);spot(s,0xffc490,160,4,6,8,0,2,0,.6,false);
 const lm=glow(0xff8a30,3),sq=new THREE.Group();s.add(sq);const w=4,d=3.6,ed=[[w,.05,0,d/2],[w,.05,0,-d/2],[.05,d,w/2,0],[.05,d,-w/2,0]].map(e=>{const m=mesh(new THREE.BoxGeometry(e[0],.05,e[1]),lm,e[2],.05,e[3]-.3,sq);m.castShadow=false;return m});
 shots.push({a:31,b:38,dy:25,s,f(t){const u=t-31;s.snow(t);const p=back(seg(u,.3,1));Q.scale.setScalar(Math.max(.01,p));Q.position.set(0,4.25+Math.sin(u*1.8)*.07,.3);Q.rotation.y=Math.sin(u*1.1)*.28+(1-p)*3;const g=out(seg(u,.2,1.2));ed[0].scale.x=ed[1].scale.x=Math.max(.01,g);ed[2].scale.z=ed[3].scale.z=Math.max(.01,g);
  const an=mix(-.5,.4,io(seg(u,0,7)));const D=mix(16.2,15,out(seg(u,0,3)));s.cam.position.set(Math.sin(an)*D,3.4,Math.cos(an)*D);s.cam.lookAt(0,2.0,0)}})}

// overlay text [start,end,top,size,html,class]
const TX=[[.45,2.9,300,104,'Elektr qozon<br><span class=o>oyiga qancha</span><br>tok yeydi?'],
[3.2,5.6,300,70,'6 kVt qozon<br><span class=o>24 soat to‘liq quvvatda</span><br>ishlaydimi?'],[5.95,7.9,310,124,'Unday <span class=o>emas!</span>'],
[8.2,10.3,290,84,'Suv isiydi…'],[10.45,12.6,290,84,'<span class=b>…qozon to‘xtaydi</span>'],[12.75,14.9,290,84,'Sovidi —<br><span class=o>yana yonadi</span>'],
[15.2,21,290,66,'Masalan, kuniga jami<br><span class=b>8 soat</span> ishlasa:'],[22.7,25.85,300,66,'6 × 8 × 30 ='],[23.1,25.85,1500,50,'Aniq sarf uyingizga bog‘liq','s'],
[26.2,28.1,300,78,'Uy issiqni saqlasa —<br><span class=o>kamroq</span>'],[28.7,30.9,300,78,'Sovuq o‘tsa —<br><span class=b>ko‘proq</span>'],
[31.3,38,265,88,'Uyingiz<br><span class=o>necha kvadrat?</span>'],[32.6,38,1235,54,'<span class=o>Izohga yozing</span> — sizga necha<br>kVt kerakligini aytamiz','s p'],[34.2,38,1430,54,'+998 94 631 92 22<br>+998 97 400 72 87']];
const root=document.getElementById('T');TX.forEach(a=>{const d=document.createElement('div');d.className='t '+(a[5]||'');d.style.top=a[2]+'px';d.style.fontSize=a[3]+'px';d.innerHTML=a[4];root.append(d);a.el=d});
const rt=new THREE.WebGLRenderTarget(1080*S,1920*S,{type:THREE.HalfFloatType,samples:4});const co=new EffectComposer(r,rt);co.setPixelRatio(S);co.setSize(1080,1920);const rp=new RenderPass(shots[0].s,shots[0].s.cam);co.addPass(rp);co.addPass(new UnrealBloomPass(new THREE.Vector2(540,960),.32,.5,1.0));co.addPass(new OutputPass());
window.frame=t=>{const h=shots.find(h=>t<h.b)||shots.at(-1);h.f(t);h.s.dust&&h.s.dust(t);h.s.cam.setViewOffset(1080,1920,0,-(h.dy??130),1080,1920);h.s.cam.updateMatrixWorld();rp.scene=h.s;rp.camera=h.s.cam;co.render();r.getContext().finish();
 TX.forEach(a=>{const i=out(seg(t,a[0],a[0]+.35)),o=a[1]>=38?0:seg(t,a[1]-.2,a[1]);a.el.style.opacity=i*(1-o);a.el.style.transform=`translateY(${(1-i)*50-o*30}px) scale(${.92+.08*i})`});
 let f=1-seg(t,0,.2);shots.slice(1).forEach(h=>f=Math.max(f,1-Math.abs(t-h.a)/.13));f=Math.max(f,seg(t,37.6,38));document.getElementById('fade').style.opacity=cl(f)};
window.ready=true;
