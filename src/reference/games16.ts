import type {ReferenceGame} from './types'

type Pen=CanvasRenderingContext2D
type Report=(message:string,outcome?:'win'|'loss')=>void
const ink='#17182e', cream='#fff1ce', coral='#ff8093', mint='#89ebcd', gold='#ffd16f'
function rect(c:Pen,x:number,y:number,w:number,h:number,color:string){
  c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)
}
function label(c:Pen,x:number,y:number,s:string,color=cream,size=13){
  c.fillStyle=color;c.font='bold '+size+'px "IBM Plex Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
}
function bg(c:Pen,a:string,b:string){
  const grad=c.createLinearGradient(0,0,0,270);grad.addColorStop(0,a);grad.addColorStop(1,b)
  c.fillStyle=grad;c.fillRect(0,0,480,270)
}
function line(c:Pen,x:number,y:number,u:number,v:number,color:string,w=3){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function disc(c:Pen,x:number,y:number,r:number,color:string){
  c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
function setup(root:HTMLElement,aria:string){
  const life=new AbortController(), opt={signal:life.signal}
  const wrap=document.createElement('div')
  wrap.style.cssText='width:100%;max-width:840px;min-width:0;margin:auto;padding:8px 5px 12px;display:grid;gap:12px;justify-items:center;align-items:center'
  const view=document.createElement('canvas');view.width=480;view.height=270;view.tabIndex=0
  view.style.cssText='width:100%;max-width:800px;height:auto;aspect-ratio:16/9;display:block;touch-action:none;image-rendering:pixelated;border-radius:6px;cursor:pointer;outline-offset:3px'
  view.setAttribute('aria-label',aria)
  const row=document.createElement('div')
  row.style.cssText='display:flex;justify-content:center;flex-wrap:wrap;gap:8px;max-width:100%'
  wrap.append(view,row);root.append(wrap)
  const c=view.getContext('2d')!;c.imageSmoothingEnabled=false
  const button=(name:string,action:()=>void)=>{
    const b=document.createElement('button');b.type='button';b.textContent=name
    b.style.cssText='font:600 16px/1.2 "IBM Plex Sans",sans-serif;min-height:44px;min-width:44px;padding:8px 13px;cursor:pointer;color:#fff3d9;background:#343157;border:2px solid #eeb5af;border-radius:6px;touch-action:manipulation'
    b.addEventListener('click',action,opt);row.append(b);return b
  }
  const point=(e:PointerEvent)=>{
    const box=view.getBoundingClientRect()
    return [(e.clientX-box.left)*480/box.width,(e.clientY-box.top)*270/box.height]
  }
  function keys(bind:Record<string,()=>void>,repeat=false){
    window.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||!Object.hasOwn(bind,e.code))return
      if((e.code==='Space'||e.code==='Enter')&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return
      e.preventDefault();if(!e.repeat||repeat)bind[e.code]()
    },opt)
  }
  let frame=0
  function loop(draw:(now:number)=>boolean){
    const run=(now:number)=>{if(!life.signal.aborted&&draw(now))frame=requestAnimationFrame(run)}
    run(performance.now())
  }
  return {view,c,row,button,point,keys,opt,loop,dispose:()=>{life.abort();cancelAnimationFrame(frame);wrap.remove()}}
}

