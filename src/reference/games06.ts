import type {ReferenceGame, GameReport} from './types'

/** Eight little stages. Everything, including the skyline and sprites, is drawn locally. */
type Paint = CanvasRenderingContext2D
type Input = [string,string,string[]]
const W=640,H=360, ink='#18152c', paper='#fff3cc', rose='#ff8998', mint='#79e7c6'
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n))
const rnd=(n:number)=>{const v=Math.sin(n*71.777+5)*42931.33;return v-Math.floor(v)}
function rect(c:Paint,x:number,y:number,w:number,h:number,color:string){
 c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function dot(c:Paint,x:number,y:number,r:number,color:string){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
}
function poly(c:Paint,pts:number[],color:string){
 c.beginPath();c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=color;c.fill()
}
function text(c:Paint,s:string,x:number,y:number,size=18,color=paper,align:CanvasTextAlign='center'){
 c.font='bold '+size+'px "IBM Plex Sans", sans-serif';c.textAlign=align;c.textBaseline='middle'
 c.fillStyle='#0b0c21bd';c.fillText(s,x+1,y+2);c.fillStyle=color;c.fillText(s,x,y)
}
function grad(c:Paint,top:string,bottom:string){
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,top);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(0,0,W,H)
}
function glow(c:Paint,x:number,y:number,r:number,color:string){
 const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color+'ac');g.addColorStop(1,color+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function bar(c:Paint,x:number,y:number,w:number,n:number,tone:string){
 rect(c,x-2,y-2,w+4,16,ink);rect(c,x,y,w,12,'#403850')
 rect(c,x,y,w*clamp(n,0,1),12,tone);rect(c,x,y,w*clamp(n,0,1),3,'#fff4c166')
}
function star(c:Paint,x:number,y:number,r:number,tone:string){
 poly(c,[x,y-r,x+r*.24,y-r*.24,x+r,y,x+r*.24,y+r*.24,x,y+r,x-r*.24,y+r*.24,x-r,y,x-r*.24,y-r*.24],tone)
}
function sprite(c:Paint,x:number,y:number,face:number,color:string,walk:number,pose:string,scale=1){
 c.save(); c.translate(Math.round(x),Math.round(y));c.scale(face*scale,scale)
 const crouch=pose==='slide', step=Math.round(Math.sin(walk)*6)
 if(crouch)c.scale(1.18,.47)
 // Boots, jacket, scarf, face and pixel-cut bangs.
 for(const i of [-1,1]){const leg=i*5+i*step;rect(c,leg-4,-17,9,15,ink);rect(c,leg-4,-6,13,6,'#151727');rect(c,leg-3,-5,11,3,'#e2ba99')}
 rect(c,-12,-36,24,22,ink);rect(c,-10,-34,20,17,color);rect(c,-8,-32,4,14,'#fff5cf44')
 rect(c,-12,-36,25,5,'#ffc062');rect(c,-20,-35,12,5,'#de605f')
 rect(c,-14,-55,28,20,ink);rect(c,-10,-51,24,15,'#f3b285');rect(c,11,-44,5,5,'#ffcf9a')
 rect(c,-15,-58,25,9,'#34253a');rect(c,-11,-62,12,7,'#4d3244');rect(c,3,-57,12,6,'#4d3244')
 rect(c,-14,-52,9,13,'#382337');rect(c,-6,-52,8,5,'#382337');rect(c,6,-47,3,5,ink)
 rect(c,3,-41,5,2,'#da8073')
 const arm=pose==='attack'?26:pose==='guard'?14:8
 rect(c,3,pose==='guard'?-35:-29,arm,9,ink);rect(c,4,pose==='guard'?-34:-28,arm-2,6,color)
 rect(c,arm+1,pose==='guard'?-39:-30,9,10,'#f7b887')
 if(pose==='guard'){c.strokeStyle=mint;c.lineWidth=4;c.beginPath();c.arc(6,-31,27,-1.35,1.35);c.stroke()}
 c.restore()
}
type App={step:(dt:number)=>void, draw:(c:Paint)=>void,down:(key:string)=>void,tap?:(x:number,y:number)=>void}
type Host={held:Set<string>,say:(s:string)=>void,end:(win:boolean,s:string)=>void}
function stage(root:HTMLElement,report:GameReport,title:string,controls:Input[],make:(host:Host)=>App){
 const box=document.createElement('div')
 box.style.cssText='display:grid;gap:12px;width:min(100%,860px);min-width:0;justify-items:center;margin:0 auto;padding-bottom:12px'
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;canvas.setAttribute('aria-label',title)
 canvas.style.cssText='display:block;width:100%;height:auto;max-width:100%;aspect-ratio:16/9;image-rendering:pixelated;touch-action:none;border:2px solid #a58996;border-radius:6px;box-sizing:border-box'
 const pad=document.createElement('div');pad.style.cssText='display:flex;flex-wrap:wrap;gap:9px;justify-content:center;align-items:center;width:100%'
 box.append(canvas,pad);root.append(box)
 const c=canvas.getContext('2d')!;c.imageSmoothingEnabled=false
 const held=new Set<string>(),keyboard=new Set<string>(),fingers=new Map<number,string>()
 let phase:'idle'|'play'|'over'='idle',paused=false,won=false,final='',last=0,frame=0,disposed=false
 const actions=new Map<string,HTMLButtonElement>()
 const host:Host={held,say:report,end:(ok,msg)=>{if(phase!=='play')return;phase='over';won=ok;final=msg;report(msg,ok?'win':'loss');start.textContent='Ещё раз';start.hidden=false;pause.hidden=true;held.clear()}}
 let app=make(host)
 const start=document.createElement('button');start.type='button';start.className='pixel';start.textContent='Начать';pad.append(start)
 const pause=document.createElement('button');pause.type='button';pause.textContent='Пауза';pause.hidden=true
 function toggle(){
  if(phase!=='play')return
  paused=!paused;pause.textContent=paused?'Продолжить':'Пауза';blur()
 }
 const begin=()=>{
  if(phase==='play')return
  held.clear();keyboard.clear();fingers.clear()
  if(phase==='over')app=make(host)
  report('');last=performance.now();phase='play';start.hidden=true;paused=false;pause.hidden=false;pause.textContent='Пауза'
 }
 function press(action:string){if(paused||phase==='over')return;if(phase==='idle')begin();held.add(action);app.down(action)}
 function sync(){held.clear();for(const k of keyboard){const a=controls.find(([, ,keys])=>keys.includes(k));if(a)held.add(a[0])}for(const k of fingers.values())held.add(k)}
 function style(b:HTMLButtonElement){b.style.cssText='min-height:44px;min-width:48px;padding:9px 14px;font:600 16px "IBM Plex Sans",sans-serif;touch-action:none;user-select:none;letter-spacing:normal;cursor:pointer;color:#fff0d9;border-radius:5px;border:2px solid #a483a0;background:#322744;box-shadow:inset 0 -3px #211a35'}
 style(start);start.style.background='#724052';start.onclick=begin;style(pause);pause.onclick=toggle
 for(const [id,label,keys] of controls){
  const b=document.createElement('button');b.type='button';b.className='pixel';b.textContent=label;b.title=keys.join(' / ');style(b);pad.append(b);actions.set(id,b)
  b.onpointerdown=e=>{if(e.button!==0||phase==='over')return;e.preventDefault();b.setPointerCapture(e.pointerId);press(id);fingers.set(e.pointerId,id)}
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{fingers.delete(e.pointerId);sync()}
  b.onclick=e=>{if(e.detail===0){press(id);sync()}}
 }
 pad.append(pause)
 function key(e:KeyboardEvent){
  if(e.altKey||e.metaKey||e.ctrlKey||e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement)return
  if(e.code==='KeyP'||e.code==='Escape'){if(!e.repeat)toggle();return}
  if(paused)return
  if((e.target instanceof HTMLButtonElement||e.target instanceof HTMLAnchorElement)&&e.code==='Enter')return
  if(e.code==='Enter'&&phase!=='play'){e.preventDefault();if(!e.repeat)begin();return}
  const action=controls.find(([, ,keys])=>keys.includes(e.code));if(!action)return
  e.preventDefault();if(e.repeat||phase==='over')return
  press(action[0]);keyboard.add(e.code)
 }
 function up(e:KeyboardEvent){keyboard.delete(e.code);sync()}
 function blur(){keyboard.clear();fingers.clear();held.clear();last=0}
 canvas.onpointerdown=e=>{if(paused||phase==='over')return;const b=canvas.getBoundingClientRect();if(phase==='idle')begin();app.tap?.((e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height)}
 function paint(now:number){
  if(disposed)return
  const dt=last?clamp((now-last)/1000,0,.05):0;last=now
  if(phase==='play'&&!paused&&!document.hidden)app.step(dt)
  for(const [name,b] of actions){
   const active=held.has(name)&&!paused&&phase==='play'
   const visual=active?'on':'off'
   if(b.dataset.active!==visual){b.dataset.active=visual;b.style.background=active?'#794263':'#322744';b.style.borderColor=active?'#ffdda3':'#a483a0'}
  }
  app.draw(c)
  if(paused){rect(c,0,0,W,H,'#0e0b21a8');text(c,'Пауза',320,168,30);text(c,'P, Esc или «Продолжить»',320,207,18,mint)}
  if(phase==='idle'){rect(c,0,304,640,56,'#111124ed');text(c,'Нажми «Начать» или коснись сцены',320,331,20)}
  if(phase==='over'){
   rect(c,0,0,W,H,'#0a091da8');rect(c,58,117,524,126,'#17162ef2');rect(c,58,117,524,4,won?mint:rose)
   text(c,won?'Получилось!':'Ещё попытка?',320,151,26,won?mint:rose);text(c,final,320,188,18);text(c,'Enter или «Ещё раз»',320,219,15,'#b3aecb')
  }
  frame=requestAnimationFrame(paint)
 }
 window.addEventListener('keydown',key);window.addEventListener('keyup',up);window.addEventListener('blur',blur);document.addEventListener('visibilitychange',blur)
 paint(performance.now())
 return ()=>{disposed=true;cancelAnimationFrame(frame);window.removeEventListener('keydown',key);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);document.removeEventListener('visibilitychange',blur);box.remove()}
}

function court(c:Paint,boss:boolean,t:number){
 if(boss){
  grad(c,'#161329','#643534')
  for(let i=0;i<6;i++)for(let j=-1;j<12;j++){const x=j*61+(i%2)*31;rect(c,x,i*26,59,24,rnd(i*17+j)>.5?'#302333':'#382834');rect(c,x,i*26+1,56,2,'#4c3541')}
  for(let i=0;i<5;i++){const x=12+i*149;rect(c,x,0,22,163,'#1c1a2d');rect(c,x+4,0,6,160,'#523641');rect(c,x-4,138,30,23,'#261c2b')}
  for(let y=156;y<360;y+=22)for(let x=-40;x<650;x+=68){const dx=x+((y-156)/22%2)*34;rect(c,dx,y,66,20,rnd(x+y)>.5?'#442c38':'#4a3039')}
  for(const x of [60,175,465,580]){rect(c,x-3,108,6,30,'#281925');glow(c,x,99,59,'#fb8435');poly(c,[x-8,105,x+Math.sin(t*7+x)*5,81,x+8,105,x,110],'#ec7132');dot(c,x,103,5,'#ffdc87')}
  for(let i=0;i<29;i++){const x=(i*83)%640,y=295-(t*20+i*53)%223;rect(c,x,y,2,3,'#ffc3907f')}
 }else{
  grad(c,'#749bb9','#e9d3ad')
  for(let i=0;i<5;i++){const x=i*147-30;rect(c,x,57,132,153,'#bd8868');rect(c,x,53,132,9,'#6b5b58');for(let u=0;u<4;u++)for(let v=0;v<3;v++){rect(c,x+12+29*u,74+40*v,19,27,'#fcdaa3');rect(c,x+14+29*u,76+40*v,15,21,'#526479')}}
  for(let i=0;i<10;i++){const x=i*76-11;rect(c,x-3,95,12,146,'#654536');for(let j=0;j<13;j++){dot(c,x+rnd(j*21+i)*87-44,65+rnd(j*13-i)*85,17+rnd(j+i)*21,['#426b4e','#63934f','#83a957'][j%3])}}
  rect(c,0,204,640,156,'#b28769');rect(c,0,188,640,37,'#68894d');rect(c,0,222,640,5,'#e3c199')
  for(let i=0;i<20;i++)rect(c,rnd(i+3)*610,238+rnd(i*4)*92,8+rnd(i)*16,2,'#956d5777')
  for(const x of [28,457]){rect(c,x,170,135,11,'#453238');rect(c,x+9,177,8,40,'#382a3a');rect(c,x+120,177,8,40,'#382a3a');rect(c,x,192,135,8,'#835049')}
  sprite(c,78,232,1,'#ef9550',0,'idle',.8);sprite(c,550,232,-1,'#699ee5',0,'idle',.82)
 }
}
const fights:Input[]=[['left','←',['ArrowLeft','KeyA']],['right','→',['ArrowRight','KeyD']],['strike','Удар',['KeyJ','Space']],['guard','Блок',['KeyK','KeyX']],['dash','Рывок',['ShiftLeft','ShiftRight','KeyL']]]
function duel(host:Host,boss:boolean):App{
 let t=0,x=180,foe=448,hp=5,enemy=boss?10:8,wind=2,hit=0,cd=0,inv=0,dash=0,opening=0,streak=0,lastStrike=-3,flash=0,msg='',msgFor=0
 const max=enemy
 let fury=0,roundTwo=false,perfect=0,guardTime=-5
 const inRange=()=>Math.abs(foe-x)<=105
 function prompt(s:string){msg=s;msgFor=.82;host.say(s)}
 function down(a:string){
  const face=foe>=x?1:-1
  if(a==='guard')guardTime=t
  if(a==='special'&&!boss&&fury>=3){
   if(!inRange()){prompt('Подойди ближе');return}
   fury=0;enemy=Math.max(0,enemy-3);flash=.4;hit=.38;opening=0;prompt('Звёздное комбо! −3')
   if(!enemy)host.end(true,'Дружеский матч за тобой!')
   return
  }
  if(a==='dash'&&dash<=0){dash=1.55;inv=.43;x=clamp(x+(host.held.has('left')?-1:host.held.has('right')?1:-face)*92,35,605);prompt('Рывок!');return}
  if(a!=='strike'||cd>0||host.held.has('guard'))return
  cd=.38;hit=.21
  if(!inRange()){prompt('Подойди ближе');return}
  if(wind<.48&&opening<=0){prompt('Защита соперника!');return}
  streak=t-lastStrike<1.1?streak+1:1;lastStrike=t
  const points=boss&&perfect>0?3:opening>0||(!boss&&streak%3===0)?2:1
  if(!boss)fury=Math.min(3,fury+1)
  perfect=0
  enemy=Math.max(0,enemy-points);flash=.2;opening=0;foe=clamp(foe+face*12,44,596)
  if(boss&&enemy<=5&&!roundTwo){roundTwo=true;wind=Math.max(.95,wind);prompt('Фаза II · Темп растёт!')}
  else prompt(points===3?'Точный ответ! −3':points===2?'Комбо! −2':streak>1?streak+' подряд!':'Попадание!')
  if(!enemy)host.end(true,boss?'Хранитель уступил дорогу.':'Дружеский матч за тобой!')
 }
 return {down,tap:(px,py)=>{if(py<110){down('dash');return}if(Math.abs(px-foe)<76)down('strike');else x=clamp(x+Math.sign(px-x)*42,35,605)},
  step(dt){
   t+=dt;perfect-=dt;wind-=dt;hit-=dt;cd-=dt;inv-=dt;dash-=dt;opening-=dt;flash-=dt;msgFor-=dt
   const dir=Number(host.held.has('right'))-Number(host.held.has('left'))
   x=clamp(x+dir*dt*(host.held.has('guard')?78:183),33,607)
   const hard=boss&&enemy<=5,dx=x-foe
   if(opening<=0&&wind>.57&&Math.abs(dx)>60)foe+=Math.sign(dx)*Math.min(Math.abs(dx)-60,dt*(hard?157:108))
   if(wind<=0){
    if(Math.abs(x-foe)<116&&inv<=0){
     if(host.held.has('guard')){
      opening=.82
      if(boss&&t-guardTime<.27){perfect=.84;prompt('Идеальный блок! Ответ ×3')}
      else prompt('Блок! Твой ход!')
     }
     else{hp--;streak=0;inv=.55;x=clamp(x+Math.sign(dx||1)*26,33,607);prompt('−1 сердце')}
    }else prompt('Уклонение!')
    wind=hard?1.37:boss?2.12:1.79
   }
   if(!hp)host.end(false,'Сердечки закончились.')
   else if(t>45)host.end(false,'Время вышло. Попробуй снова.')
  },
  draw(c){
   court(c,boss,t);const face=x<=foe?1:-1,guard=host.held.has('guard'),active=host.held.has('left')||host.held.has('right')
   for(const xx of [x,foe]){c.fillStyle='#180d254c';c.beginPath();c.ellipse(xx,283,38,7,0,0,Math.PI*2);c.fill()}
   if(wind<.57){rect(c,foe-115,276,230,5,'#ff7252');text(c,'!',foe,161,36,rose)}
   if(inv<=0||Math.floor(inv*18)%2===0)sprite(c,x,282,face,'#488dc9',active?t*17:0,guard?'guard':hit>0?'attack':'idle',1.31)
   sprite(c,foe,282,-face,flash>0?'#fff2ac':boss?'#a32f54':'#d84364',Math.abs(x-foe)>72?t*12:0,wind<.25?'attack':wind<.48?'guard':'idle',boss?1.67:1.3)
   if(boss){
    c.save();c.translate(x+face*19,251);c.scale(face,1);c.rotate(hit>0?1.24:.35)
    poly(c,[-5,-13,-6,-58,0,-72,6,-58,5,-13],'#89bacf');poly(c,[-3,-15,-4,-58,0,-69,0,-15],'#e3fdf4')
    rect(c,-11,-15,22,5,'#fac872');rect(c,-3,-10,6,12,'#c17753');c.restore()
    const cap=foe-12;poly(c,[cap-10,190,cap-14,173,cap,183,cap+9,166,cap+18,182,cap+32,173,cap+28,190],'#efae53')
    if(enemy<=5)glow(c,foe,226,68,'#df4357')
    if(hit>0){c.beginPath();c.arc(x,237,62,face>0?-1.2:1.94,face>0?1.2:4.34);c.strokeStyle='#a6fff1';c.lineWidth=8;c.stroke()}
   }
   if(flash>0)star(c,foe-face*30,230,25,'#ffea91')
   rect(c,0,0,640,61,'#12162bd9');bar(c,16,32,210,hp/5,mint);bar(c,414,32,210,enemy/max,rose)
   text(c,'ТЫ  '+hp+'/5',16,16,15,paper,'left');text(c,boss?'ХРАНИТЕЛЬ · '+(enemy>5?'I':'II'):'СОПЕРНИК',624,16,15,paper,'right')
   text(c,String(Math.max(0,Math.ceil(45-t))),320,30,27);text(c,dash<=0?'Рывок готов':'Рывок '+dash.toFixed(1),320,80,15,mint)
   if(boss){
    const ratio=wind/(enemy<=5?1.37:2.12)
    bar(c,16,73,153,ratio,wind<=.57?rose:'#d694bb')
    rect(c,16+153*.27/(enemy<=5?1.37:2.12),70,3,18,paper)
    text(c,wind<=.27?'ТОЧНЫЙ БЛОК':'Импульс',16,102,15,wind<=.27?mint:paper,'left')
    if(perfect>0){glow(c,x,238,76,'#68f8bc');star(c,x,183,19,mint)}
   }else{
    rect(c,11,67,149,39,'#111124d7')
    for(let k=0;k<3;k++)star(c,31+27*k,86,12,k<fury?'#ffe098':'#61587c')
    text(c,'E',134,86,18,fury>=3?mint:'#aa91ad')
    if(fury===3)text(c,'Комбо готово!',94,124,17,mint)
   }
   if(inRange()&&opening>0)bar(c,clamp(x-34,8,564),293,68,opening/.82,mint)
   rect(c,0,309,640,51,'#141527e6')
   text(c,wind<.57?'Сейчас! Удерживай блок':msgFor>0?msg:'J — удар    K — блок    L — рывок',320,334,19,wind<.57?rose:paper)
  }}
}

function backdrop(c:Paint,fog:boolean,scroll:number,t:number){
 grad(c,fog?'#404453':'#161833',fog?'#c4c5c6':'#444a7d')
 dot(c,482,73,26,fog?'#d9dbde':'#f5dcaf');glow(c,482,73,63,fog?'#dcdbd8':'#ffe7b8')
 if(!fog){
  for(let i=0;i<50;i++)rect(c,rnd(i)*640,rnd(i*13)*128,2,2,'#fffacb94')
  for(let i=0;i<8;i++){const x=i*115-(scroll*.16)%115-80,y=53+rnd(i+12)*68;rect(c,x,y,111,278-y,'#272740');rect(c,x,y,106,5,'#423451')
   for(let j=0;j<4;j++)for(let k=0;k<4;k++){const off=x+8+j*25,top=y+14+k*36;rect(c,off,top,16,23,'#14172e');rect(c,off+2,top+2,12,18,rnd(i*140+j*55+k)>.71?'#ebb574':'#394563');rect(c,off+7,top,2,20,'#24273d')}}
  for(let i=0;i<5;i++){const x=i*202-(scroll*.55)%202-30;rect(c,x,126,6,152,ink);rect(c,x-13,123,30,7,ink);rect(c,x-9,130,22,13,'#ffdf8d');glow(c,x+2,138,53,'#ffbb5f');poly(c,[x-9,143,x+12,143,x+55,277,x-50,277],'#ffdc8820')}
 }else{
  for(let k=0;k<3;k++)for(let i=0;i<12;i++){
   const x=i*80-(scroll*(.12+k*.16))%80-50,sz=95+rnd(i*18+k)*132,base=242+k*18,tone=['#777987','#585c6e','#343747'][k]
   rect(c,x-4,base-sz,9,sz,tone)
   for(let j=0;j<4;j++){const h=base-sz-10+j*sz*.18,w=25+j*6;poly(c,[x,h,x-w,h+sz*.43,x+w,h+sz*.43],tone)}
  }
  for(let i=0;i<7;i++){const x=(i*167+900-t*17)%900-110;glow(c,x,130+i*17,145,'#baccd2')}
 }
 rect(c,0,277,640,83,fog?'#343543':'#28283f');rect(c,0,277,640,6,fog?'#818b86':'#737899')
 for(let i=0;i<20;i++)rect(c,i*45-scroll%45,289+(i%3)*6,23,3,fog?'#515661':'#484962')
}
type Obstacle={at:number,kind:'low'|'high'|'spark',checked:boolean}
function race(host:Host,fog:boolean):App{
 const route:Obstacle[]=[],count=fog?14:12
 let combo=0,healed=false,total=0
 let d=0,t=0,h=0,dy=0,slide=0,lives=3,hit=0,score=0,jumps=0,boost=0,tip='',notice=0
 for(let i=0;i<count;i++){const high=(fog?[2,5,7,11]:[1,4,6,9]).includes(i)
  route.push({at:480+i*298,kind:high?'high':'low',checked:false})
  if(i%2===0)route.push({at:620+i*298,kind:'spark',checked:false})}
 const finish=480+(count-1)*298+190
 function down(a:string){
  if(a==='jump'&&jumps<(fog?2:1)){dy=jumps?330:405;jumps++;slide=0}
  if(a==='slide'){if(h>0)dy=-480;slide=.7}
  if(a==='light'&&fog&&score>0&&boost<=0){score--;boost=2.4;host.say('Свет защищает от препятствий!')}
 }
 return {down,tap:(_,py)=>down(py<214?'jump':'slide'),step(dt){
  d+=dt*(fog?185:175)*(1+.28*d/finish);t+=dt;slide-=dt;hit-=dt;boost-=dt;notice-=dt
  dy-=dt*1030;h+=dy*dt;if(h<=0){h=0;dy=0;jumps=0}
  for(const o of route){
   if(o.checked||o.at-d>14)continue
   o.checked=true
   if(o.kind==='spark'){
    if(h<42){
     score++;total++;tip=fog?'Искра +1':'Звезда +1';notice=.52
     if(!fog&&!healed&&score>=3&&lives<3){lives++;healed=true;tip='Три звезды: +1 сердце!';host.say(tip)}
    }
   }else if((o.kind==='low'?h<29:slide<=0||h>4)&&boost<=0&&hit<=0){
    lives--;combo=0;hit=1;tip='−1 сердце';notice=.75;host.say(tip)
   }else{
    combo++
    if(combo%3===0){tip=combo+' подряд!';notice=.7;host.say(tip)}
   }
  }
  if(lives<=0)host.end(false,fog?'Туман догнал героя.':'Погоня закончилась.')
  else if(d>=finish)host.end(true,fog?'Ты выбрался из леса!':'Ты добежал до остановки!')
 },draw(c){
  backdrop(c,fog,d,t)
  const left=115
  sprite(c,Math.max(4,67-lives*19)+Math.sin(t*4)*5,277,1,fog?'#292936':'#665176',t*18,'idle',.9)
  for(const o of route){
   const x=left+o.at-d;if(x<-40||x>690)continue
   if(o.kind==='spark'){if(!o.checked){glow(c,x,245,22,'#faca50');star(c,x,244+Math.sin(t*5)*3,13,'#ffdd75')}}
   else if(o.kind==='high'){
    rect(c,x-21,173,42,62,fog?'#353141':'#7d4854');rect(c,x-24,225,48,11,'#f2aa70');rect(c,x-20,179,40,3,'#d5895b')
    if(!fog)text(c,'↓',x,207,28)
    rect(c,x-21,237,42,3,rose)
   }else{
    rect(c,x-19,246,38,32,'#292133');rect(c,x-16,249,32,26,fog?'#645559':'#b26b43');rect(c,x-19,246,38,6,'#ffca78')
    rect(c,x-10,251,4,24,'#503847');rect(c,x+7,251,4,24,'#503847')
    if(!fog)text(c,'↑',x,227,24,'#fce9a5')
   }
  }
  if(fog){
   for(let i=0;i<13;i++){
    const q=(d*.35+i*83)%800
    glow(c,705-q,165+(i*47)%121,64+(i%4)*12,boost>0?'#66b1b5':'#b3c9d6')
   }
   if(boost>0){
    c.fillStyle='#72eccc22';c.beginPath();c.arc(left,242-h,56,0,Math.PI*2);c.fill()
    c.strokeStyle=mint;c.lineWidth=4;c.stroke()
    bar(c,412,58,164,boost/2.4,mint)
   }
   rect(c,13,55,180,31,'#18152cdb');text(c,boost>0?'ЩИТ · '+boost.toFixed(1)+' с':score>0?'СВЕТ ГОТОВ · E':'Собери искру',103,71,16,mint)
   if(boost>0)glow(c,left,235-h,61,'#61ecda')
   // Keep action cues legible above the fog, but leave the scenery and sparks veiled.
   for(const o of route){
    const x=Math.round(left+o.at-d)
    if(o.checked||o.kind==='spark'||x>W+16)continue
    const up=o.kind==='low',y=up?227:207,dir=up?-1:1
    rect(c,x-16,y-16,32,32,ink)
    rect(c,x-13,y-13,26,26,up?'#ffde87':mint)
    rect(c,x-11,y-11,22,22,ink)
    const color=up?'#ffde87':mint
    rect(c,x-2,y-8,4,16,color)
    for(let j=0;j<4;j++)for(const side of [-1,1])rect(c,x-2+side*j*2,y-2+dir*(6-j*2),4,4,color)
   }
  }else{
   const start=left+finish-d
   if(start<700){rect(c,start-8,106,12,172,'#d59264');rect(c,start-47,96,90,46,'#dca76a');rect(c,start-43,100,82,38,'#392b41');text(c,'СТОП',start,120,20,paper)}
   for(let j=0;j<3;j++)star(c,28+j*24,69,11,j<total?'#ffda78':'#827b91')
   text(c,healed?'♥ +1':'бонус',121,69,15,mint)
  }
  if(hit<=0||Math.floor(hit*16)%2===0)sprite(c,left,277-h,1,fog?'#36777a':'#cc3f61',t*17,slide>0?'slide':'idle',1.03)
  rect(c,0,0,640,48,'#131328d9');text(c,'♥'.repeat(Math.max(0,lives)),16,23,22,rose,'left');bar(c,115,18,311,d/finish,mint)
  text(c,'★ '+score+'    '+Math.floor(d/finish*100)+'%',620,24,19,paper,'right')
  const next=route.find(o=>!o.checked&&o.kind!=='spark')
  const s=notice>0?tip:next?(next.at-d>112?'Скоро: ':'Сейчас! ')+(next.kind==='low'?'↑  Прыжок':'↓  Подкат'):'Финиш!'
  rect(c,0,308,640,52,'#141527ec');text(c,s,320,334,20,notice>0?paper:mint)
 }}
}

function fair(host:Host):App{
 let t=0,attempts=12,score=0,mark=-1,blink=0,selected=0,round=0,hit=false
 const order=[1,3,0,2,1,0,3,2,0,2,3,1]
 let combo=0,bonus=0,confetti=0
 const spot=(i:number)=>({x:83+i*158+Math.sin(t*1.36+i*2.1)*25,y:173+Math.sin(t*2.6+i*1.74)*27})
 const fire=(i:number)=>{
  if(blink>0||!attempts)return
  hit=i===order[round];mark=i;blink=.25;attempts--;if(hit)score++
  combo=hit?combo+1:0
  if(combo===3&&bonus===0){bonus=1;attempts++;confetti=1.2;host.say('Три подряд! Дополнительный ход.')}
  else host.say(hit?'Звезда! '+score+' из 8':'Ищи мишень с золотой звездой.')
  round=(round+1)%order.length
  if(score>=8)host.end(true,'Восемь звёзд! Приз на память твой.')
  else if(!attempts)host.end(false,'Звёзд: '+score+' из 8. Ещё один раунд?')
 }
 function down(a:string){if(a==='prev')selected=(selected+3)%4;else if(a==='next')selected=(selected+1)%4;else if(a==='go')fire(selected);else if(/^[1-4]$/.test(a)){selected=Number(a)-1;fire(selected)}}
 return {down,tap(x,y){if(y<76||y>282)return
  const near=[0,1,2,3].find(i=>{const p=spot(i);return Math.hypot(x-p.x,y-p.y)<49})
  if(near!==undefined){selected=near;fire(near)}
 },step(dt){t+=dt;blink-=dt;confetti-=dt},draw(c){
  grad(c,'#171936','#714254')
  for(let i=0;i<70;i++)rect(c,rnd(i)*640,rnd(i+20)*250,2,2,'#ffdb96')
  for(let k=0;k<4;k++){
   const x=k*158+6;rect(c,x,66,154,212,'#392738');rect(c,x+7,82,140,149,'#523443');rect(c,x+9,96,136,135,'#241e31')
   for(let j=0;j<7;j++){const xx=x+2+j*21.5,col=j%2===0?'#d95c59':'#ffc891'
    rect(c,xx,58,22,33,col);dot(c,xx+11,91,11,col);rect(c,xx,58,22,5,'#ffedb0')}
   for(let j=0;j<5;j++){const xx=x+16+j*30;glow(c,xx,55,15,'#ffdb78');dot(c,xx,55,4,'#ffedac')}
   rect(c,x+4,231,146,7,'#df9565');rect(c,x+4,238,146,43,'#905147')
   for(let j=0;j<8;j++)rect(c,x+9+j*18,241,2,37,'#653946')
   const p=spot(k),active=order[round]===k
   rect(c,p.x-4,p.y,8,231-p.y,'#b28062')
   if(active)glow(c,p.x,p.y,62,'#ffda6a')
   for(let j=0;j<5;j++)dot(c,p.x,p.y,35-j*6,[ink,'#ffeed0',active?'#dd6254':'#7683a1','#fff6ce',active?'#f6ab45':'#475a77'][j])
   if(active)star(c,p.x,p.y,16,'#fff9c4')
   if(k===selected){c.strokeStyle=mint;c.lineWidth=3;c.strokeRect(Math.round(p.x)-40,Math.round(p.y)-40,80,80)}
   if(blink>0&&mark===k)text(c,hit?'+1':'×',p.x,p.y-32,27,hit?mint:rose)
   text(c,String(k+1),x+76,258,20)
  }
  if(mark>=0&&blink>0){
   const p=spot(mark),k=1-blink/.25
   for(let i=0;i<6;i++){const q=Math.max(0,k-i*.05);dot(c,320+(p.x-320)*q,285+(p.y-285)*q,6-i,'#ffe4ac')}
  }
  rect(c,0,0,640,43,'#101327e6');text(c,'ЗВЁЗДЫ  '+score+'/8',16,22,18,'#ffde78','left');text(c,'ХОДОВ  '+attempts,623,22,18,paper,'right')
  text(c,bonus?'БОНУС +1':'СЕРИЯ  '+combo+'/3',320,22,16,mint)
  if(confetti>0)for(let n=0;n<30;n++)star(c,rnd(n*15)*640,(1.2-confetti)*280-rnd(n)*90,5+n%4,n%2?mint:'#ffce78')
  rect(c,0,282,640,78,'#241e34');text(c,confetti>0?'Бонусный ход!':'Найди золотую звезду',320,307,18,paper);text(c,'Касание  •  1–4  •  ← → и пробел',320,337,16,mint)
 }}
}

const runInputs:Input[]=[['jump','↑ Прыжок',['ArrowUp','Space','KeyW']],['slide','↓ Подкат',['ArrowDown','KeyS']]]
const fairInputs:Input[]=[['prev','←',['ArrowLeft']],['go','Выбрать',['Space']],['next','→',['ArrowRight']],...['1','2','3','4'].map<Input>(n=>[n,n,['Digit'+n,'Numpad'+n]])]
export const games06:ReferenceGame[]=[
 {id:6,name:'Дуэль с хранителем',desc:'Два этапа сказочной дуэли в зале с факелами.',how:'Подойди к хранителю. J или пробел — удар, K — блок при вспышке, L — рывок. Блок в конце шкалы даёт ответ ×3.',mount:(r,s)=>stage(r,s,'Сказочная дуэль',fights,h=>duel(h,true))},
 {id:7,name:'Поединок во дворе',desc:'Дружеский спарринг на площадке под деревьями.',how:'← → — шаг, J — удар, K — блок, L — рывок. Три попадания заряжают особое комбо (E).',mount:(r,s)=>stage(r,s,'Поединок во дворе',[...fights,['special','Комбо',['KeyE']]],h=>duel(h,false))},
 {id:8,name:'Беги через двор!',desc:'Тёплые окна, фонари и погоня до остановки.',how:'Перепрыгивай ящики и проскальзывай под вывесками. ↑ или пробел — прыжок, ↓ — подкат. Три звезды возвращают сердце.',mount:(r,s)=>stage(r,s,'Ночной двор',runInputs,h=>race(h,false))},
 {id:9,name:'Погоня в тумане',desc:'Выбери путь через тёмный лес и собери искры света.',how:'↑ — двойной прыжок, ↓ — подкат. Собери искру и нажми E: свет на время защищает от препятствий.',mount:(r,s)=>stage(r,s,'Туманный лес',[...runInputs,['light','Свет',['KeyE']]],h=>race(h,true))},
 {id:10,name:'Звёздный тир на ярмарке',desc:'Поймай восемь золотых звёзд на движущихся мишенях.',how:'Нажми на золотую мишень, выбери её номер 1–4 или используй стрелки и пробел. Дано 12 попыток, три попадания подряд дают ещё одну.',mount:(r,s)=>stage(r,s,'Ярмарочные мишени',fairInputs,fair)}
]

type Point=[number,number]
function thread(c:Paint,a:Point,b:Point,color:string,width=3){
 c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function stars(host:Host):App{
 const patterns:{name:string,points:Point[],trail:number[]}[]=[
  {name:'Полярная звезда',points:[[320,77],[502,153],[426,276],[214,276],[138,153]],trail:[1,3,5,2,4,1]},
  {name:'Наш дом',points:[[182,273],[182,154],[458,154],[458,273],[320,74]],trail:[1,2,5,3,4,1,3,2,4]}
 ]
 let level=0,t=0,walk=[1],used:number[]=[],guided=false,hint=0,note='Начни с первой звезды',pulse=0
 const edges=(n:number)=>patterns[n].trail.slice(1).map((v,i)=>[patterns[n].trail[i],v])
 const last=()=>walk[walk.length-1]
 // Find an unused edge that can still lead to the end, not just the nearest neighbour.
 function solve(current:number,taken:number[]):number{
  const links=edges(level)
  if(taken.length===links.length)return -1
  for(let k=0;k<links.length;k++){
   if(taken.includes(k)||!links[k].includes(current))continue
   const next=links[k][0]+links[k][1]-current
   if(solve(next,[...taken,k])!==0)return next
  }
  return 0
 }
 // A single source for the highlighted star, the canvas caption and the live status.
 function updateClue(message:string){
  const target=solve(last(),used)
  hint=guided?target:0
  note=!target?'Тупик. Отмени последний ход':hint>0?'Следующая звезда: '+hint:message
  pulse=0
  host.say(note)
 }
 function down(action:string){
  if(action==='undo'){
   if(used.length){walk.pop();used.pop()}
   updateClue('Продолжи от звезды '+last())
   return
  }
  if(action==='hint'){guided=!guided;updateClue('Продолжи от звезды '+last());return}
  const next=Number(action),links=edges(level)
  if(next===last())return
  const k=links.findIndex((e,i)=>e.includes(last())&&e.includes(next)&&!used.includes(i))
  if(k<0){note=hint>0?'Нет линии. Следующая звезда: '+hint:'Нужна свободная линия';pulse=.5;host.say(note);return}
  walk.push(next);used.push(k)
  if(used.length===links.length){
   if(level===1){hint=0;note='Два созвездия зажглись на небе!';host.end(true,note);return}
   level++;walk=[1];used=[];updateClue('Теперь собери дом одним росчерком')
  }else updateClue('Продолжи от звезды '+next)
 }
 return {down,tap(x,y){const i=patterns[level].points.findIndex(([px,py])=>Math.hypot(px-x,py-y)<42);if(i>=0)down(String(i+1))},
  step(dt){t+=dt;pulse-=dt},draw(c){
   grad(c,'#0b122e','#483366')
   for(let i=0;i<135;i++){const x=rnd(i*3)*640,y=rnd(i*13)*334;rect(c,x,y,1+(i%3),1+(i%3),i%4?'#dadbff7c':'#ffc6b2')}
   glow(c,537,94,110,'#64438f');dot(c,557,82,28,'#ffdf8d');dot(c,568,75,26,'#292245')
   for(let i=0;i<24;i++){const h=29+rnd(i*71)*52;rect(c,i*29,360-h,28,h,'#15172f');if(i%3)rect(c,i*29+9,369-h,8,9,'#f0b578')}
   const pattern=patterns[level],pts=pattern.points
   for(const [i,[a,b]] of edges(level).entries()){
    const lit=used.includes(i)
    if(lit)thread(c,pts[a-1],pts[b-1],'#faca6444',10)
    c.setLineDash(lit?[]:[7,6]);thread(c,pts[a-1],pts[b-1],lit?'#ffdc7c':'#b7a6ce',lit?4:2);c.setLineDash([])
   }
   pts.forEach(([x,y],i)=>{
    const active=i+1===last(),light=active||hint===i+1,color=active?'#ffdf85':hint===i+1?mint:'#cbc0fa'
    if(light)glow(c,x,y,44+6*Math.sin(4*t),color)
    star(c,x,y,light?35:28,color);dot(c,x,y,20,color);dot(c,x,y,16,ink);text(c,String(i+1),x,y,19,color)
   })
   rect(c,0,0,W,42,'#0e1129ed');text(c,(level+1)+'/2 · '+pattern.name,18,21,18,paper,'left');text(c,'ЛИНИИ  '+used.length+'/'+edges(level).length,622,21,16,mint,'right')
   rect(c,0,311,W,49,'#12152aea');text(c,note,320,335,20,pulse>0?rose:paper)
  }}
}

function stream(host:Host):App{
 const arrangements=[0,2,1,2,0,1,0,2,1],labels=['←','↑','→']
 let step=0,t=0,phase=0,life=3,combo=0,flight=0,lane=1,from=1,mist=.0,justMissed=false,inFlight=false
 const dst=(i:number)=>166+i*154
 function down(action:string){
  const n=Number(action)
  if(inFlight||mist>0||!Number.isInteger(n)||n<0||n>2)return
  if(n!==arrangements[step]||phase<.25||phase>.78){
   life--;combo=0;mist=.55;justMissed=n!==arrangements[step];host.say(justMissed?'Камень скользкий. Ищи знак листика.':'Дождись зелёной полосы.')
   if(life<=0)host.end(false,'Промокли! Попробуем переправу снова?')
   return
  }
  inFlight=true;from=lane;lane=n;flight=0;combo++
  host.say(combo%3===0?'Три прыжка без ошибки!':'Верно! Камень '+(step+1)+' из 9.')
 }
 function stone(c:Paint,x:number,y:number,active:boolean,angle:number){
  const d=Math.round(3*Math.sin(angle))
  poly(c,[x-60,y+9+d,x-42,y-6+d,x+39,y-6+d,x+60,y+9+d,x+45,y+26+d,x-42,y+26+d],'#152d4a')
  poly(c,[x-58,y+d,x-38,y-13+d,x+40,y-13+d,x+58,y+d,x+42,y+13+d,x-41,y+13+d],active?'#79c7a0':'#677a95')
  rect(c,x-29,y-9+d,56,3,active?'#cbf5c4':'#b2c3cd')
  if(active){glow(c,x,y-19+d,36,'#9ac871');poly(c,[x-14,y-18+d,x-3,y-35+d,x+17,y-39+d,x+11,y-23+d,x,y-17+d],'#b5ee7d');thread(c,[x-12,y-15+d],[x+12,y-35+d],'#3d7d61',3)}
 }
 return {down,tap(x,y){if(y>80&&y<261)down(String(clamp(Math.round((x-166)/154),0,2)))},
  step(dt){
   t+=dt;mist-=dt
   if(inFlight){
    flight=Math.min(1,flight+dt*2.7)
    if(flight>=1){
     inFlight=false;phase=0;step++
     if(step===9)host.end(true,'Девять шагов — и вы на другом берегу!')
    }
   }else if(mist<=0)phase=(phase+dt*(.54+.025*step))%1
  },draw(c){
   grad(c,'#182942','#507990')
   for(let i=0;i<22;i++){const x=i*31-7,y=65+22*rnd(i);poly(c,[x-37,106,x,y-54,x+37,106],i%2?'#284455':'#273b4d')}
   rect(c,0,94,W,265,'#275576')
   for(let i=0;i<66;i++){const x=(t*(21+i%8)*2+rnd(i)*700)%720-62;rect(c,x,102+rnd(i*17)*203,14+rnd(i*2)*49,2,i%3?'#4687a0':'#6dabb6')}
   for(let i=0;i<50;i++){const x=(rnd(i)*700+700-t*30%700)%700,y=(rnd(i*21)*370+t*180)%370;thread(c,[x,y],[x-3,y+12],'#dfefff6a',1)}
   const scroll=inFlight?flight*104:0,active=arrangements[step]
   if(inFlight&&step<8)for(let k=0;k<3;k++)stone(c,dst(k),51+scroll,k===arrangements[step+1],t*3+k)
   if(step<9)for(let k=0;k<3;k++){
    const x=dst(k),y=155+scroll
    stone(c,x,y,k===active,t*3+k)
    text(c,labels[k],x,y+36,22,k===active?mint:paper)
   }
   stone(c,dst(inFlight?from:lane),259+scroll,false,t*3)
   const px=inFlight?dst(from)*(1-flight)+dst(lane)*flight:dst(lane)
   const py=259-(inFlight?Math.sin(flight*Math.PI)*83:0)
   sprite(c,px,py,1,'#d35a73',inFlight?flight*8:0,'idle',.94)
   poly(c,[px-42,py-62,px-24,py-81,px,py-88,px+24,py-81,px+42,py-62],'#ffcc68');rect(c,px-42,py-64,84,4,'#d58458')
   rect(c,0,0,W,45,'#12233beb');text(c,'КАМНИ  '+step+'/9',17,22,18,paper,'left');text(c,'♥'.repeat(Math.max(0,life)),619,22,21,rose,'right');text(c,combo?'Серия: '+combo:'Переправа',320,22,17,mint)
   rect(c,0,287,W,73,'#142339fa');rect(c,100,302,440,12,'#4b4f6c');rect(c,210,302,233,12,mint);rect(c,97+440*phase,296,7,24,paper)
   text(c,mist>0?(justMissed?'Ищи листик':'Дождись зелёной зоны'):inFlight?'Прыжок!':phase>=.25&&phase<=.78?'Сейчас! '+labels[active]:'Листик + зелёная зона',320,338,18,mist>0?rose:paper)
  }}
}

const directions:Record<string,Point>={left:[-1,0],up:[0,-1],down:[0,1],right:[1,0]}
function maze(host:Host):App{
 const tile=['..#..*..E','#.#.###.#','*...#...#','.##.#.#..','...*..#..']
 const row=tile.join(''),lamps=new Set<number>(),visited=new Set([0]),pitch=51,sx=116,sy=75
 let p=0,t=0,steps=0,facing=1,hint=-1,anim=0,prev=0,note='Зажги три фонаря и найди ворота'
 const coords=(k:number):Point=>[sx+k%9*pitch,sy+Math.floor(k/9)*pitch]
 function neighbour(k:number,action:string){
  const [dx,dy]=directions[action],nx=k%9+dx,ny=Math.floor(k/9)+dy
  if(nx<0||ny<0||nx>=9||ny>=5||tile[ny][nx]==='#')return -1
  return ny*9+nx
 }
 function route(){
  const queue=[p],via=new Map([[p,p]])
  for(let i=0;i<queue.length;i++){
   let k=queue[i]
   if((row[k]==='*'&&!lamps.has(k))||(row[k]==='E'&&lamps.size===3)){
    while(via.get(k)!==p&&k!==p)k=via.get(k)!
    return k
   }
   for(const action of Object.keys(directions)){
    const n=neighbour(k,action)
    if(n>=0&&!via.has(n)){queue.push(n);via.set(n,k)}
   }
  }
  return -1
 }
 function down(a:string){
  if(a==='hint'){hint=route();note='Следуй за голубой искрой';host.say(note);return}
  if(!(a in directions))return
  const q=neighbour(p,a)
  if(q<0){note='Здесь живая изгородь';host.say(note);return}
  prev=p;p=q;steps++;anim=1;hint=-1;visited.add(p)
  if(directions[a][0])facing=directions[a][0]
  if(row[p]==='*'&&!lamps.has(p)){lamps.add(p);note=lamps.size===3?'Ворота открыты!':'Фонарь '+lamps.size+' из 3!';host.say(note)}
  else if(row[p]==='E'){if(lamps.size===3)host.end(true,'Все фонари горят! Шагов: '+steps+'.');else{note='Нужны все три фонаря';host.say(note)}}
  else note=lamps.size===3?'Иди к воротам справа вверху':'Осталось фонарей: '+(3-lamps.size)
 }
 return {down,tap(x,y){
  const [cx,cy]=coords(p),dx=x-cx,dy=y-cy
  if(Math.abs(dx)+Math.abs(dy)<15)return
  down(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up')
 },step(dt){t+=dt;anim=Math.max(0,anim-dt*7)},draw(c){
  grad(c,'#15172e','#254448')
  for(let i=0;i<74;i++){const x=rnd(i)*640,y=rnd(i*4)*360;dot(c,x,y,4+rnd(i*3)*22,'#1a363a');if(i%3===0)star(c,x,y,3+Math.sin(t*2+i),'#bed97a')}
  rect(c,sx-32,sy-32,9*pitch+13,5*pitch+13,'#111d30')
  for(let k=0;k<45;k++){
   const [x,y]=coords(k),v=row[k]
   rect(c,x-24,y-24,49,49,visited.has(k)?'#62637a':'#41495e')
   if(v==='#'){
    rect(c,x-24,y-24,49,49,'#1c373d')
    for(let j=0;j<7;j++)dot(c,x+rnd(j+k)*31-15,y+rnd(k*11+j)*31-15,10,j%2?'#315755':'#477769')
    rect(c,x-19,y-13,14,4,'#6c9071')
   }else if(v==='*'){
    const lit=lamps.has(k)
    if(lit)glow(c,x,y,50,'#ffb955')
    rect(c,x-3,y,6,19,'#201c30');rect(c,x-13,y-15,26,22,'#2a2336');rect(c,x-9,y-12,18,16,lit?'#ffd483':'#906a64')
    poly(c,[x-16,y-15,x,y-24,x+16,y-15],'#f7a766');if(!lit)star(c,x,y-4,9,'#fff2ce')
   }else if(v==='E'){
    rect(c,x-18,y-18,36,39,'#2c2034');rect(c,x-15,y-15,30,36,lamps.size===3?'#469c83':'#8f6257')
    text(c,lamps.size===3?'✓':'×',x,y,25,paper)
   }else if(visited.has(k))dot(c,x,y,4,'#a29fae')
   if(hint===k){glow(c,x,y,26,'#55e3e9');star(c,x,y,16+2*Math.sin(t*4),'#99ffff')}
  }
  const [x,y]=coords(p),[px,py]=coords(prev)
  sprite(c,x+(px-x)*anim,y+20+(py-y)*anim-Math.sin(anim*Math.PI)*5,facing,'#ba556e',anim*8,'idle',.71)
  rect(c,0,0,640,39,'#11172ce6');text(c,'ФОНАРИ  '+lamps.size+'/3',15,20,17,'#ffd483','left');text(c,'ШАГИ  '+steps,625,20,17,paper,'right')
  rect(c,0,314,640,46,'#12152acb');text(c,note,320,337,18,mint)
 }}
}
const skyInputs:Input[]=[...['1','2','3','4','5'].map<Input>(n=>[n,n,['Digit'+n,'Numpad'+n]]),['undo','Отменить',['Backspace','KeyZ']],['hint','Подсказка',['KeyH']]]
const streamInputs:Input[]=[['0','← Слева',['ArrowLeft','KeyA']],['1','↑ Прямо',['ArrowUp','KeyW','Space']],['2','Справа →',['ArrowRight','KeyD']]]
const mazeInputs:Input[]=[['left','←',['ArrowLeft','KeyA']],['up','↑',['ArrowUp','KeyW']],['down','↓',['ArrowDown','KeyS']],['right','→',['ArrowRight','KeyD']],['hint','Подсказка',['KeyH']]]
export const bonus06:ReferenceGame[]=[
 {id:24,name:'Созвездия одной линией',desc:'Нарисуй звезду и дом на ночном небе одним росчерком.',how:'Начни с 1. Нажимай на звёзды или цифры 1–5. Пройди каждый пунктир ровно один раз. Z — отмена, H — включить или выключить подсказки.',mount:(r,s)=>stage(r,s,'Созвездия',skyInputs,stars)},
 {id:25,name:'Переправа под дождём',desc:'Проведи героя с зонтиком по девяти речным камням.',how:'Выбери камень с листиком, когда бегунок в зелёной зоне: ←, ↑, → или касание. На три ошибки хватит трёх сердец.',mount:(r,s)=>stage(r,s,'Камни в дождливой реке',streamInputs,stream)},
 {id:26,name:'Сад фонарей',desc:'Исследуй лабиринт, зажги три фонаря и открой ворота.',how:'Стрелки, WASD или касание в направлении шага. Найди три фонаря и иди к воротам справа вверху. H покажет следующий шаг.',mount:(r,s)=>stage(r,s,'Сад фонарей',mazeInputs,maze)}
]
