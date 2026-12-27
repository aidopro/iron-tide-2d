const friends={
 room:null,duel:null,previousEasy:null,opening:false,message:'',
 get shown(){return !by('friendLobby').hidden},
 get side(){return this.room?.side??0},
 get available(){return location.protocol!=='file:'},
 get invitation(){return parseInvite(location.hash)},
 show(message=''){
  if(!message&&TideLaunch.isPages(location))return TideLaunch.go('friends',ui)
  if(!message&&!this.available)message='친구 대전은 웹 버전에서 할 수 있습니다.'
  this.message=message
  by('friendLobby').hidden=false
  clearPlay()
  updateLayout()
  render()
  this.refresh()
  by('friendTitle').focus()
 },
 refresh(){
  const duel=this.duel,room=this.room
  if(!this.available)by('friendWeb').href=TideLaunch.destination('friends',ui,TideLang.en?'en':'ko',this.invitation)
  by('friendFormat').hidden=!!room||this.opening
  for(const b of by('friendFormat').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.format===ui.format))
  by('friendCreate').hidden=!!room||!this.available
  by('friendCreate').disabled=this.opening
  by('friendExit').textContent=room?tr("방 나가기"):tr("닫기")
  by('friendLinkBox').hidden=!room||room.side!==0||this.opening
  by('friendTeam').hidden=!duel
  const team=duel?.team
  if(team){
   for(const [id,i] of [['friendLead',0],['friendMate',1]])by(id).value=team[i]||''
   by('friendMateRow').hidden=!duel.tag
  }
  for(const id of ['friendLead','friendMate'])by(id).disabled=!!duel?.locked
  by('friendReady').disabled=!duel?.peer||duel.locked||duel.playable||!!room?.behind
  by('friendReady').textContent=duel?.locked?tr("상대 준비 대기 중"):tr("준비 완료")
  const peer=duel?.peer
  const guest=peer?peer.team.map(id=>names[id]).join(' + '):''
  const opponent=guest?(peer.want>duel.epoch||peer.loaded&&duel.locked?tr("상대 준비 완료 · "):tr("상대 입장 · "))+guest:''
  if(by('friendOpponent').textContent!==opponent)by('friendOpponent').textContent=opponent
  const line=tr(this.message)||(this.opening?tr("방에 연결하는 중…"):duel?.locked&&duel.epoch===duel.want?tr("캐릭터 동작을 불러오는 중…"):
   room?.behind?tr("상대 연결을 기다리는 중…"):peer?tr("캐릭터를 고르고 두 사람 모두 준비 완료를 누르세요."):
   room?tr("초대 링크를 복사해서 친구에게 보내세요."):tr("방을 만들고 초대 링크를 보내세요."))
  if(by('friendStatus').textContent!==line)by('friendStatus').textContent=line
  const reconnect=!!(duel?.playable&&room?.behind&&!this.shown)
  by('friendReconnect').hidden=!reconnect
 },
 async open(code=''){
  if(this.opening||this.room||game)return
  if(TideLaunch.isPages(location))return TideLaunch.go('friends',ui,code)
  if(!this.available){this.show('친구 대전은 웹 버전에서 할 수 있습니다.');return}
  const tag=ui.format!=='single'
  this.opening=true;this.show()
  const next=new TideRoom({room:code,tag,receive:()=>this.refresh(),fail:reason=>this.fail(reason)})
  this.room=next
  try{
   await next.open()
   if(this.room!==next||next.stopped)return
   this.message=''
   this.previousEasy=ui.easy;ui.easy=true
   ui.online=true;ui.pause=ui.book=ui.padSettings=false
    const a=ui.first,b=ui.second
   const standby=Tide.partners(a,b,ui.reserves)[next.side]
   const lead=next.side?b:a
   const team=next.tag?[lead,standby]:[lead]
   const duel=new OnlineDuel({side:next.side,tag:next.tag,team,
    prepare:opts=>this.prepare(next,opts),
    begin:match=>this.begin(match),
    apply:(side,key,down)=>playInput('online:'+side+':'+key,side,key,down),
    onError:e=>this.fail(e),
    wake:()=>next.wake()
   })
   this.duel=duel;this.opening=false
   by('friendLink').value=invite(next.room)
   next.start(duel)
   this.refresh()
  }catch(e){
   if(this.room===next)this.fail(e.message)
  }
 },
 async prepare(room,options){
  const pair=[...new Set([options.first,options.second,...options.partners])]
  const images=await Promise.all(pair.map(useSheet))
  if(this.duel?.stopped||this.room!==room)throw Error('LEFT')
  pair.forEach((id,i)=>{img[id]=images[i]})
  return new Tide.Fight(options)
 },
 begin(match){
  clearInputs()
  game=match
  discardOutside([match.opts.first,match.opts.second,...(match.pair||[])])
  by('friendLobby').hidden=true
  ui.pause=ui.book=ui.padSettings=ui.demo=ui.director=false
  stamp=0;delta=0
  onlineSources.clear()
  setupAudio();updateLayout();render();audioState(true)
 },
 choose(){
  const duel=this.duel
  if(!duel)return
  const lead=by('friendLead').value
  let mate=by('friendMate').value
  if(lead===mate)mate=roster.find(id=>id!==lead)
  if(duel.choose(duel.tag?[lead,mate]:[lead])){this.room.wake();this.refresh()}
 },
 fail(reason){
  this.exit()
  const messages={VERSION:'두 사람 모두 새로고침한 뒤 같은 버전으로 새 방에 입장해 주세요.',FULL:'이미 두 사람이 있는 방입니다. 새 방을 만들어 주세요.',CLOSED:'닫혔거나 만료된 초대 링크입니다.',LEFT:'친구가 방에서 나갔습니다.',LOST:'친구와 연결이 끊겼습니다.',EXPIRED:'대기 시간이 지나 방이 닫혔습니다.',ASSETS:'캐릭터 동작을 불러오지 못했습니다.',DESYNC:'두 화면의 진행이 맞지 않아 대전을 종료했습니다. 새 방에서 다시 시도해 주세요.'}
  this.show(messages[reason]||'친구 대전 서버에 연결할 수 없습니다. 다시 시도해 주세요.')
 },
 exit(){
  const wasOnline=!!this.room||ui.online
  this.room?.close()
  if(this.duel)this.duel.stopped=true
  this.room=this.duel=null;this.opening=false;this.message=''
  if(this.previousEasy!==null)ui.easy=this.previousEasy
  this.previousEasy=null
  ui.online=false
  onlineSources.clear()
  by('friendLobby').hidden=true
  by('friendReconnect').hidden=true
  if(this.invitation)history.replaceState(null,'',location.pathname+location.search)
  if(wasOnline){
   clearInputs();game=null;ui.pause=ui.book=ui.padSettings=false
   discardOutside([])
   updateLayout();render();audioState()
  }else{updateLayout();render()}
 },
 async copy(){
  const field=by('friendLink')
  try{await navigator.clipboard.writeText(field.value);this.message='링크를 복사했습니다.'}
  catch{field.focus();field.select();this.message='선택된 링크를 복사해 친구에게 보내세요.'}
  this.refresh()
 },
 bind(){
  for(const id of ['friendLead','friendMate']){
   const el=by(id)
   for(const f of roster){const option=document.createElement('option');option.value=f;option.textContent=names[f];el.append(option)}
   el.onchange=()=>this.choose()
  }
  for(const b of by('friendFormat').querySelectorAll('button'))b.onclick=()=>{
   if(this.room||this.opening)return
   ui.format=b.dataset.format
   lobby.handle(ui.format)
   this.refresh()
  }
  by('friendReady').onclick=()=>{setupAudio();this.duel?.ready();this.refresh()}
  by('friendCreate').onclick=()=>this.open()
  by('friendCopy').onclick=()=>this.copy()
  by('friendExit').onclick=()=>this.exit()
  by('friendWeb').hidden=this.available
  window.addEventListener('pagehide',()=>this.room?.close())
  const followInvite=()=>{
   if(this.invitation&&!this.room&&!game&&!League44.visible())this.open(this.invitation)
  }
  window.addEventListener('hashchange',followInvite)
  followInvite()
 }
}
const onlineSources=new Map()
const onlineHeld=new Set(['l','r','w','d','g'])
function netInput(source,side,key,pressed){
 const duel=friends.duel
 if(!pressed){
  const code=onlineSources.get(source)
  if(!code)return
  onlineSources.delete(source)
  if(![...onlineSources.values()].includes(code))duel?.key(code,false)
  return
 }
 if(!duel?.playable||side!==friends.side||ui.pause||ui.book||ui.padSettings||ui.fullscreenHelp||friends.shown||onlineSources.has(source))return
 if(!game.play&&!onlineHeld.has(key))return
 if(![...onlineSources.values()].includes(key))duel.key(key,true)
 onlineSources.set(source,key)
}
