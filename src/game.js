// Quarter Mile: a small drag-racing game opened from the laptop on the red-top toolbox.
// Right arrow is gas, left is brake, up shifts up, down shifts down. The tachometer reads to 8,000 rpm
// with a 7,000 rpm redline; the engine cuts out just past it, so the run is won on shift timing.

const QUARTER=402.336            // metres
const REDLINE=7000,LIMIT=7250,IDLE=900,TACH_MAX=8000
const GEARS=[4.71,3.14,2.11,1.67,1.29,1,.84,.67],FINAL=3.2,WHEEL=.35
const MASS=2150,GRIP=1.05*9.81   // all-wheel drive on a prepped strip
const SHIFT_TIME=.16

// full-throttle torque in Nm: a broad turbo plateau that falls away towards the redline
function torque(rpm){
 if(rpm<1500)return 380+rpm*.2
 if(rpm<2200)return 680+(rpm-1500)*.17
 if(rpm<5600)return 800
 if(rpm<7000)return 800-(rpm-5600)*.16
 return Math.max(0,576-(rpm-7000)*2.3)
}

export function newRun(){return {phase:'ready',clock:0,light:0,t:0,x:0,v:0,gear:1,rpm:IDLE,shift:0,reaction:null,shifts:0,gas:false,brake:false,result:null,early:false}}

export function step(s,dt){
 s.clock+=dt
 if(s.phase==='staging'){
  // a three-second countdown, one amber per second, then green
  s.light=Math.min(4,1+Math.floor(s.clock))
  if(s.light===4){s.phase='run';s.t=0}
 }
 const free=s.phase==='ready'||s.phase==='staging'
 if(free){
  // held on the line: the throttle only revs the engine
  const target=s.gas?4200+Math.sin(s.clock*30)*120:IDLE
  s.rpm+=(target-s.rpm)*Math.min(1,dt*(s.gas?7:4))
  return
 }
 if(s.phase==='run')s.t+=dt
 if(s.phase==='run'&&s.reaction===null&&s.gas)s.reaction=s.t
 const ratio=GEARS[s.gear-1]*FINAL
 const wheelRpm=s.v/WHEEL*ratio*30/Math.PI
 // below about 3,000 rpm the launch slips the driveline so the engine stays on boost
 const launch=s.gas&&s.gear===1?3000:IDLE
 const rpm=Math.max(wheelRpm,launch)
 s.rpm+=(Math.min(rpm,TACH_MAX)-s.rpm)*Math.min(1,dt*18)
 let force=0
 if(s.shift>0)s.shift-=dt
 else if(s.gas&&s.phase==='run'&&rpm<LIMIT)force=Math.min(torque(rpm)*ratio*.86/WHEEL,MASS*GRIP)
 else force=-MASS*.6*(wheelRpm>IDLE?1:0) // engine braking off the throttle or on the limiter
 if(s.brake||s.phase==='done')force-=MASS*(s.phase==='done'?7:10)
 force-=.5*1.2*.82*s.v*s.v+MASS*9.81*.012*(s.v>0?1:0)
 s.v=Math.max(0,s.v+force/MASS*dt)
 s.x+=s.v*dt
 if(s.phase==='run'&&s.x>=QUARTER){
  s.phase='done'
  s.result={time:s.t-(s.x-QUARTER)/Math.max(s.v,1),mph:s.v*2.23694,reaction:s.reaction,shifts:s.shifts}
 }
}

export function shift(s,dir){
 if(s.phase!=='run'&&s.phase!=='done')return
 const next=s.gear+dir
 if(next<1||next>GEARS.length||s.shift>0)return
 // refuse a downshift that would spin the engine past the limiter
 if(dir<0&&s.v/WHEEL*GEARS[next-1]*FINAL*30/Math.PI>LIMIT)return
 s.gear=next;s.shift=SHIFT_TIME;if(s.phase==='run')s.shifts++
}