// A little sprite portrait, shared by the photo strip, profile cards and shoe rack.
function portrait(c:Pen,x:number,y:number,s:number,id:number,pose=0){
  const hair=['#382843','#49304a','#703d41','#263145','#97522d','#4c2a39'][id%6]
  const skin=['#f4b88d','#ffcb9e','#ba7a5e','#d99669','#f3b581','#ffd6a0'][id%6]
  const fabric=['#9184d0','#f4aeb5','#77bfaf','#77a2ce','#f0b061','#cb7097'][id%6]
  const long=id===1||id===2||id===5
  c.save();c.translate(x,y);c.scale(s,s)
  const b=(a:number,d:number,w:number,h:number,color:string)=>rect(c,a,d,w,h,color)
  if(long){b(-15,-15,30,28,ink);b(-14,-14,28,26,hair)}
  b(-16,10,32,19,ink);b(-18,14,36,15,ink);b(-16,14,32,14,fabric);b(-13,11,26,7,fabric)
  b(-11,21,22,7,'#00000020');b(-5,10,10,4,skin);b(-3,14,6,2,cream)
  b(-12,-18,24,22,ink);b(-10,-21,20,5,ink);b(-10,2,20,5,ink);b(-7,6,14,3,ink)
  b(-13,-7,26,6,skin);b(-10,-13,20,16,skin);b(-8,2,16,4,skin);b(-5,6,10,1,skin)
  b(-12,-16,24,7,hair);b(-9,-20,18,5,hair);b(-6,-21,12,2,hair)
  b(-11,-11,3,5,hair);b(8,-11,3,4,hair);b(-5,-13,4,6,hair);b(2,-11,4,3,hair)
  b(-8,-17,7,2,'#ffffff26');b(-10,-15,3,2,'#ffffff26')
  for(const d of [-1,1]){
    const eye=d*5
    if(pose===1||pose===3||pose===2&&d===1){b(eye-2,-3,4,1,ink);b(eye-1,-4,2,1,ink)}
    else{b(eye-1,-5,3,4,ink);b(eye,-5,1,1,'white')}
    b(eye-2,0,4,2,'#ec826e')
    if(id===3){b(eye-4,-6,8,1,ink);b(eye-4,-1,8,1,ink);b(eye-4,-6,1,5,ink);b(eye+3,-6,1,5,ink)}
    if(pose===2||pose===3){
      const ax=d*16;b(ax-2,5,5,11,skin);b(ax-3,1,7,7,skin);b(ax-3,-4,2,6,skin);b(ax+2,-4,2,6,skin)
    }
  }
  b(-3,2,6,1,'#80374b');if(pose===1||pose===3){b(-2,3,4,2,'#80374b');b(-1,4,2,1,coral)}
  if(id===1||id===5){b(9,-12,5,5,coral);b(10,-11,2,2,cream)}
  c.restore()
}
function photo(root:HTMLElement,report:Report){
  const {view,c,button,keys,opt,loop,dispose}=setup(root,'Фотобудка. Сделай четыре снимка на зелёный сигнал.')
  const snaps:number[]=[];let perfect=0, start=performance.now(),flash=-1e4,finished=false
  const phase=(now:number)=>(now-start)%2450
  const shot=()=>{
    if(finished)return
    const now=performance.now()
    if(phase(now)<1450||phase(now)>2260){report('Пока не зелёный! Дождись трёх огоньков.');return}
    if(Math.abs(phase(now)-1850)<=160)perfect++
    snaps.push((snaps.length+1)%4);flash=now;start=now
    finished=snaps.length===4
    report(finished?'Готово! Все четыре кадра на одной фотополоске. Точных кадров: '+perfect+'/4.':'Кадр '+snaps.length+'/4 пойман. Меняем позу!',finished?'win':undefined)
    if(finished){shutter.disabled=true;shutter.textContent='4 / 4 · Готово';button('Сохранить полоску',()=>keepsake(view,382,14,86,242,'12month-photo-strip'))}
  }
  const shutter=button('Снимок!',shot);keys({Space:shot,Enter:shot});view.addEventListener('pointerdown',shot,opt)
  function couple(x:number,y:number,s:number,p:number){
    const offset=p===1?4:0
    portrait(c,x-(16-offset)*s,y+2*s,s,1,p);portrait(c,x+(16-offset)*s,y-2*s,s,0,p)
  }
  loop(now=>{
    bg(c,'#342543','#915073');rect(c,12,14,359,242,'#e7cdbb');rect(c,17,19,349,232,'#254a50')
    for(let i=0;i<15;i++)rect(c,17+i*23,19,11,232,'#18375150')
    rect(c,17,219,349,32,'#824860')
    const t=phase(now),green=finished||t>=1450&&t<=2260
    const pose=finished?3:green?(snaps.length+1)%4:0
    couple(191,147,3.6,pose)
    rect(c,133,28,116,28,ink)
    for(let i=0;i<3;i++)disc(c,163+i*28,42,8,green?mint:t>i*465?coral:'#54415d')
    rect(c,26,29,86,24,ink);label(c,69,41,'КАДР  '+Math.min(4,snaps.length+1)+'/4',cream,12)
    for(const x of [29,354])for(const y of [65,231]){
      const dx=x===29?1:-1,dy=y===65?1:-1
      line(c,x,y,x+dx*14,y,cream,2);line(c,x,y,x,y+dy*14,cream,2)
    }
    rect(c,382,14,86,242,cream)
    for(let i=0;i<4;i++){
      const y=20+i*55;rect(c,388,y,74,51,i<snaps.length?'#376071':'#4b354b')
      if(i<snaps.length)couple(425,y+22,.88,snaps[i]);else label(c,425,y+25,'0'+(i+1),'#aa8c9c')
    }
    label(c,425,246,'ВМЕСТЕ',ink,11)
    if(green&&!finished){rect(c,131,211,120,25,mint);label(c,191,224,'СНИМАЙ!',ink,15)}
    if(!finished){
      rect(c,94,244,200,5,ink);rect(c,94+200*1450/2450,244,66,5,mint)
      rect(c,94+200*1690/2450,244,26,5,gold);rect(c,94+200*t/2450,240,3,13,cream)
    }
    if(now-flash<180)rect(c,17,19,349,232,'#ffffffa0')
    return !finished||now-flash<200
  })
  return dispose
}

function keepsake(view:HTMLCanvasElement,x:number,y:number,w:number,h:number,name:string){
  const out=document.createElement('canvas');out.width=w*4;out.height=h*4
  const draw=out.getContext('2d')!;draw.imageSmoothingEnabled=false
  draw.drawImage(view,x,y,w,h,0,0,w*4,h*4)
  const a=document.createElement('a');a.download=name+'.png';a.href=out.toDataURL('image/png');a.click()
}

