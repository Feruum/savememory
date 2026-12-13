import type {ReferenceGame} from './types'

type Pen = CanvasRenderingContext2D
type Key = 'left'|'right'|'up'|'down'|'action'
type Player = {
  held: Set<Key>, tick: number, ended: boolean, hit: number, time: number,
  finish: (success:boolean, message:string)=>void,
}
type Scene = {
  update:(dt:number)=>void, draw:(ctx:Pen)=>void,
  press?:(key:Key)=>void, point?:(x:number,y:number,click:boolean)=>void
}
type Setup = (player:Player)=>Scene
const W=480,H=270, tau=Math.PI*2
const clamp=(v:number,l:number,h:number)=>Math.min(h,Math.max(l,v))
const ink='#17162d',white='#fff4da', gold='#ffd67d',rose='#ff7f94'
function box(c:Pen,x:number,y:number,w:number,h:number,color:string) {
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function arc(c:Pen,x:number,y:number,r:number,color:string) {
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
}
function polygon(c:Pen,color:string,...xy:number[]) {
  c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.closePath();c.fillStyle=color;c.fill()
}
function light(c:Pen,x:number,y:number,r:number,color:string){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
}
function sky(c:Pen,top:string,bottom:string,height=H){
  const g=c.createLinearGradient(0,0,0,height);g.addColorStop(0,top);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(0,0,W,height)
}
function text(c:Pen,s:string,x:number,y:number,size=11,color=white,align:CanvasTextAlign='left'){
  c.font='bold '+size+'px "IBM Plex Sans", sans-serif';c.textAlign=align;c.textBaseline='middle'
  c.fillStyle=color;c.fillText(s,x,y)
}
function heart(c:Pen,x:number,y:number,s:number,color=rose){
  c.save();c.translate(x,y);c.scale(s,s)
  polygon(c,ink,-6,-3,-4,-5,-1,-5,0,-4,1,-5,4,-5,6,-3,6,0,0,6,-6,0)
  polygon(c,color,-5,-3,-4,-4,-2,-4,0,-2,2,-4,4,-4,5,-3,5,0,0,5,-5,0)
  box(c,-4,-3,2,2,white);c.restore()
}
function panel(c:Pen,title:string,count:string,ratio:number,health?:number){
  box(c,8,7,464,29,'#121329e8');box(c,8,7,464,1,'#ffe7b2a1')
  text(c,title,17,19,11,white);text(c,count,462,19,11,gold,'right')
  box(c,17,28,445,3,'#554660');box(c,17,28,445*clamp(ratio,0,1),3,'#75e2c3')
  if(health!==undefined)for(let i=0;i<3;i++)heart(c,224+i*15,18,.91,i<health?rose:'#565065')
}
const codeMap:Record<string,Key>={
  ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',
  ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'action',KeyE:'action'
}
function stage(title:string,controls:[Key,string][],setup:Setup):ReferenceGame['mount']{
  return (root,report)=>{
    const wrap=document.createElement('div'),cv=document.createElement('canvas'),bar=document.createElement('div')
    wrap.style.cssText='width:100%;max-width:960px;display:grid;gap:12px;justify-items:center;min-width:0;padding-bottom:12px'
    cv.width=W;cv.height=H;cv.setAttribute('aria-label',title);cv.tabIndex=0
    cv.style.cssText='display:block;width:100%;height:auto;aspect-ratio:16/9;image-rendering:pixelated;touch-action:none;outline-offset:3px;max-width:100%'
    const c=cv.getContext('2d')!;c.imageSmoothingEnabled=false
    bar.style.cssText='display:flex;gap:8px;flex-wrap:wrap;justify-content:center;align-items:center;width:100%'
    wrap.append(cv,bar);root.replaceChildren(wrap)
    const abort=new AbortController(),listener={signal:abort.signal}
    const held=new Set<Key>(),touches=new Map<number,Key>(),pressed=new Set<Key>()
    let active=false,paused=false,disposed=false,frame=0,prev=0,scene:Scene,outcome='',ok=false
    const p:Player={held,tick:0,time:0,hit:0,ended:false,finish(success,msg){
      if(p.ended||disposed)return
      p.ended=true;outcome=msg;ok=success;active=false;clear();report(msg,success?'win':'loss')
      pause.hidden=true;start.hidden=false;start.textContent='Ещё раз';start.focus({preventScroll:true})
    }}
    const make=(name:string)=>{
      const b=document.createElement('button');b.type='button';b.className='pixel';b.textContent=name
      b.style.cssText='font:600 16px "IBM Plex Sans",sans-serif;min-width:46px;min-height:44px;padding:8px 12px;touch-action:none;user-select:none;color:#fff0da;background:#29243e;border:2px solid #ac8b9f;border-radius:5px;box-shadow:inset 0 -3px #1a1729'
      bar.append(b);return b
    }
    const start=make('Старт')
    start.style.cssText+=';background:#fead9c;color:#2a1d34;border-color:#ffdbb4;box-shadow:inset 0 -3px #c37780'
    const buttons=new Map<Key,HTMLButtonElement>()
    function clear(){held.clear();pressed.clear();touches.clear();for(const b of buttons.values())b.style.filter=''}
    function refresh(key:Key){
      const down=pressed.has(key)||[...touches.values()].includes(key)
      const button=buttons.get(key)
      if(button)button.style.filter=down?'brightness(1.7)':''
      if(!down)held.delete(key)
      else if(!held.has(key)){held.add(key);scene.press?.(key)}
    }
    function begin(){
      if(active||disposed)return
      clear();p.tick=p.time=p.hit=0;p.ended=false;active=true;outcome='';scene=setup(p);prev=performance.now()
      paused=false;pause.hidden=false;pause.textContent='Пауза';start.hidden=true;report('');cv.focus({preventScroll:true})
    }
    const pause=make('Пауза')
    pause.hidden=true
    function togglePause(){
      if(!active)return
      paused=!paused;clear();prev=performance.now()
      pause.textContent=paused?'Продолжить':'Пауза'
      if(!paused)cv.focus({preventScroll:true})
    }
    pause.onclick=togglePause
    start.onclick=begin
    for(const [key,label] of controls){
      const b=make(label);buttons.set(key,b)
      b.addEventListener('pointerdown',e=>{
        if(p.ended||paused)return
        if(!active)begin()
        b.setPointerCapture(e.pointerId);touches.set(e.pointerId,key);refresh(key)
      },listener)
      b.addEventListener('lostpointercapture',e=>{touches.delete(e.pointerId);refresh(key)},listener)
      b.addEventListener('click',e=>{if(!e.detail&&!p.ended&&!paused){if(!active)begin();scene.press?.(key)}},listener)
    }
    window.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.altKey||e.metaKey||e.target instanceof HTMLInputElement)return
      if(e.code==='KeyP'&&!e.repeat&&active){e.preventDefault();togglePause();return}
      if(paused)return
      if(e.code==='Enter'&&!active&&!e.repeat&&(!(e.target instanceof HTMLButtonElement)||e.target===start)){e.preventDefault();begin();return}
      const key=codeMap[e.code]
      if(!key||!buttons.has(key))return
      if(e.target instanceof HTMLButtonElement&&!wrap.contains(e.target))return
      e.preventDefault();if(e.repeat)return
      if(p.ended){if(e.target===start&&e.code==='Space')begin();return}
      if(!active)begin();pressed.add(key);refresh(key)
    },listener)
    window.addEventListener('keyup',e=>{const key=codeMap[e.code];if(key){pressed.delete(key);refresh(key)}},listener)
    window.addEventListener('blur',clear,listener)
    document.addEventListener('visibilitychange',()=>{clear();if(document.hidden&&active&&!paused)togglePause();prev=performance.now()},listener)
    const aim=(e:PointerEvent,click:boolean)=>{
      if(paused){if(click)togglePause();return}
      if(!active){if(click&&!p.ended)begin();return}
      const b=cv.getBoundingClientRect();scene.point?.((e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height,click)
    }
    cv.addEventListener('pointermove',e=>aim(e,false),listener)
    cv.addEventListener('pointerdown',e=>aim(e,true),listener)
    scene=setup(p)
    function loop(now:number){
      if(disposed)return
      const dt=clamp((now-prev)/1000,0,.08);prev=now
      if(active&&!paused&&!document.hidden){p.tick++;p.time+=dt;p.hit=Math.max(0,p.hit-dt);scene.update(dt)}
      c.save();scene.draw(c);c.restore()
      if(p.hit>.7){c.strokeStyle=rose;c.lineWidth=6;c.strokeRect(0,0,W,H)}
      if(!active||paused){
        box(c,0,0,W,H,'#100e2c40')
        box(c,34,106,412,57,'#15152bf5');box(c,34,106,412,2,p.ended?(ok?'#80e3c0':rose):gold)
        text(c,paused?'Пауза':p.ended?outcome:title,240,126,14,white,'center')
        text(c,paused?'Коснись экрана или нажми P':p.ended?'Ещё раз  ·  Enter':'Нажми «Старт» или коснись сцены',240,146,11,gold,'center')
      }
      frame=requestAnimationFrame(loop)
    }
    frame=requestAnimationFrame(loop)
    return ()=>{disposed=true;cancelAnimationFrame(frame);abort.abort();start.onclick=pause.onclick=null;clear();wrap.remove()}
  }
}

