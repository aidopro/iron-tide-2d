const by=id=>document.getElementById(id),canvas=by('fight'),ctx=canvas.getContext('2d',{alpha:false}),screenEl=by('screen')
const ui={format:'tag',mirror:false,reserves:['sora','ryu'],cup:null,easy:true,voices:true,director:false,speed:1,mode:'cpu',first:'mira',second:'kai',theme:0,pressed:'',reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,level:1,t:0,guide:'mira',muted:false,quiet:matchMedia('(prefers-reduced-motion: reduce)').matches,pause:false,book:false,demo:false}
let game=null,painter=null,ptr=0,stamp=0,delta=0,buttonCache='',padPref=matchMedia('(any-pointer: coarse)').matches||navigator.maxTouchPoints>0
let padManual=false
const defaultPadOpacity=58
let padOpacity=defaultPadOpacity
ui.padSettings=false
ui.fullscreenHelp=false
const roster=Tide.fighters
const movePanel=createMovePanel(by('moveBook'),select)
let bookOrigin='settings'
function bookLink(id){
 if(bookOrigin!=='link')return
 try{const u=new URL(location.href);u.searchParams.delete('show');if(id)u.searchParams.set('moves',id);else u.searchParams.delete('moves');history.replaceState(null,'',u)}catch{}
}
try{
 const opt=JSON.parse(localStorage.getItem('tide3.prefs')||'{}')
 if(Number.isFinite(opt.padOpacity))padOpacity=Math.round(Tide.clamp(opt.padOpacity,15,100))
 if(typeof opt.pad==='boolean'){padPref=opt.pad;padManual=true}
 if([0,1,2].includes(opt.theme))ui.theme=opt.theme
 for(const k of ['reduced','quiet','muted','voices','easy'])if(typeof opt[k]==='boolean')ui[k]=opt[k]
}catch{}
function prefs(){try{const {theme,quiet,reduced,muted,voices}=ui,easy=friends.previousEasy??ui.easy;localStorage.setItem('tide3.prefs',JSON.stringify({theme,quiet,reduced,muted,voices,easy,padOpacity,pad:padManual?padPref:undefined}))}catch{}}
const names={}
function refreshNames(){
 const source={single:'일반전',tag:'태그전',cup:'8강 태그 토너먼트',mirror:'분신 태그 전환',swap:'태그 파트너 바꾸기',tag0:'1P 태그 Q',tag1:'2P 태그 0',next:'다음 경기',director:'감독 모드',speed:'관전 속도',voices:'캐릭터 음성',easy:'간편 조작과 기존 조작 전환',ren:'렌',tae:'태',vs_ren:'상대 렌',vs_tae:'상대 태',vs_kai:'상대 카이',vs_mira:'상대 미라',settings:'설정',skin0:'아케이드',skin1:'네온',skin2:'수묵',effects:'타격 효과 강도',quiet:'화면 흔들림',distance:'연습 거리 변경',start:'대전 시작',demo:'시범 대전',mira:'미라',kai:'카이',cpu:'CPU 대전',local:'2인 대전',training:'연습',level:'난이도',guide:'조작과 기술표',mute:'소리 전환',pause:'일시정지 및 설정',dummy:'연습 상대 바꾸기',reset:'초기화',title:'캐릭터 선택',back:'닫기',again:'다시 대전',resume:'계속하기'}
for(let id of roster){source[id]=Tide.cast[id].name;source['vs_'+id]=tr('상대 ')+tr(Tide.cast[id].name)}
source.world='세계 랭킹전';source.friends='친구 대전';source.wide='전체 화면';source.partner0='1P 동료 변경';source.partner1='상대 동료 변경'
 for(const [id,text] of Object.entries(source))names[id]=tr(text)
 names.language=TideLang.label
}
refreshNames()
const img={},heldSources=new Map(),keysWaiting=[null,null],sfx={}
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
  if(!game||ui.muted||ui.pause||ui.fullscreenHelp||ui.book||waitForFight||document.hidden||game.phase==='result')tune.pause()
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
const controls=TouchDeck.mount(by('pad'),input,()=>{
 if(stopped||waitForFight||ui.pause||ui.fullscreenHelp||ui.book||!game||ui.demo||ui.director)return false
 setupAudio()
 return true
})
function setPadOpacity(value){
 padOpacity=Math.round(Tide.clamp(value,15,100))
 by('padOpacity').value=padOpacity
 by('padOpacityValue').value=padOpacity+'%'
 by('pad').style.setProperty('--controls-opacity',padOpacity/100)
}
function gameplayView(){
 return !!game&&game.phase!=='result'&&!ui.pause&&!ui.book
}
function inWebApp(){
 return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches
}
function supportsFullscreen(){
 return (document.fullscreenEnabled&&typeof screenEl.requestFullscreen==='function')||
  (document.webkitFullscreenEnabled&&typeof screenEl.webkitRequestFullscreen==='function')
}
function fullscreenElement(){
 return document.fullscreenElement||document.webkitFullscreenElement
}
function showFullscreenHelp(visible){
 ui.fullscreenHelp=visible
 if(visible){
  const offline=location.protocol==='file:'
  const appleTouch=/iPad|iPhone|iPod/.test(navigator.userAgent)||
   navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
  by('fullscreenInstructions').textContent=offline
   ?tr("웹 게임을 Safari에서 연 뒤 공유 → 홈 화면에 추가 → 웹 앱으로 열기를 켜고 추가하세요.")
   :appleTouch
    ?tr("Safari에서 공유 → 홈 화면에 추가 → ‘웹 앱으로 열기’를 켜고 추가하세요. 홈 화면의 IRON TIDE 아이콘으로 실행하면 주소창과 탭이 사라집니다.")
    :tr("이 브라우저에서 전체 화면을 시작할 수 없습니다. Safari라면 공유 → 홈 화면에 추가 → 웹 앱으로 열기를 선택하세요.")
  by('openWebGame').hidden=!offline
 }
 clearPlay()
 updateLayout()
 audioState()
 render()
 if(visible)by('fullscreenHelp').querySelector('button').focus()
}
function toggleFullscreen(){
 if(!fullscreenElement()&&inWebApp())return
 try{
  let change
  if(fullscreenElement())change=(document.exitFullscreen||document.webkitExitFullscreen).call(document)
  else if(supportsFullscreen())change=(screenEl.requestFullscreen||screenEl.webkitRequestFullscreen).call(screenEl)
  else {showFullscreenHelp(true);return}
  Promise.resolve(change).catch(()=>showFullscreenHelp(true))
 }catch{showFullscreenHelp(true)}
}
function viewportBounds(){
 const view=window.visualViewport
 return {
  width:Math.floor(view?.width||document.documentElement.clientWidth),
  height:Math.floor(view?.height||window.innerHeight),
  left:view?.pageLeft??window.scrollX,
  top:view?.pageTop??window.scrollY
 }
}
function showResult(portrait){
 const panel=by('results')
 panel.hidden=!portrait||game?.phase!=='result'||!!ui.cup||!!ui.ranked
 if(panel.hidden)return
 const winner=game.f[game.winner]
 const winnerName=Tide.cast[winner.id].eng
 const team=game.opts.mirror?winnerName+' II':game.tag?winnerName+' + '+Tide.cast[game.bench[game.winner].id].eng:winnerName
 by('resultWinner').textContent=team+' WINS'
 by('resultScore').textContent=game.wins.join(' : ')
 by('resultCombo').textContent=tr("최대 연속 타격 ")+hitCount(game.stats[game.winner].max,'회')
 by('resultNext').textContent=ui.demo?tr("다시 보기"):tr("다시 대전")
 by('resultExit').textContent=ui.online?tr("방 나가기"):tr("캐릭터 선택")
}
function updateLayout(bounds=viewportBounds()){
 const {width,height,left,top}=bounds
 const portrait=width<height
 const landscapeGame=!portrait&&!!game
 const webApp=inWebApp()
 const fullscreen=!!fullscreenElement()
 ui.webApp=webApp&&!fullscreen
 ui.portrait=portrait
 document.body.classList.toggle('landscape-game',landscapeGame)
 by('fullscreenHelp').hidden=!ui.fullscreenHelp
 document.body.classList.toggle('portrait',portrait)
 document.body.classList.toggle('short',height<585)
 for(const [key,value] of Object.entries({width,height,left,top})){
  screenEl.style.setProperty('--screen-'+key,value+'px')
 }
 showResult(portrait)
 const play=gameplayView()
 const playablePad=!!(padPref&&game&&!ui.demo&&!ui.director&&game.phase!=='result')
 const pad=!!(playablePad&&(play||ui.padSettings))
 const local=pad&&game.opts.mode==='local'
 const expanded=portrait&&pad
 ui.overlay=pad
 const showMatchMenu=(pad||landscapeGame&&play)&&!ui.padSettings&&!ui.fullscreenHelp&&!friends.shown
 ui.matchMenu=showMatchMenu
 by('gameTools').hidden=!showMatchMenu
 by('padSettings').hidden=!ui.padSettings
 by('opacityControls').hidden=!playablePad
 by('trainingActions').hidden=!game?.training
 if(game?.training){
  by('trainingDummy').textContent=[tr("상대 대기"),tr("상대 가드"),tr("상대 반격")][game.dummy]
  by('trainingDistance').textContent=tr("거리 ")+[tr("근접"),tr("중간"),tr("원거리"),tr("최대")][game.distance]
 }
 by('quickTouch').hidden=ui.demo||ui.director
 by('quickTouch').textContent=padPref?tr("터치 끄기"):tr("터치 켜기")
 const fullscreenLabel=fullscreen?tr("전체 화면 종료"):tr("전체 화면")
 by('quickFullscreen').textContent=fullscreenLabel
 by('quickFullscreen').hidden=webApp&&!fullscreen
 by('fullscreenCorner').hidden=(webApp&&!fullscreen)||!portrait||!game||!ui.pause||ui.padSettings
 by('padSettingsBtn').hidden=!playablePad||!ui.pause||ui.book||ui.padSettings||landscapeGame
 document.body.classList.toggle('preview-pad',ui.padSettings)
 ui.touch=padPref
 document.body.classList.toggle('touching',pad)
 document.body.classList.toggle('dual',!!local)
 const who=game?.f[ui.online?friends.side:0].id||ui.first
 document.body.dataset.tag=game?.tag?'yes':'no'
 if(pad)controls.layout(game,ui.easy)
 document.body.dataset.fighter=who
 document.body.dataset.rival=game?.f[ui.online?1-friends.side:1].id||ui.second
 document.body.dataset.easy=ui.easy?'yes':'no'
 by('brief').textContent=ui.director?tr("감독 모드   ·   클릭으로 관전 속도 변경   ·   ESC 설정"):ui.easy?tr("J 주먹   K 발차기   L 10연타   Y 원거리   I 필살기   SPACE 가드   ·   ESC 기술표"):tr("기존 조작   ·   ESC 설정에서 조작과 기술표 보기")
 if(game?.tag&&ui.easy&&!ui.director)by('brief').textContent=tr("Q 태그   L 연타 중 Q 합동기   J 주먹   K 발차기   SPACE 가드   ·   ESC 기술표")
 if(padPref&&!ui.director&&!ui.demo)by('brief').textContent=ui.mode==='local'?tr("2인 대전  ·  두 사람이 한 화면에서 터치로 플레이합니다"):tr("터치 패드 켬  ·  경기 시작 후 방향 패드와 공격 버튼이 나타납니다")
 document.body.dataset.theme=ui.theme
 document.body.dataset.motion=ui.quiet?'off':'on'
 document.body.classList.toggle('kai',who==='kai')
 by('pad').hidden=!pad
 by('pad').inert=ui.padSettings||ui.fullscreenHelp
 by('mobileStart').hidden=!portrait||!!game&&(game.phase!=='result'||!ui.cup)||ui.book||ui.pause
 canvas.setAttribute('aria-label',names[game?.f[0].id||ui.first]+tr(" 대 ")+names[game?.f[1].id||ui.second]+tr(" 2D 대전"))
 by('mobileStart').textContent=ui.cup?.done?tr("새 토너먼트"):ui.cup?tr(ui.cup.label)+(ui.cup.watch?tr(" 관전"):tr(" 시작")):ui.format==='cup'?tr("대진표 보기"):ui.mode==='training'?tr("연습 시작"):ui.format==='tag'?tr("태그 대전 시작"):tr("대전 시작")
 by('tip').hidden=!portrait||!!game||ui.book||ui.pause
 const touch=by('touchDraft')
 touch.hidden=!!ui.cup||!portrait||!!game||ui.book||ui.pause
 if(!touch.hidden){
  const pair=[ui.first,ui.second],group=pair.concat(ui.mirror?pair:Tide.partners(...pair,ui.reserves))
  touch.querySelectorAll('button').forEach((b,n)=>{
   const c=Tide.cast[group[n]]
   b.hidden=n>1&&ui.format==='single'
   b.querySelector('b').textContent=tr(c.name)+(ui.mirror&&n>1?' Ⅱ':'')
   b.style.setProperty('--accent',c.col)
  })
 }
 by('mobileOptions').hidden=!!ui.cup||!portrait||!!game||ui.book||ui.pause
 for(const b of by('mobileOptions').querySelectorAll('button:not([data-language])'))b.setAttribute('aria-pressed',String(b.dataset.ui===ui.mode||b.dataset.ui===ui.format))
 by('mobileStart').dataset.ui=game?.phase==='result'?'again':'start'
 by('tip').textContent=ui.cup&&!game?tr("8팀 태그전  ·  매 경기 두 라운드를 먼저 이기면 승리합니다."):game?(local?tr("1P와 2P의 조작부를 동시에 사용할 수 있습니다."):game.tag?tr("가까이서 ")+(ui.easy?tr("10연타를"):tr("연속기를 두 번"))+tr(" 누른 후 태그가 빛날 때 합동기를 누르세요."):tr("방향 패드를 위로 밀어 점프하고 아래로 밀어 앉습니다.")):ui.mode==='local'&&padPref?tr("두 사람이 같은 화면에서 플레이합니다. 가로 화면을 권장합니다."):padPref?tr("이름을 눌러 선수를 바꾸세요. 경기 시작 후 터치 패드가 나타납니다."):tr("이름을 눌러 선수를 바꾸세요. 화면 버튼은 터치 패드를 켜면 나타납니다.")
 by('sound').textContent=ui.muted?tr("소리 끔"):tr("소리 켬")
 by('fx').textContent=ui.quiet?tr("흔들림 끔"):tr("흔들림 켬")
 by('padBtn').textContent=padPref?tr("터치 켬"):tr("터치 끔")
 by('padBtn').setAttribute('aria-pressed',String(padPref))
 by('padBtn').setAttribute('aria-label',tr("터치 패드"))
 by('padBtn').title=padPref?tr("터치 패드 숨기기"):tr("경기 중 터치 패드 표시")
 by('padBtn').hidden=!!(game&&(ui.director||ui.demo||game.phase==='result'))
 by('fx').hidden=!!(pad&&screenEl.clientWidth<540)
 by('bar').hidden=pad||landscapeGame||!by('results').hidden
 by('readMoves').hidden=!!game||ui.pause||ui.book||!!ui.cup
 by('pause').hidden=game?.phase==='result'
 by('pause').textContent=ui.book?tr("설정으로"):ui.pause?(game?tr("계속하기"):tr("닫기")):tr("설정")
 by('wide').hidden=webApp&&!fullscreen
 by('wide').textContent=fullscreenLabel
 by('fullscreenCorner').setAttribute('aria-label',fullscreenLabel)
 by('targets').inert=ui.fullscreenHelp||friends.shown
 by('padSettings').inert=ui.fullscreenHelp
 by('bar').inert=ui.fullscreenHelp||friends.shown
 for(const id of ['touchDraft','mobileOptions','mobileStart','results'])by(id).inert=ui.fullscreenHelp||friends.shown
 let css=getComputedStyle(screenEl),vw=screenEl.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight)
 let vh=screenEl.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)
 for(const id of ['bar','tip','results','mobileStart','mobileOptions','touchDraft']){
  const el=by(id)
  if(el.hidden)continue
  const style=getComputedStyle(el)
  if(style.display==='none')continue
  vh-=el.getBoundingClientRect().height+(parseFloat(style.marginTop)||0)+(parseFloat(style.marginBottom)||0)
 }
 const fill=expanded||landscapeGame
 const dw=Math.max(0,Math.floor(fill?vw:Math.min(vw,vh*16/9)))
 const dh=fill?Math.floor(vh):dw*9/16
 ui.wideScale=landscapeGame&&dw?Math.min(1,(dh*16/9)/dw):1
 const hudHeightInFrame=expanded?1280*dh/Math.max(1,dw):720
 const reserveMenuRow=(showMatchMenu||ui.padSettings)&&(landscapeGame||expanded)
 ui.menuInset=reserveMenuRow?Math.round(37*hudHeightInFrame/Math.max(1,dh)):0
 const padStyle=getComputedStyle(by('pad'))
 const safeSide=Math.max(0,(parseFloat(padStyle.left)||0)-10,(parseFloat(padStyle.right)||0)-10)
 const notchInset=dw?safeSide*1280/dw:0
 const wideHudInset=(1-ui.wideScale)*225
 ui.hudInset=landscapeGame?Math.min(180,Math.max(notchInset,wideHudInset)):0
 ui.frameHeight=expanded&&dw?Math.round(1280*dh/dw):720
 screenEl.style.setProperty('--dw',dw+'px')
 screenEl.style.setProperty('--dh',dh+'px')
 // Bound the backing surface on tall phones without changing game coordinates.
 const backingScale=Math.min(1,1500/ui.frameHeight,ui.ranked?Math.max(.52,1.35*dw/1280):1)
 const backingWidth=Math.round(Math.max(1280,Math.min(1920,dw))*backingScale)
 const backingHeight=Math.round(ui.frameHeight*backingScale)
 if(canvas.width!==backingWidth)canvas.width=backingWidth
 if(canvas.height!==backingHeight)canvas.height=backingHeight

}
function targets(){
 const bs=painter.buttons(),hash=TideLang.label+ui.frameHeight+'|'+ui.mode+ui.format+(ui.cup?tr(ui.cup.label)+ui.cup.done:'')+':'+bs.map(o=>[o.id,o.x,o.y,o.w,o.h].join('/')).join('-')
 if(hash===buttonCache)return
 buttonCache=hash
 const root=by('targets');root.textContent=''
 for(const b of bs){
  const el=document.createElement('button');el.type='button';el.dataset.ui=b.id
  if(b.id==='language')el.lang=TideLang.en?'ko':'en'
  const tournamentText=ui.cup?(ui.cup.done?tr("새 토너먼트"):tr(ui.cup.label)+(ui.cup.watch?tr(" 관전"):tr(" 시작"))):ui.format==='cup'?tr("8강 대진표 보기"):''
  el.setAttribute('aria-label',tournamentText&&(b.id==='start'||b.id==='again'&&game?.phase==='result')?tournamentText:b.id==='start'&&ui.mode==='training'?tr("연습 시작"):b.id==='resume'&&!game?tr("선택 완료"):ui.touch&&/^tag[01]$/.test(b.id)?(Number(b.id.at(-1))+1)+tr("P 태그"):b.id==='title'&&ui.online?tr("방 나가기"):names[b.id]||b.id)
  Object.assign(el.style,{left:b.x/12.8+'%',top:b.y*100/ui.frameHeight+'%',width:b.w/12.8+'%',height:b.h*100/ui.frameHeight+'%'})
  root.append(el)
 }
}
function render(){
 if(!painter||stopped)return
 if(game?.tag&&(game.f[ui.online?friends.side:0].id!==document.body.dataset.fighter||game.f[ui.online?1-friends.side:1].id!==document.body.dataset.rival))updateLayout()
 if(ui.book){movePanel.show(ui);return}
 movePanel.hide()
 painter.paint(ui,game);targets()
 if(game&&!by('pad').hidden)controls.sync(game,ui.easy)
}
function clearPlay(){
 if(ui.online){
  for(const key of new Set(onlineSources.values()))friends.duel?.key(key,false)
  onlineSources.clear();controls.clear();return
 }
 clearInputs()
 controls.clear()
}
function clearInputs(){
 if(game&&!ui.demo&&!ui.director)for(let i=0;i<2;i++)for(const k of ['l','r','w','g','d','u'])game.key(i,k,false)
 heldSources.clear();keysWaiting.fill(null)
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
let finishPage
function readEffects(){
 if(!finishPage)finishPage=readImage(SRC.finish42,11000).then(im=>{img.finish42=im;return im},()=>{finishPage=null})
 return finishPage
}
function loadDecor(){
 readEffects()
 for(const k of Object.keys(SRC.preview)){
  const preview=SRC.preview[k]
  const prime=SRC.image[k]
  // Upgrade the selection art in place. Network failure leaves the embedded copy intact.
  if(preview)readImage(preview,3500).then(im=>{if(!img[k])img[k]=im}).catch(()=>{})
  if(prime&&prime!==preview)readImage(prime,8500).then(im=>{img[k]=im}).catch(()=>{})
 }
}
async function readSheet(id){
 readEffects()
 const pair=SRC.dimensions[id],normal=SRC.image[id],small=SRC.small[id]
 const urls=normal&&normal!==small?[normal,small]:[small]
 // Decode each extension atlas in parallel with its base, including on slow connections.
 const detail=readImage(SRC.ink43[id],11000).catch(()=>null)
 const ink=readImage(id==='mira'?SRC.miraV4:SRC.ink41[id],11000).catch(()=>null)
 for(const url of urls){
  try{
   const im=await readImage(url,url===normal&&url!==small?4800:6500)
   const dx=im.naturalWidth/pair[0],dy=im.naturalHeight/pair[1]
   if(Math.abs(dx-dy)>.001||dx<.48||dx>1.001)continue
   if(id==='mira'){
    im.v4=await ink||await readImage(SRC.miraV4,7000)
    if(im.v4.naturalWidth!==3584||im.v4.naturalHeight!==2208)throw Error('mira V4')
   }else{
    im.v41=await ink||await readImage(SRC.ink41[id],7000)
    const width=normal?1792:1120
    if(im.v41.naturalWidth!==width||im.v41.naturalHeight!==width*9/7)throw Error('V4.1 ink')
   }
   im.v43=await detail||await readImage(SRC.ink43[id],7300)
   const size=normal?448:224
   if(im.v43.naturalWidth!==4*size||im.v43.naturalHeight!==(id==='tae'?7:3)*size*6/7)throw Error('V4.3 ink')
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
 if(!by('retryLoad').hidden)by('retryLoad').textContent=tr("다시 시도")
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
  ui.director=director;ui.speed=1;ui.demo=demo;ui.pause=ui.book=ui.padSettings=false
  game=next;discardOutside(pair)
  ptr=0;delta=0;stamp=performance.now()
  waitForFight=null
  updateLayout();render();loading.hidden=true
  audioState(true)
 }
 if(pair.every(id=>img[id])){done();return}
 let n=0
 const progress=()=>showStatus(names[first]+tr(" 대 ")+names[second]+tr("  ·  동작 불러오는 중  ")+n+' / '+pair.length,null,true)
 progress()
 const preview=pair.map(id=>useSheet(id).then(im=>{
  if(token!==attempt)return
  img[id]=im;n++;progress()
 }))
 Promise.all(preview).then(done,e=>{
  if(token!==attempt)return
  attempt++
  const id=names[e.message]||tr("선수")
  showStatus(id+tr(" 동작을 불러오지 못했습니다. (M01)"),()=>{
   waitForFight=null;start(demo,director)
  },true)
 }).catch(e=>reportProblem('M02',e))
}
function reportProblem(code,e){
 if(stopped)return
 stopped=true;window.tideProblem=true
 if(tune)try{tune.pause()}catch(ignore){}
 if(typeof console!=='undefined')console.error('IRON TIDE '+code,e)
 showStatus(tr("화면을 열지 못했습니다. 다시 시도해 주세요. (")+code+')',()=>location.reload(),false)
}
function stopBlur(){
 if(ui.online){clearPlay();audioState();return}
 if(game&&!waitForFight&&!ui.pause&&!ui.book&&game.phase!=='result'){ui.pause=true;clearPlay();audioState();updateLayout();render()}
}
function switchLanguage(){
 TideLang.toggle()
 refreshNames()
 movePanel.localize()
 for(const option of by('friendTeam').querySelectorAll('option'))option.textContent=names[option.value]
 if(friends.shown)friends.refresh()
 buttonCache=''
 updateLayout()
 render()
}
function select(id){
 if(!painter||!id||stopped||waitForFight)return
 if(id==='language'){switchLanguage();return}
 setupAudio()
 if(!game&&!ui.pause&&!ui.book&&!ui.cup&&['cycle0','cycle1'].includes(id)){
  let second=id==='cycle1',who=second?ui.second:ui.first,opp=second?ui.first:ui.second
  let next=(roster.indexOf(who)+1)%roster.length
  if(roster[next]===opp)next=(next+1)%roster.length
  id=(second?'vs_':'')+roster[next]
 }
 if(id==='wide'){toggleFullscreen();return}
 if(id==='closeFullscreen'){showFullscreenHelp(false);return}
 if(ui.fullscreenHelp||friends.shown)return
 if(id.startsWith('practice/')&&ui.book&&!game&&!ui.online&&!ui.cup){
  const [,lead,mate]=id.split('/')
  if(!roster.includes(lead)||mate&&!roster.includes(mate))return
  ui.first=lead
  if(ui.second===lead||ui.second===mate)ui.second=roster.find(v=>v!==lead&&v!==mate)
  ui.mode='training';ui.format=mate?'tag':'single';ui.mirror=mate===lead
  if(mate)ui.reserves=Tide.partners(lead,ui.second,[mate])
  bookLink(null);ui.book=ui.pause=ui.padSettings=false
  movePanel.hide();updateLayout();render()
  start();return
 }
 if(League44.visible())return
 if(id==='world'&&!game){League44.open();return}
 if(id==='friends'&&!game){friends.show();return}
 if(ui.ranked&&(id==='title'||id==='again')){if(id==='title')League44.cancel();return}
 if(ui.online){
  if(id==='title'){friends.exit();return}
  if(id==='again'){
   if(game?.phase==='result')friends.show()
   return
  }
  if(id==='easy')return
 }
 if(id==='quickMenu'){
  if(!game||game.phase==='result')return
  ui.padSettings=!ui.padSettings
  ui.pause=ui.padSettings
  clearPlay();updateLayout();audioState();render()
  if(ui.padSettings)by('pauseActions').querySelector('[data-ui=quickMenu]').focus()
  return
 }
 if(id==='advanced'){
  ui.padSettings=false
  ui.pause=true
  updateLayout();render()
  return
 }
 if(ui.book&&['guide','pause','settings'].includes(id))id='back'
 if(/^skin[012]$/.test(id))ui.theme=+id[id.length-1]
 if(id==='guide'&&!ui.pause)return
 if(['guide','quickGuide','readMoves'].includes(id)){
  bookOrigin=id==='quickGuide'?'quick':id==='readMoves'?'lobby':'settings'
  ui.padSettings=false;ui.pause=true;ui.book=true
  ui.guide=game?.f[ui.online?friends.side:0].id||ui.first;clearPlay()
 }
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
  if(ui.online){if(side===friends.side)friends.duel?.key('tag',true)}
  else if(!side||game.opts.mode==='local')game.key(side,'tag')
 }
 else if(id==='back'){
  ui.book=false;bookLink(null)
  ui.padSettings=bookOrigin==='quick'&&!!game&&game.phase!=='result'
  ui.pause=ui.padSettings||bookOrigin==='settings'&&game?.phase!=='result'
  bookOrigin='settings'
 }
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
 else if(id==='title'){clearPlay();ui.cup=null;game=null;discardOutside([]);ui.pause=ui.demo=ui.director=ui.book=ui.padSettings=false}
 else if(roster.includes(id)){
  if(ui.book){ui.guide=id;bookLink(id)}
  else if(!game&&!ui.pause){if(id===ui.second)ui.second=ui.first;ui.first=id}
 }else if(id.startsWith('vs_')&&roster.includes(id.slice(3))&&!game&&!ui.pause){
  const next=id.slice(3);if(next===ui.first)ui.first=ui.second;ui.second=next
 }
 else if(!game&&!ui.cup&&['local','cpu','training'].includes(id)){ui.mode=id;if(ui.format==='cup'&&id!=='cpu')ui.format='single'}
 else if(id==='level')ui.level=(ui.level+1)%3
 else if(id==='mute'){ui.muted=!ui.muted;if(!ui.muted)setupAudio()}
 else if(id==='quiet')ui.quiet=!ui.quiet
 else if(id==='effects')ui.reduced=!ui.reduced
 else if(id==='pad'){
  controls.clear();padPref=!padPref;padManual=true;prefs()
  if(ui.padSettings){ui.padSettings=false;ui.pause=false}
 }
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
function canPlay(){return !!game&&game.play&&(game.opts.mode==='online'||!ui.demo&&!ui.director&&!ui.pause&&!ui.book&&!ui.fullscreenHelp)}
function flush(i){
 const p=keysWaiting[i]
 if(!p)return
 if(canPlay())game.push(i,p.down?'d'+p.cmd:p.cmd)
 keysWaiting[i]=null
}
function input(src,i,cmd,pressed){
 if(game?.opts.mode==='online'){netInput(src,i,cmd,pressed);return}
 playInput(src,i,cmd,pressed)
}
function playInput(src,i,cmd,pressed){
 if(!pressed){
  const obj=heldSources.get(src);heldSources.delete(src)
  if(!obj||!game||ui.demo||ui.director)return
  if((keysWaiting[obj.i]&&keysWaiting[obj.i].source)===src)flush(obj.i)
  if(obj.charge)game.key(obj.i,'u',false)
  if(!Array.from(heldSources.values()).some(q=>q.cmd===obj.cmd&&q.i===obj.i))game.key(obj.i,obj.cmd,false)
  return
 }
 if(!game||waitForFight||heldSources.has(src)||game.opts.mode!=='online'&&(ui.demo||ui.director||ui.pause||ui.book||ui.fullscreenHelp||i===1&&game.opts.mode!=='local'))return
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
 if(typeof League44!=='undefined'&&League44.visible())return
 if(typeof friends!=='undefined'&&friends.shown){if(k==='Escape')friends.exit();return}
 if(ui.book&&['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(k)){
  const pane=by('moveBook').querySelector('.mbScroll')
  if(pane){ev.preventDefault();const n=k.startsWith('Page')?pane.clientHeight*.88:54;pane.scrollTop=k==='Home'?0:k==='End'?pane.scrollHeight:pane.scrollTop+(k.endsWith('Up')?-n:n)}
  return
 }
 if(document.activeElement?.id==='padOpacity'&&k!=='Escape')return
 if((k==='Space'||k==='Enter')&&document.activeElement&&document.activeElement.tagName==='BUTTON')return
 const num=/^(?:Digit|Numpad)([1-9])$/.exec(k)
 const found=ui.easy&&num?[1,['j','k','auto','y','u','i','t','n','m'][+num[1]-1]]:dict[k]
 if(!found&&!['Space','Enter','Escape','KeyR','KeyB','KeyC','KeyV','KeyF'].includes(k))return
 ev.preventDefault()
 if(ev.repeat)return
 setupAudio()
 if(ui.fullscreenHelp){if(k==='Escape')select('closeFullscreen');return}
 if(ui.padSettings){if(k==='Escape')select('quickMenu');return}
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
 if(k==='KeyF')return select('wide')
 if(!game){
  if(k==='Space'||k==='Enter'){select('start');return}
  if(ui.cup)return
  if(ui.format!=='single'&&['KeyQ','Digit0','Numpad0'].includes(k))select(k==='KeyQ'?'partner0':'partner1')
  if(['KeyA','KeyD'].includes(k))select(cycle(ui.first,k==='KeyA'))
  if(['ArrowLeft','ArrowRight'].includes(k))select('vs_'+cycle(ui.second,k==='ArrowLeft'))
  if(['ArrowUp','ArrowDown','KeyW','KeyS'].includes(k))select(['cpu','local','training'][(['cpu','local','training'].indexOf(ui.mode)+(['ArrowUp','KeyW'].includes(k)?2:1))%3])
  return
 }
 if(game.opts.mode==='online'&&game.phase!=='result'){
  if(k==='Space')return input(k,friends.side,'g',true)
  if(found&&found[0]===0)return input(k,friends.side,found[1],true)
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))return input(k,friends.side,dict[k][1],true)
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
 const slider=by('padOpacity')
 slider.addEventListener('input',()=>{setPadOpacity(slider.valueAsNumber);prefs()})
 by('padOpacityReset').addEventListener('click',()=>{setPadOpacity(defaultPadOpacity);prefs()})
 window.addEventListener('blur',()=>{clearPlay();stamp=0})
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){stopBlur();if(ui.ranked&&game)friends.room?.wake()}
  else if(ui.online)audioState()
  stamp=0
 })
 let pendingLayout=0
 const resize=()=>{
  if(pendingLayout)return
  pendingLayout=requestAnimationFrame(()=>{
   pendingLayout=0
   const bounds=viewportBounds()
   const changed=['width','height','left','top'].some(k=>screenEl.style.getPropertyValue('--screen-'+k)!==bounds[k]+'px')
   if(changed)controls.clear()
   updateLayout(bounds)
   render()
  })
 }
 window.addEventListener('resize',resize)
 document.addEventListener('fullscreenchange',resize)
 document.addEventListener('webkitfullscreenchange',resize)
 window.visualViewport?.addEventListener('resize',resize)
 window.visualViewport?.addEventListener('scroll',resize)
 window.addEventListener('scroll',resize,{passive:true})
 window.addEventListener('pagehide',stopBlur)
 // Some embedded browsers report a mouse until their first real touch.
 window.addEventListener('pointerdown',ev=>{
  if(ev.pointerType==='touch'&&!padManual&&!padPref&&ev.target!==by('padBtn')){
   padPref=true;updateLayout()
  }
 },true)
 window.addEventListener('keydown',keydown)
 window.addEventListener('keyup',ev=>{input(ev.code,0,null,false)})
 by('targets').addEventListener('pointermove',ev=>{
  const b=canvas.getBoundingClientRect()
  painter.point((ev.clientX-b.left)*1280/b.width,(ev.clientY-b.top)*ui.frameHeight/b.height)
 })
 by('targets').addEventListener('pointerleave',()=>painter.point(-1,-1))
 by('targets').addEventListener('pointerdown',ev=>{
  const button=ev.target.closest('[data-ui]');if(!button)return
  const b=canvas.getBoundingClientRect()
  ui.pressed=button.dataset.ui
  painter.tap((ev.clientX-b.left)*1280/b.width,(ev.clientY-b.top)*ui.frameHeight/b.height)
  render()
 })
 for(const key of ['pointerup','pointercancel','blur'])window.addEventListener(key,()=>{ui.pressed=''})
 screenEl.addEventListener('click',ev=>{
  const b=ev.target.closest('[data-ui]')
  if(!b||stopped||waitForFight||ui.fullscreenHelp&&!b.closest('#fullscreenHelp'))return
  b.blur();select(b.dataset.ui)
 })

}
function advance(ms,paintNow=true){
 if(!stamp)stamp=ms
 delta+=Math.min(ui.ranked?250:100,Math.max(0,ms-stamp))*(ui.director&&!ui.pause?ui.speed:1);stamp=ms
 let count=0
 while(delta>=1000/60){
  delta-=1000/60;count++;ui.t++
  if(!game||game.phase==='result')continue
  if(ui.online){
   let before
   friends.duel?.advance(()=>{before=game.phase},()=>advanceMatch(before))
   continue
  }
  if(ui.pause||ui.fullscreenHelp||ui.book)continue
  if(ui.demo){
   while(ptr<TAPE.length&&TAPE[ptr][0]===game.tick){
    const [,i,k,v]=TAPE[ptr++];game.key(i,k,!!v)
   }
  }else for(let i=0;i<2;i++)if(keysWaiting[i]&&keysWaiting[i].at<=game.tick)flush(i)
  const before=game.phase
  game.step()
  advanceMatch(before)
 }
 if(count&&paintNow)render()
}
function advanceMatch(before){
 if(before==='intro'&&game.play&&!ui.demo)for(const p of heldSources.values())game.key(p.i,p.cmd,true)
 if(before==='fight'&&game.phase!=='fight'){
  if(ui.online)clearInputs()
  else clearPlay()
 }
 if(game.phase==='result'){if(ui.ranked)friends.room?.wake();if(ui.online&&ui.book)ui.book=ui.pause=false;if(ui.cup&&!ui.demo)ui.cup.accept(game);updateLayout();audioState()}
 playEvents(game.events)
}
function frame(ms){
 if(stopped)return
 try{
  if(ui.ranked&&game){
   // Competition runs on its own 60 Hz clock. A throttled paint loop on
   // a phone / embedded window must not hold up the other fighter.
   if(!document.hidden)render()
  }else if(!waitForFight&&!document.hidden&&!League44.visible())advance(ms)
  else stamp=0
  requestAnimationFrame(frame)
 }catch(e){reportProblem('F01',e)}
}
function boot(){
 if(!ctx)throw Error('canvas')
 painter=Art.Painter(ctx,img,ATLAS)
 register()
 setPadOpacity(padOpacity)
 by('cancelLoad').onclick=undoStart
 const showLobby=TideLaunch.apply(location,ui,roster)
 const requested=new URLSearchParams(location.search).get('moves')
 if(roster.includes(requested)&&!friends.invitation){bookOrigin='link';ui.guide=requested;ui.pause=ui.book=true
  const move=new URLSearchParams(location.search).get('show')
  if(move==='super'||roster.includes(move))ui.featured=move}
 updateLayout()
 render()
 window.tideReady=true;window.tideProblem=false
 loading.hidden=true
 friends.bind()
 League44.bind()
 if(showLobby&&!ui.book&&!friends.invitation&&!League44.visible()){
  const u=new URL(location.href)
  for(const name of ['friends','lead','rival','mates'])u.searchParams.delete(name)
  try{history.replaceState(history.state,'',u)}catch{}
  friends.show()
 }
 requestAnimationFrame(frame)
 loadDecor()
}
try{boot()}catch(e){reportProblem('B01',e)}
