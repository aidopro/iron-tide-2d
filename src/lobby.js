// Store the four distinct assignments in match order. Choosing an occupied
// fighter trades slots, so picking a lead never silently rerolls a teammate.
const Lineup=(()=>{
 function team(s){return [s.first,s.second,...Tide.partners(s.first,s.second,s.reserves)]}
 function assign(s,seat,id){
  if(!Tide.fighters.includes(id)||!Number.isInteger(seat)||seat<0||seat>3)return
  const teamIds=team(s),source=teamIds.indexOf(id)
  if(source>=0)teamIds[source]=teamIds[seat]
  teamIds[seat]=id
  ;[s.first,s.second,...s.reserves]=teamIds
  if(seat>1)s.mirror=false
 }
 function next(s,seat,step){
  const ids=Tide.fighters,all=team(s),idx=ids.indexOf(all[seat])
  for(let n=1;n<ids.length;n++){
   const id=ids[(idx+step*n+ids.length)%ids.length]
   if(seat<2||!all.includes(id)){assign(s,seat,id);return}
  }
 }
 return {team,assign,next}
})()

function makeLobby(root){
 const q=s=>root.querySelector(s),many=s=>[...root.querySelectorAll(s)]
 const slots=[...many('.captain'),...many('.mate')],wings=many('.wing img')
 const menu=many('.modeList button'),namesByMode={cpu:'CPU 대전',training:'연습',local:'2인 대전'}
 const button=k=>q('[data-ui="'+k+'"]')
 const press=(b,on)=>b.setAttribute('aria-pressed',String(on))
 const say=(b,t)=>b.setAttribute('aria-label',t)
 let seat=0,page='home',tab='match',hot=0,view='',watch=false,lastFormat='tag'
 const showWatch=()=>watch&&ui.mode==='cpu'
 function art(el,key){
  if(el.dataset.art===key)return
  const preview=SRC.preview[key]
  el.dataset.art=key
  el.onerror=()=>{el.onerror=null;el.src=preview}
  el.src=SRC.image[key]||preview
  if(el.closest('.wing')){
   el.classList.remove('enter')
   void el.offsetWidth
   el.classList.add('enter')
  }
 }
 function current(n){
  if(n===hot&&menu[n].classList.contains('current'))return
  menu[hot].classList.remove('current')
  hot=n;menu[n].classList.add('current')
 }
 menu.forEach((b,i)=>{
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')current(i)})
  b.addEventListener('focus',()=>current(i))
 })
 const cards=roster.map(id=>{
  const b=document.createElement('button')
  b.type='button';b.className='fighter';b.dataset.ui='pick:'+id
  b.innerHTML='<img alt="" draggable="false"><span class="callSign"></span><span class="seatFlag" hidden></span>'
  art(b.firstElementChild,id+'Face')
  q('#fighters').append(b)
  return b
 })
 const range=q('#lobbyOpacity')
 range.oninput=()=>{
  setPadOpacity(range.valueAsNumber);prefs()
  range.nextElementSibling.value=padOpacity+'%'
 }
 function renderPrefs(){
  for(const b of many('#prefTabs button'))press(b,b.dataset.ui==='prefs:'+tab)
  for(const p of many('[data-pref]'))p.hidden=p.dataset.pref!==tab
  const tag=ui.format==='tag'
  q('#mirrorRow').hidden=!tag
  q('#swapRow').hidden=ui.format==='single'||ui.mirror
  q('#watchRow').hidden=page==='pick'&&ui.mode!=='cpu'
  q('#wideRow').hidden=ui.webApp
  button('wide').textContent=fullscreenElement()?tr('전체 화면 종료'):tr('전체 화면')
  for(const [id,active] of Object.entries({'lobby:watch':watch,mirror:ui.mirror,pad:padPref,quiet:!ui.quiet,mute:!ui.muted,voices:ui.voices})){
   const b=button(id)
   press(b,active);b.textContent=active?tr('켬'):tr('끔')
   say(b,b.parentNode.firstElementChild.firstChild.textContent.trim()+' '+b.textContent)
  }
  button('effects').textContent=ui.reduced?tr('약하게'):tr('강하게')
  say(button('effects'),tr('타격 효과 강도')+' '+button('effects').textContent)
  for(let i=0;i<3;i++){
   press(button('level:'+i),ui.level===i)
   press(button('skin'+i),ui.theme===i)
  }
  press(button('controls:easy'),ui.easy)
  press(button('controls:classic'),!ui.easy)
  range.value=padOpacity
  range.nextElementSibling.value=padOpacity+'%'
 }
 function renderLineup(team){
  const tag=ui.format!=='single',cup=ui.format==='cup',echo=ui.mirror&&ui.format==='tag'
  const tags=[showWatch()?'CPU 1':'1P',showWatch()?'CPU 2':ui.mode==='local'?'2P':'CPU']
  if(!tag||echo)seat%=2
  if(echo)team=[team[0],team[1],team[0],team[1]]
  if(!tag)team.length=2
  const mode=showWatch()?tr('감독 모드'):cup?tr('태그 토너먼트'):tr(namesByMode[ui.mode])
  const role=i=>tags[i%2]+' '+(i<2?tr('선발'):tr('동료'))
  const fighter=id=>tr(Tide.cast[id].name)
  q('#localFormat').hidden=cup;q('#cupFormat').hidden=!cup
  q('#fightKind').textContent=mode
  q('#fightNow').textContent=cup?tr('8강 대진표 보기'):showWatch()?tr('관전 시작'):ui.mode==='training'?tr('연습 시작'):tag?tr('태그 대전 시작'):tr('대전 시작')
  for(const key of ['single','tag'])press(button(key),key===ui.format)
  slots.forEach((b,i)=>{
   b.hidden=i>=team.length
   if(b.hidden)return
   const id=team[i],c=Tide.cast[id]
   press(b,seat===i)
   say(b,role(i)+' · '+fighter(id)+' · '+tr('변경'))
   if(i<2){
    b.querySelector('.sideTag').textContent=tags[i]
    b.querySelector('strong').textContent=c.eng
    b.querySelector('.discipline').textContent=tr(c.style)
   }else{
    art(b.querySelector('img'),id+'Face')
    b.querySelector('span').textContent=echo?tr('분신'):tr('동료')
    b.querySelector('b').textContent=c.eng
   }
  })
  const prompt=q('#pickPrompt')
  prompt.className=seat%2?'red':'blue'
  prompt.replaceChildren()
  const label=document.createElement('b'),help=document.createElement('span')
  label.textContent=TideLang.en?'Pick '+role(seat):role(seat)+' '+tr('선택 중')
  help.textContent=tr('바꿀 자리를 누르고 선수를 고르세요')
  prompt.append(label,help)
  cards.forEach((b,i)=>{
   const id=roster[i],at=team.indexOf(id),flag=b.lastElementChild
   b.classList.toggle('blue',at>=0&&at%2===0)
   b.classList.toggle('red',at>=0&&at%2===1)
   flag.hidden=at<0
   flag.textContent=at<0?'':at>=2?'TAG':tags[at]
   b.querySelector('.callSign').textContent=fighter(id)
   press(b,at===seat)
   say(b,fighter(id)+(at<0?'':' · '+role(at)))
  })
 }
 function sync(active){
  root.hidden=!active
  root.inert=ui.fullscreenHelp||friends.shown||!!waitForFight
  if(!active)return
  const next=ui.pause&&!ui.book?'settings':page
  if(view!==next){
   view=next
   root.dataset.view=view
   q('#modeSelect').hidden=view!=='home'
   q('#pickFighters').hidden=view!=='pick'
   q('#frontSettings').hidden=view!=='settings'
   q('#modeBack').hidden=view!=='pick'
   if(view==='settings')q('.prefBody').scrollTop=0
  }
  if(view==='settings'){renderPrefs();return}
  const team=Lineup.team(ui)
  art(q('#venue'),ui.first==='mira'?'stage':ui.first+'Stage')
  wings.forEach((im,i)=>art(im,team[i]+'Face'))
  if(view==='pick')renderLineup(team)
  else current(hot)
 }
 function handle(id){
  const [op,value]=id.split(':')
  if(op==='lobby'){
   if(value==='home'){page='home';if(ui.format==='cup')ui.format=lastFormat}
   else if(value==='watch')watch=!watch
   else{
    page='pick';seat=0
    current(menu.indexOf(button(id)))
    ui.mode=value==='cup'?'cpu':value
    ui.format=value==='cup'?'cup':lastFormat
    if(value==='cup')ui.mirror=false
   }
  }else if(op==='seat'){
   seat=Number(value)
   if(seat>=2)ui.mirror=false
  }else if(op==='pick')Lineup.assign(ui,seat,value)
  else if(op==='prefs'){tab=value;q('.prefBody').scrollTop=0}
  else if(op==='controls'){ui.easy=value==='easy';prefs()}
  else if(op==='level'){ui.level=Number(value);prefs()}
  else if(id==='single'||id==='tag'){
   lastFormat=ui.format=id
   if(id==='single'){seat%=2;ui.mirror=false}
  }else if(id==='swap'){
   ui.reserves=Lineup.team(ui).slice(2).reverse();ui.mirror=false
  }else if(id==='mirror'){ui.mirror=!ui.mirror;if(ui.mirror)seat%=2}
  else return false
  return true
 }
 function keys(ev){
  const k=ev.code
  if(k==='Escape'){select(view==='settings'?'resume':view==='pick'?'lobby:home':'settings');return}
  if(k==='KeyV'||k==='KeyF'){select(k==='KeyV'?'mute':'wide');return}
  const enter=k==='Enter'||k==='Space',up=k==='KeyW'||k==='ArrowUp',down=k==='KeyS'||k==='ArrowDown'
  if(view==='settings'){
   if(enter)select('resume')
   if(k==='ArrowLeft'||k==='ArrowRight'){
    const tabs=['match','controls','effects']
    select('prefs:'+tabs[(tabs.indexOf(tab)+(k==='ArrowLeft'?2:1))%3])
   }
   return
  }
  if(view==='home'){
   if(enter)select(menu[hot].dataset.ui)
   if(up||down){current((hot+(up?-1:1)+menu.length)%menu.length);menu[hot].focus({preventScroll:true})}
   return
  }
  if(enter){select('start');return}
  const pos={KeyA:0,KeyD:0,ArrowLeft:1,ArrowRight:1,KeyQ:2,Digit0:3,Numpad0:3}[k]
  if(pos!==undefined){
   if(pos>=2&&ui.format==='single')return
   seat=pos
   Lineup.next(ui,seat,k==='KeyA'||k==='ArrowLeft'?-1:1)
   select('lobbyUpdate')
  }else if((up||down)&&ui.format!=='cup')select(ui.format==='tag'?'single':'tag')
 }
 return {sync,handle,keys,watch:showWatch,focusId:()=>page==='pick'?Lineup.team(ui)[seat]:ui.first,
  returnToPick(){page='pick';seat=0;if(ui.format!=='cup')lastFormat=ui.format;if(ui.mode!=='cpu')watch=false},
  home(){page='home';seat=0}}
}