function draw(root:HTMLElement,report:Report){
  const {view,c,row,button,point,keys,opt,dispose}=setup(root,'Холст 48 на 28. Рисуй пальцем, мышкой или стрелками и пробелом.')
  const colors=['#d74755','#f8888e','#ff923d','#f9ca3f','#3b996d','#8bcdd7','#4775c9','#754931','#342538','#9a77d5','#ffffff','#f7e9d4']
  let pixels:Int8Array=new Int8Array(48*28).fill(-1),sel=0,size=1,x=23,y=13,pressed=false,finished=false,keyboard=false
  const undo:Int8Array[]=[],redo:Int8Array[]=[];let mirror=false
  const swatches:HTMLButtonElement[]=[],sizes:HTMLButtonElement[]=[]
  const box=document.createElement('div')
  box.style.cssText='width:100%;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));max-width:370px;gap:5px'
  row.before(box)
  function paint(){
    bg(c,'#292942','#524059')
    for(let i=0;i<6;i++){rect(c,i*86,3,75,205,'#282542');rect(c,i*86+4,8,67,175,'#404969')}
    for(let i=0;i<45;i++){const h=10+(i*29%66);rect(c,i*11,182-h,10,h,'#2a2f51');rect(c,i*11+2,185-h,3,4,gold)}
    rect(c,0,194,480,76,'#775064');rect(c,0,200,480,9,'#96707b')
    rect(c,36,15,408,248,'#191a31');rect(c,40,19,400,240,'#ca9269');rect(c,48,27,384,224,'#f7e9d4')
    pixels.forEach((v,i)=>{if(v>=0)rect(c,48+(i%48)*8,27+Math.floor(i/48)*8,8,8,colors[v])})
    if(mirror&&!finished)label(c,240,12,'ЗЕРКАЛО',cream,11)
    if(keyboard&&!finished){c.strokeStyle=ink;c.lineWidth=1;c.strokeRect(48+x*8+.5,27+y*8+.5,7,7)}
    swatches.forEach((b,i)=>{b.style.borderColor=sel===i?gold:ink;b.style.boxShadow=sel===i?'inset 0 0 0 2px #141328':'none';b.setAttribute('aria-pressed',String(sel===i))})
    sizes.forEach((b,i)=>{b.style.background=size===i+1?'#745473':'#343157';b.setAttribute('aria-pressed',String(size===i+1))})
  }
  function record(){redo.length=0;undo.push(pixels.slice());if(undo.length>50)undo.shift()}
  function dot(px:number,py:number){
    for(let i=0;i<size;i++)for(let j=0;j<size;j++){
      const xx=px+i-Math.floor(size/2),yy=py+j-Math.floor(size/2)
      if(xx>=0&&xx<48&&yy>=0&&yy<28){pixels[xx+48*yy]=sel===11?-1:sel;if(mirror)pixels[47-xx+48*yy]=sel===11?-1:sel}
    }
  }
  function stroke(e:PointerEvent,first=false){
    const [a,b]=point(e),nx=Math.floor((a-48)/8),ny=Math.floor((b-27)/8)
    if(nx<0||nx>=48||ny<0||ny>=28)return
    if(first){record();view.setPointerCapture(e.pointerId);pressed=true;x=nx;y=ny}
    const n=Math.max(Math.abs(nx-x),Math.abs(ny-y),1)
    for(let i=0;i<=n;i++)dot(Math.round(x+(nx-x)*i/n),Math.round(y+(ny-y)*i/n))
    x=nx;y=ny;keyboard=false;paint()
  }
  view.addEventListener('pointerdown',e=>{if(!finished)stroke(e,true)},opt)
  view.addEventListener('pointermove',e=>{if(pressed&&!finished&&view.hasPointerCapture(e.pointerId))stroke(e)},opt)
  view.addEventListener('lostpointercapture',()=>{pressed=false},opt)
  const names=['Красный','Розовый','Оранжевый','Жёлтый','Зелёный','Голубой','Синий','Коричневый','Чёрный','Фиолетовый','Белый','Ластик']
  colors.forEach((color,i)=>{
    const b=button(i===11?'×':'',()=>{sel=i;paint()})
    b.title=names[i];b.setAttribute('aria-label',names[i]);b.style.cssText+=';width:100%;min-width:0;min-height:36px;color:#28233d;border:3px solid;line-height:1;padding:0;background:'+color
    swatches.push(b);box.append(b)
  })
  for(let i=1;i<=3;i++)sizes.push(button('Кисть '+i,()=>{size=i;paint()}))
  const symmetry=button('Зеркало: нет',()=>{mirror=!mirror;symmetry.textContent=mirror?'Зеркало: да':'Зеркало: нет';symmetry.setAttribute('aria-pressed',String(mirror));paint()})
  button('Отменить',()=>{if(!finished&&undo.length){redo.push(pixels.slice());pixels=undo.pop()!;paint()}})
  button('Вернуть',()=>{if(!finished&&redo.length){undo.push(pixels.slice());pixels=redo.pop()!;paint()}})
  button('Очистить',()=>{if(!finished){record();pixels.fill(-1);paint()}})
  button('Готово',()=>{
    if(finished)return
    if(!pixels.some(v=>v!==-1)){report('Добавь хотя бы один штрих!');return}
    finished=true;paint();report('Картина готова! Можно сохранить рисунок на память.','win')
    ;[...row.querySelectorAll('button'),...swatches].forEach(b=>b.disabled=true)
    button('Сохранить рисунок',()=>keepsake(view,48,27,384,224,'12month-picture'))
  })
  function move(dx:number,dy:number){
    if(finished)return
    x=Math.max(0,Math.min(47,x+dx));y=Math.max(0,Math.min(27,y+dy));keyboard=true;paint()
  }
  keys({ArrowLeft:()=>move(-1,0),ArrowRight:()=>move(1,0),ArrowUp:()=>move(0,-1),ArrowDown:()=>move(0,1),
    Space:()=>{if(!finished){record();keyboard=true;dot(x,y);paint()}}},true)
  paint();return dispose
}

