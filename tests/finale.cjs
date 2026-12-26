const assert=require('node:assert/strict'),fs=require('node:fs'),{Tide}=require('./engine.cjs')
const read=n=>fs.readFileSync('src/'+n+'.js','utf8')
const {MoveBook,moveDemo}=new Function('Tide',['touch','moves','move-panel'].map(read).join('\n')+'\n;return {MoveBook,moveDemo}')(Tide)
const hits={mira:4,kai:3,ren:2,tae:2,sora:5,noa:6,zin:1,ryu:3}
const tick=(g,n)=>{while(n-->0)g.step()}
const events=(g,name)=>g.logs.filter(e=>e.what===name)
function test(id,i,mode='clear',hp=100,edge=0){
 const opponent=id==='mira'?'kai':'mira',j=1-i
 const g=new Tide.Fight({first:i?opponent:id,second:i?id:opponent,easy:true,mode:'local',seed:1645})
 tick(g,108)
 const f=g.f[i],o=g.f[j]
 f.meter=mode==='meter'?99:100;o.life=hp
 g.f[0].x=-119+edge;g.f[1].x=119+edge
 if(mode==='far')o.x=1322*f.dir
 if(mode==='guard'){if(id==='noa')g.key(j,'d');g.key(j,'g')}
 if(mode==='jump')g.key(j,'w')
 if(mode==='run')g.key(j,i?'l':'r')
 g.key(i,'i')
 const tape=[]
 for(let t=0;t<255;t++){
  g.step()
  tape.push({hp:o.life,cap:o.captive,y:o.y,frozen:o.frozen})
  for(const p of g.f)assert(Number.isFinite(p.y+p.x+g.camera+g.zoom))
  if(!o.life)break
 }
 const landed=mode==='clear'||id==='tae'&&mode==='guard'
 const n=events(g,'effect').length,ctx=[id,i,mode,hp,edge].join('/')
 assert.equal(n,landed?hits[id]:0,ctx)
 assert(!o.captive&&!o.frozen&&!o.carried,ctx)
 if(landed){
  assert.equal(o.life,Math.max(hp-42,0),ctx)
  assert.equal(g.stats[i].max,hits[id],ctx)
  assert.equal(f.meter,0,ctx)
  assert(g.events.some(ev=>ev[0]==='combo10'),ctx)
  if(id==='tae'){
   assert.deepEqual(g.logs.map(e=>e.what).filter(s=>['throwUp','airCatch','throwDown'].includes(s)),['throwUp','airCatch','throwDown'])
   assert(Math.max(...tape.map(v=>v.y))>=445,ctx)
  }
  if(id==='kai')assert.deepEqual(events(g,'effect').map(e=>e.name),['fire','fire','inferno'])
  if(id==='ren'){
   assert(tape.filter(s=>s.frozen).length>39)
   assert.equal(events(g,'shatter').length,1)
   assert(!tape.some(s=>s.frozen&&!s.cap))
  }
  if(hp===1){assert.equal(tape.at(-1).hp,0);assert(tape.slice(0,-1).every(s=>s.hp===1))}
 }else{
  assert(!tape.some(s=>s.cap||s.frozen),ctx)
  if(mode==='guard')assert.equal(g.stats[j].blocks,1,ctx)
  if(mode==='meter')assert.equal(f.meter,99,ctx)
  if(mode!=='guard')assert.equal(o.life,hp,ctx)
 }
}
const names=new Set(),timing=new Set()
for(const id of Tide.fighters){
 for(const side of [0,1]){
  for(const mode of ['clear','guard','meter','far'])test(id,side,mode)
  for(const edge of [-1200,1200])test(id,side,'clear',100,edge)
  test(id,side,'clear',1)
  if(id==='tae')test(id,side,'jump')
  if(id==='kai')test(id,side,'run')
 }
 const page=MoveBook.page(id,true,'p1'),skills=page.sections.flatMap(s=>s.items)
 const fin=skills.find(m=>m.key==='super')
 assert(fin.cost.endsWith(hits[id]+'타')&&fin.note===Tide.moves[id].super.scene.note)
 for(const t of page.sections.find(s=>s.partner).partner){
  const mate=t.id,r=Tide.recipe(id,mate),op=Tide.fighters.find(q=>q!==id&&q!==mate)
  assert.equal(t.attack,r.name)
  assert.equal(t.extra,r.extra)
  assert(t.note&&r.extra>=2&&r.extra<=6)
  assert.equal(r,Tide.recipe(mate,id))
  names.add(r.name);timing.add(r.beats.map(b=>b.at+'/'+b.vfx).join(' '))
  const demo=moveDemo(id,op,null,'pair',mate),g=demo.game
  for(let t=0;t<300&&demo.game===g;t++)demo.tick()
  assert.equal(g.f[0].id,mate)
  assert.equal(g.stats[0].max,3+r.extra)
  assert.deepEqual(events(g,'effect').map(e=>[e.from,e.name]),r.beats.map(b=>[b.id,b.vfx]))
  assert.equal(events(g,'tandemHit')[0].name,r.name)
  assert.equal(g.f[1].y,0)
  assert(!g.f[1].captive&&!g.f[1].frozen)
 }
}
assert.equal(names.size,36);assert.equal(timing.size,36)
console.log('Finisher suite passed 116 solo checks, 36 different team timelines and 64 partner previews.')

