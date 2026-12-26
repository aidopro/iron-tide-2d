// Ranked singles share OnlineDuel with invite rooms. The public pool uses
// only our same-origin relay so strangers never exchange ICE addresses.
const League44=(()=>{
 const q=id=>document.getElementById(id)
 const number=n=>(n>0?'+':'')+n
 const lock='<svg viewBox="0 0 18 20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 9V6a4 4 0 0 1 8 0v3"/><rect x="2" y="9" width="14" height="9" rx="2"/><path d="M9 12v3"/></svg>'
 const arrow='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M2 12h19M13 4l8 8-8 8"/></svg>'
 const face=h=>SRC.image[h+'Face']||SRC.preview[h+'Face']
 const esc=s=>String(s).replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const title=id=>tr(Tide.cast[id].name)
 const msg={LOCKED:'아직 해금되지 않은 선수입니다.',BUSY:'다른 탭에서 대전 중입니다. 대전을 종료한 뒤 다시 시도하세요.',OFFLINE:'서버에 연결할 수 없습니다. 네트워크를 확인해 주세요.',ASSETS:'선수 동작을 불러오지 못했습니다.',LEFT:'상대가 대전에서 나갔습니다.',LOST:'상대의 연결이 끊겼습니다.',CLOSED:'대전 연결이 종료됐습니다.',DESYNC:'양쪽 경기 진행이 일치하지 않습니다.',MISMATCH:'두 경기 결과가 달라 점수를 반영하지 않았습니다.',VERSION:'새 버전으로 다시 접속해 주세요.',STORAGE:'게스트 전적을 보존하려면 브라우저의 사이트 저장 공간을 허용해 주세요.'}
 let lastReceipt=null
 let guest='',view='fight',profile=null,selected='mira',task=null,serial=0,interval,stamp0=0
 const games=()=>profile.me.wins+profile.me.losses
 const waiting=()=>!!task&&!task.room
 const el=()=>q('world')
 const visible=()=>!!el()?.open
 const note=text=>{q('wNote').hidden=!text;q('wNote').textContent=text||''}
 const html=(id,v)=>{q(id).innerHTML=v}
 const action=(id,text,alt=false)=>'<button class="'+(alt?'wAlt':'wCta')+'" data-w="'+id+'">'+text+'</button>'
 const ai=(id,text)=>action(id,text+' '+arrow)
 function key(){
  if(guest)return guest
  try{
   const k='tide.world.guest.v1'
   if(!/^[a-f0-9]{32}$/.test(localStorage.getItem(k)||''))localStorage.setItem(k,roomId())
   return guest=localStorage.getItem(k)
  }catch{throw Error('STORAGE')}
 }
 async function request(op,args={},leave=false){
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),op==='sync'?4500:8500)
  try{
   const r=await fetch('/api/world',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json'},signal:ctl.signal,keepalive:leave,body:JSON.stringify({guest:key(),op,...args})})
   const d=await r.json()
   if(!r.ok||d.error)throw Object.assign(Error(d.error||'OFFLINE'),{seconds:d.seconds})
   return d
  }finally{clearTimeout(timer)}
 }
 function tabs(mode){
  view=mode
  for(const b of q('wNav').querySelectorAll('button')){
   b.setAttribute('aria-pressed',String(b.dataset.tab===mode))
   b.disabled=!!task||!profile
  }
  q('wExit').hidden=!!task
  q('wLanguage').hidden=!!task
 }
 function art(id){
  const c=Tide.cast[id],k=id==='mira'?'stage':id+'Stage'
  el().style.setProperty('--bg','url("'+(SRC.image[k]||SRC.preview[k])+'")')
  el().style.setProperty('--dim',c.deep);el().style.setProperty('--hl',c.col)
  const p=q('wBig')
  p.onerror=()=>{p.onerror=null;p.src=SRC.preview[id+'Face']}
  p.src=face(id);q('wHero').textContent=c.eng
  q('wStyle').textContent=TideLang.en?tr(c.style):c.name+' · '+c.style
  q('wMove').textContent=tr("필살기  ")+tr(c.super)
 }
 function info(){
  const m=profile.me
  const stat=(name,val)=>'<div class="wStat"><b>'+val+'</b><small>'+name+'</small></div>'
  html('wInfo','<div class="wlID">'+esc(m.alias)+'<small>'+(m.account?tr("계정에 저장"):tr("이 브라우저의 게스트"))+'</small></div>'+stat(tr("점수"),m.rating)+stat(tr("순위"),m.place?'#'+m.place:'—')+stat(tr("승 / 패"),m.wins+' / '+m.losses))
 }
 function matches(n){return TideLang.en?n+(n===1?' match':' matches'):n+'경기'}
 function progress(){
  const n=games(),k=Object.keys(profile.unlocks).find(id=>profile.unlocks[id]>n)
  return '<div class="wSub">'+(k?'<div class="wlLine"><span>'+title(k)+tr(" 해금까지 ")+matches(profile.unlocks[k]-n)+"</span><span>"+n+' / '+profile.unlocks[k]+'</span></div><div class="wMeter"><i style="width:'+100*n/profile.unlocks[k]+'%"></i></div>':("<span class=\"wMint\">"+tr("8명 모두 해금 완료")+"</span>"))+'</div>'
 }
 function rosterView(){
  const n=games(),u=profile.unlocks,locked=u[selected]>n
  let body=("<div class=\"wlLine\"><h3>"+tr("랭킹전 선수 선택")+"</h3><span class=\"wSub\">"+tr("1 대 1  ·  두 라운드 선승")+"</span></div><div class=\"wlGrid\">")
  for(const id of Tide.fighters){
   const left=u[id]-n
   body+='<button data-hero="'+id+'" class="'+(left>0?'wLock':'')+'" aria-label="'+title(id)+(left>0?' · '+(TideLang.en?matches(left)+' to unlock':left+'경기 후 해금'):'')+'" aria-pressed="'+(selected===id)+'"><img alt="" src="'+face(id)+'">'+(left>0?'<i>'+lock+(TideLang.en?left+' more':matches(left))+'</i>':'')+'<span>'+title(id)+'</span></button>'
  }
  html('wContent',body+'</div>'+progress())
  html('wActions',(locked?action('available',tr("사용 가능한 선수로 변경"),true):ai('find',tr("자동 매칭 시작")))+'<div class="wSub">'+(locked?(TideLang.en?title(selected)+' unlocks after '+matches(u[selected])+' in ranked play. Already playable in other modes.':title(selected)+'는 랭킹전 '+u[selected]+'경기 완주 시 열립니다. 다른 모드에서는 바로 쓸 수 있어요.'):tr("초대 없이 다른 플레이어를 찾습니다. 승패와 관계없이 완주하면 해금 횟수가 쌓입니다."))+'</div>')
 }
 function historyView(ranks){
  const {me,ranks:list,history}=profile
  const items=ranks?list:history
  const headline=ranks?tr("세계 랭킹"):tr("최근 경기")
  const desc=ranks?tr("상위 50명  ·  점수순"):tr("승률 ")+(games()?Math.round(me.wins*100/games()):0)+tr("%   ·   최고 ")+me.best+tr("연승")
  let s='<div class="wlLine"><h3>'+headline+'</h3><span class="wSub">'+desc+'</span></div><div class="wList" tabindex="0">'
  if(!items.length)s+='<p class="wEmpty">'+(ranks?tr("아직 순위가 없습니다."):tr("아직 완주한 랭킹전이 없습니다."))+("<br><span class=\"wSub\">"+tr("첫 대전을 마치면 여기에 표시됩니다.")+"</span></p>")
  for(const r of items){
   const mine=r.alias===me.alias
   if(ranks)s+='<div class="wRow '+(mine?'wMe':'')+'"><span class="wPos '+(r.place<=3?'wGold':'')+'">'+r.place+'</span><img alt="'+title(r.hero)+'" src="'+face(r.hero)+'"><div><b>'+esc(r.alias)+(mine?tr(" · 나"):'')+'</b><small class="wSub">'+r.wins+tr("승 ")+r.losses+tr("패 · ")+r.streak+(tr("연승")+"</small></div><b class=\"wDelta\">")+r.rating+'</b></div>'
   else{
    const date=new Date(r.finished),cd=[date.getMonth()+1,date.getDate()].join('/')+' '+[date.getHours(),date.getMinutes()].map(v=>String(v).padStart(2,'0')).join(':')
    s+='<div class="wRow"><strong class="'+(r.won?'wMint':'wPink')+'">'+(r.won?tr("승"):tr("패"))+'</strong><img alt="'+title(r.hero)+'" src="'+face(r.hero)+'"><div><b>'+title(r.hero)+' '+r.score.join(' – ')+' '+title(r.against)+'</b><time>'+esc(r.rival)+' · '+cd+'</time></div><b class="wDelta '+(r.won?'wMint':'wPink')+'">'+number(r.delta)+'<small class="wSub">'+r.rating+(tr("점")+"</small></b></div>")
   }
  }
  html('wContent',s+'</div>'+(!ranks?progress():''))
  html('wActions',action('refresh',tr("새로고침"),true)+'<div class="wSub">'+(ranks?tr("1,000점에서 시작합니다. 상대 점수와 승패에 따라 점수가 달라집니다."):tr("최근 30경기만 표시합니다. 중단된 경기와 친구 대전은 제외됩니다.")+(me.account?'':tr(" 게스트는 사이트 데이터를 지우면 전적을 다시 불러올 수 없습니다.")))+'</div>')
 }
 function show(mode='fight',message=''){
  if(!profile||task)return
  lastReceipt=null;tabs(mode);info();art(selected);note(message)
  if(mode==='fight')rosterView()
  else historyView(mode==='ranks')
 }
 function failure(e){
  const c=e?.message||e
  return c==='COOL'?tr("중도 퇴장 후 ")+e.seconds+tr("초 뒤에 매칭할 수 있습니다."):tr(msg[c])||tr("랭킹 서버에 연결할 수 없습니다. 다시 시도해 주세요.")
 }
 async function load(mode='fight',message='',result){
  lastReceipt=null
  const which=++serial
  profile=null;tabs(mode);note(message)
  html('wContent',("<div class=\"wScan\" role=\"status\">"+tr("전적 불러오는 중…")+"<span class=\"wPulse\"></span></div>"));html('wInfo','');html('wActions','')
  if(location.protocol==='file:'){
   html('wContent',("<div class=\"wEmpty\">"+tr("랭킹전은 웹에서 이용할 수 있습니다.")+"</div>"))
   html('wActions',("<a href=\"https://iron-tide-2d.aidopro.chatgpt.site/?league=1&amp;lang="+(TideLang.en?'en':'ko')+"\" class=\"wCta\">"+tr("웹 랭킹전 열기")+"</a>"));return
  }
  try{
   const res=await request('profile')
   if(which!==serial||!visible())return
   profile=res
   if(result){info();tabs('fight');outcome(result);return}
   if(profile.unlocks[selected]>games())selected='mira'
   show(mode,message)
  }catch(e){
   if(which!==serial)return
   html('wContent','<p class="wEmpty">'+esc(failure(e))+'</p>');html('wActions',action('refresh',tr("다시 연결")))
  }
 }
 function open(){
  if(task||friends.room||game||friends.shown||ui.cup)return
  if(TideLaunch.isPages(location))return TideLaunch.go('world',ui)
  clearPlay();selected=ui.first;art(selected);el().showModal();load()
 }
 function back(){
  if(task){cancel();return}
  serial++;el().close()
  if(new URLSearchParams(location.search).has('league')){
   const u=new URL(location.href);u.searchParams.delete('league');history.replaceState(null,'',u)
  }
  updateLayout();render()
 }
 function clearTimers(t){
  clearInterval(interval);clearInterval(t?.stepper);clearTimeout(t?.poll);clearTimeout(t?.timeout)
  q('friendReconnect').hidden=true
 }
 function reset(t){
  clearTimers(t);task=null
  ui.ranked=false
  if(t?.room)friends.exit()
  q('friendReconnect').textContent=tr("친구와 다시 연결하는 중…")
 }
 function quit(t,op='cancel'){
  if(!t)return Promise.resolve()
  return request(op,{ticket:t.ticket},true).catch(()=>{})
 }
 function cancel(){
  if(!task)return
  const t=task
  if(t.room&&game&&game.phase!=='result'){
   if(!window.confirm(tr("랭킹전에서 나갈까요? 진행 중인 경기는 무효가 되며 30초 동안 재매칭이 제한될 수 있습니다.")))return
  }
  if(game?.phase==='result')return
  if(!t.room)quit(t)
  reset(t);if(!visible())el().showModal();show('fight',tr("대전을 취소했습니다."))
 }
 function fail(t,e){
  if(t!==task)return
  if(!t.room)quit(t)
  reset(t);if(!visible())el().showModal();load('fight',failure(e))
 }
 function clock(){
  const s=Math.max(0,Math.floor((Date.now()-stamp0)/1000))
  const label=q('wClock')
  if(label)label.textContent=[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
 }
 function find(){
  if(!profile||task||profile.unlocks[selected]>games())return
  setupAudio()
  const t=task={ticket:roomId(),hero:selected,miss:0}
  tabs('fight');note('')
  html('wContent',("<div class=\"wScan\"><h3>"+tr("상대 찾는 중")+"</h3><strong id=\"wClock\">00:00</strong><span class=\"wPulse\"></span><p class=\"wSub\">"+tr("다른 플레이어가 참여하면 자동으로 시작합니다.")+"<br>"+tr("매칭을 기다리는 동안 이 창을 열어 두세요.")+"</p></div>"))
  html('wActions',action('stop',tr("매칭 취소"),true))
  q('wActions').firstChild.focus({preventScroll:true})
  stamp0=Date.now();interval=setInterval(clock,500)
  poll(t)
 }
 async function poll(t){
  try{
   const r=await request('find',{ticket:t.ticket,hero:t.hero})
   if(t!==task)return
   t.miss=0;note('')
   if(r.match)return pair(t,r.match)
  }catch(e){
   if(t!==task)return
   if(['COOL','LOCKED','PROFILE','BUSY','DENIED','DATA'].includes(e.message)||++t.miss>=3){fail(t,e);return}
   note(tr("다시 연결하는 중…"))
  }
  t.poll=setTimeout(()=>poll(t),1800)
 }
 function pair(t,m){
  clearTimers(t)
  t.match=m
  const side=m.side,peer=1-side,their=m['hero'+peer]
  html('wContent','<div class="wScan"><img class="wMatch" alt="'+title(their)+'" src="'+face(their)+'"><h3>'+title(their)+' · '+esc(m['name'+peer])+'</h3><p>'+m['rating'+peer]+(tr("점")+"</p><span class=\"wPulse\"></span><p class=\"wSub\">"+tr("상대를 찾았습니다. 내 위치는")+" ")+(side?tr("오른쪽 2P"):tr("왼쪽 1P"))+(tr("입니다.")+"</p></div>"))
  html('wActions',action('stop',tr("대전 취소"),true))
  const next=t.room=new TideRoom({room:m.id,tag:false,rtc:null,api:async(data,leave)=>{
   if(data.op==='close')return quit(t,'close')
   let resp
   try{resp=await request('sync',{packet:data.packet,ticket:t.ticket,room:m.id,side})}
   catch(e){
    if(['MISMATCH','DATA','DENIED','CLOSED','SIZE'].includes(e.message))fail(t,e)
    throw e
   }
   if(resp.receipt&&t===task&&!t.done){
    t.done=true
    setTimeout(()=>complete(t,resp.receipt),360)
   }
   return resp
  },receive:()=>{if(duel.peer&&!duel.want)duel.ready()},fail:reason=>fail(t,reason)})
  next.side=side;next.key=t.ticket;next.joined=true;next.opened=next.lastContact=next.now()
  const duel=new OnlineDuel({side,tag:false,team:[t.hero],ranked:true,
   prepare:o=>friends.prepare(next,{...o,ranked:true}),
   begin:g=>{
    if(t!==task)return
    clearTimers(t);el().close();friends.begin(g)
    t.stepper=setInterval(()=>{
     if(t!==task||game!==g||g.phase==='result'||stopped)return
     try{advance(performance.now(),false)}catch(e){fail(t,'DESYNC')}
    },1000/60)
    interval=setInterval(()=>{
     if(g.tick!==t.seen){t.seen=g.tick;t.lastTick=Date.now()}
     else if(Date.now()-t.lastTick>37000){fail(t,'LOST');return}
     const busy=g.phase==='result'
     const box=q('friendReconnect')
     box.hidden=!next.behind&&!busy&&Date.now()-t.lastTick<3100
     box.textContent=busy?tr("두 경기 결과를 확인하는 중…"):tr("상대와 다시 연결하는 중…")
    },450)
   },
   apply:(s,k,down)=>playInput('online:'+s+':'+k,s,k,down),
   onError:e=>fail(t,e),wake:()=>next.wake()})
  friends.previousEasy=ui.easy;friends.room=next;friends.duel=duel
  ui.easy=ui.online=ui.ranked=true;ui.pause=ui.book=ui.padSettings=false
  t.timeout=setTimeout(()=>fail(t,'LOST'),44000)
  next.start(duel)
 }
 function complete(t,receipt){
  if(t!==task)return
  const old=games(),rival=t.match['name'+(1-t.match.side)]
  t.room.close(false)
  reset(t);el().showModal()
  load('fight','',{...receipt,old,rival})
 }
 function outcome(r){
  lastReceipt=r
  const opened=Tide.fighters.filter(id=>profile.unlocks[id]>r.old&&profile.unlocks[id]<=games())
  html('wContent','<div class="wOutcome"><h3 class="'+(r.won?'wMint':'wPink')+'">'+(r.won?tr("승리"):tr("패배"))+' · '+esc(r.rival)+'</h3><strong>'+r.score.join(' : ')+'</strong><h3>'+r.before+' → '+r.rating+(tr("점")+"  <span class=\"")+(r.won?'wMint':'wPink')+'">'+number(r.delta)+("</span></h3><p>"+tr("전적 저장 완료")+"</p></div>")+progress())
  if(opened.length)note(opened.map(title).join(' · ')+tr(" 해금 완료! 다음 경기부터 선택할 수 있어요."))
  html('wActions',ai('again',tr("다시 매칭"))+action('choose',tr("선수 변경"),true))
 }
 function bind(){
  el().addEventListener('cancel',e=>{e.preventDefault();back()})
  el().addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(!b||b.disabled)return
   const {tab,w,hero}=b.dataset
   if(b.id==='wExit')return back()
   if(w==='stop')return cancel()
   if(task)return
   if(w==='refresh')return load(view)
   if(b.id==='wLanguage'){
    switchLanguage()
    if(!profile){art(selected);load(view)}
    else if(lastReceipt){info();art(selected);outcome(lastReceipt)}
    else show(view)
    return
   }
   if(!profile)return
   if(tab)return show(tab)
   if(w==='find'||w==='again')return find()
   if(w==='choose')return show()
   if(hero||w==='available'){
    selected=hero||'mira';show()
    q('wContent').querySelector('[data-hero="'+selected+'"]').focus({preventScroll:true})
   }
  })
  window.addEventListener('pagehide',()=>{if(waiting()){quit(task);clearTimers(task);task=null}})
  window.addEventListener('pageshow',e=>{if(e.persisted&&(task||visible())){if(task)reset(task);if(!visible())el().showModal();load()}})
  if(new URLSearchParams(location.search).has('league')&&!friends.invitation&&!ui.book)open()
 }
 return {bind,visible,open,cancel}
})()