function swipe(root:HTMLElement,report:Report){
  const {view,c,button,point,keys,opt,dispose}=setup(root,'Листай анкеты. Найди Саю, любительницу вечерних прогулок.')
  const people=[
    ['Лина, 24','Пешие походы и джаз'],['Тимур, 26','Пишу стихи для кота'],['Мария, 23','Ищу напарника в теннис'],
    ['Никита, 25','На выходных в горы'],['Сая, 22','Ещё пять минут вместе?']
  ]
  const styles=[2,3,5,4,1]
  let idx=0,won=false,startX=0,shift=0,streak=0,inspected=false
  function paint(){
    bg(c,'#251931','#5f4253')
    for(let i=0;i<40;i++)disc(c,(i*137)%480,(i*79)%270,i%5+1,'#ffcf8a22')
    for(const side of [-1,1]){
      c.save();c.translate(240,0);c.scale(side,1)
      rect(c,53,124,57,137,'#7b4046');rect(c,56,127,49,133,'#f0a47b');rect(c,88,102,15,81,'#f0a47b')
      rect(c,91,107,9,16,'#de6584');rect(c,50,232,77,38,'#75678c');rect(c,52,234,75,9,'#a895b1');c.restore()
    }
    rect(c,8,22,133,58,ink);label(c,74,36,'ВСПОМНИ',gold,12)
    label(c,74,53,'Её фраза:',cream,12);label(c,74,68,'«Ещё пять минут»',mint,12)
    rect(c,345,22,124,58,ink);label(c,407,39,'ВЕРНЫЕ СВАЙПЫ',gold,11);label(c,407,60,streak+' / 5',cream,17)
    rect(c,156,4,168,262,'#0b1021');rect(c,161,9,158,251,'#34334c');rect(c,166,22,148,222,cream);rect(c,215,12,50,5,'#0d0c1a');disc(c,240,252,5,ink)
    label(c,240,35,won?'♥  ЭТО ВЗАИМНО  ♥':'ЗНАКОМСТВА   '+(idx+1)+'/5','#a24461',11)
    c.save();c.translate(shift,Math.abs(shift)*.08)
    rect(c,173,47,134,144,ink);rect(c,176,50,128,103,['#8ccabe','#93b6dd','#d597ad','#e9b765','#baa6e8'][idx])
    if(won){portrait(c,214,104,1.36,0,1);portrait(c,263,107,1.36,1,1)}
    else portrait(c,240,93,1.94,styles[idx])
    label(c,240,165,inspected||won?people[idx][0]:'Анкета № '+(idx+1),cream,14);label(c,240,181,people[idx][1],cream,10)
    c.restore()
    if(!won){disc(c,207,216,18,'#846581');disc(c,274,216,18,'#cb4b71');label(c,207,216,'×',cream,22);label(c,274,216,'♥',cream,21)}
    else label(c,240,215,'Мади + Сая','#a24461',16)
  }
  function decide(like:boolean){
    if(won)return
    shift=0;inspected=false;streak=like===(idx===4)?Math.min(5,streak+1):0
    if(like&&idx===4){won=true;no.disabled=yes.disabled=inspect.disabled=true;report('Взаимная симпатия! Ваша история начинается здесь. Серия: '+streak+'/5.','win')}
    else {report(like?'Мило, но это не Сая. Листай дальше.':idx===4?'Пропустил Саю! Дадим ещё один шанс.':'Следующая анкета.');idx=(idx+1)%people.length}
    paint()
  }
  const no=button('← Пропустить',()=>decide(false)),yes=button('Нравится →',()=>decide(true))
  const inspect=button('Открыть имя',()=>{if(!won){inspected=true;paint()}})
  keys({ArrowLeft:()=>decide(false),ArrowRight:()=>decide(true),KeyI:()=>inspect.click()})
  view.addEventListener('pointerdown',e=>{if(!won){startX=point(e)[0];view.setPointerCapture(e.pointerId)}},opt)
  view.addEventListener('pointermove',e=>{if(view.hasPointerCapture(e.pointerId)){shift=Math.max(-90,Math.min(90,point(e)[0]-startX));paint()}},opt)
  view.addEventListener('pointerup',e=>{
    if(won||!view.hasPointerCapture(e.pointerId))return
    const [x,y]=point(e);if(Math.abs(x-startX)>28)decide(x>startX)
    else if(y>190&&y<244&&x>=175&&x<=305)decide(x>=240)
    else {shift=0;paint()}
  },opt)
  view.addEventListener('pointercancel',()=>{shift=0;paint()},opt)
  paint();return dispose
}

function lace(root:HTMLElement,report:Report){
  const {view,c,button,point,keys,opt,dispose}=setup(root,'Шнуровка. Соедини подсвеченные пары, начиная сверху.')
  const holes=Array.from({length:12},(_,i)=>[i%2?337:273,70+Math.floor(i/2)*23])
  const path=[0,1,3,2,4,5,7,6,8,9,11,10]
  let step=0,selected=0,hover:number[]|null=null,errors=0
  const finished=()=>step===path.length
  function paint(){
    bg(c,'#15162e','#39314a')
    for(let i=0;i<18;i++){rect(c,i*27,0,1,270,'#ffffff09');rect(c,0,i*17,480,1,'#ffffff09')}
    for(const [base,left] of [[175,true],[305,false]] as const){
      const sole=left?'#bcc6d2':'#deb99b',body=left?'#f6e9e4':'#f5d7ae'
      rect(c,base-40,13,80,236,ink);rect(c,base-52,32,104,204,ink);rect(c,base-49,31,98,199,sole)
      rect(c,base-35,17,70,228,sole);rect(c,base-43,28,86,191,body);rect(c,base-31,21,62,210,body)
      rect(c,base-23,59,46,155,left?'#d8d4d0':'#d7ab88')
      rect(c,base-33,214,66,16,ink);rect(c,base-24,212,48,6,sole)
      for(let i=0;i<6;i++){
        const y=70+i*23
        disc(c,base-32,y,6,ink);disc(c,base+32,y,6,ink)
        if(left){line(c,base-32,y,base+32,y,'#5d5a68',7);line(c,base-32,y-1,base+32,y-1,'#a09ba5',3)}
      }
    }
    portrait(c,65,116,1.68,0,finished()?1:0);portrait(c,414,116,1.68,1,finished()?1:0)
    label(c,65,181,'ОБРАЗЕЦ',cream,12);label(c,414,181,step+' / 12',gold,15)
    label(c,240,259,'Пары: '+Math.floor(step/2)+'/6     Промахи: '+errors,cream,12)
    if(!finished()){
      const [u,v]=holes[path[step]]
      disc(c,u-130,v,7,mint);disc(c,u-130,v,3,ink)
    }
    for(let i=1;i<step;i++){
      const [x,y]=holes[path[i-1]],[u,v]=holes[path[i]]
      line(c,x,y,u,v,'#70472f',8);line(c,x,y,u,v,gold,5)
    }
    if(!finished()){
      const [x,y]=holes[path[step]]
      disc(c,x,y,10,'#9b4354');disc(c,x,y,7,mint);disc(c,x,y,3,ink)
      if(step&&hover){const [a,b]=holes[path[step-1]];line(c,a,b,hover[0],hover[1],gold,4)}
      const [a,b]=holes[selected];c.strokeStyle='#e96877';c.lineWidth=2;c.strokeRect(a-11,b-11,22,22)
    }else{
      for(const d of [-1,1]){c.beginPath();c.ellipse(305+d*13,217,16,8,d*.3,0,2*Math.PI);c.strokeStyle=gold;c.lineWidth=5;c.stroke()}
    }
  }
  function add(i:number){
    if(finished())return
    if(i!==path[step]){errors++;report('Не тот люверс. Веди шнурок к мятной точке.');paint();return}
    step++;selected=path[step]??0
    report(finished()?'Готово! Шесть ровных рядов и бантик. Промахи: '+errors+'.':'Продолжай: '+step+' из 12 отверстий.',finished()?'win':undefined)
    if(finished())next.disabled=true
    paint()
  }
  function hit(e:PointerEvent,moving=false){
    const [x,y]=point(e);hover=[x,y]
    const i=holes.findIndex(([u,v])=>Math.abs(u-x)<19&&Math.abs(v-y)<11.5)
    if(i>=0&&(!moving||i===path[step]))add(i)
    paint()
  }
  const next=button('Продеть шнурок',()=>add(selected))
  const undoRow=button('Распустить ряд',()=>{
    if(finished()||step===0)return
    step=2*Math.floor((step-1)/2);selected=path[step];hover=null
    paint();report('Ряд распущен. Начни с подсвеченной точки.')
  })
  // Pointer users continue on the shoe; Tab + Space still activates the focused button.
  undoRow.addEventListener('click',e=>{if(e.detail>0&&!finished())view.focus({preventScroll:true})},opt)
  view.addEventListener('focus',()=>{view.style.outline='2px solid '+mint},opt)
  view.addEventListener('blur',()=>{view.style.outline=''},opt)
  view.addEventListener('pointerdown',e=>{if(!finished()){view.setPointerCapture(e.pointerId);hit(e)}},opt)
  view.addEventListener('pointermove',e=>{if(!finished()&&view.hasPointerCapture(e.pointerId))hit(e,true)},opt)
  view.addEventListener('lostpointercapture',()=>{hover=null;paint()},opt)
  const move=(d:number)=>{selected=(selected+d+12)%12;paint()}
  keys({ArrowLeft:()=>move(-1),ArrowRight:()=>move(1),ArrowUp:()=>move(-2),ArrowDown:()=>move(2),Space:()=>add(selected),Enter:()=>add(selected)})
  paint();return dispose
}

