// Keep the gameplay canvas free of help overlays. The native dialog isolates
// focus, taps and scrolling, including in full-screen and in the offline build.
function createMovePanel(root,select){
 const tr=globalThis.TideLang?.tr??(s=>s)
 const q=s=>root.querySelector(s),ids=Tide.fighters
 let section=0,device='p1',last='',current
 const pick=(k,v,label)=>'<button type="button" data-'+k+'="'+v+'" aria-pressed="false">'+label+'</button>'
 const face=id=>'<img class="mbThumb" alt="" draggable="false" src="'+SRC.preview[id+'Face']+'">'
 function labels(){
  q('.mbFaces').innerHTML=ids.map(id=>pick('fighter',id,face(id)+'<span>'+tr(Tide.cast[id].name)+'</span>')).join('')
  q('.mbDevices').innerHTML=pick('device','p1','1P')+pick('device','p2','2P')+pick('device','pad',tr("터치"))
  q('.mbTabs').innerHTML=MoveBook.page('mira').sections.map((s,i)=>pick('group',i,s.label)).join('')
 }
 function init(){
  labels()
  root.addEventListener('cancel',e=>{e.preventDefault();select('back')})
  root.addEventListener('click',ev=>{
   const el=ev.target.closest('button')
   if(!el)return
   const d=el.dataset
   if(d.replay){playPreview(el,d.replay);return}
   if(d.fighter){select(d.fighter);return}
   if(d.device)device=d.device
   else if(d.group!=null)section=Number(d.group)
   else return
   show(current)
  })
  q('.mbPortrait').addEventListener('error',ev=>{
   const img=ev.currentTarget,preview=SRC.preview[current.guide+'Face']
   if(img.getAttribute('src')!==preview)img.src=preview
  })
 }
 function pressed(k,v){
  for(const b of root.querySelectorAll('[data-'+k+']'))b.setAttribute('aria-pressed',String(b.dataset[k]===String(v)))
 }
 function keys(cmd){
  return cmd.split(' → ').map(part=>'<span class="mbStep">'+part.split('+').map(s=>'<kbd>'+s+'</kbd>').join('<b>+</b>')+'</span>').join('<b class="mbNext">›</b>')
 }
 // Play against a second instance. The real game and its input buffer are
 // never mutated by looking up a command, even between two online players.
 let preview=null
 function haltPreview(){
  if(!preview)return
  cancelAnimationFrame(preview.id)
  preview.el.setAttribute('aria-expanded','false');preview.el.textContent=tr("▶ 시범")
  preview.box.remove();preview=null
 }
 async function playPreview(el,replay){
  const same=preview?.el===el
  haltPreview()
  if(same)return
  const mate=replay.startsWith('pair ')?replay.split(' ')[1]:null
  const id=current.guide,op=ids.find(k=>k!==id&&k!==mate),box=document.createElement('div')
  const session=preview={el,box,id:0}
  box.className='mbFilm'
  el.closest('li,.mbTeam').append(box)
  el.setAttribute('aria-expanded','true');el.textContent=tr("■ 닫기")
  box.textContent=tr("동작 불러오는 중…")
  const code=replay.split(' '),key=code[0]
  const all=MoveBook.page(id,true,'p1').sections[section].items
  const entry=mate?Tide.recipe(id,mate):all.find(v=>(v.route||[v.key]).join(' ')===replay)
  const command=entry?.cmd
  try{
   const [a,b,c]=await Promise.all([useSheet(id),useSheet(op),mate?useSheet(mate):null,readEffects()])
   if(preview!==session)return
   const assets={...img,[id]:a,[op]:b}
   if(mate)assets[mate]=c
   for(const k of ['stage',id+'Stage',id+'Face',op+'Face',...(mate?ids.map(k=>k+'Face'):[])])if(!assets[k]&&SRC.preview[k])assets[k]=await readImage(SRC.preview[k],4000)
   if(preview!==session)return
   const cv=document.createElement('canvas'),caption=document.createElement('div')
   cv.width=768;cv.height=432
   cv.setAttribute('aria-label',tr(Tide.cast[id].name)+tr(" 동작 시범"))
   const tools=document.createElement('div'),clock=document.createElement('span')
   tools.className='mbPlayer'
   clock.className='mbClock'
   const control=(title,callback,style='')=>{
    const b=document.createElement('button')
    b.type='button';b.className='mbPlayerKey '+style;b.textContent=title
    b.addEventListener('click',callback);tools.append(b);return b
   }
   let paused=false,stepMs=1000/30,at=0,advanceOne=true,ready=false
   const play=control(tr("일시정지"),()=>{
    paused=!paused;play.textContent=paused?tr("재생"):tr("일시정지");at=0
   })
   control(tr("한 장씩"),()=>{paused=true;play.textContent=tr("재생");advanceOne=true;at=0})
   const speed=control(tr("0.5배"),()=>{
    const value=stepMs>60?1:stepMs>25?.25:.5
    stepMs=1000/(60*value);at=0;speed.textContent=value+tr("배")
   })
   control(tr("처음부터"),()=>{demo=moveDemo(id,op,command,key,mate);at=0;advanceOne=true;ready=false})
   if(!game&&!current.online&&!current.cup&&(mate||key==='super')){
    control(mate?tr("이 조합으로 연습"):tr("필살기 연습"),()=>select('practice/'+id+'/'+(mate||'')),'goPractice')
   }
   tools.append(clock)
   box.replaceChildren(cv,tools,caption)
   box.scrollIntoView({block:'nearest'})
   const p=Art.Painter(cv.getContext('2d'),assets,ATLAS)
   let demo=moveDemo(id,op,command,key,mate)
   function draw(ms){
    if(preview!==session||!root.open)return
    if(!at)at=ms
    let n=0
    if(advanceOne){demo.tick();advanceOne=false;at=ms;n++}
    if(!paused)while(ms-at>=stepMs&&n<5){at+=stepMs;demo.tick();n++}
    if(n||!ready){
     ready=true
     if(n===5)at=ms
     const match=demo.game
     p.paint({t:match.tick,first:id,second:op,mode:'local',frameHeight:720,easy:true,theme:current.theme,reduced:current.reduced,quiet:true},match)
     const hits=match.stats[0].hits,block=match.logs.some(e=>e.what==='ward')
     const a=match.f[0].action,frame=a?.move.scene?a.t:null
     clock.textContent=String(frame??demo.frame).padStart(3,'0')+' F'
     let state=block?tr("투사체 차단"):hits?hitCount(hits,"타 적중"):demo.frame<=12?tr("준비"):tr("발동 중")
     if(mate&&a?.move.duo){
      const list=a.move.hits
      const beat=list.find(h=>h.at+4>=a.t)||list.at(-1)
      state=tr(Tide.cast[beat.who].name)+'  ·  '+state
     }else if(id==='tae'&&key==='super'&&a?.move.scene){
      state=frame<16?tr("진입"):frame<31?tr("양손 잡기"):frame<63?tr("공중 던지기"):frame<77?tr("다시 잡기"):frame<88?tr("낙하"):tr("내려찍기")
     }
     caption.textContent=tr(entry.name)+'   ·   '+state
    }
    session.id=requestAnimationFrame(draw)
   }
   session.id=requestAnimationFrame(draw)
  }catch(e){if(preview===session)box.textContent=tr("시범을 불러오지 못했습니다. 닫고 다시 시도해 주세요.")}
 }

 function show(ui){
  current=ui
  if(!root.open){
   const featured=ui.featured;section=featured&&featured!=='super'?3:0;device=ui.touch?'pad':'p1';last=''
   if(!q('.mbFaces button'))init()
   root.showModal()
   q('.mbClose').focus({preventScroll:true})
  }
  const hash=[TideLang.en,ui.guide,section,device,ui.easy,ui.online].join('/')
  if(last===hash)return
  haltPreview();last=hash
  const p=MoveBook.page(ui.guide,ui.easy,device),s=p.sections[section]
  root.style.setProperty('--hero',p.col)
  root.style.setProperty('--pale',p.lite)
  q('.mbMode').textContent=ui.easy?tr("간편 조작"):tr("기존 조작")
  q('.mbOnline').hidden=!ui.online
  pressed('fighter',p.id);pressed('group',section);pressed('device',device)
  const art=q('.mbPortrait')
  if(art.dataset.id!==p.id){
   art.dataset.id=p.id
   art.src=SRC.image[p.id+'Face']||SRC.preview[p.id+'Face']
  }
  q('.mbBio').innerHTML='<strong>'+p.eng+'</strong><div><h3>'+p.name+'</h3><em>'+p.style+'</em></div><p>'+p.plan+'</p>'
  q('.mbNotes').textContent=s.hint+(section===0?' '+(device==='pad'?tr("앞은 상대 쪽입니다."):device==='p1'?tr("오른쪽에 서면 A와 D가 바뀝니다."):tr("왼쪽에 서면 좌우가 바뀝니다.")):'')
  q('.mbLegend').textContent=(device==='pad'?tr("터치"):device==='p2'?tr("로컬 2P"):'1P')+tr("  ·  +  함께 누르기     ›  순서대로")
  q('.mbList').setAttribute('aria-label',p.name+' '+s.label)
  q('.mbList').innerHTML=s.items.map(r=>{
   const attr=[r.kind,r.cost||r.cool||r.hits].filter(Boolean).join(' · ')
   const sample=(r.route||Tide.moves[p.id][r.key])?' <button class="mbReplay" type="button" data-replay="'+(r.route||[r.key]).join(' ')+'" aria-label="'+r.name+(" "+tr("동작 보기")+"\" aria-expanded=\"false\">"+tr("▶ 시범")+"</button>"):''
   return '<li><div class="mbTitle"><small>'+attr+'</small><h4>'+r.name+'</h4>'+sample+'</div><div class="mbKeys">'+keys(r.cmd)+'</div><div class="mbDesc">'+(r.steps?'<span>'+r.steps+'</span>':'')+r.note+'</div></li>'
  }).join('')
  const team=q('.mbPairList')
  team.hidden=!s.partner
  team.innerHTML=s.partner?("<h4>"+tr("동료별 합동기")+"</h4><div>")+s.partner.map(t=>'<div class="mbTeam">'+face(t.id)+'<div class="mbPairTitle"><small>'+t.name+tr(" · 추가 ")+t.extra+(tr("타")+"</small><strong>")+t.attack+'</strong></div><button type="button" class="mbReplay" data-replay="pair '+t.id+'" aria-label="'+t.attack+(" "+tr("동작 보기")+"\" aria-expanded=\"false\">"+tr("▶ 시범")+"</button><div class=\"mbPairNote\">")+t.note+'</div></div>').join('')+'</div>':''
  q('.mbScroll').scrollTop=0
  if(ui.featured){
   const code=ui.featured==='super'?'super':'pair '+ui.featured
   ui.featured=null
   const button=[...root.querySelectorAll('[data-replay]')].find(b=>b.dataset.replay===code)
   if(button)playPreview(button,code)
  }
 }
 return {show,localize(){if(q('.mbFaces button'))labels();last=""},hide(){haltPreview();if(root.open)root.close()}}
}

