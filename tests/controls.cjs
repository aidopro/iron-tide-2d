const assert=require('node:assert/strict'),{Tide}=require('./engine.cjs'),fs=require('fs')
const src=fs.readFileSync('src/client.js','utf8')
const init=src.slice(src.indexOf('const dict='),src.indexOf('function register()'))
const ctl=new Function('game','easy',"const ui={easy},heldSources=new Map(),keysWaiting=[null,null],stopped=false,painter=true,waitForFight=null,document={activeElement:null},setupAudio=()=>{};"+init+';return {input,keysWaiting,press(k){keydown({code:k,preventDefault(){}});input(k,0,null,false)}}')
let cases=0,superCount=0,rounds=0,dirCount=0
const step=(g,t)=>{for(let j=0;j<t;j++)g.step()}
for(const id of Object.keys(Tide.cast)){
 const other=id==='tae'?'mira':'tae'
 for(let i of [0,1])for(let type of ['punch','kick','chain','low','ten','super','guard','projectile','too far','block','classic','classicChords']){
  for(let pass=0;pass<3;pass++){
   const local=new Tide.Fight({mode:'local',first:i?other:id,second:i?id:other,easy:!type.startsWith('classic')})
   step(local,108)
   const input=ctl(local,local.opts.easy),f=local.f[i],op=local.f[1-i],pre=i?(pass===1?'Numpad':'Digit'):'Key'
   const key=(k,d)=>input.press(pre+(i?d:k))
   f.meter=100
   if(!['too far','projectile'].includes(type)){local.f[0].x=-113;local.f[1].x=113}
   local.events=[]
   if(type==='classicChords') {input.input('a',i,'j',true);input.input('b',i,'k',true)}
   if(type==='classic')key('K',2)
   if(type==='punch')key('J',1)
   if(type==='low')local.key(i,'d')
   if(type==='kick'||type==='low')key('K',2)
   if(type==='chain'){key('J',1);step(local,pass*6+2);key('J',1);step(local,pass*6+2);key('K',2)}
   if(type==='guard'){const k=i?'Slash':'Space';input.input(k,i,'g',true);local.key(1-i,'j')}
   if(type==='block')local.key(1-i,'g')
   if(['ten','too far','block'].includes(type))key('L',3)
   if(type==='super')key('I',6)
   if(type==='projectile')key('Y',4)
   if(!type.startsWith('classic'))assert(!input.keysWaiting[i])
   step(local,254)
   const log=local.logs.filter(z=>z.what==='move'&&z.i===i),msg=[id,i,type,pass,log.map(s=>s.name)].join('/')
   if(type==='chain')assert.equal(local.stats[i].max,3,msg)
   if(type==='punch')assert.equal(log[0].name,'jab',msg)
   if(type==='kick')assert.equal(log[0].name,'high',msg)
   if(type==='low')assert.equal(log[0].name,'low',msg)
   if(type==='classic')assert.equal(log[0].name,'cross',msg)
   if(type==='classicChords')assert(['ram','special'].includes(log[0].name),msg)
   if(type==='projectile'){assert.equal(log[0].name,'range');assert(local.events.some(([s])=>s==='cast_'+id));assert(local.events.some(([s])=>s==='v_'+id+3))}
   if(type==='guard'||type==='block'){assert.equal(local.stats[type==='guard'?i:1-i].blocks,1,msg);assert(!local.events.some(x=>x[0].startsWith('combo')),msg)}
   if(type==='too far'){assert.equal(log.length,0);assert.equal(f.call,'조금 더 가까이')}
   if(type==='ten'){
    assert.equal(local.stats[i].max,10,msg)
    assert.deepEqual(local.events.map(x=>x[0]).filter(x=>x.startsWith('combo')),Array.from({length:10},(_,j)=>'combo'+(j+1)),msg)
    assert(local.events.some(([s])=>s==='v_'+id+5))
   }
   if(type==='super'){
    assert.equal(local.stats[i].max,Tide.moves[id].super.hits.length,msg)
    for(const snd of ['combo10','v_'+id+4,'v_'+id+5])assert(local.events.some(([s])=>s===snd),snd+' '+msg)
   }
   for(let [name] of local.events)assert(fs.existsSync('assets/sound/'+name+'.wav'),name)
   cases++
  }
 }
 for(const other of Object.keys(Tide.cast))if(other!==id)for(let seed=1;seed<=12;seed++){
  const g=new Tide.Fight({mode:'director',first:id,second:other,seed,level:seed%3})
  while(g.phase!=='result'&&g.tick<16500){g.step();g.events.length=0}
  assert.equal(g.phase,'result');assert.equal(g.wins[g.winner],2);dirCount++;rounds+=g.round;superCount+=g.logs.filter(z=>z.what==='super').length
 }
}
console.log({inputCases:cases,director:dirCount,rounds,superCount})
