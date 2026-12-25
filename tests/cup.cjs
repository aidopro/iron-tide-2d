const {Tide:T}=require('./engine.cjs'),assert=require('node:assert/strict')
let brackets=0,matches=0,relays=0,links=0,manual=0,max=0,watch=0
for(const a of T.fighters)for(const b of T.fighters)if(a!==b){
 const cup=new T.Cup(a,b,brackets%3,!!(brackets%2),13*brackets+224,T.rivals(a,b))
 const teams=cup.teams
 assert.equal(new Set(teams.map(t=>[...t].sort().join())).size,8)
 assert.equal(new Set(teams.map(t=>t[0])).size,8)
 for(let id of T.fighters)assert.equal(teams.flat().filter(k=>k===id).length,2)
 for(let j=0;j<4;j++)assert.equal(new Set(cup.pairs[j].flatMap(n=>teams[n])).size,4)
 let round=0
 while(!cup.done){
  assert.equal(cup.index,cup.director?round:[0,4,6][round])
  let g=new T.Fight({...cup.match(),mode:'director'})
  assert(g.tag);assert.deepEqual(g.bench.map(f=>f.id),cup.partners)
  if(!cup.watch)manual++;else watch++
  let tagged=false
  while(g.phase!=='result'&&g.tick<60000){
   if(!tagged&&g.play&&g.canTag(0)){tagged=true;g.key(0,'tag')}
   g.step();g.events.length=0
   assert(g.f.every(f=>Number.isFinite(f.x+f.y)&&f.life>=0&&f.life<=100))
  }
  assert(tagged);assert.equal(g.phase,'result')
  for(let l of g.logs){if(l.what==='relay')relays++;if(l.what==='tandemHit')links++}
  const id=cup.index,won=cup.pairs[id][g.winner]
  let start=performance.now()
  assert(cup.accept(g));max=Math.max(max,performance.now()-start)
  assert(!cup.accept(g));assert.equal(cup.winners[id],won)
  round++
 }
 assert.equal(cup.scores.length,7)
 for(let n=0;n<7;n++){
  const team=cup.winners[n]
  assert.equal(cup.scores[n][cup.pairs[n].indexOf(team)],2)
  if(n<6)assert.equal(cup.pairs[4+(n>>1)][n%2],team)
 }
 assert.equal(round,cup.director?7:3);matches+=7;brackets++
 if(brackets%14===0)console.log({brackets,matches,relays,links,manual,watch,max})
}
