// Two players seal their input stream in order. Only confirmed frames can
// affect hits, team health, sound effects or the score.
const OnlineDuel=(()=>{
 const commands=['l','r','w','d','g','j','k','n','m','auto','u','i','y','t','tag']
 const symbols='abcdefghijklmno'
 const lead=4,windowSize=20
 const validTeam=(team,n)=>Array.isArray(team)&&team.length===n&&new Set(team).size===n&&team.every(id=>Tide.fighters.includes(id))
 const counter=n=>Number.isSafeInteger(n)&&n>=0
 const same=(a,b)=>a?.join('/')===b.join('/')
 const outcome=g=>[g.winner,...g.wins,...g.f.map(f=>f.life),...g.bench.map(f=>f.life),...g.stats.map(s=>s.max)].join('/')
 class Duel {
  constructor({side,tag,team,prepare,begin,apply,onError,wake,ranked=false}){
   this.window=ranked?50:windowSize
   Object.assign(this,{side,tag,team,prepare,begin,apply,onError,wake})
   this.epoch=this.want=0;this.loaded=false;this.active=false;this.stopped=false
   this.peer=this.game=null
   this.reset()
  }
  reset(){
   this.head=this.remote=this.ack=this.confirmed=0
   this.edges=[new Map(),new Map()]
  }
  get locked(){return this.want>this.epoch||this.epoch>0&&!this.active}
  get playable(){return this.active&&!this.stopped&&this.game?.phase!=='result'}
  choose(team){
   if(this.locked||this.playable||!validTeam(team,this.tag?2:1))return false
   this.team=team.slice()
   return true
  }
  ready(){
   if(!this.peer||this.locked||this.playable||this.stopped)return false
   this.want=this.epoch+1
   this.sync()
   this.wake()
   return true
  }
  fail(reason){
   if(this.stopped)return
   this.stopped=true
   this.onError(reason)
  }
  receive(p){
   if(this.stopped)return
   if(p&&p.v===2&&p.rules!==5){this.fail('VERSION');return}
   if(!p||p.v!==2||p.rules!==5||!validTeam(p.team,this.tag?2:1)||
    !counter(p.epoch)||!counter(p.want)||p.want<p.epoch||p.want>p.epoch+1||
    typeof p.loaded!=='boolean'||!counter(p.at)||!counter(p.seen)||
    !Array.isArray(p.edges)||p.edges.length>this.window*2+lead||typeof p.result!=='string'){
    this.fail('DESYNC');return
   }
   if(p.epoch<this.epoch||p.epoch<(this.peer?.epoch||0))return
   if(p.epoch>this.epoch+1||p.epoch>this.epoch&&this.want!==p.epoch){this.fail('DESYNC');return}
   // A rematch may arrive before the local frame loop consumes the last inputs.
   if(p.epoch>this.epoch&&this.playable){this.fail('DESYNC');return}
   this.peer=p
   if(p.epoch===this.epoch&&this.epoch)this.accept(p)
   this.sync()
  }
  sync(){
   if(this.stopped||!this.peer)return
   if(this.want===this.epoch+1&&this.peer.want>=this.want&&!this.playable){
    const epoch=++this.epoch
    const teams=this.side?[this.peer.team,this.team]:[this.team,this.peer.team]
    this.loaded=this.active=false;this.reset()
    const options={mode:'online',onlineSeat:this.side,easy:true,tag:this.tag,
     first:teams[0][0],second:teams[1][0],partners:this.tag?teams.map(t=>t[1]):[],
     seed:(17633+epoch)>>>0}
    if(this.peer.epoch===epoch)this.accept(this.peer)
    this.prepare(options).then(game=>{
     if(this.stopped||this.epoch!==epoch)return
     this.game=game;this.loaded=true
     this.sync();this.wake()
    }).catch(()=>this.fail('ASSETS'))
    return
   }
   if(this.loaded&&!this.active&&this.peer.epoch===this.epoch&&this.peer.loaded){
    this.active=true
    this.begin(this.game)
   }
  }
  accept(p){
   if(p.at<this.remote||p.at>this.head+this.window||p.seen>this.head){this.fail('DESYNC');return}
   for(const edge of p.edges){
    if(!Array.isArray(edge)||edge.length!==2){this.fail('DESYNC');return}
    const [frame,code]=edge
    if(!counter(frame)||frame>=p.at+lead||typeof code!=='string'||!/^[a-oA-O]{1,48}$/.test(code)){
     this.fail('DESYNC');return
    }
    if(frame>=this.remote+lead)this.edges[1-this.side].set(frame,code)
   }
   this.remote=p.at;this.ack=p.seen
   for(const t of this.edges[this.side].keys())if(t<this.confirmed&&t<this.ack+lead)this.edges[this.side].delete(t)
   this.checkResult()
  }
  checkResult(){
   if(this.active&&this.game.phase==='result'&&this.peer?.epoch===this.epoch&&this.peer.result&&outcome(this.game)!==this.peer.result)this.fail('DESYNC')
  }
  key(cmd,down){
   const code=symbols[commands.indexOf(cmd)]
   if(!this.playable||!code)return
   const frame=this.head+lead,queue=this.edges[this.side],previous=queue.get(frame)||''
   if(previous.length<48)queue.set(frame,previous+(down?code:code.toUpperCase()))
  }
  packet(){
   const edges=[]
   for(const [frame,code] of this.edges[this.side])if(frame<this.head+lead&&frame>=this.ack+lead)edges.push([frame,code])
   return {v:2,rules:5,team:this.team,epoch:this.epoch,want:this.want,loaded:this.loaded,
    at:this.head,seen:this.remote,edges,result:this.active&&this.game.phase==='result'?outcome(this.game):''}
  }
  advance(before,after){
   if(!this.playable)return
   if(this.head<this.remote+this.window&&this.head<this.ack+this.window)this.head++
   const goal=Math.min(this.head,this.remote+lead)
   while(this.confirmed<goal&&this.playable){
    const frame=this.confirmed++
    before()
    for(let side=0;side<2;side++){
     const keys=this.edges[side].get(frame)||''
     for(const c of keys){
      const cmd=commands[symbols.indexOf(c.toLowerCase())]
      this.apply(side,cmd,c===c.toLowerCase())
     }
    }
    this.game.step()
    this.edges[1-this.side].delete(frame)
    if(frame<this.ack+lead)this.edges[this.side].delete(frame)
    after()
   }
   this.checkResult()
  }
 }
 return Duel
})()
