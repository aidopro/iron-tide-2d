import {handleWorld} from '../server/world.mjs'
import {testDB} from './local-db.cjs'
import assert from 'node:assert/strict'
const db=testDB(),site='https://example.invalid'
let clock=Date.now()
const id=()=>crypto.randomUUID().replaceAll('-','')
const call=async(guest,op,data={},extra={})=>{
 const req=new Request(site+'/api/world',{method:'POST',headers:{'Content-Type':'application/json',origin:site,...extra},body:JSON.stringify({guest,op,...data})})
 const res=await handleWorld(req,db,clock)
 const a=await res.json()
 if(a.error==='RETRY')throw Error('Database request failed')
 return a
}
const [a,b,c,d,e]=Array.from({length:5},id),profile=x=>call(x,'profile')
const [pa,pb,pc]=await Promise.all([a,b,c].map(profile))
assert.equal(pa.me.rating,1000)
assert.deepEqual(pa.ranks,[])
assert.notEqual(pa.me.alias,pb.me.alias)
assert.equal(pa.me.alias,(await profile(a)).me.alias)
assert.equal((await call(c,'profile',{}, {origin:'https://other.invalid'})).error,'DENIED')
const account=()=>call(id(),'profile',{}, {'oai-authenticated-user-id':'test-id'})
assert.equal((await account()).me.alias,(await account()).me.alias)
const find=(x,ticket,hero='mira')=>call(x,'find',{ticket,hero})
assert.equal((await find(a,id(),'ryu')).error,'LOCKED')
let ta=id(),tb=id(),tc=id()
assert.equal((await find(a,ta)).match,null)
assert.equal((await find(a,id())).error,'BUSY')
await call(a,'cancel',{ticket:ta})
assert.equal((await find(a,ta)).error,'BUSY')
ta=id()
await find(c,tc)
clock+=14000
assert.equal((await find(a,ta)).match,null)
let m=(await find(b,tb,'kai')).match
assert.equal(m.side,1)
assert.equal(m.hero0,'mira')
assert.equal(m.name0,pa.me.alias)
assert.equal((await find(a,ta)).match.id,m.id)
assert.equal((await find(c,tc)).match,null)
assert(!JSON.stringify(m).includes(ta))
let seq=0
const sync=(u,ticket,side,hero,result='',over={},room=m.id)=>call(u,'sync',{ticket,room,side,packet:{v:2,rules:5,team:[hero],seq:++seq,at:result?900:1,seen:result?900:0,epoch:1,want:1,loaded:true,edges:[],sent:0,echo:0,result,...over}})
assert.equal((await sync(b,ta,0,'mira')).error,'CLOSED')
assert.equal((await sync(a,ta,0,'ryu')).error,'CLOSED')
assert.equal((await sync(a,ta,0,'mira','',{edges:[[10,'z']]})).error,'DATA')
assert.equal((await sync(a,ta,0,'mira')).packet,null)
assert.equal((await sync(b,tb,1,'kai')).packet.team[0],'mira')
const won='0/2/1/44/0/5/2',lost='1/1/2/0/44/2/5'
clock+=17200
assert.equal((await sync(a,ta,0,'mira',won)).receipt,null)
const completed=await Promise.all([sync(a,ta,0,'mira',won),sync(b,tb,1,'kai',won),sync(b,tb,1,'kai',won)])
const after=await sync(a,ta,0,'mira',won)
assert.equal(after.receipt.delta,16)
assert.equal((await sync(b,tb,1,'kai',won)).receipt.delta,-16)
const results=await profile(a)
assert.equal(results.me.wins,1)
assert.equal(results.me.place,1)
assert.equal(results.ranks.length,2)
assert.equal(results.history[0].rival,pb.me.alias)
assert.equal(results.history[0].rating,1016)
assert(!(JSON.stringify(results).includes(ta)||JSON.stringify(results).includes(tb)))
assert.equal((await profile(b)).me.losses,1)
assert.equal((await profile(c)).history.length,0)
await call(c,'cancel',{ticket:tc})
ta=id();tb=id()
assert.equal((await find(a,ta,'sora')).match,null)
m=(await find(b,tb,'kai')).match
clock+=18000
await sync(a,ta,0,'sora',won)
assert.equal((await sync(b,tb,1,'kai',lost)).error,'MISMATCH')
assert.equal((await profile(b)).me.losses,1)
await Promise.all([d,e].map(profile))
const [td,te]=[id(),id()]
await find(c,tc=id())
const pairs=await Promise.all([find(d,td),find(e,te)])
assert.equal(pairs.filter(p=>p.match).length,1)
const paired=pairs.find(x=>x.match).match
const left=await find(c,tc)
assert.equal(paired.id,left.match.id)
await call(c,'cancel',{ticket:tc})
assert.equal(db.raw.prepare('select count(*) n from league_games where state=0').get().n,0)
console.log('Ranked queue, isolation, unlocks, profile restore, double claim, expiry, cancellation, conflicting and repeated results passed.')


const {default:worker}=await import('../server/index.mjs')
const guestOnSelfHost=async guest=>{
 const req=new Request(site+'/api/world',{method:'POST',
   headers:{'Content-Type':'application/json',origin:site,'oai-authenticated-user-id':'ignored'},
   body:JSON.stringify({op:'profile',guest})})
 return (await (await worker.fetch(req,{DB:db})).json()).me.alias
}
assert.notEqual(await guestOnSelfHost(a),await guestOnSelfHost(b))
assert.equal(await guestOnSelfHost(a),pa.me.alias)
console.log('Portable server isolates guest records.')
