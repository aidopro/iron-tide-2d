const assert = require('node:assert/strict')
const fs = require('node:fs')
const { Tide } = require('./engine.cjs')
const read = path => fs.readFileSync(path, 'utf8')
const subfolder = new URL('https://example.invalid/games/iron-tide-2d/')
const page = read('dist/index.html')
const web = read('dist/' + page.match(/id="mainGame" src="([^"]+)"/)[1])
const file = read('dist/play/index.html')
const data = body => JSON.parse(body.split('const SRC=')[1].split(',ATLAS=')[0])
const urls = data(web)
const embedded = data(file)
const frames = JSON.parse(read('assets/frames.json'))
const count = Object.values(frames).reduce((n, list) => n + list.length, 0)
assert.equal(count, 888)
assert(embedded.miraV4.startsWith('data:image/webp;base64,'))
const preview43=new Set()
const newInk=new Set(),extraCels=new Set()
assert.equal(Tide.fighters.length, 8)
assert.equal(Object.keys(urls.sound).length,84)
for(const name of Tide.fighters) {
  const [width,height]=urls.dimensions[name]
  for (const [x,y,w,h] of frames[name]) {
    assert(x>=0 && y>=0 && w>0 && h>0 && x+w<=width && y+h<=height, name)
  }
  for(const move of Object.values(Tide.moves[name])) {
    for(const [,index] of move.poses) if(index>=240){assert(index<(name==='tae'?268:252));preview43.add(name+'/'+index)}else if(name==='mira'&&index>=144){assert(index<192);extraCels.add(index)}else if(index>=200&&name!=='mira'){assert(index<224);newInk.add(name+'/'+index)}else assert(frames[name][index], name+' / '+move.name)
  }
  for(let i=0; i<6; i++) assert(embedded.sound['v_'+name+i].startsWith('data:audio/'))
}
assert.equal(newInk.size,168);assert.equal(Object.keys(urls.ink41).length,7)
for(const k of Tide.fighters.slice(1))assert(embedded.ink41[k].startsWith('data:image/webp;base64,'))
assert(embedded.finish42.startsWith('data:image/webp;base64,'))
assert.equal(preview43.size,96)
assert.equal(Object.keys(urls.ink43).length,8)
for(const k of Tide.fighters)assert(embedded.ink43[k].startsWith('data:image/webp;base64,'))
const refs = [...Object.values(urls.ink43),urls.finish42,...Object.values(urls.ink41),urls.miraV4,urls.music, ...Object.values(urls.image), ...Object.values(urls.sound),
  ...Object.values(urls.small), ...Array.from(page.matchAll(/(?:src="|url\(")(\.\/[^"]+)"/g), x=>x[1])]
for(const ref of refs) {
  const absolute = new URL(ref, subfolder)
  assert(absolute.href.startsWith(subfolder.href),ref)
  assert(fs.statSync('dist/'+ref).size>0,ref)
}
for (const ref of [embedded.music,...Object.values(embedded.preview), ...Object.values(embedded.small),...Object.values(embedded.sound)]) {
  assert(ref.startsWith('data:') && ref.includes(';base64,'))
}
const manifest=JSON.parse(read('dist/manifest.webmanifest'))
assert.equal(manifest.display,'standalone')
assert.equal(new URL(manifest.start_url,subfolder).href,subfolder.href)
assert.equal(new URL(manifest.scope,subfolder).href,subfolder.href)
assert(page.includes('rel="manifest" href="./manifest.webmanifest"'))
for(const icon of manifest.icons){
 assert(new URL(icon.src,subfolder).href.startsWith(subfolder.href))
 assert(fs.statSync('dist/'+icon.src).size>0)
}
assert(!/<script[^>]*\bsrc=/.test(file))
assert.equal(Object.keys(embedded.image).length,0)
if(file!==read('index.html'))throw Error('Run npm run snapshot to refresh the offline game')
console.log('Verified',refs.length,'web resources,',count+extraCels.size+newInk.size+112,'frames, and the offline game.')
