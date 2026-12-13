// Small music-box score. Every sound is synthesized locally after user input.
export class Score {
  private context?:AudioContext
  private gain?:GainNode
  private beat=0
  private nextTime=0
  muted=false
  paused=false
  melody=false

  start(){
    if(!window.AudioContext) return
    if(!this.context){
      const ctx=this.context=new AudioContext()
      this.gain=ctx.createGain()
      this.gain.connect(ctx.destination)
      this.gain.gain.value=this.muted?0:0.56
      window.setInterval(()=>this.playBeat(),80)
    }
    if(!this.paused) void this.context.resume().catch(()=>{})
  }

  mute(value:boolean){
    this.muted=value
    if(this.gain&&this.context) this.gain.gain.setTargetAtTime(value?0:.56,this.context.currentTime,.03)
  }
  pause(value:boolean){
    this.paused=value
    if(value) void this.context?.suspend().catch(()=>{})
    else this.start()
  }
  tone(pitch:number, duration=.7, level=.18, delay=0){
    const ctx=this.context
    if(!ctx || !this.gain || this.paused || this.muted) return
    const start=ctx.currentTime+delay
    for(const [ratio,vol] of [[1,1],[2,.13],[3,.04]]){
      const o=ctx.createOscillator()
      o.frequency.value=440*2**((pitch-69)/12)*ratio
      const v=ctx.createGain()
      v.gain.setValueAtTime(0,start)
      v.gain.linearRampToValueAtTime(level*vol,start+.016)
      v.gain.exponentialRampToValueAtTime(.0001,start+duration)
      o.connect(v).connect(this.gain)
      o.start(start);o.stop(start+duration+.01)
    }
  }
  note(i:number){this.tone([72,76,79][i],.87,.34)}
  chime(){[72,76,79,84].forEach((n,i)=>this.tone(n,1.4,.14,i*.12))}
  private playBeat(){
    const now=this.context!.currentTime
    if(this.paused||this.muted||this.melody||now<this.nextTime)return
    const chord=[[48,55,64,67,71,67,64,55],[45,52,60,64,67,64,60,52],[41,48,57,60,64,60,57,48],[43,50,59,62,69,67,62,59]][Math.floor(this.beat/8)%4]
    this.tone(chord[this.beat%8],2.4,this.beat%4===0?.13:.072)
    if(this.beat%4===0)this.tone(chord[0]-12,3,.07)
    this.nextTime=now+.48
    this.beat++
  }
}
