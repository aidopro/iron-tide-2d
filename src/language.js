// Display strings only. Keep fighter IDs, inputs, match data and preferences language neutral.
function makeLanguage(messages,env){
 const key='tide.language',valid=lang=>lang==='ko'||lang==='en'
 const url=new URL(env.location.href)
 const requested=url.searchParams.get('lang')?.toLowerCase()
 let saved
 try{saved=env.localStorage.getItem(key)}catch{}
 const auto=/^ko(?:-|$)/i.test(env.navigator.language||'ko')?'ko':'en'
 let lang=valid(requested)?requested:valid(saved)?saved:auto
 const save=()=>{try{env.localStorage.setItem(key,lang)}catch{}}
 if(valid(requested))save()
 function tr(source){
  if(lang!=='en'||typeof source!=='string')return source
  if(Object.hasOwn(messages,source))return messages[source]
  const key=source.trim()
  if(Object.hasOwn(messages,key))return source.replace(key,()=>messages[key])
  // The tournament engine preserves its original round identifier for a live match.
  const round=/^(8강|준결승) (\d+)경기$/.exec(source)
  if(round)return (round[1]==='8강'?'Quarterfinal ':'Semifinal ')+round[2]
  return source
 }
 const bindings=[]
 function bind(root){
  // Bind only the authored page. Never walk live player names, room links or match records.
  const walker=env.document.createTreeWalker(root,4)
  for(let n=walker.nextNode();n;n=walker.nextNode()){
   if(!/[가-힣]/u.test(n.data))continue
   const ko=n.data
   bindings.push(()=>{n.data=tr(ko)})
  }
  for(const el of root.querySelectorAll('[aria-label],[title],[alt],[placeholder]')){
   for(const attr of ['aria-label','title','alt','placeholder']){
    const ko=el.getAttribute(attr)
    if(ko&&/[가-힣]/u.test(ko))bindings.push(()=>el.setAttribute(attr,tr(ko)))
   }
  }
  for(const el of root.querySelectorAll('[data-language]')){
   bindings.push(()=>{
    el.textContent=lang==='en'?'한국어':'ENGLISH'
    el.lang=lang==='en'?'ko':'en'
    el.setAttribute('aria-label',el.textContent)
   })
  }
  for(const el of root.querySelectorAll('#simple,#rescue,#friendWeb,#openWebGame')){
   const href=el.getAttribute('href')
   bindings.push(()=>el.setAttribute('href',href+'?lang='+lang))
  }
 }
 const render=()=>{
  env.document.documentElement.lang=lang
  for(const refresh of bindings)refresh()
 }
 function toggle(){
  lang=lang==='ko'?'en':'ko'
  save()
  // Preserve ?moves, ?league and private room fragments without a navigation.
  try{
   const next=new URL(env.location.href)
   next.searchParams.set('lang',lang)
   env.history.replaceState(env.history.state,'',next.href)
  }catch{}
  render()
 }
 return {tr,toggle,get en(){return lang==='en'},get label(){return lang==='en'?'한국어':'ENGLISH'},
  init(){bind(env.document.querySelector('title'));bind(env.document.getElementById('screen'));render()}}
}