// ---- drawing ----
const BLUE='#1f4fd0'
function car(a,x,y,k,spin){
 a.save();a.translate(x,y);a.scale(k,k)
 // shadow
 a.fillStyle='#0007';a.beginPath();a.ellipse(0,2,118,9,0,0,7);a.fill()
 // wagon body in side profile, nose to the right
 a.fillStyle=BLUE;a.beginPath()
 a.moveTo(-112,-18);a.lineTo(-110,-40);a.quadraticCurveTo(-104,-58,-86,-64);a.lineTo(8,-66);a.quadraticCurveTo(30,-62,54,-44)
 a.lineTo(98,-38);a.quadraticCurveTo(114,-34,114,-20);a.lineTo(112,-8);a.lineTo(-108,-8);a.closePath();a.fill()
 a.fillStyle='#16357f';a.fillRect(-110,-16,222,8)
 // glass
 a.fillStyle='#0d1826';a.beginPath();a.moveTo(-88,-58);a.lineTo(6,-60);a.quadraticCurveTo(24,-56,42,-43);a.lineTo(-96,-43);a.closePath();a.fill()
 a.fillStyle=BLUE;for(const px of [-54,-12])a.fillRect(px,-60,4,18)
 // lamps, grey bonnet stripe
 a.fillStyle='#ff3043';a.fillRect(-111,-40,5,9);a.fillStyle='#eaf6ff';a.fillRect(104,-36,8,6)
 a.fillStyle='#8b949e';a.fillRect(56,-44,40,3)
 // wheels
 for(const wx of [-70,72]){
  a.fillStyle='#0b0d10';a.beginPath();a.arc(wx,-8,21,0,7);a.fill()
  a.fillStyle='#c9d0d8';a.beginPath();a.arc(wx,-8,14,0,7);a.fill()
  a.strokeStyle='#30363d';a.lineWidth=3
  for(let n=0;n<5;n++){const t=spin+n*Math.PI*.4;a.beginPath();a.moveTo(wx,-8);a.lineTo(wx+Math.cos(t)*13,-8+Math.sin(t)*13);a.stroke()}
  a.fillStyle='#c81d2c';a.beginPath();a.arc(wx,-8,4,0,7);a.fill()
 }
 a.restore()
}

function tach(a,cx,cy,R,s){
 const A0=Math.PI*.75,A1=Math.PI*2.25,ang=r=>A0+(A1-A0)*r/TACH_MAX
 a.lineCap='butt'
 a.fillStyle='#070b12e6';a.beginPath();a.arc(cx,cy,R*1.16,0,7);a.fill()
 a.strokeStyle='#ffffff30';a.lineWidth=2;a.beginPath();a.arc(cx,cy,R*1.16,0,7);a.stroke()
 a.lineWidth=R*.09
 a.strokeStyle='#dfe7f1';a.beginPath();a.arc(cx,cy,R,ang(0),ang(REDLINE));a.stroke()
 a.strokeStyle='#ff3043';a.beginPath();a.arc(cx,cy,R,ang(REDLINE),ang(TACH_MAX));a.stroke()
 a.textAlign='center';a.textBaseline='middle'
 for(let n=0;n<=8;n++){
  const t=ang(n*1000),c=Math.cos(t),q=Math.sin(t)
  a.strokeStyle=n>=7?'#ff3043':'#dfe7f1';a.lineWidth=R*.035
  a.beginPath();a.moveTo(cx+c*R*.82,cy+q*R*.82);a.lineTo(cx+c*R*1.04,cy+q*R*1.04);a.stroke()
  a.fillStyle=n>=7?'#ff6b78':'#dfe7f1';a.font='700 '+R*.19+'px Arial';a.fillText(n,cx+c*R*.64,cy+q*R*.64)
 }
 const t=ang(Math.min(s.rpm,TACH_MAX))
 a.strokeStyle=s.rpm>=REDLINE?'#ff3043':'#ffb020';a.lineWidth=R*.05;a.lineCap='round'
 a.beginPath();a.moveTo(cx-Math.cos(t)*R*.12,cy-Math.sin(t)*R*.12);a.lineTo(cx+Math.cos(t)*R*.86,cy+Math.sin(t)*R*.86);a.stroke()
 a.fillStyle='#dfe7f1';a.beginPath();a.arc(cx,cy,R*.08,0,7);a.fill()
 a.fillStyle='#9fb0c4';a.font='600 '+R*.13+'px Arial';a.fillText('RPM x1000',cx,cy+R*.42)
 a.fillStyle='#fff';a.font='800 '+R*.3+'px Arial';a.fillText(Math.round(s.rpm/10)*10,cx,cy+R*.72)
 // shift light
 if(s.rpm>6500){a.fillStyle=s.rpm>=REDLINE?'#ff3043':'#ffb020';a.beginPath();a.arc(cx,cy-R*.4,R*.09,0,7);a.fill()}
}

