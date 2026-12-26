const assert=require('node:assert/strict'),{Tide:T}=require('./engine.cjs'),ids=T.fighters
let without=0,withlink=0,blocked=0,aiWins=0,used=new Set()
for(let f of ids)for(let p of ids)for(let n=1;n<=9;n++){
 let o=ids.find(x=>x!==f&&x!==p)
 let g=new T.Fight({first:o,second:f,mode:'local',easy:true,tag:true,partners:[ids.find(k=>![f,p,o].includes(k)),p],mirror:p===f})
 for(let j=0;j<108;j++)g.step()
 g.f[0].x=-112;g.f[1].x=112
 g.key(1,'auto');g.key(1,'auto')
 let triggered=false
 for(let j=0;j<311;j++){
  if(!triggered&&g.f[1].combo===n){
   assert(g.canLink(1));g.key(1,'tag');triggered=true
   assert(!g.canLink(1)&&!g.canTag(1));let life=g.f[0].life
   g.key(1,'tag');assert(g.f[1].id===p);assert(g.f[0].life===life)
  }
  g.step()
 }
 assert(triggered&&g.stats[1].max===n+T.recipe(f,p).extra&&g.f[0].y===0&&g.f[1].y===0)
 withlink++
}
for(let first of ids){
 for(let key of ['guard','empty','cooldown','ko','whiff','prebuffer']){
  let g=new T.Fight({first,mode:'training',easy:true,tag:true})
  if(key==='guard')g.dummy=1
  if(key==='empty')g.bench[0].life=0
  if(key==='cooldown')g.tagCD[0]=321
  if(key==='ko')g.f[1].life=1
  if(key==='whiff')g.f[1].x=650
  g.key(0,'auto');g.key(0,'auto')
  if(key==='prebuffer')g.key(0,'tag')
  if(key==='ko')g.training=false
  for(let i=0;i<290;i++){
   g.step()
   if(i===12&&key!=='prebuffer')g.key(0,'tag')
  }
  if(key==='prebuffer')assert.equal(g.stats[0].max,1+T.recipe(first,g.f[0].id).extra)
  else assert(!g.logs.some(l=>l.what==='link'),first+' '+key)
  if(key==='guard'){assert(g.stats[1].blocks>0);blocked++}
  without++
 }
}
for(const a of ids)for(const b of ids)if(a!==b){
 for(let i=0;i<2;i++){
  const g=new T.Fight({first:a,second:b,mode:'director',tag:true,level:2,seed:i+15,partners:T.rivals(a,b),mirror:!!i})
  while(g.phase!=='result'&&g.tick<24100){
   g.step();g.events.length=0
   assert(g.f.every(f=>Number.isFinite(f.x+f.y)&&f.life>=0&&f.life<=100))
  }
  assert.equal(g.phase,'result')
  assert.equal(g.wins[g.winner],2)
  aiWins++
  for(let l of g.logs)if(l.what==='tandemHit')used.add(l.name)
 }
}
console.log({withlink,without,blocked,aiWins,used:used.size})
