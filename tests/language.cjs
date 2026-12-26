const fs=require('node:fs'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(file,'utf8')
const messages=JSON.parse(read('src/en.json'))
const make=new Function(read('src/language.js')+'\nreturn makeLanguage')()
let saved
const env={
 location:{href:'https://game.invalid/?moves=mira&show=super#room=abcdef'},
 navigator:{language:'ko-KR'},document:{documentElement:{}},
 localStorage:{getItem(){return saved},setItem(k,value){saved=value}},
 history:{state:{},replaceState(state,title,url){env.location.href=url}}
}
const lang=make(messages,env)
assert.equal(lang.en,false)
lang.toggle()
assert.equal(saved,'en')
assert.equal(env.location.href,'https://game.invalid/?moves=mira&show=super&lang=en#room=abcdef')
assert.equal(env.document.documentElement.lang,'en')
assert.equal(lang.tr('미라'),'Mira')
assert.equal(lang.tr('준결승 2경기'),'Semifinal 2')
assert.equal(lang.tr('결승'),'Final')
assert.equal(lang.tr('  설정  '),'  Settings  ')
assert.equal(lang.tr('RIFT-923A'),'RIFT-923A')
function fresh(search='',language='ko',storage=env.localStorage){
 return make(messages,{...env,localStorage:storage,location:{href:'https://game.invalid/'+search},navigator:{language}})
}
assert(fresh().en)
assert(!fresh('?lang=ko','en-US').en)
assert(!fresh('?lang=invalid','en-US').en)
const denied={getItem(){throw Error()},setItem(){throw Error()}}
assert(fresh('?lang=en','ko',denied).en)
assert(fresh('','en-US',denied).en)
assert(!fresh('','ko',denied).en)
const source=['fight','touch','moves'].map(n=>read('src/'+n+'.js')).join('\n;\n')
const {Tide,MoveBook,TouchDeck}=new Function('globalThis',source+'\n;return {Tide,MoveBook,TouchDeck}')({TideLang:lang})
const ko=/[가-힣]/u
let count=0,rows=0
for(const id of Tide.fighters){
 const c=Tide.cast[id]
 for(const text of [c.name,c.super,c.style,...Object.values(Tide.moves[id]).map(v=>v.name)]){
  if(typeof text==='string')assert.doesNotMatch(lang.tr(text),ko,id+' '+text)
 }
 for(const easy of [true,false]){
  const labels=TouchDeck.labels(easy,id)
  assert.doesNotMatch(JSON.stringify(labels),ko)
  assert.equal(new Set(Object.values(labels)).size,Object.keys(labels).length,id+' ambiguous touch keys')
  for(const device of ['p1','p2','pad']){
   const en=MoveBook.page(id,easy,device)
   assert.doesNotMatch(JSON.stringify(en),ko,id+' '+JSON.stringify(en).match(/.{0,6}[가-힣].{0,20}/u))
   assert.equal(en.sections[3].partner.length,8)
   assert.equal(en.sections.length,5)
   lang.toggle()
   const orig=MoveBook.page(id,easy,device)
   assert.equal(orig.name,c.name)
   assert.match(orig.plan,ko)
   const keys=page=>page.sections.flatMap(s=>s.items.map(m=>[m.key,m.route]))
   assert.deepEqual(keys(en),keys(orig))
   if(device!=='pad')assert.deepEqual(en.sections.flatMap(s=>s.items.map(m=>m.cmd.replace(' (hold)',' 길게').replace(' or Space',' 또는 Space'))),
    orig.sections.flatMap(s=>s.items.map(m=>m.cmd)))
   rows+=keys(en).length
   lang.toggle()
   count++
  }
 }
}
for(const path of ['dist/index.html','dist/play/index.html']){
 const page=read(path).split('<script>')[0].replace(/<style>[\s\S]+?<\/style>/g,'').replace(/<!--[\s\S]+?-->/g,'')
 for(const match of page.matchAll(/>([^<>]+)<|(?:aria-label|title|alt|placeholder)="([^"]+)"/g)){
  const key=(match[1]||match[2]||'').trim()
  if(ko.test(key))assert.doesNotMatch(lang.tr(key),ko,key)
 }
}
for(const file of fs.readdirSync('src').filter(k=>k.endsWith('.js'))){
 for(const m of read('src/'+file).matchAll(/\btr\((['"])([^'"]+?)\1\)/g)){
  if(ko.test(m[2]))assert.doesNotMatch(lang.tr(m[2]),ko,file+' '+m[2])
 }
}
console.log('Language preference, links, game and quick launch markup,',count,'move lists,',rows,'entries and both control schemes passed.')