function snow(p:Player):Scene{
  let x=240,y=103,angle=0,vx=36,vy=0,turn=0,combo=0,stars=0,last=0
  let trend=0,burst=0
  const tracks:{x:number,y:number,a:number}[]=[]
  const posts=[[59,68],[420,68],[59,228],[420,228]]
  return {
    update(dt){
      const steer=Number(p.held.has('right'))-Number(p.held.has('left'))
      turn+=(steer*3.3-turn)*(1-Math.exp(-7*dt));angle+=turn*dt
      const speed=p.held.has('action')?115:64
      const grip=1-Math.exp(-dt*(steer?3.4:6.5))
      vx+=(Math.cos(angle)*speed-vx)*grip;vy+=(Math.sin(angle)*speed-vy)*grip
      x+=vx*dt;y+=vy*dt
      burst=Math.max(0,burst-dt)
      if(Math.hypot(vx,vy)>35&&Math.abs(turn)>1.6){
        if(trend!==Math.sign(turn)){combo=0;trend=Math.sign(turn)}
        combo+=Math.abs(turn)*dt
      }else if(!steer)combo=Math.max(0,combo-dt*2)
      if(combo>=tau){combo-=tau;stars++;burst=.8}
      if(p.time-last>.028){tracks.push({x,y,a:angle});if(tracks.length>600)tracks.shift();last=p.time}
      if(x<17||x>463||y<48||y>251||posts.some(([a,b])=>Math.hypot(x-a,y-b)<19)){
        x=240;y=103;angle=turn=vy=combo=0;vx=36;p.hit=1
      }
      if(stars>=3)p.finish(true,'Три снежных кольца! Вы справились.')
      else if(p.time>30)p.finish(false,'Время вышло. Осторожнее на льду!')
    },
    draw(c){
      sky(c,'#8196b5','#c6d6eb')
      for(let i=0;i<320;i++)box(c,(i*1537%479),(i*i*9%267),2,1,i%2?'#f4fcff4a':'#7089a437')
      for(let i=0;i<8;i++){box(c,i*68,42,49,3,'#eef8ff99');box(c,i*68,254,49,3,'#eff9ffaf')}
      for(const [a,b] of posts){arc(c,a+3,b+4,10,'#486486');arc(c,a,b,9,'#713d35');arc(c,a,b-3,8,'#b96a48');arc(c,a,b-5,7,'#edf8ff')}
      for(const [i,t] of tracks.entries()){
        const dx=Math.sin(t.a)*5,dy=Math.cos(t.a)*5
        c.globalAlpha=.24+.65*i/tracks.length
        box(c,t.x-dx,t.y+dy,3,3,'#395380');box(c,t.x+dx,t.y-dy,3,3,'#395380')
      }
      c.globalAlpha=1
      c.save();c.translate(x,y);c.rotate(angle)
      polygon(c,'#fffbc853',9,-5,53,-15,53,15,9,5)
      box(c,-14,-8,29,17,ink);box(c,-13,-7,26,14,'#eb6840');box(c,-8,-6,15,12,'#4d7999')
      box(c,-5,-5,8,10,'#25324e');box(c,-7,-4,3,8,'#91bcc6');box(c,5,-6,3,12,'#ace5ef')
      box(c,11,-7,3,4,white);box(c,11,3,3,4,white);box(c,-14,-6,2,3,rose);box(c,-14,3,2,3,rose);c.restore()
      for(let i=0;i<70;i++){const t=p.time;box(c,(i*79+t*10)%W,(i*113+t*(14+i%13))%H,2,2,'#ffffffab')}
      c.lineWidth=3;c.strokeStyle='#fef3c7';c.beginPath();c.arc(x,y,22,-Math.PI/2,combo-Math.PI/2);c.stroke()
      if(burst>0){light(c,x,y,48,'#ffe79988');text(c,'+1 круг',x,Math.max(47,y-32),13,ink,'center')}
      if(p.hit>0)text(c,'Занос прерван',240,226,13,ink,'center')
      panel(c,'ДРИФТ  '+stars+' / 3',Math.max(0,Math.ceil(30-p.time))+' с',(stars+combo/tau)/3)
    }
  }
}
function gallery(p:Player):Scene{
  let x=240,y=128,score=0,lives=3,timer=0,flash=0,streak=0,bonus=0
  const targets=Array.from({length:4},(_,i)=>({x:64+i*117+Math.sin(i*2.7)*27,y:139+Math.cos(i*2.7)*51,phase:i*2.7,cool:0}))
  function pick(){
    if(p.ended)return
    const t=targets.find(a=>a.cool<=0&&Math.hypot(a.x-x,a.y-y)<27)
    if(!t){flash=.13;streak=0;return}
    if(t===targets[3]){lives--;p.hit=1;streak=0}
    else {
      score++;streak++
      if(streak===4){timer=Math.max(0,timer-2);bonus=.75;streak=0}
    }
    t.cool=.7
    if(score>=12)p.finish(true,'Все 12 звёзд собраны!')
    else if(!lives)p.finish(false,'Три тучки! Попробуй снова.')
  }
  return {
    press(k){if(k==='action')pick()},
    point(a,b,click){x=a;y=b;if(click)pick()},
    update(dt){
      timer+=dt;flash-=dt;bonus-=dt
      x=clamp(x+(Number(p.held.has('right'))-Number(p.held.has('left')))*245*dt,5,475)
      y=clamp(y+(Number(p.held.has('down'))-Number(p.held.has('up')))*245*dt,39,265)
      targets.forEach((t,i)=>{t.x=64+i*117+Math.sin(p.time*1.55+t.phase)*27;t.y=139+Math.cos(p.time*1.8+t.phase)*51;t.cool-=dt})
      if(timer>30)p.finish(false,'Время вышло. Собрано звёзд: '+score)
    },
    draw(c){
      sky(c,'#231d38','#a36a48')
      for(let i=0;i<8;i++){
        box(c,0,44+i*23,480,21,i%2?'#52302d':'#472931')
        for(let j=0;j<8;j++)box(c,j*70+(i%2)*30,46+i*23,2,17,'#23152b')
      }
      for(let i=0;i<12;i++){
        const xx=i*44;polygon(c,i%2?'#d49450':'#8b3543',xx,35,xx+44,35,xx+44,48,xx+22,57,xx,48)
        light(c,xx+22,53,25,'#ffca5196');arc(c,xx+22,53,3,white)
      }
      targets.forEach((t,i)=>{
        const a=t.x,b=t.y;box(c,a-1,55,2,b-55,'#b9a888')
        if(t.cool>0){light(c,a,b,35,'#fff5a8');return}
        arc(c,a+2,b+4,27,ink);arc(c,a,b,26,i===3?'#76546b':'#c17a3c')
        arc(c,a,b,23,'#fff1ce');arc(c,a,b,20,i===3?'#9c485a':'#295066')
        if(i===3){arc(c,a-9,b,6,'#d8c3db');arc(c,a,b-4,9,'#d8c3db');arc(c,a+9,b,6,'#d8c3db');box(c,a-10,b,20,6,'#d8c3db')}
        else {const pts:number[]=[];for(let n=0;n<10;n++){const r=n%2?7:15;pts.push(a+Math.sin(n*Math.PI/5)*r,b-Math.cos(n*Math.PI/5)*r)}polygon(c,gold,...pts)}
      })
      box(c,0,230,480,40,'#5a3330');box(c,0,230,480,5,'#cb8952')
      for(let i=0;i<16;i++)box(c,i*31,240,28,24,'#754237')
      c.strokeStyle=flash>0?rose:white;c.lineWidth=2;c.beginPath();c.arc(x,y,10,0,tau);c.stroke();arc(c,x,y,2,white)
      text(c,bonus>0?'Серия! +2 секунды':'СЕРИЯ  '+streak+' / 4',240,250,12,gold,'center')
      panel(c,'ЗВЁЗДЫ  '+score+' / 12',Math.max(0,Math.ceil(30-timer))+' с',score/12,lives)
    }
  }
}

