const by=id=>document.getElementById(id),canvas=by('fight'),ctx=canvas.getContext('2d',{alpha:false}),screenEl=by('screen')
const ui={format:'tag',mirror:false,reserves:['mira','ryu'],cup:null,easy:true,voices:true,director:false,speed:1,mode:'cpu',first:'sora',second:'zin',theme:0,pressed:'',reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,level:1,t:0,guide:'ren',muted:false,quiet:matchMedia('(prefers-reduced-motion: reduce)').matches,pause:false,book:false,demo:false}
let game=null,painter=null,ptr=0,stamp=0,delta=0,buttonCache='',padPref=matchMedia('(any-pointer: coarse)').matches||navigator.maxTouchPoints>0
const roster=Tide.fighters
try{
 const opt=JSON.parse(localStorage.getItem('tide3.prefs')||'{}')
 if([0,1,2].includes(opt.theme))ui.theme=opt.theme
 for(const k of ['reduced','quiet','muted','voices','easy'])if(typeof opt[k]==='boolean')ui[k]=opt[k]
}catch{}
function prefs(){try{const {theme,quiet,reduced,muted,voices,easy}=ui;localStorage.setItem('tide3.prefs',JSON.stringify({theme,quiet,reduced,muted,voices,easy}))}catch{}}
const names={single:'일반전',tag:'태그전',cup:'8강 태그 토너먼트',mirror:'분신 태그 전환',swap:'태그 파트너 바꾸기',tag0:'1P 태그 Q',tag1:'2P 태그 0',next:'다음 경기',director:'감독 모드',speed:'관전 속도',voices:'캐릭터 음성',easy:'간편 조작과 기존 조작 전환',ren:'렌',tae:'태',vs_ren:'상대 렌',vs_tae:'상대 태',vs_kai:'상대 카이',vs_mira:'상대 미라',settings:'설정',skin0:'아케이드',skin1:'네온',skin2:'수묵',effects:'타격 효과 강도',quiet:'화면 흔들림',distance:'연습 거리 변경',start:'대전 시작',demo:'시범 대전',mira:'미라',kai:'카이',cpu:'CPU 대전',local:'2인 대전',training:'연습',level:'난이도',guide:'조작과 기술표',mute:'소리 전환',pause:'일시정지 및 설정',dummy:'연습 상대 바꾸기',reset:'초기화',title:'캐릭터 선택',back:'닫기',again:'다시 대전',resume:'계속하기'}
for(let id of roster){names[id]=Tide.cast[id].name;names['vs_'+id]='상대 '+Tide.cast[id].name}
names.partner0='1P 동료 변경';names.partner1='상대 동료 변경'
const img={},heldSources=new Map(),keysWaiting=[null,null],pads=new Map(),sfx={}
let ac,master,tune,audioOff=false
let waitForFight=null,attempt=0,stopped=false
const audioFiles=Object.keys(SRC.sound).sort((a,b)=>Number(!['round1','start','snap'].includes(a))-Number(!['round1','start','snap'].includes(b)))
// Audio decoding is optional and never participates in the boot promise.
function soundBytes(url){
 if(url.indexOf('data:')===0){
  const s=atob(url.slice(url.indexOf(',')+1)),bytes=new Uint8Array(s.length)
  for(let i=0;i<s.length;i++)bytes[i]=s.charCodeAt(i)
  return Promise.resolve(bytes.buffer)
 }
 return fetch(url).then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()})
}
function setupAudio(){
 if(audioOff||ui.muted)return
 try{
  if(!ac){
   const AC=window.AudioContext||window.webkitAudioContext
   if(!AC){audioOff=true;return}
   try{ac=new AC({latencyHint:'interactive'})}catch(e){ac=new AC()}
   const comp=ac.createDynamicsCompressor()
   comp.threshold.value=-6;comp.knee.value=5;comp.ratio.value=4;comp.attack.value=.002;comp.release.value=.12
   master=ac.createGain();master.connect(comp).connect(ac.destination)
   for(const n of audioFiles)Promise.resolve().then(()=>soundBytes(SRC.sound[n])).then(raw=>{
    const p=ac.decodeAudioData(raw,b=>{sfx[n]=b},()=>{})
    if(p&&p.catch)p.catch(()=>{})
   }).catch(()=>{})
   try{
    tune=new Audio(SRC.music);tune.loop=true;tune.volume=.16;tune.preload='auto'
    try{const m=ac.createMediaElementSource(tune),gain=ac.createGain();tune.volume=1;gain.gain.value=.16;m.connect(gain).connect(master)}catch(e){}
   }catch(e){tune=null}
  }
  if(ac.state==='suspended'||ac.state==='interrupted'){
   const r=ac.resume();if(r&&r.catch)r.catch(()=>{})
  }
 }catch(e){audioOff=true}
}
function audioState(reset=false){
 try{
  if(master)master.gain.value=ui.muted?0:1
  if(!tune||audioOff)return
  if(reset){try{tune.currentTime=0}catch(e){}}
  if(!game||ui.muted||ui.pause||ui.book||waitForFight||document.hidden||game.phase==='result')tune.pause()
  else if(tune.paused){const p=tune.play();if(p&&p.catch)p.catch(()=>{})}
 }catch(e){}
}
function sound(n,gain=1,rate=1,delay=0){
 if(audioOff||!ac||ui.muted||!sfx[n]||(!ui.voices&&n.startsWith('v_')))return
 try{
  let src=ac.createBufferSource(),vol=ac.createGain()
  src.buffer=sfx[n];src.playbackRate.value=rate;vol.gain.value=gain;src.connect(vol).connect(master);src.start(ac.currentTime+delay)
 }catch(e){}
}
function playEvents(events){
 for(const a of events.splice(0)){
  if(!sfx[a[0]]&&a[0].startsWith('round')){
   const match=game;setTimeout(()=>{if(game===match&&!ui.pause)sound(...a)},115)
  }else sound(...a)
 }
}
function updateLayout(){
 const portrait=matchMedia('(orientation:portrait)').matches
 const pad=!!(padPref&&game&&!ui.demo&&!ui.director&&game.phase!=='result'&&!ui.pause&&!ui.book)
 document.body.classList.toggle('touching',pad)
 const who=game?.f[0].id||ui.first
 document.body.dataset.tag=game?.tag?'yes':'no'
 by('padTag').hidden=!game?.tag
 document.body.dataset.fighter=who
 document.body.dataset.rival=game?.f[1].id||ui.second
 document.body.dataset.easy=ui.easy?'yes':'no'
 by('brief').textContent=ui.director?'감독 모드   ·   클릭으로 관전 속도 변경   ·   ESC 설정':ui.easy?'J 주먹   K 발차기   L 10연타   Y 원거리   I 필살기   SPACE 가드   ·   ESC 기술표':'기존 조작   ·   ESC 설정에서 조작과 기술표 보기'
 if(game?.tag&&ui.easy&&!ui.director)by('brief').textContent='Q 태그   L 연타 중 Q 합동기   J 주먹   K 발차기   SPACE 가드   ·   ESC 기술표'
 by('assist').textContent=ui.easy?'10연타':'연속기 ×2'
 document.body.dataset.theme=ui.theme
 document.body.dataset.motion=ui.quiet?'off':'on'
 document.body.classList.toggle('kai',who==='kai')
 by('pad').hidden=!pad
 by('mobileStart').hidden=!portrait||!!game&&(!ui.cup||game.phase!=='result')||ui.book||ui.pause
 const label={
  mira:{j:'손날',k:'쌍장',n:'쓸기',m:'풍차',t:'이탈',y:'월광륜',u:'낙뢰'},
  kai:{j:'몸통',k:'강타',n:'진각',m:'비룡각',t:'화산진',y:'용맥파',u:'돌파'},
  ren:{j:'학익수',k:'승천장',n:'청류각',m:'백학각',t:'빙경진',y:'빙정',u:'유수장'},
  sora:{j:'지르기',k:'뒤손',n:'쓸기',m:'돌려차기',t:'구름',y:'청람각',u:'비연'},
  noa:{j:'팔마',k:'뒤손',n:'하단',m:'반달',t:'징가',y:'물결',u:'황혼'},
  zin:{j:'잽',k:'어퍼',n:'하단',m:'하이킥',t:'더킹',y:'소닉',u:'러시'},
  ryu:{j:'수리검',k:'암습',n:'하단',m:'낙월각',t:'안개',y:'쌍월륜',u:'그림자'},
  tae:{j:'호포권',k:'산악추',n:'철퇴각',m:'파성퇴',t:'잡기',y:'파암탄',u:'철산고'}
 }
 canvas.setAttribute('aria-label',names[who]+' 대 '+names[game?.f[1].id||ui.second]+' 2D 대전')
 for(const [id,txt] of Object.entries(ui.easy?{j:'주먹',k:'발차기',n:'하단',m:'강펀치',y:'원거리',u:'특수',t:'고유기'}:label[who])){
  const el=by('pad'+id);el.textContent=txt;el.setAttribute('aria-label',txt+' '+id.toUpperCase())
 }
 by('mobileStart').textContent=ui.cup?.done?'새 토너먼트':ui.cup?ui.cup.label+(ui.cup.watch?' 관전':' 시작'):ui.format==='cup'?'대진표 보기':ui.mode==='training'?'연습 시작':ui.format==='tag'?'태그 대전 시작':'대전 시작'
 by('tip').hidden=!portrait||ui.book||ui.pause||!!game&&(!pad||game.phase==='result')
 const touch=by('touchDraft')
 touch.hidden=!!ui.cup||!portrait||!!game||ui.book||ui.pause
 if(!touch.hidden){
  const pair=[ui.first,ui.second],group=pair.concat(ui.mirror?pair:Tide.partners(...pair,ui.reserves))
  touch.querySelectorAll('button').forEach((b,n)=>{
   const c=Tide.cast[group[n]]
   b.hidden=n>1&&ui.format==='single'
   b.querySelector('b').textContent=c.name+(ui.mirror&&n>1?' Ⅱ':'')
   b.style.setProperty('--accent',c.col)
  })
 }
 by('mobileOptions').hidden=!!ui.cup||!portrait||!!game||ui.book||ui.pause
 for(const b of by('mobileOptions').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.ui===ui.mode||b.dataset.ui===ui.format))
 by('tip').textContent=ui.cup&&!game?'8팀 태그전  ·  매 경기 두 라운드를 먼저 이기면 승리합니다.':game?(game.opts.mode==='local'?'2인 대전은 외부 키보드가 필요합니다.':game.tag?'10연타 도중 태그 버튼을 누르면 합동 필살기가 나갑니다.':ui.easy?'근접에서 10연타 한 번  ·  기력 100에서 필살기':'근접에서 연속기 두 번  ·  기력 100에서 필살기'):ui.format!=='single'?'이름을 눌러 선수와 동료를 바꾸세요. 콤보 중 태그하면 합동기!':'이름을 눌러 선수를 바꾸세요. 가로 화면을 권장합니다.'
 by('sound').textContent=ui.muted?'소리 끔':'소리 켬'
 by('fx').textContent=ui.quiet?'흔들림 끔':'흔들림 켬'
 by('padBtn').textContent=padPref?'키보드':'터치'
 by('pause').hidden=(game&&game.phase)==='result'
 by('pause').textContent=ui.book?'설정으로':ui.pause?(game?'계속하기':'닫기'):'설정'
 by('wide').hidden=!document.fullscreenEnabled
 by('wide').textContent=document.fullscreenElement?'창 모드':'전체 화면'
 let css=getComputedStyle(screenEl),vw=screenEl.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight)
 let vh=screenEl.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)
 for(let n of ['bar','pad','tip','mobileStart','mobileOptions','touchDraft'])if(!by(n).hidden){
  const el=by(n),sty=getComputedStyle(el)
  vh-=el.getBoundingClientRect().height+(parseFloat(sty.marginTop)||0)+(parseFloat(sty.marginBottom)||0)
 }
 const dw=Math.max(80,Math.min(vw,vh*16/9))
 screenEl.style.setProperty('--dw',dw+'px');screenEl.style.setProperty('--dh',dw*9/16+'px')
}
function targets(){
 const bs=painter.buttons(),hash=ui.mode+ui.format+(ui.cup?ui.cup.label+ui.cup.done:'')+':'+bs.map(o=>[o.id,o.x,o.y,o.w,o.h].join('/')).join('-')
 if(hash===buttonCache)return
 buttonCache=hash
 const root=by('targets');root.textContent=''
 for(const b of bs){
  const el=document.createElement('button');el.type='button';el.dataset.ui=b.id
  const tournamentText=ui.cup?(ui.cup.done?'새 토너먼트':ui.cup.label+(ui.cup.watch?' 관전':' 시작')):ui.format==='cup'?'8강 대진표 보기':''
  el.setAttribute('aria-label',tournamentText&&(b.id==='start'||b.id==='again'&&game?.phase==='result')?tournamentText:b.id==='start'&&ui.mode==='training'?'연습 시작':b.id==='resume'&&!game?'선택 완료':names[b.id]||b.id)
  Object.assign(el.style,{left:b.x/12.8+'%',top:b.y/7.2+'%',width:b.w/12.8+'%',height:b.h/7.2+'%'})
  root.append(el)
 }
}
function render(){
 if(!painter||stopped)return
 if(game?.tag&&(game.f[0].id!==document.body.dataset.fighter||game.f[1].id!==document.body.dataset.rival))updateLayout()
 painter.paint(ui,game);targets()
 if(game?.tag){
  const b=by('padTag'),v=game.bench[0]
  b.classList.toggle('link',game.canLink(0))
  b.classList.toggle('spent',!game.canTag(0)&&!game.canLink(0))
  const label=!v.life?'KO':game.tagCD[0]?Math.ceil(game.tagCD[0]/60)+'초':game.canLink(0)?'합동!':'태그'
  if(b.textContent!==label)b.textContent=label
 }
 if(game&&!by('pad').hidden){
  by('fin').classList.toggle('ready',game.f[0].meter>=100)
  by('padu').classList.toggle('loaded',game.f[0].charge>=21)
  by('assist').classList.toggle('chain',!ui.easy&&!!(game.f[0].action&&game.f[0].action.auto)&&game.f[0].action.depth<=2&&!game.f[0].action.move.string)
  for(const k of ['y','t'])by('pad'+k).classList.toggle('spent',game.f[0].cool[k]>0)
 }
}
function clearPlay(){
 if(game&&!ui.demo&&!ui.director)for(let i=0;i<2;i++)for(const k of ['l','r','w','g','d','u'])game.key(i,k,false)
 heldSources.clear();keysWaiting.fill(null);pads.clear()
 for(const el of by('pad').querySelectorAll('button'))el.classList.remove('active')
}
// The menu can draw from a cold cache without waiting for any asset or font.
// Browsers may leave a subresource pending forever, so every image attempt has a deadline.
const sheets={},loading=by('loading')
function readImage(url,ms){
 return new Promise((resolve,reject)=>{
  const im=new Image()
  let done=false
  function close(ok){
   if(done)return
   done=true
   clearTimeout(timer);im.onload=im.onerror=null
   if(ok&&im.naturalWidth&&im.naturalHeight)resolve(im)
   else{im.removeAttribute('src');reject(Error('image not available'))}
  }
  const timer=setTimeout(()=>close(false),ms)
  im.onload=()=>close(true);im.onerror=()=>close(false)
  im.src=url
 })
}
function loadDecor(){
 for(const k of Object.keys(SRC.preview)){
  const preview=SRC.preview[k]
  const prime=SRC.image[k]
  // Upgrade the selection art in place. Network failure leaves the embedded copy intact.
  if(preview)readImage(preview,3500).then(im=>{if(!img[k])img[k]=im}).catch(()=>{})
  if(prime&&prime!==preview)readImage(prime,8500).then(im=>{img[k]=im}).catch(()=>{})
 }
}
async function readSheet(id){
 const pair=SRC.dimensions[id],normal=SRC.image[id],small=SRC.small[id]
 const urls=normal&&normal!==small?[normal,small]:[small]
 for(const url of urls){
  try{
   const im=await readImage(url,url===normal&&url!==small?4800:6500)
   const dx=im.naturalWidth/pair[0],dy=im.naturalHeight/pair[1]
   if(Math.abs(dx-dy)>.001||dx<.48||dx>1.001)continue
   im.tideScaleX=dx;im.tideScaleY=dy
   return im
  }catch(e){}
 }
 throw Error(id)
}
function useSheet(id){
 if(img[id])return Promise.resolve(img[id])
 if(!sheets[id]){
  sheets[id]=readSheet(id).then(im=>{delete sheets[id];return im},e=>{delete sheets[id];throw e})
 }
 return sheets[id]
}
function showStatus(message,retry,cancel){
 loading.hidden=false
 loading.dataset.busy=retry?'no':'yes'
 by('msg').textContent=message
 by('retryLoad').hidden=!retry
 by('cancelLoad').hidden=!cancel
 by('retryLoad').onclick=retry||null
 if(!by('retryLoad').hidden)by('retryLoad').textContent='다시 시도'
}
function undoStart(){
 attempt++;waitForFight=null;loading.hidden=true
 stamp=performance.now();delta=0;updateLayout();render();audioState()
}
function discardOutside(pair){
 for(const id of roster)if(!pair.includes(id))delete img[id]
}
function start(demo=false,director=false){
 if(waitForFight||stopped)return
 clearPlay()
 if(!demo&&ui.format==='cup'){
  if(!ui.cup||ui.cup.done){
   ui.cup=new Tide.Cup(ui.first,ui.second,ui.level,director,Math.floor(Math.random()*4294967296),ui.reserves)
   game=null;ui.pause=ui.book=false;ui.director=director
   updateLayout();render();return
  }
  director=ui.cup.watch
 }
 const [first,second]=demo?['ren','tae']:ui.cup?ui.cup.next:[ui.first,ui.second]
 const tag=!demo&&(!!ui.cup||ui.format==='tag'),partners=ui.cup?ui.cup.partners:Tide.partners(first,second,ui.reserves)
 const pair=tag&&!ui.mirror?[...new Set([first,second,...partners])]:[first,second],token=++attempt
 waitForFight=pair
 if(!game)discardOutside(pair)
 const done=()=>{
  if(token!==attempt)return
  const next=new Tide.Fight(demo?{mode:'local',first,second}:{mode:director?'director':ui.mode,easy:ui.easy,tag,mirror:tag&&ui.mirror,partners,first,second,level:ui.level,seed:Math.floor(Math.random()*4294967296),...ui.cup?.match()})
  ui.director=director;ui.speed=1;ui.demo=demo;ui.pause=ui.book=false
  game=next;discardOutside(pair)
  ptr=0;delta=0;stamp=performance.now()
  waitForFight=null
  updateLayout();render();loading.hidden=true
  audioState(true)
 }
 if(pair.every(id=>img[id])){done();return}
 let n=0
 const progress=()=>showStatus(names[first]+' 대 '+names[second]+'  ·  동작 불러오는 중  '+n+' / '+pair.length,null,true)
 progress()
 const preview=pair.map(id=>useSheet(id).then(im=>{
  if(token!==attempt)return
  img[id]=im;n++;progress()
 }))
 Promise.all(preview).then(done,e=>{
  if(token!==attempt)return
  attempt++
  const id=names[e.message]||'선수'
  showStatus(id+' 동작을 불러오지 못했습니다. (M01)',()=>{
   waitForFight=null;start(demo,director)
  },true)
 }).catch(e=>reportProblem('M02',e))
}
function reportProblem(code,e){
 if(stopped)return
 stopped=true;window.tideProblem=true
 if(tune)try{tune.pause()}catch(ignore){}
 if(typeof console!=='undefined')console.error('IRON TIDE '+code,e)
 showStatus('화면을 열지 못했습니다. 다시 시도해 주세요. ('+code+')',()=>location.reload(),false)
}
function stopBlur(){
 if(game&&!waitForFight&&!ui.pause&&!ui.book&&game.phase!=='result'){ui.pause=true;clearPlay();audioState();updateLayout();render()}
}
function select(id){
 if(!painter||!id||stopped||waitForFight)return
 setupAudio()
 if(!game&&!ui.pause&&!ui.book&&!ui.cup&&['cycle0','cycle1'].includes(id)){
  let second=id==='cycle1',who=second?ui.second:ui.first,opp=second?ui.first:ui.second
  let next=(roster.indexOf(who)+1)%roster.length
  if(roster[next]===opp)next=(next+1)%roster.length
  id=(second?'vs_':'')+roster[next]
 }
 if(ui.book&&['guide','pause','settings'].includes(id))id='back'
 if(/^skin[012]$/.test(id))ui.theme=+id[id.length-1]
 if(id==='guide'&&!ui.pause)return
 if(id==='guide'){ui.book=true;ui.guide=game?.f[0].id||ui.first;clearPlay()}
 else if(['single','tag','cup'].includes(id)&&!game&&!ui.cup){
  ui.format=id
  if(id==='cup'){ui.mode='cpu';ui.mirror=false}
 }
 else if((id==='partner0'||id==='partner1'||id==='swap')&&!game){
  let r=Tide.partners(ui.first,ui.second,ui.reserves),side=Number(id.at(-1))
  if(id==='swap'){if(!ui.mirror)r.reverse()}
  else{
   let list=roster.filter(x=>x!==ui.first&&x!==ui.second&&x!==r[1-side])
   r[side]=list[(list.indexOf(r[side])+1)%list.length]
  }
  ui.reserves=r;ui.mirror=false
 }
 else if(id==='mirror'&&!game&&!ui.cup&&ui.format==='tag')ui.mirror=!ui.mirror
 else if((id==='tag0'||id==='tag1')&&canPlay()){
  const side=+id[3]
  if(!side||game.opts.mode==='local')game.key(side,'tag')
 }
 else if(id==='back'){ui.book=false;ui.pause=true}
 else if(id==='start')start(false,ui.cup?.director||false)
 else if(id==='demo'){ui.cup=null;start(true)}
 else if(id==='director')start(false,true)
 else if(id==='speed'&&ui.director)ui.speed=ui.speed===1?.5:ui.speed===.5?.25:1
 else if(id==='easy'){clearPlay();ui.easy=!ui.easy;if(game)game.opts.easy=ui.easy}
 else if(id==='voices')ui.voices=!ui.voices
 else if(id==='again'&&ui.cup&&game?.phase==='result'){
  if(ui.cup.done){const watch=ui.cup.director;ui.cup=null;start(false,watch)}
  else start()
 }
 else if(id==='again')start(ui.demo,ui.director)
 else if(id==='title'){clearPlay();ui.cup=null;game=null;discardOutside([]);ui.pause=ui.demo=ui.director=ui.book=false}
 else if(roster.includes(id)){
  if(ui.book)ui.guide=id
  else if(!game&&!ui.pause){if(id===ui.second)ui.second=ui.first;ui.first=id}
 }else if(id.startsWith('vs_')&&roster.includes(id.slice(3))&&!game&&!ui.pause){
  const next=id.slice(3);if(next===ui.first)ui.first=ui.second;ui.second=next
 }
 else if(!game&&!ui.cup&&['local','cpu','training'].includes(id)){ui.mode=id;if(ui.format==='cup'&&id!=='cpu')ui.format='single'}
 else if(id==='level')ui.level=(ui.level+1)%3
 else if(id==='mute'){ui.muted=!ui.muted;if(!ui.muted)setupAudio()}
 else if(id==='quiet')ui.quiet=!ui.quiet
 else if(id==='effects')ui.reduced=!ui.reduced
 else if(id==='wide'){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
  else screenEl.requestFullscreen().catch(()=>{})
 }else if(id==='pad')padPref=!padPref
 else if(['settings','pause','resume'].includes(id)&&(game&&game.phase)!=='result'){
  ui.pause=id==='resume'?false:!ui.pause
  clearPlay()
 }
 else if(id==='dummy'){game.dummy=(game.dummy+1)%3;let o=game.f[1];o.hold={};o.queue=[];o.brain={next:0,plan:[],guard:0}}
 else if(id==='distance'||id==='reset'){if(id==='distance')game.distance=(game.distance+1)%4;clearPlay();game.newRound();game.events.length=0}
 if(id.startsWith('skin')||['effects','quiet','mute','easy','voices'].includes(id))prefs()
 if(id!=='mute'&&!['start','demo','director','again'].includes(id))sound('snap',.15,.87)
 painter.point(-1,-1)
 updateLayout();audioState();render();stamp=performance.now()
}
const dict={}
for(let [i,bindings] of [
 [['KeyQ','tag'],['KeyA','l'],['KeyD','r'],['KeyW','w'],['KeyS','d'],['KeyG','g'],['KeyJ','j'],['KeyK','k'],['KeyN','n'],['KeyM','m'],['KeyL','auto'],['KeyU','u'],['KeyI','i'],['KeyY','y'],['KeyT','t']],
 [['Digit0','tag'],['Numpad0','tag'],['ArrowLeft','l'],['ArrowRight','r'],['ArrowUp','w'],['ArrowDown','d'],['Slash','g'],['NumpadDivide','g'],['KeyO','u'],['KeyP','i'],...[].concat(...['j','k','n','m','auto','y','t'].map((cmd,i)=>[['Digit'+(i+1),cmd],['Numpad'+(i+1),cmd]]))]
].entries())for(const [k,c] of bindings)dict[k]=[i,c]
function canPlay(){return !!game&&game.play&&!ui.demo&&!ui.director&&!ui.pause&&!ui.book}
function flush(i){
 const p=keysWaiting[i]
 if(!p)return
 if(canPlay())game.push(i,p.down?'d'+p.cmd:p.cmd)
 keysWaiting[i]=null
}
function input(src,i,cmd,pressed){
 if(!pressed){
  const obj=heldSources.get(src);heldSources.delete(src)
  if(!obj||!game||ui.demo||ui.director)return
  if((keysWaiting[obj.i]&&keysWaiting[obj.i].source)===src)flush(obj.i)
  if(obj.charge)game.key(obj.i,'u',false)
  if(!Array.from(heldSources.values()).some(q=>q.cmd===obj.cmd&&q.i===obj.i))game.key(obj.i,obj.cmd,false)
  return
 }
 if(!game||waitForFight||ui.demo||ui.director||ui.pause||ui.book||i===1&&game.opts.mode!=='local'||heldSources.has(src))return
 if(game.phase==='intro'&&['l','r','d','g'].includes(cmd)){heldSources.set(src,{i,cmd});return}
 if(!canPlay())return
 heldSources.set(src,{i,cmd})
 if(ui.easy){
  const f=game.f[i],down=!!f.hold.d
  // Surface buttons and keyboard share the same physical layout. Legacy
  // chords stay exclusively in the original profile, with no 3-tick wait here.
  if(cmd==='auto'){
   if(game.gap>(f.id==='mira'?308:f.id==='ren'?312:324)){game.notice(f,'조금 더 가까이',36);return}
   if(f.jump||f.action?.move.string||f.action?.move.ultra||f.air||f.grab||f.stun>10||f.knock>8)return
   if(f.action&&!f.action.auto){game.notice(f,'자세를 잡은 뒤 연타',24);return}
   game.key(i,'auto');game.key(i,'auto');return
  }
  if(cmd==='j')cmd=down?'dj':'quickJ'
  else if(cmd==='k')cmd=down?'n':'m'
  else if(cmd==='n')cmd=down?'dm':'n'
  else if(cmd==='m')cmd='k'
  game.key(i,cmd,true)
  return
 }
 const p=keysWaiting[i]
 const pair=p?p.cmd+cmd:''
 if(p&&(['jk','kj','nm','mn'].includes(pair)||game.f[i].id==='tae'&&['jn','nj'].includes(pair))){
  keysWaiting[i]=null
  if(['jn','nj'].includes(pair))game.push(i,'t')
  else if(['jk','kj'].includes(pair)){
   if(game.f[i].id==='tae'){
    for(const code of [p.source,src]){const h=heldSources.get(code);if(h)h.charge=true}
    game.key(i,'u',true)
   }else game.push(i,'u')
  }else game.push(i,'i')
  return
 }
 if(p)flush(i)
 if(['j','k','m','n'].includes(cmd))keysWaiting[i]={cmd,source:src,at:game.tick+3,down:!!game.f[i].hold.d}
 else game.key(i,cmd,true)
}
function keydown(ev){
 if(waitForFight){if(ev.code==='Escape'){ev.preventDefault();undoStart()}return}
 if(stopped||!painter||ev.ctrlKey||ev.altKey||ev.metaKey||ev.code==='Tab')return
 const k=ev.code
 if((k==='Space'||k==='Enter')&&document.activeElement&&document.activeElement.tagName==='BUTTON')return
 const num=/^(?:Digit|Numpad)([1-9])$/.exec(k)
 const found=ui.easy&&num?[1,['j','k','auto','y','u','i','t','n','m'][+num[1]-1]]:dict[k]
 if(!found&&!['Space','Enter','Escape','KeyR','KeyB','KeyC','KeyV','KeyF'].includes(k))return
 ev.preventDefault()
 if(ev.repeat)return
 setupAudio()
 if(k==='Escape'&&!game&&ui.cup&&!ui.pause&&!ui.book){select('title');return}
 if(k==='Escape'){select(ui.book?'back':(game&&game.phase)==='result'?'title':'pause');return}
 const cycle=(id,left)=>roster[(roster.indexOf(id)+(left?roster.length-1:1))%roster.length]
 if(ui.book){if(['ArrowLeft','ArrowRight'].includes(k))select(cycle(ui.guide,k==='ArrowLeft'));else if(k==='Space'||k==='Enter')select('back');return}
 if(ui.pause){
  if(k==='Enter'||k==='Space')select('resume')
  else if(k==='ArrowLeft'||k==='ArrowRight')select('skin'+(ui.theme+(k==='ArrowLeft'?2:1))%3)
  else if(k==='KeyV')select('mute')
  return
 }
 if(k==='KeyV')return select('mute')
 if(k==='KeyF'&&!by('wide').hidden)return select('wide')
 if(!game){
  if(k==='Space'||k==='Enter'){select('start');return}
  if(ui.cup)return
  if(ui.format!=='single'&&['KeyQ','Digit0','Numpad0'].includes(k))select(k==='KeyQ'?'partner0':'partner1')
  if(['KeyA','KeyD'].includes(k))select(cycle(ui.first,k==='KeyA'))
  if(['ArrowLeft','ArrowRight'].includes(k))select('vs_'+cycle(ui.second,k==='ArrowLeft'))
  if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(k))select(['cpu','local','training'][(['cpu','local','training'].indexOf(ui.mode)+(['ArrowUp','KeyW'].includes(k)?2:1))%3])
  return
 }
 if(ui.easy&&!ui.demo&&!ui.director&&k==='Space'&&game.phase!=='result')return input(k,0,'g',true)
 if(k==='Space'||k==='Enter'){select(game.phase==='result'?'again':'pause');return}
 if(ui.pause||ui.demo||ui.director)return
 if(game.training&&k==='KeyC')return select('distance')
 if(game.training&&k==='KeyR')return select('reset')
 if(game.training&&k==='KeyB')return select('dummy')
 if(found)input(k,...found,true)
}
function register(){
 window.addEventListener('blur',stopBlur)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBlur();stamp=0})
 window.addEventListener('resize',updateLayout);document.addEventListener('fullscreenchange',updateLayout)
 window.addEventListener('keydown',keydown)
 window.addEventListener('keyup',ev=>{input(ev.code,0,null,false)})
 by('targets').addEventListener('pointermove',ev=>{
  const b=canvas.getBoundingClientRect()
  painter.point((ev.clientX-b.left)*1280/b.width,(ev.clientY-b.top)*720/b.height)
 })
 by('targets').addEventListener('pointerleave',()=>painter.point(-1,-1))
 by('targets').addEventListener('pointerdown',ev=>{
  const button=ev.target.closest('[data-ui]');if(!button)return
  const b=canvas.getBoundingClientRect()
  ui.pressed=button.dataset.ui
  painter.tap((ev.clientX-b.left)*1280/b.width,(ev.clientY-b.top)*720/b.height)
  render()
 })
 for(const key of ['pointerup','pointercancel','blur'])window.addEventListener(key,()=>{ui.pressed=''})
 screenEl.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-ui]')
  if(!b||stopped||waitForFight)return
  b.blur();select(b.dataset.ui)
 })
 by('pad').addEventListener('contextmenu',ev=>ev.preventDefault())
 by('pad').addEventListener('pointerdown',ev=>{
  const b=ev.target.closest('button');if(!b||stopped||waitForFight)return
  ev.preventDefault();setupAudio();b.setPointerCapture(ev.pointerId)
  pads.set(ev.pointerId,b);b.classList.add('active')
  input('t'+ev.pointerId,0,b.dataset.cmd,true)
 })
 const end=ev=>{
  const b=pads.get(ev.pointerId);if(!b)return
  pads.delete(ev.pointerId);b.classList.remove('active');input('t'+ev.pointerId,0,null,false)
 }
 for(const n of ['pointerup','pointercancel','lostpointercapture'])by('pad').addEventListener(n,end)
}
function advance(ms){
 if(!stamp)stamp=ms
 delta+=Math.min(100,Math.max(0,ms-stamp))*(ui.director&&!ui.pause?ui.speed:1);stamp=ms
 let count=0
 while(delta>=1000/60){
  delta-=1000/60;count++;ui.t++
  if(!game||ui.pause||ui.book||game.phase==='result')continue
  if(ui.demo){
   while(ptr<TAPE.length&&TAPE[ptr][0]===game.tick){
    const [,i,k,v]=TAPE[ptr++];game.key(i,k,!!v)
   }
  }else for(let i=0;i<2;i++)if(keysWaiting[i]&&keysWaiting[i].at<=game.tick)flush(i)
  const before=game.phase
  game.step()
  if(before==='intro'&&game.play&&!ui.demo)for(const p of heldSources.values())game.key(p.i,p.cmd,true)
  if(before==='fight'&&game.phase!=='fight')clearPlay()
  if(game.phase==='result'){if(ui.cup&&!ui.demo)ui.cup.accept(game);updateLayout();audioState()}
  playEvents(game.events)
 }
 if(count)render()
}
function frame(ms){
 if(stopped)return
 try{
  if(!waitForFight&&!document.hidden)advance(ms)
  else stamp=0
  requestAnimationFrame(frame)
 }catch(e){reportProblem('F01',e)}
}
function boot(){
 if(!ctx)throw Error('canvas')
 painter=Art.Painter(ctx,img,ATLAS)
 register()
 by('cancelLoad').onclick=undoStart
 updateLayout()
 render()
 window.tideReady=true;window.tideProblem=false
 loading.hidden=true
 requestAnimationFrame(frame)
 loadDecor()
}
try{boot()}catch(e){reportProblem('B01',e)}