export function draw(a,w,h,s,best,touch){
 const horizon=h*.56,ground=h*.74
 let g=a.createLinearGradient(0,0,0,horizon);g.addColorStop(0,'#0a1222');g.addColorStop(1,'#31466a')
 a.fillStyle=g;a.fillRect(0,0,w,horizon)
 // skyline and grandstand drift past slowly
 for(let n=0;n<34;n++){
  const bx=((n*173-s.x*.9)%(w+260)+w+260)%(w+260)-130,bh=40+(n*53%90)
  a.fillStyle='#16233a';a.fillRect(bx,horizon-bh,70,bh)
  a.fillStyle='#ffd27a55';for(let r=0;r<3;r++)a.fillRect(bx+10+r*18,horizon-bh+12,7,7)
 }
 a.fillStyle='#1b2029';a.fillRect(0,horizon,w,h-horizon)
 a.fillStyle='#2a303b';a.fillRect(0,ground-h*.1,w,h*.2)
 // track markings scroll with the car; 1 metre is `px` pixels
 const px=h/26,carX=w*.3,off=x=>carX+(x-s.x)*px
 a.fillStyle='#ff304388';a.fillRect(0,ground-h*.1,w,3);a.fillRect(0,ground+h*.1-3,w,3)
 a.fillStyle='#e9eef5';for(let m=Math.floor((s.x-12)/8)*8;m<s.x+40;m+=8){const lx=off(m);a.fillRect(lx,ground+h*.045,px*3,4)}
 a.font='700 '+h*.028+'px Arial';a.textAlign='center';a.textBaseline='alphabetic'
 for(const [m,label] of [[0,'START'],[100.6,"330'"],[201.2,'1/8'],[301.8,"1000'"],[QUARTER,'FINISH']]){
  const lx=off(m);if(lx<-80||lx>w+80)continue
  a.fillStyle=m===QUARTER?'#fff':'#ffffffb0';a.fillRect(lx-2,ground-h*.1,m===QUARTER?8:4,h*.2)
  if(m===QUARTER){for(let r=0;r<8;r++){a.fillStyle=r%2?'#fff':'#111';a.fillRect(lx-2,ground-h*.1+r*h*.025,8,h*.025)}}
  a.fillStyle='#dfe7f1';a.fillText(label,lx,ground-h*.115)
 }
 // starting lights
 const tx=off(4);if(tx>-40&&tx<w+40){
  a.fillStyle='#10151d';a.fillRect(tx-13,horizon-h*.2,26,h*.2+h*.06)
  for(let n=0;n<4;n++){
   const lit=s.phase==='staging'?s.light>n&&n<3:n===3&&(s.phase==='run'||s.phase==='done')
   a.fillStyle=n<3?(lit?'#ffb020':'#4a3a12'):(lit?'#2ee36b':'#123d22')
   a.beginPath();a.arc(tx,horizon-h*.17+n*h*.05,h*.017,0,7);a.fill()
  }
 }
 car(a,carX,ground+h*.03,h/520,s.x/WHEEL)
 // dials
 const R=Math.min(w*.11,h*.2)
 const dx=touch?w*.17:0 // on a phone the dials sit clear of the gas pedal
 tach(a,w-R*1.35-dx,h-R*1.3,R,s)
 a.textAlign='center';a.textBaseline='middle'
 a.fillStyle='#070b12e6';a.fillRect(w-R*3.9-dx,h-R*1.9,R*1.25,R*1.5)
 a.fillStyle='#9fb0c4';a.font='600 '+R*.15+'px Arial';a.fillText('GEAR',w-R*3.275-dx,h-R*1.68)
 a.fillStyle=s.shift>0?'#ffb020':'#fff';a.font='800 '+R*.8+'px Arial';a.fillText(s.gear,w-R*3.275-dx,h-R*1.08)
 a.fillStyle='#dfe7f1';a.font='700 '+R*.2+'px Arial';a.fillText(Math.round(s.v*2.23694)+' mph',w-R*3.275-dx,h-R*.56)
 // run clock and progress
 a.textAlign='left';a.fillStyle='#fff';a.font='800 '+h*.07+'px Arial'
 a.fillText((s.result?s.result.time:s.t).toFixed(3)+' s',w*.04,h*.1)
 a.fillStyle='#9fb0c4';a.font='600 '+h*.028+'px Arial'
 a.fillText(Math.min(1320,Math.round(s.x*3.28084))+' / 1320 ft'+(best?'     Best '+best.toFixed(3)+' s':''),w*.04,h*.155)
 a.fillStyle='#ffffff25';a.fillRect(w*.04,h*.185,w*.4,6);a.fillStyle='#ff3043';a.fillRect(w*.04,h*.185,w*.4*Math.min(1,s.x/QUARTER),6)
 // prompts
 a.textAlign='center'
 const banner=(title,sub)=>{a.fillStyle='#070b12d9';a.fillRect(w*.2,h*.25,w*.6,h*.22);a.fillStyle='#fff';a.font='800 '+h*.065+'px Arial';a.fillText(title,w/2,h*.33);a.fillStyle='#c7d3e3';a.font='600 '+h*.03+'px Arial';a.fillText(sub,w/2,h*.41)}
 if(s.phase==='staging'){
  a.fillStyle='#070b12d9';a.beginPath();a.arc(w/2,h*.34,h*.13,0,7);a.fill()
  a.fillStyle='#ffb020';a.font='800 '+h*.17+'px Arial';a.textBaseline='middle';a.fillText(Math.max(1,3-Math.floor(s.clock)),w/2,h*.35)
  a.fillStyle='#c7d3e3';a.font='600 '+h*.03+'px Arial';a.fillText('Go on green',w/2,h*.52);a.textBaseline='alphabetic'
 }
 if(s.phase==='run'&&s.t<.8){a.fillStyle='#2ee36b';a.font='800 '+h*.15+'px Arial';a.fillText('GO',w/2,h*.4)}
 if(s.phase==='done'&&s.v<1){
  const r=s.result
  banner(r.time.toFixed(3)+' s  @  '+r.mph.toFixed(1)+' mph','Reaction '+(r.reaction??0).toFixed(3)+' s   ·   '+r.shifts+' shifts   ·   '+(touch?'Tap Restart':'Press Enter')+' to run again')
 }
}