function pack(root:HTMLElement,report:Report){
  const {view,c,row,button,point,keys,opt,dispose}=setup(root,'Собери шесть предметов в косметичку. Можно перетащить или нажать на каждый.')
  const items=[
    ['Пудра','На случай, если нос будет блестеть на фото.'],['Духи','Тот самый знакомый аромат.'],
    ['Кисть','Без неё никуда!'],['Лак','Цвет спелой вишни.'],['Крем','Для долгих прогулок.'],['Заколка','Чтобы ветер не растрепал волосы.']
  ]
  const positions=[[76,61],[191,56],[282,91],[65,165],[161,157],[266,179]]
  const order=[5,2,4,0,3,1];let matched=0
  const saved=new Set<number>();let selected=0,drag:number[]|null=null,dragId=-1
  function item(i:number,x:number,y:number,s=1){
    c.save();c.translate(x,y);c.scale(s,s);c.rotate([-.3,.2,.3,-.2,.1,-.7][i])
    const b=(x:number,y:number,w:number,h:number,a:string)=>rect(c,x,y,w,h,a)
    if(i===0){disc(c,0,-11,16,ink);disc(c,0,-11,13,'#98bfda');line(c,-8,-6,5,-18,cream,3);disc(c,0,13,17,ink);disc(c,0,13,14,gold);disc(c,0,13,11,'#dc967a')}
    if(i===1){b(-15,-13,30,36,ink);b(-12,-10,24,30,'#fdba61');b(-9,-7,18,16,cream);b(-6,-24,12,13,'#b99675');b(-10,-26,20,7,gold);b(-4,-4,8,9,coral)}
    if(i===2){b(-4,-4,8,33,ink);b(-2,-2,4,30,'#aa7a5b');b(-6,-8,12,10,gold);disc(c,0,-16,12,'#52364a');disc(c,0,-19,10,'#c7957b');b(-7,-24,3,12,'#e5b084')}
    if(i===3){b(-12,-6,24,29,ink);b(-9,-4,18,24,'#af2747');b(-6,-23,12,19,'#514568');b(-4,-22,3,16,cream);b(-7,0,4,13,'#ff7a86')}
    if(i===4){b(-11,-24,22,37,'#fde4c7');b(-14,-25,28,5,cream);b(-8,13,16,10,'#ba4b64');disc(c,0,-4,7,'#efa457');b(-8,-18,16,4,cream)}
    if(i===5){b(-25,-7,49,15,'#873854');b(-22,-4,43,9,coral);b(-15,-1,28,3,ink);disc(c,18,0,6,gold)}
    c.restore()
  }
  function paint(){
    bg(c,'#473348','#1d1c35')
    for(let i=0;i<35;i++)disc(c,12+i*73%430,18+i*97%226,1,'#d099753f')
    rect(c,333,12,134,246,'#21182c');rect(c,336,15,128,240,'#413045')
    label(c,400,37,'КОСМЕТИЧКА',cream,13);label(c,400,59,saved.size+' / 6',gold,17)
    rect(c,347,126,106,80,'#20192e');rect(c,350,122,100,77,'#cc7180');rect(c,356,117,88,22,'#542f4c')
    ;[...saved].forEach((n,i)=>item(n,370+(i%3)*30,100+Math.floor(i/3)*25,.65))
    rect(c,350,137,100,63,'#dc8291');rect(c,350,138,100,5,gold);rect(c,361,143,7,10,cream)
    label(c,400,168,'♥',cream,22);label(c,400,230,saved.size===6?'СОБРАНО!':'СЮДА ↓',mint,12)
    positions.forEach(([x,y],i)=>{
      if(saved.has(i)||dragId===i)return
      if(selected===i){c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(x-34,y-35,68,70)}
      item(i,x,y);label(c,x,y+45,items[i][0],selected===i?gold:cream,12)
    })
    if(saved.size<6){
      rect(c,10,230,313,29,ink)
      label(c,166,245,'Бонус: '+items[order.find(i=>!saved.has(i))!][0]+'   •   '+matched+' / 6',cream,14)
    }
    if(drag&&dragId>=0)item(dragId,drag[0],drag[1],1.14)
    if(saved.size===6){label(c,165,122,'Можно выходить!',cream,22);label(c,165,153,'Ничего не забыли.',mint,16)}
  }
  function shift(n:number){
    if(saved.size===6)return
    do{selected=(selected+n+6)%6}while(saved.has(selected));paint()
  }
  function collect(i:number){
    if(saved.has(i)||i<0)return
    if(order.find(n=>!saved.has(n))===i)matched++
    saved.add(i);report(items[i][0]+'. '+items[i][1]+(saved.size===6?' Всё собрано! По списку: '+matched+'/6.':''),saved.size===6?'win':undefined)
    if(saved.size===6){row.querySelectorAll('button').forEach(b=>b.disabled=true);paint()}else shift(1)
  }
  button('←',()=>shift(-1));button('Положить',()=>collect(selected));button('→',()=>shift(1))
  keys({ArrowLeft:()=>shift(-1),ArrowRight:()=>shift(1),Space:()=>collect(selected),Enter:()=>collect(selected)})
  view.addEventListener('pointerdown',e=>{
    const [x,y]=point(e),i=positions.findIndex(([a,b],n)=>!saved.has(n)&&Math.abs(a-x)<36&&Math.abs(b-y)<38)
    if(i===-1)return
    dragId=selected=i;drag=[x,y];view.setPointerCapture(e.pointerId);paint()
  },opt)
  view.addEventListener('pointermove',e=>{if(view.hasPointerCapture(e.pointerId)){drag=point(e);paint()}},opt)
  view.addEventListener('pointerup',e=>{
    if(dragId<0||!view.hasPointerCapture(e.pointerId))return
    const [x,y]=point(e),i=dragId,[a,b]=positions[i];drag=null;dragId=-1
    if(x>=333&&x<=467&&y>=12&&y<=258||Math.abs(x-a)<36&&Math.abs(y-b)<38)collect(i)
    else {report('Перетащи предмет в косметичку справа.');paint()}
  },opt)
  view.addEventListener('lostpointercapture',()=>{drag=null;dragId=-1;paint()},opt)
  paint();return dispose
}

