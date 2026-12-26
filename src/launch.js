// GitHub Pages runs local matches at full resolution. Web matches use
// the same first-party session, queue and rankings as the original site.
const TideLaunch=(()=>{
 const home='https://iron-tide-2d.aidopro.chatgpt.site/'
 const isPages=loc=>loc.hostname==='github.io'||loc.hostname.endsWith('.github.io')
 function destination(mode,state,lang,room=''){
  const url=new URL(home)
  const q=url.searchParams
  if(room&&/^[0-9a-f]{32}$/.test(room))url.hash='room='+room
  else if(mode==='world')q.set('league','1')
  else q.set('friends',state.format==='single'?'single':'tag')
  q.set('lang',lang==='en'?'en':'ko')
  q.set('lead',state.first)
  if(mode==='friends'){
   q.set('rival',state.second)
   q.set('mates',state.reserves.join(','))
  }
  return url.href
 }
 function apply(loc,state,ids){
  const p=new URLSearchParams(loc.search),format=p.get('friends')
  const lobby=format==='single'||format==='tag'
  if(!lobby&&!p.has('league')&&!parseInvite(loc.hash))return false
  const first=p.get('lead'),second=p.get('rival')
  if(ids.includes(first))state.first=first
  if(ids.includes(second)&&state.first!==second)state.second=second
  if(state.first===state.second)state.second=ids.find(id=>id!==state.first)
  const mates=(p.get('mates')||'').split(',')
  if(mates.length===2&&mates.every(id=>ids.includes(id)))state.reserves=mates
  if(lobby)state.format=format
  return lobby
 }
 function go(mode,ui,code=''){
  const url=destination(mode,ui,TideLang.en?'en':'ko',code)
  if(code)location.replace(url)
  else location.assign(url)
 }
 return {isPages,destination,apply,go}
})()