// ---- overlay ----
let dialog,state,frameId,last,best=null
const held=new Set
export function openGame(){
 if(!dialog){
  dialog=document.createElement('dialog');dialog.id='race'
  dialog.innerHTML=`<style>
#race{padding:0;margin:auto;inset:0;height:fit-content;border:1px solid #ffffff32;border-radius:14px;background:#060a11;color:#f7faff;width:min(1100px,96vw,calc((96dvh - 110px)*16/9));max-height:96dvh;overflow:hidden;box-shadow:0 20px 90px #000c}
#race::backdrop{background:#030914cc;backdrop-filter:blur(4px)}
#race canvas{display:block;position:static;width:100%;height:auto;aspect-ratio:16/9;touch-action:auto;background:#0a1222;cursor:default}
#race .bar{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;font:700 15px Arial}
#race .bar button{all:unset;cursor:pointer;width:32px;height:32px;text-align:center;border-radius:8px;border:1px solid #ffffff32;font-size:18px}
#race .foot{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;justify-content:center;padding:10px 14px;font:13px Arial;color:#c7d3e3}
#race kbd{display:inline-block;min-width:22px;padding:3px 6px;margin-right:6px;border-radius:6px;border:1px solid #ffffff55;background:#172232;color:#fff;font:700 13px Arial;text-align:center}
#race .pads,#race .turn{display:none}
#race .pads button{all:unset;position:absolute;box-sizing:border-box;text-align:center;color:#fff;font:800 13px Arial;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;transition:transform .06s,filter .06s;filter:drop-shadow(0 6px 8px #000a)}
#race .pads button svg{display:block;width:100%;height:100%;pointer-events:none}#race .pads svg text{stroke:none;text-shadow:none;filter:none}#race .pads svg text[font-size='11'],#race .pads svg text[font-size='13']{fill:#20262d}
#race .pads button.on{transform:translateY(5px) scale(.96);filter:drop-shadow(0 1px 2px #000a) brightness(.78)}
#race .pads [data-k=Enter]{border-radius:12px;border:1px solid #ffffff55;background:#172232cc;filter:none}#race .pads [data-k=Enter].on{background:#ff3043;transform:translateX(-50%)}
@media(pointer:coarse){
#race{width:100vw;height:100dvh;max-width:none;max-height:none;border:0;border-radius:0;margin:0}
#race .bar{position:absolute;right:max(10px,env(safe-area-inset-right));top:8px;padding:0;z-index:2}#race .bar span,#race .foot .keys{display:none}
#race .foot{padding:0}
#race canvas{width:100vw;height:100dvh;aspect-ratio:auto}
#race .pads{display:block}
#race .pads [data-k=ArrowUp]{left:max(14px,env(safe-area-inset-left));bottom:calc(18px + 27dvh);width:15vw;height:27dvh}
#race .pads [data-k=ArrowDown]{left:max(14px,env(safe-area-inset-left));bottom:12px;width:15vw;height:27dvh}
#race .pads [data-k=ArrowRight]{right:max(16px,env(safe-area-inset-right));bottom:10px;width:13vw;height:58dvh;transform-origin:50% 100%}
#race .pads [data-k=ArrowRight].on{transform:perspective(300px) rotateX(16deg) scale(.97)}
#race .pads [data-k=Enter]{left:50%;transform:translateX(-50%);top:8px;padding:9px 16px;font-size:13px}
}
@media(pointer:coarse) and (orientation:portrait){
#race canvas,#race .pads{display:none}
#race .turn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;height:100dvh;padding:30px;text-align:center;font:700 20px Arial}
#race .turn i{display:block;background:none;transform:none;margin:0;width:54px;height:92px;border:3px solid #fff;border-radius:10px;animation:raceTurn 1.8s ease-in-out infinite}
#race .turn small{font:14px Arial;color:#c7d3e3}
}
@keyframes raceTurn{0%,25%{transform:none}65%,100%{transform:rotate(-90deg)}}
</style>
<div class=bar><span>Quarter Mile · Audi RS6 Avant</span><button aria-label="Close game">×</button></div>
<canvas width=1280 height=720 aria-label="Quarter mile drag race"></canvas>
<div class=foot><span class=keys><kbd>→</kbd>Gas</span><span class=keys><kbd>←</kbd>Brake</span><span class=keys><kbd>↑</kbd>Upshift</span><span class=keys><kbd>↓</kbd>Downshift</span><span class=keys><kbd>Enter</kbd>Restart</span><span class=keys>Redline 7,000 rpm</span>
</div><div class=turn><i></i>Turn your phone sideways<small>The race plays in landscape</small></div>
<div class=pads><button data-k=ArrowUp aria-label='Shift up'><svg viewBox='0 0 120 100' preserveAspectRatio=none aria-hidden=true><defs><linearGradient id=raceMetal x1=0 y1=0 x2=1 y2=1><stop offset=0 stop-color=#f4f7fa /><stop offset=.45 stop-color=#aab4bf /><stop offset=.55 stop-color=#dfe5eb /><stop offset=1 stop-color=#6f7a86 /></linearGradient></defs><path d='M8 16Q60 2 112 12L103 80Q60 99 21 88Z' fill='url(#raceMetal)' stroke=#20262d stroke-width=2.5 /><path d='M16 22Q60 11 105 19L104 27Q60 19 17 30Z' fill=#ffffff66 /><text x=60 y=62 text-anchor=middle font-family=Arial font-weight=900 font-size=52 fill=#c81d2c>+</text><text x=60 y=82 text-anchor=middle font-family=Arial font-weight=800 font-size=11 letter-spacing=2 fill=#20262d>UP</text></svg></button><button data-k=ArrowDown aria-label='Shift down'><svg viewBox='0 0 120 100' preserveAspectRatio=none aria-hidden=true><defs><linearGradient id=raceMetal x1=0 y1=0 x2=1 y2=1><stop offset=0 stop-color=#f4f7fa /><stop offset=.45 stop-color=#aab4bf /><stop offset=.55 stop-color=#dfe5eb /><stop offset=1 stop-color=#6f7a86 /></linearGradient></defs><path d='M8 16Q60 2 112 12L103 80Q60 99 21 88Z' fill='url(#raceMetal)' stroke=#20262d stroke-width=2.5 /><path d='M16 22Q60 11 105 19L104 27Q60 19 17 30Z' fill=#ffffff66 /><text x=60 y=62 text-anchor=middle font-family=Arial font-weight=900 font-size=52 fill=#c81d2c>−</text><text x=60 y=82 text-anchor=middle font-family=Arial font-weight=800 font-size=11 letter-spacing=2 fill=#20262d>DOWN</text></svg></button><button data-k=Enter>Restart</button><button data-k=ArrowRight aria-label=Gas><svg viewBox='0 0 100 190' preserveAspectRatio=none aria-hidden=true><defs><linearGradient id=raceMetal x1=0 y1=0 x2=1 y2=1><stop offset=0 stop-color=#f4f7fa /><stop offset=.45 stop-color=#aab4bf /><stop offset=.55 stop-color=#dfe5eb /><stop offset=1 stop-color=#6f7a86 /></linearGradient></defs><path d='M24 8Q50 1 76 8L90 168Q50 186 10 168Z' fill='url(#raceMetal)' stroke=#20262d stroke-width=2.5 /><path d='M27 13Q50 7 73 13L74 20Q50 14 26 20Z' fill=#ffffff77 /><rect x=24 y=30 width=13 height=17 rx=4 fill=#14181d /><rect x=43 y=30 width=13 height=17 rx=4 fill=#14181d /><rect x=62 y=30 width=13 height=17 rx=4 fill=#14181d /><rect x=24 y=56 width=13 height=17 rx=4 fill=#14181d /><rect x=43 y=56 width=13 height=17 rx=4 fill=#14181d /><rect x=62 y=56 width=13 height=17 rx=4 fill=#14181d /><rect x=24 y=82 width=13 height=17 rx=4 fill=#14181d /><rect x=43 y=82 width=13 height=17 rx=4 fill=#14181d /><rect x=62 y=82 width=13 height=17 rx=4 fill=#14181d /><rect x=24 y=108 width=13 height=17 rx=4 fill=#14181d /><rect x=43 y=108 width=13 height=17 rx=4 fill=#14181d /><rect x=62 y=108 width=13 height=17 rx=4 fill=#14181d /><rect x=24 y=134 width=13 height=17 rx=4 fill=#14181d /><rect x=43 y=134 width=13 height=17 rx=4 fill=#14181d /><rect x=62 y=134 width=13 height=17 rx=4 fill=#14181d /><text x=50 y=172 text-anchor=middle font-family=Arial font-weight=900 font-size=13 letter-spacing=2 fill=#20262d>GAS</text></svg></button></div>`
  document.body.append(dialog)
  dialog.querySelector('.bar button').onclick=()=>dialog.close()
  dialog.addEventListener('close',()=>{cancelAnimationFrame(frameId);held.clear()})
  const press=(k,down)=>{
   if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Enter'].includes(k))return false
   if(down&&!held.has(k)){
    if(k==='ArrowUp')shift(state,1)
    if(k==='ArrowDown')shift(state,-1)
    if(k==='Enter'){state=newRun();state.phase='staging'}
   }
   down?held.add(k):held.delete(k)
   return true
  }
  dialog.addEventListener('keydown',e=>{if(press(e.key,true)){e.preventDefault();e.stopPropagation()}})
  dialog.addEventListener('keyup',e=>{if(press(e.key,false)){e.preventDefault();e.stopPropagation()}})
  for(const b of dialog.querySelectorAll('.pads button')){
   b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');press(b.dataset.k,true)})
   for(const up of ['pointerup','pointercancel','pointerleave'])b.addEventListener(up,()=>{b.classList.remove('on');press(b.dataset.k,false)})
  }
 }
 state=newRun();state.phase='staging';last=performance.now() // the countdown starts as soon as the game opens
 dialog.showModal()
 const a=dialog.querySelector('canvas').getContext('2d')
 const tick=now=>{
  frameId=requestAnimationFrame(tick)
  let dt=Math.min(.05,(now-last)/1000);last=now
  state.gas=held.has('ArrowRight');state.brake=held.has('ArrowLeft')
  for(let n=0;n<4;n++)step(state,dt/4)
  if(state.result&&(best===null||state.result.time<best))best=state.result.time
  const touch=matchMedia('(pointer:coarse)').matches
  if(touch&&state.phase==='staging'&&matchMedia('(orientation:portrait)').matches)state.clock=0 // hold the countdown until the phone is turned
  const cv=a.canvas,wide=touch?Math.max(1280,Math.round(720*innerWidth/Math.max(1,innerHeight))):1280
  if(cv.width!==wide)cv.width=wide
  draw(a,wide,720,state,best,touch)
 }
 frameId=requestAnimationFrame(tick)
}
