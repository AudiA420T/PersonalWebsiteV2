import emailIcon from './assets/contacts/mail1.png'
import linkedinIcon from './assets/contacts/linkedin.png'
import githubIcon from './assets/contacts/github.png'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import bytes from './assets/car.glb'
import logoBearFlag from './assets/stickers/bearflag.jpeg'
import logoRivian from './assets/stickers/rivian.png'
import logoZipcar from './assets/stickers/zipcar.png'
import logoAvis from './assets/stickers/avis.jpeg'
import logoSkully from './assets/stickers/skully.jpeg'
import logoAdt from './assets/stickers/adt.png'
import logoLiquiMoly from './assets/stickers/liquimoly.png'
import logoAsu from './assets/logos/asu.png'
import logoUmd from './assets/logos/umd.png'
import lockerPhoto from './assets/locker/photo.jpeg'
import {openGame,newRun,draw as drawRace} from './game.js'
import {Reflector} from 'three/addons/objects/Reflector.js'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const $=s=>document.querySelector(s),pi=Math.PI,V=(...x)=>new T.Vector3(...x)
const nextPaint=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
async function startWorkshop(){
 pump.stage(19)
 await nextPaint()
 const surface=document.createElement('canvas')
 if(!surface.getContext('webgl2',{antialias:true,alpha:true,stencil:true})){pump.fail('Enable WebGL 2 to open the workshop.');return}
const r=new T.WebGLRenderer({stencil:true,canvas:surface,antialias:true,alpha:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.025,100),controls=new OrbitControls(camera,r.domElement)
document.body.append(r.domElement)
r.setPixelRatio(Math.min(devicePixelRatio,2))
const grp=(p=scene)=>{let g=new T.Group;p.add(g);return g},car=grp(),bay=grp(),back=grp(),left=grp(),lamp=grp(car)
const mat=(color,metalness=.1,roughness=.44,o={})=>new T.MeshStandardMaterial({color,metalness,roughness,side:T.DoubleSide,...o}),flat=(color,o={})=>new T.MeshBasicMaterial({color,side:T.DoubleSide,...o})
const paint=mat(0x474c53,.69,.24),black=mat(0x0b0d12,.36,.27),dark=mat(0x171a20,.45),tyre=mat(0x101115,0,.79),steel=mat(0x777f88,.74,.32),silver=mat(0xc3cad1,.81,.2),red=mat(0xab0411,.32),leather=mat(0x919294,.04,.68),glass=mat(0x09111a,.25,.14,{transparent:true,opacity:.59,depthWrite:false}),white=flat(0xf2fbff),hot=flat(0xff142a),ink=flat(0x06080c),wall=mat(0x212732,.23,.64)
function mesh(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o}
const box=(p,m,x,y,z,w,h,d,b=0)=>mesh(p,b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d),m,x,y,z)
function cyl(p,m,x,y,z,rad,h,axis='y',n=48){let o=mesh(p,new T.CylinderGeometry(rad,rad,h,n),m,x,y,z);if(axis=='x')o.rotation.z=pi/2;if(axis=='z')o.rotation.x=pi/2;return o}
function ring(p,m,x,y,z,R,t,a='z'){let o=mesh(p,new T.TorusGeometry(R,t,10,64),m,x,y,z);if(a=='x')o.rotation.y=pi/2;if(a=='y')o.rotation.x=pi/2;return o}
function line(p,m,a,t=.006,smooth=false){let pts=a.map(v=>V(...v)),path=new T.CurvePath;for(let i=1;i<pts.length;i++)path.add(new T.LineCurve3(pts[i-1],pts[i]));return mesh(p,new T.TubeGeometry(smooth?new T.CatmullRomCurve3(pts):path,Math.max(12,pts.length*4),t,7),m)}
function skin(p,m,rows){let g=new T.BufferGeometry(),n=rows[0].length,ix=[];rows.forEach((row,j)=>row.forEach((v,i)=>{let a=j*n+i;if(i*j)ix.push(a-n-1,a-n,a,a,a-1,a-n-1)}));g.setAttribute('position',new T.Float32BufferAttribute(rows.flat(2),3));g.setIndex(ix);g.computeVertexNormals();return mesh(p,g,m)}
function panel(p,m,pts){let c=[0,1,2].map(i=>pts.reduce((v,q)=>v+q[i],0)/pts.length);skin(p,m,pts.concat([pts[0]]).map(q=>[c,q]))}
function tex(w,h,draw){let a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h);let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function label(p,str,x,y,z,w,h,c='#fff',bg='',rot=0){let t=tex(1024,256,(a,W,H)=>{if(bg){a.fillStyle=bg;a.fillRect(0,0,W,H)}a.fillStyle=c;a.font='italic 900 192px Arial';a.textAlign='center';a.textBaseline='middle';a.fillText(str,W/2,H*.55,W*.96)});let o=mesh(p,new T.PlaneGeometry(w,h),flat(0xffffff,{map:t,transparent:true}),x,y,z);o.rotation.y=rot;return o}
const fall=tex(128,128,a=>{let g=a.createRadialGradient(64,64,0,64,64,64);for(let [t,v] of [[0,1],[.36,.56],[.76,.1],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+v+')');a.fillStyle=g;a.fillRect(0,0,128,128)})
function pool(p,x,z,w,d,c=0,opacity=.92,y=.009){let o=mesh(p,new T.PlaneGeometry(w,d),flat(c,{map:fall,transparent:true,opacity,depthWrite:false,blending:c?T.AdditiveBlending:T.NormalBlending}),x,y,z);o.rotation.x=-pi/2;o.raycast=()=>{};return o}
function glow(p,x,y,z,w,h,c=0x9ddaff,opacity=.52){let o=new T.Sprite(new T.SpriteMaterial({map:fall,color:c,opacity,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));o.position.set(x,y,z);o.scale.set(w,h,1);o.raycast=()=>{};p.add(o)}
let studio=new T.Scene;studio.background=new T.Color(.16,.19,.24)
for(let [x,y,z,w,h,d,f] of [[0,6,1,11,.1,3,5],[-6,3,0,.1,.75,15,9],[6,2,0,.1,.55,13,7],[0,2,7,10,1,.1,4],[0,4,-7,10,3,.1,5],[0,-4,0,20,.1,20,.025],[0,6,-3,9,.1,.45,8]])box(studio,flat(new T.Color(f*.88,f*.94,f)),x,y,z,w,h,d)
scene.environment=new T.PMREMGenerator(r).fromScene(studio,.025).texture
scene.environmentIntensity=.62
scene.add(new T.HemisphereLight(0xe3edff,0x526073,.62))
function light(p,x,y,z,c,i,d){let l=new T.PointLight(c,i,d,2);l.position.set(x,y,z);p.add(l)}
light(scene,2,5,3,0xd4e7ff,32,10);light(scene,-3,4,-1,0xffffff,26,9);light(scene,1,3,-4,0xff5250,0,6)
const sg=[-1,1],lit=[]
const booth=new T.Scene()
booth.background=new T.Color(.049,.064,.095)
function panelLight(x,y,z,w,h,d,power){
 box(booth,flat(new T.Color(power*.87,power*.95,power)),x,y,z,w,h,d)
}
panelLight(0,-6,0,32,.1,32,.022)
panelLight(0,6,0,13,.1,24,.34)
for(const side of [-1,1]){
 for(const x of [1.65,2.04,4.83])panelLight(side*x,5.8,0,.15,.05,20,6)
 panelLight(side*6,2.75,0,.05,1.65,22,.55)
 panelLight(side*5.88,1.81,0,.05,.14,22,6.5)
 panelLight(side*5.88,.78,0,.05,.09,22,3.8)
 panelLight(side*6,-1.94,0,.05,1.35,22,.48)
 panelLight(side*5.9,-1.29,0,.05,.115,22,2.9)
 panelLight(0,2.7,side*7,13,.14,.05,5)
 panelLight(0,.5,side*7,13,.48,.05,.55)
 panelLight(0,-.78,side*6.94,13,.13,.05,3.8)
 panelLight(0,-1.46,side*6.94,13,.55,.05,.55)
 panelLight(0,1.32,side*6.94,13,.12,.05,4.2)
}
const polish=new T.PMREMGenerator(r)
const paintReflections=polish.fromScene(booth,0,.1,50,{size:512}).texture
polish.dispose()
pump.stage(38);await nextPaint()
const nogaro=new T.MeshPhysicalMaterial({color:0x004ca8,metalness:.55,roughness:.10,envMap:paintReflections,envMapIntensity:1.15,clearcoat:1,clearcoatRoughness:.035,side:T.DoubleSide})
const alloy=mat(0xcbd0d6,.72,.26),brakes=mat(0xe5060d,.18,.27)
async function install(){
const model=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer,'')).scene

const bounds=new T.Box3().setFromObject(model,true)
model.position.sub(bounds.getCenter(V()));model.position.y=.015-bounds.min.y
model.traverse(o=>{
 if(!o.isMesh)return
 let m=o.material
 if(m.name=='body')o.material=nogaro
 if(m.name=='material'||m.name=='rim')o.material=alloy
 if(m.name=='caliper'||m.name=='WHEEL')o.material=brakes
 if(m.name.includes('Carbon1')){m.color.setScalar(.11);m.roughness=.34}
 if(m.name=='mirrors')o.material=mat(0x747f88,.9,.11)
 if(m.name=='alca'){m.normalScale.setScalar(.08);m.color.setScalar(.145)}
 if(/^(black|int_misc|rim_black)|GrilleNoAlpha/.test(m.name))m.color.setScalar(.25)
 if(m.name=='leather'){
   const hide=m.clone()
   hide.color.setHex(o.name.startsWith('Object16')?0x30231d:0xbb6129)
   hide.map=null; hide.roughness=.52; hide.roughnessMap=null
   hide.normalScale.setScalar(.3);o.material=hide
 }
 if(m.name=='stro4ka')m.color.setHex(0xd89852)
 if(m.emissive.r&&m.map){m.emissiveMap=m.map;m.emissiveIntensity=.65;m.color.setScalar(.2)}
 if(m.name.includes('glass')||m.name=='win_int')m.depthWrite=false
 if(m.name.includes('LightA')&&/^(Object0(36|39|42|43|44)|[LR]P_)/.test(o.name)){
   const light=m.clone()
   light.emissive.setHex(/^(Object0(36|39|44))/.test(o.name)?0xe2f4ff:0xff0815)
   light.emissiveIntensity=lamp.visible?1:0
   o.material=light;lit.push(light)
 }
})
car.add(model);car.userData.bodyRoot=model
dirty=true
}
for(let s of sg){
 for(let z of [-1.39,1.54]){pool(car,s*.83,z,1.1,1.2);pool(car,s*.83,z,.87,.78,0,.98,.02)}
 glow(lamp,s*.678,.746,2.273,.413,.168,0x99d5ff,.46)
 pool(lamp,s*.735,2.99,1.62,2.98,0x98cfff,.29)
 glow(lamp,s*.548,.937,-2.325,.285,.132,0xff142c,.48)
 pool(lamp,s*.72,-2.78,1.25,1.67,0xff1222,.24)
}
pool(car,0,-.045,4.13,6.34);pool(car,0,-.045,3.44,5.88);pool(car,0,-.045,3.03,5.51)
const concrete=tex(1024,1024,(a,w,h)=>{a.fillStyle='#50555c';a.fillRect(0,0,w,h);for(let i=0;i<130000;i++){a.fillStyle=Math.random()<.5?'#ffffff0d':'#00000015';a.fillRect(Math.random()*w,Math.random()*w,Math.random()*4,1.6)}for(let i=0;i<1600;i++){a.fillStyle='#10131812';a.fillRect(Math.random()*w,Math.random()*w,Math.random()*33,.7)}})
concrete.wrapS=concrete.wrapT=T.RepeatWrapping;concrete.repeat.set(3,3)
box(bay,black,0,-.207,0,7.92,.335,9.24,.079)
box(bay,mat(0x656c78,.28,.49,{map:concrete,bumpMap:concrete,bumpScale:.09}),0,-.059,0,7.84,.117,9.17,.029)
box(bay,red,0,-.172,4.624,7.65,.037,.009);box(bay,red,3.962,-.172,0,.01,.037,9)
for(let i=-3;i<=3;i++)box(bay,dark,i*1.16,.001,0,.008,.002,9.12)
for(let i=-3;i<=3;i++)box(bay,dark,0,.001,i*1.27,7.8,.002,.008)
const stripe=mat(0xb7bec6,.09,.65)
for(let s of sg){
box(bay,stripe,s*1.566,.003,0,.036,.002,6.4)
for(let t of sg){box(bay,stripe,s*1.308,.003,t*3.19,.52,.003,.048);box(bay,red,s*1.568,.004,t*2.94,.07,.002,.5)}
for(let j=0;j<12;j++)box(bay,stripe,s*1.75,.003,-2.75+j*.5,.092,.003,.021)
}
const right=grp(),front=grp()
right.position.x=3.825;right.rotation.y=-pi/2
front.position.z=4.49;front.rotation.y=pi
back.position.z=-4.49;left.position.x=-3.825;left.rotation.y=pi/2
for(let g of [left,back,right,front]){
let w=(g===left||g===right)?9.16:7.84
box(g,wall,0,1.855,0,w,3.71,.165)
for(let j=0;j<w/.116;j++)box(g,dark,-w/2+.116*j,2.77,.088,.029,1.83,.032)
box(g,dark,0,.891,.11,w,1.74,.07);box(g,red,0,1.78,.159,w,.082,.034);box(g,steel,0,.14,.167,w,.22,.042)
for(let y of [1.93,3.58])box(g,black,0,y,.18,w,.119,.18)
for(let x of [-w/2+.119,0,w/2-.119]){
if(!x&&(g===back||g===front))continue
box(g,black,x,1.84,.205,.191,3.68,.256)
box(g,steel,x,1.84,.34,.138,3.68,.018)
for(let j=0;j<6;j++)cyl(g,dark,x,.29+j*.56,.358,.031,.02,'z',8)}
for(let x of [-w*.25,w*.25]){
box(g,black,x,3.42,.335,2.94,.103,.316);box(g,white,x,3.404,.502,2.721,.044,.018)
glow(g,x,3.39,.54,4.52,.38,0x96d4ff,.43)
if(g===left||g===back){const p=g.localToWorld(V(x,3.15,.84));light(scene,p.x,p.y,p.z,0xa3ceff,4.4,3.7)}
pool(g,x,1.24,3.5,2.9,0xa3cdff,.1)}
for(let j=0;j<3;j++)box(g,steel,0,3.01+.078*j,.198,w,.034,.034)
}
const slat=mat(0x242a33,.56),tinted=mat(0x263c54)
box(back,black,0,1.512,.256,3.538,3.044,.2)
for(let j=0;j<20;j++)box(back,slat,0,.084+j*.142,.373,3.255,.133,.07,.009)
for(let side of sg){
 const x=side*1.674
 box(back,steel,x,1.502,.414,.115,3,.15)
 box(back,hot,x,1.56,.498,.021,2.73,.012)
 glow(back,x,1.62,.525,.354,3.95,0xff1733)
}
box(back,black,0,2.96,.405,3.49,.28,.29,.056)
for(let x of [-1.2,-.4,.4,1.2]){
 box(back,black,x,2.498,.419,.709,.214,.022,.01)
 box(back,tinted,x,2.498,.437,.647,.164,.022)
}
box(back,black,-2.741,2.5,.271,1.79,.94,.133,.045)
glow(back,-2.741,2.5,.4,2.2,1.1,0xc7dfff,.24)
box(back,black,2.74,2.49,.25,1.54,.82,.12,.035)
for(let j=0;j<8;j++)box(back,steel,2.74,2.19+.087*j,.326,1.42,.034,.08,.009).rotation.x=.32
box(back,black,2.094,1.18,.26,.365,.6,.17,.022)
for(let j=0;j<3;j++)cyl(back,[hot,steel,flat(0x57da9d)][j],2.094,.998+j*.184,.355,.055,.058,'z')
for(let s of sg){
 const x=s*2.03
 cyl(back,dark,x,.39,.95,.091,.78)
 for(let y of [.22,.51,.72])cyl(back,red,x,y,.95,.094,.087)
 box(back,steel,x,.032,.95,.286,.061,.286,.02)
}
function shopWindows(g,x,y,w,h){
 box(g,black,x,y,.28,w+.12,h+.12,.105,.018)
 printFace(g,x,y,.34,w,h,(a,W,H)=>{
 const sky=a.createLinearGradient(0,0,0,H)
 sky.addColorStop(0,'#091729');sky.addColorStop(.7,'#385275');sky.addColorStop(1,'#836470')
 a.fillStyle=sky;a.fillRect(0,0,W,H)
 let seed=38
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let j=0;j<2;j++)for(let u=-6;u<W;){
 const v=H*(.27+.37*rand()+j*.25),d=32+rand()*78
 a.fillStyle=j?'#0d1622':'#1a293e';a.fillRect(u,v,d,H)
 for(let m=u+6;m<u+d-5;m+=11)for(let n=v+7;n<H;n+=13)if(rand()>.64){a.fillStyle=rand()>.68?'#ecb574':'#738ba6';a.fillRect(m,n,5,5)}
 u+=d+rand()*9
 }
 })
 for(let k=-1;k<=1;k++)box(g,black,x+w*k/4,y,.367,.046,h,.06)
 box(g,black,x,y+.09,.367,w,.046,.06)
 box(g,steel,x,y-h/2-.052,.32,w+.23,.054,.23)
}
for(let s of sg)shopWindows(front,1.946*s,2.48,3.15,.943)
shopWindows(right,2.22,2.482,3.39,.943)
box(front,black,0,1.136,.255,3.56,.905,.14,.04)
// wall in front of the car: a weathered painted-steel shop sign beside the Audi rings
{
 const plate='#262b32',bare='#8a929b',paint='#e6e2d8',signRed='#c2202b',hazard='#e0a91b'
 const sign=tex(1024,512,(a,W,H)=>{
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
  a.beginPath();a.roundRect(4,4,W-8,H-8,14);a.clip()
  // dark painted plate with a faint brushed grain
  const base=a.createLinearGradient(0,0,0,H);base.addColorStop(0,'#30363e');base.addColorStop(1,'#1c2026')
  a.fillStyle=base;a.fillRect(0,0,W,H)
  for(let n=0;n<260;n++){a.fillStyle=`rgba(255,255,255,${rnd()*.035})`;a.fillRect(0,rnd()*H,W,1)}
  // red trade band along the bottom
  a.fillStyle=signRed;a.fillRect(30,H-92,W-60,62)
  a.textAlign='center';a.textBaseline='alphabetic'
  a.fillStyle=paint;a.font='900 34px "Arial Black", Impact, Arial, sans-serif';a.letterSpacing='6px'
  a.fillText('SERVICE  \u2022  PARTS  \u2022  TUNING',W/2,H-49)
  // lettering: straight block capitals
  a.letterSpacing='16px';a.font='900 104px "Arial Black", Impact, Arial, sans-serif'
  a.fillStyle='#0d0f12';a.fillText("CLINT'S",W/2+5,166+5);a.fillStyle=paint;a.fillText("CLINT'S",W/2,166)
  a.letterSpacing='6px';a.font='900 172px "Arial Black", Impact, Arial, sans-serif'
  a.fillStyle='#0d0f12';a.fillText('SHOP',W/2+7,344+7);a.fillStyle=signRed;a.fillText('SHOP',W/2,344)
  a.letterSpacing='0px'
  // one emblem each side, in bare steel: a wrench on the left, a gear on the right
  a.fillStyle=bare
  a.save();a.translate(W/2-400,236);a.rotate(.6)
  a.fillRect(-11,-62,22,124)
  a.beginPath();a.arc(0,-78,30,0,Math.PI*2);a.arc(0,-78,14,0,Math.PI*2,true);a.fill()
  a.beginPath();a.arc(0,78,32,0,Math.PI*2);a.fill()
  a.fillStyle=plate;a.fillRect(-12,76,24,40)
  a.restore()
  a.save();a.translate(W/2+400,236);a.fillStyle=bare
  for(let n=0;n<10;n++){a.save();a.rotate(n*Math.PI/5);a.fillRect(-14,-84,28,30);a.restore()}
  a.beginPath();a.arc(0,0,66,0,Math.PI*2);a.fill()
  a.fillStyle=plate;a.beginPath();a.arc(0,0,28,0,Math.PI*2);a.fill()
  a.restore()
  // wear: paint chipped off the lettering and bands, showing the plate underneath
  for(let n=0;n<900;n++){const x=40+rnd()*(W-80),y=80+rnd()*(H-120),s=1+rnd()*rnd()*9
   a.fillStyle=rnd()<.8?plate:'#3a4048';a.fillRect(x,y,s*(1+rnd()*2),s*.6)}
  // frame and rivets, then rust running down from each rivet
  a.lineWidth=10;a.strokeStyle=bare;a.beginPath();a.roundRect(14,14,W-28,H-28,10);a.stroke()
  a.lineWidth=2;a.strokeStyle='#0d0f12';a.beginPath();a.roundRect(21,21,W-42,H-42,7);a.stroke()
  const rivets=[];for(let x=60;x<W-40;x+=113)rivets.push([x,14],[x,H-14]);for(let y=98;y<H-60;y+=105)rivets.push([14,y],[W-14,y])
  for(const [x,y] of rivets){
   if(y<H-40){const len=40+rnd()*130,drip=a.createLinearGradient(0,y,0,y+len);drip.addColorStop(0,'rgba(134,72,28,.55)');drip.addColorStop(1,'rgba(134,72,28,0)')
    a.fillStyle=drip;a.fillRect(x-3-rnd()*3,y,6+rnd()*7,len)}
   a.fillStyle='#5b636c';a.beginPath();a.arc(x,y,7,0,Math.PI*2);a.fill();a.fillStyle='#c3cad1';a.beginPath();a.arc(x-1.5,y-1.5,3,0,Math.PI*2);a.fill()
  }
  // grime towards the edges, rust specks and scratches
  const edge=a.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.62);edge.addColorStop(0,'rgba(0,0,0,0)');edge.addColorStop(1,'rgba(0,0,0,.5)')
  a.fillStyle=edge;a.fillRect(0,0,W,H)
  for(let n=0;n<520;n++){const nearEdge=rnd()<.6,x=nearEdge?(rnd()<.5?rnd()*90:W-rnd()*90):rnd()*W,y=nearEdge&&rnd()<.5?(rnd()<.5?rnd()*70:H-rnd()*70):rnd()*H
   a.fillStyle=`rgba(${120+rnd()*50|0},${62+rnd()*30|0},24,${.15+rnd()*.4})`;a.beginPath();a.arc(x,y,1+rnd()*5,0,Math.PI*2);a.fill()}
  a.lineWidth=1.3
  for(let n=0;n<26;n++){const x=rnd()*W,y=rnd()*H;a.strokeStyle=`rgba(200,206,212,${.15+rnd()*.3})`;a.beginPath();a.moveTo(x,y);a.lineTo(x+rnd()*140-70,y+rnd()*30-15);a.stroke()}
 })
 box(front,steel,-.86,1.15,.328,1.62,.82,.008,.003)
 mesh(front,new T.PlaneGeometry(1.58,.79),flat(0xffffff,{map:sign,transparent:true}),-.86,1.15,.336)
 for(const k of sg)for(const q of sg)cyl(front,steel,-.86+k*.74,1.15+q*.345,.337,.014,.006,'z',10)
 for(let i=0;i<4;i++)ring(front,white,.865+(i-1.5)*.296,1.136,.35,.199,.026) // centred in the panel space to the right of the sign
}
box(front,hot,.865,.78,.337,1.3,.024,.014)
box(right,black,-2.96,1.32,.293,1.49,2.64,.172)
box(right,slat,-2.96,1.28,.389,1.34,2.56,.036)
box(right,black,-2.96,1.907,.422,.89,.716,.052)
box(right,tinted,-2.96,1.907,.458,.806,.63,.022)
box(right,steel,-2.96,1.096,.5,1.16,.091,.142,.023)
box(right,steel,-2.96,.214,.415,1.316,.354,.034)
box(right,white,-2.96,2.78,.312,.728,.224,.12,.015)
label(right,'EXIT',-2.96,2.78,.38,.665,.216,'#11714a')
for(let j=0;j<2;j++){
 const x=-1.65+.74*j
 pool(right,x,.609,1.48,2.08)
}
// a combination wrench hanging on a peg: ring end at the top, open jaw at the bottom
function wrench(p,x,top,len,k){
 const chrome=silver,deep={depth:.007,bevelEnabled:true,bevelThickness:.0015,bevelSize:.0015,bevelSegments:2,curveSegments:20}
 const R=.021*k,r=R*.6,J=.024*k,gap=J*.5,z=.3
 const put=(shape,y,turn=0)=>{let o=mesh(p,new T.ExtrudeGeometry(shape,deep),chrome,x,y,z);o.rotation.z=turn;return o}
 // ring end with a twelve-point hole
 const ringEnd=new T.Shape().absarc(0,0,R,0,pi*2),hole=new T.Path()
 for(let n=0;n<24;n++){let a=n/24*pi*2,q=n%2?r:r*.86;hole[n?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}
 hole.closePath();ringEnd.holes.push(hole);put(ringEnd,top)
 // shaft, slightly waisted, with a recessed panel line
 const w=.0075*k,shaft=new T.Shape()
 shaft.moveTo(-w,-R*.9);shaft.lineTo(w,-R*.9);shaft.lineTo(w*.82,-len/2);shaft.lineTo(w,-len+J*.8);shaft.lineTo(-w,-len+J*.8);shaft.lineTo(-w*.82,-len/2);shaft.closePath()
 put(shaft,top)
 box(p,steel,x,top-len/2,z+.0088,w*.7,len*.5,.0012)
 // open end: a head with a parallel-sided jaw, set at the usual 15 degrees
 const jaw=new T.Shape(),a0=Math.asin(gap/J)
 jaw.absarc(0,0,J,-pi/2+a0,pi*1.5-a0,false)
 jaw.lineTo(-gap,J*.12);jaw.lineTo(gap,J*.12);jaw.closePath()
 put(jaw,top-len,pi/12)
 // peg through the ring
 cyl(p,dark,x,top,z+.006,r*.5,.03,'z',12)
}
function bench(p,x,n){
let w=n*.777
pool(p,x,.771,w*1.5,1.72)
box(p,black,x-1.1655,.536,.573,1.554,1.035,.747,.024);box(p,black,x+1.554,.536,.573,.777,1.035,.747,.024) // open knee space under the oscilloscope
box(p,dark,x+.3885,.536,.215,1.554,1.035,.03)
box(p,steel,x,1.069,.589,w+.05,.082,.793,.014)
box(p,dark,x,1.55,.248,w,.875,.093)
box(p,white,x,1.941,.39,w-.095,.025,.16)
for(let i=0;i<n;i++){
let u=x+(i-(n-1)/2)*.777
if(i!==2&&i!==3)for(let j=0;j<5;j++){box(p,red,u,.214+j*.177,.966,.746,.161,.036,.009);box(p,black,u,.264+j*.177,.994,.67,.035,.026)}
if(i>=2)for(let j=0;j<6;j++)wrench(p,u-.29+.107*j,1.85,.2+j*.034,.78+j*.075) // none under the diplomas: stickers go there
}
// shop chair pulled up to the knee space, turned slightly as if someone just got up
{const c=place(p,x+.3885,0,1.02,-.35)
 for(let k=0;k<5;k++){const a=k*pi*.4;rod(c,steel,[0,.09,0],[Math.sin(a)*.3,.06,Math.cos(a)*.3],.018);cyl(c,black,Math.sin(a)*.3,.03,Math.cos(a)*.3,.03,.035,'x',14)}
 cyl(c,steel,0,.36,0,.028,.56,'y',16);cyl(c,black,0,.2,0,.045,.22,'y',16);ring(c,steel,0,.3,0,.2,.012,'y')
 for(let k=0;k<3;k++){const a=k*pi*2/3;rod(c,steel,[0,.3,0],[Math.sin(a)*.2,.3,Math.cos(a)*.2],.008)}
 box(c,black,0,.68,0,.46,.08,.44,.035)
 for(const k of sg)rod(c,steel,[k*.12,.66,.2],[k*.12,.98,.27],.012)
 box(c,black,0,1.03,.275,.42,.28,.06,.028)}
const taskLight=p.localToWorld(V(x,1.779,.63));light(scene,taskLight.x,taskLight.y,taskLight.z,0xffdab4,1.25,1.8)
}
bench(left,-2.025,5)
for(let i=0;i<4;i++){let x=1.0+i*.814;box(right,black,x,.66,.571,.799,1.317,.756,.02)
for(let j=0;j<6;j++){box(right,dark,x,.195+.19*j,.958,.765,.177,.043);box(right,steel,x,.255+.19*j,.988,.646,.02,.02)}
box(right,red,x,1.324,.59,.81,.044,.795);pool(right,x,.656,1.93,2)}
for(let x of [1.14,2.94]){
for(let u of [-.837,.837])for(let z of [.285,1])box(left,steel,x+u,1.406,z,.056,2.812,.056)
for(let y of [.133,1.028,1.933,2.799])box(left,dark,x,y,.65,1.755,.076,.816)
for(let i=0;i<4;i++){ // four tires on the top row only: the lower bays hold seats (left rack) and parts and wash gear (right rack)
let y=2.324,u=x+(i-1.5)*.4
cyl(left,tyre,u,y,.648,.366,.279,'x')
for(let k of [-1,1])ring(left,black,u+k*.068,y,.648,.366,.006,'x')
if(x<2){ // the left-hand rack's tires are mounted on five-spoke alloy wheels
 cyl(left,silver,u,y,.648,.232,.287,'x',40);cyl(left,dark,u,y,.648,.2,.291,'x',32)
 for(let k of [-1,1]){
  const face=u+k*.142
  for(let n=0;n<5;n++){const t=n*pi*.4+.3;rod(left,silver,[face,y,.648],[face,y+Math.sin(t)*.215,.648+Math.cos(t)*.215],.024)}
  cyl(left,silver,face,y,.648,.062,.016,'x',20);cyl(left,red,face+k*.006,y,.648,.03,.008,'x',16)
  ring(left,silver,face,y,.648,.222,.013,'x')
 }
}}
pool(left,x,.75,2.824,2.26)}
// drum label: the Liqui Moly logo wrapped round the front of each drum
const drumLogo=new Image();drumLogo.src=logoLiquiMoly;await drumLogo.decode()
const drumLabel=flat(0xffffff,{transparent:true,map:tex(drumLogo.width,drumLogo.height,a=>a.drawImage(drumLogo,0,0))})
for(let i=0;i<2;i++){let z=2.32+i*.623
cyl(left,red,-3.45,.508,z,.274,1);for(let y of [.063,.384,.705,.994])ring(left,black,-3.45,y,z,.273,.018,'y');mesh(left,new T.CylinderGeometry(.2765,.2765,.25,32,1,true,-1.22,1.38),drumLabel,-3.45,.545,z)}

const gold=mat(0xd9a450,.58,.32),cream=mat(0xe6d8c0,0,.7),teal=mat(0x318683,.06,.75),clay=mat(0xc46c49,.08,.73),rubber=mat(0x252934,.03,.83),blue=mat(0x106bbb),turq=flat(0x51f4d1)
function printFace(g,x,y,z,w,h,draw){
 let t=tex(960,Math.round(960*h/w),draw)
 return mesh(g,new T.PlaneGeometry(w,h),flat(0xffffff,{map:t,transparent:true}),x,y,z)
}
function place(p,x,y,z,angle=0){let g=grp(p);g.position.set(x,y,z);g.rotation.y=angle;return g}
function rod(g,m,a,b,r){let v=V(...b).sub(V(...a)),c=V(...a).addScaledVector(v,.5),o=cyl(g,m,...c.toArray(),r,v.length(),'y',14);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
const exhibits=new T.Group(),exhibitsRight=new T.Group() // interactive props on the left and right walls, kept out of the merged wall meshes
// open laptop on the red-top toolbox, showing the drag-racing game it opens
{
 const lap=place(exhibitsRight,1.4,1.347,.66,.18);lap.userData.item='laptop'
 box(lap,steel,0,.009,0,.38,.018,.26,.006);box(lap,black,0,.0185,-.03,.33,.002,.13);box(lap,dark,0,.0185,.085,.12,.002,.065)
 const lid=place(lap,0,.018,-.128);lid.rotation.x=-.3
 box(lid,steel,0,.125,-.005,.38,.25,.01,.005);box(lid,black,0,.125,.0005,.366,.236,.002)
 const run=newRun();Object.assign(run,{phase:'run',x:188,v:53,gear:4,rpm:6350,t:7.412,light:4})
 mesh(lid,new T.PlaneGeometry(.35,.197),flat(0xffffff,{map:tex(1024,576,a=>drawRace(a,1024,576,run,null))}),0,.128,.002)
}
for(let i=0;i<2;i++){
 let g=place(exhibits,-3.58+i*.81,2.337,.317)
 g.userData.item=i?'maryland':'diploma'
 box(g,black,0,0,0,.769,.615,.09,.018)
 box(g,gold,0,0,.048,.714,.56,.014)
 box(g,cream,0,0,.058,.693,.54,.012)
 printFace(g,0,0,.066,.609,.457,(a,w,h)=>{
 a.fillStyle='#fff4d8';a.fillRect(0,0,w,h)
 a.strokeStyle='#98703a';for(let d of [16,25,31]){a.lineWidth=d==25?6:2;a.strokeRect(d,d,w-2*d,h-2*d)}
 a.textAlign='center';a.fillStyle=i?'#643c36':'#1b3040';a.font='bold 41px Georgia';a.fillRect(420,96,120,6)
 a.font='bold 53px Georgia';a.fillText(i?'University of Maryland':'Arizona State University',480,206,812)
 a.font='italic 46px Georgia';a.fillText(i?'Bachelor’s in Sociology':'Master’s in Computer Science',480,311,795)
 a.font='bold 39px Georgia';a.fillText(i?'2011':'2022',480,402)

 for(let x of [238,722])a.fillRect(x-114,563,228,3)
 for(let j of [-1,1]){a.fillStyle='#933121';a.beginPath();a.moveTo(479,555);a.lineTo(480+j*78,641);a.lineTo(480+j*27,628);a.fill()}
 for(let r of [67,57,49,40]){a.fillStyle=r%2&&r!=57?'#c79837':'#946422';a.beginPath();a.arc(480,539,r,0,pi*2);a.fill()}
 })
}
// Openable storage. Click a door and it swings open (an easter egg).
// The three cabinets above the bench hold electronics gear; the two tall lockers by the exit hold work clothes, a backpack and a photo.
const lockers=[]
// A local solid follows its parent through every door rotation. It has no
// renderable geometry, so it cannot affect reflections or the hover highlight.
function lockerHitArea(group,center,size){
 const volume=new T.Box3().setFromCenterAndSize(center,size)
 const inverse=new T.Matrix4(),local=new T.Ray(),point=V()
 group.raycast=function(caster,hits){
  local.copy(caster.ray).applyMatrix4(inverse.copy(this.matrixWorld).invert())
  if(!local.intersectBox(volume,point))return
  point.applyMatrix4(this.matrixWorld)
  const distance=point.distanceTo(caster.ray.origin)
  if(distance>=caster.near&&distance<=caster.far)hits.push({object:this,distance,point:point.clone()})
 }
}
{
 const shellMat=mat(0x171a20,.45),liner=mat(0x4a525d,.2,.75),navy=mat(0x2c4f86,0,.9),navyDark=mat(0x1d3559,0,.9),canvas=mat(0x6b7a45,0,.9),canvasDark=mat(0x4c5830,0,.9),tan=mat(0x9a6a3c,.05,.8),hardHat=mat(0xf2c21a,.1,.5),tape=flat(0xe9dfa8),meter=mat(0xf0b400,.05,.6),drawer=mat(0xc8d3dc,.1,.5),board=mat(0xf3efe2,0,.8)
 const photo=new Image();photo.src=lockerPhoto;await photo.decode()
 const photoMat=flat(0xffffff,{map:tex(photo.width,photo.height,a=>a.drawImage(photo,0,0))})
 const t=.014
 const build=(parent,x,y,z,w,h,d,swing,tall,side=1)=>{ // side -1 hinges the door on its left edge instead
  const n=lockers.length,g=place(parent,x,y,z);g.userData.item='locker'+n
  box(g,liner,0,0,-d/2+t/2,w-.004,h-.004,t)
  for(const k of sg){box(g,shellMat,k*(w/2-t/2),0,0,t,h,d,.004);box(g,shellMat,0,k*(h/2-t/2),0,w,t,d,.004)}
  for(const k of sg)box(g,liner,k*(w/2-t-.001),0,0,.002,h-t*2,d-t)
  // the door hangs on its right edge, so the inside faces the room when it swings open
  const hinge=place(g,side*(w/2-.004),0,d/2)
  box(hinge,shellMat,side*(-w/2+.004),0,.008,w-.008,h-.006,.016,.004)
  box(hinge,liner,side*(-w/2+.004),0,-.0005,w-.04,h-.04,.002)
  if(tall){box(hinge,steel,side*(-w+.09),-.05,.03,.045,.268,.03,.012);for(let v=0;v<5;v++)box(hinge,black,side*(-w/2+.004),.71+v*.057,.0165,.435,.029,.003)}
  else{box(hinge,steel,-w+.05,0,.021,.014,.12,.012,.004);for(let v=0;v<3;v++)box(hinge,black,-w/2+.004,h/2-.05-v*.018,.0165,w*.5,.006,.002)}
  lockerHitArea(g,V(0,0,0),V(w,h,d))
  lockerHitArea(hinge,V(side*(-w/2+.004),0,.009),V(w,h,.023))
  lockers.push({g,hinge,open:0,target:0,swing:swing*side,tall})
  return {g,hinge,w,floor:-h/2+t}
 }
 const shelf=(g,w,d,y)=>box(g,liner,0,y,-.01,w-t*2,.012,d-.06)
 // --- cabinets above the bench ---
 { // multimeter with its leads, and spools of hook-up wire
  const {g,floor}=build(exhibits,-1.83425,2.195,.465,.3815,.46,.5,2)
  const m=place(g,-.07,floor,.02,.25);m.rotation.x=-.18
  box(m,meter,0,.1,0,.1,.19,.04,.014);box(m,black,0,.15,.021,.075,.05,.002);box(m,mat(0x9fb5a3,0,.6),0,.15,.0225,.062,.038,.001)
  cyl(m,black,0,.075,.024,.03,.01,'z',24);box(m,white,0,.085,.03,.006,.022,.002)
  for(const [k,c] of [[-1,black],[1,red]]){cyl(m,c,k*.025,.022,.022,.007,.006,'z',10);line(g,c,[[-.07+k*.02,floor+.03,.05],[-.05+k*.05,floor+.006,.12],[.02+k*.03,floor+.006,.14],[.08,floor+.008,.08+k*.03]],.004,true)}
  for(const [n,c] of [red,blue,black,mat(0x2e9d4f,0,.6)].entries()){cyl(g,c,.1,floor+.03+n*.052,-.08,.045,.042,'y',22);for(const q of sg)cyl(g,dark,.1,floor+.03+n*.052+q*.023,-.08,.055,.004,'y',22)}
 }
 { // component organiser: a cabinet of small parts drawers, with reels of solder beside it
  const {g,floor}=build(exhibits,-1.248,2.195,.465,.763,.46,.5,2)
  box(g,dark,-.12,floor+.17,-.06,.44,.34,.16,.008)
  for(let r=0;r<5;r++)for(let c=0;c<6;c++){box(g,drawer,-.12+(c-2.5)*.07,floor+.04+r*.064,.022,.062,.054,.006,.002);box(g,black,-.12+(c-2.5)*.07,floor+.03+r*.064,.027,.026,.008,.004)}
  for(let n=0;n<3;n++){const y=floor+.03+n*.058;cyl(g,silver,.24,y,-.04,.05,.04,'y',24);for(const q of sg)cyl(g,blue,.24,y+q*.022,-.04,.06,.004,'y',24)}
  for(let n=0;n<2;n++)box(g,n?mat(0xe8862a,.05,.6):drawer,.24,floor+.015+n*.03,.13,.16,.028,.11,.006).rotation.y=n*.2
 }
 { // bench power supply, breadboards and a tray of microcontroller boards
  const {g,floor}=build(exhibits,-.471,2.195,.465,.763,.46,.5,2)
  const psu=place(g,-.19,floor,-.04,.12)
  box(psu,mat(0x8d949c,.5,.45),0,.08,0,.26,.16,.22,.008);box(psu,black,0,.08,.111,.25,.15,.002)
  label(psu,'12.0V',-.055,.115,.113,.12,.05,'#ff5a4d','#190707');label(psu,'1.50A',-.055,.058,.113,.12,.05,'#6df08a','#07190b')
  for(const y of [.115,.058])cyl(psu,dark,.06,y,.118,.02,.014,'z',20)
  for(const [k,c] of [[-1,black],[1,red]])cyl(psu,c,.095+k*.0,.03+(k>0?.03:0),.118,.011,.016,'z',14)
  for(let n=0;n<2;n++){const b=place(g,.16,floor+.008+n*.02,.04+n*.02,.15-n*.3);box(b,board,0,0,0,.24,.014,.085,.003);for(const q of sg)box(b,red,0,.0075,q*.034,.22,.001,.004);box(b,dark,0,.0075,0,.22,.001,.006)}
  box(g,dark,.2,floor+.012,-.13,.2,.024,.12,.004)
  for(let n=0;n<3;n++){box(g,teal,.14+n*.06,floor+.028,-.13,.045,.006,.09);box(g,black,.14+n*.06,floor+.034,-.15,.03,.008,.03);box(g,silver,.14+n*.06,floor+.034,-.1,.02,.008,.014)}
 }
 // --- tall lockers by the exit ---
 { // spare jumpsuit on a hanger, hard hat on the shelf, boots on the floor
  const {g,w,floor}=build(exhibitsRight,-1.65,1.137,.464,.735,2.273,.531,1.85,true,-1)
  shelf(g,w,.531,.86)
  rod(g,steel,[-w/2+t,.76,0],[w/2-t,.76,0],.009)
  line(g,steel,[[0,.76,0],[0,.72,0]],.004);line(g,black,[[-.19,.64,0],[0,.71,0],[.19,.64,0]],.008)
  box(g,navy,0,.38,0,.38,.56,.12,.05)
  for(const k of sg){box(g,navy,k*.235,.36,0,.11,.56,.1,.045).rotation.z=k*.09;box(g,navy,k*.095,-.3,0,.17,.86,.11,.05);box(g,navyDark,k*.095,-.71,.002,.172,.05,.112,.01)}
  for(const k of sg)box(g,navyDark,k*.055,.66,.03,.11,.05,.08,.012).rotation.z=-k*.5
  box(g,steel,0,.25,.061,.008,.82,.002);box(g,navyDark,0,.09,.002,.385,.05,.122,.01)
  box(g,white,.1,.52,.061,.1,.045,.002);box(g,red,-.1,.52,.061,.1,.014,.002)
  for(const k of sg)box(g,navyDark,k*.1,.3,.061,.11,.1,.003,.002)
  const hat=place(g,-.08,.866,.02)
  mesh(hat,new T.SphereGeometry(.13,28,14,0,pi*2,0,pi/2),hardHat).scale.set(1,.9,1.15)
  cyl(hat,hardHat,0,.005,.025,.152,.01,'y',28).scale.set(1,1,1.2);box(hat,hardHat,0,.065,0,.026,.117,.27,.01)
  for(const k of sg){
   const boot=place(g,k*.11,floor,.0,k*.1)
   box(boot,black,0,.02,0,.13,.04,.34,.014);box(boot,tan,0,.078,.03,.12,.085,.27,.034);box(boot,tan,0,.19,-.075,.115,.19,.14,.036)
   for(let n=0;n<4;n++)box(boot,black,0,.12+n*.032,-.003,.07,.006,.004)
  }
 }
 { // backpack, cap, toolbox, bottle and mug, with the photo taped inside the door
  const {g,hinge,w,floor}=build(exhibitsRight,-.91,1.137,.464,.735,2.273,.531,2.7,true) // opens wide so the photo inside the door faces the room
  shelf(g,w,.531,.86);shelf(g,w,.531,-.1)
  const pack=place(g,-.06,-.094,-.02,.15);pack.scale.setScalar(1.75)
  box(pack,canvas,0,.16,0,.24,.32,.15,.05);box(pack,canvasDark,0,.1,.075,.18,.14,.04,.02);box(pack,canvasDark,0,.27,.07,.2,.02,.02,.008)
  line(pack,black,[[-.05,.31,0],[-.03,.36,0],[.03,.36,0],[.05,.31,0]],.008,true)
  for(const k of sg)line(pack,black,[[k*.07,.3,.07],[k*.085,.16,.085],[k*.08,.03,.07]],.009,true)
  box(pack,steel,0,.215,.077,.16,.004,.002)
  cyl(g,red,-.14,.906,-.02,.1,.075,'y',24);box(g,red,-.14,.876,.11,.17,.01,.13,.005);cyl(g,white,-.14,.945,-.02,.016,.005,'y',10)
  for(let n=0;n<3;n++)box(g,[navy,navyDark,board][n],.15,.89+n*.05,-.03,.26,.048,.3,.016)
  box(g,red,-.05,floor+.11,.0,.46,.2,.24,.015);box(g,black,-.05,floor+.215,.0,.47,.02,.25,.006);line(g,black,[[-.17,floor+.225,0],[-.12,floor+.29,0],[.02,floor+.29,0],[.07,floor+.225,0]],.012,true)
  for(const k of sg)box(g,steel,-.05+k*.15,floor+.16,.123,.04,.05,.008,.003)
  cyl(g,blue,.26,floor+.14,-.06,.05,.28,'y',20);cyl(g,black,.26,floor+.3,-.06,.03,.04,'y',16)
  cyl(g,white,.25,-.04,.08,.05,.11,'y',22);ring(g,white,.302,-.04,.08,.032,.009);cyl(g,black,.25,.0155,.08,.043,.002,'y',22)
  const pw=.4,ph=pw*photo.height/photo.width
  const pic=place(hinge,-w/2+.004,.32,-.0025);pic.rotation.y=pi;pic.rotation.z=.035
  box(pic,white,0,0,-.0005,pw+.03,ph+.03,.001)
  mesh(pic,new T.PlaneGeometry(pw,ph),photoMat,0,0,.0005)
  for(const k of sg)box(pic,tape,k*.13,ph/2+.008,.001,.09,.036,.0006).rotation.z=k*.2
 }
}
// desk models on the bench under the stickers, built at real size in metres and scaled down
{
 const pane=mat(0x0a1118,.3,.12),lampWhite=flat(0xf4fbff),lampRed=flat(0xff2a3a),rubberBlack=mat(0x0d0e11,0,.85)
 const wheel=(g,m,x,y,z,rad,wide,hub)=>{cyl(g,rubberBlack,x,y,z,rad,wide,'z',28);cyl(g,m,x,y,z,rad*hub,wide+.04,'z',20);cyl(g,rubberBlack,x,y,z,rad*.16,wide+.07,'z',10)}
 // Rivian R1T pickup in Rivian Blue, 1:15. Side profiles are drawn in x (length) and y (height), then extruded across the width.
 const truck=place(exhibits,-3.44,1.111,.68,-.55);truck.userData.item='truck';truck.scale.setScalar(1/15)
 const rivianBlue=mat(0x4a82bd,.45,.28),alloyGrey=mat(0x8a9097,.7,.35)
 const slab=(g,m,shape,width,z=0,bevel=.05)=>{const geo=new T.ExtrudeGeometry(shape,{depth:width-bevel*2,bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:3,curveSegments:16});geo.translate(0,0,-(width-bevel*2)/2);return mesh(g,geo,m,0,0,z)}
 const poly=pts=>{const sh=new T.Shape();pts.forEach(([x,y],n)=>sh[n?'lineTo':'moveTo'](x,y));sh.closePath();return sh}
 const axles=[1.88,-1.57]
 // body: long hood, level shoulder line under the cab, then a step down into the open bed
 const body=new T.Shape()
 body.moveTo(2.66,.44);body.lineTo(2.72,.66);body.lineTo(2.71,1.0);body.quadraticCurveTo(2.7,1.13,2.5,1.16)
 body.lineTo(1.15,1.25);body.lineTo(-1.0,1.27);body.lineTo(-1.0,1.0);body.lineTo(-2.73,1.0);body.lineTo(-2.71,.5);body.lineTo(-2.6,.44)
 for(const x of [-1.57,1.88]){body.lineTo(x-.53,.44);body.absarc(x,.43,.53,pi,0,true)}
 body.closePath()
 slab(truck,rivianBlue,body,1.98,0,.07)
 box(truck,black,.15,.5,0,2.36,.17,2.0)
 // black arch flares
 for(const x of axles){const arch=new T.Shape();arch.absarc(x,.43,.61,pi,0,true);arch.absarc(x,.43,.53,0,pi,false);arch.closePath();slab(truck,black,arch,2.03,0,.01)}
 // cab over the middle of the truck: raked windshield, flat roof, upright back with a thick rear pillar
 slab(truck,pane,poly([[1.12,1.25],[.5,1.84],[-.92,1.86],[-1.0,1.7],[-1.0,1.25]]),1.7,0,.03)
 slab(truck,rivianBlue,poly([[.6,1.83],[.48,1.9],[-.95,1.92],[-1.02,1.84]]),1.78,0,.03)
 for(const z of [-.86,.86]){
  slab(truck,rivianBlue,poly([[1.22,1.25],[1.08,1.25],[.47,1.86],[.6,1.86]]),.06,z,.012)
  slab(truck,rivianBlue,poly([[-.6,1.89],[-1.02,1.89],[-1.03,1.25],[-.72,1.25]]),.06,z,.012)
  box(truck,black,.03,1.55,z,.08,.6,.05)
  box(truck,black,1.1,1.34,z*1.2,.1,.1,.16,.03)
  // bed side walls
  slab(truck,rivianBlue,poly([[-1.0,.95],[-1.0,1.27],[-2.73,1.27],[-2.73,.95]]),.1,z*1.093,.02)
 }
 box(truck,rivianBlue,-2.685,1.12,0,.09,.31,1.86,.02)
 box(truck,black,-1.85,1.005,0,1.62,.02,1.78)
 // front: full-width light bar, upright oval lamps, lower grille. Rear: full-width tail light
 box(truck,lampWhite,2.722,1.03,0,.03,.035,1.3)
 for(const z of [-.7,.7]){
  // upright oval lamp with a black rim: two discs and a bar between them
  for(const [m,r,x] of [[black,.1,2.722],[lampWhite,.07,2.74]]){
   for(const y of [.94,1.1])cyl(truck,m,x,y,z,r,.03,'x',20)
   box(truck,m,x,1.02,z,.03,.16,r*2)
  }
 }
 box(truck,black,2.715,.68,0,.03,.26,1.5)
 box(truck,lampRed,-2.735,1.2,0,.03,.06,1.8)
 for(const x of axles)for(const z of [-.9,.9])wheel(truck,alloyGrey,x,.43,z,.43,.3,.6)
 // John Deere 5130ML low-profile tractor, 1:13.5
 const tractor=place(exhibits,-2.93,1.111,.64,-.38);tractor.userData.item='tractor';tractor.scale.setScalar(1/13.5)
 const deere=mat(0x2f7d32,.2,.4),yellow=mat(0xf7d417,.15,.45)
 box(tractor,black,.25,.78,0,3.3,.4,.6,.05)
 box(tractor,deere,1.15,1.28,0,1.75,.6,.8,.12)
 for(const z of [-.405,.405])box(tractor,yellow,1.15,1.2,z,1.6,.06,.012)
 box(tractor,black,2.03,1.26,0,.03,.44,.6)
 for(const z of [-.2,.2])box(tractor,lampWhite,2.05,1.47,z,.03,.09,.16)
 cyl(tractor,black,.75,1.95,.3,.045,.8,'y',12)
 box(tractor,pane,-.75,1.75,0,1.25,.85,1.1,.08)
 for(const x of [-1.36,-.14])for(const z of [-.53,.53])box(tractor,black,x,1.75,z,.07,.9,.07)
 box(tractor,deere,-.75,2.22,0,1.5,.1,1.3,.04)
 box(tractor,deere,-.75,1.3,0,1.3,.12,1.1)
 for(const z of [-.86,.86])box(tractor,deere,-1.0,1.52,z,1.25,.08,.5,.03)
 for(const z of [-.86,.86])wheel(tractor,yellow,-1.0,.75,z,.75,.46,.55)
 for(const z of [-.78,.78])wheel(tractor,yellow,1.6,.48,z,.48,.3,.5)
 box(tractor,black,1.6,.5,0,.14,.14,1.5)
 box(tractor,black,-1.75,.75,0,.3,.14,.9)
}
// company stickers on the tool board under the diplomas, at loose angles
// [image, x, y, tilt, width, remove the image's own white background]
const stickerArt=[[logoBearFlag,-3.70,1.70,-.17,.21,1],[logoRivian,-3.36,1.75,.13,.19],[logoZipcar,-3.02,1.69,-.09,.19],[logoAvis,-3.50,1.45,.08,.31,1],[logoSkully,-3.08,1.42,-.21,.24],[logoAdt,-2.72,1.52,.22,.18]]
const stickerWall=place(exhibits,0,0,0);stickerWall.userData.item='companies'
for(let k=0;k<stickerArt.length;k++){
 const [src,x,y,tilt,width,cutWhite]=stickerArt[k],img=new Image()
 img.src=src;await img.decode()
 const W=img.width,H=img.height
 const art=tex(W,H,a=>{
  a.beginPath();a.roundRect(0,0,W,H,cutWhite?0:12);a.clip();a.drawImage(img,0,0)
  if(!cutWhite)return
  // treat the picture as ink over white paper and remove the paper
  const data=a.getImageData(0,0,W,H),d=data.data
  for(let p=0;p<d.length;p+=4){
   const ink=1-Math.min(d[p],d[p+1],d[p+2])/255
   if(ink<.04){d[p+3]=0;continue}
   for(let c=0;c<3;c++)d[p+c]=Math.max(0,Math.min(255,255-(255-d[p+c])/ink))
   // brighten the ink for a dark wall: greys and navy turn white, colours go to full strength
   const hi=Math.max(d[p],d[p+1],d[p+2]),lo=Math.min(d[p],d[p+1],d[p+2])
   if(hi-lo<70){d[p]=d[p+1]=d[p+2]=245}
   else for(let c=0;c<3;c++)d[p+c]=Math.min(255,d[p+c]*255/hi+40)
   d[p+3]=Math.round(ink*255)
  }
  a.putImageData(data,0,0)
 })
 const s=mesh(stickerWall,new T.PlaneGeometry(width,width*H/W),flat(0xffffff,{map:art,transparent:true}),x,y,.2965+k*.0012)
 s.rotation.z=tilt;s.userData.sticker=true
}
const desk=place(exhibits,-1.26,1.115,.637)
desk.userData.item='solder'
box(desk,blue,0,.009,.04,1.66,.014,.555,.006)
let scope=place(desk,-.482,.2,-.103)
scope.userData.item='scope'
box(scope,rubber,0,0,0,.622,.371,.24,.024)
box(scope,steel,0,0,.115,.598,.348,.023,.01)
printFace(scope,-.081,0,.13,.391,.285,(a,w,h)=>{
 a.fillStyle='#051d2c';a.fillRect(0,0,w,h)
 a.fillStyle='#185266';for(let x=0;x<w;x+=60)a.fillRect(x,0,2,h);for(let y=0;y<h;y+=58)a.fillRect(0,y,w,2)
 a.font='bold 37px monospace';a.fillStyle='#afffff';a.fillText('CH1    5 V      20 ms',38,62)
 for(let i=0;i<2;i++){a.beginPath();a.lineWidth=8;a.strokeStyle=i?'#ffca52':'#54f5e7';for(let x=0;x<w;x++)a.lineTo(x,234+i*260+(i?Math.sign(Math.cos(x/46))*65:Math.sin(x/46)*103));a.stroke()}
})
for(let i=0;i<2;i++)for(let j=-1;j<=1;j++)cyl(scope,i?black:cream,.162+i*.076,.097*j,.145,.028,.051,'z')
for(let j of [-1,1])line(desk,j==1?red:black,[[-.31,.11,.05],[-.31+.05*j,.039,.24],[-.16,.044,.26+j*.04],[.04,.055,.18+j*.04]],.007,true)
const pcb=place(desk,.064,.033,.14,.17)
pcb.userData.item='board'
box(pcb,teal,0,0,0,.342,.021,.204)
box(pcb,black,0,.024,0,.087,.031,.086)
for(let j of sg)for(let i=0;i<11;i++){box(pcb,gold,i*.024-.12,.015,j*.083,.012,.012,.023);box(pcb,silver,i*.007-.035,.017,j*.048,.004,.008,.023)}
for(let i=0;i<3;i++)cyl(pcb,i==1?turq:steel,.12,.039,.049*i-.048,.018,.05)
box(desk,dark,.545,.119,-.104,.37,.205,.28,.023)
label(desk,'350°C',.49,.14,.04,.186,.092,'#78f4fe','#081320')
cyl(desk,blue,.656,.14,.051,.045,.037,'z')
let tip=[.378,.083,.149],grip=[.703,.256,.192]
rod(desk,silver,tip,grip,.018);rod(desk,blue,[.524,.16,.169],grip,.035)
line(desk,black,[grip,[.846,.181,.19],[.85,.052,-.072],[.72,.074,-.19]],.012,true)
box(desk,black,.51,.036,.166,.269,.038,.15)
for(let j=0;j<6;j++){let q=ring(desk,steel,.435+j*.014,.119+j*.0075,.16,.047,.004,'x');q.rotation.z=.49}
cyl(desk,silver,-.682,.078,.184,.081,.123);for(let y of [.024,.143])cyl(desk,blue,-.682,y,.184,.092,.017)
// right-hand rack, middle bay: aftermarket parts
{
 const stainless=mat(0xd6dade,.92,.16),alu=mat(0xb4bbc2,.78,.36),core=mat(0x2a2f36,.6,.5)
 const parts=place(exhibits,2.94,1.066,.65);parts.userData.item='parts' // the Projects section
 // two downpipes: mandrel-bent stainless tube, high-flow cat, flanges at both ends
 for(const [x,z,turn] of [[-.5,.03,.06],[-.46,-.24,-.08]]){
  const d=place(parts,x,0,z,turn)
  line(d,stainless,[[-.3,.05,0],[-.12,.05,0],[.0,.05,-.03],[.1,.07,-.1],[.2,.12,-.13],[.3,.14,-.13]],.04,true)
  cyl(d,stainless,-.19,.05,0,.058,.15,'x',28)
  for(const k of [-1,1])mesh(d,new T.CylinderGeometry(.04,.058,.03,28),stainless,-.19+k*.09,.05,0).rotation.z=k*pi/2
  cyl(d,alu,-.305,.05,0,.064,.012,'x',6);cyl(d,alu,.3,.14,-.13,.06,.012,'x',28)
  cyl(d,black,-.02,.094,-.012,.011,.03,'y',10)
 }
 // two side-mount intercoolers, a mirrored pair: square bar-and-plate core, cast side tank with an inlet port, and a tall outlet pipe
 const fins=mat(0xffffff,.55,.5,{transparent:true,map:tex(256,256,(a,W,H)=>{
  a.fillStyle='#98a0a8';a.fillRect(0,0,W,H)
  a.fillStyle='#2b3037';for(let x=5;x<W;x+=9)a.fillRect(x,0,5,H)
  a.fillStyle='rgba(190,198,206,.75)';for(let y=0;y<H;y+=4)a.fillRect(0,y,W,1.4)
  a.fillStyle='#aab1b8';for(let y=0;y<H;y+=32)a.fillRect(0,y,W,3)
 })})
 for(const [x,z,turn,side] of [[.02,-.14,.2,-1],[.3,.12,.12,1]]){
  const ic=place(parts,x,0,z,turn),w=.27,h=.3,d=.11
  box(ic,core,0,h/2+.012,0,w,h,d-.006)
  for(const f of sg)mesh(ic,new T.PlaneGeometry(w,h),fins,0,h/2+.012,f*(d/2-.002)).rotation.y=f>0?0:pi
  for(const y of [.006,h+.018])box(ic,alu,0,y,0,w+.012,.014,d+.006,.003)
  box(ic,alu,-side*(w/2+.004),h/2+.012,0,.012,h+.02,d+.004)
  // cast tank down one side, deeper at the bottom
  const tx=side*(w/2+.035)
  box(ic,alu,tx,h/2+.012,0,.07,h+.02,d+.01,.022)
  box(ic,alu,tx+side*.018,h*.3,0,.075,h*.5,d+.012,.028)
  // inlet port on the face of the tank, with a beaded lip
  cyl(ic,alu,tx+side*.012,h*.28,d/2+.03,.042,.06,'z',24);ring(ic,alu,tx+side*.012,h*.28,d/2+.058,.042,.006);cyl(ic,core,tx+side*.012,h*.28,d/2+.0605,.036,.002,'z',24)
  // outlet pipe rising from the top of the tank, kicked outward, with a threaded end
  const top=[tx+side*.11,h+.25,-.01]
  line(ic,alu,[[tx,h-.02,0],[tx+side*.012,h+.05,0],[tx+side*.06,h+.14,-.005],[tx+side*.1,h+.22,-.01],top],.033,true)
  for(let n=0;n<4;n++)ring(ic,stainless,top[0]-side*.004*n,top[1]-.011*n,top[2],.035,.004,'y')
  // mounting tabs and the top bracket
  for(const y of [.05,h-.03]){box(ic,alu,tx+side*.05,y,-.02,.05,.012,.05,.004);cyl(ic,black,tx+side*.06,y+.007,-.02,.008,.002,'y',10)}
  box(ic,alu,-side*.05,h+.04,-d/2+.01,.05,.05,.012,.004)
 }
 // two-piece brake rotors: slotted iron ring bolted to an anodised alloy hat
 const iron=mat(0xc9ced3,.85,.3),hat=mat(0x4b453b,.75,.38)
 const slots=mat(0xffffff,.85,.3,{transparent:true,map:tex(512,512,(a,W,H)=>{
  a.fillStyle='#c9ced3';a.fillRect(0,0,W,H)
  a.strokeStyle='#4a5058';a.lineWidth=5;a.lineCap='round'
  for(let n=0;n<16;n++){
   a.save();a.translate(W/2,H/2);a.rotate(n*Math.PI/8)
   for(const [r,len] of [[232,-52],[186,-40]]){a.beginPath();a.moveTo(0,-r);a.quadraticCurveTo(4,-r-len*.6,-20,-r-len);a.stroke()}
   a.restore()
  }
 })})
 for(const [x,y,z,tiltX,tiltZ] of [[.63,.019,.14,0,0],[.6,.19,-.26,1.32,.0]]){
  const r=place(parts,x,y,z);r.rotation.x=tiltX;r.rotation.z=tiltZ
  for(const f of sg)cyl(r,iron,0,f*.012,0,.19,.011,'y',48)
  cyl(r,core,0,0,0,.186,.014,'y',48)
  for(const f of sg)mesh(r,new T.RingGeometry(.108,.189,48),slots,0,f*.0178,0).rotation.x=-f*pi/2
  cyl(r,hat,0,.006,0,.112,.03,'y',40);cyl(r,hat,0,.036,0,.09,.034,'y',40)
  cyl(r,black,0,.0535,0,.034,.002,'y',24)
  for(let n=0;n<5;n++){const q=n*pi*2/5;cyl(r,black,Math.cos(q)*.058,.0535,Math.sin(q)*.058,.008,.002,'y',12)}
  for(let n=0;n<10;n++){const q=n*pi/5;cyl(r,stainless,Math.cos(q)*.101,.0225,Math.sin(q)*.101,.006,.006,'y',8)}
 }
 // ECU: finned alloy case with a multi-pin connector
 const ecu=place(parts,-.5,0,.28,.12)
 box(ecu,alu,0,.032,0,.26,.064,.2,.008)
 for(let n=0;n<8;n++)box(ecu,alu,-.098+n*.028,.07,-.01,.008,.014,.15)
 box(ecu,black,0,.032,.108,.18,.04,.03,.006)
 for(let n=0;n<10;n++)for(let r=0;r<2;r++)box(ecu,gold,-.068+n*.015,.024+r*.016,.124,.006,.006,.004)
 for(const k of sg)for(const q of sg)cyl(ecu,steel,k*.118,.066,q*.088,.008,.006,'y',8)
 box(ecu,white,0,.065,.078,.11,.003,.03)
}
// right-hand rack, bottom bay: car washing gear
{
 const yellow=mat(0xf0c419,.1,.5),lime=mat(0x9bd13a,0,.95),orange=mat(0xf08a24,0,.95),sky=mat(0x4aa3e6,0,.95),greyCloth=mat(0x9aa1a9,0,.95)
 const wash=place(left,2.94,.171,.65)
 // two buckets with wire handles
 for(const [x,z,m] of [[-.6,.08,red],[-.26,-.02,blue]]){
  mesh(wash,new T.CylinderGeometry(.15,.118,.28,32),m,x,.14,z)
  cyl(wash,black,x,.281,z,.14,.003,'y',32);ring(wash,m,x,.28,z,.15,.008,'y')
  line(wash,steel,[[x-.15,.26,z],[x-.13,.15,z+.09],[x,.1,z+.13],[x+.13,.15,z+.09],[x+.15,.26,z]],.005,true)
 }
 // pressure washer: upright body on two wheels, hose coil, spray lance
 const pw=place(wash,.13,0,-.05,-.15)
 box(pw,yellow,0,.26,0,.24,.38,.2,.04);box(pw,black,0,.1,.01,.26,.14,.22,.02);box(pw,black,0,.3,.103,.14,.12,.006)
 for(const k of sg){cyl(pw,rubber,k*.14,.07,-.07,.07,.04,'x',20);cyl(pw,yellow,k*.162,.07,-.07,.03,.004,'x',12)}
 line(pw,black,[[-.1,.44,-.08],[-.1,.6,-.1],[.1,.6,-.1],[.1,.44,-.08]],.012,true)
 for(let n=0;n<5;n++)ring(pw,rubber,.13+n*.009,.3,0,.075,.011,'x')
 cyl(pw,black,0,.12,.125,.018,.03,'z',12)
 rod(pw,black,[.26,.02,.02],[.3,.5,-.08],.012);rod(pw,steel,[.3,.5,-.08],[.31,.62,-.1],.007);rod(pw,black,[.262,.04,.016],[.275,.2,-.016],.022)
 // wash mitts and folded microfiber towels
 for(const [x,z,turn,m] of [[.47,.24,.3,lime],[.62,.2,-.2,sky],[.52,.07,1.2,orange]]){
  const mitt=place(wash,x,0,z,turn);box(mitt,m,0,.028,0,.13,.056,.19,.026);box(mitt,black,0,.028,-.1,.1,.04,.03,.012)
 }
 const cloths=[yellow,sky,greyCloth,orange,lime,greyCloth]
 for(let n=0;n<6;n++)box(wash,cloths[n],.66+(n%2)*.006,.013+n*.025,-.17,.2,.024,.16,.009).rotation.y=(n%3-1)*.05
 for(let n=0;n<3;n++)box(wash,cloths[n+2],.43,.013+n*.025,-.2,.18,.024,.14,.009).rotation.y=.2+n*.06
}
const ochre=mat(0xd69a39,.04,.73)
for(const [x,fabric,large] of [[.586,teal,false],[1.084,clay,false],[1.632,ochre,true]]){
 const g=place(exhibits,x,1.066,.647)
 g.userData.item='seat'
 if(large){
  g.scale.set(1.025,1.16,1.055)
  box(g,rubber,0,.607,-.104,.402,.179,.148,.05)
  box(g,fabric,0,.618,-.035,.302,.134,.091,.04)
  for(const k of sg)box(g,rubber,k*.219,.3,.195,.106,.066,.195,.031)
 }else g.scale.set(.818,.91,.94)
 box(g,black,0,.048,0,.5,.092,.537,.036)
 box(g,rubber,0,.322,-.103,.512,.61,.253,.104).rotation.x=-.21
 box(g,fabric,0,.343,-.022,.374,.507,.126,.059).rotation.x=-.21
 box(g,rubber,0,.139,.092,.527,.163,.456,.073)
 box(g,fabric,0,.197,.15,.365,.098,.32,.046)
 for(let k of sg){
 box(g,rubber,.213*k,.506,-.019,.142,.288,.25,.067).rotation.x=-.23
 box(g,rubber,.225*k,.257,.086,.121,.221,.378,.06).rotation.x=.26
 rod(g,black,[k*.116,.455,.043],[k*.018,.231,.19],.022)
 rod(g,black,[k*.164,.284,.17],[k*.018,.228,.19],.015)
 box(g,cream,k*.087,.392,.098,.055,.114,.032,.014).rotation.x=-.55
 }
 box(g,red,0,.249,.202,.075,.071,.038,.014)
 box(g,fabric,0,.535,-.046,.291,.173,.113,.052)
}
for(let j=0;j<2;j++){
 const fabric=j?clay:teal
 const rocker=place(exhibits,.753+j*.776,.192,.656,j?-.14:.14)
 rocker.userData.item='rocker'
 for(let k of sg){
 line(rocker,steel,[[k*.226,.017,-.28],[k*.226,.017,.229],[k*.226,.052,.282],[k*.226,.152,.206],[k*.226,.49,-.143]],.017,true)
 rod(rocker,black,[k*.226,.044,-.244],[k*.226,.288,.071],.021)
 }
 rod(rocker,steel,[-.226,.02,-.28],[.226,.02,-.28],.017)
 let sling=place(rocker,0,.349,.015);sling.rotation.x=-.782
 box(sling,fabric,0,0,0,.473,.749,.128,.061)
 box(sling,cream,0,.016,.052,.381,.61,.086,.041)
 box(sling,fabric,0,-.078,.108,.399,.097,.036,.016)
 box(sling,fabric,0,-.159,.112,.153,.199,.031,.014)
 line(rocker,rubber,[[-.225,.316,.084],[-.192,.592,.138],[0,.659,.144],[.192,.592,.138],[.225,.316,.084]],.012,true)
 for(let k of sg){rod(rocker,cream,[k*.08,.641,.14],[k*.08,.548,.14],.005);ring(rocker,k==1?gold:teal,k*.08,.533,.14,.036,.012)}
}

const mirror=new Reflector(new T.PlaneGeometry(7.8,9.12),{textureWidth:512,textureHeight:384,multisample:0})
mirror.material.transparent=true;mirror.material.depthWrite=false;mirror.renderOrder=-2
mirror.material.fragmentShader=mirror.material.fragmentShader.replace('blendOverlay( base.rgb, color ), 1.0','base.rgb, .24').replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
vec2 uv=vUv.xy/vUv.w;
vec4 base=vec4(0.);
for(int i=-3;i<=3;i++)base+=texture2D(tDiffuse,uv+vec2(0.,float(i)*.0033))/7.;
`)
mirror.rotation.x=-pi/2;mirror.position.y=.0016;scene.add(mirror)

for(let s of sg){
 let x=s*.853
 box(bay,black,x,.004,0,.704,.006,4.85)
 box(bay,dark,x,.009,0,.65,.006,4.793)
 for(let j of sg){
 box(bay,red,x+j*.319,.012,0,.024,.006,4.74)
 for(let k=0;k<9;k++)box(bay,steel,x,.014,j*(1.884+k*.053),.566,.005,.014)
 }
}
function batch(p){let sets=new Map;p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert()
p.traverse(o=>{if(!o.isMesh||o.material.transparent)return;let a=sets.get(o.material)||[];a.push(o);sets.set(o.material,a)})
for(let [m,a] of sets){if(a.length<2)continue;let parts=a.map(o=>{let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.deleteAttribute("uv");g.applyMatrix4(inv.clone().multiply(o.matrixWorld));o.removeFromParent();return g});mesh(p,mergeGeometries(parts),m)}}
car.remove(lamp);[car,lamp,bay,left,back,right,front].forEach(batch);car.add(lamp);left.add(exhibits);right.add(exhibitsRight)
const contactIcons=await Promise.all([emailIcon,linkedinIcon,githubIcon].map(async src=>{
 const img=new Image()
 img.src=src
 await img.decode()
 return img
}))
const poster=place(back,2.958,1.126,.238)
box(poster,black,0,0,0,1.146,1.126,.071,.019)
box(poster,silver,0,0,.038,1.129,1.109,.02,.009)
const signWidth=1.10,signHeight=1.08
const entries=[...document.querySelectorAll('#links a')]
const contactRows=[
 ['EMAIL',entries[0].textContent],
 ['LINKEDIN','Clinton Masterson'],
 ['GITHUB',new URL(entries[2].href).pathname.slice(1)]
]
const signFace=printFace(poster,0,0,.056,signWidth,signHeight,(a,w,h)=>{
 const red='#c42231',ink='#152031'
 a.fillStyle='#faf9f4';a.fillRect(0,0,w,h)
 a.fillStyle=red;a.fillRect(0,0,w,214)
 a.strokeStyle='white';a.lineWidth=11;a.lineJoin='round';a.beginPath();a.moveTo(112,42);a.lineTo(183,168);a.lineTo(41,168);a.closePath();a.stroke()
 function words(text,x,y,size,color,max=825){a.fillStyle=color;a.font='bold '+size+'px Arial';a.fillText(text,x,y,max)}
 words('!',97,151,88,'white')
 words('EMERGENCY',222,96,83,'white',697)
 words('INFORMATION',225,173,73,'white',695)
 words('Clinton Masterson',55,310,62,ink)
 for(const [i,[name,value]] of contactRows.entries()){
  let y=355+181*i
  a.fillStyle='#c7cbd0';a.fillRect(52,y,w-104,3)
  a.drawImage(contactIcons[i],55,y+38,105,105)
  words(name,197,y+67,32,'#536177')
  words(value,195,y+127,48,ink,622)
  a.strokeStyle=red;a.lineWidth=8;a.beginPath();a.moveTo(853,y+110);a.lineTo(895,y+68);a.lineTo(857,y+68);a.moveTo(895,y+68);a.lineTo(895,y+106);a.stroke()
 }
 a.fillStyle=red;a.fillRect(0,h-16,w,16)
})
// phones have coarse depth buffers: keep the printed face clear of its backing panel so the two never flicker
Object.assign(signFace.material,{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})
const posterLinks=document.createElement('section')
posterLinks.id='posterLinks'
posterLinks.setAttribute('aria-label','Emergency Information — Clinton Masterson')
posterLinks.hidden=true
document.body.append(posterLinks)
const rows=entries.map((entry,i)=>{
 const link=entry.cloneNode(false)
 link.setAttribute('aria-label',contactRows[i].join(' · '))
 link.title=contactRows[i][1]
 posterLinks.append(link)
 return link
})
const exitPoster=document.createElement('button')
exitPoster.textContent='Back to shop'
exitPoster.onclick=()=>select(0)
posterLinks.append(exitPoster)
function openPoster(){
 const at=signFace.getWorldPosition(V())
 select(0,false,{poster:true,pose:[at.x,at.y,at.z+2.7,...at.toArray()]})
}
function positionPosterLinks(){
 posterLinks.hidden=!!move||!focusView?.poster||!back.visible
 if(posterLinks.hidden)return
 const screen=(x,y)=>{
  const p=signFace.localToWorld(V((x/960-.5)*signWidth,(.5-y/943)*signHeight,0)).project(camera)
  return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]
 }
 rows.forEach((link,i)=>{
  const [x,y]=screen(34,356+i*181),[right,bottom]=screen(926,535+i*181)
  Object.assign(link.style,{left:x+'px',top:y+'px',width:(right-x)+'px',height:(bottom-y)+'px'})
 })
 exitPoster.style.top=Math.min(screen(480,943)[1]+16,innerHeight-54)+'px'
}

const views=[[9.55,6.15,12.91,0,.38,0],[3.18,1.51,5.51,0,.764,.5],[6.95,1.18,.01,0,.77,0],[-3.58,1.62,-5.68,0,.767,-.55],[.16,7.78,.001,0,.47,0],[.32,1.208,.012,.17,.933,.75]]
views.push([-.1,2.03,3.34,-3.47,1.82,3.175],[-1.1,1.62,-2.78,-3.17,1.3,-2.94],[-1.24,1.875,1.52,-3.15,1.29,1.26],[-1.15,1.31,-1.01,-3.17,1.025,-1.14])
const topics=[...document.querySelectorAll('#topics>button:not(#contact)')]
// a tab flies to its area and then opens that area's panel, the same as clicking an item there
topics.forEach((b,j)=>b.onclick=()=>select(j+6,false,null,['diploma','parts','scope','seat'][j]))
function contact(show){$('#links').hidden=!show;$('#contact').setAttribute('aria-expanded',show)}
$('#contact').onclick=()=>openPoster() // fly to the contact board on the wall, where the links are
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#topics'))contact(false)})
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!detail.open){if(!$('#links').hidden){contact(false);$('#contact').focus()}else select(0)}})
// Detail panels. The wording and order follow the personal site: Experience then Education, Projects, Hobbies.
// Each entry is [name, subtitle, body, link]; a body may be a list of bullet points, and an entry with only a name is a section heading.
const career=[
 ['Bear Flag Robotics / John Deere (01/2023 - Present)','Group Product Manager, Orchard Autonomy (Promoted from Staff PM 01/2026)',['Launched a retrofit Autonomy system, installed on John Deere tractors. The system uses Lidar & Cameras, along with redundant safety systems, to do airblast spraying in Orchards.','Manage a team of two product managers, focused on Core Autonomy Software & Commercialization.','Built the first ever Multi-Machine autonomous solution at John Deere, allowing up to six machines to be operated by one operator.','Enhanced Operations Center, John Deere’s mobile application, to plan autonomous routes and execute jobs on the farm. Mobile first is an entirely new way of working for our customers.','Conducted 20+ real pilots with customers in their fields to continually improve our product and ensure it can work in their operations']],
 ['Rivian (04/2021 - 12/2022)','Staff Product Manager, Service Platform (Promoted From Sr. PM)',['Created a vision for the future of vehicle service at Rivian, where feeding in past service history from the factory and field service could lead to predicting and solving customers’ issues more quickly.','Built the Vehicle Service Platform at Rivian, ServiceOS, for web and mobile. This system gave customers, service advisors, and technicians access to service performed, work materials, and billing & payments.','Implemented the Containment system for Rivian, capable of putting factory containments or Safety Recalls in place for production vehicles.','Expanded the system to support 3 global markets and all 3 models of Rivian vehicles at the time.']],
 ['Zipcar (03/2019 - 03/2021)','Product Manager, Telematics & Core Platform',['Deployed new hardware that enables instant trips. This hardware allows for increased revenue and lower vehicle operations costs through a reduction in complexity and improved member experience','Led the Platform team through a complete 0-1 rebuild of our systems. This enabled us to build new products and services for our customers and led to the spinoff of Flexcar','Given the Zipcar Value Award of the year for "Delivering Results". This award is chosen by leadership to recognize an individual who has created enduring value through profits and growth.']],
 ['Avis Budget Group - partnered with Zipcar (03/2017 - 03/2019)','Product Manager, Connected Car',['Pitched and built the Avis QuickPass system, available at 63 airport locations to help customers skip the line and get to their destination','Developed the first-ever internal mobile application for the Avis Field Team with an NPS score of 83. This app has driven $5M of annual cost savings by streamlining manual tasks','Built multiple backend products that combined connected vehicle data to automate the rental experience. Savings to date are $15M and growing']],
 ['SKULLY Helmets (06/2015 - 08/2016)','Product Manager',['Conducted extensive product discovery and research with current and potential customers. This led to a next-generation experience utilizing a Head-Up Display to give customers the information they need at a glance.','Led a team of six engineers for the iOS/Android mobile applications, Android helmet application, and helmet firmware']],
 ['ADT Security','Product Manager',['Created the first ever ADT created mobile application, ADT Canopy, from concept to app store release. This application is now a leading product for ADT known as “ADT Go.”','Helped create the LG Smart Security device; product awarded a best Home Automation product of 2017 by PCMag.','Worked on partnerships with Nest, Ring, August, and other home automation companies']]
]
const education=[
 ['Arizona State University','Student (2020 - 2022)',['Masters Degree, Computer Science']],
 ['University of Maryland','Student (2007 - 2011)',['Bachelors Degree, Sociology']]
]
const experience=[...career,['Education'],...education]
const audiProjects=[
 ['Fastest Audi B6 A4 in the Country','','I built the the fastest B6 A4 in the country. It made 464awhp and ran a 12.1.'],
 ['B6 2.7T Swap','','I completed and documented the B6 2.7T Engine Swap. It evolved into a business for 8 years making wiring harnesses'],
 ['Fixing a broken B8 S4','','I bought a B8 S4 with a broken dual clutch transmission and fixed it with new clutches and mechatronic unit']
]
const espProjects=[
 ['ESP32 Temperature Sensor with LCD','','I wanted to make an easy inside/outside temperature sensor utilizing the built-in LCD.','https://github.com/AudiA420T/Weather-ESP32-T-Display-S3'],
 ['ESP32 Door Buzzer System','','My ESP32 will send a push message when someone buzzes, and I can let them in using the Blynk app.','https://github.com/AudiA420T/ESP32-Doorbell-Buzzer']
]
const hobbies=[
 ['Travel','','Egypt, Jordan, Macchu Picchu, Chichen Itza, ran with the Bulls in Pamplona, and still plenty to see.'],
 ['Volunteering','','Former Mentor & President of Fundraising for Minds Matter SF','http://www.mindsmattersf.org/','Minds Matter SF ↗'],
 ['Motorcycles','','Working on anything with an engine'],
 ['Sailing','','ASA 101, 103, 104 Certified']
]
const familyStory=[3,'Personal Life','Clint was born in NJ and moved to San Francisco in 2014. He lives there with his wife and 3 kids (under 3 years old!)',[]]
// logos and photo sets shown with a panel entry, matched on the start of its name.
// Photos are separate files in site/images/projects, loaded only when a panel shows them.
const entryArt={
 'Bear Flag':{logos:[logoBearFlag]},'Rivian':{logos:[logoRivian]},'Zipcar':{logos:[logoZipcar]},'Avis':{logos:[logoAvis]},'SKULLY':{logos:[logoSkully]},'ADT':{logos:[logoAdt]},
 'Arizona State':{logos:[logoAsu]},'University of Maryland':{logos:[logoUmd]},
 'Fastest Audi B6 A4':{photos:['a4',7]},'B6 2.7T Swap':{photos:['swap',8]},'Fixing a broken B8 S4':{photos:['b8s4',6]},'ESP32 Temperature':{photos:['temp',3]},'ESP32 Door':{photos:['buzzer',4]},'Apartment Solar':{photos:['solar',5]}
}
const artFor=name=>{for(const k in entryArt)if(name.startsWith(k))return entryArt[k]}
function carousel(title,[set,count]){
 const box=document.createElement('div'),img=document.createElement('img'),tally=document.createElement('span');box.className='shots'
 let at=0
 const show=()=>{img.src=`images/projects/${set}-${at+1}.jpg`;img.alt=`${title}: photo ${at+1} of ${count}`;tally.textContent=`${at+1} / ${count}`}
 const arrow=(label,step,cls)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=step<0?'‹':'›';b.setAttribute('aria-label',label);b.onclick=e=>{e.stopPropagation();at=(at+step+count)%count;show()};return b}
 img.loading='lazy';img.decoding='async'
 box.append(img,arrow('Previous photo',-1,'prev'),arrow('Next photo',1,'next'),tally);show()
 return box
}
const stories={
 companies:[0,'Experience','',experience],
 truck:[0,'Experience','',experience],
 tractor:[0,'Experience','',experience],
 diploma:[0,'Experience','',experience],
 maryland:[0,'Experience','',experience],
 parts:[1,'Projects','',[espProjects[1],
  ['Apartment Solar Project','','I wanted to learn more about solar and was tired of my PGE bill, so I set up a hybrid system in my apartment with a 10kwh battery. I used an ESP32 to read all CAN information from the battery cells and display that information on a dashboard. Final piece will be sending that information back to my inverter for more precise control.'],
  espProjects[0],audiProjects[1],audiProjects[0],audiProjects[2]]],
 scope:[2,'Hobbies','',hobbies],
 board:[2,'Hobbies','',hobbies],
 solder:[2,'Hobbies','',hobbies],
 seat:familyStory,
 rocker:familyStory
}
const hint=$('#hint'),detail=$('#detail'),canvas=r.domElement,ray=new T.Raycaster()
left.updateWorldMatrix(true,true)
right.updateWorldMatrix(true,true)
const regions=[...exhibits.children,...exhibitsRight.children].map(g=>new T.Box3().setFromObject(g).expandByScalar(g.userData.item?.startsWith('locker')?.85:.01)) // room for an open door
function pickCar(e){
 if(detail.open||move||view===5)return null
 ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera)
 const hit=ray.intersectObject(car.userData.bodyRoot,true)[0]
 if(!hit)return null
 if([left,back,right,front].some(o=>o.visible&&ray.intersectObject(o,true).some(h=>h.distance<hit.distance-.002)))return null
 return 'cabin'
}
function pickPoster(e){
 if(detail.open||move||!back.visible||focusView?.poster)return null
 ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera)
 const hit=ray.intersectObject(poster,true)[0]
 if(!hit)return null
 if([right,left,front,car.userData.bodyRoot].some(g=>g.visible&&ray.intersectObject(g,true).some(h=>h.distance<hit.distance-.002)))return null
 return 'poster'
}
const pick=e=>pickPoster(e)||pickItem(e)||pickCar(e)
function pickItem(e){
 if(detail.open||move)return null
 ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera)
 if(!regions.some(b=>ray.ray.intersectsBox(b)))return null
 let hit=null
 for(const [wall,props] of [[left,exhibits],[right,exhibitsRight]]){
  const first=wall.visible&&ray.intersectObject(props,true)[0]
  if(first&&(!hit||first.distance<hit.distance))hit=first
 }
 if(!hit)return null
 const nearer=o=>o.visible&&ray.intersectObject(o,true).some(h=>h.distance<hit.distance-.002)
 if([left,right].some(wall=>wall.visible&&wall.children.some(o=>o!==exhibits&&o!==exhibitsRight&&nearer(o)))||nearer(car.userData.bodyRoot)||nearer(back)||nearer(front))return null
 let o=hit.object
 while(o&&o!==exhibits&&o!==exhibitsRight){if(o.userData.item){canvas.hitX=o.position.x;return o.userData.item};o=o.parent}
 return null
}
// red halo round whatever the pointer is over: every prop in the hovered section, a locker, or the car.
// Reserve bit 0 for the car silhouette. Each soft edge layer draws once per pixel,
 // even where several parts of an exhibit overlap.
camera.layers.enable(1)
const haloLayers=[[.0024,.095,2],[.0055,.055,4],[.009,.025,8]]
const haloShells=new Map,haloMats=new Map
function haloMat(grow,opacity,bit,outside){
 const id=grow.toFixed(4)+'/'+opacity+'/'+outside
 if(!haloMats.has(id)){
  const m=new T.MeshBasicMaterial({color:0xff3043,side:T.BackSide,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending})
  // push each vertex outward on screen by a fixed fraction of the view, so the halo is the same thickness at any zoom
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec2 haloDir=(normalMatrix*normal).xy;gl_Position.xy+=haloDir/max(length(haloDir),.0001)*vec2('+grow.toFixed(4)+','+(grow*16/9).toFixed(4)+')*gl_Position.w;')}
  m.customProgramCacheKey=()=>'halo'+grow.toFixed(4)
  // for the car, draw only where the car itself was not drawn, so nothing glows through the windows
  m.stencilWrite=true
  m.stencilRef=0
  m.stencilFunc=T.EqualStencilFunc
  m.stencilFuncMask=bit|(outside?1:0)
  m.stencilWriteMask=bit
  m.stencilZPass=T.InvertStencilOp
  haloMats.set(id,m)
 }
 return haloMats.get(id)
}
function haloBuild(root,outside=false){
 const found=[],shells=[]
 root.traverse(o=>{if(o.isMesh&&o.geometry.attributes.normal)found.push(o)})
 if(outside)for(const o of found)for(const m of [o.material].flat()){m.stencilWrite=true;m.stencilRef=1;m.stencilFunc=T.AlwaysStencilFunc;m.stencilZPass=T.ReplaceStencilOp}
 for(const o of found){
  if(o.userData.sticker){
   // Only transparent pixels connected to the outside can carry the rim.
   const src=o.material.map.image,pad=Math.round(src.width*.14),{width,height}=o.geometry.parameters
   const glowMap=tex(src.width+2*pad,src.height+2*pad,(a,w,h)=>{
    a.drawImage(src,pad,pad)
    const pixels=a.getImageData(0,0,w,h),rgba=pixels.data
    const exterior=new Uint8Array(w*h),queue=new Uint32Array(w*h)
    let tail=0
    function visit(i){
     if(!exterior[i]&&rgba[4*i+3]<32){exterior[i]=1;queue[tail++]=i}
    }
    visit(0)
    for(let head=0;head<tail;head++){
     const i=queue[head]
     if(i%w)visit(i-1)
     if(i%w<w-1)visit(i+1)
     if(i>=w)visit(i-w)
     if(i<w*(h-1))visit(i+w)
    }
    // Limit the red falloff to the first few pixels beyond the silhouette.
    a.clearRect(0,0,w,h)
    a.shadowColor='#ff3043'
    for(const blur of [pad*.25,pad*.5,pad*.75]){a.shadowBlur=blur;for(let n=0;n<3;n++)a.drawImage(src,pad,pad)}
    const rim=a.getImageData(0,0,w,h)
    for(let i=0;i<exterior.length;i++){
     const k=i*4
     rim.data[k]=255;rim.data[k+1]=48;rim.data[k+2]=67
     if(!exterior[i]||rgba[k+3]>0)rim.data[k+3]=0
    }
    a.putImageData(rim,0,0)
   })
   const extra=width*2*pad/src.width
   const shell=new T.Mesh(new T.PlaneGeometry(width+extra,height+extra),new T.MeshBasicMaterial({map:glowMap,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending}))
   shell.layers.set(1);shell.raycast=()=>{};shell.visible=false;shell.renderOrder=-1;o.add(shell);shells.push(shell)
   continue
  }
  for(const [grow,opacity,bit] of haloLayers){
   const shell=new T.Mesh(o.geometry,haloMat(grow,opacity,bit,outside))
   shell.layers.set(1);shell.raycast=()=>{};shell.visible=false;shell.renderOrder=5;o.add(shell);shells.push(shell)
  }
 }
 return shells
}
let haloOn=null
function setHalo(key){
 const group=key==null?null:key==='poster'||key==='cabin'||key==='laptop'||key.startsWith('locker')?key:stories[key][0]
 if(group===haloOn)return
 if(haloOn!==null)haloShells.get(haloOn).forEach(o=>o.visible=false)
 haloOn=group;dirty=true // the scene only redraws on demand
 if(group===null)return
 if(!haloShells.has(group)){
  const roots=[]
  if(group==='poster')roots.push(poster)
  else if(group==='cabin')roots.push(car.userData.bodyRoot)
  else for(const props of [exhibits,exhibitsRight])props.traverse(o=>{const item=o.userData.item;if(item&&(item===group||stories[item]?.[0]===group))roots.push(o)})
  haloShells.set(group,roots.flatMap(o=>haloBuild(o,group==='cabin')))
 }
 haloShells.get(group).forEach(o=>o.visible=true)
}
function clearHint(){setHalo(null);hint.hidden=true;canvas.style.removeProperty('cursor')}
let lastHover,press,hoverPoint,focusView=null,readyItem=null,firstFrame=true
const itemCameras={
 diploma:[-2.05,2.39,3.59,-3.44,2.337,3.58],
 maryland:[-2.05,2.39,2.78,-3.44,2.337,2.77],
 scope:[-2.13,1.53,1.82,-3.19,1.315,1.742],
 board:[-2.61,1.51,1.24,-3.045,1.164,1.196],
 solder:[-2.08,1.69,.839,-3.115,1.256,.714],
 parts:[-1.1,1.62,-2.78,-3.17,1.3,-2.94],
 seat:[-1.68,1.548,-.756,-3.128,1.407,-.756],
 rocker:[-1.55,.745,-.753,-3.115,.537,-.753]
}
function inspect(key,x){
 const pose=itemCameras[key].slice()
 if(x>1.1){pose[2]-=.765;pose[5]-=.765}
 select(6+stories[key][0],false,{key,pose})
}
function showHint(e){
 const key=pick(e)
 if(!key){clearHint();return}
 setHalo(key)
 canvas.style.cursor='pointer'
 if(key==='laptop'){hint.hidden=true;return} // an easter egg: it highlights, with no tooltip
 if(key==='poster'){
  hint.querySelector('span').textContent='Emergency Information'
  hint.querySelector('small').textContent='Click to view contact links'
 }else if(key.startsWith('locker')){
  hint.querySelector('span').textContent='Locker'
  hint.querySelector('small').textContent=lockers[+key.slice(6)].target?'Click to close':'Click to open'
 }else if(key==='cabin'){
  hint.querySelector('span').textContent='Cabin'
  hint.querySelector('small').textContent='Audi RS6 · Click to sit inside'
 }else{
  const index=stories[key][0]
  hint.querySelector('span').textContent=topics[index].textContent
  hint.querySelector('small').textContent='Click for details'
 }
 hint.hidden=false
 hint.style.left=Math.max(6,Math.min(innerWidth-hint.offsetWidth-8,e.clientX+16))+'px'
 hint.style.top=(e.clientY+hint.offsetHeight+24<innerHeight?e.clientY+18:e.clientY-hint.offsetHeight-12)+'px'
}
function openItem(key){
 readyItem=null
 clearHint();contact(false);spin(false)
 const [index,title,text]=stories[key]
 $('#category').textContent=index===3?'Clint Masterson':topics[index].textContent
 $('#itemName').textContent=title
 $('#itemStory').textContent=text;$('#itemStory').hidden=!text
 const list=$('#itemList')
 list.replaceChildren();list.hidden=stories[key][3].length===0
 for(const [name,sub,body,link,linkText] of stories[key][3]){
  const row=document.createElement('article')
  if(!sub&&!body){const h=document.createElement('h3');h.textContent=name;row.className='heading';row.append(h);list.append(row);continue}
  const add=(tag,value)=>{const el=document.createElement(tag);el.textContent=value;row.append(el);return el}
  const art=artFor(name)
  if(art?.logos){const strip=document.createElement('div');strip.className='logos';for(const src of art.logos){const im=document.createElement('img');im.src=src;im.alt='';strip.append(im)};row.append(strip)}
  add('strong',name)
  if(sub)add('small',sub)
  if(Array.isArray(body)){const ul=document.createElement('ul');for(const point of body){const li=document.createElement('li');li.textContent=point;ul.append(li)};row.append(ul)}
  else add('p',body)
  if(link){let a=document.createElement('a');a.href=link;a.target='_blank';a.rel='noopener';a.textContent=linkText||'View on GitHub ↗';row.append(a)}
  if(art?.photos)row.append(carousel(name,art.photos))
  list.append(row)
 }
 detail.showModal();detail.scrollTop=0;list.scrollTop=0;updateBack()
}
$('#closeDetail').onclick=()=>detail.close()
detail.addEventListener('click',e=>{
 if(e.target!==detail)return
 const b=detail.getBoundingClientRect()
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)detail.close()
})
$('#inspectItem').onclick=()=>detail.close()
// closing a panel leaves the camera where it is, in the section; a Back to shop button takes the visitor out
const backShop=document.createElement('button')
backShop.id='backShop';backShop.textContent='Back to shop';backShop.hidden=true
backShop.onclick=()=>select(0)
document.body.append(backShop)
function updateBack(){backShop.hidden=!(view>=6&&!detail.open&&!focusView?.poster)}
detail.addEventListener('close',()=>{updateBack();hoverPoint=null})
canvas.addEventListener('pointerdown',e=>{
 hoverPoint=null;clearHint()
 if(press||e.button!==0||!e.isPrimary){press=null;return}
 press={x:e.clientX,y:e.clientY,id:e.pointerId,key:pick(e)}
})
canvas.addEventListener('pointermove',e=>{
 if(press&&Math.hypot(press.x-e.clientX,press.y-e.clientY)>5)press=null
 if(e.buttons||e.pointerType==='touch'||detail.open)return
 hoverPoint=e
})
canvas.addEventListener('pointerup',e=>{
 const start=press;press=null
 if(!start?.key||start.id!==e.pointerId||e.button!==0||Math.hypot(start.x-e.clientX,start.y-e.clientY)>5)return
 if(pick(e)!==start.key)return
 if(start.key==='poster')openPoster()
 else if(start.key==='laptop'){clearHint();spin(false);openGame()}
 else if(start.key.startsWith('locker')){
  // opening a locker flies the camera in to face it; closing it returns to the shop view, like closing a details panel
  const l=lockers[+start.key.slice(6)];l.target=l.target?0:1;dirty=true;hoverPoint=e
  if(l.target){
   for(const o of lockers)if(o!==l)o.target=0
   const at=l.g.localToWorld(V(l.tall?.2*Math.sign(l.swing):0,l.tall?.3:-.02,0)),out=l.g.localToWorld(V(0,0,1)).sub(l.g.localToWorld(V(0,0,0))).normalize()
   const eye=at.clone().addScaledVector(out,l.tall?2.15:1.75);eye.y+=l.tall?.2:.12 // the tall lockers have the car close behind the camera
   select(view,false,{pose:[eye.x,eye.y,eye.z,at.x,at.y,at.z]})
  }else select(0)
 }
 else if(start.key==='cabin')select(5)
 else select(6+stories[start.key][0],false,null,start.key)
})
function leave(){clearHint();hoverPoint=null;press=null}
for(const event of ['pointerleave','pointercancel','wheel'])canvas.addEventListener(event,leave)
window.addEventListener('blur',leave)
canvas.tabIndex=0
canvas.setAttribute('aria-label','Interactive workshop. Use the topic buttons to focus a section and press Enter on the scene for details. Click the car to sit in the cabin.')
canvas.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&view>=6&&!move&&!readyItem)inspect(focusView?.key||['diploma','parts','scope','seat'][view-6],focusView?.pose[5]<-1.1?2:0)
})
let view=0,move,dirty=true,buttons=[...document.querySelectorAll('nav button')]
controls.minDistance=.36;controls.maxDistance=34;controls.maxPolarAngle=pi*.493;controls.enableDamping=true;controls.dampingFactor=.12;controls.autoRotateSpeed=.8
function releasePoster(){if(focusView?.poster){focusView=null;posterLinks.hidden=true}}
function spin(v){if(v)releasePoster();controls.autoRotate=v;$('#spin').setAttribute('aria-pressed',v)}
function select(i,instant=false,focus=null,openKey=null){leave();queueMicrotask(updateBack);if(!focus)for(const l of lockers)l.target=0;readyItem=null;posterLinks.hidden=true;focusView=focus;view=i;spin(false);contact(false);topics.forEach((b,j)=>b.setAttribute("aria-pressed",j+6===i));buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i==j))
// the opening shop view (i 0) sits a little closer than the framing that fits the whole room
let a=focus?.pose||views[i],end=V(...a.slice(3)),v=V(...a).sub(end).multiplyScalar((focus?.poster?Math.max(1,.785/camera.aspect,innerHeight*.655/Math.max(160,innerHeight-(innerWidth<=960?310:210))):focus?Math.max(1,1.03/camera.aspect):i===5?1:i===4?Math.max(1,1.55/camera.aspect):i?Math.max(1,1.39/camera.aspect):.87*Math.max(1,(camera.aspect<1?.75:1.53)/camera.aspect))),to=new T.Spherical().setFromVector3(v),from=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target))
to.theta=from.theta+Math.atan2(Math.sin(to.theta-from.theta),Math.cos(to.theta-from.theta))
move={item:instant?null:focus?.key||openKey,fov:camera.fov,start:controls.target.clone(),end,to,from,time:performance.now()-(instant?1000:0)};dirty=true}
function resize(){
 camera.aspect=innerWidth/innerHeight
 // on phones the title and menu take the top and the help and credit lines the bottom: centre the scene in what is left
 if(innerWidth<=960){
  const bar=$('#topics').getBoundingClientRect(),head=document.querySelector('header').getBoundingClientRect()
  const top=Math.max(head.bottom,bar.left>innerWidth*.1?bar.bottom:0),bottom=innerHeight-document.querySelector('footer').getBoundingClientRect().top
  camera.setViewOffset(innerWidth,innerHeight,0,Math.round((bottom-top)/2-(innerHeight>innerWidth?innerHeight*.07:0)),innerWidth,innerHeight) // the room's floor slab reads lower than its true centre
 }else camera.clearViewOffset()
 camera.updateProjectionMatrix();r.setSize(innerWidth,innerHeight);select(view,true,focusView)}
if(matchMedia('(pointer:coarse)').matches)document.querySelector('footer').innerHTML='Drag to orbit &nbsp; · &nbsp; Pinch to zoom'
window.onresize=resize;resize()
// the shop turns slowly by default until the visitor drags, picks something or changes view (?still keeps it fixed, for tests)
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!location.search.includes('still'))spin(true)
buttons.forEach((b,i)=>b.onclick=()=>select(i))
$('#lights').onclick=e=>{lamp.visible=!lamp.visible;lit.forEach(m=>{m.emissiveIntensity=lamp.visible?1:0});e.currentTarget.setAttribute('aria-pressed',lamp.visible);dirty=true}
$('#reset').onclick=()=>select(0)
$('#home').onclick=()=>select(0)
r.domElement.ondblclick=e=>{if(!move?.item&&!readyItem&&!detail.open&&!pick(e))select(0)}
$('#spin').onclick=()=>{move=null;readyItem=null;spin(!controls.autoRotate)}
// iPhones cannot put a page full screen from a button, so the button is hidden where the browser has no way to do it
{const root=document.documentElement,enter=root.requestFullscreen||root.webkitRequestFullscreen,leave=document.exitFullscreen||document.webkitExitFullscreen
 const can=(document.fullscreenEnabled||document.webkitFullscreenEnabled)&&enter
 if(!can)$('#full').hidden=true
 else $('#full').onclick=()=>{const on=document.fullscreenElement||document.webkitFullscreenElement;Promise.resolve(on?leave.call(document):enter.call(root)).catch(()=>{})}}
controls.addEventListener('start',()=>{releasePoster();move=null;readyItem=null;spin(false)})
controls.addEventListener('change',()=>dirty=true)
function frame(now){requestAnimationFrame(frame)
if(move){let {start,end,to,from,time}=move,t=T.MathUtils.smootherstep(now-time,0,810),f=k=>T.MathUtils.lerp(from[k],to[k],t)
camera.fov=T.MathUtils.lerp(move.fov,view==5?82:view==8&&!focusView?59:34,t);camera.updateProjectionMatrix();controls.target.lerpVectors(start,end,t);camera.position.setFromSphericalCoords(f('radius'),f('phi'),f('theta')).add(controls.target);if(t==1){
 if(move.item)readyItem={key:move.item,after:null}
 move=null;dirty=true
}}
controls.update()
// swing any locker door that is on its way open or shut
{const now=performance.now(),step=Math.min((now-(lockers.last||now))/450,.25);lockers.last=now
for(const l of lockers)if(l.open!==l.target){l.open+=Math.sign(l.target-l.open)*Math.min(Math.abs(l.target-l.open),step||.02);l.hinge.rotation.y=l.swing*l.open*l.open*(3-2*l.open);dirty=true}}
if(readyItem?.after&&now>=readyItem.after)openItem(readyItem.key)
if(!dirty&&(!hoverPoint||hoverPoint===lastHover))return;const repaint=dirty;dirty=false
left.visible=camera.position.x>-2.96
right.visible=camera.position.x<3.04&&!focusView?.poster
back.visible=camera.position.z>-3.36
front.visible=camera.position.z<3.97
if(repaint){
 r.render(scene,camera)
 positionPosterLinks()
 if(firstFrame){firstFrame=false;requestAnimationFrame(()=>pump.finish())}
 if(readyItem&&readyItem.after===null)readyItem.after=performance.now()+360
}
if(hoverPoint&&!move&&(repaint||hoverPoint!==lastHover)){showHint(hoverPoint);lastHover=hoverPoint}
}
pump.stage(61)
await nextPaint()
await install()
pump.stage(85)
await nextPaint()
frame(performance.now())
}
startWorkshop().then(()=>{if(location.search.includes('race'))openGame()}).catch(e=>{pump.fail('Could not load the workshop. Reload to try again.');console.error(e)})
