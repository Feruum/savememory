import {Score} from './audio'
import {answer, initial, resume, songs, story, type Phase} from './story'
import type {Quay} from './world'

const $=<T extends HTMLElement=HTMLElement>(s:string)=>document.querySelector<T>(s)!
const icon=(id:string)=>`<svg aria-hidden="true"><use href="#${id}"/></svg>`
const btn=(id:string,text:string,primary=false)=>`<button id="${id}" class="pixel${primary?' primary':''}">${text}</button>`
const modal=$<HTMLDialogElement>('#modal')
const start=$<HTMLButtonElement>('#start')
const hud=$('#hud'),foot=$('#foot'),notes=$('#notes')
const audio=new Score()
const key='memory-game.quay.v1'
let state=initial(), hasSave=false,playing=false,loading=false
let world:Quay
let ready:Promise<void>|undefined
let typeTimer=0, typed='', typing=false
let musicTimer=0, pulseTimer=0, cursor=0, listening=false, failures=0
let popup=''
try{
  const raw=localStorage.getItem(key)
  state=resume(raw)
  hasSave=!!raw
  audio.muted=localStorage.getItem('memory-game.muted')==='1'
}catch{}
function save(){
  try{localStorage.setItem(key,JSON.stringify(state));hasSave=true}catch{hasSave=false}
}
function coverLabel(){
  $('#start span').textContent=state.phase==='end'?'Играть снова':hasSave?'Продолжить':'Начать игру'
}
function paintSound(){
  const sound=$('#sound')
  sound.innerHTML=icon(audio.muted?'muted':'speaker')
  sound.setAttribute('aria-label',audio.muted?'Включить звук':'Выключить звук')
}
paintSound()
coverLabel()
$('#sound').onclick=()=>{
  audio.start()
  audio.mute(!audio.muted)
  paintSound()
  try{localStorage.setItem('memory-game.muted',String(Number(audio.muted)))}catch{}
}
const fullscreen=$('#full')
if(!document.fullscreenEnabled)fullscreen.hidden=true
fullscreen.onclick=async()=>{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen()
}
document.addEventListener('fullscreenchange',()=>{
  fullscreen.setAttribute('aria-label',document.fullscreenElement?'Выйти из полноэкранного режима':'На весь экран')
})
for(let i=0;i<60;i++){
  const star=i>17
  const el=document.createElement(star?'b':'i')
  el.style.cssText=`left:${Math.random()*(star?70:110)}%;top:${star?Math.random()*42:0}%;animation-delay:-${Math.random()*17}s;animation-duration:${star?2+Math.random()*5:10+Math.random()*11}s`
  $('#petals').append(el)
}

function clearTimers(){
  clearInterval(typeTimer)
  typing=false
  clearTimeout(musicTimer)
  clearTimeout(pulseTimer)
  notes.querySelectorAll('.lit').forEach(el=>el.classList.remove('lit'))
}
function showModal(kind:string,title:string,html:string){
  popup=kind
  if(playing){
    if(typing)reveal()
    clearTimers()
    world.clearInput()
    world.scene.pause()
    audio.pause(true)
  }
  modal.innerHTML=`<h2 id="modalTitle">${title}</h2>${html}`
  if(!modal.open)modal.showModal()
}
function closeModal(){
  popup=''
  modal.close()
  if(playing){
    world.scene.resume()
    audio.pause(false)
    if(state.phase==='music')demonstrate()
  }
}
modal.oncancel=e=>{e.preventDefault();closeModal()}
$('#help').onclick=()=>{
  showModal('help','Управление',`<dl>
  <dt>Ходьба</dt><dd>Стрелки ← →, A и D или касание дорожки</dd>
  <dt>Смена героя</dt><dd>Клавиша Q или кнопка с именем</dd>
  <dt>Действие</dt><dd>Пробел, E или касание собеседника</dd>
  <dt>Мелодия</dt><dd>Нажимай на огоньки или клавиши 1, 2, 3</dd>
  <dt>Пауза</dt><dd>Esc или кнопка паузы</dd></dl>${btn('back','Понятно',true)}`)
  $('#back').onclick=closeModal
}
function pause(){
  if(!playing||modal.open)return
  showModal('pause','Пауза',`<div class="stack">${btn('resume','Продолжить',true)}${btn('home','В меню')}${btn('restart','Начать заново')}</div>`)
  $('#resume').onclick=closeModal
  $('#home').onclick=home
  $('#restart').onclick=()=>{
    showModal('reset','Начать заново?',`<p>Текущий прогресс главы будет заменён.</p><div class="row">${btn('cancel','Назад')}${btn('yes','Заново',true)}</div>`)
    $('#cancel').onclick=()=>{closeModal();pause()}
    $('#yes').onclick=()=>{state=initial();closeModal();enter('approach',true)}
  }
}
$('#pauseBtn').onclick=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
window.addEventListener('blur',()=>world?.clearInput())