function wheel(c:Pen,x:number,y:number,r:number){
  arc(c,x,y,r,ink);arc(c,x,y,r*.62,'#8d8698');arc(c,x,y,r*.29,'#342c4a')
}
function car(c:Pen,x:number,y:number,color:string,back=false){
  c.save();c.translate(x,y)
  if(back){
    box(c,-19,-10,38,11,ink);box(c,-16,-21,32,16,ink);box(c,-14,-19,28,13,color)
    box(c,-12,-17,24,8,'#2c3657');box(c,-18,-10,36,9,color);box(c,-16,-2,6,5,ink);box(c,10,-2,6,5,ink)
    box(c,-16,-8,8,3,'#ff525e');box(c,8,-8,8,3,'#ff525e');box(c,-4,-6,8,3,white)
  }else{
    polygon(c,ink,-27,-4,-27,-14,-14,-16,-8,-23,7,-23,15,-16,26,-13,28,-4)
    polygon(c,color,-25,-6,-25,-13,-13,-14,-7,-21,6,-21,14,-14,24,-12,26,-6)
    polygon(c,'#403550',-12,-15,-6,-20,5,-20,11,-15)
    box(c,-2,-20,2,6,color);box(c,-22,-13,44,2,'#ffffff52');box(c,21,-12,5,3,white);box(c,-26,-11,4,3,rose)
    wheel(c,-16,-5,5);wheel(c,16,-5,5)
  }
  c.restore()
}
function bike(p:Player):Scene{
  let lane=1,x=1,spawn=1,hearts=3,passed=0,shield=0,recharge=0
  const art=new Image();art.src='./art/night-traffic.png'
  const cars:{lane:number,z:number,color:string}[]=[]
  function move(d:number){lane=clamp(lane+d,0,2)}
  return {
    point(a,_b,click){if(click)move(a<W/2?-1:1)},
    press(k){if(k==='left')move(-1);if(k==='right')move(1);if(k==='action'&&recharge<=0){shield=1.8;recharge=8}},
    update(dt){
      shield=Math.max(0,shield-dt);recharge=Math.max(0,recharge-dt)
      x+=(lane-x)*(1-Math.exp(-dt*14));spawn-=dt
      if(spawn<=0){
        const colors=['#c04458','#447395','#d29543','#589a85']
        cars.push({lane:Math.floor(Math.random()*3),z:0,color:colors[passed%4]})
        spawn=1.3-p.time*.012
      }
      for(let i=cars.length-1;i>=0;i--){
        const o=cars[i];o.z+=dt*(.36+p.time*.003)
        if(o.z>.79&&o.z<1.03&&Math.abs(o.lane-x)<.51&&p.hit<=0){
          if(shield>0){shield=0;passed++}else{hearts--;p.hit=1.15}
          cars.splice(i,1)
        }else if(o.z>1.22){passed++;cars.splice(i,1)}
      }
      if(!hearts)p.finish(false,'До финиша не доехали. Ещё заезд?')
      else if(p.time>=30)p.finish(true,'Ночной город позади! Обгонов: '+passed)
    },
    draw(c){
      sky(c,'#27244b','#65557d')
      if(art.complete&&art.naturalWidth)c.drawImage(art,0,0,W,H)
      // Keep the skyline, but own the entire foreground: the backdrop has a baked-in bike.
      const asphalt=c.createLinearGradient(0,115,0,H)
      asphalt.addColorStop(0,'#36305600')
      asphalt.addColorStop(.21,'#34304d')
      asphalt.addColorStop(1,'#191b35')
      c.save()
      c.beginPath();c.moveTo(185,115);c.lineTo(295,115);c.lineTo(494,H);c.lineTo(-14,H)
      c.closePath();c.clip()
      c.fillStyle=asphalt;c.fillRect(0,115,W,H-115)
      for(const side of [-1,1]){
        const tint=side<0?'#ff9154':'#9f9eff'
        for(let i=0;i<32;i++){
          const y=128+(i*43)%141,depth=(y-115)/155
          const offset=(39+148*depth)*(1+.07*Math.sin(i*13))
          const length=4+depth*(10+i%9)
          box(c,240+side*offset-length/2,y,length,1+(i%2),tint+(i%3?'17':'29'))
        }
        polygon(c,'#ffdd9948',240+side*53,115,240+side*54,115,240+side*251,H,240+side*246,H)
      }
      c.restore()
      for(const edge of [-1,1]){
        for(let n=0;n<9;n++){
          const z=(n/9+p.time*.52)%1,yy=117+156*z*z,xx=240+edge*(12+61*z*z)
          box(c,xx,yy,1+z*3,2+z*8,'#ffe3a0a6')
        }
      }
      for(const o of [...cars].reverse()){
        const xx=240+(o.lane-1)*(28+115*o.z*o.z),yy=120+133*o.z*o.z,s=.35+o.z*1.56
        c.save();c.translate(xx,yy);c.scale(s,s);car(c,0,0,o.color,true);c.restore()
      }
      const xx=240+(x-1)*123,yy=245
      c.save();c.translate(xx,yy);c.rotate((lane-x)*.28);c.globalAlpha=p.hit>0&&p.tick%8<4?.48:1
      light(c,0,-16,29,'#ff766377');box(c,-5,-16,10,20,ink);box(c,-3,-15,6,16,'#4c4563')
      box(c,-12,-29,24,14,ink);box(c,-10,-26,20,10,'#c7435b');box(c,-7,-21,14,5,'#ffceb0')
      box(c,-14,-38,28,14,'#251f40');box(c,-9,-43,18,17,'#62789a');box(c,-6,-42,4,14,'#fff1e1')
      arc(c,0,-48,10,ink);arc(c,0,-49,8,'#e7d7cc');box(c,-7,-51,14,6,'#50647f');c.restore()
      if(shield>0){c.strokeStyle='#78ffe4';c.lineWidth=3;c.beginPath();c.ellipse(xx,yy-27,24,38,0,0,tau);c.stroke()}
      box(c,9,42,94,20,'#111832dc');text(c,shield>0?'ЩИТ АКТИВЕН':recharge>0?'ЩИТ  '+Math.ceil(recharge)+' с':'ЩИТ ГОТОВ',17,52,10,shield>0?'#78ffe4':gold)
      panel(c,'ОБГОНОВ  '+passed,Math.max(0,Math.ceil(30-p.time))+' с',p.time/30,hearts)
    }
  }
}
function street(c:Pen,offset:number,moped:boolean){
  if(moped){
    sky(c,'#a74051','#f7b16c',155)
    for(let n=0;n<6;n++){
      const x=n*112-offset%112
      box(c,x,45,110,97,'#de8659');box(c,x+6,49,98,90,'#ed995e')
      box(c,x+17,75,29,65,'#6f3940');box(c,x+21,80,20,59,'#99474a')
      box(c,x+56,79,39,34,'#774044');box(c,x+59,82,33,28,'#ffcc7b');box(c,x+74,82,2,28,'#7c434a')
      for(let j=0;j<6;j++)box(c,x+50+j*9,66,9,14,j%2?'#b94648':'#ffe199')
      for(let j=0;j<8;j++){box(c,x+j*14,39,14,6,'#a34a45');box(c,x+j*14,42,9,3,'#ef9554')}
      box(c,x+3,98,5,44,'#6d3d3d')
      for(let k=0;k<5;k++)polygon(c,k%2?'#456548':'#608151',x+5,93,x-14+k*9,79+Math.abs(k-2)*10,x+5,101)
      box(c,x,142,112,9,'#f9c986');box(c,x,150,112,5,'#8e4e46')
    }
  }else{
    sky(c,'#553059','#fc9560',155);light(c,344,108,82,'#ffb640c9');arc(c,344,108,28,'#ffe797')
    for(let layer=0;layer<3;layer++){
      for(let n=0;n<10;n++){
        const x=n*72-(offset*(.12+.1*layer))%72
        polygon(c,['#bf5a5c','#87405a','#513251'][layer],x-72,155,x-10,100+layer*18+Math.sin(n*3)*9,x+80,155)
      }
    }
    box(c,0,134,480,21,'#ba7245')
    for(let n=0;n<150;n++){const x=(n*53-offset*.64%480+480)%480;box(c,x,135+n%15,2,4,'#f8ad5299')}
  }
  box(c,0,155,480,115,moped?'#624b5b':'#4d415d');box(c,0,156,480,2,'#eec08c')
  for(let row=0;row<2;row++)for(let i=0;i<11;i++)box(c,i*51-offset%51,194+row*36,27,2,'#ffe9ce9c')
  box(c,0,265,480,5,'#efb088')
}
function scooter(c:Pen,x:number,y:number,duo:boolean,color:string){
  c.save();c.translate(x,y)
  wheel(c,-15,-7,7);wheel(c,16,-7,7)
  box(c,-21,-18,26,9,color);box(c,-11,-12,26,5,color)
  polygon(c,color,6,-9,10,-25,16,-25,20,-11)
  box(c,11,-27,8,4,ink);box(c,17,-26,4,4,white)
  for(let i=duo?1:0;i>=0;i--){
    const a=2-i*14
    box(c,a-6,-32,12,14,ink);box(c,a-5,-31,10,12,i?rose:'#76c3c5')
    box(c,a+1,-19,5,9,'#2e3250');box(c,a+2,-12,7,3,white)
    arc(c,a,-38,8,ink);arc(c,a+1,-38,7,'#ffca9e')
    box(c,a-7,-44,14,5,i?'#602e43':'#34324c');box(c,a-8,-42,4,8,ink);box(c,a+4,-38,2,2,ink)
    if(i)box(c,a-10,-38,5,14,'#502939')
  }
  c.restore()
}
function sideRide(moped:boolean):Setup{
  return p=>{
    let lane=1,y=215,spawn=.7,offset=0,distance=0,health=3,score=0,wave=0
    let heat=0,overheated=false,magnet=0,cooldown=0,boost=false
    const obstacles:{x:number,lane:number,kind:'bus'|'car'|'heart'|'scooter',color:string}[]=[]
    const goal=moped?6:1100,limit=moped?38:27
    function change(d:number){lane=clamp(lane+d,0,2)}
    return {
      press(k){if(k==='up')change(-1);if(k==='down')change(1);if(moped&&k==='action'&&cooldown<=0){magnet=2;cooldown=6}},
      point(_a,b,click){if(click)lane=clamp(Math.round((b-179)/36),0,2)},
      update(dt){
        magnet=Math.max(0,magnet-dt);cooldown=Math.max(0,cooldown-dt)
        boost=!moped&&p.held.has('action')&&!overheated
        heat=clamp(heat+(boost?.20:-.35)*dt,0,1)
        if(heat>=1)overheated=true
        else if(heat<.15)overheated=false
        const speed=moped?115+Math.min(40,p.time):boost?225:overheated?110:136
        distance+=speed*.27*dt;offset+=speed*dt;spawn-=dt;y+=(179+lane*36-y)*(1-Math.exp(-dt*14))
        if(spawn<=0){
          const l=Math.floor(Math.random()*3),color=['#e8944c','#76b9bb','#db6071','#d2c3c3'][wave%4]
          if(moped){
            obstacles.push({x:525,lane:l,kind:wave%3===1?'bus':'scooter',color})
            const reward=(l+1+Math.floor(Math.random()*2))%3
            obstacles.push({x:525,lane:reward,kind:'heart',color:gold})
          }else{
            obstacles.push({x:525,lane:l,kind:'car',color})
            if(wave%3===2)obstacles.push({x:525,lane:(l+1)%3,kind:'car',color:'#7d90b7'})
          }
          spawn=moped?1.92:1.46;wave++
        }
        for(let i=obstacles.length-1;i>=0;i--){
          const o=obstacles[i];o.x-=speed*dt
          const close=Math.abs(o.x-91)<(o.kind==='heart'?27:o.kind==='bus'?58:44)&&Math.abs(179+o.lane*36-y)<18
          if(o.kind==='heart'&&(close||magnet>0&&Math.abs(o.x-91)<75)){score++;obstacles.splice(i,1)}
          else if(close&&p.hit<=0){health--;p.hit=1.15;obstacles.splice(i,1)}
          else if(o.x< -55){obstacles.splice(i,1)}
        }
        if(health<=0)p.finish(false,'Три столкновения. Начнём заново?')
        else if((moped?score:distance)>=goal)p.finish(true,moped?'Шесть сердечек для двоих!':'Финиш! Успели до заката.')
        else if(p.time>=limit)p.finish(false,moped?'Не все сердечки собраны!':'Солнце село. Попробуй ускориться!')
      },
      draw(c){
        street(c,offset,moped)
        for(let row=0;row<3;row++){
          for(const o of obstacles.filter(a=>a.lane===row)){
            const a=o.x,b=179+row*36
            if(o.kind==='heart'){light(c,a,b-19,23,'#ffb779aa');heart(c,a,b-18+Math.sin(p.time*6)*3,1.5)}
            else if(o.kind==='car')car(c,a,b,o.color)
            else if(o.kind==='scooter')scooter(c,a,b,false,o.color)
            else {
              box(c,a-41,b-41,82,36,ink);box(c,a-39,b-39,78,32,'#e29b51')
              for(let i=0;i<5;i++)box(c,a-36+i*15,b-36,12,15,'#414562')
              box(c,a-39,b-17,78,4,'#ffdf97');wheel(c,a-28,b-5,6);wheel(c,a+27,b-5,6)
            }
          }
          if(row===lane){c.save();if(p.hit>0&&p.tick%8<4)c.globalAlpha=.42
            if(moped){scooter(c,91,y,true,'#ee5262');if(magnet>0){c.strokeStyle='#ffa3c6';c.lineWidth=2;c.beginPath();c.arc(91,y-16,72,0,tau);c.stroke()}}
            else{car(c,91,y,'#ffb541');if(boost){box(c,42,y-9,21,2,gold);box(c,32,y-15,25,2,'#faffefa0')}}
            c.restore()}
        }
        box(c,10,43,138,23,'#181830db')
        if(moped)text(c,magnet>0?'МАГНИТ АКТИВЕН':cooldown>0?'МАГНИТ  '+Math.ceil(cooldown)+' с':'МАГНИТ ГОТОВ',19,55,10,gold)
        else{
          text(c,overheated?'ОСТЫВАЕМ':'НАГРЕВ',18,55,10,overheated?rose:white)
          box(c,81,51,60,8,'#635069');box(c,81,51,60*heat,8,heat>.8?rose:gold)
        }
        panel(c,moped?'ВДВОЁМ  '+score+' / 6':'ПУТЬ  '+Math.floor(distance)+' / 1100 м',Math.max(0,Math.ceil(limit-p.time))+' с',(moped?score:distance)/goal,health)
      }
    }
  }
}
export const games01: ReferenceGame[] = [
  {id:1,name:'Дрифт на снегу',desc:'Оставь три круга на заснеженной стоянке.',how:'Зажми ← или → для заноса. Пробел ускоряет. Избегай бортиков и бочек. Не меняй направление до полного круга. Сделай 3 оборота за 30 секунд.',mount:stage('Дрифт на снегу',[['left','←'],['action','Газ'],['right','→']],snow)},
  {id:2,name:'Звёздная галерея',desc:'Собирай сияющие звёзды, пропускай тучки.',how:'Коснись звезды или двигай круг стрелками и нажимай пробел. Найди 12 звёзд за 30 секунд. Четыре подряд без промаха дают +2 с. Не трогай тучки!',mount:stage('Звёздная галерея',[['left','←'],['up','↑'],['down','↓'],['right','→'],['action','Взять']],gallery)},
  {id:3,name:'Ночной мотоцикл',desc:'Пройди сквозь поток машин под огнями города.',how:'Перестраивайся стрелками ← → или касанием половины экрана. Пробел включает щит на один удар на 1,8 с. Продержись 30 секунд.',mount:stage('Ночной мотоцикл',[['left','←'],['action','Щит'],['right','→']],bike)},
  {id:4,name:'Навстречу закату',desc:'Обгони попутные машины на шоссе.',how:'Меняй полосу ↑ ↓ или касанием дороги. Проедь 1100 м за 27 с. Удерживай пробел или «Газ», отпускай до перегрева.',mount:stage('Навстречу закату',[['up','↑'],['action','Газ'],['down','↓']],sideRide(false))},
  {id:5,name:'Двое на мопеде',desc:'Прокатись по тёплому городу за сердечками.',how:'Меняй полосу ↑ ↓ или касанием дороги. Подбери 6 сердец за 38 с. Пробел включает магнит на 2 с. Объезжай автобусы и скутеры.',mount:stage('Двое на мопеде',[['up','↑'],['action','Магнит'],['down','↓']],sideRide(true))}
]

