const fs=require('fs'),assert=require('node:assert/strict')
const read=(p)=>new Function(fs.readFileSync(p+'src/fight.js','utf8')+';return Tide')()
const T=read('')
function replay(engine,victim,delay,guard=false,punch='quickJ',attacker='sora'){
 let g=new engine.Fight({mode:'local',easy:true,first:attacker,second:victim})
 let track=[],age=-1,point
 for(let n=0;n<286;n++){
  let [a,b]=g.f
  if(n===108){g.key(0,'r');g.key(1,'l')}
  if(n===165)g.key(0,'dm')
  if(age<0&&b.knock===38)age=0
  if(age===delay){point={n,t:b.knock,hp:b.life,gap:g.gap};g.key(0,punch);if(guard){g.key(1,'g');if(guard==='low')g.key(1,'d')}}
  if(age>=0)age++
  g.step();g.events.length=0
  if(point&&point.hp!==b.life&&!track.length)track.push([n,b.life,b.knock,b.stun,a.combo])
 }
 return {point,track,blocks:g.stats[1].blocks}
}
module.exports={replay,T}
if(require.main===module){
 for(let victim of T.fighters){
  let who=victim==='sora'?'ryu':'sora'
  let run=(e,d,g,p)=>replay(e,victim,d,g,p,who)
  let n=run(T,21),gr=run(T,21,true),stand=run(T,35),flat=run(T,0),low=run(T,21,false,'n'),cover=run(T,21,'low','n')
  console.log(victim, JSON.stringify([n.point,n.track,gr.blocks,stand.track,flat.track,low.track,cover.blocks]))
  assert.equal(n.track.length,1);assert.equal(n.track[0][2],0);assert.equal(n.track[0][4],1)
  assert.equal(gr.blocks,1);assert.equal(stand.track.length,1);assert.equal(flat.track.length,0);assert.equal(low.track.length,1);assert.equal(cover.blocks,1)
 }
}
