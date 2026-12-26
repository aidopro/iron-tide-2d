const assert=require('node:assert/strict'),fs=require('node:fs')
const {Tide}=require('./engine.cjs')
const logic=['room','launch'].map(n=>fs.readFileSync('src/'+n+'.js','utf8')).join('\n;\n')
const L=new Function(logic+';return TideLaunch')()
const here=new URL('https://aidopro.github.io/iron-tide-2d/')
const home='https://iron-tide-2d.aidopro.chatgpt.site'
assert(L.isPages(here))
assert(!L.isPages(new URL(home)))
assert(!L.isPages(new URL('https://examplegithub.io')))
let checks=0
for(const lang of ['en','ko'])for(const format of ['single','tag'])for(const first of Tide.fighters){
 const [second,a,b]=Tide.fighters.filter(k=>k!==first)
 const source={first,second,format,reserves:[a,b]}
 const friend=new URL(L.destination('friends',source,lang))
 const state={first:'mira',second:'kai',format:'single',reserves:['sora','ryu']}
 assert.equal(friend.origin,home)
 assert.equal(friend.searchParams.get('lang'),lang)
 assert(L.apply(friend,state,Tide.fighters))
 assert.deepEqual(source,state)
 const ranked=new URL(L.destination('world',source,lang))
 assert.equal(ranked.searchParams.get('league'),'1')
 assert.equal(ranked.searchParams.get('lang'),lang)
 const rankState={first:'mira',second:'kai'}
 assert(!L.apply(ranked,rankState,Tide.fighters))
 assert.equal(rankState.first,first)
 assert.notEqual(rankState.first,rankState.second)
 const invite=new URL(L.destination('friends',source,lang,'a'.repeat(32)))
 assert.equal(invite.hash,'#room='+'a'.repeat(32))
 assert.equal(invite.searchParams.has('friends'),false)
 assert(!L.apply(invite,state,Tide.fighters))
 checks++
}
const bad={first:'mira',second:'kai'}
assert(!L.apply(new URL(home+'/?friends=invalid&lead=unknown&mates=wrong'),bad,Tide.fighters))
assert.deepEqual(bad,{first:'mira',second:'kai'})
console.log('GitHub Pages and online lobby handoff passed for',checks,'language, fighter and format combinations.')
