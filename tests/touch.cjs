// Feed the same pointer events used by the browser into the actual game input handler.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const {Tide}=require('./engine.cjs')
const source=fs.readFileSync('src/client.js','utf8')
const core=source.slice(source.indexOf('const dict='),source.indexOf('function register()'))
const script=fs.readFileSync('src/touch.js','utf8')
const connect=new Function('game','easy','visual',`
 const ui={easy},heldSources=new Map(),keysWaiting=[null,null],waitForFight=null,stopped=false,painter=true
 ${core}
 ${script}
 return {deck:TouchDeck.controller(input,visual),input,heldSources,TouchDeck}
`)
const start=(first='sora',second='zin',easy=true,mode='local')=>{
 const g=new Tide.Fight({mode,first,second,easy,tag:true})
 const lights=new Set()
 const {deck:d,input,heldSources,TouchDeck}=connect(g,easy,(i,key,down)=>{
   if(down)lights.add(i+key)
   else lights.delete(i+key)
 })
 const step=n=>{while(n-->0)g.step()}
 const tap=(key,i=0,pointer=20)=>{d.begin(pointer,i,key);d.release(pointer)}
 if(!g.training)step(g.introLength)
 assert(g.play)
 g.f[0].x=-113;g.f[1].x=113
 return {g,d,input,lights,heldSources,step,tap,TouchDeck}
}
{
 const {g,d,lights,heldSources,input,TouchDeck}=start()
 const {axes}=TouchDeck
 for(const [x,y,keys] of [[0,0,[]],[.1,-.1,[]],[-.8,-.8,['l','w']],[.8,-.8,['r','w']],[0,-2,['w']],[0,1,['d']],[-1,0,['l']],[.7,.6,['r','d']]]){
  assert.deepEqual(axes(x,y),keys)
 }
 // Drag, switch horizontal direction, hold down + guard while the opponent moves.
 d.begin(1,0,'stick',.95,0);d.begin(2,1,'stick',-.7,0)
 assert(!d.begin(3,0,'stick',-1,0))
 assert.deepEqual(g.f.map(f=>f.hold),[{r:true},{l:true}])
 d.move(1,-.95,0);assert.deepEqual(g.f[0].hold,{l:true})
 d.move(1,0,.85);d.begin(9,0,'g');d.begin(10,1,'g')
 assert.deepEqual(g.f.map(f=>f.hold),[{d:true,g:true},{l:true,g:true}])
 assert.equal(lights.size,4)
 d.release(2);d.release(2);assert(g.f[1].hold.g)
 d.clear();assert.equal(heldSources.size+lights.size,0)
 assert.deepEqual(g.f.map(f=>f.hold),[{},{}])
 // Two fingers and a keyboard can hold the same command independently.
 d.begin(4,1,'g');d.begin(5,1,'g');input('Slash',1,'g',true)
 d.release(4);assert(lights.has('1g'));d.release(5)
 assert(g.f[1].hold.g&&!lights.size)
 input('Slash',1,null,false);assert(!g.f[1].hold.g)
}
let hits=0,links=0
for(const id of Tide.fighters)for(let side=0;side<2;side++){
 const other=id==='mira'?'kai':'mira'
 const fresh=(easy=true)=>start(side?other:id,side?id:other,easy)
 const [rising,retreat,drive]={
  mira:[4,1,1],kai:[3,1,1],ren:[2,1,1],tae:[1,1,1],
  sora:[3,1,1],noa:[4,2,2],zin:[5,1,1],ryu:[3,1,1]
 }[id]
 for(const easy of [true,false])for(const [dir,key,expected,count] of [[0,'k','high',Tide.moves[id].high.hits.length],[0,'m','cross',Tide.moves[id].cross.hits.length],
  [1,'k','flurry',rising],[-1,'k','reverse',retreat],[1,'m','bolt',drive]]){
  const {g,d,step,tap}=fresh(easy)
  if(dir)d.begin(1,side,'stick',dir*(side?-1:1)*.96,0)
  tap(easy?key:key==='k'?'m':'k',side)
  step(2);d.release(1);step(80)
  assert.equal(g.logs.find(q=>q.what==='move').name,expected)
  assert.equal(g.logs.filter(q=>q.what==='hit').length,count,[id,side,easy,dir,key,expected].join(' '))
  hits++
 }
 for(const [key,expected] of Object.entries({j:'jab',k:'high',n:'low',m:'cross',y:'range',t:'tactic',auto:'jab',i:'super'})){
  const {g,d,step,tap,TouchDeck}=fresh()
  assert(TouchDeck.labels(false,id)[key])
  g.f[side].meter=100
  d.begin(1,side,'stick',side?-.85:.85,0)
  tap(key,side);step(2);d.release(1);step(300)
  const first=g.logs.find(l=>l.what==='move'&&l.i===side)
  const named=({k:'flurry',m:'bolt'})[key]||expected
  assert.equal(first?.name,named,[id,side,key,first?.name].join(' '))
  if(key==='i'||key==='auto')assert.equal(g.stats[side].max,key==='i'?Tide.moves[id].super.hits.length:10)
  hits++
 }
 {
  const {g,d,step,tap}=fresh()
  d.begin(1,side,'stick',side?-.75:.75,-.7)
  assert(g.f[side].jump&&g.f[side].dx*(side?-1:1)>0)
  step(5);tap('k',side);step(2);assert.equal(g.f[side].action?.name,'jumpKick')
  d.release(1);assert.deepEqual(g.f[side].hold,{})
 }
 {
  const {g,d,tap,step}=fresh()
  d.begin(1,side,'stick',0,.9);tap('k',side);step(2)
  assert.equal(g.f[side].action?.name,'low');d.clear()
 }
 {
  const {g,d,tap,step}=fresh()
  d.begin(3,side,'auto')
  for(let tick=0;tick<75&&!g.canLink(side);tick++)step(1)
  assert(g.canLink(side))
  const partner=g.bench[side].id
  tap('tag',side);d.release(3);step(300)
  assert.equal(g.f[side].id,partner)
  assert.equal(g.stats[side].max,1+Tide.recipe(id,partner).extra)
  links++
 }
 {
  const {g,d,step}=fresh()
  d.begin(4,side,'stick',.9,0);d.release(4);step(3);d.begin(5,side,'stick',.9,0)
  assert(g.f[side].dash>0);d.clear()
 }
 {
  const {g,d,step}=fresh(false)
  d.begin(1,side,'j');d.begin(2,side,'k');d.release(1);d.release(2);step(100)
  assert(g.logs.some(l=>l.i===side&&['special','ram'].includes(l.name)))
 }
}
{
 const {g,d,step}=start('tae','kai',true,'training')
 d.begin(1,0,'u');step(29);assert(g.f[0].charge>=21)
 d.release(1);step(2);assert(!g.f[0].hold.u)
 d.begin(2,1,'g');assert(!g.f[1].hold.g);d.clear()
}
console.log({touchCommands:hits,touchTagCombos:links,players:2,concurrentFingers:4})
