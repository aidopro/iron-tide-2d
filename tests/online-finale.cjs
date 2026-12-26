const assert=require('node:assert/strict'),fs=require('node:fs'),{Tide}=require('./engine.cjs')
const read=k=>fs.readFileSync('src/'+k+'.js','utf8')
const client=read('client')
const init=client.slice(client.indexOf('const dict='),client.indexOf('function register()'))
const ctl=new Function('game',`const ui={easy:true},heldSources=new Map(),keysWaiting=[null,null],stopped=false,painter=true,waitForFight=null; ${init}; return playInput`)
const Duel=new Function('Tide',read('duel')+';return OnlineDuel')(Tide)
async function session(teams,attacker,tag){
 const peers=[0,1].map(side=>{
  let input
  return new Duel({side,tag,team:teams[side],prepare:async opts=>new Tide.Fight(opts),
   begin:g=>{input=ctl(g);g.f[attacker].meter=100},apply:(i,c,p)=>input('online:'+i+':'+c,i,c,p),wake(){},onError:e=>{throw Error(e)}})
 })
 function sync(){const p=peers.map(d=>structuredClone(d.packet()));peers[0].receive(p[1]);peers[1].receive(p[0])}
 sync();peers[0].ready();peers[1].ready();sync()
 await new Promise(resolve=>setImmediate(resolve));sync();sync()
 assert(peers.every(d=>d.playable))
 const command=[[108,0,'r',54],[108,1,'l',54],[168,attacker,tag?'auto':'i',3]]
 if(tag)command.push([207,attacker,'tag',3])
 for(let t=0;t<473;t++){
  for(const [at,i,cmd,dur] of command){
   if(at===t)peers[i].key(cmd,true)
   if(at+dur===t)peers[i].key(cmd,false)
  }
  peers.forEach(p=>p.advance(()=>{},()=>{}))
  if(t%4===0||t%7===0)sync()
 }
 sync()
 const [a,b]=peers.map(p=>p.game)
 assert.deepEqual(a.logs,b.logs)
 assert.deepEqual(a.f.map(q=>[q.id,q.x,q.y,q.life,q.meter]),b.f.map(q=>[q.id,q.x,q.y,q.life,q.meter]))
 assert.deepEqual(a.events,b.events)
 const [lead,mate]=teams[attacker]
 const logged=a.logs.filter(e=>e.what==='effect')
 if(tag){
  assert.equal(a.f[attacker].id,mate)
  assert.equal(a.logs.find(e=>e.what==='tandemHit').name,Tide.recipe(lead,mate).name)
  assert.equal(logged.length,Tide.recipe(lead,mate).extra)
 }else assert.equal(logged.length,Tide.moves[lead].super.hits.length)
}
;(async()=>{
 const c=Tide.fighters
 for(let i=0;i<c.length;i++){
  for(let tag of [false,true]){
   let a=[c[i],c[(i+1)%8]],b=[c[(i+3)%8],c[(i+4)%8]]
   if(!tag){a.pop();b.pop()}
   await session(i%2?[b,a]:[a,b],i%2,tag)
  }
 }
 let err
 const d=new Duel({team:['mira'],tag:false,side:1,onError:e=>{err=e}})
 d.receive({...d.packet(),rules:4})
 assert.equal(err,'VERSION')
 console.log('Two in-process clients, 16 synchronized solo and tag finishes, old protocol rejected.')
})().catch(e=>{console.error(e);process.exitCode=1})
