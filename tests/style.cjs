const assert=require('node:assert/strict')
const {Tide}=require('./engine.cjs')
const ids=['kai','ren','tae','sora','noa','zin','ryu']
function step(g,n){for(let i=0;i<n;i++)g.step()}
function setup(id,side,tag=false){
 const g=new Tide.Fight({first:side?'mira':id,second:side?id:'mira',tag,mode:'local',easy:true,seed:171})
 step(g,108)
 g.f[0].x=-115;g.f[1].x=115;g.f[side].meter=100
 return g
}
function play(g,side,direction,key){
 const axis=g.f[side].dir*direction>0?'r':'l'
 if(direction)g.key(side,axis)
 g.key(side,key);g.step();g.key(side,key,false)
 if(direction)g.key(side,axis,false)
}
const counts=[
 ['flurry',1,'m',[3,2,1,3,4,5,3]],
 ['reverse',-1,'m',[1,1,1,1,2,1,1]],
 ['bolt',1,'k',[1,1,1,1,2,1,1]],
 ['super',0,'i',[3,2,2,5,6,1,3]]
]
let cases=0
for(const side of [0,1]){
 const patterns=new Set()
 for(const [i,id] of ids.entries())for(const [action,dir,key,hits] of counts){
  const g=setup(id,side)
  play(g,side,dir,key)
  const f=g.f[side],o=g.f[1-side]
  assert.equal(f.action.name,action)
  let altitude=0,carried=0
  for(let n=0;n<288;n++){
   g.step();altitude=Math.max(altitude,o.y)
   if(o.carried)carried++
   assert(Number.isFinite(f.x+o.x+f.y+o.y))
  }
  assert.equal(g.stats[side].max,hits[i],id+' '+action+' '+side)
  if(id==='tae'&&['flurry','super'].includes(action))assert(altitude>250&&carried>24)
  if(action==='super')patterns.add(g.logs.filter(e=>e.what==='hit').map(e=>e.tick).join('/'))
  assert(!o.carried&&!f.carried&&!o.grab&&!o.y&&!f.y)
  cases++
 }
 assert.equal(patterns.size,7)
 const p=setup('ren',side)
 play(p,side,-1,'m')
 p.step();p.key(1-side,'j');step(p,120)
 assert(p.logs.some(e=>e.what==='deflect'))
 assert(p.logs.some(e=>e.what==='hit'&&e.name==='riposte'))
 assert.equal(p.stats[1-side].hits,0)
 for(const k of ['w','g']){
  const g=setup('tae',side)
  g.key(1-side,k)
  play(g,side,1,'m');step(g,145)
  assert.equal(g.logs.some(e=>e.what==='catch'),k==='g')
  assert(!g.f[1-side].carried)
 }
 const ko=setup('tae',side,true)
 ko.f[1-side].life=24
 play(ko,side,0,'i')
 for(let t=0;t<270&&ko.phase!=='relay';t++)ko.step()
 assert.equal(ko.phase,'relay')
 assert(!ko.f[1-side].carried)
}
console.log(cases+' signature attacks and supers, 7 distinct hit rhythms, mirrored parry, jump, guard and KO relay passed.')


// A preview must land the move advertised in the command list. For the
// projectile barrier, the success condition is a block instead of a hit.
const fs=require('node:fs')
const script=['touch','moves','move-panel'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n')
const {moveDemo,MoveBook}=new Function('Tide',script+'\n;return {moveDemo,MoveBook}')(Tide)
let samples=0
for(const id of Tide.fighters){
 const page=MoveBook.page(id,true,'p1')
 for(const group of page.sections)for(const r of group.items){
  if(!Tide.moves[id][r.key])continue
  const cmd=r.route?.[0]||r.key, demo=moveDemo(id,id==='mira'?'kai':'mira',r.cmd,cmd)
  const game=demo.game
  for(let frame=0;frame<300&&demo.game===game;frame++)demo.tick()
  assert.notEqual(demo.game,game)
  const strikes=game.logs.filter(e=>e.i===0&&e.what==='hit')
  const final=({'ren.reverse':'riposte','tae.flurry':'press','tae.tactic':'slam'})[id+'.'+r.key]||r.key
  if(id==='ren'&&r.key==='tactic')assert(game.logs.some(e=>e.what==='ward'))
  else assert(strikes.some(e=>e.name===final),id+' '+r.cmd+' '+r.name)
  if(cmd==='super'||cmd==='ten1')assert.equal(strikes.length,cmd==='super'?Tide.moves[id].super.hits.length:10)
  samples++
 }
}
console.log(samples,'move demonstrations verified against the fighting engine.')
