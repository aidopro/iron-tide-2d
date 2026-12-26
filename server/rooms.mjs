// Private two-seat mailboxes. A link only holds the random room ID, not a
// player's write key. Atomic seat claims prevent two guests from both joining.
const uid = v => typeof v === 'string' && /^[0-9a-f]{32}$/.test(v)
const json = (value,status=200)=>Response.json(value,{status,headers:{
  'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'
}})
const error=(status,code)=>json({error:code},status)
const ttl = 20 * 60 * 1000
const columns = [
 ['host','left','leftSeq','offer','right','answer'],
 ['guest','right','rightSeq','answer','left','offer']
]

export async function handleRoom(request,db,now=Date.now()){
 if(request.method!=='POST')return error(405,'METHOD')
 if(!db)return error(503,'OFFLINE')
 if(request.headers.get('sec-fetch-site')==='cross-site' ||
    !/^application\/json\b/i.test(request.headers.get('content-type')||''))return error(403,'DENIED')
 if(Number(request.headers.get('content-length'))>25000)return error(413,'SIZE')
 let data
 try{
  const body=await request.text()
  if(body.length>25000)return error(413,'SIZE')
  data=JSON.parse(body)
 }catch{return error(400,'DATA')}
 if(!uid(data?.room)||!uid(data.key)||data.room===data.key)return error(400,'DATA')
 const {room,key,op,side,packet,sdp}=data
 const expires=now+ttl
 try{
  if(op==='create'){
   const tag=Number(!!data.tag)
   await db.batch([
    db.prepare('DELETE FROM duel_rooms WHERE id IN (SELECT id FROM duel_rooms WHERE expires<=? LIMIT 64)').bind(now),
    db.prepare('INSERT INTO duel_rooms(id,host,tag,expires) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING').bind(room,key,tag,expires)
   ])
   const found=await db.prepare('SELECT tag FROM duel_rooms WHERE id=? AND host=? AND expires>?').bind(room,key,now).first()
   return found?json({tag:!!found.tag,side:0}):error(409,'FULL')
  }
  if(op==='join'){
   const found=await db.prepare('UPDATE duel_rooms SET guest=?,expires=? WHERE id=? AND expires>? AND host<>? AND (guest IS NULL OR guest=?) RETURNING tag').bind(key,expires,room,now,key,key).first()
   if(found)return json({tag:!!found.tag,side:1})
   const exists=await db.prepare('SELECT 1 AS present FROM duel_rooms WHERE id=? AND expires>?').bind(room,now).first()
   return exists?error(409,'FULL'):error(410,'CLOSED')
  }
  if(side!==0&&side!==1)return error(400,'DATA')
  const [owner,mine,seq,signal,theirs,otherSignal]=columns[side]
  if(op==='close'){
   await db.prepare('DELETE FROM duel_rooms WHERE id=? AND '+owner+'=?').bind(room,key).run()
   return json({closed:true})
  }
  if(op!=='sync'||!Number.isSafeInteger(packet?.seq)||packet.seq<=0||packet.seq>1e9||
     (sdp!=null&&(typeof sdp!=='string'||sdp.length>16000)))return error(400,'DATA')
  const payload=JSON.stringify(packet)
  if(payload.length>6200)return error(413,'SIZE')
  // Old requests may finish later. Only move a seat's sequence forward.
  const sql='UPDATE duel_rooms SET expires=?, '+
   mine+'=CASE WHEN '+seq+'<? THEN ? ELSE '+mine+' END, '+
   signal+'=CASE WHEN '+seq+'<? THEN COALESCE(?,'+signal+') ELSE '+signal+' END, '+
   seq+'=max('+seq+',?) WHERE id=? AND '+owner+'=? AND expires>? RETURNING guest IS NOT NULL AS paired,'+
   theirs+' AS message,'+otherSignal+' AS signal'
  const row=await db.prepare(sql).bind(expires,packet.seq,payload,packet.seq,sdp??null,packet.seq,room,key,now).first()
  if(!row)return error(410,'CLOSED')
  return json({paired:!!row.paired,packet:row.message?JSON.parse(row.message):null,sdp:row.signal||null})
 }catch{return error(503,'RETRY')}
}
