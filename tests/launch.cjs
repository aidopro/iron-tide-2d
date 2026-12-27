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
// All four seats share the same roster. A trade must update the eventual
// match, leave uninvolved fighters in place and never duplicate a fighter.
const lineup=new Function('Tide',fs.readFileSync('src/lobby.js','utf8')+';return Lineup')(Tide)
let lineupChecks=0
for(const seat of [0,1,2,3])for(const id of Tide.fighters){
 const ui={first:'mira',second:'kai',reserves:['sora','ryu'],mirror:false}
 const original=lineup.team(ui),expected=original.slice(),other=original.indexOf(id)
 expected[seat]=id
 if(other>=0)expected[other]=original[seat]
 lineup.assign(ui,seat,id)
 assert.deepEqual(lineup.team(ui),expected)
 const match=new Tide.Fight({mode:'cpu',tag:true,first:ui.first,second:ui.second,partners:ui.reserves,seed:19})
 assert.deepEqual(match.f.map(f=>f.id),expected.slice(0,2))
 assert.deepEqual(match.pair,expected.slice(2))
 for(const step of [-1,1]){
  const before=lineup.team(ui)[seat]
  lineup.next(ui,seat,step)
  assert.notEqual(lineup.team(ui)[seat],before)
  assert.equal(new Set(lineup.team(ui)).size,4)
 }
 lineupChecks++
}
console.log('Shared roster passed for',lineupChecks,'slot and fighter combinations, including active/partner trades.')