// A small route-planning puzzle: each block costs one unit, even when retracing steps.
function courier(p:Player):Scene{
  const map=['..1....','.#.#...','..#.#.2','.#...#.','H..3...']
  const stops=[[2,0],[6,2],[3,4],[0,4]]
  let col=0,row=0,served=0,fuel=20,hint='Начни с конверта 1',fade=0
  const trail=[[0,0]]
  const X=(n:number)=>78+54*n,Y=(n:number)=>64+40*n
  function step(dx:number,dy:number){
    const i=col+dx,j=row+dy
    if(!map[j]?.[i]||map[j][i]==='#'){hint='Проезд закрыт';fade=.75;return}
    col=i;row=j;fuel--;trail.push([i,j])
    const [a,b]=stops[served]
    if(i===a&&j===b){
      served++;fade=1.2
      if(served===4){p.finish(true,'Все письма у Саи! Осталось ходов: '+fuel);return}
      hint=served===3?'Теперь к дому!':'Письмо '+served+' доставлено!'
    }
    if(!fuel)p.finish(false,'Закончился заряд. Сократи маршрут.')
  }
  return {
    press(k){
      if(k==='left')step(-1,0)
      if(k==='right')step(1,0)
      if(k==='up')step(0,-1)
      if(k==='down')step(0,1)
    },
    point(x,y,click){
      if(!click)return
      const i=Math.round((x-78)/54),j=Math.round((y-64)/40)
      if(Math.abs(i-col)+Math.abs(j-row)===1)step(i-col,j-row)
      else {hint='Нажми соседнюю клетку';fade=1}
    },
    update(dt){fade=Math.max(0,fade-dt)},
    draw(c){
      sky(c,'#2d3657','#151e3d')
      for(let i=0;i<20;i++)for(let j=0;j<5;j++)box(c,i*25,j*51+40,19,43,'#293956')
      for(let j=0;j<5;j++)for(let i=0;i<7;i++){
        const x=X(i),y=Y(j),blocked=map[j][i]==='#'
        box(c,x-26,y-19,52,38,blocked?'#283149':'#495c77')
        if(blocked){
          box(c,x-20,y-12,40,25,'#2f2745');box(c,x-20,y-16,40,7,'#99566a')
          for(let n=0;n<4;n++)for(let m=0;m<2;m++)box(c,x-16+n*9,y-6+8*m,5,5,(n+m)%3?gold:'#674967')
        }else{
          if(Math.abs(col-i)+Math.abs(row-j)===1){c.strokeStyle='#77dace';c.lineWidth=1;c.strokeRect(x-24.5,y-17.5,49,35)}
          for(let n=0;n<3;n++)box(c,x-18+n*15,y,6,1,'#a7afbf')
        }
      }
      c.beginPath();for(const [a,b] of trail)c.lineTo(X(a),Y(b));c.lineWidth=3;c.strokeStyle='#a5ebd3';c.stroke()
      stops.forEach(([i,j],n)=>{
        const x=X(i),y=Y(j)
        if(n<served){heart(c,x,y,1.25);return}
        if(n===served){light(c,x,y,27,'#ffdc6dbb');c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(x-21,y-15,42,30)}
        if(n===3){
          box(c,x-10,y-4,20,15,'#f8bf9e');polygon(c,rose,x-15,y-3,x,y-15,x+15,y-3);box(c,x-3,y+2,6,9,ink)
        }else{
          box(c,x-13,y-9,26,18,n===served?gold:'#c1b9cc');polygon(c,'#a3665f',x-13,y-9,x+13,y-9,x,y+2)
          arc(c,x,y,8,ink);text(c,String(n+1),x,y,11,white,'center')
        }
      })
      const x=X(col),y=Y(row)
      c.save();c.translate(x,y+10);c.scale(.65,.65);scooter(c,0,0,false,'#ff836c');c.restore()
      panel(c,'ПИСЬМА  '+Math.min(served,3)+' / 3','ЗАРЯД  '+fuel+' / 20',served/4)
      text(c,fade>0?hint:served>=3?'Финиш: дом с розовой крышей':'Следующая остановка: '+(served+1),240,256,11,gold,'center')
    }
  }
}