export const games16:ReferenceGame[]=[
  {id:16,name:'Фотобудка',desc:'Четыре кадра на память о вашей прогулке.',how:'Нажимай «Снимок!» или пробел, когда горят три зелёных огонька. Поймай четыре позы. Золотая метка даёт точный кадр.',mount:photo},
  {id:17,name:'Нарисуй картину',desc:'Пиксельный холст, палитра и три кисти.',how:'Выбери цвет и рисуй по холсту пальцем или мышью. Стрелки двигают курсор, пробел рисует. В конце нажми «Готово».',mount:draw},
  {id:18,name:'Листай анкеты',desc:'Узнай Саю по любимой фразе и собери серию верных свайпов.',how:'Свайп влево пропускает анкету, вправо ставит сердечко. Можно использовать стрелки или кнопки.',mount:swipe},
  {id:19,name:'Зашнуруй кеды',desc:'Повтори шнуровку на втором кеде.',how:'Веди шнурок по мятным точкам или нажимай на отверстия. Клавиатура: стрелки и пробел.',mount:lace},
  {id:20,name:'Собери косметичку',desc:'Собери вещи перед выходом. Бонус за порядок по списку.',how:'Перетащи вещи в сумочку или собирай их касанием. Клавиатура: стрелки для выбора, пробел, чтобы положить.',mount:pack}
]

// The photograph is drawn once: sliding it never samples the user's camera or gallery.
function photoPuzzle(root:HTMLElement,report:Report){
  const {view,c,row,button,point,keys,opt,dispose}=setup(root,'Фотопазл. Сдвигай соседние карточки в свободную клетку.')
  const art=document.createElement('canvas');art.width=art.height=234
  const p=art.getContext('2d')!
  bg(p,'#313460','#ca7c87')
  disc(p,183,42,25,'#ffe5a4');disc(p,175,37,23,'#5b426e')
  for(let i=0;i<54;i++)rect(p,(i*73)%234,(i*31)%112,i%3===0?2:1,2,'#fff4d2')
  for(let i=0;i<14;i++){
    const h=18+((i*27)%49),x=i*18
    rect(p,x,146-h,17,h,i%2?'#4b405c':'#3e395b')
    for(let j=0;j<h-7;j+=9)for(let k=0;k<2;k++)if((j+i+k)%3)rect(p,x+3+k*7,150-h+j,3,4,'#eeb27d')
  }
  rect(p,0,146,234,88,'#55426c')
  for(let i=0;i<28;i++)rect(p,(i*97)%234,147+(i*47)%65,18,2,i%2?'#98739a':'#bd8297')
  rect(p,0,203,234,31,'#332d4a');rect(p,0,199,234,4,'#d28b75')
  for(let i=0;i<8;i++)rect(p,10+i*31,181,4,27,ink)
  rect(p,0,180,234,5,ink);rect(p,0,179,234,2,gold)
  portrait(p,76,155,2.2,1,1);portrait(p,150,148,2.35,0,3)
  label(p,114,73,'♥',coral,35)
  const tile=[0,1,2,3,4,5,6,7,8],route:number[]=[]
  let blank=8,moves=0,won=false,hint=-1
  const neighbor=(n:number)=>Number.isInteger(n)&&n>=0&&n<9&&Math.abs(n%3-blank%3)+Math.abs(Math.floor(n/3)-Math.floor(blank/3))===1
  function swap(n:number){
    if(!neighbor(n))return
    if(route.at(-1)===n)route.pop();else route.push(blank)
    tile[blank]=tile[n];tile[n]=8;blank=n
  }
  for(const n of [7,4,3,0,1,4,5,8,7,6,3,4])swap(n)
  function paint(){
    bg(c,'#292646','#543657')
    for(let i=0;i<18;i++)rect(c,0,i*17,480,2,'#ffffff05')
    rect(c,9,9,252,252,ink);rect(c,13,13,244,244,'#d6ac8b')
    for(let i=0;i<9;i++){
      const x=18+i%3*78,y=18+Math.floor(i/3)*78,n=tile[i]
      if(n===8&&!won){
        rect(c,x,y,78,78,'#272039');label(c,x+39,y+40,'✦','#9f7597',24);continue
      }
      p.imageSmoothingEnabled=false
      c.drawImage(art,n%3*78,Math.floor(n/3)*78,78,78,x,y,78,78)
      if(!won){
        c.lineWidth=2;c.strokeStyle=i===hint?mint:ink;c.strokeRect(x+1,y+1,76,76)
        rect(c,x+4,y+4,17,17,i===hint?mint:n===i?'#245c57':ink)
        label(c,x+12,y+13,String(n+1),i===hint?ink:cream,11)
      }
    }
    rect(c,292,18,151,171,'#f1d8bd');c.drawImage(art,298,24,139,139)
    label(c,367,176,'НАША НАБЕРЕЖНАЯ',ink,11)
    label(c,368,211,'Ходов: '+moves,cream,17)
    label(c,368,237,won?'Готово!':'На месте: '+tile.slice(0,8).filter((v,i)=>v===i).length+'/8',mint,14)
  }
  function slide(n:number){
    if(won||!neighbor(n))return
    swap(n);moves++;hint=-1;won=tile.every((v,i)=>v===i);paint()
    if(won){row.querySelectorAll('button').forEach(b=>b.disabled=true);report('Фото восстановлено за '+moves+' ходов. Улыбки снова вместе!','win')}
    else report('Ходов: '+moves+'. Передвигай квадрат рядом с пустым местом.')
  }
  const direction=(n:number)=>()=>slide(blank+n)
  ;[-1,-3,3,1].forEach((d,i)=>button(['←','↑','↓','→'][i],direction(d)))
  button('Подсказка',()=>{hint=route.at(-1)??-1;paint();if(hint!==-1)report('Передвинь карточку № '+(tile[hint]+1)+' в пустое место.')})
  keys({ArrowLeft:direction(-1),ArrowRight:direction(1),ArrowUp:direction(-3),ArrowDown:direction(3)})
  view.addEventListener('pointerdown',e=>{
    const [x,y]=point(e)
    if(x>=18&&x<252&&y>=18&&y<252)slide(Math.floor((x-18)/78)+3*Math.floor((y-18)/78))
  },opt)
  paint();return dispose
}

