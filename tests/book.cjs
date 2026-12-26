const assert=require('node:assert/strict')
const {Tide}=require('./engine.cjs'),fs=require('fs')
const data=new Function('Tide',fs.readFileSync('src/touch.js','utf8')+'\n;'+fs.readFileSync('src/moves.js','utf8')+'\n;return {MoveBook,TouchDeck}')(Tide)
const {MoveBook,TouchDeck}=data
if(process.argv.includes('--export')){
 console.log(JSON.stringify(Tide.fighters.map(id=>['p1','pad','p2'].map(type=>MoveBook.page(id,true,type)))))
 process.exit(0)
}
const src=fs.readFileSync('src/client.js','utf8')
const init=src.slice(src.indexOf('const dict='),src.indexOf('function register()'))
const ctl=new Function('game','easy',"const ui={easy},heldSources=new Map(),keysWaiting=[null,null],stopped=false,painter=true,waitForFight=null,document={activeElement:null},setupAudio=()=>{};"+init+';return {input,keysWaiting,down(k){keydown({code:k,preventDefault(){}})},up(k){input(k,0,null,false)}}')
const step=(g,n)=>{for(let k=0;k<n;k++)g.step()}
function seq(id,keys,easy=true,p=0,delay=7,dist=180){
const opp=id==='tae'?'mira':'tae',g=new Tide.Fight({first:p?opp:id,second:p?id:opp,mode:'local',easy})
step(g,108);g.f[0].x=-dist/2;g.f[1].x=dist/2;g.f[p].meter=100
const c=ctl(g,easy)
for(let s of keys.split(' ')){
 const ks=s.split('+').map(k=>/^[A-Z]$/.test(k)?'Key'+k:/^\d$/.test(k)?'Digit'+k:({'←':'ArrowLeft','→':'ArrowRight','↑':'ArrowUp','↓':'ArrowDown'}[k]||k))
 for(let k of ks)c.down(k)
 for(let k of ks.reverse())c.up(k)
 step(g,delay)
}
step(g,140)
return [g.logs.filter(z=>z.what==='move').map(z=>z.name).join('/'),g.logs.filter(z=>z.what==='hit').map(z=>z.name).join('/')]
}
let count=0,paths=0
for(const id of Tide.fighters) for(const easy of [true,false]) for(const side of [0,1]){
 const p=MoveBook.page(id,easy,side?'p2':'p1'),touch=MoveBook.page(id,easy,'pad')
 const [art,base,combo,team]=p.sections
 assert.equal(team.partner.length,8)
 assert.equal(base.items.length,8)
 const label=TouchDeck.labels(easy,id)
 const map={...Object.fromEntries(Object.entries(label).map(([key,name])=>[name,MoveBook.keys(id,easy,side?'p2':'p1')[key]])),앞:side?'←':'D',뒤:side?'→':'A',점프:side?'↑':'W',아래:side?'↓':'S',가드:side?'/':'G',태그:side?'0':'Q'}
 if(!easy) map[label.auto]+=' ×2'
 for(const [i,sect] of [art,base,combo].entries()) for(const [j,item] of sect.items.entries()){
  const ctx=[id,easy?'easy':'classic',side,item.name,item.cmd].join(' ')
  assert(item.name&&item.note&&item.cmd,ctx)
  const equivalent=touch.sections[i].items[j].cmd.split(' → ').map(part=>part.split('+').map(tok=>tok.endsWith(' 길게')?map[tok.split(' ')[0]]+' 길게':map[tok]).join('+')).join(' → ')
  assert.equal(equivalent,item.cmd,ctx+' touch labels')
  if(['counter','ram'].includes(item.key))continue
  const code=item.cmd.split(' → ').join(' ').replace(/(\S+) ×2/,'$1 $1')
  const [moves,hits]=seq(id,code,easy,side)
  if(item.route){
   assert.equal(moves,item.route.join('/'),ctx)
   assert.equal(hits.split('/').at(-1),item.route.at(-1),ctx+' contact')
   paths++
  }else if(item.key==='ten1')assert.equal(hits.split('/').length,10,ctx)
  else assert.equal(moves.split('/')[0],item.key,ctx+' startup')
  count++
 }
}
console.log('Book',count,'inputs and touch labels including',paths,'combo paths with last hits')
// Conditional inputs have to land in a valid guard or charge window.
for(const easy of [true,false])for(const p of [0,1]){
 for(const id of ['ren','tae']){
  const g=new Tide.Fight({first:p?'mira':id,second:p?id:'mira',mode:'local',easy})
  step(g,108);g.f[0].x=-96;g.f[1].x=96
  const c=ctl(g,easy),key=MoveBook.keys(id,easy,p?'p2':'p1')
  const phys=x=>x==='/'?'Slash':(/^\d$/.test(x)?'Digit':'Key')+x
  if(id==='ren'){
   g.key(1-p,'j',true);step(g,3)
   c.down(phys(key.g));step(g,4)
   assert(g.f[p].guardWindow>0)
   c.up(phys(key.g));c.down(phys(key.n));c.up(phys(key.n))
  }else{
   c.down(phys(key.u));step(g,23);assert(g.f[p].charge>=21);c.up(phys(key.u))
  }
  step(g,65)
  assert(g.logs.some(l=>l.i===p&&l.what==='hit'&&l.name===(id==='ren'?'counter':'ram')),id+' timed attack')
 }
}
console.log('Confirmed perfect guard and charged specials on both sides in both control profiles.')
