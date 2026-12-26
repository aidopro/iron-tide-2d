const assert=require('node:assert/strict'),fs=require('node:fs'),{Tide}=require('./engine.cjs')
const read=k=>fs.readFileSync('src/'+k+'.js','utf8')
const client=read('client')
const init=client.slice(client.indexOf('const dict='),client.indexOf('function register()'))
const ctl=new Function('game',`const ui={easy:true},heldSources=new Map(),keysWaiting=[null,null],stopped=false,painter=true,waitForFight=null; ${init}; return playInput`)
const Duel=new Function('Tide',read('duel')+';return OnlineDuel')(Tide)
const roster=Tide.fighters.filter(id=>id!=="mira")
let attempts=0
for(const id of roster)for(const side of [0,1])for(const tag of [true,false])for(const [dir,cmd,name,n] of [[0,'k','high',2],[1,'k','flurry',4],[-1,'k','reverse',1],[1,'m','bolt',1]]){
 const g=new Tide.Fight({first:side?id:'mira',second:side?'mira':id,mode:'local',easy:true,tag,seed:15}),key=ctl(g)
 for(let t=0;t<108;t++)g.step()
 const f=g.f[side],other=g.f[1-side]
 const d=side?1:-1
 f.x=d*120;other.x=-d*120
 const axis=dir===0?null:dir*f.dir>0?'r':'l'
 if(axis)key('arrow',side,axis,true)
 key('action',side,cmd,true);g.step();key('action',side,cmd,false);if(axis)key('arrow',side,axis,false)
 assert.equal(f.action.name,name)
 let planted=undefined
 for(let j=0;j<80;j++){
  if(f.action&&f.action.t>=f.action.move.plant){
   planted??=f.x
   assert.equal(f.x,planted)
   assert.equal(f.y,0)
  }
  g.step()
 }
 assert.equal(g.stats[side].max,n,name+' vs '+id+' from '+side)
 attempts++
}
async function online(){
 const peers=[0,1].map(side=>{
  let input
  return new Duel({side,tag:true,team:side?['kai','tae']:['mira','sora'],prepare:async opts=>new Tide.Fight(opts),
   begin:g=>{input=ctl(g)},apply:(i,c,p)=>input('online:'+i+':'+c,i,c,p),wake(){},onError:e=>{throw Error(e)}})
 })
 function sync(){const p=peers.map(d=>structuredClone(d.packet()));peers[0].receive(p[1]);peers[1].receive(p[0])}
 sync();peers[0].ready();peers[1].ready();sync()
 await new Promise(resolve=>setImmediate(resolve));sync();sync()
 assert(peers.every(d=>d.playable))
 const command=[[108,0,'r',46],[108,1,'l',36],[150,0,'k',3],[221,1,'l',23],[225,0,'r',15],[244,0,'l',6],[246,0,'k',3],[330,1,'l',30],[334,0,'r',34],[362,0,'m',3],[365,1,'j',2]]
 for(let t=0;t<462;t++){
  for(const [at,i,cmd,dur] of command){
   if(at===t)peers[i].key(cmd,true)
   if(at+dur===t)peers[i].key(cmd,false)
  }
  peers.forEach(p=>p.advance(()=>{},()=>{}))
  if(t%3===0||t%7===0)sync()
 }
 sync()
 const [a,b]=peers.map(p=>p.game)
 assert.deepEqual(a.logs,b.logs)
 assert.deepEqual(a.f.map(q=>[q.x,q.life]),b.f.map(q=>[q.x,q.life]))
 assert.deepEqual(a.logs.filter(q=>q.i===0&&q.what==='hit').map(q=>q.name),['flurry','flurry','flurry','flurry','reverse','bolt'])
 assert(a.logs.some(q=>q.what==='armor'))
 console.log('Mira on both sides, grounded and hit checks',attempts,'two online clients in process',a.tick,'ticks, synchronized life',a.f.map(f=>f.life))
}
online().catch(e=>{console.error(e);process.exitCode=1})