function bouquet(root:HTMLElement,report:Report){
  const {view,c,row,button,point,keys,opt,dispose}=setup(root,'Собери букет по трём подсказкам. Клавиши с 1 по 4 выбирают цветы.')
  const note=document.createElement('aside')
  note.style.cssText='width:100%;max-width:800px;box-sizing:border-box;padding:10px 14px;background:#fff0cb;color:#261b35;border-radius:5px;font:500 16px/1.4 "IBM Plex Sans",sans-serif;text-align:left'
  note.innerHTML='<strong style="color:#824059">Записка для Мади</strong><ol style="margin:4px 0 0;padding-left:1.4em"><li>Без тюльпана.</li><li>Ирис сразу после розы.</li><li>Ромашка левее розы.</li></ol>'
  view.before(note)
  row.style.cssText='display:grid;width:100%;max-width:480px;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px'
  const petals=['#e3667c','#ffd063','#f4e5dc','#ab99ea']
  const names=['Роза','Тюльпан','Ромашка','Ирис']
  const picks:number[]=[],recipe=[2,0,3];let won=false,attempts=0
  function bloom(x:number,y:number,i:number,r:number){
    line(c,x,y,x,y+36,'#234543',5);line(c,x,y,x,y+36,'#7aac7b',2)
    line(c,x,y+25,x-12,y+16,'#79b893',5);line(c,x,y+31,x+12,y+22,'#639775',6)
    const color=petals[i]
    if(i===1){
      rect(c,x-r,y-r,r*2,r+6,color);rect(c,x-r+4,y+5,r*2-8,6,color)
      for(let j=-1;j<=1;j++)rect(c,x+j*(r-4)-3,y-r-6,6,11,color)
      rect(c,x-4,y-r,7,r+6,'#f3a353')
    }else{
      const count=[8,0,10,5][i]
      for(let j=0;j<count;j++){
        const a=j*Math.PI*2/count
        disc(c,x+Math.cos(a)*r*.72,y+Math.sin(a)*r*.72,r*(i===2?.31:.52),color)
      }
      disc(c,x,y,i===2?r*.52:r*.65,i===0?'#a8365e':i===3?'#704999':'#efac43')
      disc(c,x+1,y-1,r*.26,i===0?'#fb9e99':cream)
    }
  }
  function paint(){
    bg(c,'#563857','#8d555f')
    rect(c,0,163,480,107,'#684353')
    for(let i=0;i<6;i++)rect(c,0,164+i*22,480,2,'#593848')
    rect(c,36,10,408,137,ink);rect(c,40,14,400,129,'#4d3652')
    for(let j=0;j<3;j++){
      const x=120+j*120;disc(c,x,58,35,'#674760')
      if(picks[j]===undefined)label(c,x,58,String(j+1),cream,22)
      else bloom(x,58,picks[j],23)
      line(c,x,94,240,123,'#b7926d',3)
    }
    rect(c,224,117,32,8,coral);disc(c,240,121,6,gold)
    names.forEach((name,i)=>{
      const x=62+i*118
      rect(c,x-50,174,100,84,picks.includes(i)?'#38283c':'#332a47')
      if(!picks.includes(i))bloom(x,198,i,14);else label(c,x,204,'✓',mint,24)
      label(c,x,245,(i+1)+' · '+name,cream,16)
    })
  }
  const choices=names.map((name,i)=>button((i+1)+' · '+name,()=>choose(i)))
  const undo=button('Убрать последний',()=>{if(!won){picks.pop();paint();sync()}})
  undo.style.gridColumn='1 / -1'
  function sync(){
    choices.forEach((b,i)=>b.disabled=won||picks.includes(i))
    undo.disabled=won||!picks.length
  }
  function choose(i:number){
    if(won||picks.includes(i))return
    picks.push(i)
    if(picks.length===3){
      attempts++
      if(picks.every((n,k)=>recipe[k]===n)){
        won=true;report('Букет для Саи собран! Попыток: '+attempts+'.','win')
      }else{
        const why=picks.includes(1)?'В записке просили без тюльпана.':picks.indexOf(3)!==picks.indexOf(0)+1?'Ирис должен идти сразу после розы.':'Ромашка должна быть левее розы.'
        picks.length=0;report(why+' Попробуй ещё раз.')
      }
    }else report('В букете: '+picks.map(n=>names[n]).join(' · ')+'.')
    paint();sync()
  }
  view.addEventListener('pointerdown',e=>{const [x,y]=point(e);if(y>=169&&x>=3&&x<475)choose(Math.floor((x-3)/118))},opt)
  keys({Digit1:()=>choose(0),Digit2:()=>choose(1),Digit3:()=>choose(2),Digit4:()=>choose(3),Backspace:()=>undo.click()})
  paint();sync();return dispose
}

