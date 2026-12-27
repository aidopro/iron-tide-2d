const fs=require('fs'),{createHash}=require('node:crypto')
const read=f=>fs.readFileSync(f,'utf8'),out='dist',dir='assets/small/',audio='assets/sound/'
const all=['mira','kai','ren','tae','sora','noa','zin','ryu'],decor=['stage','renStage','kaiStage','taeStage',...all.slice(4).map(id=>id+'Stage'),...all.map(k=>k+'Face')]
const staticDir=out+'/data/'
// Remove only bundles created by an earlier local build.
if (fs.existsSync(out)) for (const file of fs.readdirSync(out)) {
 if (/^(tide|start)-[0-9a-f]{10}\.js$/.test(file)) fs.unlinkSync(out+'/'+file)
}
fs.mkdirSync(out+'/play',{recursive:true})
fs.mkdirSync(staticDir,{recursive:true})
const inline=(file,type)=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64')
const deployFile=(name,buf)=>{fs.writeFileSync(out+'/'+name,buf);return './'+name}
const deployJS=(name,src)=>{
 const hash=createHash('sha256').update(src).digest('hex').slice(0,10)
 return deployFile(name+'-'+hash+'.js',src)
}
const audioList=fs.readdirSync(audio).filter(k=>k.endsWith('.wav')).sort()
const dictionary=JSON.stringify(JSON.parse(read('src/en.json'))).replace(/</g,'\\u003c')
const locale=read('src/language.js')+'\nwindow.TideLang=makeLanguage('+dictionary+',window)\nwindow.TideLang.init()'
new Function(locale)
const header=read('src/index.html').replace('@LOBBYCSS@',()=>read('src/lobby.css')).replace('@LOBBYHTML@',()=>read('src/lobby.html')).replace('@LANGCSS@',()=>read('src/language.css')).replace('@LANGUAGE@',()=>'<script>\n'+locale+'\n</script>').replace('@WORLDCSS@',()=>read('src/world.css')).replace('@WORLDHTML@',()=>read('src/world.html')).replace('@MOVES@',()=>read('src/moves.css'))
const licenses=['font','blackhan'].map(n=>read('assets/fonts/'+n+'-LICENSE.txt')).join('\n\n').replace(/-->/g,'–>')
const watch=read('src/watch.js')
const dims=JSON.parse(read('assets/dimensions.json'))
const core="const tr=TideLang.tr,hitCount=(n,unit)=>TideLang.en?n+(n===1?' hit':' hits'):n+unit\n"+['fight','draw','touch','moves','move-panel','duel','room','launch','friends','world','lobby','client'].map(k=>read('src/'+k+'.js')).join('\n;\n')
const entry=(src)=>"(()=>{'use strict'\nconst SRC="+JSON.stringify(src)+",ATLAS="+read('assets/frames.json')+",TAPE="+read('assets/tape.json')+';\n'+core+'\n})()'
const safe='dist/play/index.html'
const link='<a class="featured" href="./play/" id="rescue">간편 실행</a>'
const alt='https://iron-tide-2d.aidopro.chatgpt.site/'
const icons=[180,192,512].map(size=>({src:deployFile('data/icon-'+size+'.png',fs.readFileSync('assets/icons/icon-'+size+'.png')),sizes:size+'x'+size,type:'image/png'}))
const manifest={
 name:'IRON TIDE 2D',short_name:'IRON TIDE',lang:'ko',
 id:'./',start_url:'./',scope:'./',display:'standalone',orientation:'any',
 background_color:'#0d0a17',theme_color:'#0d0a17',icons
}
const manifestUrl=deployFile('manifest.webmanifest',JSON.stringify(manifest,null,2))
const webApp='<link rel="manifest" href="'+manifestUrl+'">\n<link rel="apple-touch-icon" href="'+icons[0].src+'">'
for(let off of [false,true]){
 const src={image:{},sound:{},small:{},preview:{},dimensions:dims}
 const fonts=['type','hangul'].map(k=>off?inline('assets/fonts/'+k+'.woff2','font/woff2'):deployFile('data/'+k+'.woff2',fs.readFileSync('assets/fonts/'+k+'.woff2')))
 for(let k of decor){
  src.preview[k]=inline(dir+k+'.jpg','image/jpeg')
  if(!off)src.image[k]=deployFile('data/'+k+'.webp',fs.readFileSync('assets/'+(k.endsWith('Face')?'portraits/':'stage/')+k+'.webp'))
 }
 for(let k of all){
  if(!off)src.image[k]=deployFile('data/'+k+'-36-pc.webp',fs.readFileSync('assets/fighters/'+k+'-pc.webp'))
  src.small[k]=off?inline(dir+k+'-base.webp','image/webp'):deployFile('data/'+k+'-36-mini.png',fs.readFileSync(dir+k+'.png'))
 }
 for(const name of audioList){
  const n=name.slice(0,-4)
  src.sound[n]=off?inline(dir+'sound/'+n+'.mp3','audio/mpeg'):deployFile('data/'+(/^v_(sora|noa|zin|ryu)/.test(name)?'v36-':'')+name,fs.readFileSync(audio+name))
 }
 src.music=off?inline(dir+'music.mp3','audio/mpeg'):deployFile('data/music.mp3',fs.readFileSync('assets/music.mp3'))
 const inkFile='assets/fighters/mira-v4.webp',raw=fs.readFileSync(inkFile)
 const hash=createHash('sha256').update(raw).digest('hex').slice(0,10)
 src.miraV4=off?inline(inkFile,'image/webp'):deployFile('data/mira-v4-'+hash+'.webp',raw)
 src.ink41={}
 for(const k of all.slice(1)){
  const file='assets/fighters/'+k+'-v41.webp',raw=fs.readFileSync(file)
  const hash=createHash('sha256').update(raw).digest('hex').slice(0,10)
  src.ink41[k]=off?inline('assets/small/'+k+'-v41.webp','image/webp'):deployFile('data/'+k+'-v41-'+hash+'.webp',raw)
 }
 src.ink43={}
 for(const id of all){
  const name=id+'-v43.webp',raw=fs.readFileSync('assets/fighters/'+name)
  const hash=createHash('sha256').update(raw).digest('hex').slice(0,10)
  src.ink43[id]=off?inline(dir+name,'image/webp'):deployFile('data/'+id+'-v43-'+hash+'.webp',raw)
 }
 const page42='assets/fighters/finish42.webp'
 src.finish42=off?inline(page42,'image/webp'):deployFile('data/finish42.webp',fs.readFileSync(page42))
 const bundle=entry(src)
 new Function(bundle);new Function(watch)
 const loader=off?'<script>\n'+watch.replace('다시 시도하거나 간편 실행을 이용하세요.', '파일을 내려받아 Chrome 또는 Edge로 열어 주세요.')+'</script>\n<script id="mainGame">\n'+bundle+'</script>':
  '<script async src="'+deployJS('start',watch)+'"></script>\n<script id="mainGame" src="'+deployJS('tide',bundle)+'" defer></script>'
 const html=header.replace('@WEB_APP@',off?'':webApp).replace('@TYPE@',()=>fonts[0]).replace('@KOREAN@',()=>fonts[1]).replace('@START@',()=>loader).replace('@INITIAL@',off?'실행되지 않으면 파일을 저장하고 Chrome 또는 Edge에서 열어 주세요.':'시작되지 않으면 아래 간편 실행을 눌러 주세요.').replace('@RESCUE@',off?'<a href="'+alt+'" id="rescue">웹 버전 열기</a>':link)
 .replace('<nav>',off?'<nav>':'<nav><a href="./play/" id="simple" style="color:#ffdc80;text-decoration:none;padding:2px 6px">간편 실행</a>')
 .replace('</head>',()=>'<!--\n'+licenses+'\n-->\n</head>')
 .replace('2D V4.4  •',off?'2D V4.4 간편 실행  •':'2D V4.4  •')
 if(off)deployFile('play/index.html',html)
 else deployFile('index.html',html)
 console.log(off?safe:'Web',Buffer.byteLength(html),Buffer.byteLength(bundle))
}
if (process.argv.includes('--snapshot')) fs.copyFileSync(safe,'index.html')