// Same deterministic simulation in the move reference and its tests.
function moveDemo(id,op,command,key,mate){
 let match,t
 const parts=command?.split(' → ')||[]
 function reset(){
  match=new Tide.Fight({first:id,second:op,easy:true,mode:'local',tag:!!mate,partners:mate?[mate]:[],mirror:mate===id,seed:8231})
  for(let i=0;i<108;i++)match.step()
  const distance=key==='range'||key==='tactic'&&id==='ren'?304:101
  match.f[0].x=-distance;match.f[1].x=distance;match.f[0].meter=100
  t=0
 }
 reset()
 function tick(){
  const g=match,u=t-12
  if(mate){
   if(u===0){g.key(0,'auto');g.key(0,'auto');g.key(0,'auto',false)}
   if(g.canLink(0)&&g.f[0].combo===3)g.key(0,'tag')
  }else if(key==='counter'){
   if(u===0)g.key(1,'j')
   if(u===3)g.key(0,'g')
   if(u===9){g.key(0,'g',false);g.key(0,'n')}
  }else if(key==='ram'){
   if(u===0)g.key(0,'u')
   if(u===25)g.key(0,'u',false)
  }else if(key==='tagIn'){
   if(!u){g.start(g.f[0],'tagIn','tag',1);g.f[0].action.reach=0}
  }else{
   if(id==='ren'&&key==='reverse'&&u===2)g.key(1,'j')
   if(id==='ren'&&key==='tactic'&&u===11)g.key(1,'y')
   if(u>=0&&u%7===0&&u/7<parts.length){
    const section=parts[u/7].split('+')
    const cmd={J:section.includes('S')?'dj':'quickJ',S:'d',W:'w',K:section.includes('S')?'n':'m',N:section.includes('S')?'dm':'n',M:'k',I:'i',T:'t',U:'u',D:'r',A:'l',Y:'y',L:'auto'}
    for(const k of section){g.key(0,cmd[k]);if(k==='L')g.key(0,'auto')}
    for(const k of section.reverse())g.key(0,cmd[k],false)
   }
  }
  g.step();g.events.length=0;t++
  if(t>80&&g.f.every(f=>g.free(f))&&!g.shots.length&&g.quiet>39||t>285)reset()
 }
 return {tick,get game(){return match},get frame(){return t}}
}
