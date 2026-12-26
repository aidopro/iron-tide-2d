// Touch input shares the same per-player key stream as the keyboard.
// One pointer can hold two axes. Each axis has its own stable source id.
const TouchDeck=(()=>{
 const tr=globalThis.TideLang?.tr??(s=>s)
 const moves=['l','r','d','w']
 function axes(x,y,previous=[]){
  const radius=Math.hypot(x,y)
  if(radius<(previous.length ? .17 : .235))return []
  const next=[]
  const threshold=key=>previous.includes(key) ? .35 : .46
  const h=x<0?'l':'r',v=y<0?'w':'d'
  // Apply the horizontal movement first: jumping samples the held direction.
  if(Math.abs(x)/radius>=threshold(h))next.push(h)
  if(Math.abs(y)/radius>=threshold(v))next.push(v)
  return next
 }
 function controller(send,show){
  const pointers=new Map(),counts=new Map()
  function publish(p,key,pressed){
   const label=p.side+':'+key,src='pad:'+p.id+':'+key
   const n=counts.get(label)||0
   if(pressed)counts.set(label,n+1)
   else if(n>1)counts.set(label,n-1)
   else counts.delete(label)
   if(!n&&pressed||n===1&&!pressed)show(p.side,key,pressed)
   send(src,p.side,key,pressed)
  }
  function shift(p,keys){
   for(const key of p.keys)if(!keys.includes(key))publish(p,key,false)
   for(const key of keys)if(!p.keys.includes(key))publish(p,key,true)
   p.keys=keys
  }
  function move(id,x,y){
   const p=pointers.get(id)
   if(!p?.stick)return false
   shift(p,axes(x,y,p.keys))
   return true
  }
  function begin(id,side,key,x=0,y=0){
   if(pointers.has(id))return false
   const stick=key==='stick'
   if(stick&&Array.from(pointers.values()).some(p=>p.side===side&&p.stick))return false
   const p={id,side,stick,keys:[]}
   pointers.set(id,p)
   if(stick)move(id,x,y)
   else shift(p,[key])
   return true
  }
  function release(id){
   const p=pointers.get(id)
   if(!p)return
   pointers.delete(id)
   shift(p,[])
   return p
  }
  return {begin,move,release,clear(){for(const id of [...pointers.keys()])release(id)},pointers}
 }
 const basics={j:'주먹',k:'발차기',m:'강펀치',n:'하단',auto:'10연타',y:'원거리',t:'고유기',u:'특수',i:'필살기'}
 const legacy={
  mira:['손날','쌍장','쓸기','풍차','이탈','월광륜','낙뢰'],
  kai:['몸통','강타','진각','비룡각','화산진','용맥파','돌파'],
  ren:['학익수','승천장','청류각','백학각','빙경진','빙정','유수장'],
  sora:['지르기','뒤손','쓸기','돌려차기','구름','청람각','비연'],
  noa:['팔마','뒤손','하단','반달','징가','물결','황혼'],
  zin:['잽','어퍼','하단','하이킥','더킹','소닉','러시'],
  ryu:['수리검','암습','하단','낙월각','안개','쌍월륜','그림자'],
  tae:['호포권','산악추','철퇴각','파성퇴','잡기','파암탄','철산고']
 }
 function labels(easy,id){
  const en=globalThis.TideLang?.en
  if(easy)return en?Object.fromEntries(Object.entries(basics).map(([k,v])=>[k,tr(v)])):basics
  const short={'월광륜':'Disc','진각':'Stomp','비룡각':'Dragon','화산진':'Burst','용맥파':'Wave','학익수':'Wing','승천장':'Rise','청류각':'River','백학각':'Crane','빙경진':'Mirror','유수장':'Palm','돌려차기':'Spin','청람각':'Gale','메이아 루아':'Moon','낙월각':'Drop','쌍월륜':'Twins','호포권':'Roar','산악추':'Hammer','철퇴각':'Mace','파성퇴':'Siege','파암탄':'Rock'}
  const [j,k,n,m,t,y,u]=en?legacy[id].map(k=>short[k]||tr(k)):legacy[id]
  return {j,k,n,m,t,y,u,i:tr("필살기"),auto:tr("연속 ×2")}
 }
 function mount(root,input,onStart){
  const decks=[0,1].map(side=>{
   const zone=document.createElement('section')
   const team=(side+1)+'P'
   zone.className='deck';zone.dataset.player=side
   zone.setAttribute('aria-label',team+tr(" 터치 조작"))
   zone.innerHTML=`
    <div class="steer">
      <div class="steering">
      <div class="base"><div class="stick" data-cmd="stick" role="group" aria-label="${team}">
       <i data-axis="l"></i><i data-axis="r"></i><i data-axis="w"></i><i data-axis="d"></i>
       <span class="thumb"></span>
      </div></div>
      <div class="assist"><button data-cmd="g" aria-label="${team}"></button><button data-cmd="tag" aria-label="${team}"></button></div>
     </div>
    </div>
    <div class="offense">
     <div class="hits">${['y','t','u','n','m','i','j','k','auto'].map(k=>'<button data-cmd="'+k+'"></button>').join('')}</div>
    </div>`
   root.appendChild(zone)
   const el=sel=>zone.querySelector(sel)
   const buttons=Object.fromEntries(Array.from(zone.querySelectorAll('button'),b=>[b.dataset.cmd,b]))
   const axes=Object.fromEntries(moves.map(k=>[k,el('[data-axis="'+k+'"]')]))
   return {zone,team,buttons,axes,stick:el('.stick'),knob:el('.thumb')}
  })
  function show(i,k,down){
   const d=decks[i],el=d.axes[k]||d.buttons[k]
   el.classList.toggle('active',down)
   if(!d.axes[k])el.setAttribute('aria-pressed',String(down))
  }
  const state=controller(input,show)
  function drawStick(d,x,y){
   const n=1/Math.max(1,Math.hypot(x,y))
   d.knob.style.transform='translate('+(n*x*48)+'%,'+(n*y*48)+'%)'
  }
  function pos(ev,box){
   return [2*(ev.clientX-box.left)/box.width-1,2*(ev.clientY-box.top)/box.height-1]
  }
  function start(ev){
   const button=ev.target.closest('[data-cmd]')
   if(!button||ev.button!==0||root.hidden)return
   ev.preventDefault()
   const side=Number(button.closest('.deck').dataset.player),d=decks[side]
   if(d.zone.hidden||!onStart())return
   const key=button.dataset.cmd,id=ev.pointerId
   const rect=key==='stick'?button.getBoundingClientRect():null
   const coords=rect?pos(ev,rect):[]
   if(!state.begin(id,side,key,...coords))return
   if(rect){
    state.pointers.get(id).rect=rect
    d.stick.classList.add('dragging')
    drawStick(d,...coords)
   }
   try{button.setPointerCapture(id)}catch{}
  }
  function drag(ev){
   const p=state.pointers.get(ev.pointerId)
   if(!p?.stick)return
   const coords=pos(ev,p.rect)
   state.move(ev.pointerId,...coords);drawStick(decks[p.side],...coords)
  }
  function end(ev){
   const p=state.release(ev.pointerId)
   if(p?.stick){
    const d=decks[p.side];d.stick.classList.remove('dragging');drawStick(d,0,0)
   }
  }
  root.addEventListener('contextmenu',e=>e.preventDefault())
  root.addEventListener('pointerdown',start)
  window.addEventListener('pointermove',drag)
  for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,end)
  // Support activation via assistive technology without replaying native taps.
  root.addEventListener('click',ev=>{
   if(ev.detail||ev.pointerType||root.hidden)return
   const b=ev.target.closest('button[data-cmd]')
   if(!b||!onStart())return
   const i=+b.closest('.deck').dataset.player
   state.begin('assist',i,b.dataset.cmd);state.release('assist');b.blur()
  })
  function clear(){
   for(const id of [...state.pointers.keys()])end({pointerId:id})
  }
  function layout(g,easy){
   for(const [i,d] of decks.entries()){
    d.zone.hidden=!g||(g.opts.mode==='online'?i!==g.opts.onlineSeat:i===1&&g.opts.mode!=='local')
    if(d.zone.hidden)continue
    const f=g.f[i],c=Tide.cast[f.id]
    d.zone.style.setProperty('--accent',c.col);d.zone.style.setProperty('--light',c.lite)
    d.zone.style.setProperty('--shade',c.deep)
    d.buttons.tag.hidden=!g.tag
    d.zone.setAttribute('aria-label',d.team+tr(' 터치 조작'))
    d.stick.setAttribute('aria-label',d.team+tr(' 이동, 위로 점프, 아래로 앉기'))
    d.buttons.g.textContent=tr('가드')
    d.buttons.g.setAttribute('aria-label',d.team+' '+tr('가드'))
    d.pct=-1
    for(const [key,label] of Object.entries(labels(easy,f.id))){
     const b=d.buttons[key]
     if(b.textContent!==label)b.textContent=label
     if(key!=='i')b.setAttribute('aria-label',d.team+' '+label)
     b.classList.toggle('long',label.length>3)
    }
   }
  }
  function sync(g,easy){
   for(const [i,d] of decks.entries()){
    if(d.zone.hidden)continue
    const f=g.f[i],b=d.buttons,pct=Math.min(100,Math.floor(f.meter))
    if(d.pct!==pct){
     b.i.style.setProperty('--charge',pct+'%')
     b.i.classList.toggle('ready',pct===100)
     b.i.setAttribute('aria-label',d.team+tr(" 필살기 · ")+(pct===100?tr("사용 가능"):tr("충전 ")+pct+'%'))
     d.pct=pct
    }
    if(g.tag){
     const link=g.canLink(i),label=!g.bench[i].life?tr("태그 KO"):g.tagCD[i]?tr("태그 ")+Math.ceil(g.tagCD[i]/60):link?tr("합동기"):tr("태그")
     if(b.tag.textContent!==label){
      b.tag.textContent=label
      b.tag.setAttribute('aria-label',d.team+' '+label)
     }
     b.tag.classList.toggle('link',link)
     b.tag.classList.toggle('spent',!g.canTag(i)&&!link)
    }
    b.u.classList.toggle('loaded',f.charge>=21)
    b.auto.classList.toggle('chain',!easy&&!!f.action?.auto&&f.action.depth<=2&&!f.action.move.string)
    for(const k of ['y','t']){
     b[k].classList.toggle('spent',f.cool[k]>0)
     b[k].style.setProperty('--cooldown',100*(1-f.cool[k]/Tide.cooldown[f.id][k==='y'?0:1])+'%')
    }
   }
  }
  return {clear,layout,sync}
 }
 return {mount,axes,controller,labels}
})()
