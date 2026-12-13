import Phaser from 'phaser'
import type {Phase} from './story'

const floor=620
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches
type Person=Phaser.GameObjects.Sprite

export class Quay extends Phaser.Scene {
  saya!:Person
  madi!:Person
  shadow!:Phaser.GameObjects.Ellipse[]
  marker!:Phaser.GameObjects.Graphics
  together!:Person
  bus!:Phaser.GameObjects.Container
  ready=false
  phase:Phase='approach'
  boy=false
  direction=0
  target:number|null=null
  elapsed=0
  onMeet=()=>{}
  onReady=()=>{}
  onFail=()=>{}
  onPick=(_boy:boolean)=>{}
  onAdvance=()=>{}
  preload(){
    this.load.on('loaderror',()=>this.onFail())
    this.load.image('stop','./art/stop.png')
    this.load.spritesheet('pair','./art/pair.png',{frameWidth:443,frameHeight:443})
    this.load.image('hug','./art/hug.png')
  }
  create(){
    this.add.image(0,0,'stop').setOrigin(0).setDisplaySize(1280,720)
    if(!reduceMotion){
      for(let i=0;i<40;i++){
        const blink=this.add.rectangle(Phaser.Math.Between(280,1230),Phaser.Math.Between(10,135),3,3,0xfff8c8,.1)
        this.tweens.add({targets:blink,alpha:.93,yoyo:true,repeat:-1,duration:Phaser.Math.Between(650,2450)})
      }
      for(let i=0;i<26;i++){
        const petal=this.add.rectangle(Phaser.Math.Between(0,1150),-12,Phaser.Math.Between(4,9),4,0xffabd0,.86)
        const tween=this.tweens.add({targets:petal,y:590,x:'+=225',angle:360,duration:Phaser.Math.Between(7000,16000),repeat:-1})
        tween.seek(Math.random())
      }
    }
    this.shadow=[0,1].map(()=>this.add.ellipse(0,floor-3,95,16,0x130c29,.52))
    this.madi=this.add.sprite(957,floor,'pair',0).setOrigin(.5,.98).setDisplaySize(218,218)
    this.saya=this.add.sprite(254,floor,'pair',4).setOrigin(.5,.98).setDisplaySize(187,187)
    this.together=this.add.sprite(0,floor,'hug').setOrigin(.48,.94).setDisplaySize(221,249).setVisible(false)
    this.marker=this.add.graphics()
    this.marker.fillStyle(0x231936).fillTriangle(-18,0,18,0,0,18)
    this.marker.fillStyle(0xffe09b).fillTriangle(-11,3,11,3,0,13)
    this.bus=this.drawBus()
    this.input.on('pointerdown',(p:Phaser.Input.Pointer)=>{
      if(this.phase!=='approach'){this.onAdvance();return}
      const active=this.boy?this.madi:this.saya
      const other=this.boy?this.saya:this.madi
      if(Math.abs(active.x-p.x)<52&&p.y>floor-225&&p.y<floor){
        this.onPick(!this.boy)
      } else if(Math.abs(other.x-p.x)<62) this.go()
      else this.target=Phaser.Math.Clamp(p.x,175,1105)
    })
    this.ready=true
    this.onReady()
  }
  // A passing foreground bus fills the screen during the cut to the keepsake.
  private drawBus(){
    const g=this.add.graphics()
    const rect=(color:number,x:number,y:number,w:number,h:number)=>g.fillStyle(color).fillRect(x,y,w,h)
    rect(0x120e2a,5,8,1420,360)
    rect(0x415180,10,15,1400,330)
    rect(0x97aece,14,14,1392,9)
    rect(0x1e2044,10,43,1406,190)
    for(let i=0;i<9;i++){
      const x=20+i*155
      rect(0xc4896c,x,53,143,166)
      rect(0xffd390,x,53,143,9)
      rect(0x644866,x,147,143,72)
      rect(0x403453,x+70,53,6,166)
      rect(0x393150,x+4,175,48,44)
      rect(0x393150,x+90,175,48,44)
    }
    rect(0xffb683,10,252,1400,11)
    rect(0x202440,10,307,1400,42)
    rect(0xffe1a1,1365,283,49,23)
    rect(0xf37a78,8,273,19,23)
    for(const x of [207,1170]){
      g.fillStyle(0x15142b).fillCircle(x,358,68)
      g.fillStyle(0x605e79).fillCircle(x,358,38)
      g.fillStyle(0x28263d).fillCircle(x,358,20)
    }
    return this.add.container(-1500,300,[g]).setVisible(false)
  }
  enter(phase:Phase,boy:boolean,reset=false){
    this.phase=phase; this.boy=boy
    this.clearInput()
    this.elapsed=0
    if(reset){
      this.saya.x=phase==='approach'?254:804
      this.madi.x=957
    }
    const center=(this.saya.x+this.madi.x)/2
    this.together.setVisible(phase==='end').setX(center)
    this.marker.setVisible(phase==='approach')
    this.bus.setVisible(false)
    for(const actor of [this.saya,this.madi])actor.setVisible(phase!=='end')
    this.shadow.forEach(shadow=>shadow.setVisible(phase!=='end'))
    this.pose(this.saya,false,1)
    this.pose(this.madi,false,phase==='approach'&&!boy?1:-1)
  }
  clearInput(){this.direction=0;this.target=null}
  go(){this.target=this.boy?this.saya.x:this.madi.x}
  private pose(actor:Person,moving:boolean,facing:number){
    const frame=moving?[1,2,3,2][Math.floor(this.elapsed/116)%4]:0
    actor.setFrame((actor===this.saya?4:0)+frame)
    actor.flipX=facing<0
    actor.y=floor-(moving&&frame===2?3:0)
  }
  update(_time:number,delta:number){
    const dt=Math.min(50,delta)
    this.elapsed+=dt
    const active=this.boy?this.madi:this.saya
    const other=this.boy?this.saya:this.madi
    if(this.phase==='approach'){
      const diff=this.target===null?0:this.target-active.x
      const direction=this.direction||Math.sign(diff)
      const step=this.direction?dt*.27:Math.min(dt*.27,Math.abs(diff))
      const prev=active.x
      active.x=Phaser.Math.Clamp(prev+direction*step,175,1105)
      if(this.target!==null&&Math.abs(active.x-this.target)<1)this.target=null
      this.pose(active,prev!==active.x,direction||(this.boy?-1:1))
      if(Math.abs(active.x-other.x)<310)this.pose(other,false,this.boy?1:-1)
      this.marker.setPosition(active.x,active.y-active.displayHeight-36+(reduceMotion?0:5*Math.sin(this.elapsed/230)))
      if(this.madi.x-this.saya.x<=135)this.onMeet()
    }
    if(this.phase==='walk'||this.phase==='bus'){
      const dir=this.phase==='walk'?-1:1
      const limit=dir<0?190:1085
      const lead=dir<0?this.saya:this.madi
      const step=dir*Math.min(Math.max(0,dir*(limit-lead.x)),dt*.12)
      for(const actor of [this.saya,this.madi]){
        actor.x+=step
        this.pose(actor,step!==0,dir)
      }
      if(this.phase==='bus'&&!reduceMotion){
        this.bus.setVisible(true).setX(Math.min(1320,-1500+this.elapsed*1.25))
      }
    }
    this.shadow[0].x=this.saya.x
    this.shadow[1].x=this.madi.x
  }
}

export function mount(scene:Quay){
  return new Phaser.Game({
    width:1280,height:720,type:Phaser.CANVAS,parent:'world',scene,
    render:{roundPixels:true,antialias:true},backgroundColor:'#121436',
    banner:false,audio:{noAudio:true},fps:{target:60},
    input:{keyboard:false,mouse:{preventDefaultDown:false}},
  })
}