async function setup(){
  const {Quay,mount}=await import('./world')
  return new Promise<void>((resolve,reject)=>{
    world=new Quay()
    world.onMeet=()=>enter('meet')
    world.onPick=pick
    world.onAdvance=advance
    world.onReady=resolve
    world.onFail=()=>reject(new Error('art'))
    mount(world)
  })
}
async function begin(){
  if(loading||playing)return
  loading=true
  audio.start()
  start.disabled=true
  $('#start span').textContent='Загрузка…'
  try{
    await (ready??=setup())
    if(modal.open)closeModal()
    if(state.phase==='end')state=initial()
    playing=true
    $('#chapter').hidden=false
    $('#cover').hidden=true
    $('#pauseBtn').hidden=false
    world.scene.resume()
    audio.pause(false)
    audio.chime()
    enter(state.phase,true)
    if(document.hidden)pause()
  }catch(err){
    console.error(err)
    showModal('error','Не удалось загрузить сцену',btn('reload','Обновить',true))
    $('#reload').onclick=()=>location.reload()
  }finally{loading=false;start.disabled=false;coverLabel()}
}
start.onclick=begin
function home(){
  playing=false
  clearTimers()
  if(modal.open)closeModal()
  audio.melody=false
  audio.pause(true)
  world.scene.pause()
  $('#chapter').hidden=true
  $('#cover').hidden=false
  $('#pauseBtn').hidden=true
  coverLabel()
  start.focus({preventScroll:true})
}
function enter(next:Phase,restore=false){
  clearTimers()
  if(!restore)state.line=0
  state.phase=next
  if(next==='walk'||next==='bus')state.route=next
  save()
  world.enter(next,state.boy,restore)
  hud.innerHTML=foot.innerHTML=''
  notes.hidden=next!=='music'
  audio.melody=!notes.hidden
  if(next==='approach')movement()
  else if(next==='music'){failures=0;demonstrate()}
  else if(next==='choice')choice()
  else if(next==='end')ending()
  else dialogue()
}
function pick(boy:boolean){
  if(state.phase!=='approach')return
  state.boy=boy
  world.enter('approach',boy)
  movement()
  audio.tone(76,.3)
  save()
}
function movement(){
  hud.innerHTML=`<div class="prompt">${state.boy?'Подойди к Анне':'Подойди к Роману'}</div>`
  foot.innerHTML=`<div class="row">
    <button class="pixel move" id="left" aria-label="Идти влево" style="scale:-1 1">${icon('play')}</button>
    ${btn('swap',state.boy?'Играть за Анну':'Играть за Романа')}
    <button class="pixel move" id="right" aria-label="Идти вправо">${icon('play')}</button>
    ${btn('go','Подойти',true)}</div>`
  $('#swap').onclick=()=>pick(!state.boy)
  $('#go').onclick=()=>world.go()
  for(const dir of [-1,1]){
    const el=$(dir<0?'#left':'#right')
    el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);world.target=null;world.direction=dir}
    el.onlostpointercapture=()=>{world.direction=0}
    el.onclick=e=>{if(!e.detail)world.target=(state.boy?world.madi:world.saya).x+dir*100}
  }
}
function reveal(){
  clearInterval(typeTimer)
  typing=false
  $('#spoken').textContent=typed
}
function dialogue(){
  const [name,line]=story[state.phase as keyof typeof story][state.line]
  typed=line
  hud.innerHTML=`<button class="panel bubble" aria-label="${name}. ${line} Далее"><strong class="${name==='Роман'?'blue':''}">${name}</strong><span id="spoken"></span>${icon('play')}</button>`
  $('.bubble').onclick=advance
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){reveal();return}
  typing=true
  let n=0
  typeTimer=window.setInterval(()=>{
    $('#spoken').textContent=line.slice(0,++n)
    if(n>=line.length)reveal()
  },29)
}
function advance(){
  if(modal.open||!playing)return
  const p=state.phase
  if(p==='approach'){world.go();return}
  if(!(p in story))return
  if(typing){reveal();return}
  audio.tone(72,.16,.06)
  if(state.line+1<story[p as keyof typeof story].length){
    state.line++
    save()
    dialogue()
  }else enter(p==='meet'?'music':p==='after'?'choice':'end')
}
function choice(){
  hud.innerHTML='<div class="prompt">Как ответит Анна?</div>'
  foot.innerHTML=`<div class="row">${btn('walk','Давай пешком',true)}${btn('bus','Поедем на автобусе')}</div>`
  $('#walk').onclick=()=>enter('walk')
  $('#bus').onclick=()=>enter('bus')
  $('#walk').focus({preventScroll:true})
}
function ending(){
  audio.chime()
  hud.innerHTML='<div class="prompt"><b>Глава 1 пройдена</b>Ещё пять минут вместе</div>'
  foot.innerHTML=`<div class="row">${btn('letter',icon('heart')+' Открыть записку',true)}${btn('finish','В меню')}</div>`
  $('#finish').onclick=home
  $('#letter').onclick=()=>{
    const memory=state.route==='bus'?'Знаешь, я не спал. Просто хотел проехать с тобой ещё одну остановку.':'Я знал дорогу покороче. Просто хотел ещё немного пройтись с тобой.'
    showModal('letter','Для Анны',`<p>${memory}</p><p>Теперь каждый раз, когда на набережной загораются фонари, я вспоминаю нашу мелодию.</p><p>Твой Роман</p><div class="row">${btn('back','К героям')}${btn('done','В меню',true)}</div>`)
    $('#back').onclick=closeModal
    $('#done').onclick=home
  }
}

