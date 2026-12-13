type Game={name:string,desc:string,how:string,run:()=>void}
const $=<T extends HTMLElement>(s:string)=>document.querySelector<T>(s)!
const games=$<HTMLElement>('#games'),play=$<HTMLElement>('#play'),board=$<HTMLElement>('#board'),result=$<HTMLElement>('#result')
let timer=0
function button(label:string,fn:()=>void){const b=document.createElement('button');b.className='pixel';b.textContent=label;b.onclick=fn;board.append(b);return b}
function done(text:string){result.textContent=text}
let frame=0,keys=new Set<string>(),extraCleanup=()=>{}
const pending = new Set<number>()
function later(fn: () => void, ms: number) {
 const id = window.setTimeout(() => { pending.delete(id); fn() }, ms)
 pending.add(id)
 return id
}
function stopScene(){
 cancelAnimationFrame(frame)
 for(const id of pending) window.clearTimeout(id)
 pending.clear()
 extraCleanup();extraCleanup=()=>{};keys.clear()
}
function start(title:string,instructions:string,fn:()=>void){clearInterval(timer);stopScene();games.hidden=true;play.hidden=false;$('#gameTitle').textContent=title;$('#instructions').textContent=instructions;board.replaceChildren();result.textContent='';fn()}
$('#back').onclick=()=>{clearInterval(timer);stopScene();play.hidden=true;games.hidden=false}
function driveScene(kind:'car'|'boat'|'sled'|'bike'|'space'){
 const canvas=document.createElement('canvas');canvas.width=760;canvas.height=420;canvas.className='scene-canvas';board.append(canvas)
 const c=canvas.getContext('2d')!;let x=380,score=0,speed=4,items:{x:number,y:number,good:boolean}[]=[],tick=0,ended=false,last=performance.now()
 const colors={car:['#27364c','#414052','#ffcc72','#ed697e'],boat:['#b6e5eb','#347c94','#ffde9b','#ed697e'],sled:['#d4f3ff','#93d4ef','#ffcc72','#ff698b'],bike:['#4e7c52','#87a85f','#ffdf82','#f26983'],space:['#15142f','#34204e','#ffe27a','#f4759b']}[kind]
 const down=new Set<string>();const keyDown=(e:KeyboardEvent)=>{if(['ArrowLeft','ArrowRight','a','d'].includes(e.key)){e.preventDefault();down.add(e.key)}};const keyUp=(e:KeyboardEvent)=>down.delete(e.key)
 window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);extraCleanup=()=>{window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp)}
 const controls=document.createElement('div');controls.className='scene-controls';['←','→'].forEach((label,i)=>{const b=document.createElement('button');b.className='pixel';b.textContent=label;b.onpointerdown=()=>down.add(i?'ArrowRight':'ArrowLeft');b.onpointerup=b.onpointerleave=()=>down.delete(i?'ArrowRight':'ArrowLeft');controls.append(b)});board.append(controls)
 function drawCar(px:number,py:number,color:string){c.fillStyle='#17172b';c.fillRect(px-23,py+14,8,18);c.fillRect(px+15,py+14,8,18);c.fillStyle=color;c.fillRect(px-25,py-12,50,34);c.fillStyle='#b9e2ef';c.fillRect(px-14,py-8,28,12);c.fillStyle='#fff1c3';c.fillRect(px-21,py+14,8,4);c.fillRect(px+13,py+14,8,4)}
 function draw(){if(ended)return;const now=performance.now(),dt=Math.min(32,now-last);last=now;tick+=dt*speed*.035
  const left=down.has('ArrowLeft')||down.has('a'),right=down.has('ArrowRight')||down.has('d');x=Math.max(75,Math.min(685,x+(right?5:0)-(left?5:0)))
  c.fillStyle=colors[0];c.fillRect(0,0,760,420)
  if(kind==='car'||kind==='bike'){c.fillStyle='#59606b';c.beginPath();c.moveTo(190,0);c.lineTo(570,0);c.lineTo(710,420);c.lineTo(50,420);c.fill();c.fillStyle='#f7e1a3';for(let y=-40;y<450;y+=95)c.fillRect(375,y+(tick%95),8,48);c.fillStyle='#91a07e';c.fillRect(0,0,175,420);c.fillRect(585,0,175,420);for(let i=0;i<8;i++){let y=(i*73+tick*1.3)%450;c.fillStyle='#234536';c.fillRect(45+(i%2)*55,y,12,30);c.fillRect(625+(i%2)*65,y,12,30)}}
  else if(kind==='boat'){c.fillStyle='#4493a9';c.fillRect(0,0,760,420);for(let y=-20;y<440;y+=48){c.fillStyle='#82c3c9';c.fillRect(0,(y+tick*1.5)%460,760,3)}c.fillStyle='#c4a66b';c.fillRect(0,0,52,420);c.fillRect(708,0,52,420)}
  else if(kind==='sled'){c.fillStyle='#ddf4ff';c.fillRect(0,0,760,420);for(let i=0;i<22;i++){let y=(i*37+tick*1.7)%440;c.fillStyle='#a2d6eb';c.fillRect((i*91)%760,y,5,5)}c.fillStyle='#97c1d5';c.beginPath();c.moveTo(0,0);c.lineTo(240,0);c.lineTo(110,420);c.lineTo(0,420);c.fill();c.beginPath();c.moveTo(760,0);c.lineTo(520,0);c.lineTo(650,420);c.lineTo(760,420);c.fill()}
  else {c.fillStyle='#20183e';c.fillRect(0,0,760,420);for(let i=0;i<45;i++){c.fillStyle='#fff2bb';c.fillRect((i*137)%760,(i*53+tick*2)%420,2,2)}}
  if(tick%42<1.2){const good=Math.random()<.58;items.push({x:100+Math.random()*560,y:-30,good})}
  for(const o of items){o.y+=speed*dt*.045;c.font='30px sans-serif';c.fillText(o.good?(kind==='space'?'⭐':'💛'):(kind==='space'?'☄️':'🪨'),o.x,o.y);if(o.y>330&&o.y<395&&Math.abs(o.x-x)<35){if(o.good)score++;else {ended=true;done(`Столкновение! Собрано: ${score}. Нажми «Все игры» и попробуй снова.`)}}}
  items=items.filter(o=>o.y<450)
  if(kind==='bike'){c.strokeStyle='#fff4dc';c.lineWidth=5;c.beginPath();c.arc(x,340,19,0,7);c.arc(x,375,19,0,7);c.stroke();c.beginPath();c.moveTo(x,340);c.lineTo(x-16,360);c.lineTo(x+16,360);c.lineTo(x,340);c.moveTo(x-16,360);c.lineTo(x-22,375);c.moveTo(x+16,360);c.lineTo(x+19,375);c.stroke();c.fillStyle='#f4b79a';c.beginPath();c.arc(x,315,9,0,7);c.fill();c.strokeStyle='#2a1b34';c.lineWidth=7;c.beginPath();c.moveTo(x,325);c.lineTo(x,350);c.lineTo(x+15,360);c.stroke()}
  else if(kind==='sled'){c.fillStyle='#995d55';c.fillRect(x-24,350,48,12);c.fillStyle='#f2b49e';c.beginPath();c.arc(x,334,10,0,7);c.fill();c.fillStyle='#cf7085';c.fillRect(x-17,343,34,24)}
  else if(kind==='boat'){c.fillStyle='#ffdc9a';c.beginPath();c.moveTo(x-34,350);c.lineTo(x+34,350);c.lineTo(x+22,375);c.lineTo(x-20,375);c.fill();c.fillStyle='#f0a2a5';c.fillRect(x-10,327,20,24)}
  else drawCar(x,350,kind==='space'?'#b59bff':'#f0808e')
  c.fillStyle='#10122cdd';c.fillRect(12,12,195,40);c.fillStyle='#fff2cf';c.font='bold 20px sans-serif';c.fillText(`★ ${score}   ← →`,24,39)
  if(!ended&&score>=10){ended=true;done('Отлично! Собрано 10 звёзд.')}else frame=requestAnimationFrame(draw)
 }
 frame=requestAnimationFrame(draw)
}
function nightTraffic(){
 const canvas=document.createElement('canvas');canvas.width=960;canvas.height=540;canvas.className='scene-canvas';canvas.setAttribute('aria-label','Ночная поездка на мотоцикле');board.append(canvas)
 const c=canvas.getContext('2d')!,background=new Image();background.src='./art/night-traffic.png'
 let lane=1,dist=0,passed=0,health=3,ended=false,last=0,spawn=0, invincible=0
 const cars:{lane:number,z:number,color:string}[]=[];const colors=['#e5a74b','#758aa2','#b95c5e','#577e83']
 const move=(n:number)=>{lane=Math.max(0,Math.min(2,lane+n))}
 const onKey=(e:KeyboardEvent)=>{if(e.repeat)return;if(e.key==='ArrowLeft'||e.key==='a'){e.preventDefault();move(-1)}if(e.key==='ArrowRight'||e.key==='d'){e.preventDefault();move(1)}};window.addEventListener('keydown',onKey);extraCleanup=()=>window.removeEventListener('keydown',onKey)
 const controls=document.createElement('div');controls.className='scene-controls';['←','→'].forEach((v,i)=>{const b=document.createElement('button');b.className='pixel';b.textContent=v;b.setAttribute('aria-label',i?'Вправо':'Влево');b.onclick=()=>move(i?1:-1);controls.append(b)});board.append(controls)
 const draw=(now:number)=>{if(ended)return;const dt=Math.min((now-(last||now))/1000,.05);last=now;dist+=dt;invincible=Math.max(0,invincible-dt);spawn+=dt
 c.fillStyle='#17162e';c.fillRect(0,0,960,540);if(background.complete&&background.naturalWidth)c.drawImage(background,0,0,960,540)
 if(spawn>1.05){spawn=0;cars.push({lane:Math.floor(Math.random()*3),z:0,color:colors[Math.floor(Math.random()*colors.length)]})}
 for(const car of cars){car.z+=dt*.30;const scale=.18+car.z*.95,x=480+(car.lane-1)*(35+car.z*240)-(lane-1)*car.z*240,y=255+car.z*245,w=100*scale,h=58*scale;c.fillStyle='#171420';c.fillRect(x-w/2-4,y-3,w+8,h+8);c.fillStyle=car.color;c.fillRect(x-w/2,y,w,h);c.fillStyle='#35475c';c.fillRect(x-w*.35,y+h*.12,w*.7,h*.38);c.fillStyle='#ff695c';c.fillRect(x-w*.43,y+h*.72,w*.15,h*.14);c.fillRect(x+w*.28,y+h*.72,w*.15,h*.14);if(car.z>1.05&&!invincible&&car.lane===lane){health--;invincible=1.2;car.z=2;if(health===0){ended=true;done(`Поездка окончена. Обогнали машин: ${passed}. Чтобы попробовать снова, вернись к списку игр.`)}}}
 for(let i=cars.length-1;i>=0;i--)if(cars[i].z>1.2){if(cars[i].z<1.9)passed++;cars.splice(i,1)}
 c.fillStyle='#161429db';c.fillRect(16,16,260,64);c.fillStyle='#fff0c8';c.font='bold 21px sans-serif';c.fillText(`♥ ${health}     ОБОГНАЛИ: ${passed}`,30,43);c.fillStyle='#f5b980';c.fillText(`ПОЕЗДКА  ${Math.min(100,Math.floor(dist/30*100))}%`,30,69)
 if(dist>=30&&!ended){ended=true;done(`Доехали вместе! Обогнали машин: ${passed}.`)}
 if(!ended)frame=requestAnimationFrame(draw)
 };frame=requestAnimationFrame(draw)
}
const list:Game[]=[
 {name:'Мотоцикл · ночной город',desc:'Обгоняй машины в ночном потоке и доберись до конца дороги.',how:'Стрелки ← → или кнопки: меняй полосу. Избегай машин и продержись 30 секунд.',run:nightTraffic},
 {name:'Поймай светлячков',desc:'Лови огоньки, пока они не погасли.',how:'Нажми на 10 появляющихся светлячков.',run:()=>{let n=0;const spawn=()=>{board.querySelector('.moving')?.remove();const x=document.createElement('button');x.className='moving';x.textContent='✦';x.style.left=Math.random()*85+'%';x.style.top=Math.random()*70+'%';x.onclick=()=>{n++;x.remove();if(n>=10){clearInterval(timer);done('Поймал все 10!')}else spawn()};board.append(x)};spawn();timer=window.setInterval(spawn,950)}},
 {name:'Ритм фонарей',desc:'Поймай момент, когда бегунок в зелёной зоне.',how:'Нажми «Лови!» в зелёной зоне три раза.',run:()=>{const lane=document.createElement('div');lane.className='lane';const needle=document.createElement('i');needle.className='needle';lane.append(needle);board.append(lane);let x=0,dir=1,hits=0;timer=window.setInterval(()=>{x+=dir*2.4;if(x>98||x<0)dir*=-1;needle.style.left=x+'%'},16);button('Лови!',()=>{if(x>44&&x<58){hits++;done('Попадание '+hits+'/3');if(hits===3){clearInterval(timer);done('Идеальный ритм!')}}else done('Мимо! Попробуй ещё')})}},
 {name:'Найди пары',desc:'Открой одинаковые звёзды.',how:'Найди все три пары. Карточки закрываются после ошибки.',run:()=>{const vals=['🌙','🌸','⭐','🌙','🌸','⭐'].sort(()=>Math.random()-.5);let open:number[]=[];let lock=false;let matched=0;vals.forEach((v,i)=>{const b=document.createElement('button');b.className='tile';b.textContent='?';b.onclick=()=>{if(lock||b.classList.contains('open'))return;b.textContent=v;b.classList.add('open');open.push(i);if(open.length===2){lock=true;if(vals[open[0]]===vals[open[1]]){matched+=2;open=[];lock=false;if(matched===6)done('Все пары найдены!')}else later(()=>{open.forEach(k=>{const t=board.children[k] as HTMLElement;t.textContent='?';t.classList.remove('open')});open=[];lock=false},650)}};board.append(b)})}},
 {name:'Собери мелодию',desc:'Повтори последовательность нот.',how:'Запомни пять огоньков. После показа повтори порядок.',run:()=>{
  const pattern = Array.from({length:5},()=>Math.floor(Math.random()*4))
  let cursor=0, ready=false, finished=false
  const notes=['🟣','🔵','🟢','🟡'].map((color,n)=>button(color,()=>{
   if(!ready||finished) return
   if(n!==pattern[cursor]){show('Не совпало. Смотри ещё раз.');return}
   cursor++
   if(cursor===pattern.length){finished=true;notes.forEach(b=>b.disabled=true);retry.disabled=true;done('Мелодия собрана!')}
   else done('Ноты: '+cursor+'/'+pattern.length)
  }))
  const retry=button('Показать ещё раз',()=>show('Запомни порядок'))
  function show(message:string){
   cursor=0;ready=false;retry.disabled=true;notes.forEach(b=>b.disabled=true);done(message)
   pattern.forEach((n,i)=>later(()=>{
    notes[n].classList.add('open')
    later(()=>notes[n].classList.remove('open'),250)
   },400+i*490))
   later(()=>{ready=true;retry.disabled=false;notes.forEach(b=>b.disabled=false);done('Твой ход · 0/'+pattern.length)},400+pattern.length*490)
  }
  show('Запомни порядок')
 }},
 {name:'Лабиринт набережной',desc:'Доведи героя до остановки.',how:'Клавиши со стрелками или кнопки. Найди выход.',run:()=>{const map=['#######','#..#..#','#..#..#','#.....#','###.#.#','#.....#','#######'];let p=8;const grid=document.createElement('div');grid.className='maze';function draw(){grid.replaceChildren();map.join('').split('').forEach((c,i)=>{const el=document.createElement('i');el.className='cell'+(c==='#'?' wall':'')+(i===p?' player':'')+(i===40?' goal':'');grid.append(el)})};function move(d:number){const q=p+d;if(map.join('')[q]!=='#'){p=q;draw();if(p===40)done('Ты нашёл остановку!')}};const onKey=(e:KeyboardEvent)=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1);if(e.key==='ArrowUp')move(-7);if(e.key==='ArrowDown')move(7)};window.addEventListener('keydown',onKey);extraCleanup=()=>window.removeEventListener('keydown',onKey);board.append(grid);['←','↑','↓','→'].forEach((v,i)=>button(v,()=>move([-1,-7,7,1][i])));draw()}},
 {name:'Слова из воспоминаний',desc:'Расставь буквы в правильном порядке.',how:'Собери слово «ВМЕСТЕ».',run:()=>{const letters='СВМТЕЕ'.split('').sort(()=>Math.random()-.5);const input=document.createElement('input');input.placeholder='Введи слово';input.maxLength=6;board.append(document.createTextNode(letters.join('  ')),input);button('Проверить',()=>done(input.value.toUpperCase()==='ВМЕСТЕ'?'Точно! Вы вместе.':'Пока не получилось, попробуй ещё.'))}},
 {name:'Быстрая реакция',desc:'Жди сигнала и нажми как можно быстрее.',how:'Нажми кнопку только после того, как она станет зелёной.',run:()=>{const b=button('Жди…',()=>{});b.disabled=true;const delay=1200+Math.random()*2800;timer=window.setTimeout(()=>{const then=performance.now();b.textContent='ЖМИ!';b.style.background='#67d9a7';b.disabled=false;b.onclick=()=>{done('Время реакции: '+Math.round(performance.now()-then)+' мс');b.disabled=true}},delay)}},
 {name:'Поймай автобус',desc:'Угадай, в какую сторону поедет автобус.',how:'Выбери направление три раза подряд.',run:()=>{let n=0;const ask=()=>{board.querySelectorAll('button').forEach(b=>b.remove());const dir=Math.random()<.5?'←':'→';const t=document.createElement('div');t.className='target';t.textContent='Автобус скоро…';board.append(t);later(()=>t.textContent='Автобус едет '+dir,700);['←','→'].forEach(v=>button(v,()=>{if(v===dir){n++;done('Угадал '+n+'/3');if(n>=3){done('Успел на автобус!');return}ask()}else{n=0;done('Не туда! Счёт сброшен.');ask()}}))};ask()}} ,
 {name:'Ночная поездка',desc:'Веди машину по шоссе, объезжай камни и собирай огоньки.',how:'Управление ← → или кнопками. Собери 10 огоньков и избегай камней.',run:()=>driveScene('car')},
 {name:'Лодка по реке',desc:'Плыви по вечерней реке между скалами и лови сердечки.',how:'Управляй лодкой влево и вправо. Собери 10 сердец.',run:()=>driveScene('boat')},
 {name:'Санки с горки',desc:'Мчись по снежному склону, лавируй между камнями.',how:'Поворачивай в стороны, собирай звёзды и не врежься.',run:()=>driveScene('sled')},
 {name:'Велопрогулка',desc:'Катайся по парковой дорожке и объезжай валуны.',how:'Управляй велосипедом клавишами или экранными кнопками.',run:()=>driveScene('bike')},
 {name:'Космическое свидание',desc:'Лети сквозь звёздное небо, уклоняйся от астероидов.',how:'Пилотируй корабль и собирай звёзды.',run:()=>driveScene('space')},
 {name:'Побег по двору',desc:'Перепрыгивай лужи, пока сзади приближается автобус.',how:'Нажимай «Прыжок», чтобы перепрыгивать препятствия.',run:()=>{let jump=false,score=0,obstacle=680;const scene=document.createElement('div');scene.className='runner-scene';scene.innerHTML='<div class="runner-sky">🌙　🏢　🏢</div><div class="runner-track"></div><div class="runner-person">🏃</div><div class="runner-obstacle">🪨</div>';board.append(scene);const person=scene.querySelector<HTMLElement>('.runner-person')!,rock=scene.querySelector<HTMLElement>('.runner-obstacle')!;const b=button('Прыжок',()=>{if(!jump){jump=true;person.style.transform='translateY(-90px)';later(()=>{jump=false;person.style.transform=''},480)}});timer=window.setInterval(()=>{obstacle-=12;if(obstacle<50){if(!jump){clearInterval(timer);done(`Споткнулся! Пройдено ${score} метров. Нажми «Все игры», чтобы начать снова.`)}else{score+=10;done(`Бежишь! ${score} м`)}obstacle=680}rock.style.left=obstacle+'px'},45)}},
 {name:'Яблочный пирог',desc:'Нарежь яблоки и собери пирог по шагам.',how:'Нарежь, замеси, поставь в печь.',run:()=>{
  let step=0
  const scene=document.createElement('div');scene.className='kitchen-scene'
  scene.innerHTML='<div class="kitchen-counter">🍎　🔪　🥣　🔥</div><div class="kitchen-cook">👩‍🍳</div>'
  const label=document.createElement('p');label.className='target';board.append(scene,label)
  const steps=['🔪 Нарезать яблоки','🥣 Замесить тесто','🔥 Поставить в печь']
  const actions=steps.map((name,i)=>button(name,()=>{
   if(i!==step)return
   actions[i].disabled=true
   if(++step===steps.length){label.textContent='';done('Пирог готов! 🍰')}
   else{label.textContent='Шаг '+(step+1)+' из '+steps.length;actions[step].disabled=false;actions[step].focus()}
  }))
  actions.forEach((b,i)=>b.disabled=i!==0);label.textContent='Шаг 1 из '+steps.length
 }},
 {name:'Фотобудка',desc:'Поймай три удачных кадра, пока таймер отсчитывает секунды.',how:'Жми «Снимок!» в момент, когда рамка станет зелёной.',run:()=>{let shots=0;const scene=document.createElement('div');scene.className='photo-scene';scene.innerHTML='<div class="photo-couple">🧑‍🤝‍🧑</div><div class="photo-flash"></div>';board.append(scene);const flash=scene.querySelector<HTMLElement>('.photo-flash')!;button('Снимок!',()=>{if(Math.random()>.45){shots++;flash.classList.add('flash');later(()=>flash.classList.remove('flash'),200);done(`Кадр ${shots}/3 получился!`);if(shots===3)done('Полоска фотографий готова! 📸')}else done('Моргнули! Попробуй поймать момент ещё раз.')})}},
 {name:'Тир на ярмарке',desc:'Попади стрелой в движущуюся мишень.',how:'Нажми «Выстрел», когда мишень пройдёт через центр.',run:()=>{let hits=0,x=0,d=1;const scene=document.createElement('div');scene.className='archery-scene';scene.innerHTML='<div class="archery-target">🎯</div><div class="archery-bow">🏹</div>';board.append(scene);const target=scene.querySelector<HTMLElement>('.archery-target')!;timer=window.setInterval(()=>{x+=d*5;if(x>320||x<0)d*=-1;target.style.left=x+'px'},30);button('Выстрел!',()=>{if(x>130&&x<205){hits++;done(`Попадание ${hits}/5`);if(hits===5){clearInterval(timer);done('Центр мишени! 🎯')}}else done('Мимо! Веди прицел за мишенью.')})}},
 {name:'Баскетбольный бросок',desc:'Подбери силу броска и отправь мяч в кольцо.',how:'Нажимай «Бросок» при движущемся мяче рядом с кольцом.',run:()=>{let score=0,x=0,d=1;const scene=document.createElement('div');scene.className='court-scene';scene.innerHTML='<div class="court-hoop">🏀</div><div class="court-basket">🏀</div>';board.append(scene);const ball=scene.querySelector<HTMLElement>('.court-basket')!;timer=window.setInterval(()=>{x+=d*4;if(x>330||x<0)d*=-1;ball.style.left=x+'px'},30);button('Бросок!',()=>{if(x>240&&x<310){score++;done(`Попал! ${score}/3`);if(score===3){clearInterval(timer);done('Три очка! 🏆')}}else done('Мимо кольца! Попробуй ещё.')})}},
 {name:'Лови яйца',desc:'Передвигай сковороду и лови падающие яйца.',how:'Двигай сковороду ← →. Поймай пять яиц.',run:()=>{let pan=50,caught=0,egg=0;const scene=document.createElement('div');scene.className='egg-scene';scene.innerHTML='<div class="egg">🥚</div><div class="pan">🍳</div>';board.append(scene);const e=scene.querySelector<HTMLElement>('.egg')!,p=scene.querySelector<HTMLElement>('.pan')!;const move=(dir:number)=>{pan=Math.max(0,Math.min(90,pan+dir*8));p.style.left=pan+'%'};const kd=(ev:KeyboardEvent)=>move(ev.key==='ArrowLeft'?-1:ev.key==='ArrowRight'?1:0);window.addEventListener('keydown',kd);extraCleanup=()=>window.removeEventListener('keydown',kd);['←','→'].forEach((v,i)=>button(v,()=>move(i?1:-1)));timer=window.setInterval(()=>{egg+=8;e.style.top=egg+'px';e.style.left=(15+Math.random()*65)+'%';if(egg>150){if(Math.abs(parseFloat(e.style.left)-pan)<20){caught++;done(`Поймал ${caught}/5 яиц!`)}else done('Яйцо разбилось! Лови следующее.');egg=0;if(caught>=5){clearInterval(timer);done('Завтрак готов! 🍳')}}},160)}},
 {name:'Свидание вслепую',desc:'Листай анкеты, пока не найдёшь Саю.',how:'Свайпай влево или вправо. Найди знакомое лицо.',run:()=>{const people=['🧑🏻‍🎤','🧑🏽‍🚀','👩🏻‍🎨','👩🏻'];let i=0;const card=document.createElement('div');card.className='dating-card';board.append(card);const draw=()=>{card.textContent=people[i]+'\nАнкета '+(i+1);card.style.transform='';card.style.background='#29234d'};draw();['← Пропустить','Нравится →'].forEach((v,n)=>button(v,()=>{card.style.transform=`translateX(${n?220:-220}px) rotate(${n?15:-15}deg)`;i++;if(i===people.length-1){later(()=>{card.textContent='Сая 💖';card.style.transform='';done('Нашёл её! Начинается ваша история.')},180)}else later(draw,180)}))}},
 {name:'Мыльная лаборатория',desc:'Смешай ингредиенты и спаси мыло от переливающейся пены.',how:'Нажимай ингредиенты в нужном порядке: масло, щёлочь, аромат.',run:()=>{let i=0,foam=0;const order=['🫗 Масло','🧪 Щёлочь','🌸 Аромат'];const scene=document.createElement('div');scene.className='soap-scene';scene.innerHTML='<div class="soap-pot">🫧</div><div class="soap-bars">🧼　🧼　🧼</div>';board.append(scene);const bubble=scene.querySelector<HTMLElement>('.soap-pot')!;const prompt=document.createElement('p');prompt.className='target';board.append(prompt);const add=()=>{prompt.textContent='Добавь: '+order[i];button(order[i],()=>{foam++;bubble.style.transform=`scale(${1+foam*.18})`;if(foam>=5&&i<2){done('Пена! Сбавь огонь и попробуй сначала.');foam=0;bubble.style.transform='';return}i++;if(i===3){done('Мыло готово! 🧼');prompt.textContent='';return}add()})};add()}}
]
for(const g of list){const b=document.createElement('button');b.className='pixel game-card';const title=document.createElement('strong');title.textContent=g.name;const desc=document.createElement('span');desc.textContent=g.desc;b.append(title,desc);b.onclick=()=>start(g.name,g.how,g.run);games.append(b)}
