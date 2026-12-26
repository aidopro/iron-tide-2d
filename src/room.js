// Low latency path: an ordered WebRTC data channel (no audio or video).
// The same sequenced messages can travel through our same-origin HTTPS
// relay when NAT or a school / office firewall blocks peer-to-peer traffic.
const roomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')
function invite(code,origin=location.origin){
 return origin+'/#room='+code
}
function parseInvite(value){
 const m=String(value||'').trim().match(/(?:^|[#?&])room=([a-f0-9]{32})$/i)
 return m?m[1].toLowerCase():''
}
async function post(data,leave=false){
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),5000)
 try{
  const r=await fetch('/api/friends',{method:'POST',headers:{'Content-Type':'application/json'},
   cache:'no-store',body:JSON.stringify(data),signal:ctl.signal,keepalive:leave})
  const a=await r.json()
  if(!r.ok||a.error)throw Error(a.error||'OFFLINE')
  return a
 }finally{clearTimeout(timer)}
}
class TideRoom {
 constructor({room,tag,receive,fail,api=post,rtc=globalThis.RTCPeerConnection,now=()=>performance.now()}){
  this.side=room?1:0;this.room=room||roomId();this.tag=!!tag;this.key=roomId()
  this.api=api;this.receive=receive;this.fail=fail;this.rtc=rtc;this.now=now
  this.lastPeer=0;this.lastRelay=-1e5;this.opened=0;this.seq=0;this.latest=0;this.echo=0;this.lastSent=-1e5;this.rtt=0
  this.peerAt=-1e5;this.stopped=false;this.busy=false;this.joined=false;this.lastContact=0
 }
 data(op){return {op,room:this.room,side:this.side,key:this.key}}
 async open(){
  const data={...this.data(this.side?'join':'create'),tag:this.tag}
  let r
  for(let i=0;i<2;i++){
   try{r=await this.api(data);break}catch(err){
    if(this.stopped||i||['FULL','CLOSED','DATA','DENIED'].includes(err.message))throw err
   }
  }
  if(this.stopped){this.api(this.data('close'),true).catch(()=>{});return}
  if(r.side!==this.side||typeof r.tag!=='boolean')throw Error('OFFLINE')
  this.tag=r.tag;this.opened=this.lastContact=this.now()
 }
 start(duel){
  this.duel=duel;this.started=this.now()
  if(!this.side)this.negotiate()
  this.sync()
  this.timer=setInterval(()=>this.pulse(),16)
 }
 get direct(){return this.dc?.readyState==='open'&&this.now()-this.peerAt<550}
 get behind(){return this.latest&&this.now()-this.lastPeer>2300}
 get playing(){return !!this.duel?.game&&this.duel.game.phase!=='result'&&!this.duel.stopped}
 get interval(){return this.playing?15:185}
 get route(){const tr=globalThis.TideLang?.tr??(s=>s);return this.direct?tr("직접 연결"):tr("서버 중계")}
 packet(){return {...this.duel.packet(),seq:++this.seq,sent:this.now(),echo:this.echo}}
 pulse(){
  if(this.stopped)return
  const now=this.now()
  if(now-Math.max(this.lastContact,this.lastPeer)>30000)return this.fatal('OFFLINE')
  if(this.latest&&now-this.lastPeer>35000)return this.fatal('LOST')
  if(!this.latest&&now-this.started>15*60000)return this.fatal('EXPIRED')
  if(this.side&&!this.latest&&now-this.started>35000)return this.fatal('LOST')
  // A network transition can leave a socket open but silent. Resume the
  // relay immediately instead of waiting for a background heartbeat.
  if(this.peerAt>0&&!this.direct&&!this.busy&&now-this.lastRelay>420)this.sync()
  if(now-this.lastSent>=this.interval)this.send()
 }
 send(){
  const dc=this.dc
  if(this.stopped||dc?.readyState!=='open'||dc.bufferedAmount>32768)return
  try{dc.send(JSON.stringify(this.packet()));this.lastSent=this.now()}catch{}
 }
 wake(){
  if(this.stopped||!this.duel)return
  this.send()
  if(!this.direct){if(this.busy)this.again=true;else this.sync()}
 }
 take(p,viaRTC=false){
  if(!p||this.stopped||!Number.isSafeInteger(p.seq)||p.seq<=0||p.seq>1e9||p.v!==2)return
  if(viaRTC)this.peerAt=this.now()
  if(p.seq<=this.latest)return
  this.latest=p.seq;this.lastPeer=this.now()
  if(p.leave)return this.fatal('LEFT')
  if(Number.isFinite(p.sent))this.echo=p.sent
  if(p.echo>0&&p.echo<=this.now()){
   const ms=this.now()-p.echo
   if(ms<2500)this.rtt=this.rtt?this.rtt*.77+ms*.23:ms
  }
  this.joined=true
  this.duel.receive(p)
  if(!this.stopped)this.receive()
 }
 async sync(){
  if(this.stopped||this.busy)return
  clearTimeout(this.poll)
  this.busy=true;this.again=false
  const started=this.lastRelay=this.now()
  const sdp=this.unposted
  let backoff=0
  try{
   const resp=await this.api({...this.data('sync'),packet:this.packet(),sdp})
   if(this.stopped)return
   this.lastContact=this.now()
   if(sdp===this.unposted)this.unposted=null
   if(resp.paired)this.joined=true
   if(resp.sdp&&!this.signaled){
    this.signaled=true
    if(this.side)this.negotiate(resp.sdp)
    else this.pc?.setRemoteDescription({type:'answer',sdp:resp.sdp}).catch(()=>this.fallback())
   }
   this.take(resp.packet)
  }catch(e){
   if(this.stopped)return
   if(e.message==='CLOSED')return this.fatal('LEFT')
   if(['DATA','SIZE','DENIED','METHOD'].includes(e.message))return this.fatal('OFFLINE')
   backoff=750
  }finally{
   this.busy=false
   if(!this.stopped){
    const delay=this.direct?4500:!this.joined?1150:this.playing?48:this.duel.locked?110:340
    const wait=backoff||(this.again?0:Math.max(8,delay-(this.now()-started)))
    this.poll=setTimeout(()=>this.sync(),wait)
   }
  }
 }
 async negotiate(offer){
  if(!this.rtc||this.stopped)return
  try{
   const pc=this.pc=new this.rtc({iceServers:[{urls:['stun:stun.cloudflare.com:3478','stun:stun.l.google.com:19302']}]})
   const bind=dc=>{
    if(this.stopped||this.dc||dc.label!=='tide-2d-v1'){dc.close();return}
    this.dc=dc
    dc.onopen=()=>this.send()
    dc.onmessage=e=>{
     if(typeof e.data!=='string'||e.data.length>6400)return
     let packet
     try{packet=JSON.parse(e.data)}catch{return}
     this.take(packet,true)
    }
    dc.onclose=()=>{this.peerAt=-1e5;this.wake()}
   }
   if(offer){
    pc.ondatachannel=e=>bind(e.channel)
    await pc.setRemoteDescription({type:'offer',sdp:offer})
    await pc.setLocalDescription(await pc.createAnswer())
   }else{
    bind(pc.createDataChannel('tide-2d-v1',{ordered:true}))
    await pc.setLocalDescription(await pc.createOffer())
   }
   if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
    const done=()=>{clearTimeout(timer);pc.onicegatheringstatechange=null;resolve()}
    const timer=setTimeout(done,2200)
    pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')done()}
   })
   if(this.stopped||pc!==this.pc)return
   const s=pc.localDescription?.sdp
   if(s&&s.length<16000){this.unposted=s;this.wake()}
  }catch{this.fallback()}
 }
 fallback(){
  if(this.pc){this.pc.close();this.pc=null}
  this.peerAt=-1e5;this.wake()
 }
 fatal(reason){
  if(this.stopped)return
  this.close(reason!=='LEFT')
  this.fail(reason)
 }
 close(notify=true){
  if(this.stopped)return
  this.stopped=true;clearInterval(this.timer);clearTimeout(this.poll)
  if(notify){
   if(this.dc?.readyState==='open'){
    try{this.dc.send(JSON.stringify({v:2,seq:++this.seq,leave:true}))}catch{}
   }
   this.api(this.data('close'),true).catch(()=>{})
  }
  this.dc?.close();this.pc?.close()
 }
}
