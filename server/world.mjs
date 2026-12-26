// Global ranked singles. The D1 batch is the critical section for queue
// claims and Elo, even when both requests arrive at different edge locations.
const unlocks={mira:0,kai:0,ren:0,tae:0,sora:1,noa:3,zin:5,ryu:8}
const hero=h=>typeof h==='string'&&Object.hasOwn(unlocks,h)
const rand=()=>crypto.randomUUID().replaceAll('-','')
const token=v=>typeof v==='string'&&/^[a-f0-9]{32}$/.test(v)
const send=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
const error=(status,code,extra={})=>send({error:code,...extra},status)
const closed=()=>error(410,'CLOSED')
const names=['RIFT','SURF','JADE','FLUX','ONYX','NOVA','MINT','LUNA','RUSH','VOLT','KITE','HAZE','DUSK','DAWN','BOLT','ECHO']
const alias=()=>{const s=rand();return names[parseInt(s[0],16)]+'-'+s.slice(1,9).toUpperCase()}
async function playerId(user,key){
 const raw=new TextEncoder().encode(user?'site:'+user:'guest:'+key)
 const uid=new Uint8Array(await crypto.subtle.digest('SHA-256',raw))
 return Array.from(uid,n=>n.toString(16).padStart(2,'0')).join('')
}
const ttl=13000, offline=45000, limit=20*60*1000
const stats='alias,rating,wins,losses,streak,best,hero'
const live='g.state=0 AND (g.a=? OR g.b=?)'
const gameById='SELECT * FROM league_games WHERE id=?'
const tab=(r)=>r.results||[]
const first=r=>tab(r)[0]
const count=x=>Number.isSafeInteger(x)&&x>=0&&x<=120000
function validPacket(p){
 if(!p||p.v!==2||p.rules!==5||!Number.isSafeInteger(p.seq)||p.seq<1||p.seq>1e8||
    !Array.isArray(p.team)||p.team.length!==1||!hero(p.team[0])||
    ![0,1].includes(p.epoch)||![0,1].includes(p.want)||p.want<p.epoch||
    typeof p.loaded!=='boolean'||(!p.epoch&&p.loaded)||!count(p.at)||!count(p.seen)||
    !Number.isFinite(p.sent)||!Number.isFinite(p.echo)||!Array.isArray(p.edges)||p.edges.length>120||
    typeof p.result!=='string'||p.result.length>50||!p.loaded&&(p.at||p.result||p.edges.length))return false
 if(p.result&&(!/^[01]\/[012]\/[012](\/\d{1,3}){4}$/.test(p.result)||p.at<525))return false
 return p.edges.every(e=>Array.isArray(e)&&e.length===2&&count(e[0])&&e[0]<p.at+4&&typeof e[1]==='string'&&/^[a-oA-O]{1,48}$/.test(e[1]))
}
// Return only whitelisted wire data. Never relay a credential, account or SDP.
function encode(p){
 const {v,rules,seq,team,epoch,want,loaded,at,seen,edges,result,sent,echo}=p
 return JSON.stringify({v,rules,seq,team,epoch,want,loaded,at,seen,edges,result,sent,echo})
}
function verdict(g){
 const [p,q]=[JSON.parse(g.msg0),JSON.parse(g.msg1)]
 if(!p?.result||!q?.result)return null
 const [winner,x,y,h0,h1,m0,m1]=p.result.split('/').map(Number)
 if(p.result!==q.result||[x,y][winner]!==2||[x,y][1-winner]>=2||
    h0>100||h1>100||[h0,h1][winner]<=[h0,h1][1-winner]||m0>150||m1>150||
    p.at>q.at+54||q.at>p.at+54||p.at>p.seen+54||q.at>q.seen+54||
    p.team[0]!==g.hero0||q.team[0]!==g.hero1)return false
 const expected=1/(1+Math.pow(10,(g.rating1-g.rating0)/400))
 const delta=winner?-Math.min(g.rating0,Math.max(1,Math.round(32*expected))):Math.min(g.rating1,Math.max(1,Math.round(32*(1-expected))))
 return {x,y,delta}
}
function receipt(g,i){
 const sign=i?-1:1,delta=g.delta*sign,before=g['rating'+i]
 return {won:g['score'+i]===2,score:[g['score'+i],g['score'+(1-i)]],delta,before,rating:before+delta}
}
async function finish(db,Q,g,now){
 const v=verdict(g)
 if(v===null)return g
 if(!v||Math.min(JSON.parse(g.msg0).at,JSON.parse(g.msg1).at)>(now-g.created)*.065+98){
  await Q('UPDATE league_games SET state=-1,finished=? WHERE id=? AND state=0',now,g.id).run()
  return {...g,state:-1}
 }
 const {delta,x,y}=v,nonce=rand()
 const batch=[Q('UPDATE league_games SET state=1,finished=?,nonce=?,score0=?,score1=?,delta=? WHERE id=? AND state=0 AND seq0=? AND seq1=?',now,nonce,x,y,delta,g.id,g.seq0,g.seq1)]
 for(let i=0;i<2;i++){
  const win=+(i?y===2:x===2)
  batch.push(Q(`UPDATE league_players SET rating=rating+?,wins=wins+?,losses=losses+?,
   streak=(streak+1)*?,best=max(best,(streak+1)*?),hero=? WHERE uid=?
   AND EXISTS(SELECT 1 FROM league_games WHERE id=? AND nonce=?)`,i?-delta:delta,win,1-win,win,win,g['hero'+i],i?g.b:g.a,g.id,nonce))
 }
 batch.push(Q(gameById,g.id))
 return first((await db.batch(batch))[3])
}
export async function handleWorld(request,db,now=Date.now()){
 if(request.method!=='POST')return error(405,'METHOD')
 if(!db)return error(503,'OFFLINE')
 if(!/^application\/json\b/i.test(request.headers.get('content-type')||'')||
   ['cross-site','same-site'].includes(request.headers.get('sec-fetch-site'))||
   (request.headers.get('sec-fetch-site')!=='same-origin'&&request.headers.get('origin')&&new URL(request.url).origin!==request.headers.get('origin')))return error(403,'DENIED')
 if(Number(request.headers.get('content-length'))>9000)return error(413,'SIZE')
 let d
 try{const b=await request.text();if(b.length>9000)return error(413,'SIZE');d=JSON.parse(b)}catch{return error(400,'DATA')}
 if(!token(d?.guest))return error(400,'DATA')
 const user=request.headers.get('oai-authenticated-user-id'),uid=await playerId(user,d.guest)
 const Q=(sql,...args)=>args.length?db.prepare(sql).bind(...args):db.prepare(sql)
 const old=now-offline,active=now-ttl
 try{
  if(d.op==='profile'){
   const [_,p,ranks,matches]=await db.batch([
    Q('INSERT INTO league_players (uid,alias) VALUES (?,?) ON CONFLICT(uid) DO NOTHING',uid,alias()),
    Q(`SELECT ${stats},cool,CASE WHEN wins+losses>0 THEN 1+(SELECT count(*) FROM league_players l WHERE l.rating>me.rating AND l.wins+l.losses>0) END AS place FROM league_players me WHERE uid=?`,uid),
    Q(`SELECT ${stats},rank() OVER(ORDER BY rating DESC) AS place FROM league_players WHERE wins+losses>0 ORDER BY rating DESC,wins DESC,alias LIMIT 50`),
    Q(`SELECT g.hero0,g.hero1,g.score0,g.score1,g.delta,g.rating0,g.rating1,g.finished,g.b=? AS side,p.alias AS rival
       FROM league_games g JOIN league_players p ON p.uid=CASE WHEN g.a=? THEN g.b ELSE g.a END
       WHERE (g.a=? OR g.b=?) AND g.state=1 ORDER BY g.finished DESC LIMIT 30`,uid,uid,uid,uid)
   ])
   const me=first(p)
   return send({me:{...me,cool:Math.max(0,me.cool-now),account:!!user},unlocks,ranks:tab(ranks),
    history:tab(matches).map(m=>({...receipt(m,m.side),hero:m['hero'+m.side],against:m['hero'+(1-m.side)],rival:m.rival,finished:m.finished}))})
  }
  if(!token(d.ticket))return error(400,'DATA')
  if(d.op==='cancel'||d.op==='close'){
   // A cancelled ticket is a brief tombstone: a delayed retry cannot reopen it.
   const owns='((a=? AND key0=?) OR (b=? AND key1=?))'
   const own=[uid,d.ticket,uid,d.ticket]
   await db.batch([
    Q(`INSERT INTO league_queue(uid,ticket,hero,since,ping) VALUES(?,?,'',?,0)
     ON CONFLICT(uid) DO UPDATE SET since=excluded.since,ping=0 WHERE ticket=excluded.ticket`,uid,d.ticket,now),
    Q(`UPDATE league_players SET cool=? WHERE uid=? AND EXISTS(SELECT 1 FROM league_games WHERE ${owns} AND state=0 AND created<? AND seq0>1 AND seq1>1)`,now+30000,uid,...own,now-12000),
    Q('UPDATE league_games SET state=-1,finished=? WHERE '+owns+' AND state=0',now,...own)
   ])
   return send({closed:true})
  }
  if(d.op==='find'){
   if(!hero(d.hero))return error(400,'DATA')
   const id=rand()
   const batch=await db.batch([
    Q('DELETE FROM league_queue WHERE (ping=0 AND since<?) OR (ping<>0 AND ping<?)',now-60000,active),
    Q('DELETE FROM league_games WHERE state=-1 AND finished<?',now-60000),
    Q('UPDATE league_games SET msg0=NULL,msg1=NULL WHERE id IN (SELECT id FROM league_games WHERE state=1 AND finished<? AND msg0 IS NOT NULL LIMIT 20)',now-120000),
    Q('UPDATE league_games SET state=-1,finished=? WHERE state=0 AND (created<? OR ping0<? OR ping1<?)',now,now-limit,old,old),
    Q(`INSERT INTO league_queue(uid,ticket,hero,since,ping)
     SELECT uid,?,?,?,? FROM league_players WHERE uid=? AND wins+losses>=? AND cool<=?
      AND NOT EXISTS(SELECT 1 FROM league_games g WHERE ${live})
     ON CONFLICT(uid) DO UPDATE SET ping=excluded.ping,ticket=excluded.ticket,hero=excluded.hero,
     since=CASE WHEN ticket=excluded.ticket THEN since ELSE excluded.since END
     WHERE (ticket=excluded.ticket AND ping>0) OR (ticket<>excluded.ticket AND ping=0)`,d.ticket,d.hero,now,now,uid,unlocks[d.hero],now,uid,uid),
    Q(`INSERT INTO league_games(id,a,b,key0,key1,hero0,hero1,rating0,rating1,created,ping0,ping1)
     SELECT ?,q.uid,m.uid,q.ticket,m.ticket,q.hero,m.hero,l.rating,r.rating,?,?,?
     FROM league_queue q JOIN league_queue m ON q.uid<>m.uid
     JOIN league_players l ON l.uid=q.uid JOIN league_players r ON r.uid=m.uid
     WHERE m.uid=? AND m.ticket=? AND m.ping>? AND q.ping>?
      AND NOT EXISTS (SELECT 1 FROM league_games g WHERE g.state=0 AND (g.a IN (q.uid,m.uid) OR g.b IN (q.uid,m.uid)))
     ORDER BY max(0,abs(l.rating-r.rating)-((?-q.since)/200)),q.since LIMIT 1`,id,now,now,now,uid,d.ticket,active,active,now),
    Q('DELETE FROM league_queue WHERE uid IN (SELECT a FROM league_games WHERE id=? UNION ALL SELECT b FROM league_games WHERE id=?)',id,id),
    Q(`SELECT g.id,g.b=? AS side,g.hero0,g.hero1,g.rating0,g.rating1,l.alias AS name0,r.alias AS name1
       FROM league_games g JOIN league_players l ON g.a=l.uid JOIN league_players r ON g.b=r.uid
       WHERE g.state=0 AND ((g.a=? AND g.key0=?) OR (g.b=? AND g.key1=?))`,uid,uid,d.ticket,uid,d.ticket),
    Q('SELECT p.cool,p.wins+p.losses AS games,q.ping FROM league_players p LEFT JOIN league_queue q ON q.uid=p.uid AND q.ticket=? WHERE p.uid=?',d.ticket,uid)
   ])
   const match=first(batch[7]),record=first(batch[8])
   if(match)return send({match})
   if(!record)return error(403,'PROFILE')
   if(record.games<unlocks[d.hero])return error(403,'LOCKED')
   if(record.cool>now)return error(409,'COOL',{seconds:Math.ceil((record.cool-now)/1000)})
   if(!record.ping)return error(409,'BUSY')
   return send({match:null})
  }
  if(d.op!=='sync'||!token(d.room)||![0,1].includes(d.side)||!validPacket(d.packet))return error(400,'DATA')
  const i=d.side,other=1-i,p=d.packet,slot=i?'b':'a'
  const check='id=? AND '+slot+'=? AND key'+i+'=? AND hero'+i+'=?'
  const args=[d.room,uid,d.ticket,p.team[0]]
  const packed=encode(p)
  if(packed.length>7500)return error(413,'SIZE')
  // One atomic update reads back the peer's last sealed input window.
  const row=await Q(`UPDATE league_games SET msg${i}=?,seq${i}=?,ping${i}=? WHERE ${check}
    AND state=0 AND ping0>=? AND ping1>=? AND created>=? AND seq${i}<?
    RETURNING msg${other} AS packet`,packed,p.seq,now,...args,old,old,now-limit,p.seq).first()
  if(row&&!p.result)return send({packet:JSON.parse(row.packet),paired:true})
  let g=await Q('SELECT * FROM league_games WHERE '+check,...args).first()
  if(!g||g.state<0||g.state===0&&(Math.min(g.ping0,g.ping1)<old||g.created<now-limit))return closed()
  if(g.state===0&&p.result)g=await finish(db,Q,g,now)
  if(g.state<0)return error(409,'MISMATCH')
  return send({packet:JSON.parse(g['msg'+other]),paired:true,receipt:g.state===1?receipt(g,i):null})
 }catch(e){
  console.error('world request',String(d.op).slice(0,12),String(e?.message||'db').slice(0,96))
  return error(503,'RETRY')
 }
}
