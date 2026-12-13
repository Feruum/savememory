import type {GameReport, ReferenceGame} from './types'

type Ctx = CanvasRenderingContext2D
type Point = [number, number]
const ink = '#25182e', light = '#fff0be', mint = '#7ce8be', rose = '#ff8098'
const clamp = (n:number, min:number, max:number) => Math.max(min,Math.min(max,n))
function box(c:Ctx,x:number,y:number,w:number,h:number,color:string) {
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
}
function oval(c:Ctx,x:number,y:number,rx:number,ry:number,color:string) {
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()
}
function poly(c:Ctx,points:Point[],color:string) {
  c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()
}
function line(c:Ctx,x:number,y:number,u:number,v:number,w:number,color:string) {
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function text(c:Ctx,s:string,x:number,y:number,size=16,color=light,align:CanvasTextAlign='center') {
  c.font='bold '+size+'px "IBM Plex Sans",sans-serif';c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
}
function glow(c:Ctx,x:number,y:number,r:number,col:string) {
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'#ffb94600')
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function sprite(c:Ctx,x:number,y:number,hair:string,shirt:string,girl:boolean,pose=0) {
  c.save();c.translate(Math.round(x),Math.round(y))
  oval(c,0,1,30,5,'#24152a55')
  const skin='#ffbd96'
  const block=(a:number,b:number,w:number,h:number,col:string)=>box(c,a,b,w,h,col)
  if(girl)block(-21,-74,43,52,ink)
  block(-14,-29,28,23,ink)
  for(const s of [-1,1]) {
    block(s*9-5,-23,10,16,'#41426b');block(s*10-7,-8,15,7,ink);block(s*10-6,-7,12,4,'#f6e3c3')
    const handY=-35-(s===1?pose:0)
    line(c,s*15,-43,s*24,handY,11,ink);line(c,s*15,-43,s*24,handY,7,shirt)
    block(s*24-4,handY-3,8,8,skin)
  }
  block(-16,-53,32,31,ink);block(-13,-50,26,24,shirt);block(-12,-30,24,3,'#ffe5bf')
  block(-4,-50,10,6,skin);block(-19,-78,38,25,ink);block(-15,-84,30,37,ink)
  block(-14,-73,29,20,skin);block(-10,-55,21,5,skin)
  block(-17,-80,36,12,hair);block(-12,-84,24,7,hair);block(-18,-76,7,15,hair)
  block(-10,-72,8,6,hair);block(11,-74,6,8,hair)
  block(-12,-79,17,3,'#ffffff30')
  for (const a of [-6,7]) {block(a,-65,3,5,ink);block(a-3,-59,6,2,'#eb837c')}
  block(0,-56,5,2,ink)
  if(girl){block(-21,-75,8,5,rose);block(-20,-77,4,9,rose)}
  c.restore()
}
function court(c:Ctx) {
  box(c,0,0,640,360,'#c7c3ba')
  for(let i=0;i<14;i++){box(c,i*48,0,2,234,'#a9a9a4');box(c,i*48+2,0,1,234,'#dddcd4')}
  for(let i=0;i<7;i++)box(c,0,25+i*36,640,1,'#908f8b55')
  for(let i=0;i<6;i++) {
    const x=i*120-14
    box(c,x,20,101,56,'#5f6a75');box(c,x+4,24,93,48,'#e9f3ee')
    box(c,x+45,24,5,48,'#91a0af');box(c,x+4,46,93,4,'#91a0af')
    poly(c,[[x+4,72],[x+95,72],[x+150,234],[x+95,234]],'#fff4bc24')
  }
  box(c,0,186,640,54,'#37665e')
  for(let i=0;i<15;i++){box(c,i*46,186,3,54,'#2d504b');box(c,i*46+4,186,38,3,'#54887a')}
  box(c,0,240,640,120,'#c8824b')
  for(let i=0;i<11;i++){box(c,0,242+i*12,640,2,'#965439');box(c,0,244+i*12,640,1,'#edac60')}
  for(let i=-8;i<=8;i++)line(c,320+i*48,240,320+i*75,360,1,'#a4633d')
  poly(c,[[420,241],[600,241],[675,360],[350,360]],'#32725f')
  line(c,420,241,350,360,4,'#f1d39d');line(c,601,241,675,360,4,'#f1d39d')
  line(c,0,243,640,243,4,'#f5d49f')
  box(c,497,36,14,164,'#5d656d');box(c,455,67,106,67,ink);box(c,459,71,98,59,'#efe9dd')
  box(c,486,93,42,32,'#ad5648');box(c,490,97,34,24,'#efe9dd')
  for(let i=0;i<7;i++){line(c,482+i*8,130,494+i*4,161,2,'#f7f4db');line(c,483+i*8,130,516-i*4,161,1,'#f7f4db')}
  box(c,478,125,57,7,'#bb3e2c');box(c,478,125,57,2,'#ff8044')
  sprite(c,68,235,'#252238','#c84a52',false)
  sprite(c,130,235,'#784345','#f2c768',true)
  sprite(c,600,237,'#1f2132','#427baa',false)
}
function kitchen(c:Ctx){
  box(c,0,0,640,360,'#322434')
  for(let i=0;i<11;i++){box(c,i*62,33,59,110,'#4c3639');box(c,i*62+5,40,49,96,'#3d2f34');box(c,i*62+46,106,4,16,'#d09359')}
  box(c,0,147,640,113,'#585550')
  for(let i=0;i<13;i++)box(c,i*54,148,2,65,'#423f44')
  box(c,0,177,640,2,'#38383d');box(c,0,212,640,7,'#b57951')
  for(let i=0;i<9;i++){box(c,i*72,221,68,55,'#314a43');box(c,i*72+4,225,60,9,'#50634e');box(c,i*72+25,228,18,3,'#d4a55d')}
  box(c,254,217,114,59,'#a89480');box(c,265,230,93,39,'#31252f');box(c,272,235,78,4,'#df8d50')
  for (const x of [162,187,402,425]) {box(c,x,188,15,22,'#d2a568');box(c,x+2,185,11,5,'#603e35')}
  box(c,0,277,640,83,'#50363e')
  for(let i=0;i<8;i++)box(c,0,278+i*14,640,2,'#271d31')
  line(c,311,0,311,66,5,ink)
  poly(c,[[273,104],[295,66],[327,66],[348,104]],'#a55e34')
  oval(c,311,104,38,6,'#ffeb97');glow(c,311,165,200,'#ffd16793')
}
function counter(c:Ctx,festive:boolean) {
  box(c,0,0,640,360,'#764630')
  for(let i=0;i<10;i++){
    box(c,0,i*40,640,3,'#4f3028');box(c,0,i*40+3,640,2,'#9e6440')
    for(let j=0;j<8;j++)box(c,(j*93+i*51)%640,i*40+11+(j*7)%24,38+(i*13)%54,1,'#54332966')
  }
  glow(c,200,135,275,'#ffbb5d64')
  if(festive)for(let i=0;i<14;i++) {
    const x=14+i*49,y=33+Math.sin(i*.7)*8
    for(const a of [-12,0,12])line(c,x+a-9,y+10,x+a+9,y-11,8,'#295442')
    oval(c,x,y,6,7,i%2?'#cb4248':'#ffca65');oval(c,x-2,y-2,2,2,'#fff2b5')
  }
}
function board(c:Ctx,x:number,y:number,w:number,h:number) {
  box(c,x-4,y+4,w+8,h+4,'#402730');box(c,x,y,w,h,'#dfa766');box(c,x+5,y+5,w-10,h-10,'#bf784b')
  for(let i=0;i<6;i++)box(c,x+10,y+20+i*(h-25)/6,w-20,2,'#d69256')
  box(c,x+w-25,y+10,14,7,'#5d392e')
}
function apple(c:Ctx,x:number,y:number) {
  oval(c,x-10,y,21,28,'#b73c32');oval(c,x+10,y,21,28,'#e25035');oval(c,x-12,y-8,8,10,'#ff9561')
  line(c,x,y-23,x+4,y-38,5,'#54342a');oval(c,x+13,y-36,12,5,'#769144')
}
function plate(c:Ctx,x:number,y:number,r:number,center:string) {
  oval(c,x,y+7,r+3,r+2,'#3c2530');oval(c,x,y,r,r,'#f6dfb3');oval(c,x,y,r-7,r-7,'#bb9c83');oval(c,x,y,r-11,r-11,center)
}
function meter(c:Ctx,v:number,left:number,right:number) {
  box(c,102,301,436,38,ink);box(c,110,309,420,21,'#77526a')
  box(c,110+420*left,309,420*(right-left),21,'#55c89e')
  for(let x=0;x<11;x++)box(c,110+42*x,309,1,6,'#ffeecc66')
  box(c,107+420*v,304,7,31,light)
}
function status(c:Ctx,title:string,count:string) {
  box(c,0,0,640,39,'#181429ed');box(c,0,38,640,2,'#ffca83')
  text(c,title,14,20,18,light,'left');text(c,count,625,20,18,mint,'right')
}
function ball(c:Ctx,x:number,y:number) {
  oval(c,x,y,16,16,ink);oval(c,x,y,14,14,'#ff8536')
  line(c,x-13,y,x+13,y,2,'#8d3d2e');line(c,x,y-13,x,y+13,2,'#8d3d2e')
  for(const s of [-1,1]){c.beginPath();c.arc(x+s*19,y,13,s>0?2.2:-.95,s>0?4.08:.95);c.stroke()}
}
function egg(c:Ctx,x:number,y:number) {
  oval(c,x,y+2,15,12,'#cc9164');oval(c,x,y,15,11,'#fff7db');oval(c,x-2,y-2,7,6,'#ffad2c');oval(c,x-4,y-4,2,2,'#fff5b5')
}
function vessel(c:Ctx,x:number,y:number,content:string) {
  oval(c,x,y+9,94,93,'#342237');oval(c,x,y,92,92,'#d2ab86');oval(c,x,y,85,85,'#765765');oval(c,x,y,79,79,content)
}
function star(c:Ctx,x:number,y:number,r:number,color:string) {
  poly(c,Array.from({length:8},(_,i):Point=>[x+Math.cos(i*Math.PI/4)*(i%2?r*.3:r),y+Math.sin(i*Math.PI/4)*(i%2?r*.3:r)]),color)
}

type Mode = 11|12|13|14|15
function scene(id:Mode):ReferenceGame['mount'] {
  return (root,report)=>{
    const holder=document.createElement('div')
    holder.style.cssText='width:100%;max-width:900px;display:grid;justify-items:center;gap:13px;margin:0 auto;min-width:0;padding-bottom:15px'
    const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360
    canvas.style.cssText='width:100%;height:auto;display:block;touch-action:none;image-rendering:pixelated;border:2px solid #d9ad88;border-radius:5px;box-sizing:border-box'
    canvas.setAttribute('role','img')
    const controls=document.createElement('div')
    controls.style.cssText='display:flex;justify-content:center;flex-wrap:wrap;gap:10px;width:100%'
    const label=document.createElement('div')
    label.style.cssText='min-height:1.5em;font:600 clamp(15px,2.1vw,19px)/1.35 "IBM Plex Sans",sans-serif;text-align:center;color:#ffdf95'
    label.setAttribute('aria-live','polite')
    holder.append(canvas,label,controls);root.append(holder)
    const c=canvas.getContext('2d')!
    const abort=new AbortController(), {signal}=abort
    let age=0, phase=0, count=0, ended=false, raf=0, previous=0, entered=0, noteUntil=0
    let shot=-1, aim=.5, hit=false, pan=378, aimPan=378, flight=0, landing=380, caught=false
    let sequence=0, amount=0, lastAction=-2, drags=0, pressing=false, pointer=-1, lastX=0, lastY=0
    let streak=0, misses=0, glitterAt=-10, expiry=0, origin:Point=[0,0]
    const held=new Set<string>()
    const buttons:HTMLButtonElement[]=[]
    const tips:Record<Mode,string[]> = {
      11:['Бросай, когда метка на зелёном'],
      12:['Подставь сковороду под яйцо'],
      13:['Разрежь яблоко на 4 дольки','Замешай начинку: 6 оборотов','Достань пирог в зелёной зоне'],
      14:['Обжарь стейк с двух сторон','Нарежь стейк на 4 порции','Переложи на тарелку и укрась','Добавь масло до зелёной метки'],
      15:['Выбери три цвета по образцу','Взбей пену до зелёной зоны','Разлей по трём формочкам']
    }
    const colors=['#e7749e','#74d8dc','#f5bc65']
    const colorNames=['Роза','Мята','Мёд']
    const order=[1,2,0]
    const totals:Record<Mode,number[]>={11:[3],12:[6],13:[4,6,1],14:[2,4,3,1],15:[3,1,3]}
    const active=()=>id===14&&phase===2?['Выложи стейк','Добавь томаты','Укрась базиликом'][count]||tips[id][phase]:
      id===15&&phase===0?'Добавь: '+(colorNames[order[count]]||'готово'):tips[id][phase]
    const goal=()=>totals[id][phase]
    const meterValue=()=>.5+.49*Math.sin((age-entered)*(id===11?2.6+count*.18:2.25)-1.5)
    const targetWidth=()=>Math.min(.23,.15-count*.017+misses*.025)
    function celebrate(x:number,y:number){
      origin=[x,y];glitterAt=age;expiry=age+.6
    }
    function flash(message:string,duration=.75){noteUntil=age+duration;label.textContent=message}
    function next(){
      if(ended)return
      count++
      if(count<goal()){
        if((id===14&&phase===2)||(id===15&&phase===0))refresh()
        flash('Отлично!  '+count+' / '+goal(),.45);return
      }
      if(phase+1===tips[id].length){
        ended=true;held.clear();pressing=false
        const success={11:'Три точных броска!',12:'Шесть яиц пойманы!',13:'Румяный пирог готов!',14:'Праздничный ужин готов!',15:'Три цветных мыла готовы!'}[id]
        // Keep the canvas caption, but leave the live announcement to the gallery.
        label.hidden=true;label.textContent=success;controls.hidden=true
        buttons.forEach(b=>b.disabled=true);report(success,'win')
        return
      }
      phase++;count=0;amount=0;entered=age;noteUntil=0;drags=0
      label.textContent=active();refresh()
    }
    let lastPieTap=-2
    function press(action=0){
      if(ended)return
      // Pie taps should not depend on how many frames a slow device renders.
      const now=performance.now()/1000
      if((id===13?now-lastPieTap:age-lastAction)<.09){
        if(id===13&&phase<2)flash('Чуть медленнее · '+count+' / '+goal(),.35)
        return
      }
      lastPieTap=now;lastAction=age
      if(id===11){
        if(shot>=0)return
        aim=meterValue();hit=Math.abs(aim-.5)<=targetWidth();shot=age
        flash('Мяч в воздухе…',.75)
      }else if(id===12){
        aimPan=clamp(aimPan+action*47,200,526)
      }else if((id===13&&phase===2)||(id===14&&phase===0)){
        const v=meterValue()
        if(v>=.32&&v<=.68){next();entered=age}
        else flash(v<.32?'Рановато. Попробуй ещё!':'Чуть позже нужного момента!')
      }else if(id===14&&phase===2){
        if(action!==count&&action!==-1){flash('Сначала: '+active().toLowerCase());return}
        celebrate(184,175);next()
      }else if(id===14&&phase===3){
        if(action===1){
          if(amount>=.58&&amount<=.83)next()
          else flash('Попади в зелёную зону')
        }else{
          amount+=.13
          if(amount>1){amount=0;flash('Многовато! Начни наливать снова.')}
        }
      }else if(id===15&&phase===0){
        if(action===order[count]){celebrate(305,177);next()}
        else flash('Сейчас нужен цвет «'+colorNames[order[count]]+'»')
      }else if(id===15&&phase===1){
        if(action===1){
          if(amount>=.48&&amount<=.86)next()
          else flash('Удержи пену в зелёной зоне')
        }else{
          amount+=.17
          if(amount>1){amount=.12;flash('Пена убежала! Попробуй ещё.')}
        }
      }else {
        if(id===13)celebrate(phase===0?267:315,190)
        if(id===15)celebrate(501,105+count*77)
        next()
      }
    }
    function addButton(title:string,action=0,color=''){
      const b=document.createElement('button')
      b.type='button';b.className='pixel';b.textContent=title
      b.style.cssText='min-height:46px;min-width:68px;white-space:normal;padding:10px 17px;touch-action:manipulation;font:600 17px/1.2 "IBM Plex Sans",sans-serif;background:#372743;color:#fff0cf;border:2px solid #efc990;border-radius:6px;box-shadow:inset 0 -4px #1c1732;'+(color?'border-color:'+color+';color:'+color:'')
      b.addEventListener('click',()=>press(action),{signal})
      controls.append(b);buttons.push(b)
    }
    function refresh(){
      controls.replaceChildren();buttons.length=0;canvas.setAttribute('aria-label',active())
      if(id===12){addButton('← Влево',-1);addButton('Вправо →',1)}
      else if(id===15&&phase===0)colorNames.forEach((name,i)=>addButton((i+1)+' · '+name,i,colors[i]))
      else if(id===15&&phase===1){addButton('Взбивать');addButton('Готово ↵',1,mint)}
      else if(id===14&&phase===2)['Стейк','Томаты','Базилик'].forEach((s,i)=>{
        addButton((i+1)+' · '+s,i,i===count?mint:'')
        buttons[i].disabled=i<count
      })
      else if(id===14&&phase===3){addButton('Налить');addButton('Готово ↵',1,mint)}
      else addButton(({11:['Бросок'],12:[],13:['Разрезать','Помешать','Достать'],14:['Перевернуть','Нарезать','Выложить','Налить'],15:['','Взбивать','Заполнить']}[id])[phase])
    }
    function eggStart(){
      flight=0;caught=false;landing=[345,450,249,492,304,410,266,468][sequence++%8]
    }
    function local(e:PointerEvent):Point{
      const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*360/r.height]
    }
    canvas.addEventListener('pointerdown',e=>{
      if(ended||pressing)return
      pressing=true;pointer=e.pointerId;canvas.setPointerCapture(e.pointerId)
      const [x,y]=local(e);lastX=x;lastY=y;drags=0
      if(id===12)aimPan=clamp(x,200,526)
      else if(id===14&&phase===2){if(x>385&&y>=58&&y<288)press(clamp(Math.floor((y-58)/76),0,2));else press(-1)}
      else if(id===15&&phase===0){if(y>80&&y<275&&x>=48&&x<184)press(clamp(Math.floor((y-80)/64),0,2))}
      else if((id===14&&phase===3)||(id===15&&phase===1)){press(y>270?1:0)}
      else press()
    },{signal})
    canvas.addEventListener('pointermove',e=>{
      if(!pressing||e.pointerId!==pointer||ended)return
      const [x,y]=local(e)
      if(id===12)aimPan=clamp(x,200,526)
      else if((id===13&&phase===1)||(id===15&&phase===1)){
        drags+=Math.hypot(x-lastX,y-lastY)
        if(drags>120){press();drags=0}
      }
      lastX=x;lastY=y
    },{signal})
    canvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===pointer)pressing=false},{signal})
    window.addEventListener('keydown',e=>{
      if(ended||e.altKey||e.metaKey||e.ctrlKey||!holder.isConnected)return
      if(e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable=true]'))return
      if(id===12&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
        e.preventDefault();held.add(e.code);return
      }
      if(e.repeat)return
      if(((id===15&&phase===0)||(id===14&&phase===2))&&['Digit1','Digit2','Digit3'].includes(e.code)){e.preventDefault();press(Number(e.code.slice(-1))-1);return}
      if(e.code!=='Space'&&e.code!=='Enter')return
      if(e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')&&!controls.contains(e.target))return
      if(id===12)return
      if(id===15&&phase===0&&e.target instanceof HTMLButtonElement&&controls.contains(e.target))return
      e.preventDefault()
      if(id===14&&phase===2)press(-1)
      else if(id!==15||phase!==0)press(e.code==='Enter'?1:0)
    },{signal})
    window.addEventListener('keyup',e=>held.delete(e.code),{signal})
    window.addEventListener('blur',()=>{held.clear();pressing=false},{signal})
    function drawCourt(){
      court(c);const x=175+count*27
      box(c,157,51,191,47,ink);box(c,161,55,183,39,'#2c3644')
      text(c,'СЕРИЯ  '+streak+'   ·   '+count*2+' ОЧК.',253,75,17,light)
      if(shot<0)for(let i=1;i<9;i++){
        const t=i/9
        oval(c,x+31+(506-x-31)*t,207-79*t-119*4*t*(1-t),2.5,2.5,'#ffffdaba')
      }
      sprite(c,x,273,'#302038','#db4950',false,shot>=0?31:8)
      sprite(c,346,259,'#7e3a36','#4b84b3',true,10+Math.sin(age*5)*12)
      if(shot<0)ball(c,x+29,220+Math.abs(Math.sin(age*4))*30)
      else{
        const t=clamp((age-shot)/.84,0,1),spot=hit?506:506+(aim-.5)*230
        ball(c,x+31+(spot-x-31)*t,207-79*t-119*4*t*(1-t))
        if(t===1){
          shot=-1
          if(hit){streak++;misses=0;celebrate(506,126);next()}
          else {streak=0;misses++;flash(misses>=2?'Подсказка: зелёная зона стала шире.':'Мимо! Следующий бросок твой.')}
        }
      }
      meter(c,shot>=0?aim:meterValue(),.5-targetWidth(),.5+targetWidth())
    }
    function drawEggs(dt:number){
      kitchen(c)
      aimPan=clamp(aimPan+dt*330*(Number(held.has('ArrowRight')||held.has('KeyD'))-Number(held.has('ArrowLeft')||held.has('KeyA'))),200,526)
      pan+=(aimPan-pan)*(1-Math.exp(-dt*18))
      sprite(c,105,274,'#492d3a','#ae4961',true,flight<.4?30:0)
      sprite(c,pan+54,274,'#261e32','#427378',false,3)
      box(c,pan+21,225,38,7,ink);oval(c,pan,231,41,10,ink);oval(c,pan,227,38,7,'#767487');oval(c,pan,225,32,4,'#343043')
      flight+=dt/(2.15-count*.085)
      const f=clamp(flight,0,1),x=134+(landing-134)*f,y=205+11*f-122*4*f*(1-f)
      if(!caught){
        const aligned=Math.abs(landing-pan)<47
        oval(c,landing,282,36,5,aligned?mint:'#ffde75')
        for(let i=1;i<5;i++){
          const t=Math.min(1,f+i*.08)
          oval(c,134+(landing-134)*t,205+11*t-122*4*t*(1-t),2.5,2.5,aligned?mint:light)
        }
        egg(c,x,y)
      }else if(streak>0)egg(c,pan,213)
      else{oval(c,landing,278,28,5,'#fbe3b7');oval(c,landing,275,9,4,'#f7ae3d')}
      if(flight>=1&&!caught){
        caught=true
        if(Math.abs(landing-pan)<47){streak++;celebrate(pan,210);next()}
        else{streak=0;flash('Мимо! Следующее уже летит.')}
      }
      if(flight>=1.27&&!ended)eggStart()
      for(let i=0;i<6;i++){oval(c,220+i*40,320,13,12,'#2c1b31');if(i<count)egg(c,220+i*40,320)}
      text(c,'Подряд: '+streak,535,321,18,mint)
    }
    function drawPie(){
      counter(c,false)
      if(phase===0){
        board(c,180,89,324,206);apple(c,95,184);apple(c,120,245)
        if(count<4)apple(c,268,196)
        for(let j=0;j<4;j++)for(let k=0;k<7;k++)box(c,248+j*13,167+k*8,2,4,j<count?'#672c2b':light)
        for(let i=0;i<count;i++){
          const x=355+i*29;oval(c,x,192,15,36,'#ad332b');oval(c,x-3,189,12,31,'#ffe0a0');oval(c,x-3,191,3,5,'#7b432e')
        }
        c.save();c.translate(300,age-lastAction<.22?202:152);c.rotate(-.45)
        poly(c,[[-43,0],[57,-7],[57,14],[-16,14]],'#d7dfdb')
        box(c,55,-7,63,19,'#42263a');box(c,56,-7,5,19,'#ffca76');c.restore()
      }else if(phase===1){
        vessel(c,315,182,'#f6c479');apple(c,110,220)
        const a=count*Math.PI/3+age*.3
        for(let j=0;j<6;j++){
          const t=j*Math.PI/3-Math.PI/2,px=315+Math.cos(t)*111,py=182+Math.sin(t)*111
          oval(c,px,py,10,10,ink);oval(c,px,py,6,6,j<count?mint:'#72545a')
        }
        for(let i=0;i<9;i++){const t=i*.72+a;oval(c,315+Math.cos(t)*49,182+Math.sin(t)*43,12,7,i%2?'#e57648':'#fff0ac')}
        const x=315+Math.cos(a)*42,y=182+Math.sin(a)*42
        line(c,x,y,x+103,y-89,15,'#79442e');oval(c,x,y,17,12,'#985a31');oval(c,x-2,y,12,7,'#75442e')
      }else{
        box(c,138,68,364,210,'#372435');box(c,145,76,350,194,'#787173');box(c,158,88,324,164,'#291d2a')
        for(let i=0;i<7;i++)box(c,165,105+i*21,308,2,'#563c3b')
        const heat=meterValue()
        glow(c,320,181,171,'#ff7214aa');plate(c,319,171,73,heat<.32?'#f4c78e':heat>.68?'#94462c':'#db8c3b')
        for(let j=0;j<3;j++){
          const y=99-((age*18+j*8)%21)
          line(c,295+j*23,y,300+j*23,y-7,3,'#ffedd580')
        }
        for(let i=-2;i<3;i++){
          const d=Math.sqrt(60**2-(i*19)**2)
          line(c,319-d,171+i*19,319+d,171+i*19,8,'#ffcf71');line(c,319+i*19,171-d,319+i*19,171+d,7,'#f4ad53')
        }
        meter(c,meterValue(),.32,.68)
      }
    }
    function drawDinner(){
      counter(c,true);board(c,47,70,294,216)
      box(c,380,74,220,208,'#271d2b');oval(c,490,177,93,90,'#544644');oval(c,490,177,83,82,'#221b23')
      for(let i=0;i<3;i++)oval(c,422+i*27,262,6,6,phase===0?'#ec5e3a':'#615052')
      const x=phase===0?490:184
      if(phase>=2)plate(c,184,177,97,'#eee3c9')
      if(phase<=1||count>0||phase===3){
        const slices=phase===1?count:phase>1?4:0
        for(let j=0;j<5;j++){
          const offset=j<slices?j*5:0
          oval(c,x-58+j*26+offset,174-offset,19,46-Math.abs(j-2)*6,'#653032')
          oval(c,x-57+j*26+offset,171-offset,16,41-Math.abs(j-2)*6,phase===0&&count===0?'#dc6553':j<slices?'#b75143':'#8e482e')
          line(c,x-66+j*26+offset,157-offset,x-48+j*26+offset,167-offset,4,'#f7ab68')
        }
      }
      if(phase===0){glow(c,490,185,110,'#ffb6553a');meter(c,meterValue(),.32,.68)}
      if(phase===1){
        const nx=137+count*29
        box(c,nx-5,107,15,101,'#dbdce3');box(c,nx-6,81,17,41,'#423143')
      }
      if(phase===2){
        for(let i=0;i<3;i++){
          const y=58+i*76
          box(c,388,y,204,67,i===count?mint:ink);box(c,391,y+3,198,61,'#473239')
          text(c,(i<count?'✓ ':String(i+1)+'  ')+['Стейк','Томаты','Базилик'][i],490,y+34,21,i<count?mint:light)
        }
      }
      if((phase===2&&count>=2)||phase===3)for(let j=0;j<4;j++){oval(c,137+j*32,225,16,14,'#c3373b');oval(c,137+j*32,225,11,10,'#fc8060');if(phase===3)oval(c,145+j*32,222,10,6,'#639b54')}
      if(phase===3){
        c.save();c.translate(467,183);c.rotate(-.7-amount*.7)
        box(c,-20,-60,40,113,ink);box(c,-17,-56,34,105,'#80742d');box(c,-15,46-(1-amount)*95,30,(1-amount)*95,'#ffcf59')
        box(c,-10,-81,20,30,'#ead596');box(c,-12,-84,24,8,'#7e4546');c.restore()
        for(let j=0;j<Math.round(amount*16);j++)oval(c,133+(j*39)%104,140+(j*17)%53,4,4,'#ffdd71')
        meter(c,amount,.58,.83)
      }
    }
    function drawSoap(){
      counter(c,false);vessel(c,308,176,phase===0?(count===0?'#ede0ce':colors[order[count-1]]):'#c2b2eb')
      colors.forEach((color,i)=>{
        const y=88+i*64
        box(c,71,y+8,83,42,ink);box(c,75,y+13,75,33,color);box(c,91,y,42,12,'#ddb889')
        text(c,colorNames[i],112,y+29,16,ink)
        if(phase===0&&order[count]===i)star(c,163,y+26,10,light)
      })
      if(phase===0)for(let i=0;i<3;i++){
        box(c,435+i*52,123,46,46,i===count?light:ink)
        box(c,439+i*52,127,38,38,colors[order[i]])
        text(c,i<count?'✓':String(i+1),458+i*52,146,21,ink)
      }
      if(phase===1){
        const tint=amount>.86?'#ff8f96':amount>=.48?mint:light
        text(c,Math.round(amount*100)+'%',508,148,34,tint)
        text(c,'ПЕНА',508,181,16,tint)
        for(let i=0;i<Math.ceil(45*amount);i++){
          const a=i*2.4+age*.2,r=7+Math.sqrt(i)*9
          const x=308+Math.sin(a)*r,y=176+Math.cos(a)*r
          oval(c,x,y,12,12,'#e1f5f5');oval(c,x+1,y+1,9,9,'#aed5e6');oval(c,x-3,y-4,3,3,'white')
        }
        line(c,318+Math.sin(age*4)*24,175+Math.cos(age*4)*23,397,85,10,'#b58053')
        meter(c,amount,.48,.86)
      }
      if(phase===2)for(let i=0;i<3;i++){
        box(c,444,74+i*77,130,65,'#472039');box(c,450,80+i*77,118,53,i<count?colors[i]:'#673842')
        if(i===count)star(c,510,106+i*77,11+Math.sin(age*5)*3,light)
        if(i<count){star(c,509,106+i*77,13,light);box(c,455,84+i*77,106,4,'#ffffff66')}
      }
    }
    function frame(now:number){
      if(signal.aborted)return
      const dt=previous?Math.min((now-previous)/1000,.05):0
      previous=now;age+=dt
      if(id===15&&phase===1)amount=clamp(amount-dt*.057,0,1)
      if(id===11)drawCourt()
      if(id===12)drawEggs(dt)
      if(id===13)drawPie()
      if(id===14)drawDinner()
      if(id===15)drawSoap()
      if(age<expiry){
        const t=(age-glitterAt)/.6
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4
          star(c,origin[0]+Math.cos(a)*t*60,origin[1]+Math.sin(a)*t*48-23*t,7*(1-t),i%2?light:mint)
        }
      }
      status(c,active(),(tips[id].length>1?(phase+1)+'/'+tips[id].length+'  ·  ':'')+count+'/'+goal())
      if(ended){
        box(c,0,0,640,360,'#20152e88');box(c,62,123,516,112,ink);box(c,65,126,510,106,'#463554')
        star(c,107,178,18,'#ffd879');star(c,534,178,18,'#ffd879');text(c,label.textContent||'Готово!',320,177,26,light)
        return
      }
      if(age>noteUntil&&label.textContent!==active())label.textContent=active()
      raf=requestAnimationFrame(frame)
    }
    eggStart();refresh();label.textContent=active();raf=requestAnimationFrame(frame)
    return ()=>{abort.abort();cancelAnimationFrame(raf);held.clear();holder.remove()}
  }
}
export const games11:ReferenceGame[]=[
  {id:11,name:'Баскетбол',desc:'Три попадания в школьном зале.',how:'Нажми «Бросок» или пробел, когда метка на зелёном участке. Попади трижды.',mount:scene(11)},
  {id:12,name:'Яичница на двоих',desc:'Один подбрасывает, другой ловит.',how:'Передвигай сковороду пальцем, стрелками или A/D. Поймай шесть яиц над светлым пятном.',mount:scene(12)},
  {id:13,name:'Яблочный пирог',desc:'От первого яблока до румяной корочки.',how:'Нарежь яблоко, помешай начинку и вовремя достань пирог. Используй кнопки, касания или пробел.',mount:scene(13)},
  {id:14,name:'Новогодний ужин',desc:'Обжарь стейк и собери праздничную тарелку.',how:'Лови зелёную зону и нарежь стейк. Собери блюдо кнопками 1–3. Наливай масло пробелом, подтверди кнопкой «Готово» или Enter.',mount:scene(14)},
  {id:15,name:'Мыльная мастерская',desc:'Смешай цветные облака и собери три мыла.',how:'Выбери цвета слева по образцу (1–3). Нажимай пробел или води пальцем, чтобы взбить пену. В зелёной зоне нажми «Готово» или Enter. Заполни формочки.',mount:scene(15)}
]

