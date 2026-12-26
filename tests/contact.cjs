const assert=require('node:assert/strict'),{Tide}=require('./engine.cjs')
const ids=Tide.fighters
const cels=new Set(),links=new Set()
let checks=0,locks=0,escapes=0,maxDistance=0
function observe(lead,mate,op,seat,side){
 const lineup=seat?[op,lead]:[lead,op]
 const match=new Tide.Fight({mode:lead===op?'online':'local',easy:true,tag:!!mate,first:lineup[0],second:lineup[1],partners:seat?[undefined,mate]:[mate],mirror:mate===lead})
 for(let i=0;i<108;i++)match.step()
 match.f[0].x=side-113;match.f[1].x=side+113;match.f[seat].meter=100
 if(mate){match.key(seat,'auto');match.key(seat,'auto');match.key(seat,'auto',false)}
 else match.key(seat,'i')
 const ctx=[lead,mate,op,seat,side].join('/')
 let last=-1,open=false,seen=0,prev
 for(let tick=0;tick<335;tick++){
  if(mate&&match.canLink(seat)&&match.f[seat].combo===3)match.key(seat,'tag')
  match.step()
  let f=match.f[seat],o=match.f[1-seat],a=f.action
  if(!a?.move.scene||last===a.t)continue
  let t=last=a.t
  const stage=Tide.stage43(f,o)
  const {main,assist,victim,grip}=stage
  assert.equal(!!assist,!!mate,ctx)
  if(mate){assert.equal(assist.id,lead,ctx);assert.equal(main.id,mate,ctx);links.add(lead+'/'+mate)}
  for(const s of [main,assist,victim].filter(Boolean)){
   assert(Number.isFinite(s.x+s.y+s.d+s.p+(s.angle??0)),ctx)
   assert(s.y>=-.001&&s.y<950,ctx)
   if(s.p>=240){
    const reg=Tide.cel43(s.id,s.p-240)
    assert(Number.isFinite(reg.x+reg.y+reg.scale),ctx)
    cels.add(s.id+'/'+s.p)
   }
  }
  if(grip){
   assert.equal(grip.arm.id,'tae',ctx)
   assert(victim&&o.id===victim.id)
   const [p,q]=grip.points
   const distance=Math.hypot((p[0]+q[0])/2-victim.x,(p[1]+q[1])/2-victim.y)
   if(grip.key!==11){
    assert(distance<90,ctx+' '+t+' torso offset '+distance)
    maxDistance=Math.max(maxDistance,distance)
    assert(Math.abs(q[0]-p[0])>26)
   }
   locks++
  }
  if(lead==='tae'&&!mate){
   if(t>=16&&t<31||t>=63&&t<88)assert(grip,ctx+' missing hold '+t)
   if(t>=31&&t<63){assert(!grip,ctx);escapes++}
   if(t===31||t===63)assert(Math.hypot(victim.x-prev.x,victim.y-prev.y)<34,ctx+' transfer jump')
   if(t===88)assert.equal(victim.y,0)
  }
  if(mate){
   const hit=a.move.hits.find(h=>h.at===t)
   if(hit){
    const active=hit.main?main:assist
    assert.equal(active.id,hit.who,ctx)
    assert.equal(active.d,hit.main?f.dir:-f.dir,ctx)
    if(['clutch','quake','toss'].includes(hit.vfx))assert(grip,ctx+' hand at '+t)
    seen++
   }
  }
  prev=victim
  open=true
 }
 assert(open,ctx)
 if(mate)assert.equal(seen,Tide.recipe(lead,mate).extra,ctx)
 assert(!match.f[1-seat].captive&&match.f[1-seat].y===0,ctx)
 checks++
}
for(const seat of [0,1])for(const id of ids){
 const op=ids.find(k=>k!==id)
 observe(id,null,op,seat,0)
 for(const mate of ids){
  const foe=ids.find(k=>k!==id&&k!==mate)
  observe(id,mate,foe,seat,0)
  if(mate==='tae'||id==='tae')for(const edge of [-1200,1200])observe(id,mate,foe,seat,edge)
 }
 if(id!=='tae')for(const edge of [-1200,0,1200])observe('tae',null,id,seat,edge)
}
for(const seat of [0,1])observe('tae',null,'tae',seat,0)
assert.equal(links.size,64)
assert.equal(cels.size,112)
console.log('Contact checks',checks,'ordered teams',links.size,'unique new cels',cels.size,'registered holds',locks,'free flight ticks',escapes,'max wrist midpoint to pivot',maxDistance.toFixed(1))