const lights=[0,1,2].map(i=>{
  const light=document.createElement('button')
  light.className='note'
  light.innerHTML=icon('star')+(i+1)
  light.setAttribute('aria-label','Огонёк '+(i+1))
  light.onclick=()=>pressNote(i)
  notes.append(light)
  return light
})
function lightUp(i:number){
  clearTimeout(pulseTimer)
  lights.forEach((button,n)=>button.classList.toggle('lit',i===n))
  audio.note(i)
  pulseTimer=window.setTimeout(()=>lights[i].classList.remove('lit'),350)
}
function status(text:string){
  hud.innerHTML=`<div class="prompt"><b>Мелодия города · ${state.round+1}/3</b>${text}</div>`
}
function block(value:boolean){
  listening=value
  lights.forEach(el=>el.disabled=value)
}
function demonstrate(){
  clearTimers()
  block(true)
  cursor=0
  status('Запомни порядок огоньков')
  foot.innerHTML=''
  const pattern=songs[state.round]
  let beat=0
  const play=()=>{
    if(beat===pattern.length){
      block(false)
      progress()
      foot.innerHTML=`<div class="row">${btn('repeat','Показать ещё раз')}${btn('hint','Подсказка')}</div>`
      $('#repeat').onclick=demonstrate
      $('#hint').onclick=()=>{failures=2;progress()}
      return
    }
    lightUp(pattern[beat++])
    musicTimer=window.setTimeout(play,610)
  }
  musicTimer=window.setTimeout(play,850)
}
function progress(){
  const pattern=songs[state.round]
  status(failures>=2?'Нажми на огонёк '+(pattern[cursor]+1)+' · '+(cursor+1)+' из '+pattern.length:
    'Повтори касанием или клавишами 1–3 · '+cursor+' из '+pattern.length)
}
function pressNote(i:number){
  if(state.phase!=='music'||listening||modal.open||!playing)return
  lightUp(i)
  const result=answer(state.round,cursor,i)
  if(result==='next'){cursor++;progress();return}
  block(true)
  foot.innerHTML=''
  if(result==='retry'){
    failures++
    status('Почти! Посмотри ещё раз')
    musicTimer=window.setTimeout(demonstrate,1050)
    return
  }
  failures=0
  status(result==='finish'?'Получилось! Это ваша мелодия.':'Верно! Добавим ещё одну ноту.')
  if(result==='round'){state.round++;save()}
  musicTimer=window.setTimeout(()=>result==='finish'?enter('after'):demonstrate(),1200)
}
const direction=(code:string)=>['ArrowLeft','KeyA'].includes(code)?-1:['ArrowRight','KeyD'].includes(code)?1:0
window.addEventListener('keydown',e=>{
  if(modal.open||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='Escape'){pause();return}
  if(!playing){
    if((e.code==='Enter'||e.code==='Space')&&!(e.target instanceof HTMLButtonElement)&&!e.repeat){e.preventDefault();begin()}
    return
  }
  const dir=direction(e.code)
  if(state.phase==='approach'&&dir){
    e.preventDefault()
    world.target=null;world.direction=dir
    return
  }
  if(e.repeat)return
  if(state.phase==='choice'&&dir){
    $(dir<0?'#walk':'#bus').focus()
    return
  }
  if(e.code==='KeyQ'&&state.phase==='approach')pick(!state.boy)
  if(/^(Digit|Numpad)[123]$/.test(e.code))pressNote(Number(e.code.slice(-1))-1)
  if(['Enter','Space','KeyE'].includes(e.code)){
    if(e.code!=='KeyE'&&e.target instanceof HTMLButtonElement&&e.target.matches(':focus-visible'))return
    e.preventDefault()
    if(state.phase==='end')$('#letter').click()
    else if(state.phase==='choice')($('#foot button:focus')||$('#walk')).click()
    else advance()
  }
})
window.addEventListener('keyup',e=>{
  if(playing&&world.direction===direction(e.code))world.direction=0
})