// Bonus games share the kitchen palette but have independent controls and state.
type BonusId = 27|28|29
function bonus(id:BonusId):ReferenceGame['mount'] {
  return (root:HTMLElement,report:GameReport)=>{
    const wrapper=document.createElement('div')
    wrapper.style.cssText='display:grid;gap:12px;text-align:center;width:100%;max-width:900px;margin:auto;padding-bottom:16px'
    const canvas=document.createElement('canvas')
    canvas.width=640;canvas.height=360
    canvas.style.cssText='display:block;width:100%;height:auto;touch-action:manipulation;image-rendering:pixelated'
    const message=document.createElement('div')
    message.style.cssText='font-weight:600;color:#ffe29e;line-height:1.4;min-height:1.4em;padding:0 12px'
    message.setAttribute('aria-live','polite')
    const bar=document.createElement('div')
    bar.style.cssText='display:flex;gap:9px;flex-wrap:wrap;align-items:center;justify-content:center;padding-inline:10px'
    if(id===27){
      wrapper.style.cssText+=';gap:6px;padding-bottom:8px;grid-template-columns:minmax(0,1fr)'
      // Reserve two lines so cup updates never push the controls away from a finger.
      message.style.cssText+=';font-size:16px;line-height:1.25;min-height:2.5em;padding:0 6px;display:grid;align-items:center'
      bar.style.cssText='display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;padding-inline:5px;width:100%;max-width:620px;justify-self:center'
    }
    wrapper.append(canvas,message,bar);root.append(wrapper)
    const c=canvas.getContext('2d')!,abort=new AbortController(),{signal}=abort
    let frame=0,previous=0,age=0,started=false,ended=false,won=false
    const names=['Эспрессо','Молоко','Ягоды','Какао']
    const palette=['#8e5442','#fff3c6','#e96478','#c68655']
    const orders=[[0,1],[1,2],[3,1,2],[0,3,1],[1,2,1,3]]
    let customer=0,recipe:number[]=[],errors=0,combo=0
    const bouquet=['#ed6782','#f2c55d','#b99bed','#fb9562','#8ddfb9','#75b9df','#ffdeae','#e887c4','#baed8a']
    const arrangement=Array.from({length:9},(_,i)=>i),history:number[]=[]
    const rotations=[[0,1,4,3],[1,2,5,4],[3,4,7,6],[4,5,8,7]]
    const solution=[0,3,1,2]
    let moves=0,showHint=false
    function turn(n:number,reverse=false){
      const group=rotations[n],copy=arrangement.slice()
      group.forEach((idx,i)=>arrangement[idx]=copy[group[(i+(reverse?1:3))%4]])
    }
    for(const n of solution.slice().reverse())turn(n,true)
    const stack=[{x:210,w:220}]
    let blockX=20,direction=1,fallen=0,drop=-1,landingY=0,perfect=0
    const stackColors=['#e7ab67','#7dbd72','#f28d71','#ffce6f','#da705e','#7dc88b','#fbe1a5']
    function say(s:string){
      message.textContent=s
      const ticket=id===27&&!ended?'Заказ '+(customer+1)+': '+orders[customer].map(i=>names[i]).join(', ')+'. ':''
      canvas.setAttribute('aria-label',ticket+s)
    }
    function finish(s:string,success=true){
      if(ended)return
      won=success;ended=true
      message.hidden=true;bar.hidden=true;say(s);report(s,success?'win':'loss')
      bar.querySelectorAll('button').forEach(b=>b.disabled=true)
    }
    function control(label:string,n:number,tint=light){
      const b=document.createElement('button');b.type='button';b.textContent=label
      b.style.cssText='min-height:46px;padding:8px 14px;font:600 16px/1.25 "IBM Plex Sans",sans-serif;background:#372743;border:2px solid '+tint+';color:'+tint+';border-radius:6px;box-shadow:inset 0 -4px #1c1732'
      if(id===27){
        b.style.cssText+=';padding:4px 1px 6px;min-height:48px;line-height:1.15;color:#fff7ea'
        if(n===-1||n===5)b.style.cssText+=';background:#a3efd1;color:#172535;box-shadow:inset 0 -4px #63bca2'
        if(n===-1)b.style.gridColumn='2 / span 2'
        else if(n>=4)b.style.gridColumn='span 2'
        else{
          b.style.cssText+=';white-space:pre-line;font-size:clamp(14px,4vw,17px);min-height:52px'
          b.textContent=(n+1)+'\n'+names[n]
        }
      }
      b.addEventListener('click',()=>handle(n),{signal});bar.append(b)
    }
    function refresh(){
      bar.replaceChildren()
      if(!started){control('Начать',-1,mint);return}
      if(id===27){
        names.forEach((s,i)=>control((i+1)+' · '+s,i,i===0?'#f4b991':palette[i]))
        control('Отменить ↶',4);control('Подать ↵',5,mint)
      }else if(id===28){
        for(let i=0;i<4;i++)control((i+1)+' ↻',i)
        control('Отменить ↶',4);control('Подсказка',5,mint)
      }else control('Положить · пробел',0,mint)
    }
    const tips=['Нажми «Начать» или пробел.','Совмести цветы слева с открыткой справа.','Собери шесть слоёв. Каждый следующий ложится на предыдущий.']
    function action(n:number){
      if(ended)return
      if(!started){
        started=true;age=0;refresh()
        say(id===27?'Повтори заказ и нажми «Подать».':id===28?'Поверни блок из четырёх цветов по часовой стрелке.':'Лови момент над нижним слоем!')
        return
      }
      if(id===27){
        const order=orders[customer]
        if(n===4){recipe.pop();say('В чашке: '+(recipe.map(i=>names[i]).join(' · ')||'пусто'));return}
        if(n===5){
          if(recipe.length!==order.length){say('Заказ ещё не собран.');return}
          if(recipe.some((v,i)=>v!==order[i])){
            errors++;combo=0;recipe=[]
            if(errors===3)finish('Смена окончена. Попробуем ещё?',false)
            else say('Не тот напиток! Попробуй снова. Ошибок: '+errors+' / 3.')
            return
          }
          customer++;combo++;recipe=[]
          if(customer===orders.length)finish('Пять заказов поданы!')
          else say('Спасибо! Без ошибок подряд: '+combo+'. Следующий заказ.')
        }else if(n>=0&&n<4){
          if(recipe.length>=order.length){say('Нажми «Подать» или отмени последний шаг.');return}
          recipe.push(n);say('В чашке: '+recipe.map(i=>names[i]).join(' · '))
        }
      }else if(id===28){
        if(n===5){showHint=true;hint();return}
        if(n===4){
          const last=history.pop()
          if(last===undefined){say('Ты в начале. Поверни один из четырёх блоков.');return}
          turn(last,true)
        }else if(n>=0&&n<4){
          turn(n);history.push(n);moves++
        }
        if(arrangement.every((v,i)=>v===i)){finish('Букет собран! Ходов: '+moves+'.');return}
        if(showHint)hint()
        else say('На месте: '+arrangement.filter((v,i)=>v===i).length+' / 9. Ходов: '+moves)
      }else if(drop<0){drop=age;landingY=292-stack.length*33}
    }
    function hint(){
      const follows=history.every((n,i)=>solution[i]===n)
      say(follows?'Следующий поворот: '+(solution[history.length]+1)+' ↻':'Отмени последний поворот кнопкой ↶.')
    }
    function drawCafe(){
      kitchen(c)
      const order=orders[Math.min(customer,orders.length-1)]
      box(c,24,57,297,184,ink);box(c,28,61,289,176,'#fce0b1')
      for(let i=0;i<16;i++)box(c,32+i*18,63,8,6,'#92634a')
      text(c,'ЗАКАЗ № '+Math.min(5,customer+1),172,89,20,ink)
      order.forEach((n,i)=>{
        box(c,50,111+i*29,17,17,'#55364a');box(c,52,113+i*29,13,13,palette[n])
        text(c,(n+1)+' · '+names[n],78,120+i*29,26,ink,'left')
      })
      sprite(c,398,215,'#2a203a',customer%2?'#c15473':'#42908d',customer%2===0,Math.sin(age*4)*6)
      board(c,0,243,640,117)
      oval(c,500,273,85,18,'#613544')
      oval(c,500,268,81,17,'#ecd6af')
      oval(c,562,196,33,34,light);oval(c,562,196,22,22,'#50414b')
      box(c,438,132,124,121,ink);box(c,442,136,116,113,'#fae2b9');box(c,448,141,104,100,'#765d64')
      recipe.forEach((n,i)=>{
        const h=100/order.length
        box(c,448,241-(i+1)*h,104,h+1,palette[n])
      })
      for(let i=0;i<3;i++){
        const y=128-((age*26+i*10)%37)
        line(c,474+25*i,y,480+25*i,y-10,4,'#ffefd58f')
      }
      for(let i=0;i<4;i++){
        const x=25+i*154
        box(c,x,290,139,48,ink);box(c,x+4,294,131,40,palette[i])
        text(c,(i+1)+' '+names[i],x+69,315,17,i===0?light:ink)
      }
      status(c,'Заказы: '+customer+' / 5','Ошибки: '+errors+' / 3')
    }
    function flower(x:number,y:number,n:number,r:number){
      const number=5+n%3
      for(let i=0;i<number;i++){
        const a=2*Math.PI*i/number
        oval(c,x+Math.sin(a)*r*.59,y+Math.cos(a)*r*.59,r*.47,r*.47,bouquet[n])
      }
      oval(c,x,y,r*.51,r*.51,ink);text(c,String(n+1),x,y+1,r*.77,light)
    }
    function drawFlowers(){
      counter(c,false)
      box(c,21,50,307,300,ink);box(c,27,56,295,288,'#34584e')
      box(c,362,74,252,250,'#533441');box(c,368,80,240,238,'#fae0b3')
      text(c,'ОТКРЫТКА',488,104,18,ink)
      for(let j=0;j<9;j++){
        const x=80+(j%3)*96,y=104+Math.floor(j/3)*96
        if(arrangement[j]===j)oval(c,x,y,37,37,'#8fe4be55')
        flower(x,y,arrangement[j],30)
        flower(422+(j%3)*65,150+Math.floor(j/3)*65,j,23)
      }
      for(let j=0;j<4;j++){
        const x=128+(j%2)*96,y=152+Math.floor(j/2)*96
        const focused=showHint&&history.every((n,i)=>solution[i]===n)&&solution[history.length]===j
        box(c,x-23,y-20,46,40,focused?mint:light);box(c,x-20,y-17,40,34,ink)
        text(c,(j+1)+'↻',x,y,19,focused?mint:light)
      }
      status(c,'Цветы на месте: '+arrangement.filter((v,i)=>v===i).length+' / 9','Ходы: '+moves)
    }
    function slice(x:number,y:number,w:number,n:number){
      box(c,x-2,y-2,w+4,34,ink);box(c,x,y,w,30,stackColors[n]);box(c,x,y+2,w,6,'#fff0bc65')
      for(let i=9;i<w-6;i+=21)box(c,x+i,y+12+(i%3)*4,5,4,n%2?'#31564266':'#99554166')
      box(c,x,y+25,w,5,'#70352f55')
    }
    function drawPicnic(dt:number){
      box(c,0,0,640,360,'#86bacd');oval(c,487,102,43,43,'#ffefaf');glow(c,487,102,106,'#ffedac66')
      for(let i=0;i<4;i++){
        const x=(i*190+age*5)%780-80,y=84+i%2*60
        oval(c,x,y,42,11,'#dbe6da');oval(c,x+9,y-9,22,12,'#dbe6da')
      }
      for(let i=0;i<8;i++)oval(c,i*104,261,124,70+i%3*24,i%2?'#679e78':'#81ae68')
      for(let i=0;i<16;i++)for(let j=0;j<3;j++)box(c,i*40,261+j*36,40,36,(i+j)%2?'#ead8b8':'#cf7068')
      sprite(c,87,268,'#362035','#cb597b',true,4);sprite(c,563,268,'#24223b','#4a648f',false,7)
      oval(c,320,324,168,18,'#9e5e5a');oval(c,320,319,164,16,'#f4e5b9')
      stack.forEach((v,i)=>slice(v.x,292-i*33,v.w,i))
      if(!ended){
        const last=stack[stack.length-1],w=last.w
        if(drop<0&&started){
          blockX+=direction*dt*(185+stack.length*17)
          if(blockX<12||blockX+w>628){blockX=clamp(blockX,12,628-w);direction*=-1}
        }
        const falling=drop<0?0:clamp((age-drop)/.37,0,1)
        const y=51+(landingY-51)*falling*falling
        for(let i=0;i<2;i++)for(let a=y+32;a<292-stack.length*33;a+=12)box(c,blockX+i*w,a,2,6,'#22163877')
        slice(blockX,y,w,stack.length)
        if(falling===1){
          const centered=Math.abs(blockX-last.x)<13
          const left=centered?last.x:Math.max(last.x,blockX),overlap=centered?w:Math.min(last.x+w,blockX+w)-left
          if(overlap<Math.max(24,w*.25)){
            fallen++
            if(fallen===3)finish('Башня упала. Ещё один пикник?',false)
            else say('Слой соскользнул! Попробуй ближе к центру.')
          }else{
            if(centered)perfect++
            stack.push({x:left,w:overlap})
            if(stack.length===7)finish('Пикник готов! Точно: '+perfect+' / 6.')
            else say(centered?'Идеально! Ширина сохранена.':'Удержалось! Следующий слой уже.')
          }
          direction*=-1;blockX=direction>0?12:628-stack[stack.length-1].w;drop=-1
        }
      }
      status(c,'Слои: '+(stack.length-1)+' / 6','Промахи: '+fallen+' / 3')
    }
    function draw(time:number){
      if(signal.aborted)return
      const dt=previous?Math.min(.05,(time-previous)/1000):0
      previous=time;if(started)age+=dt
      if(id===27)drawCafe()
      if(id===28)drawFlowers()
      if(id===29)drawPicnic(dt)
      if(ended){
        box(c,0,0,640,360,'#140f28ac');box(c,68,124,504,110,won?mint:rose);box(c,72,128,496,102,ink)
        text(c,won?'ГОТОВО!':'ПОПРОБУЙ ЕЩЁ',320,156,21,won?mint:rose);text(c,message.textContent||'',320,198,23,light)
      }else if(started)frame=requestAnimationFrame(draw)
    }
    function handle(n:number){
      if(ended)return
      const before=started;action(n)
      if(!before&&started)frame=requestAnimationFrame(draw)
    }
    // Buttons, keyboard and the artwork all enter the same state transition.
    canvas.addEventListener('pointerdown',e=>{
      const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*640/r.width,y=(e.clientY-r.top)*360/r.height
      if(!started||id===29){handle(0);return}
      if(id===27&&y>=279)handle(clamp(Math.floor((x-17)/154),0,3))
      if(id===27&&x>421&&y<279)handle(5)
      if(id===28)for(let i=0;i<4;i++)if(Math.hypot(x-(128+i%2*96),y-(152+Math.floor(i/2)*96))<42){handle(i);break}
    },{signal})
    window.addEventListener('keydown',e=>{
      if(ended||e.repeat||e.ctrlKey||e.altKey||e.metaKey||!wrapper.isConnected)return
      if(e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable=true]'))return
      if(e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible')&&['Enter','Space'].includes(e.code))return
      let n=-1
      if(!started){if(e.code==='Enter'||e.code==='Space')n=0}
      else if(id===29){if(e.code==='Enter'||e.code==='Space')n=0}
      else if(/^Digit[1-4]$/.test(e.code))n=Number(e.code.slice(-1))-1
      else if(e.code==='Backspace'||e.code==='KeyZ')n=4
      else if(e.code==='Enter'||e.code==='KeyH')n=5
      if(n>=0){e.preventDefault();handle(n)}
    },{signal})
    refresh();say(tips[id-27]);draw(0)
    return ()=>{abort.abort();cancelAnimationFrame(frame);wrapper.remove()}
  }
}

export const bonus11:ReferenceGame[]=[
  {id:27,name:'Кафе на двоих',desc:'Собирай напитки по заказам гостей.',how:'Собери 5 заказов до третьей ошибки. Выбирай по чеку (1–4). Enter — подать, Backspace — отменить шаг.',mount:bonus(27)},
  {id:28,name:'Цветочная витрина',desc:'Верни девять цветов на свои места.',how:'Нажимай на поворот между цветами или 1–4, чтобы вращать блок по часовой стрелке. Повтори открытку справа. Backspace — отмена, H — подсказка.',mount:bonus(28)},
  {id:29,name:'Башня для пикника',desc:'Сложи шестислойный сэндвич над пледом.',how:'Касание или пробел сбрасывает слой. Совмести хотя бы четверть слоя с предыдущим: края обрезаются, а слишком узкий кусочек падает. Собери шесть слоёв до третьего промаха.',mount:bonus(29)}
]