// Momentum and braking matter: entering a berth at full speed will not count.
function ferry(p:Player):Scene{
  const berths=[[165,89],[302,207],[423,104]]
  const reefs=[[238,83,27],[115,211,27],[392,206,19]]
  let x=51,y=154,vx=0,vy=0,heading=0,stop=0,hp=3,mooring=0
  let target:number[]|null=null
  const wake:{x:number,y:number,life:number}[]=[]
  return {
    press(){target=null},
    point(a,b,click){if(click)target=[clamp(a,22,458),clamp(b,58,244)]},
    update(dt){
      let dx=Number(p.held.has('right'))-Number(p.held.has('left'))
      let dy=Number(p.held.has('down'))-Number(p.held.has('up'))
      if(target){dx=target[0]-x;dy=target[1]-y}
      const d=Math.hypot(dx,dy),brake=p.held.has('action')
      const speed=brake?0:target?Math.min(78,d*2.1):d>0?82:0
      const ease=1-Math.exp(-dt*(brake?10:target?4:3.1))
      vx+=((d?dx/d*speed:0)-vx)*ease;vy+=((d?dy/d*speed:0)-vy)*ease
      x=clamp(x+vx*dt,19,461);y=clamp(y+vy*dt,53,248)
      const v=Math.hypot(vx,vy)
      if(v>4)heading=Math.atan2(vy,vx)
      if(v>20&&p.tick%3===0)wake.push({x,y,life:1})
      for(const w of wake)w.life-=dt*1.6
      while(wake.length&&wake[0].life<=0)wake.shift()
      for(const [a,b,r] of reefs){
        const gap=Math.hypot(x-a,y-b)
        if(gap<r+11){
          const normal=Math.atan2(y-b,x-a)
          x=a+Math.cos(normal)*(r+12);y=b+Math.sin(normal)*(r+12)
          vx=vy=0;target=null
          if(p.hit<=0){hp--;p.hit=1.2}
        }
      }
      const [a,b]=berths[stop]
      if(Math.hypot(x-a,y-b)<24&&v<14)mooring+=dt
      else mooring=0
      if(mooring>=.65){stop++;mooring=0;target=null}
      if(!hp)p.finish(false,'Лодка села на мель. Обойди острова!')
      else if(stop>=3)p.finish(true,'Все три причала позади. Мы дома!')
      else if(p.time>=42)p.finish(false,'Стемнело. До причала не успели.')
    },
    draw(c){
      sky(c,'#285c75','#1e415f')
      for(let i=0;i<105;i++){
        const xx=(i*73+p.time*(6+i%7))%480,yy=43+(i*61)%216
        box(c,xx,yy,6+i%13,1,i%2?'#6bc4c955':'#caeff444')
      }
      for(const [a,b,r] of reefs){
        arc(c,a,b+3,r+4,'#71baba');arc(c,a,b,r,'#e3bc7d');arc(c,a-1,b-1,r-5,'#498268')
        for(let n=-1;n<=1;n++){
          const u=a+10*n,w=b+7*Math.abs(n)
          box(c,u-2,w-5,4,13,'#634641')
          polygon(c,'#264e4b',u-11,w-3,u,w-26,u+11,w-3)
          polygon(c,'#649663',u-7,w-13,u,w-29,u+7,w-13)
        }
      }
      berths.forEach(([a,b],n)=>{
        const active=n===stop
        c.strokeStyle=active?gold:n<stop?'#8ef6cd':'#7da6b2';c.lineWidth=active?3:1
        c.beginPath();c.arc(a,b,24,0,tau);c.stroke()
        for(let i=-2;i<=2;i++)box(c,a+i*10-4,b+21,9,9,'#b97952')
        text(c,n<stop?'✓':String(n+1),a,b-3,15,active?gold:white,'center')
        if(active){
          light(c,a,b,28,'#fbbc453e')
          box(c,a-15,b+32,30,3,ink);box(c,a-15,b+32,30*clamp(mooring/.65,0,1),3,'#90f6cf')
        }
      })
      if(target){c.strokeStyle=white;c.lineWidth=1;c.beginPath();c.arc(target[0],target[1],6,0,tau);c.stroke()}
      for(const w of wake){c.globalAlpha=w.life*.5;arc(c,w.x,w.y,7-w.life*4,'#a1edf0')}c.globalAlpha=1
      c.save();c.translate(x,y);c.rotate(heading)
      polygon(c,ink,-14,-9,5,-9,17,0,5,9,-14,9)
      polygon(c,white,-12,-7,5,-7,14,0,5,7,-12,7)
      box(c,-8,-6,13,12,'#d9654d');box(c,1,-5,4,10,'#5b9eb4');box(c,-6,-4,4,8,'#ffae6a')
      c.restore()
      panel(c,'ПРИЧАЛЫ  '+stop+' / 3',Math.max(0,Math.ceil(42-p.time))+' с',stop/3,hp)
      box(c,6,248,173,17,'#161831dd');text(c,mooring?'ШВАРТУЕМСЯ…':'СКОРОСТЬ  '+Math.round(Math.hypot(vx,vy)),14,257,10,gold)
    }
  }
}

