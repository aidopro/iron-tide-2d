const fs=require('fs'),T=new Function(fs.readFileSync('src/fight.js','utf8')+';return Tide')(),ids=T.fighters,assert=require('node:assert')
let bad=[],ok=0,seen=new Set()
for(const first of ids)for(const mate of ids)for(let n=0;n<=9;n++){
 let second=ids.find(k=>k!==first&&k!==mate)
 let g=new T.Fight({first,second,mode:'training',partners:[mate],mirror:mate===first,easy:true,tag:true})
 g.key(0,'auto');g.key(0,'auto')
 let flag=false,peak=0
 for(let t=0;t<328;t++){
   if(n&&g.f[0].combo===n&&!flag){flag=true;g.key(0,'tag')}
   g.step()
   peak=Math.max(peak,g.f[1].y)
   assert(Number.isFinite(g.gap)&&Number.isFinite(g.zoom));assert(g.events.every(e=>e.slice(1).every(Number.isFinite)))
 }
 let ev=g.logs.find(q=>q.what==='tandemHit')
 if(g.stats[0].max!==(n?n+T.recipe(first,mate).extra:10)||n&&(!ev||peak<150||g.f[0].id!==mate||g.f[1].y!==0||g.f[0].y!==0)){
  if(!bad.length)console.log('first issue',g.logs.filter(e=>!['hit'].includes(e.what)).slice(-9))
  bad.push([first,mate,n,g.stats[0].max,Math.round(peak)])
 }else {ok++;if(n)seen.add(ev.name)}
}
console.log({ok,unique:seen.size,fail:bad.length},bad.slice(0,10))
assert.deepEqual(bad,[])
assert.equal(ok,640)