function windows(root:HTMLElement,report:Report){
  const {c,view,button,keys,point,opt,dispose}=setup(root,'Окна напротив. Запомни свет, а затем включи те же окна на фасаде.')
  let level=0,selected=0,mistakes=0,showing=true,won=false,timer=0
  const lit=new Set<number>(),picked=new Set<number>()
  const counts=[3,4,6]
  function paint(){
    bg(c,'#191833','#654669')
    for(let i=0;i<55;i++)rect(c,i*157%480,(i*37)%131,i%2+1,2,'#ebd9ce80')
    disc(c,412,45,24,cream);disc(c,402,38,22,'#352b4a')
    for(let i=0;i<14;i++){
      const h=38+i*43%90
      rect(c,36*i,245-h,34,h,'#27233e')
      for(let j=0;j<h-10;j+=14)if((i+j)%3)rect(c,36*i+9,251-h+j,7,6,'#d4976d')
    }
    rect(c,18,20,287,236,ink);rect(c,24,26,275,228,'#55445c')
    for(let r=0;r<17;r++)rect(c,24,28+r*13,275,2,'#45394e')
    rect(c,12,12,299,14,'#7e5c6c');rect(c,12,19,299,7,'#352e4e')
    for(let i=0;i<12;i++){
      const x=36+i%4*65,y=41+Math.floor(i/4)*70
      const on=showing?lit.has(i):picked.has(i)
      rect(c,x-4,y-4,62,60,!showing&&!won&&i===selected?mint:ink)
      rect(c,x,y,54,52,on?'#ffc676':'#282946');rect(c,x+3,y+2,48,20,on?'#ffe294':'#404061')
      rect(c,x+25,y,4,52,'#68516a');rect(c,x,y+22,54,4,'#68516a');rect(c,x-6,y+51,66,5,'#98707d')
      if(on){rect(c,x+8,y+40,10,11,'#9a5d63');rect(c,x+11,y+33,4,8,'#628161');rect(c,x+14,y+35,6,4,'#628161')}
    }
    rect(c,318,81,154,111,'#1a1934ed')
    label(c,395,100,'ВЕЧЕР '+(level+1)+' / 3',coral,15)
    label(c,395,128,won?'Все окна горят!':showing?'ЗАПОМИНАЙ':'ПОВТОРИ',cream,15)
    label(c,395,151,(showing?lit.size:picked.size)+' из '+counts[level]+' окон',mint,14)
    label(c,395,174,'Промахи: '+mistakes,gold,12)
    portrait(c,364,231,1.3,0,won?1:0);portrait(c,418,235,1.2,1,won?1:0)
  }
  function reveal(){
    if(won)return
    clearTimeout(timer);showing=true;picked.clear();paint();report('Запомни расположение огней.');again.disabled=true
    timer=window.setTimeout(()=>{showing=false;again.disabled=false;report('Включи те же окна в любом порядке.');paint()},2400+level*350)
  }
  function prepare(){
    lit.clear();selected=0
    const shuffled=Array.from({length:12},(_,i)=>i)
    for(let i=0;i<counts[level];i++)lit.add(shuffled.splice(Math.floor(Math.random()*shuffled.length),1)[0])
    reveal()
  }
  function select(i:number){
    if(showing||won||picked.has(i)||i<0||i>=12)return
    selected=i
    if(!lit.has(i)){mistakes++;reveal();report('В этом окне было темно. Посмотри ещё раз.');return}
    picked.add(i)
    if(picked.size===counts[level]){
      if(level===2){
        won=true;again.disabled=true;confirm.disabled=true;report('Все три узора восстановлены! Промахи: '+mistakes+'.','win')
      }else{level++;prepare();return}
    }else report('Верно! Осталось окон: '+(lit.size-picked.size)+'.')
    paint()
  }
  const again=button('Показать ещё раз',reveal),confirm=button('Зажечь окно',()=>select(selected))
  function move(d:number){if(!showing&&!won){selected=(selected+12+d)%12;paint()}}
  keys({ArrowLeft:()=>move(-1),ArrowRight:()=>move(1),ArrowDown:()=>move(4),ArrowUp:()=>move(-4),Space:()=>select(selected),Enter:()=>select(selected)})
  view.addEventListener('pointerdown',e=>{
    const [x,y]=point(e)
    if(x<31||x>=291||y<34||y>=244)return
    select(Math.floor((x-31)/65)+4*Math.floor((y-34)/70))
  },opt)
  prepare();return ()=>{clearTimeout(timer);dispose()}
}

export const bonus16:ReferenceGame[]=[
  {id:30,name:'Снимок по кусочкам',desc:'Восстанови фотографию на набережной из восьми фрагментов.',how:'Касайся плитки рядом с пустым местом. Стрелки двигают пустую клетку. Собери номера от 1 до 8 по рядам, оставив нижний правый угол пустым.',mount:photoPuzzle},
  {id:31,name:'Букет по записке',desc:'Разгадай три подсказки и собери букет слева направо.',how:'Нажимай цветы по очереди или используй клавиши 1–4. Последний цветок можно убрать. Проверь, все ли условия выполнены.',mount:bouquet},
  {id:32,name:'Окна напротив',desc:'Вспомни, в каких окнах горел свет в три разных вечера.',how:'Когда огни погаснут, зажги их касанием в любом порядке. Стрелки перемещают рамку, пробел включает свет. Подсказка повторит узор.',mount:windows}
]