// A single switch lets one queue move at a time; yellow is a clearing interval.
function junction(p:Player):Scene{
  let axis=0,amber=0,spawn=1.4,release=.7,total=0,wave=0
  const queue=[3,2],moving:{lane:number,t:number}[]=[]
  function toggle(){if(amber<=0){axis=1-axis;amber=.52;release=.1}}
  return {
    press(k){if(k==='action'||k==='left'&&axis!==0||k==='right'&&axis!==1)toggle()},
    point(a,b,click){if(click&&(a<230&&b>111&&b<200?0:1)!==axis)toggle()},
    update(dt){
      spawn-=dt;amber=Math.max(0,amber-dt)
      if(amber===0)release-=dt
      if(spawn<=0){
        const pattern=[0,1,1,0,0,1,0,1,1,1,0,0]
        queue[pattern[wave%pattern.length]]++;wave++
        spawn=wave%5===0?.65:1.02
      }
      if(amber===0&&release<=0&&queue[axis]>0){
        queue[axis]--;moving.push({lane:axis,t:0});release=.67
      }
      for(let n=moving.length-1;n>=0;n--){
        const m=moving[n];m.t+=dt
        if(m.t>1.2){total++;moving.splice(n,1)}
      }
      if(queue.some(q=>q>6))p.finish(false,'Пробка! В очереди больше шести машин.')
      else if(total>=20)p.finish(true,'Все 20 машин проехали без пробки!')
      else if(p.time>=38)p.finish(false,'Смена закончилась. Машин: '+total)
    },
    draw(c){
      sky(c,'#224846','#386557')
      for(let j=0;j<4;j++)for(let i=0;i<7;i++){
        const x=i*75+6,y=j*62+37
        box(c,x,y,58,48,'#173332');box(c,x+2,y+2,54,36,'#785167');box(c,x+7,y+7,44,26,'#543d59')
        for(let n=0;n<5;n++)box(c,x+6+n*10,y+40,5,4,n%2?'#ebbb6f':'#694451')
      }
      box(c,195,34,90,236,'#c0af9f');box(c,0,115,480,78,'#c0af9f')
      box(c,201,34,78,236,'#3b3a51');box(c,0,120,480,68,'#3b3a51')
      for(let x=0;x<480;x+=20)if(x<190||x>280)box(c,x,154,10,2,'#f3dba0')
      for(let y=44;y<270;y+=20)if(y<109||y>194)box(c,239,y,2,10,'#f3dba0')
      for(let i=0;i<7;i++){box(c,194,124+i*9,5,5,white);box(c,207+i*10,189,5,5,white)}
      const drawVehicle=(a:number,b:number,k:number)=>{
        c.save();c.translate(a,b);if(k)c.rotate(-Math.PI/2);c.scale(.47,.47);car(c,0,6,k?'#ff9470':'#6cdbce');c.restore()
      }
      for(let i=0;i<queue[0];i++)drawVehicle(175-i*29,171,0)
      for(let i=0;i<Math.min(3,queue[1]);i++)drawVehicle(258,207+i*26,1)
      for(const m of moving)drawVehicle(m.lane?258:175+m.t*270,m.lane?207-m.t*165:171,m.lane)
      for(let k=0;k<2;k++){
        const x=k?295:12,y=k?206:72,hue=amber>0?gold:k===axis?'#7ce8b5':rose
        box(c,x,y,173,36,'#16162af3');arc(c,x+15,y+17,7,hue);light(c,x+15,y+17,12,hue+'78')
        text(c,(k?'↑  С ЮГА':'→  С ЗАПАДА')+'   '+queue[k]+' / 6',x+29,y+12,10,white)
        for(let m=0;m<6;m++)box(c,x+29+m*22,y+22,18,5,m<queue[k]?(queue[k]>=5?rose:gold):'#504860')
      }
      panel(c,'ПРОЕХАЛИ  '+total+' / 20',Math.max(0,Math.ceil(38-p.time))+' с',total/20)
    }
  }
}
const crosspad:[Key,string][]=[['left','←'],['up','↑'],['down','↓'],['right','→']]
export const bonus01: ReferenceGame[]=[
  {id:21,name:'Почта для Саи',desc:'Спланируй маршрут по кварталам и развези три письма.',how:'Стрелки / WASD или касание соседней клетки. Посети 1, 2, 3 по порядку, затем дом. На всё 20 ходов. Пауза: P.',mount:stage('Почта для Саи',crosspad,courier)},
  {id:22,name:'Три причала',desc:'Пришвартуй лодку у трёх островных станций.',how:'Стрелки / WASD или касание точки на воде. У причалов 1–3 сбрось скорость до 14 и постой 0,65 с. Пробел тормозит. Обходи острова. Лимит 42 с.',mount:stage('Три причала',[...crosspad,['action','Тормоз']],ferry)},
  {id:23,name:'Зелёная волна',desc:'Управляй перекрёстком и не допусти пробок.',how:'Пробел или кнопка переключает поток. ← пропускает машины с запада, → с юга. Выпусти 20 машин за 38 с. Седьмая в очереди создаст пробку.',mount:stage('Зелёная волна',[['left','Запад'],['action','Сменить'],['right','Юг']],junction)}
]
