/* IRON TIDE 2D — deterministic 60 Hz fight simulation. Each number in a pose track names
   an individually inked cel. Hit windows, camera, sound & the renderer use the same clock. */
const Tide = (() => {
const clamp=(a,b,c)=>Math.max(b,Math.min(c,a)), lerp=(a,b,t)=>a+(b-a)*t
const smooth=t=>(t=clamp(t,0,1),t*t*(3-2*t))
function curve(track,t) {
 for(let i=1;i<track.length;i++){let [x,y]=track[i], [a,b]=track[i-1];if(t<=x)return lerp(b,y,smooth((t-a)/(x-a)))}
 return track[track.length-1][1]
}
const cast={
 mira:{name:'미라',eng:'MIRA',style:'번개 · 기동전',col:'#fa61cd',deep:'#7b166d',flare:'#b949ff',lite:'#ffd6ff',super:'뇌광난무',special:'천공 낙뢰',route:'번개 도약',secret:'자전 낙각',step:7.65,combo:['j','k','m','dm'],scale:1.075},
 kai:{name:'카이',eng:'KAI',style:'화염 · 돌파',col:'#ff693a',deep:'#982026',flare:'#ff3f19',lite:'#ffde70',super:'화룡연권',special:'홍련 철산고',route:'적룡 연환',secret:'역화권',step:6.15,combo:['j','k','j','m'],scale:1.105}
}
// frame, damage, contact x / y above floor, level, live frames, power, impulse
const H=(at,d,x,y,l='mid',live=3,kind='',force=0)=>({at,d,x,y,l,live,kind,force})
const M=(name,len,poses,hit,step=0,other={})=>({name,len,poses,hits:Array.isArray(hit)?hit:[hit],step,...other})
function library(who){
 const m=who==='mira'
 return {
 side:M(m?'회전 뒤차기':'밀어차기',33,m?[[0,12],[3,40],[7,41],[11,42],[17,41],[21,40],[25,43],[29,2]]:[[0,12],[4,13],[8,17],[12,56],[17,57],[21,15],[25,12],[29,2]],H(m?11:12,m?10:9,230,185,'mid',5,'kick',78),40,{boot:true}),
 // After the first two hits, KAI may choose quick launch or the longer knee route.
 hook:M('앞손 훅',22,[[0,8],[3,9],[6,54],[8,52],[10,53],[13,52],[16,5],[19,7]],H(9,6,182,242,'high'),44,{cancel:13}),
 upper:M('역화권',30,[[0,3],[2,36],[5,37],[8,38],[10,55],[12,39],[16,55],[19,54],[22,9],[25,7],[28,2]],H(10,13,151,249,'mid',3,'launch',50),54,{accent:1}),
 knee:M('적룡 연환',31,[[0,11],[3,40],[6,41],[10,42],[16,41],[21,43],[25,3],[28,2]],H(10,14,119,210,'mid',5,'down',107),71,{air:[[0,0],[6,0],[12,67],[20,0]],boot:true,accent:1}),
 launch:M('번개 도약',35,[[0,12],[3,20],[6,44],[10,45],[15,18],[19,19],[23,15],[28,12],[32,2]],H(10,9,158,251,'mid',4,'launch',32),52,{boot:true,cancel:16,accent:1}),
 axe:M('자전 낙각',39,[[0,19],[3,36],[6,37],[13,38],[16,39],[21,15],[25,12],[28,20],[33,3],[36,2]],H(14,12,178,205,'over',4,'bounce',38),36,{boot:true,cancel:24,accent:1,air:[[0,0],[10,61],[15,35],[20,0]]}),
 chase:M('낙뢰 추격',33,[[0,12],[3,44],[6,21],[9,22],[16,21],[21,23],[25,20],[29,2]],H(9,13,198,262,'over',5,'down',138),49,{boot:true,accent:1,air:[[0,0],[10,138],[15,144],[24,0]]}),
 jumpHand:M('도약 강타',18,[[0,21],[3,m?8:41],[6,m?46:47],[10,m?11:42],[13,21],[16,23]],H(6,9,150,m?126:174,'over',5,'heavy',52),22),
 super:m?M('뇌광난무',80,[[0,20],[3,12],[6,16],[9,56],[13,40],[16,41],[19,42],[23,43],[26,44],[30,45],[34,21],[37,46],[41,21],[44,22],[49,21],[53,37],[57,47],[61,39],[65,20],[70,3],[75,2]],
 [H(9,5,218,189,'mid',4,'kick'),H(19,5,224,172,'mid',4,'kick'),H(30,6,171,274,'mid',4,'rise'),H(44,6,214,286,'over',5,'rise'),H(57,13,161,205,'over',5,'down',225)],146,{ultra:true,boot:true,accent:1,air:[[0,0],[24,0],[31,41],[41,172],[48,182],[54,170],[62,0]]}):
 M('화룡연권',70,[[0,44],[3,45],[7,52],[9,6],[13,7],[15,8],[17,9],[20,10],[24,36],[27,37],[30,38],[33,55],[36,54],[39,44],[42,45],[45,46],[51,37],[55,8],[59,7],[64,2]],
 [H(9,6,175,238),H(20,7,193,222),H(30,8,150,190,'mid',4,'heavy'),H(45,15,224,191,'mid',6,'down',244)],160,{ultra:true,accent:1})
 }
}
/* The two styles use separate movement curves, strike tracks and cancel routes.
   Each stage of a technique is a cel index in the artist's atlas. */
function finish(c){
 const a=library(c).super,mi=c==='mira'
 const delay=mi?15:18
 const pre=mi?[[0,68],[3,72],[7,48],[12,80]]:[[0,63],[4,80],[9,81],[14,82]]
 return {...a,len:a.len+delay,poses:[...pre,...a.poses.map(([t,p])=>[t+delay,p])],hits:a.hits.map(h=>({...h,at:h.at+delay})),air:mi?[[0,0],...a.air.map(([t,y])=>[t+delay,y])]:null,step:mi?740:695,art:mi?'rush':'force'}
}
function arts(c){
 const m=c==='mira'
 const prop={accent:1,boot:true}
 const kit=library(c)
 const common={super:finish(c),side:kit.side,jumpHand:kit.jumpHand}
 if(m)return {...common,
  jab:M('비연수',18,[[0,60],[2,64],[4,65],[6,66],[10,67],[13,64],[16,63]],H(6,4,195,248,'high',4,'',23),48,{cancel:10,art:'edge'}),
  cross:M('쌍월장',31,[[0,63],[3,68],[8,69],[12,70],[18,71],[23,69],[26,64],[29,60]],H(12,9,315,205,'mid',5,'heavy',159),93,{cancel:16,art:'palm',accent:1}),
  body:M('연화장',21,[[0,67],[2,68],[6,69],[9,70],[13,71],[17,64],[20,63]],H(9,6,189,205,'mid',4,'',29),57,{cancel:12,art:'palm'}),
  low:M('수면 베기',30,[[0,63],[3,72],[6,73],[10,74],[14,75],[19,79],[24,72],[27,63]],H(10,7,242,47,'low',6,'kick',51),132,{boot:true,art:'sweep',cancel:15,slip:[3,21]}),
  high:M('풍차각',41,[[0,68],[4,76],[9,77],[14,78],[20,75],[23,79],[26,83],[29,18],[33,17],[37,16],[40,63]],[H(12,6,207,217,'mid',7,'kick',32),H(29,9,219,270,'high',4,'heavy',195)],230,{boot:true,accent:1,art:'wheel',path:[[0,0],[5,44],[12,202],[21,231],[29,272]]}),
  launch:{...kit.launch,poses:[[0,63],[3,83],[6,44],[10,45],[15,18],[19,19],[23,15],[28,83],[32,63]],step:79},
  axe:kit.axe,
  chase:{...kit.chase,poses:[[0,83],[3,44],[5,80],[7,81],[9,82],[16,80],[21,23],[25,20],[29,63]]},
  special:M('천공 낙뢰',48,[[0,68],[3,72],[6,83],[10,44],[14,80],[17,81],[21,82],[25,47],[31,79],[35,72],[39,83],[44,60]],H(25,16,169,174,'over',5,'down',191),527,{...prop,air:[[0,0],[4,0],[13,193],[18,236],[21,215],[25,147],[31,0]],art:'dive',path:[[0,0],[5,17],[12,181],[19,364],[25,527]]}),
  jumpKick:M('나비 비상각',26,[[0,80],[4,81],[8,82],[15,80],[19,83],[23,20]],H(8,11,210,137,'over',7,'kick',132),63,{boot:true,art:'spiral'}),
  range:M('월광륜',35,[[0,63],[3,64],[6,68],[10,69],[14,71],[19,66],[24,67],[28,64],[32,60]],[],0,{emit:14,accent:1,art:'moon',path:[[0,0],[8,-32],[14,13],[27,-10]]}),
  tactic:M('반월 이탈',43,[[0,64],[3,83],[6,17],[9,18],[13,82],[17,81],[21,80],[26,21],[30,23],[34,79],[38,83],[41,60]],H(9,9,211,253,'high',5,'heavy',142),0,{...prop,art:'evade',air:[[0,0],[6,0],[12,53],[21,179],[26,158],[34,0]],path:[[0,0],[9,15],[14,-34],[26,-310],[34,-394]],evade:[13,24]})
 }
 return {...common,
  jab:M('철추권',21,[[0,61],[2,64],[5,65],[8,66],[12,67],[16,64],[19,61]],H(8,6,201,144,'mid',4,'',36),74,{cancel:12,slip:[3,10],art:'hook'}),
  cross:M('낙산추',38,[[0,61],[3,68],[7,69],[14,70],[18,71],[24,63],[29,64],[34,61]],H(16,14,188,172,'over',5,'bounce',112),165,{art:'hammer',accent:1,cancel:22,burst:18}),
  body:M('철산 훅',23,[[0,67],[3,36],[6,37],[9,38],[13,55],[16,67],[20,61]],H(9,7,153,199,'mid'),65,{cancel:12,art:'hook'}),
  low:M('진각',33,[[0,72],[4,73],[10,74],[14,75],[20,63],[24,60],[28,61],[31,64]],H(13,8,302,34,'low',6,'kick',36),92,{boot:true,cancel:16,art:'stamp',burst:13}),
  high:M('비룡슬',39,[[0,60],[4,76],[9,77],[14,78],[21,77],[25,79],[30,64],[34,61],[38,60]],H(15,13,153,226,'over',6,'heavy',173),336,{...prop,art:'knee',air:[[0,0],[5,0],[13,103],[18,117],[25,0]],path:[[0,0],[6,41],[15,336],[22,366]]}),
  upper:kit.upper,hook:kit.hook,knee:kit.knee,
  special:M('홍련 철산고',42,[[0,61],[4,80],[9,81],[16,82],[21,83],[26,65],[30,67],[35,64],[39,60]],H(19,15,196,204,'mid',7,'down',247),463,{art:'force',accent:1,armor:[6,21],path:[[0,0],[5,-26],[9,20],[19,463],[23,519]]}),
  jumpKick:M('불꽃 날아차기',22,[[0,76],[3,77],[6,78],[14,77],[17,79],[20,60]],H(6,12,149,147,'over',8,'heavy',126),56,{boot:true,art:'knee'}),
  range:M('용맥파',47,[[0,60],[4,68],[8,69],[14,70],[18,71],[27,63],[32,64],[38,60],[43,61]],[],0,{emit:18,burst:18,accent:1,art:'fissure'}),
  tactic:M('화산진',49,[[0,60],[5,72],[10,73],[19,74],[23,75],[30,63],[37,68],[42,72],[46,61]],[],0,{emit:23,burst:23,accent:1,art:'vent'})
 }
}
// Frame tracks are indexed in each fighter's own atlas. Contacts use floor coordinates.
Object.assign(cast,{
 ren:{name:'렌',eng:'REN',style:'장법 · 반격',col:'#68d6ff',deep:'#203b95',flare:'#328cff',lite:'#d7f9ff',super:'빙결참',special:'유수장',secret:'빙월각',route:'월광 반격',step:7.3,combo:['j','n','k'],scale:1.052},
 tae:{name:'태',eng:'TAE',style:'철산고 · 잡기',col:'#4ef1ba',deep:'#04624e',flare:'#12c796',lite:'#b2ffe2',super:'맹호진',special:'맹호 철산고',secret:'철벽 붕산',route:'철벽 분쇄',step:5.58,combo:['j','m','k'],scale:1.13}
})
const cooldown={mira:[79,108],kai:[94,134],ren:[104,206],tae:[111,85]}
const ice={accent:1,art:'ice'},stone={accent:1,art:'stone'},boots={boot:true}
const ren={
 jab:M('학익수',19,[[0,0],[2,13],[4,61],[6,14],[9,15],[12,20],[15,66],[17,3]],H(6,4,178,244,'high',4,'',18),57,{cancel:9,art:'feather'}),
 cross:M('승천장',29,[[0,20],[3,16],[6,17],[9,18],[12,19],[16,18],[20,65],[24,66],[27,12]],H(11,10,164,271,'mid',4,'launch',41),115,{...ice,cancel:16}),
 body:M('쇄빙수',23,[[0,13],[3,16],[5,69],[8,21],[10,22],[14,70],[17,21],[20,20]],H(9,6,193,154,'mid',4,'',24),85,{cancel:12,art:'feather'}),
 low:M('청류각',29,[[0,24],[3,25],[6,10],[8,26],[11,27],[16,26],[19,10],[23,25],[26,24]],H(10,6,228,31,'low',6,'kick',16),99,{...boots,art:'frost',slip:[4,20],cancel:14}),
 high:M('백학각',34,[[0,24],[3,28],[6,32],[9,29],[11,30],[13,31],[18,30],[21,34],[24,28],[28,35],[31,0]],H(13,11,219,268,'high',5,'heavy',144),155,{...ice,...boots}),
 side:M('설풍각',35,[[0,72],[2,73],[6,74],[9,77],[13,78],[20,77],[24,75],[28,79],[32,12]],H(13,12,235,211,'mid',6,'down',166),132,{...ice,...boots}),
 counter:M('빙월각',31,[[0,65],[2,67],[4,25],[6,26],[8,27],[13,26],[16,10],[19,25],[22,70],[25,71],[28,12]],H(8,15,277,38,'low',4,'down',142),118,{...boots,accent:1,slip:[0,19],art:'frost',evade:[0,10],path:[[0,0],[8,118],[15,121],[26,13]]}),
 return:M('월광 반격',33,[[0,26],[2,25],[4,16],[6,17],[8,70],[10,71],[15,15],[18,70],[21,22],[25,69],[29,0]],[H(10,9,208,181,'mid',4,'',20),H(21,9,236,147,'mid',4,'heavy',229)],159,{...ice,path:[[0,0],[10,111],[21,159]]}),
 special:M('유수장',38,[[0,3],[3,83],[6,60],[9,69],[12,70],[15,71],[18,22],[22,71],[25,21],[29,23],[34,20]],H(16,13,277,173,'mid',5,'heavy',289),361,{...ice,path:[[0,0],[7,-16],[12,130],[17,361],[26,386]]}),
 chase:M('서리 비상',34,[[0,36],[3,37],[6,40],[9,41],[12,42],[17,41],[20,43],[24,38],[27,39],[31,25]],H(12,12,216,267,'over',6,'down',188),177,{...ice,...boots,air:[[0,0],[3,14],[12,167],[17,171],[26,0]]}),
 jumpKick:M('운학각',23,[[0,40],[3,41],[6,42],[12,41],[16,43],[20,38]],H(6,10,211,135,'over',7,'kick',118),70,{...boots,art:'ice'}),
 jumpHand:M('비학장',21,[[0,38],[3,44],[7,45],[12,44],[16,40],[19,38]],H(7,9,184,102,'over',6,'',83),36,{art:'feather'}),
 range:M('빙정쌍아',49,[[0,3],[3,68],[7,60],[10,65],[14,63],[18,61],[21,13],[24,69],[27,21],[29,71],[34,70],[38,21],[42,23],[46,12]],[],0,{emit:14,echo:29,art:'shard',accent:1,path:[[0,0],[10,-20],[14,0],[21,-12],[29,52],[45,39]]}),
 tactic:M('빙경진',39,[[0,20],[3,66],[6,64],[9,68],[13,62],[16,82],[19,67],[23,81],[27,83],[31,25],[34,0],[37,12]],[],0,{emit:19,art:'ward',accent:1,path:[[0,0],[17,21],[31,-127],[39,-141]]}),
 super:M('빙결참',85,[[0,80],[6,68],[10,60],[13,62],[17,82],[20,11],[24,21],[27,71],[32,63],[36,65],[39,76],[42,73],[45,74],[48,77],[51,78],[56,77],[59,74],[62,75],[64,32],[66,30],[68,31],[74,30],[77,34],[80,35],[83,0]],
 [H(26,8,248,198,'mid',5,'bind'),H(51,10,225,230,'mid',5,'bind'),H(68,18,236,267,'mid',5,'down',321)],756,{ultra:true,...ice,art:'winter',path:[[0,0],[15,0],[21,448],[26,756],[53,791],[69,869]]})
}
const tae={
 jab:M('호포권',23,[[0,12],[3,13],[6,14],[9,15],[14,14],[17,13],[20,12]],H(9,7,188,243,'high',4,'',20),68,{cancel:12,art:'claw'}),
 cross:M('산악추',39,[[0,0],[3,8],[6,16],[9,17],[14,18],[17,19],[23,66],[27,67],[31,16],[35,12]],H(16,14,179,149,'over',5,'bounce',92),145,{...stone,cancel:23,burst:20}),
 body:M('호아권',33,[[0,16],[4,20],[8,21],[11,22],[14,23],[20,22],[24,21],[28,8],[31,0]],H(12,11,168,223,'mid',5,'launch',49),114,{...stone,cancel:18}),
 low:M('철퇴각',30,[[0,24],[4,25],[8,26],[11,27],[16,26],[20,25],[24,28],[27,12]],H(11,9,214,62,'low',5,'kick',42),76,{...boots,art:'claw',cancel:16}),
 high:M('파성퇴',40,[[0,24],[4,28],[8,29],[12,30],[15,31],[21,30],[24,29],[29,25],[32,35],[37,0]],H(15,13,223,192,'mid',6,'heavy',213),178,{...stone,...boots}),
 side:M('범의 무릎',32,[[0,73],[4,32],[8,33],[11,34],[16,33],[20,35],[25,12],[29,0]],H(11,10,141,176,'mid',5,'heavy',62),158,{...boots,art:'claw'}),
 knee:M('호랑이 무릎',26,[[0,14],[2,32],[6,33],[9,34],[13,33],[16,35],[20,8],[24,12]],H(9,8,150,191,'mid',5,'',17),106,{...boots,art:'claw',cancel:12}),
 break:M('철벽 분쇄',38,[[0,35],[3,16],[5,17],[10,18],[13,19],[17,66],[23,67],[27,73],[33,12]],H(12,15,173,165,'mid',5,'down',225),136,{...stone,breaker:true,burst:15}),
 special:M('맹호 철산고',43,[[0,2],[3,60],[6,61],[9,62],[12,63],[19,62],[22,61],[26,11],[30,73],[35,3],[39,0]],H(14,14,164,194,'mid',7,'down',178),441,{...stone,art:'tiger',path:[[0,0],[6,-24],[10,142],[15,441],[22,497]]}),
 ram:M('철벽 붕산',52,[[0,60],[4,61],[9,62],[15,63],[23,62],[29,61],[33,11],[39,73],[43,3],[48,0]],H(19,19,173,193,'mid',5,'wall',211),728,{...stone,breaker:true,art:'tiger',armor:[1,22],path:[[0,0],[8,-12],[14,276],[19,728],[25,826]]}),
 jumpHand:M('낙호추',22,[[0,37],[3,44],[8,44],[12,45],[16,39],[20,43]],H(8,11,121,128,'over',6,'heavy',104),40,{...stone}),
 jumpKick:M('두 발 날리기',28,[[0,40],[4,41],[8,42],[15,41],[20,38],[24,43]],H(8,13,231,84,'over',8,'down',227),77,{...stone,...boots}),
 range:M('파암탄',53,[[0,0],[3,1],[6,67],[10,68],[15,69],[19,77],[23,70],[26,71],[31,18],[36,19],[40,67],[44,73],[48,0]],[],0,{accent:1,emit:26,art:'rock',path:[[0,0],[10,29],[22,-21],[28,74],[45,74]]}),
 tactic:M('포호 던지기',43,[[0,0],[3,73],[7,74],[10,75],[16,74],[23,73],[30,83],[37,0]],H(10,1,159,177,'throw',4,'catch'),155,{accent:1,art:'grab'}),
 slam:M('범 내려꽂기',43,[[0,75],[4,76],[8,77],[12,78],[19,18],[23,79],[29,66],[34,67],[39,73]],H(23,17,190,36,'throw',2,'slam',123),0,{...stone,art:'slam',burst:23,evade:[0,26]}),
 super:M('맹호진',75,[[0,0],[5,64],[9,80],[13,61],[16,11],[20,62],[23,63],[28,61],[32,20],[35,21],[38,22],[41,23],[44,64],[48,65],[53,18],[56,66],[64,67],[68,73],[72,0]],
 [H(23,10,190,194,'mid',7,'',43),H(37,8,178,220,'mid',5,'',32),H(56,19,668,56,'mid',7,'bounce',203)],695,{ultra:true,...stone,art:'quake',burst:56,path:[[0,0],[13,1],[19,341],[23,695],[36,728],[55,817]]})
}
const moves={mira:arts('mira'),kai:arts('kai'),ren,tae}
// Registered cels. Keep each limb moving through the impact, avoiding the
// former single-frame reversals of windup and follow-through.
moves.mira.jab.poses=[[0,60],[1,64],[3,65],[5,89],[6,66],[9,67],[11,91],[14,64],[16,60]]
moves.kai.jab.poses=[[0,61],[2,64],[4,88],[6,65],[8,66],[12,67],[15,89],[17,64],[19,61]]
moves.mira.range.poses=[[0,60],[3,64],[6,68],[9,69],[12,70],[14,71],[19,70],[23,69],[26,64],[31,60]]
moves.kai.range.poses=[[0,61],[4,68],[9,69],[15,70],[18,71],[26,70],[31,63],[36,62],[41,61]]
moves.ren.range.poses=[[0,0],[3,60],[6,61],[10,62],[14,63],[18,61],[21,13],[24,69],[27,70],[29,71],[35,70],[39,69],[42,20],[46,0]]
moves.tae.range.poses=[[0,0],[4,3],[7,67],[11,68],[16,69],[21,70],[26,71],[31,18],[37,19],[41,67],[46,3],[50,0]]
moves.mira.high.poses=[[0,60],[2,68],[5,76],[7,93],[9,77],[11,94],[12,78],[19,75],[22,95],[24,79],[27,83],[29,18],[33,17],[36,16],[39,60]]
moves.ren.jab.poses=[[0,0],[2,13],[4,61],[6,14],[10,15],[13,13],[16,0]]
// Keep Kai on the same drawing scale through his second and third strikes.
// One input starts a fighter-specific rush. Strikes only count on actual contact.
// The first attack can be avoided or blocked. Every cut, pause and impact uses simulation ticks.
const rushes={
 mira:[
  [7,60,88,89,66,192,242],[7,67,91,69,70,185,190],[9,72,83,44,45,179,230],
  [10,21,80,81,82,196,264],[8,80,21,41,42,202,292],[9,21,83,44,45,174,288],
  [8,80,81,46,82,209,263],[9,21,40,41,42,196,257],[10,83,80,81,82,213,286],
  [20,21,36,37,39,166,152]],
 kai:[
  [8,61,88,89,90,186,141],[6,91,36,37,38,153,185],[5,53,54,52,53,169,225],
  [6,89,65,89,66,200,157],[5,67,8,9,10,213,235],[6,11,5,9,6,178,238],
  [7,64,91,37,38,155,182],[8,36,37,38,55,152,270],[10,95,76,77,78,156,218],
  [19,79,80,81,82,209,188]],
 ren:[
  [8,60,13,61,14,183,244],[7,15,23,69,21,185,201],[8,70,25,26,27,229,36],
  [9,25,16,17,18,162,227],[7,66,13,21,22,201,160],[8,70,65,61,63,149,252],
  [10,69,70,21,71,248,196],[9,72,73,74,75,164,227],[12,76,73,77,78,229,246],
  [20,74,32,30,31,229,268]],
 tae:[
  [11,60,61,62,63,177,193],[8,61,13,14,15,178,229],[9,32,33,33,34,146,181],
  [10,35,16,17,19,149,167],[8,20,21,21,22,160,212],[9,13,81,14,82,215,241],
  [10,25,29,30,31,224,173],[11,60,61,62,63,178,206],[11,20,21,22,23,162,254],
  [22,80,64,65,66,311,54]]
}
for(const id in rushes){
 const v=moves[id],mi=id==='mira',r=id==='ren',ta=id==='tae',ka=id==='kai'
 const poses=mi?[[0,68],[3,72],[6,83],[10,80]]:r?[[0,80],[4,60],[8,62],[12,82]]:ta?[[0,64],[5,80],[10,61]]:[[0,63],[4,80],[9,81]]
 let t=14
 const hits=[],times=[]
 for(const [k,[delay,before,coil,mid,out,x,y]] of rushes[id].entries()){
  const fin=k===9
  poses.push([t+(k>0?Math.min(3,Math.ceil(delay/3)):0),before],[t+Math.floor(delay*.5),coil],[t+Math.floor(delay*.78),mid],[t+delay,out])
  t+=delay;times.push(t)
  const kind=fin?(ta?'bounce':mi?'bounce':'down'):mi&&k>=2?'rise':r&&[4,6,8].includes(k)?'bind':k===8?'heavy':'rush'
  hits.push(H(t,[3,3,3,3,3,3,3,4,5,12][k],x,y,'mid',k===0?4:3,kind,fin?(ta?228:259):17))
 }
 const end=mi?[47,79,72,83,60]:r?[30,34,28,35,0]:ta?[66,67,73,3,0]:[83,81,67,88,61]
 end.forEach((v,i)=>poses.push([t+4+4*i,v]))
 const air=mi?[[0,0],[times[2],0],[times[3],98],[times[4],133],[times[5],129],[times[6],101],[times[7],118],[times[8],134],[t-9,187],[t,15],[t+4,0]]:ka?[[0,0],[times[7],0],[times[8],72],[t-8,0]]:null
 v.super=M(cast[id].super,t+25,poses,hits,0,{ultra:true,accent:1,art:({mira:'rush',kai:'force',ren:'winter',tae:'quake'})[id],air,boot:mi,burst:ta?t:0,path:[[0,0],[13,5],[times[0],ta?680:ka?696:747],[t,ta?927:895]]})
}

// Tap L twice in close quarters. A landed starter or two-hit starter unlocks the rest.
// Inputs queue during hitstop. Blocking the opener stops the string, whiffing never snaps to a target.
const tenStrings={
 mira:[[2,70,72,73,74,219,46],[2,79,67,65,66,196,252],[2,67,68,69,70,190,189],[1,72,76,77,78,212,220],[2,79,83,17,18,220,252],[2,19,64,65,66,184,235],[2,67,68,69,70,190,194],[2,12,40,41,42,226,186],[6,43,17,18,19,224,260]],
 kai:[[2,67,36,37,38,174,193],[2,8,9,54,52,180,233],[2,16,13,56,57,216,165],[2,15,64,65,66,204,152],[1,67,36,37,38,175,190],[2,8,9,54,52,180,230],[2,53,64,65,66,191,144],[2,67,36,37,38,166,216],[6,68,69,70,71,184,180]],
 ren:[[2,15,24,26,27,224,44],[2,26,16,70,71,208,170],[2,69,20,21,22,202,151],[2,23,73,74,75,207,187],[2,76,73,77,78,219,231],[2,79,13,61,14,192,235],[2,15,25,26,27,221,55],[2,26,16,17,18,162,249],[6,20,69,70,71,221,166]],
 tae:[[2,15,32,33,34,153,180],[2,35,20,21,22,162,200],[2,23,24,26,27,215,52],[2,26,13,14,15,194,236],[2,16,17,18,19,152,166],[2,17,20,21,22,169,193],[2,23,32,33,34,153,207],[2,35,13,14,15,193,230],[6,24,28,30,31,225,192]]
}
for(const [id,seq] of Object.entries(tenStrings))for(const first of [1,2]){
 const beats=[],poses=[],path=[[0,0]]
 const speed={mira:7,kai:7,ren:8,tae:9}[id]
 let t=0,x=0
 for(let j=first-1;j<9;j++){
  const [d,p1,p2,p3,p4,s,y]=seq[j],end=j===8
  const len=end?14:speed+(j%3===0?2:j%3===1?0:-1)
  poses.push([t,p1],[t+Math.ceil(len*.4),p2],[t+Math.ceil(len*.72),p3],[t+len,p4])
  t+=len
  beats.push(H(t,d,s,y,'mid',3,end?'down':'rush',end?183:14))
  x+=j===first-1?94:34
  path.push([t,x])
  t+=2
 }
 poses.push([t+2,seq[8][3]],[t+5,seq[8][2]],[t+10,id==='mira'?63:id==='kai'?61:3],[t+16,id==='mira'?60:id==='kai'?61:0])
 moves[id]['ten'+first]=M(({mira:'비연십각',kai:'십연포',ren:'빙하십식',tae:'맹호십격'})[id],t+21,poses,beats,0,{string:true,path})
}

// V3.4 · the I sheet follows the near shoulder across the guard, then the
// rear shoulder through to a back view. J follows the hip, heel, knee and toe.
// Negative cel numbers refer to existing, move-specific keys (sweeps, leaps).
const offset=id=>id==='mira'||id==='kai'?96:84
const runs={
 mira:[[4,8,-72,-73,-74],[-75,12,13,14,16],[15,18,14,17],[18,19,5,7,6],[7,8,9,10],[7,4,2,3],[4,12,13,14,17],[15,18,14,17],[18,19,12,13,14,15,16]],
 kai:[[4,5,7,6],[7,4,1,2,3],[4,12,13,14,16],[18,19,8,9],[1,5,7,6],[7,4,2,3],[4,8,9],[1,5,7,6],[7,8,12,20,21,22]],
 ren:[[4,8,-24,-26,-27],[-26,-24,8,9],[1,12,13,14,17],[18,19,5,7,6],[7,4,1,2,3],[4,5,7,6],[7,8,-25,-26,-27],[-26,12,13,14,16],[15,18,19,8,20,21,22]],
 tae:[[4,5,7,6],[7,12,13,14,16],[18,12,-25,-26,-27],[-26,8,1,2,3],[4,8,9],[1,5,7,6],[7,12,13,14,17],[15,18,19,1,2,3],[4,8,12,20,21,22]]
}
for(const [id,B] of Object.entries(moves)){
 const mi=id==='mira',ka=id==='kai',rn=id==='ren',ta=id==='tae'
 const cell=i=>i<0?-i:offset(id)+i
 function track(move){
  const pts=new Map()
  const put=(t,n)=>pts.set(Math.round(t),cell(n))
  const span=(first,last,arr)=>arr.forEach((c,j)=>put(lerp(first,last,j/Math.max(arr.length-1,1)),c))
  const commit=()=>move.poses=Array.from(pts).sort((a,b)=>a[0]-b[0])
  return {put,span,commit}
 }
 function strike(name,pre,post,linger=3){
  const m=B[name];if(!m)return
  const t=m.hits[0].at,q=track(m)
  q.span(0,t,pre)
  q.span(t+linger,m.len-2,post);q.commit()
 }
 strike('jab',ta?[0,8,1,2,3]:[0,1,2,3],[4,11,0],2)
 strike('cross',rn?[4,5,7,6]:[0,4,8,5,7,6],[7,5,4,11,0],4)
 strike('body',rn||ka?[4,8,1,9]:[4,5,7,6],[7,5,11,0])
 strike('hook',[4,8,1,2,3],[4,11,0])
 strike('upper',[4,8,9,5,10],[7,5,4,11,0])
 strike('launch',[7,12,13,14,15,16],[15,14,18,19,11,0],4)
 strike('side',[0,12,13,14,17],[15,18,13,19,11,0],4)
 strike('knee',[4,12,13,14,ka?22:15],ka?[21,18,12,19,0]:[14,18,19,0])
 if(mi||ka)strike('jumpKick',[13,21,ka?15:22],[21,18,13],4)
 if(ta||rn)strike('jumpHand',[20,21,22],[21,13,12])
 if(rn)strike('chase',[4,12,20,21,-41,-42],[-41,21,23,12,19,0],5)
 if(mi){
  B.high.poses=[[0,0],[2,12],[5,13],[8,14],[10,15],[12,17],[16,15],[19,18],[22,13],[25,14],[27,15],[29,16],[32,15],[34,18],[36,19],[39,0]].map(([t,n])=>[t,cell(n)])
  strike('chase',[12,20,21,22],[21,18,23,12,19,0],5)
 }else if(ka){
  strike('high',[0,12,13,14,15,17],[15,18,13,19,11,0],4)
  B.high.air=[[0,0],[6,0],[15,38],[23,0]]
  B.high.name='비룡각';B.high.art='heel'
 }
 else strike('high',ta?[0,8,12,13,14,15,16]:[0,12,13,14,15,16],[15,18,13,19,11,0],5)
 // Preserve the low contact silhouettes, including the open-palm sweep.
 const lo=B.low
 lo.poses=[[0,cell(8)],[3,cell(12)],...lo.poses.filter(([t])=>t>=5&&t<lo.len-6),[lo.len-6,cell(12)],[lo.len-3,cell(19)]]
 for(let start of [1,2]){
  const move=B['ten'+start],q=track(move)
  let last=0
  move.hits.forEach(({at},j)=>{
   let seq=runs[id][j+start-1]
   if(start===2&&j===0)seq=mi?[7,12,13,14,16]:rn?[4,8,9]:ta?[7,12,13,14,17]:[4,1,2,3]
   q.span(j?last+2:0,at,seq);last=at
  })
  if(!mi)move.air=[[0,0],[last-12,0],[last-5,ka?46:63],[last,ka?40:72],[last+7,0]]
  q.span(last+4,move.len-2,mi?[15,18,13,19,11,0]:[21,23,12,19,11,0])
  q.commit()
 }
 // Keep the individual airborne and finisher keys of the super moves.
 const sup=B.super,q=track(sup),end=mi?2:ka?7:rn?8:8
 const chains={
  mira:[[0,8,5,7,6],[7,12,13,14,17],[15,18,14,16]],
  kai:[[0,8,9],[5,7,6],[4,2,3],[4,8,9],[5,7,6],[4,2,3],[4,5,7,6],[7,8,9,10]],
  ren:[[0,1,2,3],[4,5,7,6],[7,8,-25,-26,-27],[-26,12,13,14,16],[15,18,14,17],[18,19,1,2,3],[4,8,9],[1,5,7,6],[7,8,9,10]],
  tae:[[0,5,7,6],[4,1,2,3],[4,12,13,14,17],[18,19,8,9],[1,5,7,6],[7,4,2,3],[4,12,13,14,17],[18,19,5,7,6],[7,8,9,10]]
 }
 for(let [t,n] of sup.poses)if(t<sup.hits[0].at-9||t>sup.hits[end].at+2)q.put(t,n?-n:0)
 for(let j=0;j<=end;j++)q.span(j?sup.hits[j-1].at+2:sup.hits[0].at-9,sup.hits[j].at,chains[id][j])
 q.put(sup.len-3,0);q.commit()
 const entry=[[0,20],[7,13],[11,21],[18,mi?15:ka?14:20],[22,22],[30,21],[33,23],[37,12],[40,19],[43,0]]
 B.tagIn=M(({mira:'뇌조 비상',kai:'화룡 돌격',ren:'빙학 장타',tae:'맹호 강습'})[id],45,entry.map(([t,k])=>[t,cell(k)]),H(25,ta?14:ka?13:12,ka?177:228,ka?188:mi?189:201,'mid',4,'down',121),0,{accent:1,art:'tag',boot:mi||ka,evade:[0,21],air:[[0,82],[12,mi?194:ta?126:162],[19,122],[25,ka?51:rn?37:66],[29,47],[33,0]]})
}

// Strike art follows the painted contact point rather than the hit box center.
// Keep the collision heights and the input timing stable across revisions.
for(const [id,B] of Object.entries(moves)){
 const yGuide={
  mira:{3:252,6:254,9:176,10:299,15:216,16:294,17:201,22:108},
  kai:{3:259,6:246,9:171,10:294,15:223,16:308,17:223,22:165},
  ren:{3:268,6:281,9:168,10:319,15:212,16:312,17:190,22:206},
  tae:{3:264,6:271,9:168,10:320,15:220,16:287,17:207,22:142}
 }[id]
 for(let m of Object.values(B))for(let h of m.hits){
  const c=atPose(m,h.at)-offset(id)
  if(yGuide[c]){
   h.contact=yGuide[c]+(m.air?curve(m.air,h.at):0)
   h.leg=c>=13&&c<=18||c===22&&(id==='kai'||id==='mira')
  }
 }
}
const base={j:'jab',k:'cross',n:'low',m:'high',dm:'side',dj:'body',dk:'body',dn:'low',u:'special',i:'super',y:'range',t:'tactic'}
const chain={
 ren:{'jab.n':'low','low.k':'return','jab.k':'cross','body.k':'cross','cross.m':'chase','low.m':'side','jab.j':'body','body.n':'low'},
 tae:{'jab.m':'knee','knee.k':'break','jab.n':'low','low.k':'body','body.m':'high','jab.j':'body','knee.n':'low'},
 mira:{'body.k':'cross','jab.k':'body','body.m':'launch','launch.dm':'axe','launch.m':'chase','axe.j':'jab','body.n':'low','low.m':'side','low.k':'body','cross.m':'high','jab.j':'cross'},
 kai:{'body.k':'cross','jab.k':'body','body.m':'knee','body.dj':'upper','body.j':'hook','hook.m':'knee','body.n':'low','low.k':'body','cross.m':'high','jab.j':'cross','upper.m':'high'}
}
// Between each pair of major drawings use a separate shoulder, fist or pivot drawing.
// Keep contact, cancel, recovery and game logic ticks identical to the previous release.
const bridges={
 '0:8':0,'0:4':0,'8:1':0,'0:1':0,'1:2':1,'2:3':2,'3:4':3,'3:11':3,'4:5':4,'4:8':4,
 '8:5':4,'5:7':5,'5:6':5,'7:6':6,'6:7':7,'6:4':7,'7:5':4,'9:5':9,'8:9':8,'1:9':8,'5:10':9,'9:10':9,'10:7':10,'10:5':10,'11:0':11,
 '0:12':12,'4:12':12,'7:12':12,'8:12':12,'12:13':13,'13:14':14,'14:15':15,'14:17':16,'14:16':16,'15:16':17,'15:17':18,'16:15':16,'17:15':18,'15:18':19,'15:14':19,'14:18':19,'18:13':20,'13:19':20,'18:19':20,'19:0':11,'19:11':11,'12:19':20,'20:13':13,'13:21':21,'21:22':22,'22:21':23,'21:23':21,'20:22':22,'22:23':23,'21:18':19,'21:15':22,'17:18':19,'16:18':19,'16:19':20,'21:13':21
}
for(let [id,B] of Object.entries(moves)){
 let base=offset(id)
 for(let [key,m] of Object.entries(B)){
  let seq=m.poses,track=new Map(seq)
  for(let i=1;i<seq.length;i++){
   let [t,p]=seq[i-1],[end,q]=seq[i],a=p-base,b=q-base
   if(end-t<2||a===b||a<0||b<0)continue
   let j=bridges[a+':'+b]
   if(j!=null)track.set(t+Math.floor((end-t)*.5),base+24+j)
  }
  if(key==='high'&&id==='kai'){track.set(13,base+41);track.set(14,base+42)}
  if(key==='super'&&(id==='tae'||id==='ren'))track.set(m.hits[8].at+1,base+34)
  if(key==='tagIn'){
   for(let [t,p] of [[4,13],[9,14],[15,21],[20,22],[28,23],[32,21],[39,20],[42,11]])track.set(t,base+24+p)
  }
  m.poses=[...track].sort((a,b)=>a[0]-b[0])
 }
}
// New fighters have an A locomotion, B fists, C kicks, D recoil and power sheet each.
const newcomers=['sora','noa','zin','ryu']
const cards=[
 ['소라','태권도 · 제공권','#24edec','#006286','#00e7ff','#bffff9','창공 칠성각','비연 이단차기','푸른 매','구름 밟기',7.94,1.06,'운해사','청람각','비취십각','천공낙하','물결처럼 뻗는 바람의 칼날','도약으로 하단을 넘고 차 내려온다','두 번의 발차기로 상대를 공중에 띄운다'],
 ['노아','카포에이라 · 회전','#ffcd26','#6b157d','#ffac26','#ffeda1','태양 나선무','황혼의 반달','황금 독사','징가',7.53,1.055,'살바도르','황금 물결','리듬 브레이크','태양 선회','낮게 흐르는 파동은 앉아서만 막을 수 있다','상체를 숙여 상단을 피하고 발목을 벤다','낮게 한 번, 위로 한 번 돌려 찬다'],
 ['진','복싱 · 압박','#8deb49','#035333','#38f45c','#ddff9c','녹광 데몰리션','피스톤 러시','록 불','더킹 카운터',6.86,1.082,'언더그라운드 짐','소닉 붐','캐논 러시','불릿 해머','양 주먹으로 묵직한 충격파를 보낸다','짧게 파고들어 버티며 몸통을 친다','좌우로 두 번 치고 어퍼컷으로 마무리'],
 ['류','인술 · 기습','#ff4461','#651838','#ff1f45','#ffd4d7','홍월 잔영진','그림자 꿰기','붉은 늑대','안개 걸음',8.38,1.069,'홍월 신사','쌍월륜','암영십섬','월영습격','두 장의 회전 칼날이 시차를 두고 날아간다','잠깐 몸을 감추고 장거리를 돌파한다','빠르게 도약해 높은 곳에서 내리친다']
]
function posesAt(keys,t0,t1){return keys.map((n,i)=>[Math.round(lerp(t0,t1,i/(keys.length-1))),n])}
function inks(seq){return [...new Map(seq)].sort((a,b)=>a[0]-b[0])}
const celToY={15:245,18:234,21:144,22:280,27:180,28:280,30:51,33:156,34:225,45:210,46:182}
const flow={
 15:[16,13,14,15],18:[16,17,18],21:[19,20,21],22:[16,20,21,22],
 27:[24,25,26,27],28:[25,26,27,28],30:[29,24,30],33:[31,32,33],34:[5,32,34],45:[20,43,45],46:[43,45,46]
}
for(const [k,id] of newcomers.entries()){
 let [name,style,col,deep,flare,lite,superName,special,route,secret,step,scale,home,ranged,ten,tag,tipsY,tipsT,tipsU]=cards[k]
 const c=cast[id]={name,eng:id.toUpperCase(),style,col,deep,flare,lite,super:superName,special,route,secret,step,scale,home,fresh:true,tipsY,tipsT,tipsU,combo:['j','k','m']}
 const S=k===0,N=k===1,Z=k===2,R=k===3,V=moves[id]={}
 cooldown[id]=[[72,96],[87,96],[103,88],[99,152]][k]
 chain[id]={'jab.j':'body','jab.k':'body','body.m':Z?'cross':'high','body.n':'low','low.m':'side','jab.n':'low','cross.m':'high'}
 const arc=(apex,at,end,off=3)=>[[0,0],[off,0],[at,apex],[end,0]]
 const one=(title,at,prep,end,h,step,opts={},back=[16,23,0])=>M(title,end,inks([...posesAt(prep,0,at),...posesAt(back,at+3,end-1)]),h,step,opts)
 const jab=[7,8,5,6][k]
 V.jab=one(['태극 앞지르기','솔 팔마','스냅 잽','수리검권'][k],jab,[12,13,14,15],jab+11,H(jab,Z?5:4,203,236,'high',3,'',17),67,{cancel:jab+4})
 V.body=one('몸통 연계',8,N?[16,17,18]:[16,17,20,21],21,H(8,6,190,N?224:154,'mid',4,'',22),68,{cancel:12,slip:[2,7]})
 V.cross=one(['뒤지르기','뒤손 치기','리버 어퍼','암습'][k],Z?10:11,Z?[16,20,21,22]:[12,13,16,17,18],26,H(Z?10:11,Z?11:9,189,Z?249:233,'mid',4,Z?'launch':'heavy',Z?83:72),Z?115:84,{cancel:16},[19,16,23,12])
 const hi=[10,14,13,10][k]
 V.high=one(['돌려차기','메이아 루아','견제 하이킥','낙월각'][k],hi,N?[0,24,8,30,28]:[0,24,25,26,27,28],hi+17,H(hi,S?12:10,235,269,'over',4,'kick',93),[137,161,76,114][k],{boot:1},N?[30,8,24,0]:[27,29,25,24,0])
 V.side=one('비상 옆차기',13,[24,31,9,32,33],32,H(13,11,238,220,'mid',5,'down',114),202,{boot:1,air:arc(72,12,23)},[32,11,24,0])
 V.low=one(N?'하스테이라':'하단 쓸기',N?8:10,[0,24,8,30],25,H(N?8:10,N?9:7,225,47,'low',5,N?'down':'kick',65),98,{boot:1,slip:[4,14],cancel:15},[24,25,0])
 V.jumpHand=one('공중 타격',6,R?[9,22,32,34]:[9,32,34],18,H(6,9,205,111,'over',5,'heavy',75),22,{},[32,10,9])
 V.jumpKick=one('날아차기',7,[9,10,32,33],19,H(7,11,235,93,'over',6,'kick',95),48,{boot:1},[32,10,9])
 V.range=M(ranged,R?43:38,[[0,12],[4,13],[7,43],[14,44],[20,19],...(R?[[23,43],[26,44],[33,19]]:[]),[35,23]],[],0,{emit:14,echo:R?26:0,art:'wave_'+id,accent:1})
 V.tactic=[
  one(secret,18,[0,8,31,9,10,32,33],39,H(18,12,248,235,'over',6,'down',103),381,{air:arc(150,14,28),boot:1,accent:1},[32,10,11,24,0]),
  one(secret,15,[0,24,8,7,24,30],32,H(15,10,230,48,'low',5,'down',108),268,{slip:[2,17],boot:1,accent:1},[24,11,23,0]),
  one(secret,12,[12,7,5,20,21],28,H(12,13,192,138,'mid',4,'heavy',121),286,{armor:[2,12],slip:[4,10],accent:1},[20,19,16,12]),
  one(secret,19,[0,8,5,31,45,34],38,H(19,10,209,206,'mid',4,'heavy',97),760,{evade:[4,16],accent:1},[32,11,8,0])
 ][k]
 V.special=[
  M(special,42,[[0,24],[4,25],[7,26],[10,27],[14,29],[17,25],[20,26],[22,27],[24,28],[28,29],[32,32],[35,11],[39,24]], [H(10,5,224,173,'mid',4,'kick',17),H(24,10,246,271,'over',4,'launch',76)],0,{boot:1,path:[[0,0],[10,349],[24,451]],air:arc(48,24,34,12)}),
  M(special,43,[[0,24],[5,8],[9,30],[14,24],[17,8],[19,30],[21,28],[23,45],[27,28],[32,24],[37,11],[40,0]],[H(9,6,219,51,'low',4,'rush',13),H(23,10,237,271,'over',4,'down',147)],0,{slip:[2,13],boot:1,path:[[0,0],[9,316],[23,443]]}),
  M(special,44,[[0,6],[3,13],[5,14],[8,15],[11,16],[13,17],[15,18],[17,19],[19,20],[22,21],[24,22],[29,45],[33,19],[37,23],[41,12]],[H(8,4,201,246,'high',4,'rush',17),H(15,4,193,195,'mid',3,'rush',17),H(24,9,176,261,'mid',4,'launch',89)],0,{path:[[0,0],[8,300],[15,337],[24,399]]}),
  one(special,21,[0,8,5,31,9,10,32,33,46],41,H(21,15,220,198,'over',5,'down',146),485,{boot:1,air:arc(148,14,26)},[32,11,7,24,0])
 ][k]
 V.special.accent=1
 V.tagIn=one(tag,22,[31,5,9,10,32,S||N?33:34],45,H(25,12,225,201,'mid',4,'down',116),0,{art:'tag',accent:1,evade:[0,21],air:[[0,90],[11,S?190:146],[22,66],[28,45],[33,0]],boot:S||N},[S||N?33:34,32,11,24,0])
 for(let mode of ['ten1','ten2','super']){
  let ult=mode==='super',skip=mode==='ten2'?2:ult?0:1
  const keys=[[15,18,27,28,21,18,27,28,22,33],[15,21,30,27,18,28,30,21,22,33],[15,18,15,21,18,15,21,18,15,22],[15,18,21,30,15,27,18,21,28,34]][k]
  if(ult){keys[1]=Z?22:R?34:28;keys[4]=Z?22:34;keys[9]=46}
  let t=ult?13:0,seq=ult?[[0,0],[3,8],[8,43]]:[],hits=[],path=[[0,0]],air=undefined
  if(ult)path.push([12,8])
  for(let j=skip;j<10;j++){
   const out=keys[j],end=j===9,prep=out===28&&N?[24,30,28]:out===46?S?[25,26,28,45,46]:N?[24,30,45,46]:Z?[20,21,22,45,46]:[31,32,45,46]:flow[out],leg=[27,28,30,33].includes(out),h=celToY[out]
   const next=t+(end?[15,16,13,14][k]:j===skip?10:[[8,9,8],[10,8,11],[6,7,8],[7,10,7]][k][j%3])
   seq.push(...posesAt(prep,t+(j===skip?0:2),next));t=next
   hits.push({...H(t,ult?(end?12:j===8?6:3):end?6:2,leg?236:200,h,'mid',3,end?'down':'rush',end?195:12),leg,contact:h})
   path.push([t,(ult?696:102)+(j-skip)*31])
  }
  if(!Z){air=arc(S?99:N?72:62,t-3,t+10,t-13);hits.at(-1).contact+=59}
  seq.push(...posesAt(Z?[45,19,16,23,0]:[32,10,11,24,0],t+4,t+20))
  V[mode]=M(ult?superName:ten,t+22,inks(seq),hits,0,{air,path,accent:ult,ultra:ult,string:!ult,art:ult?'force':''})
 }
}
// E: hands, F: kicks and airborne transitions, G: rise and steps.
// Keep contact ticks and cancel windows exactly where the controls expect them.
// Pose lists progress by phase. The last cel of each impact stays on screen
// for the hit stop and the first recovery tick.
for(const [i,id] of newcomers.entries()){
 const V=moves[id],S=i===0,N=i===1,Z=i===2,R=i===3
 const phase=(name,items)=>{
  const m=V[name],pts=[]
  let a=0
  for(const [b,...keys] of items){
   if(keys.length===1)pts.push([b,keys[0]])
   else pts.push(...posesAt(keys,a,b))
   a=b+1
  }
  m.poses=inks(pts)
 }
 const strike=(name,wind,recover)=>{
  let m=V[name],t=m.hits[0].at
  phase(name,[[t,...wind],[t+1,wind.at(-1)],[m.len-1,...recover]])
 }
 strike('jab',[
  [12,48,49,14,50,51,15],[12,48,49,14,50,51,15],[12,49,14,50,51,15],[12,48,49,14,50,51,15]
 ][i],[51,50,52,16,12,79,0])
 strike('body',N?[52,16,17,53,54,55,18]:[52,16,56,20,57,21],N?[55,54,56,16,12,0]:[57,20,56,52,48,12,0])
 strike('cross',Z?[12,48,56,20,57,21,58,59,22]:[12,48,17,53,54,55,18],Z?[59,58,56,16,6,12,0]:[55,19,54,53,56,16,12,0])
 const extend=N?[0,60,61,62,63,66,64,65,28]:S?[0,60,61,25,62,63,64,66,65,28]:
           Z?[0,60,24,61,25,62,63,64,66,65,28]:[0,60,61,62,26,63,64,65,28]
 const recoil=N?[65,64,66,67,68,77,78,79,0]:[65,64,63,67,29,61,68,60,0]
 strike('high',extend,recoil)
 strike('side',[60,31,9,69,32,62,63,64,27,33],[33,32,69,10,11,77,78,79,0])
 strike('low',N?[60,68,8,77,7,30]:[60,68,8,77,30],[30,7,77,8,78,60,0])
 strike('jumpHand',R?[9,58,59,69,32,70,34]:[9,69,32,34],Z||R?[70,71,32,69,10,9]:[32,69,10,9])
 strike('jumpKick',S||N?[9,69,32,70,33]:[9,69,32,33],S||N?[70,71,69,10,9]:[33,32,69,10,9])
 phase('range',[[7,12,48,13,53,43],[10,43],[14,43,54,44],[17,44],[R?22:26,19,54,56],
  ...(R?[[26,43,53,54,44],[30,44],[35,19,54,56]]:[]),[V.range.len-1,16,23,79,0]])
 strike('tactic',[
  [60,68,8,31,9,10,69,32,70,33,71],
  [60,68,78,77,8,7,30],
  [12,48,6,56,7,5,20,57,21],
  [0,60,68,8,5,31,9,69,32,45,70,34]
 ][i],[
  [71,32,69,35,11,77,78,60,0],
  [30,7,77,11,78,23,79,0],
  [57,20,56,19,52,16,6,12,0],
  [70,71,69,11,77,8,78,79,0]
 ][i])
 phase('special',[
  [[10,60,61,25,62,63,64,66,27],[12,27],[17,66,64,63,67,62],[24,25,26,63,64,66,65,28],[26,28],[34,65,64,67,62,32,69,10],[41,11,77,78,60,0]],
  [[9,60,68,8,77,7,30],[11,30],[16,7,77,68,60,61],[23,62,63,64,66,65,28,45],[25,45],[32,28,65,64,66,67,68],[42,8,77,78,60,0]],
  [[8,12,48,6,13,49,14,50,51,15],[9,15],[15,52,53,17,54,55,18],[16,18],[24,55,19,56,20,57,21,58,22],[26,22],[32,59,45,58,56],[43,19,52,16,23,6,12,0]],
  [[10,0,60,68,8,5,31,9,69],[16,10,32,70],[21,34,71,46],[23,46],[30,71,69,11,77],[40,7,78,60,79,0]]
 ][i])
 phase('tagIn',[[12,31,5,9,10,69,32],[22,69,32,70,S||N?33:34],[26,S||N?33:34],[32,70,71,69,10],[44,11,77,78,60,79,0]])
 // The engine already stores the different combat rhythms for each fighter.
 // Reuse the hit order, replacing the transitions for each pair of strikes.
 const paths={
  15:[56,16,49,14,50,51,15],18:[52,17,53,54,55,18],
  21:[56,20,57,21],22:[56,20,57,21,58,59,22],
  27:[60,61,62,63,64,66,27],28:N?[68,61,62,63,66,64,65,28]:[61,62,63,64,66,65,28],
  30:[68,8,77,7,30],33:S||N?[31,9,69,32,70,33]:[31,9,69,32,33],
  34:Z||R?[5,9,69,32,70,34]:[5,9,69,32,34],
  46:[[61,62,63,64,66,65,28,45,46],[68,61,62,63,64,66,65,45,46],[56,20,57,21,58,59,22,45,46],[31,9,69,32,70,34,71,45,46]][i]
 }
 const pull={15:[52],18:[55,19],21:[57],22:[59,58],27:[64,67],28:[65,67],30:[77],33:[32],34:[32]}
 for(let name of ['ten1','ten2','super']){
  const m=V[name],ult=name==='super',seq=ult?[[0,0],[2,48],[4,8],[6,77],[8,43],[12,43]]:[]
  let t=ult?13:0,last=ult?0:name==='ten1'?15:21
  for(const h of m.hits){
   const cel=atPose(m,h.at)
   let list=[...(pull[last]||[]),...paths[cel]]
   if(last===27&&cel===28)list=[66,64,67,62,63,64,66,65,28]
   if(last===30&&cel===27&&N)list=[77,68,61,62,63,64,66,27]
   const room=h.at-t+1
   // On the fastest boxing strings prefer the new strike over an extra hold.
   while(list.length>room)list.splice(1,1)
   seq.push(...posesAt(list,t,h.at))
   last=cel;t=h.at+2
  }
  const tail=Z?[59,58,56,19,16,6,12,0]:[S||N?70:34,71,69,10,11,77,78,60,79,0]
  seq.push(...posesAt(tail,t+2,m.len-2));m.poses=inks(seq)
 }
}

// Eight combatants, with a unique named joint move and choreography for each pairing.
const fighters=['mira','kai','ren','tae',...newcomers]
function partners(a,b,p=[]){
 let pool=fighters.filter(x=>x!==a&&x!==b)
 const first=pool.includes(p[0])?p[0]:pool.find(x=>x!==p[1])
 return [first,pool.includes(p[1])&&p[1]!==first?p[1]:pool.find(x=>x!==first)]
}
function rivals(a,b){
 let pool=fighters.filter(x=>x!==a&&x!==b)
 let n=(fighters.indexOf(a)*2+fighters.indexOf(b)+2)%pool.length
 return [pool[n],pool[(n+3)%pool.length]]
}
// The name, hit order, roles, pose, delay and target elevation of each pair
// are authored together. Letter case identifies the partner in a mirror team.
// Lowercase leads in the catalogue. A switch of seats swaps the roles on screen.
const pairArts=[
 ['쌍뢰 비천','두 번 교차한 뒤 양쪽에서 낙뢰를 내린다.','14 arc 122,26 ARC 182,42 arc 240,65 THUNDER 40'],
 ['뇌염쌍룡','카이가 불로 띄우고 미라가 번개를 내려꽂는다.','14 fire 38,32 arc 163,48 fire 220,77 thunder 22'],
 ['빙뢰 만화경','렌이 얼린 상대를 미라의 낙뢰가 꿰뚫는다.','17 freeze 53,48 thunder 53,62 shatter 69'],
 ['뇌호 붕천','태가 던진 상대를 공중에서 감전시켜 내리꽂는다.','14 clutch 61,32 toss 257,53 arc 392,80 quake 0'],
 ['천뢰 유성각','두 발차기가 하늘까지 치솟아 떨어진다.','13 wing 108,22 arc 173,34 wing 219,48 arc 269,72 dive 14'],
 ['극광 삼바','풍차의 궤도에 전류를 흘려보낸다.','12 sweep 31,24 arc 129,35 sun 160,49 sun 84,63 thunder 24'],
 ['자전 파일벙커','감전시킨 상대를 스트레이트로 관통한다.','12 lift 67,32 thunder 28,61 cannon 35'],
 ['뇌월일섬','낙뢰 속을 분신이 가로질러 뒤에서 벤다.','14 shade 137,31 arc 201,51 thunder 31,74 cross 75'],

 ['쌍룡 폭쇄','발밑에서 시작해 좌우의 불기둥이 합쳐진다.','14 fire 30,37 FIRE 145,65 inferno 90'],
 ['빙화 교차진','불기둥 한가운데서 얼린 뒤 열기로 깨뜨린다.','14 fire 63,33 freeze 205,66 inferno 205'],
 ['용호 포효','태가 머리 위로 던지고 카이가 착지점을 폭발시킨다.','13 clutch 50,31 toss 239,56 fire 312,82 inferno 12'],
 ['화룡 승천각','불길을 타고 올라가 발뒤꿈치로 찍는다.','13 fire 43,26 wing 135,40 wind 235,58 fire 242,76 dive 22'],
 ['일몰 윤무','발목을 쓸고 불꽃 바퀴를 위로 튕긴다.','12 sweep 30,24 fire 51,39 sun 123,63 solar 204'],
 ['용광로','진의 주먹이 불기둥을 정면으로 뚫는다.','18 fire 42,39 fire 123,64 cannon 87'],
 ['적야 화둔','두 그림자가 교차한 자리에 불길이 터진다.','13 shade 128,31 shade 79,54 cross 44,68 inferno 6'],

 ['쌍학 유빙','얼음벽 두 겹이 안쪽으로 무너진다.','18 freeze 162,42 FREEZE 162,72 shatter 162'],
 ['설산 붕락','태가 던진 상대를 렌이 공중에서 얼린다. 태가 바닥에 깨뜨린다.','13 clutch 54,32 toss 271,48 freeze 354,88 quake 0'],
 ['서리 날갯짓','회오리로 띄워 얼린 뒤 뒤꿈치로 깬다.','12 wind 109,31 freeze 251,67 dive 12'],
 ['백야 나선','얼음으로 다리를 묶고 회전 발차기로 부순다.','12 freeze 50,42 sweep 39,52 sun 109,71 solar 167'],
 ['빙하 파쇄권','얼음 감옥을 한 방에 관통한다.','16 freeze 62,62 cannon 62'],
 ['월하 설영','얼린 상대 앞뒤로 칼자국을 새겨 깨뜨린다.','13 freeze 135,34 shade 135,44 shade 135,69 cross 135'],

 ['쌍호 태산격','공중으로 주고받은 뒤 함께 지면에 꽂는다.','13 clutch 54,34 toss 274,55 CLUTCH 194,71 TOSS 288,93 quake 0'],
 ['폭풍 산맥','위로 던진 상대를 소라가 두 번 차서 내린다.','14 clutch 54,35 toss 270,50 wing 346,68 dive 130,81 quake 0'],
 ['대지의 맥동','바닥을 쓸어 띄우면 태가 받아 메친다.','12 sweep 20,25 solar 95,47 clutch 202,76 quake 0'],
 ['철산 지진권','진의 주먹으로 날려 태의 두 손에 넘긴다.','14 fist 124,26 cannon 93,44 clutch 182,73 quake 0'],
 ['야수의 발톱','들어 던진 뒤 그림자가 공중에서 십자를 그린다.','15 toss 206,33 shade 278,45 shade 241,66 cross 140'],

 ['비연 쌍성','회오리 사이를 번갈아 뛰어 두 발로 찍는다.','13 wing 99,24 WING 151,37 wind 222,52 WIND 248,77 dive 9'],
 ['태양의 날개','손을 짚고 올려 차면 소라가 공중 추격한다.','14 sun 74,27 wing 118,40 solar 204,51 wind 218,78 dive 21'],
 ['스카이 브레이크','공중에서 떨군 상대를 진이 정면으로 받아친다.','13 wind 135,28 wing 225,50 dive 61,69 cannon 31'],
 ['일식 낙성각','공중 가위차기와 분신이 세 방향에서 덮친다.','11 shade 112,21 wing 184,35 shade 256,50 cross 193,69 dive 12'],

 ['쌍일환','두 풍차가 바닥부터 공중까지 맞물린다.','12 sweep 18,22 SWEEP 33,35 sun 91,44 SUN 130,56 solar 192,75 SOLAR 229'],
 ['황혼의 종','하단을 쓸어 비운 자리에 진의 주먹이 들어간다.','14 sweep 34,26 fist 65,42 sun 136,72 cannon 39'],
 ['금환 월식','회전축 양끝에서 분신의 칼날이 겹친다.','13 shade 124,29 sun 100,43 sweep 26,54 shade 105,74 cross 164'],

 ['더블 임팩트','양쪽에서 박자를 늦춘 강펀치 두 발을 넣는다.','21 cannon 154,56 CANNON 77'],
 ['크림슨 러시','몸통 두 번과 그림자 베기 뒤에 주먹을 꽂는다.','12 fist 65,21 shade 109,33 fist 77,48 cross 139,70 cannon 62'],

 ['그림자 분신진','네 방향의 잔상이 사라진 뒤 칼자국이 터진다.','11 shade 124,21 SHADE 176,35 shade 213,46 SHADE 150,73 cross 98']
]
const element={
 mira:['lift','arc','thunder'],kai:['fire','inferno'],ren:['freeze','shatter'],tae:['clutch','toss','quake'],
 sora:['wind','wing','dive'],noa:['sweep','sun','solar'],zin:['fist','cannon'],ryu:['shade','cross']
}
const pairs42=new Map()
{
 let k=0
 for(const [i,a] of fighters.entries())for(const b of fighters.slice(i)){
  const [name,note,s]=pairArts[k]
  const beats=s.split(',').map(part=>{
   const [t,code,y]=part.split(' '),vfx=code.toLowerCase(),id=element[a].includes(vfx)?a:b
   if(!element[id].includes(vfx))throw Error(name)
   return {at:+t,vfx,height:+y,id,echo:code!==vfx}
  })
  const set={key:k++,name,note,beats,extra:beats.length}
  pairs42.set(a+'/'+b,set);pairs42.set(b+'/'+a,set)
 }
}
function recipe(a,b){return pairs42.get(a+'/'+b)}
// A co-op technique is independent of which partner was selected first.
// Front/back positions and the character who remains in play follow the input.
function linkMove(first,id,count){
 const r=recipe(first,id),last=r.beats.at(-1).at,cut=r.beats[0].at+2
 const early=Math.min(6,Math.floor((20-Math.floor(count*.5))/(r.extra-1)))
 const hits=r.beats.map(({at,vfx,height,id:who,echo},n)=>{
  const end=at===last,main=first===id?echo:who===id
  const damage=end?32-Math.floor(count*.8)-early*(r.extra-1):early
  return Object.assign(H(at,damage,1650,155,'mid',1,end?'down':'rush',end?185:0),{
   vfx,height,main,who,number:n+count+1,follow:true,stop:end?14:vfx==='cannon'?8:vfx==='freeze'?6:4
  })
 })
 const plan={fx:'duo',end:endType(hits.at(-1).vfx),victim:[[0,0]],gap:[[0,198]]}
 const duo={first,r,last,count,cut}
 // A pass into a slam is an arc. A freeze holds a pose until the other
 // fighter makes contact, or until the descent into a smash begins.
 for(const [j,h] of hits.entries()){
  const [t,y]=plan.victim.at(-1),d=h.at-t,prev=hits[j-1]
  if(prev?.vfx==='freeze'){
   plan.victim.push([h.at-(/quake|dive|solar/.test(h.vfx)?12:3),y])
  }else if(prev?.vfx==='clutch'&&h.vfx==='toss'){
   plan.victim.push([h.at-7,y+(h.height-y)*.38])
  }else if(h.vfx==='quake'||h.vfx==='dive'){
   plan.victim.push([t+Math.floor(d*.37),Math.max(209,y+44)])
  }else if(!prev||d>=14){
   const peak=Math.max(y,h.height)+(prev?.vfx==='toss'?63:!prev?153:42)
   plan.victim.push([t+Math.floor(d*.51),peak])
  }
  plan.victim.push([h.at,h.height])
 }
 return M(r.name,last+25,[[0,0]],hits,0,{scene:plan,string:true,art:'link',evade:[0,last+1],duo,space:195})
}
function endType(k){return ['quake','dive','thunder','sweep'].includes(k)?'floor':['inferno','solar','wind'].includes(k)?'sky':'wall'}

// Registration measured in the 224 x 192 logical space of one drawing.
// The HD and compact atlases use exactly the same contact points.
// [world scale, planted foot / pelvis X by cel, bent waist, airborne sternum]
const sheets43={
 mira:[2.12,[111,108,106,81,94,84,109,110,89,112],[99,81],[94,110]],
 kai:[2.33,[110,100,100,108,104,102,105,99,99,109],[106,86],[96,100]],
 ren:[2.15,[112,118,106,103,115,110,112,102,103,112],[108,82],[96,104]],
 tae:[2.48,[108,94,105,108,108,108,109,110,97,103,99,85,110,109,84,108,107,92,102,107,107,110,124,99,91,100,98,90],[109,101],[93,108]],
 sora:[2.21,[107,116,105,97,88,104,111,102,94,109],[103,92],[103,111]],
 noa:[2.34,[107,112,97,109,100,100,99,105,86,103],[101,93],[91,114]],
 zin:[2.15,[111,109,106,97,109,107,106,85,105,110],[97,85],[92,104]],
 ryu:[2.20,[111,101,96,99,114,107,110,112,96,111],[107,85],[100,99]]
}
function cel43(id,k){
 const [scale,roots,bent,flat]=sheets43[id],i=k-(id==='tae'?12:10)
 const [x,y]=i===0?bent:i===1?flat:[roots[k],185]
 return {k,x,y,scale}
}
const hurt43=(id,air)=>(id==='tae'?12:10)+Number(air)
// Open fingers on the two hands. The first point is the near arm (drawn on top).
// Offsets identify how far below the centre of the spine the load bears.
const hands43={
 1:[156,134,191,118,0],17:[158,129,191,112,0],
 2:[122,144,150,141,4],18:[122,141,151,137,8],
 3:[138,103,161,96,12],19:[138,89,161,81,13],
 4:[131,52,152,44,15],20:[131,44,151,36,15],
 5:[102,32,140,30,16],21:[103,27,143,24,17],6:[93,24,138,24,18],
 8:[127,44,156,50,9],23:[126,47,156,44,10],
 24:[157,60,185,56,4],9:[133,106,150,98,1],
 25:[129,123,154,122,-1],26:[111,149,146,144,-4],
 10:[109,154,140,151,-6],11:[122,177,166,176,0]
}
// Each beat has a preparatory silhouette, a contact drawing and a recovery.
// X is the distance from the stance to the striking limb, Y its height.
const beats43={
 lift:[[1,2,3],163,298,4],arc:[[4,6,5],195,112,6],thunder:[[6,7,8],194,33,9],
 fire:[[1,2,3,4],340,0,5],inferno:[[5,6,7,8],357,0,9],
 freeze:[[1,2,3],309,0,4],shatter:[[5,6,7],202,252,8],
 clutch:[[0,14,1],193,147,2],toss:[[2,3,19,4,5,6],38,390,21],quake:[[23,24,9,25,26,10,11],153,43,27],
 wind:[[1,2,4],225,92,5],wing:[[2,5,6],204,53,5],dive:[[5,7,8],179,32,9],
 sweep:[[0,1,2],242,36,3],sun:[[3,4,5],210,199,6],solar:[[6,7,8],249,139,9],
 fist:[[1,2,3],194,281,4],cannon:[[4,5,6,7],245,264,8],
 shade:[[1,2,3],196,257,4],cross:[[5,6,7,8],199,236,9]
}
const standing43={tae:16,mira:0,kai:9,ren:9,sora:0,noa:0,zin:9,ryu:0}
function liftKey43(u){
 return [1,17,2,18,3,19,4,20,5,21,6][Math.round(clamp(u,0,1)*10)]
}
function dropKey43(u){
 return [8,23,24,9,25,26,10,11][Math.round(clamp(u,0,1)*7)]
}
function teamPose(move,t,main,id){
 const beats=move.hits.filter(h=>h.main===main),first=beats[0],last=move.duo.last
 const prev=beats.findLast(h=>h.at<=t),next=beats.find(h=>h.at>t)
 const from=prev?.at??0,to=next?.at??last+19
 const u=clamp((t-from)/(to-from),0,1),q=smooth(u),remain=to-t,age=t-from
 const reach=h=>h?beats43[h.vfx][1]:main?268:374
 function body(h){
  if(!h)return 0
  const y=beats43[h.vfx][2]
  if(!y||h.vfx==='sweep'||h.vfx==='quake')return 0
  return clamp(h.height+(h.vfx==='dive'||h.vfx==='thunder'?90:153)-y,0,383)
 }
 let y=lerp(body(prev),body(next),q)
 const launch=next&&['dive','thunder','solar','quake'].includes(next.vfx)
 const stand=standing43[id],charged=next?.vfx==='cannon'
 let k=stand,offset=lerp(reach(prev),reach(next),q)
 const lift=prev?.vfx==='clutch'&&next?.vfx==='toss'
 const dump=prev?.vfx==='clutch'&&next?.vfx==='quake'
 const cut=next?.vfx==='quake'&&!dump
 if(lift){
  k=liftKey43(u)
  offset=lerp(190,35,q);y=lerp(body(prev),0,q)
 }else if(dump){
  k=age<6?9:remain>12?25:remain>7?26:remain>1?10:11
  y+=Math.sin(Math.PI*u)*84
  offset=lerp(164,99,smooth(u*2))+56*smooth(2*u-1)
 }else{
  const wind=next?Math.min(charged?23:cut?21:15,Math.max(5,to-from-(prev?3:0))):0
  if(prev&&age<=(remain<6?1:4))k=beats43[prev.vfx][0].at(-1)
  else if(next&&remain<=wind){
   const seq=beats43[next.vfx][0]
   k=seq[Math.min(seq.length-1,Math.floor((1-remain/wind)*(seq.length-.02)))]
  }else if(prev&&age<12)k=beats43[prev.vfx][3]
  else if(y>75)k={mira:6,kai:6,tae:22,ren:4,sora:2,noa:7,ryu:4,zin:1}[id]
  if(next&&remain<2)k=beats43[next.vfx][0].at(-1)
  if(prev&&age===0)k=beats43[prev.vfx][0].at(-1)
  if(next&&to-from>=14){
   const spare=Math.min(1,(to-from-9)/14)
   offset+=Math.sin(Math.PI*u)**2*(charged?179:105)*spare
   if(launch)y+=Math.sin(Math.PI*u)*(cut?189:165)
   else if(body(next)>0||body(prev)>0)y+=Math.sin(Math.PI*u)*46
  }
  if(!next&&prev){
   y=body(prev)*(1-smooth(age/15))
   offset=lerp(reach(prev),main?256:392,smooth(age/19))
   if(age>11&&y<12)k=stand
  }
 }
 // Both take off from the original impact. The outgoing player clears the
 // other fighter in an arc, the incoming player shortens the last stride.
 if(!prev){
  if(main)y+=82*(1-smooth(t/Math.min(13,first.at)))
  else y+=Math.sin(Math.PI*smooth(t/Math.min(16,first.at)))*323
 }
 if(id==='tae'&&next?.vfx==='clutch'&&next.height>=120&&remain<=7){k=remain>=4?14:9;offset=lerp(offset,96,smooth((8-remain)/7));y=lerp(y,next.height-65,smooth((8-remain)/7))}
 if(id==='tae'&&next?.vfx==='quake'&&remain<12&&remain>1&&k===11)k=10
 if(id==='tae'&&y>42&&k===16)k=22
 return {cel:240+k,offset,y:Math.min(423,y)}
}
// Carry momentum across the centre instead of hitting a stationary dummy.
// Stop moving through a freeze and aim the next exchange at the receiver.
function travel43(m,t){
 let from=0,prior=0,ice=false
 for(const h of m.hits){
  const distance=h.vfx==='freeze'?0:h.vfx==='clutch'?111:h.vfx==='quake'?62:83
  const stop=h.main?-distance:distance
  if(t<=h.at)return ice?from:lerp(from,stop,smooth((t-prior)/(h.at-prior)))
  if(!ice)from=stop;prior=h.at;ice||=h.vfx==='freeze'
 }
 return from
}

// A single stage in floor coordinates, positive y points upward. These exact
// positions drive both the body and the two foreground parts of the grip.
function stage43(f,o){
 const a=f.action,m=a.move,s=m.scene,t=a.t,d=f.dir,team=m.duo
 const end=m.hits.at(-1).at
 const main={id:f.id,p:pose(f),d,x:f.x,y:f.y,alpha:1},group={main}
 const live=(o.captive||t===end&&a.impactX!=null)&&!a.missed
 if(team){
  const q=teamPose(m,t,false,team.first),stop=Math.min(16,m.hits.find(h=>!h.main).at)
  const u=smooth(t/stop),fade=smooth((t-end-4)/17)
  const x0=a.anchor-d*a.startGap,x1=(a.impactX??o.x)+d*q.offset
  group.assist={id:team.first,d:u<.46?d:-d,p:t<2?team.outpose:q.cel,
   x:lerp(x0,x1,u)+d*510*fade,y:q.y+62*Math.sin(Math.PI*fade),alpha:1-fade}
  main.x-=d*791*(1-clamp(t/Math.min(15,m.hits.find(h=>h.main).at),0,1))**2
 }else if(s.phase?.some(([l,r])=>t>l&&t<r))main.alpha=.46
 if(t>=end&&a.lastEffect==='quake'&&a.impactX!=null&&t<end+15){
  // Let the slammed fighter stay flat through impact and the initial bounce.
  // Keep the far hand underneath while the near glove opens on release.
  const frame=cast[o.id].fresh?41:o.id==='tae'||o.id==='ren'?55:33
  const face=d,dy=t-end
  group.victim={id:o.id,p:frame,d:face,x:o.x,y:o.y,angle:0}
  if(dy<=3){
   const g=team&&m.hits.at(-1).main===false?group.assist:main
   if(g?.id==='tae'&&g.p===251){
    const reg=cel43(g.id,11),[a,b,c,e]=hands43[11]
    const point=(x,y)=>[g.x+g.d*(x-reg.x)*reg.scale,g.y+(reg.y-y)*reg.scale]
    group.grip={arm:g,points:[point(a,b),point(c,e)],key:11}
   }
  }
  return group
 }
 if(!live)return group
 let arm=null,lean=0,closing=null,flat=o.y>78,throwing=false
 if(s.grab){
  arm=main
  if(t<31){
   flat=t>=20
   lean=flat?lerp(-.42,0,smooth((t-20)/8)):lerp(.19,.75,smooth((t-16)/4))
  }else if(t<63){
   // Free flight. Leave and rejoin the actual hands, with a full somersault.
   const u=(t-31)/32
   const [launch,releaseY]=[o.x-d*24,444],catchX=o.x-d*10
   const cx=lerp(launch,catchX,smooth(u))+d*79*Math.sin(Math.PI*u)
   const cy=lerp(releaseY,648,u)+132*4*u*(1-u)
   group.victim={id:o.id,p:240+hurt43(o.id,true),x:cx,y:cy,
    d,angle:d*(Math.PI*2*smooth(u)+.12*u)}
   return group
  }else{
   flat=true;lean=curve([[63,.12],[70,.02],[77,.31],[83,.09],[88,0]],t)
  }
 }else if(team){
  for(const [i,h] of m.hits.entries()){
   if(h.who!=='tae')continue
   const g=h.main?main:group.assist,after=m.hits[i+1]
   if(h.vfx==='clutch'&&t>=h.at&&t<=after.at){
    arm=g;closing=h
    throwing=after.vfx==='toss'
    const q=(t-h.at)/(after.at-h.at)
    flat=!throwing||q>.18||h.height>120
    lean=throwing?(flat?-.25*(1-q):.47):.29*Math.sin(Math.PI*q)
    break
   }
   if(h.vfx==='toss'&&t>=h.at-8&&t<=h.at){arm=g;closing=h;flat=true;break}
   if(h.vfx==='quake'&&t>=h.at-12&&t<=h.at){
    arm=g;closing=h;flat=true;lean=.19*Math.sin(Math.PI*(h.at-t)/12);break
   }
  }
 }
 if(arm){
  const k=arm.p-240,reg=cel43('tae',k),points=hands43[k]
  if(points){
   const [x1,y1,x2,y2,support]=points
   // Register closed hands to a smooth path. Translate the whole body
   // during flight only, keeping the boot contact fixed on the floor.
   const reach=reg.scale*((x1+x2)*.5-reg.x)
   const high=reg.scale*(reg.y-(y1+y2)*.5+support)
   if(s.grab&&t>=63){
    const sx=curve([[63,-10],[69,14],[74,5],[81,-7],[88,-10]],t)
    const sy=curve([[63,648],[66,672],[69,645],[75,501],[79,378],[83,222],[88,66]],t)
    arm.x=o.x+arm.d*sx-arm.d*reach
    arm.y=Math.max(0,sy-high)
    if(k===11)arm.y=0
   }else if(team){
    const at=closing.at,age=t-at
    if(!throwing&&closing.vfx!=='toss'){
     const slam=closing.vfx==='quake'?at:m.hits.find(h=>h.at>at&&h.vfx==='quake').at
     const u=clamp((t-(slam-12))/12,0,1)
     const top=o.y+143-77*smooth(u)
     arm.x=o.x-arm.d*reach
     arm.y=k===11?0:Math.max(0,top-high)
    }else{
     arm.x=o.x-arm.d*(reach+(flat?0:10))
     if(k===1||k===17)arm.y=Math.max(0,o.y-38)
    }
   }else if(t<=30){
    const stance=curve([[16,193],[18,201],[19,106],[23,98],[27,74],[30,39]],t)
    arm.x=o.x-d*stance
   }
   const touch=(x,y)=>[arm.x+(x-reg.x)*arm.d*reg.scale,arm.y+(reg.y-y)*reg.scale]
   let [x,y]=touch((x1+x2)/2,(y1+y2)/2-support)
   const ground=k===11,fold=!flat
   // Folded torsos pivot forward. While landing, the spine settles between
   // the forearms with the broad part of the gloves above it.
   if(fold){y+=54;x+=arm.d*12}
   if(k===2||k===18)y+=flat?30:10
   if(k===3&&flat)y-=17
   if(ground)y=66
   if(k===10||k===26)y=Math.max(74,y)
   group.victim={id:o.id,p:240+hurt43(o.id,flat),x,y,d:fold?-d:d,angle:arm.d*lean}
   group.grip={arm,points:[touch(x1,y1),touch(x2,y2)],key:k}
   return group
  }
 }
 if(o.frozen)return group
 if(t<end){
  const current=m.hits.findLast(h=>h.at<=t),up=o.y>76
  if(team||up||s.fx==='wheel'||s.fx==='thunder'){
   const phase=current?t-current.at:t
   // Use the same bent pose on the way in and out of flight to avoid
   // alternating the torso at each hitstop.
   const air=up||team&&o.y>46||current?.vfx==='toss'
   let tilt=air?-.23+.31*Math.sin(phase*.15):-.11+.16*Math.cos(phase*.2)
   let x=o.x,y=o.y+lerp(211,143,smooth(o.y/120))
   if(team&&current?.vfx==='toss'){
    const g=current.main?main:group.assist,u=smooth(phase/9)
    x=lerp((a.impactX??o.x)-g.d*8,x,u);y=lerp(444,y,u)
    tilt*=u
   }
   group.victim={id:o.id,p:240+hurt43(o.id,air),x,y,d:air?d:-d,angle:d*tilt}
  }
 }
 return group
}

// Mira • 4.0. Kinetic poses start at 144 in the independent grounded atlas.
// Internal m = kick, k = strong punch, even when the quick profile is active.
const v4cmd={flurry:'flurry',reverse:'reverse',bolt:'bolt'}
const inkTrack=spec=>spec.split(' ').map(q=>{
 const [n,pose]=q.split('/')
 return [+n,144+'kasp'.indexOf(pose[0])*12+Number(pose.slice(1))]
})
// Travel ends at foot plant. No root movement during either snap or the recoil.
moves.mira.high=M('풍차각',44,inkTrack('0/k0 2/k1 4/k2 6/k3 8/a0 9/a1 11/a2 12/a3 16/a2 18/a1 20/a4 24/a5 27/a6 29/a7 32/a6 34/a5 35/a4 37/k11 39/s9 41/s10 43/s11'),
 [H(12,6,241,185,'mid',5,'kick',18),H(29,9,221,295,'high',4,'heavy',195)],0,
 {ink4:true,plant:8,boot:true,accent:1,art:'wheel',path:[[0,0],[3,34],[6,126],[8,159]]})
moves.mira.flurry=M('섬광 4연각',44,inkTrack('0/k0 1/k1 3/k2 4/k3 5/k4 6/a8 7/a9 9/a10 11/a9 12/a11 13/k7 15/k5 16/k6 18/k5 19/k7 20/a1 22/a2 23/a3 25/a2 26/k8 28/k9 30/k10 33/k9 35/k8 36/k11 38/s9 40/s10 42/s11'),
 [H(9,3,232,114,'low',2,'rush',6),H(16,3,226,196,'mid',2,'rush',7),H(23,4,241,185,'mid',2,'rush',8),H(30,7,205,287,'high',3,'heavy',132)],0,
 {ink4:true,plant:5,boot:true,accent:1,art:'flash4',path:[[0,0],[2,38],[5,118]]})
moves.mira.reverse=M('회전 뒤차기',48,inkTrack('0/s0 3/s1 6/s2 9/s3 11/s4 14/s5 17/s6 18/s7 22/s6 25/s5 27/s4 29/s8 32/s9 35/s10 39/s11 44/s0'),
 H(18,17,231,251,'mid',5,'down',212),0,
 {ink4:true,plant:10,boot:true,accent:1,art:'turn4',slip:[5,14],path:[[0,0],[3,6],[7,71],[10,115]]})
moves.mira.bolt=M('뇌광 파워 펀치',45,inkTrack('0/p0 3/p1 6/p2 10/p3 13/p4 15/p5 17/p6 22/p5 24/p9 26/p8 28/p7 31/p10 35/p11 39/p0 43/k0'),
 H(17,15,198,254,'mid',5,'heavy',181),0,
 {ink4:true,plant:16,accent:1,art:'bolt4',armor:[6,14],path:[[0,0],[6,18],[11,37],[14,126],[16,183]]})
// 4.1 / authored at 60 Hz. Each two-digit number after a slash refers to one
// of the 24 new drawings for this fighter. Prefix legacy drawings with 'o'.
{
 const frames=s=>s.split(' ').map(x=>{const [t,p]=x.split('/');return [+t,p[0]==='o'?+p.slice(1):200+(+p)]})
 const hit=(at,d,x,y,kind='rush',level='mid',force=12,extra={})=>Object.assign(H(at,d,x,y,level,3,kind,force),extra)
 const move=(name,len,track,hits,path,extra={})=>M(name,len,frames(track),hits,0,
  {style41:true,accent:1,space:179,path:Array.isArray(path)?path:[[0,0],[hits[0]?.at??hits.at,path]],...extra})
 const {kai:k,ren:r,tae:t,sora:s,noa:n,zin:z,ryu:b}=moves
 const track=(v,key,string,options={})=>Object.assign(v[key],{style41:true,space:183,poses:frames(string)},options)
 // Landing positions are gameplay positions. An independent continuous curve moves
 // the root between contacts. The forearm, knee and wrist change on drawing swaps.
 k.flurry=move('솟구치는 불기둥',47,'0/0 2/1 5/2 8/3 11/4 14/5 19/6 22/7 25/8 29/9 32/10 36/11 40/1 44/0',
  [hit(8,4,162,168,'launch','mid',5,{to:68}),hit(14,5,161,312,'rise','mid',6,{to:82,follow:true}),hit(30,8,187,119,'bounce','over',118,{follow:true})],
  [[0,0],[5,46],[8,185],[14,211],[29,246]],{air:[[0,0],[8,0],[14,73],[21,137],[24,133],[31,0]],burst:32})
 k.reverse=move('역화 내려찍기',44,'0/0 3/1 6/2 9/6 12/7 15/8 19/9 21/10 27/11 32/1 38/0',
  hit(20,17,196,141,'bounce','over',119,{stop:10}),[[0,0],[6,-54],[12,16],[20,172]],
  {air:[[0,0],[6,0],[12,91],[15,98],[21,0]],burst:21})
 k.bolt=move('작열 철산고',38,'0/12 2/13 5/14 8/15 10/16 12/17 14/18 16/19 21/18 24/15 27/14 31/13 35/12',
  hit(15,16,180,195,'wall','mid',195,{stop:10}),[[0,0],[7,-23],[12,158],[15,297]],{armor:[5,14]})
 k.finish=move('홍련 회신격',34,'0/13 2/14 5/20 7/21 10/22 15/21 19/20 22/14 26/23 31/0',
  hit(10,13,209,247,'down','mid',186),163,{air:[[0,0],[5,0],[11,52],[17,37],[21,0]]})
 chain.kai['jab.u']='finish'
 track(k,'special','0/0 3/12 5/13 8/14 10/15 12/16 16/17 19/18 21/19 25/15 28/20 32/13 36/23 40/0')
 track(k,'upper','0/1 3/2 7/3 10/4 13/5 16/4 20/3 23/1 27/0')
 track(k,'cross','0/0 3/12 6/13 9/o69 12/8 15/9 17/10 22/11 27/1 31/12 35/0')
 // Ren can intercept a strike. An empty parry glides back and sends a slower palm.
 r.flurry=move('쇄빙 쌍장',39,'0/0 2/1 4/2 7/3 10/7 12/9 15/10 17/11 23/10 26/9 29/8 33/2 36/0',
  [hit(5,4,171,247,'bind'),hit(16,10,211,221,'heavy','mid',225)],[[0,0],[5,134],[11,150],[16,304]])
 r.reverse=move('거울 흘리기',40,'0/8 2/0 5/1 9/2 13/3 17/4 20/5 24/8 27/10 29/11 33/9 36/8 39/0',
  hit(27,10,205,225,'heavy','mid',145),[[0,0],[15,-41],[21,0],[27,177]],{parry:[3,16]})
 r.riposte=move('빙경 반조',28,'0/3 2/7 4/9 6/10 8/11 14/10 17/2 21/1 24/0',
  hit(6,17,221,226,'bind','mid',18,{stop:8}),257,{evade:[0,7]})
 r.bolt=move('빙하 지맥',43,'0/8 3/1 6/4 9/5 12/3 15/6 20/14 23/15 27/16 31/17 36/23 40/8',
  hit(17,12,420,41,'bind','low',9),94,{slip:[12,22],frost:17})
 r.finish=move('운학 낙장',39,'0/14 3/15 5/16 8/17 11/18 14/19 16/20 19/21 22/22 27/14 30/16 34/23 37/0',
  [hit(8,5,166,187,'launch','mid',3,{to:76}),hit(19,11,193,189,'down','over',160,{follow:true})],145,{air:[[0,0],[6,0],[12,124],[16,116],[22,0]]})
 chain.ren['low.u']='finish'
 track(r,'special','0/8 3/1 6/3 8/7 11/9 14/10 16/11 21/10 24/9 28/7 32/3 35/0')
 track(r,'low','0/0 3/12 6/o25 8/13 12/14 15/15 19/16 22/7 26/8')
 // Tae has two different throws. The ordinary T remains quick at point blank.
 // The slower forward throw has longer reach and commits to an exposed recovery.
 t.flurry=move('사자 메치기',44,'0/0 3/1 6/2 9/o74 12/3 19/4 22/5 27/1 34/2 40/0',
  hit(13,1,174,163,'catch','throw',0),[[0,0],[5,14],[13,227]],{space:170})
 t.press=move('산왕 들어찍기',51,'0/3 3/4 7/5 10/6 13/7 17/8 22/9 26/8 29/10 32/11 37/5 41/4 44/1 48/0',
  hit(32,20,218,82,'slam','throw',179,{stop:12}),0,{lock:true,burst:32,carry:[0,32]})
 t.reverse=move('지축 밟기',43,'0/0 3/12 7/13 13/14 16/15 19/16 24/11 28/5 32/1 37/12 41/0',
  hit(16,13,333,40,'launch','low',71,{stop:8}),48,{burst:16})
 t.bolt=move('맹호 낙하',57,'0/12 3/15 6/16 10/17 13/18 16/19 20/20 24/21 27/22 33/23 38/16 43/5 47/1 51/12 55/0',
  hit(26,19,218,163,'bounce','over',139,{stop:11}),[[0,0],[7,0],[15,116],[25,361]],{air:[[0,0],[7,0],[13,99],[17,145],[21,126],[28,0]],burst:28,space:169})
 t.finish=move('철문 붕괴',34,'0/0 2/1 4/4 6/5 8/6 10/7 12/8 16/9 19/8 21/10 23/11 27/4 30/1 33/0',
  [hit(6,4,165,144,'heavy','mid',8,{to:0}),hit(23,12,220,114,'down','mid',172,{follow:true})],118,{carry:[6,23],burst:23})
 chain.tae['knee.u']='finish'
 track(t,'tactic','0/0 3/1 6/2 10/3 16/4 22/5 26/1 32/2 38/0')
 track(t,'slam','0/3 2/4 5/5 8/6 11/7 14/8 17/9 19/8 21/10 23/11 28/5 32/1 38/0')
 // Sora's altitude is continuous even when her leg goes from vertical to the split.
 s.flurry=move('비천 가위각',47,'0/0 2/1 5/2 8/3 10/4 13/5 16/6 20/7 23/8 25/9 28/10 31/11 37/1 41/12 45/0',
  [hit(10,4,184,260,'rise','mid',5,{to:75}),hit(16,5,211,281,'rise','mid',7,{to:68,follow:true}),hit(28,9,181,170,'down','over',210,{follow:true})],
  [[0,0],[4,6],[10,197],[16,245],[29,297]],{air:[[0,0],[4,0],[10,84],[16,172],[20,134],[25,62],[31,0]],boot:true})
 s.reverse=move('청풍 뒤후려차기',40,'0/12 3/13 5/14 8/15 11/16 13/17 15/18 18/19 21/20 24/21 28/22 32/23 36/0',
  hit(15,15,241,256,'down','high',225),[[0,0],[6,-41],[12,93],[15,123]],{boot:true,evade:[6,9],space:213})
 s.bolt=move('백로 내려차기',43,'0/0 4/1 8/2 11/3 14/8 17/9 21/10 24/11 29/1 34/22 39/0',
  hit(21,16,170,133,'bounce','over',85),[[0,0],[5,14],[12,139],[20,203]],{boot:true,air:[[0,0],[6,0],[11,55],[16,63],[21,35],[24,0]]})
 s.finish=move('쌍익 연환',36,'0/13 2/14 4/15 6/16 8/17 10/18 13/20 15/3 17/4 19/5 22/6 26/7 29/11 32/1 35/0',
  [hit(10,5,236,243,'launch','mid',5,{to:95}),hit(21,10,228,290,'down','over',184,{follow:true})],175,
  {boot:true,air:[[0,0],[12,0],[17,103],[22,159],[29,0]]})
 chain.sora['body.u']='finish'
 track(s,'high','0/12 2/13 4/14 5/15 7/16 8/17 10/18 12/19 15/20 18/21 21/22 24/23',{space:206})
 track(s,'special','0/0 3/1 5/2 8/3 10/5 13/6 16/7 18/8 21/3 23/4 25/5 29/7 33/11 37/1 40/0',{air:[[0,0],[5,0],[11,91],[17,102],[22,85],[26,109],[33,0]]})
 // Noa changes guard level from the floor and carries momentum in hand support.
 n.flurry=move('물구나무 풍차',52,'0/0 3/1 6/2 9/3 12/4 15/5 17/6 19/7 23/8 26/5 29/6 31/7 34/8 37/9 40/10 44/1 48/11',
  [hit(9,4,204,53,'rush','low'),hit(19,4,213,195),hit(31,4,208,206),hit(37,6,218,48,'down','low',138)],
  [[0,0],[9,146],[19,194],[31,219],[37,242]],{boot:true,slip:[4,37]})
 n.reverse=move('반달 기상차기',42,'0/0 3/10 6/9 9/20 12/21 16/22 20/21 23/20 26/9 29/10 33/23 38/12',
  [hit(16,10,188,161,'rush','mid',5),hit(26,7,229,49,'down','low',132)],[[0,0],[7,-58],[16,95],[26,157]],{boot:true,slip:[3,29]})
 n.bolt=move('태양 공중제비',43,'0/12 3/13 5/14 8/15 11/16 14/17 17/18 21/19 24/20 27/21 30/22 34/23 38/12 41/0',
  [hit(17,9,215,232,'rise','over',6,{to:62}),hit(30,8,207,173,'down','mid',168,{follow:true})],[[0,0],[7,39],[17,264],[30,311]],
  {air:[[0,0],[11,0],[16,127],[19,119],[24,0]],boot:true})
 n.finish=move('황금 소용돌이',41,'0/13 2/15 4/16 7/4 9/5 11/6 13/7 16/8 20/9 23/10 26/1 28/14 32/13 37/12',
  [hit(12,5,214,201),hit(20,4,217,52,'rush','low'),hit(28,7,179,268,'launch','mid',104)],240,{boot:true,slip:[2,25]})
 chain.noa['cross.u']='finish'
 track(n,'low','0/0 3/1 5/2 8/3 12/9 16/10 20/1 23/11',{slip:[5,16]})
 track(n,'high','0/12 3/13 5/15 8/16 10/4 12/5 13/6 14/7 17/8 20/10 23/23 27/11',{slip:[7,20]})
 track(n,'special','0/0 3/1 6/2 9/3 12/4 15/5 19/6 22/7 25/8 28/9 32/10 35/1 39/11',{slip:[6,31]})
 // Zin's sustained pressure comes entirely from his hands.
 z.flurry=move('리버 머신건',36,'0/0 2/1 4/2 6/3 8/4 11/6 13/7 15/4 17/5 19/6 21/7 23/10 25/11 28/5 31/7 34/0',
  [hit(6,2,179,156),hit(11,3,189,207),hit(15,2,157,138),hit(19,3,189,213),hit(25,6,149,275,'launch','mid',56)],
  [[0,0],[6,126],[11,143],[19,171],[25,196]],{slip:[1,5]})
 z.reverse=move('풀백 카운터',35,'0/12 3/13 9/14 11/15 13/16 15/17 17/18 19/19 21/20 25/21 28/22 31/23 34/0',
  hit(19,14,217,239,'heavy','high',204),[[0,0],[7,-88],[13,-19],[19,264]],{evade:[4,9]})
 z.bolt=move('캐논 스트레이트',36,'0/12 3/1 6/14 9/15 12/16 15/17 16/18 18/19 20/20 23/21 27/22 31/23 34/0',
  hit(18,16,235,229,'down','mid',279,{stop:11}),[[0,0],[11,15],[15,105],[18,356]],{slip:[4,12],space:206})
 z.finish=move('터미널 훅',28,'0/2 3/3 5/4 7/5 9/9 11/6 14/10 16/11 21/5 24/7 27/0',
  [hit(3,3,178,161),hit(9,4,179,251),hit(16,9,176,255,'launch','mid',140)],140)
 z.roll=move('숏 보디',19,'0/7 2/2 5/4 7/3 11/2 14/7 18/0',hit(6,4,185,143),92,{cancel:9})
 chain.zin['body.j']='roll';chain.zin['roll.u']='finish'
 track(z,'jab','0/7 2/5 4/8 7/7 10/1 13/0')
 track(z,'body','0/7 2/1 4/2 6/4 8/3 12/4 15/2 18/7')
 track(z,'cross','0/0 2/1 4/2 6/4 8/10 10/11 14/5 17/7 21/1 24/0')
 track(z,'special','0/0 3/1 6/2 8/3 11/4 13/5 15/6 17/7 20/2 22/10 24/11 29/5 33/1 38/7 41/0')
 track(z,'tactic','0/7 3/1 6/2 8/10 11/4 12/3 16/2 19/1 22/7 26/0',{slip:[3,11]})
 // A projected second attacker is cosmetic until the scheduled hit reaches
 // the opponent. Never change seat ordering, even during a shadow strike.
 b.flurry=move('그림자 협공',45,'0/0 3/1 6/2 8/3 10/4 12/5 14/6 18/7 21/1 24/0 28/1 31/3 34/6 38/7 42/0',
  [hit(14,5,207,198),hit(24,5,215,231,'rush','mid',6,{clone:true}),hit(34,7,228,194,'down','mid',190)],
  [[0,0],[8,10],[12,263],[14,304],[34,345]],{evade:[8,12],phase:[[7,14]],clone:[24]})
 b.reverse=move('매화 공중제비',49,'0/12 3/13 6/14 9/15 12/16 15/17 18/18 21/19 25/20 29/21 34/22 39/23 44/2 47/0',
  hit(30,16,216,168,'down','over',199),[[0,0],[12,-147],[21,-84],[30,279]],{air:[[0,0],[4,0],[11,118],[17,206],[21,187],[29,99],[34,0]],evade:[6,14],boot:true})
 b.bolt=move('그믐 일섬',39,'0/0 3/1 6/2 9/3 12/4 14/5 16/6 21/7 25/2 28/11 32/3 35/0',
  hit(16,15,241,206,'wall','mid',245,{stop:9}),[[0,0],[10,28],[15,404],[16,460]],{phase:[[8,16]],evade:[9,14]})
 b.finish=move('낙영 쐐기',37,'0/1 2/2 4/4 6/5 8/6 11/8 14/9 18/10 22/11 26/3 30/2 34/0',
  [hit(8,6,221,192,'launch','mid',10,{to:84}),hit(19,10,212,176,'down','over',196,{follow:true})],216,
  {phase:[[3,8]],air:[[0,0],[8,0],[14,174],[17,148],[22,0]]})
 chain.ryu['jab.u']='finish'
 track(b,'special','0/0 3/1 6/2 9/3 11/8 15/9 20/10 23/11 29/3 33/2 38/0',{phase:[[7,14]]})
 track(b,'tactic','0/0 3/1 6/2 10/3 13/4 16/5 19/6 24/7 27/2 31/1 35/0',{phase:[[10,18]]})

 // Ten-hit choreography: two separately authored routes per fighter. Each group
 // schedules a contact (ticks, successive cels, contact height, target altitude).
 // An attack never moves the rival until its hit has been confirmed.
 const cards={
 kai:{
  titles:['열화 붕권','화룡 승천추'],
  string:'8:1.2.3:155 7:1.13.14.15:198 11:16.17.18.19:190 6:18.20.21:236 10:13.2.3:143 6:4.5:275 9:6.3.2.3:159 9:20.21.22:224 14:21.7.8.9.10:96',
  ultra:'19:0.1.2.13.14.15.16.17.18:182 6:15.20.21:245 7:1.2.3:151 5:4.5:263 10:1.13.14.15.19:172 9:20.21.22:234 9:1.2.3:131:82 8:4.5:271:155 8:6.4.5:330:128 17:6.7.8.8.9.10:98',
  lift:[[0,0],[38,0],[43,41],[50,0],[55,0],[61,41],[65,0],[70,0],[80,121],[88,177],[93,168],[98,0]],
  tail:[11,1,23,0],last:'bounce',fx:'forge'},
 ren:{
  titles:['팔괘 결빙장','설월 천빙진'],
  string:'9:1.2.3.7.6:56 11:14.15.16.17:241 9:4.5.2:214 9:3.7.9.10:221 6:9.11:220 11:1.3.7.6:74 8:14.15.17:238 11:5.1.2:247 17:3.7.9.9.10.11:207',
  ultra:'22:0.1.2.3.4.5.7.6:47 10:14.15.16.17:238 7:4.5.2:249 8:3.7.9.10:222 7:9.11:198 11:8.3.7.6:65 9:14.15.16.17:211 9:4.5.2:244 9:3.7.6:71 21:14.15.17.3.7.9.10.11:224',
  tail:[10,8,2,1,0],last:'down',fx:'crystal'},
 tae:{
  titles:['산군 짓밟기','패왕 지반붕괴'],
  string:'9:1.2.3:202 8:4.5.6:133 10:7.12.13.14:59 8:15.1.2.3:179 9:4.5.6.7:214 10:12.13.14.15:45 9:16.1.2.3:201 9:4.5.6.7:173 16:8.9.8.10.11:55',
  ultra:'23:12.15.16.1.2.3:186 8:4.5.6:118 9:7.12.13.14:59 9:15.1.2.3:177 8:4.5.6:150 11:7.8.9.10.11:67 9:16.15.1.3:211 9:4.5.6:153 11:7.8.9:229 15:9.8.10.11:50',
  tail:[5,4,1,2,0],last:'bounce',fx:'seismic'},
 sora:{
  titles:['비연 십자각','천공 쌍익낙'],
  string:'10:12.13.14.15.16.17.18:247 7:19.20.17:160 7:16.17.18:256 10:20.21.3.4:194:48 7:5.6:263:73 7:7.8.4.5:254:87 8:7.4.6:285:124 8:7.8.4:302:136 13:7.8.9.9.10:187',
  ultra:'21:12.13.14.15.16.17.18:249 7:19.20.17:164 7:16.17.18:269:48 9:20.21.2.3.4:242:111 7:5.6:286:139 7:7.3.5:288:168 8:7.4.6:336:181 8:7.8.4:342:179 7:3.4.5.6:347:169 17:7.8.9.9.10:211',
  lift:[[0,0],[35,0],[44,90],[51,163],[58,170],[66,206],[74,193],[81,238],[88,196],[94,142],[102,0]],
  liftL:[[0,0],[28,0],[34,30],[41,112],[48,101],[56,160],[64,140],[69,159],[77,77],[80,0]],
  tail:[11,1,22,23,0],last:'down',fx:'sky'},
 noa:{
  titles:['징가 십연무','태양 역회전'],
  string:'9:1.2.3:56 10:4.5.6.7:190 7:8.9:48 11:10.1.13.14:248 10:15.16.4.5.7:184 7:8.9:46 8:20.21.22:143 7:20.9:42 14:10.1.13.14:254',
  ultra:'20:12.13.15.16.2.3:56 10:4.5.6.7:201 8:8.9:49 8:20.21.22:142 6:20.9:60 10:10.4.5.6.7:188 8:8.5.6.7:199 9:8.9:58 12:10.1.13.14:232:106 15:15.16.17.18:285',
  lift:[[0,0],[95,0],[101,107],[106,192],[110,146],[115,0]],
  tail:[19,20,10,23,0],tailL:[13,1,12,0],last:'down',fx:'wheel'},
 zin:{
  titles:['인파이터 난타','라스트 벨'],
  string:'6:1.2.3:151 5:4.6:222 4:7.8:243 6:1.2.4:133 5:5.6:213 5:7.8:232 6:5.9:268 6:2.4.3:159 11:1.2.10.11:274',
  ultra:'19:0.1.2.4.3:131 5:5.6:206 4:7.8:242 6:2.4:127 4:5.6:206 5:1.3:162 4:7.8:232 6:5.9:268 7:2.4.3:135 18:14.15.16.16.17.18.19.20:227',
  tail:[21,22,23,7,0],tailL:[5,1,7,0],last:'down',fx:'cannon'},
 ryu:{
  titles:['십자 그림자','홍월 분신참'],
  string:'8:2.3.4.5.6:203 7:7.1:232 9:2.3.5.7:187 8:6.1.0:145 10:2.4.5.6:204 7:7.1:241 9:3.5.6:201 8:2.3.7:175:104 14:8.9.10:157',
  ultra:'20:0.1.12.13.3.4.5.6:193 7:7.0.1:231 8:2.3.5.7:215 6:6.12:147 9:13.3.5.6:209 6:7.1:261 8:3.4.5.6:202 7:7.0:221 10:2.3.8.9:253:136 16:9.20.21:181',
  lift:[[0,0],[74,0],[81,123],[87,182],[97,62],[101,0]],
  liftL:[[0,0],[66,0],[73,168],[78,82],[82,0]],
  tail:[22,23,2,1,0],tailL:[11,3,2,1,0],last:'down',fx:'mist'}
 }
 for(const [id,spec] of Object.entries(cards)){
  const v=moves[id],is=(a)=>id===a
  cast[id].super=spec.titles[1]
  for(const key of ['ten1','ten2','super']){
   const ultra=key==='super',skip=key==='ten2'?1:0,track=(ultra?spec.ultra:spec.string).split(' ').slice(skip)
   let pts=[],hits=[],path=[[0,0]],t=0,x=0,clone=[],phase=[]
   const space=is('sora')?195:is('zin')?170:is('tae')?171:184
   const tempo=ultra?1:0
   for(const [i,entry] of track.entries()){
    const [dt,order,y,to=0]=entry.split(':'),pose=order.split('.').map(p=>200+Number(p)),end=i===track.length-1
    const age=t
    const dt0=+dt+(skip&&!i?2:0)
    t+=dt0
    pts.push(...posesAt(pose,age+(i?1:0),t))
    if(!i&&ultra)path.push([t-9,12])
    x+=i===0?(ultra?737:156):is('ryu')?52:30
    path.push([t,x])
    const h=hit(t,ultra?[3,3,3,3,3,3,3,4,5,12][i]:end?6:(i+skip)===4?1:2,
     end?239:214,+y,end?spec.last:is('ren')&&[0,4,5,8].includes(i)?'bind':+to?'rise':'rush',
     'mid',end?(is('zin')?310:is('tae')?148:212):9,
     {follow:i>0&&is('tae'),stop:end?11:i===track.length-2&&ultra?8:is('zin')?2:is('tae')?4:3})
    if(!end&&+to)h.to=+to
    if(is('ryu')&&i%2&&!end){clone.push(t);h.clone=true}
    if(is('ryu')&&!h.clone)phase.push([t-6,t-1])
    hits.push(h)
   }
   const tail=!ultra&&spec.tailL||spec.tail
   pts.push(...posesAt(tail.map(p=>p+200),t+4,t+21))
   const air=ultra?spec.lift:spec.liftL
   const shift=skip?+spec.string.split(':')[0]-2:0
   v[key]=M(spec.titles[tempo],t+24,inks(pts),hits,0,{
    style41:true,ultra,string:!ultra,accent:1,space,path,phase,clone,fx:spec.fx,
    air:air?.map(([a,b])=>[Math.max(0,a-shift),b]),boot:is('sora')||is('noa'),
    frost:is('ren')?hits.at(-2).at:null,burst:is('tae')||is('kai')?t:0,
    carry:is('tae')&&ultra?[hits[6].at,t]:null
   })
  }
 }
}


// 4.2 • real contact windows, in simulation frames. The second and later
// contacts exist only after a clean opener. gap and height are world units.
// Element names also select the matching contact art and acoustic layers.
const directors={
 mira:{
  name:'자전 낙뢰각',note:'발로 띄운 뒤 번개처럼 재접근한다. 두 번의 공중 발차기 뒤 낙뢰로 떨어뜨린다.',
  cuts:[[15,6,'lift'],[33,7,'arc'],[49,8,'arc'],[76,21,'thunder']],
  paths:[[0,0],[6,16],[15,575]],space:211,reach:222,
  poses:'0.240 5.241 10.242 14.243 19.242 22.244 26.246 31.245 36.246 39.244 43.242 47.243 53.247 57.244 62.246 66.247 72.248 80.249 88.241 94.240 98.240',
  air:[[0,0],[15,0],[25,80],[33,134],[43,162],[49,122],[57,217],[66,289],[76,56],[80,0]],
  gap:[[15,182],[23,340],[33,188],[40,312],[49,183],[58,327],[68,257],[76,162]],
  victim:[[15,0],[25,84],[33,105],[49,188],[60,248],[69,224],[76,27]],
  phase:[[21,29],[38,46],[56,64]],fx:'thunder',end:'floor',boot:true},
 kai:{
  name:'화룡 지천포',note:'상대 발밑에 세 차례 불기둥을 일으킨다. 첫 불길이 솟기 전에 표식에서 멀어지면 피할 수 있다.',
  cuts:[[27,8,'fire'],[48,11,'fire'],[79,23,'inferno']],
  paths:[[0,0],[10,-86],[19,-43],[27,0]],space:206,reach:985,trap:true,
  poses:'0.240 4.241 9.242 14.241 19.243 24.244 30.243 34.241 37.242 42.243 46.244 50.245 56.246 65.247 70.246 75.247 78.248 89.242 95.241 101.249',
  air:[[0,0],[15,0],[21,62],[27,0],[48,0],[59,95],[67,93],[79,0]],
  gap:[[27,317],[40,374],[48,358],[64,449],[79,369]],
  victim:[[27,0],[38,119],[48,54],[62,232],[68,250],[79,111]],
  fx:'inferno',end:'sky'},
 ren:{
  name:'빙옥 쇄혼장',note:'얼음 장벽으로 상대를 가둔다. 성에가 번지고 금이 가면 쌍장으로 얼음을 산산이 깬다.',
  cuts:[[19,8,'freeze'],[72,34,'shatter']],
  paths:[[0,0],[5,-28],[13,54],[19,244]],space:248,reach:611,
  poses:'0.240 6.241 12.242 18.243 26.242 31.240 36.244 42.245 50.244 56.241 62.246 68.242 71.247 81.248 86.246 90.249 94.240',
  gap:[[19,294],[35,414],[54,446],[62,364],[72,189]],victim:[[19,0],[72,0]],
  fx:'frost',end:'wall'},
 tae:{
  name:'산군 천지낙',note:'근거리에서 가드를 뚫고 잡아 머리 위로 던진다. 뛰어올라 공중에서 붙잡고 함께 내려찍는다. 점프로 피할 수 있다.',
  cuts:[[16,6,'clutch'],[88,36,'quake']],
  paths:[[0,0],[6,16],[13,194],[16,266]],space:159,reach:157,grab:true,
  poses:'0.256 5.240 9.257 12.254 15.241 18.257 19.242 20.258 22.243 23.259 25.244 26.260 28.245 29.261 31.246 35.261 37.245 40.247 43.262 48.248 54.262 57.248 61.263 65.248 67.263 69.264 73.249 78.265 82.266 85.250 88.251 97.267 101.242 105.255 109.240',
  air:[[0,0],[42,0],[53,193],[60,285],[68,322],[75,297],[82,166],[88,0]],
  gap:[[16,181],[20,112],[24,87],[31,40],[37,64],[45,174],[55,172],[62,117],[67,108],[70,151],[74,99],[80,105],[86,141],[88,161]],
  victim:[[16,0],[21,73],[26,175],[30,267],[42,406],[50,452],[57,430],[66,347],[73,336],[80,240],[85,91],[88,0]],
  fx:'throw',end:'floor'},
 sora:{
  name:'천공 오연각',note:'발끝으로 띄우고 회오리를 타고 따라간다. 정점에서 곧게 편 다리로 지상까지 내려찍는다.',
  cuts:[[13,5,'wing'],[27,6,'wind'],[39,6,'wing'],[55,7,'wind'],[83,18,'dive']],
  paths:[[0,0],[6,72],[13,555]],space:219,reach:246,
  poses:'0.240 4.241 8.242 12.243 17.242 21.245 26.244 31.245 35.242 38.246 44.245 49.242 54.244 58.245 64.242 69.247 75.247 80.248 87.249 96.241 100.240',
  air:[[0,0],[13,0],[27,83],[39,181],[55,247],[65,332],[70,327],[77,199],[85,0]],
  gap:[[13,184],[27,217],[39,203],[55,212],[67,178],[83,157]],
  victim:[[13,0],[25,84],[39,168],[55,238],[67,265],[77,189],[83,17]],
  fx:'gale',end:'floor',boot:true},
 noa:{
  name:'일륜 카포에이라',note:'낮은 발목 쓸기로 시작한다. 손을 짚고 풍차처럼 하단과 몸통을 번갈아 친 뒤 공중제비로 차 올린다.',
  cuts:[[16,5,'sweep'],[26,5,'sun'],[37,5,'sweep'],[47,5,'sun'],[60,7,'sun'],[79,15,'solar']],
  paths:[[0,0],[5,40],[16,416]],space:208,reach:222,low:true,
  poses:'0.240 6.241 14.242 19.243 23.244 26.245 29.246 34.243 36.242 41.243 45.244 49.245 54.246 59.245 63.244 67.246 71.247 77.248 83.247 89.249 95.241 101.240',
  air:[[0,0],[59,0],[73,148],[79,92],[91,0]],gap:[[16,208],[47,208],[59,245],[74,168],[79,197]],
  victim:[[16,0],[26,51],[37,0],[47,62],[60,6],[71,123],[79,90]],
  fx:'wheel',end:'sky',boot:true,slip:[9,41]},
 zin:{
  name:'라스트 벨',note:'상체를 낮춰 상단을 피하며 한 번에 파고든다. 뒷발을 디딘 스트레이트 한 방에 힘을 모두 싣는다.',
  cuts:[[43,42,'cannon']],paths:[[0,0],[10,-67],[26,-111],[31,-89],[36,158],[43,701]],space:207,reach:219,slip:[8,31],
  poses:'0.240 6.241 12.242 17.244 22.245 27.246 31.244 36.242 40.245 43.247 51.248 57.243 61.242 65.249 69.240',
  fx:'cannon',end:'wall'},
 ryu:{
  name:'홍월 십자참',note:'분신과 양쪽에서 한 차례씩 벤다. 등을 돌리고 착지한 순간 두 궤적이 겹쳐 십자로 터진다.',
  cuts:[[15,7,'shade'],[35,9,'shade'],[78,26,'cross']],
  paths:[[0,0],[7,39],[14,723]],space:201,reach:218,
  poses:'0.240 4.241 9.242 14.243 20.241 24.244 28.245 33.243 39.244 45.245 51.244 56.245 60.246 67.247 76.248 84.246 89.247 95.249 100.240',
  air:[[0,0],[37,0],[51,152],[60,242],[68,136],[73,0]],
  gap:[[15,201],[28,334],[35,232],[54,211],[73,316]],
  victim:[[15,0],[27,42],[35,0],[61,0],[78,0]],
  phase:[[6,14],[21,36],[47,62]],fx:'shadow',end:'wall'}
}
for(const [id,s] of Object.entries(directors)){
 const last=s.cuts.at(-1)[0]
 const hits=s.cuts.map(([t,d,vfx],i)=>{
  const end=t===last,kind=end?s.end==='floor'?'bounce':s.end==='sky'?'launch':'down':'rush'
  const h=H(t,d,i?1750:s.reach,s.low&&!i?42:s.grab?151:161,!i&&s.grab?'throw':!i&&s.low?'low':'mid',i?1:3,kind,end?204:0)
  return Object.assign(h,{vfx,follow:!!i,stop:end?14:vfx==='freeze'?7:vfx==='clutch'?4:5})
 })
 const poses=s.poses.split(' ').map(v=>v.split('.').map(Number))
 cast[id].super=s.name
 moves[id].super=M(s.name,Math.max(last+24,poses.at(-1)[0]+2),poses,hits,0,{
  ultra:true,scene:s,accent:1,air:s.air,space:s.space,path:s.paths,phase:s.phase,slip:s.slip,boot:s.boot
 })
}

function fighter(id,i,meter) {
 return {id,i,dir:i?-1:1,x:i?433:-433,mark:0,guardWindow:0,bound:0,charge:0,cling:0,wall:0,grab:0,cool:{y:0,t:0},life:100,lag:100,meter,pose:0,clock:i*13,action:null,hold:{},queue:[],stun:0,flinch:0,react:0,def:0,flash:0,walk:0,travel:0,dash:0,dx:0,v:0,y:0,jump:0,mode:'idle',knock:0,inv:0,air:'',airAge:0,land:0,combo:0,points:0,show:0,call:'',called:0,lastCmd:[],lastSide:0,lastAt:-90,lastGuard:-90,stepAge:0,idle:0,brain:{next:12,plan:[],guard:0},poseTime:0}
}
function atPose(a,t){let p=a.poses[0][1];for(let q of a.poses)if(q[0]<=t)p=q[1];else break;return p}
// Last frames of knockdown are the visible get-up, including the first
// elbow/kneeling pose. Guard is available from the first vulnerable tick.
function riseFrames(id){return cast[id].fresh?21:id==='ren'||id==='tae'?22:17}
function rising(f){return f.knock>0&&f.knock<=riseFrames(f.id)}
class Fight{
 constructor(opts={}){
  this.opts={first:'mira',mode:'cpu',level:1,seed:321880,...opts}
  if(!cast[this.opts.first])this.opts.first='ren'
  if(!cast[this.opts.second]||this.opts.mode!=='online'&&this.opts.first===this.opts.second)this.opts.second={mira:'kai',kai:'mira',ren:'tae',tae:'ren',sora:'noa',noa:'sora',zin:'ryu',ryu:'zin'}[this.opts.first]
  this.tag=!!this.opts.tag
  const reserve=partners(this.opts.first,this.opts.second,this.opts.partners)
  const tournament=this.opts.cupRound&&this.opts.partners?.length===2&&this.opts.partners.every((id,i)=>fighters.includes(id)&&id!==(i?this.opts.second:this.opts.first))
  this.pair=tournament||this.opts.mode==='online'&&this.tag?this.opts.partners.slice():this.opts.mirror?[this.opts.first,this.opts.second]:reserve
  this.seed=this.opts.seed;this.tick=0;this.time=0;this.wins=[0,0];this.round=1;this.events=[];this.logs=[];this.stats=[{hits:0,max:0,blocks:0},{hits:0,max:0,blocks:0}];this.distance=0;this.training=this.opts.mode==='training';this.dummy=0;this.newRound()
 }
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296}
 newRound(){
  const f=this.opts.first
  this.f=[fighter(f,0,this.training?100:40),fighter(this.opts.second,1,this.training?100:40)]
  this.exit=[null,null];this.tagCD=[0,0]
  this.bench=this.tag?this.pair.map((id,i)=>fighter(id,i,this.training?100:40)):[]
  if(this.training){let d=[113,246,433,608][this.distance];this.f[0].x=-d;this.f[1].x=d}
  this.comboWinner=-1;this.remaining=60*60;this.held=0;this.cut=null;this.winner=null;this.phase=this.training?'fight':'intro';this.age=0;this.effects=[];this.focus=0;this.shake=0;this.punch=0;this.whiten=0;this.camera=0;this.shots=[];this.zoom=.77;this.rise=0;this.slow=0;this.quiet=0;this.trails=[]
 }
 log(i,what,detail={}){this.logs.push({tick:this.tick,i,what,...detail});if(this.logs.length>2048)this.logs.splice(0,1024)}
 sound(name,gain=1,rate=1,delay=0){this.events.push([name,gain,rate,delay])}
 vocal(f,n,gain=1,rate=1,delay=0){
  if(n<3&&f.voiceUntil>this.tick)return
  f.voiceUntil=this.tick+(n===4?68:n>=3?51:f.id==='tae'?32:23)
  this.sound('v_'+f.id+n,gain,rate,delay)
 }
 fx(type,f,x,y,data={}){
  this.effects.push({type,x,y,n:0,k:f.i,d:f.dir,duration:22,seed:Math.floor(this.time*43+f.i),...data})
 }
 get gap(){return this.f[1].x-this.f[0].x}
 get introLength(){return 108}
 get play(){return this.phase==='fight'}
 free(f){return !f.charge&&!f.grab&&!f.stun&&!f.knock&&!f.action&&!f.air&&!f.def&&!f.jump&&!f.land}
 teamLife(i){return this.f[i].life+(this.tag?this.bench[i].life:0)}
 canLink(i){
  let f=this.f[i],o=this.f[1-i],a=f.action
  return !!(this.tag&&this.play&&!this.cut&&!this.tagCD[i]&&this.bench[i]?.life>0&&f.life>0&&o.life>0&&o.stun&&!o.knock&&!o.grab&&a?.connected&&!a.blocked&&!a.move.duo&&a.auto&&(a.move.string||a.name==='jab'&&f.queue[0]?.cmd==='ten1')&&f.combo>=1&&f.combo<=9)
 }
 link(i){
  if(!this.canLink(i))return false
  let old=this.f[i],b=this.bench[i],o=this.f[1-i],f=fighter(b.id,i,b.meter)
  f.life=f.lag=b.life;f.cool={...b.cool};f.x=old.x;f.hold={...old.hold};delete f.hold.u
  f.combo=f.total=old.combo;f.damage=f.points=old.points;f.show=88
  const move=linkMove(old.id,f.id,old.combo)
  move.duo.outpose=pose(old)
  this.exit[i]=null;this.bench[i]=old;this.f[i]=f;this.tagCD[i]=480
  old.hold={};old.queue=[];old.combo=old.stun=old.walk=old.jump=old.knock=0;old.action=null
  this.trails=this.trails.filter(v=>v.i!==i);this.shots=this.shots.filter(v=>v.i!==i)
  f.action={name:'duo',move,t:0,hit:new Set(),depth:1,clean:true,connected:false,blocked:false,slide:0}
  f.mode='attack';f.y=94;this.focus=i;f.inv=1
  this.startScene(f,o,f.action)
  this.held=Math.max(this.held,2)
  this.notice(f,move.name,160);this.log(i,'link',{from:old.id,to:f.id,at:f.combo,name:move.name})
  this.fx('dust',f,old.x,0,{large:1})
  this.sound('spark',.55,1.44);this.sound('dash',.64,.77,.06);this.vocal(f,1,.73,1.06,.12)
  return true
 }
 canTag(i){
  const f=this.f[i],other=this.f[1-i]
  return !!(this.tag&&this.play&&!this.held&&!this.cut&&this.bench[i].life>0&&!this.tagCD[i]&&this.free(f)&&!other.grab&&f.life>0)
 }
 change(i,forced=false){
  if(!forced&&!this.canTag(i))return false
  const from=this.f[i],b=this.bench[i],f=fighter(b.id,i,b.meter)
  this.exit[i]={id:from.id,x:from.x,dir:from.dir,down:forced,age:0}
  f.life=f.lag=b.life;f.cool={...b.cool}
  f.x=from.x;f.hold=forced?{}:{...from.hold};delete f.hold.u
  this.f[i]=f;this.bench[i]=from;this.tagCD[i]=480
  this.trails=this.trails.filter(v=>v.i!==i);this.shots=this.shots.filter(v=>v.i!==i)
  this.effects=this.effects.filter(v=>v.k!==i||v.type==='final')
  this.log(i,forced?'relay':'tag',{from:from.id,to:f.id,life:f.life})
  this.start(f,'tagIn','tag',1)
  f.action.reach=Math.max(0,this.gap-(f.id==='kai'?173:191))
  this.sound('spark',.35,1.28);this.sound('dash',.67,.74,.09)
  this.fx('dust',f,from.x,0,{large:1})
  return true
 }
// One authority for the relative paths of both characters. A whiff or
// guarded opener never captures an opponent. The camera tracks actual roots.
 startScene(f,o,a){
  const m=a.move,s=m.scene
  a.anchor=o.x
  a.startGap=(o.x-f.x)*f.dir
  a.startY=o.y
  o.captive=true;o.stun=47;o.action=null;o.charge=o.airAge=o.v=o.jump=o.walk=o.dash=o.land=o.cling=0
  o.knock=o.bound=o.knockback=o.inv=o.grab=0;o.air='';o.mode='hurt';o.queue=[]
  o.brain.plan=[];f.knockback=0
  this.shots=[];this.focus=f.i
  if(s.grab){o.carried=true;this.log(f.i,'lift',{name:'skyThrow'})}
  this.direct(f,o,a)
 }
 direct(f,o,a){
  const m=a.move,s=m.scene,t=a.t,last=m.hits.at(-1).at
  if(!o.captive||t>last)return
  const warm=smooth((t-(m.duo?0:m.hits[0].at))/10)
  const mix=(start,q)=>lerp(start,q,warm)
  let height=mix(a.startY,curve(s.victim,t))
  let span=curve(s.gap,t)
  if(m.duo){
   const root=teamPose(m,t,true,f.id)
   span=root.offset;f.y=root.y
  }
  const gap=clamp(mix(a.startGap,span),21,1100)
  if(s.trap||s.fx==='frost')a.anchor=lerp(a.anchor,clamp(a.anchor,-1225,1225),.02)
  const drift=m.duo?travel43(m,t)*f.dir:0
  const pivot=clamp(a.anchor+drift,f.dir===1?-1350+gap:-1350,f.dir===1?1350:1350-gap)
  o.x=pivot;f.x=pivot-f.dir*gap
  o.y=height
  o.stun=47;o.knockback=0;o.walk=0;o.jump=0;o.air='';o.v=0;o.knock=o.grab=o.react=0
  o.mode='hurt';o.flinch=height>112?30:31
  o.flight=height>91&&!o.frozen
  o.turn42=s.grab?smooth((t-28)/32)*Math.PI*2:0
  if(m.duo&&height>100&&m.hits.some(h=>h.vfx==='toss'&&h.at<=t&&t<h.at+20))
   o.turn42=.46*Math.sin(Math.PI*(t-m.hits.findLast(h=>h.vfx==='toss'&&h.at<=t).at)/20)
 }
 releaseScene(f){
  f.captive=f.frozen=f.flight=f.carried=false;f.turn42=0
 }
 sceneFrame(f,a){
  const o=this.f[1-f.i],m=a.move,s=m.scene,t=a.t,first=m.hits[0].at,last=m.hits.at(-1).at
  if(t===1&&s.trap){a.mark=o.x;this.sound('furnace',.34,.83)}
  if(!m.duo&&!a.connected&&t>=first+3){
   if(t===first+3){a.missed=true;a.whiff=f.y;this.log(f.i,'recover',{name:m.name,block:!!a.blocked})}
   f.y=a.whiff*(1-smooth((t-first-3)/12))
   if(t>=first+(s.grab||s.fx==='cannon'?26:20)){f.action=null;f.mode='idle';f.y=0}
   return
  }
  if(!m.duo){
   if(!a.connected){
    const total=curve(s.paths,t),d=total-a.slide;a.slide=total
    f.x+=f.dir*Math.min(Math.max(0,this.gap-s.space),d)
   }
   if(m.air)f.y=curve(m.air,t)
   if(s.phase?.some(([u])=>t===u))this.sound('dash',.38,1.29)
   if(s.grab&&t===31){this.sound('dash',.76,.72);this.log(f.i,'throwUp');this.shake=5}
   if(s.grab&&t===63){this.sound('steel',.31,.57);this.log(f.i,'airCatch');this.held=7}
   if(s.fx==='frost'&&t===46)this.sound('crystal',.22,.68)
   if(s.fx==='cannon'&&t===23){this.sound('spark',.5,.52);this.held=5}
   if(s.fx==='shadow'&&t===64){this.sound('steel',.29,1.6);this.held=6}
   if(t===last-12)this.vocal(f,5,.83,.96)
  }else{
   if(t===m.duo.cut){
    this.cut={i:f.i,left:39,duo:true}
    this.sound('spark',.43,.89);this.sound('finish',.44,1.13)
    this.vocal(this.bench[f.i],2,.81,.99);this.vocal(f,2,.86,1.05,.29)
    this.log(f.i,'tandem',{name:m.name})
   }
   if(t>last)f.y=teamPose(m,t,true,f.id).y
  }
  if(t===last-6)this.sound('dash',.54,s.grab?.61:.86)
  for(const h of m.hits)if(t===h.at-3&&h.at!==last)this.sound('dash',.21,h.vfx==='wind'?1.64:1.24)
  if(t>=m.len){f.action=null;f.y=0;f.mode='idle'}
 }
 sceneImpact(f,o,a,h,final){
  const m=a.move,v=h.vfx
  if(!final){
   if(!o.captive)this.startScene(f,o,a)
   o.stun=47;o.air='';o.knockback=o.knock=0
   if(v==='freeze'){o.frozen=true;this.log(f.i,'freeze');this.sound('steel',.41,1.78);this.sound('spark',.39,.91)}
   if(v==='fire')this.sound('furnace',.6,1.22)
   if(v==='clutch'){this.sound('steel',.5,.64);this.held=5}
   if(v==='toss')this.sound('dash',.78,.73)
  }else{
   if(o.frozen||v==='shatter'){this.log(f.i,'shatter');this.sound('crystal',1.07,1);this.fx('shatter',f,o.x,o.y+155,{duration:34,shell:true})}
   this.releaseScene(o)
   const type=m.scene.end
   o.stun=35;o.airAge=0;o.air=type==='floor'?'bounce':type==='sky'?'launch':'down'
   o.v=type==='floor'?-17:type==='sky'?19.4:v==='cannon'?9:11
   o.knockback=type==='wall'?57:type==='sky'?23:16
   if(v==='quake'){this.log(f.i,'throwDown',{name:a.name});this.sound('quake',1,.88);this.fx('quarry',f,o.x,22,{duration:37})}
   if(v==='inferno')this.sound('furnace',.97,.81)
   if(v==='cannon'){this.sound('quake',.76,1.2);this.sound('thump',.72,.6,.035)}
   if(v==='cross'){this.sound('steel',.7,1.1);this.sound('snap',.52,.83,.05)}
   if(v==='dive'||v==='solar'){this.sound('dash',.62,1.34);this.sound('drop',.77,.78,.05)}
   if(v==='thunder'){this.sound('spark',.8,.65);this.sound('quake',.7,1.49,.06)}
   if(m.duo)this.log(f.i,'tandemHit',{from:m.duo.first,to:f.id,count:f.combo,name:m.name})
   this.held=v==='cannon'?18:v==='quake'?16:13
   this.whiten=.2;this.shake=18;this.punch=.024
   a.impactX=o.x;a.impactY=o.y
  }
  a.lastEffect=v
  const damageIndex=final?10:Math.min(9,Math.round(3+6*m.hits.indexOf(h)/m.hits.length))
  this.sound('combo'+damageIndex,final?.84:.76,final?.87:1.02)
  this.log(f.i,'effect',{name:v,from:h.who||f.id})
 }

 startRelay(i){
  this.phase='relay';this.age=0;this.incoming=i;this.shots=[];this.cut=null
  this.sound('drop',.55,.72,.17)
  for(const v of this.f){
   v.hold={};v.queue=[];v.combo=0;v.brain.plan=[];this.releaseScene(v)
   v.dash=v.walk=v.grab=v.charge=v.bound=v.cling=v.guardWindow=0
   if(v.i!==i){v.action=null;v.y=v.jump=v.stun=v.def=0;v.air='';v.mode='idle'}
  }
  const f=this.f[i];f.air='down';f.knockback=21;f.v=13;f.y=Math.min(f.y,93)
 }
 key(i,key,down=true){
  if(key==='tag'){
   if(!down)return
   if(this.canLink(i))return this.link(i)
   const f=this.f[i]
   if(this.tag&&!this.tagCD[i]&&this.play&&(f.queue.some(q=>q.cmd==='ten1')||f.action?.auto&&!f.action.blocked&&!f.action.connected)){
    f.pendingLink=this.time+16;return
   }
   return this.change(i)
  }
  let f=this.f[i]
  if(key==='u'&&f.id==='tae'){
   if(!down){f.hold.u=false;return}
   if(f.hold.u||!this.play||f.grab)return
   f.hold.u=true;this.push(i,'u');return
  }
  if(!['l','r','g','d','w'].includes(key)){if(down)this.push(i,key);return}
  if(!down){delete f.hold[key];return}
  if(f.hold[key]||!this.play)return
  f.hold[key]=true
  if(key==='g')f.lastGuard=this.tick
  if(key==='w'&&!f.charge&&this.free(f)&&!this.cut&&!this.held){f.jump=1;f.dash=0;f.dx=(+!!f.hold.r- +!!f.hold.l)*(({mira:10.4,kai:8.85,ren:9.75,tae:7.5,sora:11.9,noa:10.1,zin:8.8,ryu:11.3})[f.id]);this.sound('dash',.23,1.17);this.fx('dust',f,f.x,0)}
  if(key==='r'||key==='l'){
   const s=key==='r'?1:-1
   if(this.tick-f.lastAt<14&&f.lastSide===s&&this.free(f)){f.dash=14;f.dx=s*(({mira:18.1,kai:15.2,ren:17.4,tae:14.3,sora:17.5,noa:17.3,zin:16.6,ryu:20})[f.id]);this.sound('dash',.35,1.33);this.fx('dust',f,f.x,0);f.lastAt=-60}
   else{f.lastSide=s;f.lastAt=this.tick}
  }
 }
 push(i,key){
  const f=this.f[i],easyPunch=key==='quickJ'
  if(easyPunch)key='j'
  if(key==='throw'&&f.id==='tae')key='t'
  if(f.action?.move.duo||f.action?.name==='tagIn'&&f.action.t<34)return
  if(!this.play||this.cut||f.grab||f.knock>8||f.air||f.stun>10||(f.action&&f.action.move.ultra))return
  if(key==='u'&&f.id==='mira'&&((f.action&&f.action.name)==='range'||f.queue.some(q=>q.cmd==='y')||this.shots.some(s=>s.i===i&&s.type==='moon'))){f.queue=f.queue.filter(q=>q.cmd!=='u');f.queue.push({cmd:'u',until:this.time+75,confirm:true});return}
  if(f.id==='ren'&&f.guardWindow>0&&key==='n'){f.queue=[{cmd:'counter',until:this.time+14}];return}
  if(f.id==='tae'&&key==='t'&&f.wall){f.cool.t=0;f.queue=[]}
  if(f.cool[key]>0){this.notice(f,'재사용 대기',22);return}
  if(key==='i'&&f.meter<100){this.notice(f,'기력 부족',32);return}
  if(key==='auto'){
   const a=f.action
   if(a&&a.auto&&a.depth<=2&&a.clean&&!a.blocked&&this.tick-f.autoTick<=28){
    f.queue=[{cmd:'ten'+a.depth,until:this.time+27,assist:true}]
    return
   }
   if(f.queue.length){
    if(!a&&f.queue[0].assist&&f.queue[0].cmd==='j')f.queue=[f.queue[0],{cmd:'ten1',until:this.time+30,assist:true}]
    return
   }
   if(this.gap>(f.id==='mira'?308:324)&&!f.action&&!f.jump){
    if(f.id==='ren'&&this.gap<=644)return this.push(i,'u')
    if(f.id==='tae'&&this.gap<=632)return this.push(i,'u')
    if(f.id==='mira'&&(this.f[1-i].mark>0||this.shots.some(s=>s.i===i)))return this.push(i,'u')
    if(f.id==='kai'&&this.gap<636&&!f.cool.t){
     f.queue.push({cmd:'t',until:this.time+24},{cmd:'u',until:this.time+70})
     return
    }
    if(!f.cool.y)return this.push(i,'y')
    if(this.gap<658)return this.push(i,'u')
    this.notice(f,'재사용 대기',23);return
   }
   f.autoTick=this.tick;for(const n of cast[f.id].combo)f.queue.push({cmd:n,until:this.time+86,assist:true})
   return
  }
  if(f.queue.length>=4)return
  if(key==='i')f.queue=[]
  if(f.hold.d&&key.length===1&&'jknm'.includes(key))key='d'+key
  if(!f.jump&&!f.hold.d&&!f.hold.g&&!f.action&&!f.queue.length){
   const toward=f.dir*(Number(!!f.hold.r)-Number(!!f.hold.l))
   if(key==='m'&&toward)key=toward>0?'flurry':'reverse'
   else if(key==='k'&&toward>0)key='bolt'
  }
  f.queue.push({cmd:key,easyPunch,until:this.time+24+f.queue.length*11})
 }
 notice(f,str,frames=54){f.call=str;f.called=frames}
 start(f,name,cmd,depth){
  const move=moves[f.id][name]
  f.action={name,move,t:0,hit:new Set(),depth,clean:depth===1||!!((f.action&&f.action.clean)&&(f.action&&f.action.connected)),connected:false,blocked:false,slide:0}
  const o=this.f[1-f.i],a=f.action
  if(move.style41)a.startX=f.x
  if(name==='range')f.cool.y=cooldown[f.id][0]
  if(name==='tactic'){
   f.cool.t=cooldown[f.id][1]
   a.target=f.x+f.dir*clamp(this.gap,155,1170)
  }
  if(name==='counter'){f.guardWindow=0;f.def=0}
  if(name==='ram')a.spent=f.armored
  if(name==='range')a.target=f.x+f.dir*clamp(this.gap,210,1350)
  if(f.id==='mira'&&name==='special'&&o.mark>0){
   o.mark=0;a.charged=true;this.sound('spark',.51,1.65)
  }
  f.walk=0;f.dash=0;f.inv=0;f.mode='attack';this.focus=f.i
  f.lastCmd.push({cmd,t:this.tick});f.lastCmd=f.lastCmd.slice(-6)
  if(move.accent||name==='low'||name==='jab')this.notice(f,a.charged?'낙뢰 추격 · 표식':move.name,move.ultra?99:45)
  if(name==='range')this.vocal(f,3,.87)
  if(move.ultra){this.vocal(f,4,1.02);f.meter=0;this.cut={i:f.i,left:39};this.sound('spark',.18,.73);this.sound('finish',.22,1.13);this.log(f.i,'super')}
  this.log(f.i,'move',{name,cmd})
 }
 process(f){
  if(this.cut||f.stun||f.knock||f.def||f.air||f.land||f.grab)return
  while(f.queue.length&&f.queue[0].until<this.time)f.queue.shift()
  if(!f.queue.length)return
  let q=f.queue[0],cmd=q.cmd,name=base[cmd]
  if(Object.hasOwn(v4cmd,cmd)){if(f.jump){f.queue.shift();return}name=v4cmd[cmd]}
  if(cmd==='ten1'||cmd==='ten2'){
   if(!f.action||f.action.blocked||!f.action.auto||!q.assist||!f.action.clean||f.action.depth!==Number(cmd[cmd.length-1])){f.queue=[];return}
   name=cmd
  }
  if(cmd==='counter'&&f.id==='ren')name='counter'
  if(f.id==='tae'&&cmd==='t'&&f.wall&&(f.action&&f.action.name)==='ram'){f.action=null;f.cool.t=0}
  if(q.confirm&&this.shots.some(s=>s.i===f.i&&s.type==='moon'))return
  if(!name||f.cool[cmd]>0||(name==='super'&&f.meter<100)){f.queue.shift();return}
  let a=f.action
  if(a){
   if(q.assist&&a.blocked){f.queue=[];return}
   if(a.move.duo||a.name==='tagIn'||a.move.ultra||f.jump||!(a.connected||a.blocked)||a.t<(a.move.cancel||a.move.len-4))return
   // The same manual J J K route branches into the fighter's authored chain.
   const link=q.easyPunch&&a.name==='jab'&&f.id!=='tae'?'k':cmd
   const follow=chain[f.id][a.name+'.'+link]
   if((cmd==='ten1'||cmd==='ten2')&&a.connected&&f.combo===a.depth)name=cmd
   else if(cmd==='i'&&a.connected&&f.meter>=100)name='super'
   else if(follow&&a.depth<5&&(!['axe','chase','upper'].includes(follow)||a.connected&&a.clean))name=follow
   else if(q.assist&&(a.blocked||!follow)){f.queue=[];return}
   else return
  }else if(f.jump){
   if(f.jump<4||f.jump>28||['range','super','special','tactic'].includes(name))return
   name=/[mn]$/.test(cmd)?'jumpKick':'jumpHand'
  }
  f.queue.shift()
  if(f.id==='tae'&&name==='special'&&f.hold.u&&!a&&!f.jump){
   f.charge=1;f.armored=false;f.mode='coil';f.walk=f.dash=0;return
  }
  this.start(f,name,cmd,a?a.depth+1:1)
  f.action.auto=!!q.assist
  if(this.opts.easy&&f.action.auto){
   if(f.action.move.string)f.lastCmd.pop()
   else f.lastCmd[f.lastCmd.length-1].cmd='l'
  }
  if(f.action.move.string)this.notice(f,f.action.move.name,91)
 }
 ai(){
  if(this.opts.mode==='director'){
   const i=this.time%2
   this.think(i);this.think(1-i)
  }else this.think(1)
 }
 think(side){
  const toward=side?'l':'r',away=side?'r':'l',dir=side?-1:1
  const f=this.f[side],b=f.brain,o=this.f[1-side],L=this.opts.level,dist=this.gap,mi=f.id==='mira'
  if(this.training&&this.dummy!==2){
   f.hold={g:this.dummy===1,d:this.dummy===1&&((o.action&&o.action.name)==='low'||this.shots.some(s=>s.type==='fissure'))}
   return
  }
  if(this.opts.mode!=='cpu'&&this.opts.mode!=='director'&&!this.training)return
  if(f.grab)return
  if(this.canLink(side)&&f.combo>=4+(this.round+side)%4){this.link(side);return}
  if(this.tag&&this.remaining<3360&&this.canTag(side)&&!b.plan.length&&
    (f.life<34||this.bench[side].life>f.life+18||this.time%283===side*27)&&!o.knock&&!o.air&&!o.action?.move.ultra){
    f.hold={};this.change(side);return
  }
  if(f.id==='tae'&&f.charge){if(f.charge>=32)f.hold.u=false;return}
  if(f.id==='tae'&&f.wall&&dist<295&&!f.queue.length){this.push(side,'t');return}
  if(f.id==='ren'&&f.guardWindow&&dist<389&&!f.queue.length){this.push(side,'n');return}
  if(f.stun||f.air||f.knock){b.plan=[];b.guard=0;f.hold={};b.next=this.time+8;return}
  if(b.guard&&this.time>=b.guard){b.guard=0;f.hold={}}
  if(b.plan.length&&this.time>=b.plan[0].t){this.push(side,b.plan.shift().key);return}
  if(f.action||b.plan.length||f.jump||f.land)return
  const danger=this.shots.find(s=>s.i!==side&&s.type!=='ward'&&(!s.tested)&&(s.type==='vent'?s.delay<=20&&Math.abs(s.x-f.x)<120:Math.abs(s.x-f.x)<355))
  if(danger&&!b.guard){
   danger.tested=true
   if(this.random()<[.13,.48,.72][L]){
    f.hold={};b.next=this.time+23
    if(danger.type==='fissure'&&this.random()<.64){
     f.hold[toward]=true;this.key(side,'w');this.key(side,'w',false);b.next=this.time+42
    }else if(danger.type==='vent'){
     this.key(side,dist<360?away:toward);f.dash=14;f.dx=f.hold.r?14:-14
    }else if(danger.type==='rock'){f.hold={g:true};b.guard=this.time+33}
    else if(f.id==='ren'&&!f.cool.t&&Math.abs(danger.x-f.x)>266)this.push(side,'t')
    else if(f.id==='kai'&&dist<525&&this.random()<.52)this.push(side,'u')
    else{f.hold={g:true,d:danger.type!=='vent'};b.guard=this.time+26;f.lastGuard=this.tick}
    return
   }
  }
  if(o.action&&!b.guard&&dist<372&&o.action.t===(L===2?2:L===1?5:8)&&this.random()<[.08,.3,.53][L]){
   b.guard=this.time+22+Math.round(this.random()*9);b.next=b.guard+1;f.hold={g:true,d:o.action.name==='low'&&this.random()<.76};f.lastGuard=this.tick;return
  }
  if(b.guard||this.time<b.next)return
  f.hold={};let x=this.random();b.next=this.time+10+Math.floor(this.random()*[18,12,8][L])
  if(o.knock>12){f.hold[dist<444?away:toward]=true;return}
  if(f.meter>=100&&dist<({tae:402,noa:611,kai:957,zin:841,ren:774,ryu:882,mira:750,sora:747})[f.id]&&x<.41){this.push(side,'i');return}
  if((this.opts.mode==='director'||this.tag&&L>0)&&dist<251&&x<(this.tag?.3:.19)){
   this.push(side,'auto');this.push(side,'auto');b.next=this.time+33;return
  }
  if(!mi&&dist<378&&x>.62){this.push(side,x>.88?'reverse':x>.73?'flurry':'bolt');b.next=this.time+40;return}
  const act=k=>{this.push(side,k);b.next=this.time+[65,48,38][L]+Math.floor(this.random()*14)}
  if(f.id==='ren'||f.id==='tae'){
   const rn=f.id==='ren'
   if(dist>660){
    if(!f.cool.y&&dist<1350&&x<(rn?.62:.48))return act('y')
    if(rn&&!f.cool.t&&dist<1060&&x<.81)return act('t')
    if(!rn&&dist<892&&x<.71){this.key(side,'u');return}
    f.hold[toward]=true;if(dist>900){f.dash=13;f.dx=dir*(rn?15:13)}return
   }
   if(dist>278){
    if(!f.cool.y&&dist>414&&x<.26)return act('y')
    if(x<.51&&dist<(rn?655:645))return act('u')
    if(rn&&x<.65&&!f.cool.t)return act('t')
    if(dist<417&&x<.78)return act(rn?'k':'m')
    f.hold[toward]=true;return
   }
   if(rn&&x<.14){f.hold[away]=true;return}
   if(!rn&&!f.cool.t&&(o.hold.g||x<.26))return act('t')
   const options=rn?[['j','n','k'],['j','k','m'],['n','m'],['m'],['u'],['j','j','n','k']]:[['j','m','k'],['n','k','m'],['j','j','m'],['m'],['u'],['k']]
   const seq=options[Math.floor(this.random()*options.length)].slice(0,L?4:2)
   this.push(side,seq[0]);b.plan=seq.slice(1).map((key,n)=>({t:this.time+13+n*15,key}));b.next+=[32,17,9][L];return
  }
  if(mi&&dist<345&&x>.70){
   this.push(side,x>.9?'reverse':x>.8?'flurry':'bolt')
   b.next=this.time+47;return
  }
  if(mi&&o.mark>0&&dist>375&&dist<1110&&x<.78)return act('u')
  if(dist>715){
   if(!f.cool.y&&x<.49&&dist<1320)return act('y')
   if(!mi&&!f.cool.t&&x<.7&&dist<=1140)return act('t')
   if(mi&&o.mark>0&&dist<1120)return act('u')
   f.hold[toward]=true
   if(x<.55&&dist>880){f.dash=13;f.dx=dir*(mi?16:14)}
   return
  }
  if(dist>325){
   if(!f.cool.y&&x<.19)return act('y')
   if(!mi&&!f.cool.t&&x<.34)return act('t')
   if(x<.56&&dist<(mi?711:658))return act('u')
   if(x<.74&&dist<(mi?437:517))return act('m')
   if(mi&&x<.9&&dist<410)return act('k')
   f.hold[toward]=true;return
  }
  if(mi&&!f.cool.t&&x<.42)return act('t')
  if(x<.14){f.hold[away]=true;return}
  if(x<.25){f.hold.g=true;b.guard=b.next;f.lastGuard=this.tick;return}
  if(x<[.48,.33,.28][L])return
  const plans=[['j'],['m'],['n','k'],['u'],['k'],['dm'],['j','k','n'],['j','k',mi?'m':'dj'],cast[f.id].combo]
  let idx=Math.floor(this.random()*plans.length)
  if(dist>256)idx=this.random()>.52?4:2
  const plan=plans[idx].slice(0,[2,4,4][L])
  this.push(side,plan[0])
  b.plan=plan.slice(1).map((key,n)=>({t:this.time+11+n*14,key}))
  b.next+=Math.round([26,14,5][L]+this.random()*10)
 }
 emit(f,a){
  const type=a.move.art, vent=type==='vent',moon=type==='moon'
  if(type==='shard'||type==='rock'||type==='ward'){
   const echo=a.t===a.move.echo,rock=type==='rock',ward=type==='ward'
   const x=f.x+(rock?126:ward?167:130)*f.dir,frames=clamp(Math.round(Math.abs(a.target-x)/21)+13,20,65)
   const s={type,i:f.i,x,y:rock?286:ward?163:echo?144:242,dir:f.dir,v:echo?20:24,age:0,ttl:ward?89:rock?frames+2:68,source:a,origin:x,delay:0,frames,target:a.target,echo}
   this.shots.push(s);this.log(f.i,'shot',{type,x})
   if(ward)this.sound('spark',.57,1.91);else this.sound('cast_'+f.id,echo?.46:.73,echo?1.34:1)
   return
  }
  if(type.startsWith('wave_')){
   const k=newcomers.indexOf(f.id),echo=a.t===a.move.echo
   const y=echo?122:[185,53,163,223][k],x=f.x+f.dir*150
   this.shots.push({type,i:f.i,x,y,dir:f.dir,v:[25,19,20,30][k],age:0,ttl:82,source:a,origin:x,echo})
   this.sound('cast_'+f.id,.72,echo?1.22:1);this.log(f.i,'shot',{type,x});return
  }
  const x=vent?a.target:f.x+(moon?155:130)*f.dir
  const s={type,i:f.i,x,y:moon?236:41,dir:f.dir,v:moon?22.8:16.8,age:0,delay:vent?26:0,ttl:vent?41:moon?55:73,origin:f.x,source:a,blocked:false}
  this.shots.push(s)
  this.log(f.i,'shot',{type,x})
  if(vent)this.sound('drop',.48,.71);else this.sound('cast_'+f.id,.75)
 }
 fly(){
  for(const s of this.shots){
   if(!this.play)break
   const f=this.f[s.i],o=this.f[1-s.i],vent=s.type==='vent',moon=s.type==='moon'
   s.age++
   if(s.dead)continue
   if(s.type==='ward'){
    if(Math.abs(o.x-s.x)<81&&o.y<86){
     if(this.strike(f,o,s.source,H(0,8,125,112,'mid',1,'bind',26),s)){s.dead=true;this.fx('shatter',f,s.x,128,{duration:24})}
    }
    continue
   }
   if(s.type==='rock'){
    const v=clamp(s.age/s.frames,0,1)
    s.x=lerp(s.origin,s.target,v);s.y=286*(1-v)+38*v+590*v*(1-v)
   }
   else if(!vent)s.x+=s.v*s.dir
   else if(s.delay>0){
    s.delay--
    if(!s.delay){
     this.fx('rupture',f,s.x,0,{duration:23})
     this.shake=8;this.sound('finish',.58,.71);this.sound('drop',.6,.78)
    }else continue
   }
   const ward=this.shots.find(b=>b.type==='ward'&&!b.dead&&b.i!==s.i&&Math.abs(b.x-s.x)<75&&s.y<323)
   if(ward&&!vent){
    this.fx('shatter',o,ward.x,s.y,{duration:25});s.dead=ward.dead=true
    this.sound('steel',.77,1.74);this.notice(o,'빙경진 · 차단');this.log(o.i,'ward');continue
   }
   const delta=(s.x-o.x)*s.dir
   if(s.type.startsWith('wave_')){
    const k=newcomers.indexOf(f.id)
    if(delta>=-78&&delta<95&&this.strike(f,o,s.source,H(0,[9,10,13,5][k],165,s.y,k===1?'low':k===3&&!s.echo?'high':'mid',1,k===2?'heavy':'rush',[65,85,158,44][k]),s))s.dead=true
    if(delta>110||Math.abs(s.x)>1620)s.dead=true
    continue
   }
   if(s.type==='rock'){
    if(Math.abs(delta)<106&&this.strike(f,o,s.source,H(0,14,136,s.y,'over',1,'heavy',145),s))s.dead=true
    if(s.age===s.frames||s.dead){this.fx('quarry',f,s.x,s.dead?s.y:0,{duration:18});this.sound('drop',.57,.62);s.dead=true}
    continue
   }
   if(s.type==='shard'){
    if(delta>=-78&&delta<87&&this.strike(f,o,s.source,H(0,s.echo?7:5,154,s.y,s.echo?'mid':'high',1,'bind',s.echo?83:12),s)){
     s.dead=true;this.fx('shatter',f,s.x,s.y,{duration:18})
    }
    if(delta>95)s.dead=true
    continue
   }
   if((vent?Math.abs(delta)<=101&&s.age<34:delta>=-84&&delta<=91)){
    const h=vent?H(0,15,128,178,'mid',1,'launch',86):moon?H(0,9,142,236,'high',1,'moon',55):H(0,11,144,43,'low',1,'heavy',108)
    if(this.strike(f,o,s.source,h,s))s.dead=true
   }
   if(!vent&&(Math.abs(s.x)>1650||delta>122))s.dead=true
  }
  this.shots=this.shots.filter(s=>!s.dead&&s.age<s.ttl&&this.play)
 }
 drive(f){
  f.inv=Math.max(0,f.inv-1);f.stepAge++
  if(f.carried||f.captive)return
  if(f.grab){
   const attacker=this.f[1-f.i],a=attacker.action
   if((a&&a.name)==='slam'&&a.t<24){
    f.grab=a.t+1;f.y=curve([[0,0],[5,15],[10,149],[15,305],[18,310],[21,224],[23,0]],a.t)
    f.x=attacker.x+attacker.dir*curve([[0,196],[4,170],[13,73],[17,40],[21,124],[23,189]],a.t)
    return
   }
   f.grab=f.y=0
  }
  if(f.charge){
   if(!this.play){f.charge=0;return}
   if(f.hold.u&&f.charge<72){
    f.charge++
    if(f.charge===21){this.notice(f,'철벽 붕산 · 준비');this.sound('steel',.49,.74);this.fx('dust',f,f.x,0,{large:1})}
    return
   }
   const charged=f.charge>=21;f.charge=0
   this.start(f,charged?'ram':'special','u',1)
  }
  if(f.stun)f.stun--
  if(f.def)f.def--
  if(f.land)f.land--
  if(f.react)f.react--
  if(f.knock){
   f.knock--;f.mode='down'
   if(f.knock===riseFrames(f.id)){
    f.inv=0
    const rival=this.f[1-f.i];rival.combo=rival.points=0
   }
   if(!f.knock){f.inv=0;f.stun=0;f.mode='idle'}
   return
  }
  if(f.air){
   f.airAge++;f.y+=f.v;f.v-=1.12
   if(f.y<=0){
    f.y=0;this.fx('dust',f,f.x,0,{large:1});this.sound('drop',.41,.96);this.shake=Math.max(this.shake,4)
    if(f.air==='bounce'){f.air='small';f.airAge=0;f.v=12.7;f.stun=20}
    else{f.air='';f.knock=38;f.stun=f.react=f.walk=0;f.mode='down'}
   }
   return
  }
  this.process(f)
  if(f.stun||f.def){f.walk=0;return}
  if(f.jump){
   f.jump++;f.y=(({mira:235,kai:198,ren:228,tae:179,sora:254,noa:225,zin:185,ryu:247})[f.id])*Math.sin(Math.PI*clamp((f.jump-4)/34,0,1))
   f.x+=f.dx*f.dir>0?f.dir*Math.min(Math.abs(f.dx),Math.max(0,this.gap-180)):f.dx
   if(f.jump>=38){f.jump=0;f.land=5;f.y=0;f.action=null;this.fx('dust',f,f.x,0);this.sound('thump',.17,1.47)}
  }
  if(f.action){
   const a=f.action,m=a.move
   if(this.cut)return
   a.t++
   if(m.scene){this.sceneFrame(f,a);return}
   if(m.clone)a.rival=this.gap
   if(m.phase?.some(([start])=>start===a.t))this.sound('dash',.31,1.58)
   if(m.style41&&m.frost===a.t)this.fx('shatter',f,f.x+f.dir*177,27,{duration:18})
   if(m.style41&&m.air&&a.t===m.air.at(-1)[0])this.sound('thump',.22,1.3)

   if(m.air)f.y=curve(m.air,a.t)
   if(m.air&&f.y===0&&a.t>m.air[m.air.length-1][0]-1&&a.t===m.air[m.air.length-1][0])this.fx('dust',f,f.x,0)
   if(this.play&&(m.emit===a.t||m.echo===a.t))this.emit(f,a)
   if(m.burst===a.t){this.fx('rupture',f,f.x+142*f.dir,0,{duration:21});this.sound('thump',m.ultra?.21:.48,.66);this.shake=Math.max(this.shake,4)}
   const limit=m.emit||m.hits[0].at+(m.ultra?0:1)
   if(m.art==='tag'&&a.t===33){this.sound('thump',.37,.83);this.fx('dust',f,f.x,0,{large:1})}
   const target=m.art==='tag'?a.reach*smooth((a.t-4)/21):(m.path?curve(m.path,a.t):m.step*smooth(a.t/limit))*(a.charged?1.92:1)
   let delta=target-a.slide;a.slide=target
   if(m.ultra&&!m.style41&&a.connected&&a.t>limit&&a.t<=m.hits[m.hits.length-1].at)delta+=6.8
   const dist=m.style41?m.space:m.ink4?(m.boot?a.name==='flurry'?214:233:201):m.art==='tag'?(f.id==='kai'?173:191):m.string?180:a.name==='knee'||m.art==='knee'?170:m.ultra?(f.id==='kai'?182:201):m.boot?196:184
   if(!m.lock&&a.name!=='slam')f.x+=f.dir*Math.min(Math.max(0,this.gap-dist),delta)
   if(m.ink4&&a.t===m.plant-2)this.fx('dust',f,f.x-f.dir*83,0)
   if(m.evade&&a.t===m.evade[0])this.sound('dash',.46,1.37)
   for(const h of m.hits)if(a.t===h.at-(m.boot?6:4)){
    if(!m.ultra&&!m.string&&h===m.hits[0])this.vocal(f,m.accent?2:m.boot?1:((f.clock>>3)%2),m.accent?.69:.54,.97+f.clock%7*.012)
    this.sound('dash',m.string||m.ultra?.129:m.accent?.29:.21,m.boot?1.4:2.1)
    if(m.accent&&!m.ink4)this.fx('dust',f,f.x,0)
   }
   if(a.t>=m.len){if(!a.connected&&!a.blocked&&(f.queue[0]&&f.queue[0].assist))f.queue=[];f.action=null;f.mode='idle';if(!f.jump)f.y=0}
   return
  }
  if(f.jump||f.land)return
  let move=Number(!!f.hold.r)-Number(!!f.hold.l)
  f.mode=f.hold.d?'duck':f.hold.g?'guard':'idle'
  if(f.mode!=='idle'){move=0;f.dash=0}
  if(f.dash||move){
   let d=f.dash?f.dx*(.58+.55*Math.sin(Math.PI*f.dash/13)):move*cast[f.id].step*(move*f.dir>0?1:.81)
   if(f.dash)f.dash--
   if(d*f.dir>0)d=f.dir*Math.min(Math.abs(d),Math.max(0,this.gap-183))
   f.x+=d;f.walk=Math.sign(d)*f.dir;f.travel+=d*f.dir
   if(f.walk)f.mode='walk'
  }else f.walk=0
 }
 bounds(){
  const [l,r]=this.f
  if(l.captive||r.captive||l.carried||r.carried||l.grab||r.grab){ const v=l.grab?l:r,o=l.grab?r:l;v.x=clamp(v.x,-1350,1350);o.x=clamp(o.x,-1350,1350);return }
  if(this.gap<168){let shift=(168-this.gap)*.5;l.x-=shift;r.x+=shift}
  l.x=clamp(l.x,-1350,1182);r.x=clamp(r.x,l.x+168,1350)
  if(this.gap>1490){
   const d=this.gap-1490
   if(l.hold.l&&!r.hold.r)l.x+=d
   else if(r.hold.r&&!l.hold.l)r.x-=d
   else {l.x+=d/2;r.x-=d/2}
  }
 }
 strike(f,o,a,h,shot=null){
  if(o.captive&&(!a.move.scene||shot)||f.captive)return false
  if(a.move.scene&&!a.move.duo){
   if(a.blocked||a.missed)return false
   if(a.move.scene.grab&&h===a.move.hits[0]&&(o.jump||o.air||o.y>8||o.action?.move.ultra))return false
   if(a.move.scene.trap&&h===a.move.hits[0]&&(Math.abs(o.x-a.mark)>135||o.y>126))return false
  }
  if(h.kind==='slam'&&a.name!=='press'){
   if(!o.grab)return false
   o.y=o.grab=0;o.x=clamp(f.x+f.dir*188,-1350,1350)
  }else if(o.grab||f.grab)return false
  if((o.action&&o.action.move.evade)){const [from,to]=o.action.move.evade;if(o.action.t>=from&&o.action.t<=to)return false}
  const wake=rising(o),progress=wake?1-o.knock/riseFrames(o.id):1
  if(o.inv||(o.knock&&!wake)||o.life<=0)return false
  const upper=h.l==='high',low=h.l==='low',over=h.l==='over'
  const crouch=o.mode==='duck'&&!o.action&&!o.stun&&!o.jump
  const slip=(o.action&&o.action.move.slip)
  if(upper&&(crouch||slip&&o.action.t>=slip[0]&&o.action.t<=slip[1]))return false
  const extra=low?82:upper?78:63
  const bottom=o.y+(o.air?23:0),top=o.y+(o.air?242:crouch?225:wake?331-72*o.knock/riseFrames(o.id):331)
  const y=a.move.duo||h.follow&&a.connected?o.y+156:h.y+(!shot&&f.jump?f.y:0)
  if(a.move.ultra&&h!==a.move.hits[0]&&!a.connected&&!a.blocked)return false
  if(!shot&&this.gap>h.x+extra||y<bottom-29||y>top+24)return false
  if(low&&(o.jump||o.y>26))return false
  if(wake&&h.kind!=='catch'){
   this.log(f.i,'wakeup',{left:o.knock})
   o.knock=o.inv=0;o.mode='idle'
  }
  if(h.kind==='catch'){
   if(o.jump||o.air||o.y>8||(o.action&&o.action.move.ultra))return false
   o.knock=o.inv=0;o.hold={};o.queue=[];o.action=null;o.charge=o.stun=o.def=o.dash=o.walk=o.knockback=0;o.grab=1;o.mode='hurt';o.wall=0
   f.wall=0;f.knockback=0;o.x=clamp(f.x+f.dir*196,-1350,1350);this.start(f,a.name==='flurry'?'press':'slam','throw',1);this.sound('steel',.53,.68);this.held=4
   if(a.name==='flurry'){o.grab=0;o.carried=true;o.stun=48;this.log(f.i,'lift',{name:'press'})}this.log(f.i,'catch');return true
  }
  // A timed circular parry can catch punches and kicks. Low attacks, throws,
  // projectiles and supers still beat it. Do not leave the attack queued.
  const gate=o.action?.move.parry
  if(gate&&!shot&&!low&&!a.move.ultra&&h.l!=='throw'&&o.action.t>=gate[0]&&o.action.t<=gate[1]){
   f.queue=[];f.action=null;f.stun=16;f.react=8;f.y=f.jump=0;f.flinch=31
   this.start(o,'riposte','reverse',1);this.held=5
   this.fx('shatter',o,o.x+o.dir*107,224,{duration:22})
   this.stats[o.i].blocks++;this.sound('steel',.68,1.41);this.log(o.i,'deflect')
   return true
  }

  if(o.charge&&!o.armored&&h.l==='high'&&h.d<=10&&!a.move.ultra){
   o.armored=true;o.life=Math.max(1,o.life-3);this.held=4;this.shake=4;this.fx('guard',f,o.x+o.dir*102,218,{duration:15})
   this.sound('steel',.74,.78);this.notice(o,'버티기');this.log(o.i,'armor');return true
  }
  const armor=(o.action&&o.action.move.armor)
  if(armor&&!o.action.spent&&!low&&!a.move.ultra&&h.d<=10&&o.action.t>=armor[0]&&o.action.t<=armor[1]){
   o.action.spent=true;o.life=Math.max(1,o.life-2);o.lag=Math.max(o.lag,o.life)
   this.notice(o,'철갑 돌파',42);this.held=3;this.shake=4
   this.fx('guard',f,o.x+o.dir*87,183,{duration:14});this.sound('steel',.68,.76);this.log(o.i,'armor')
   return true
  }
  const guarding=(o.hold.g||o.def>0)&&!o.charge&&!o.jump&&!o.air&&!o.stun&&!o.action&&(!low||o.hold.d)&&(!over||!o.hold.d)
  const guard=guarding&&!a.move.breaker&&h.l!=='throw'
  const final=(a.move.ultra||a.move.duo)&&h===a.move.hits[a.move.hits.length-1]
  const counter=h.kind!=='slam'&&!!o.action&&o.action.t<(o.action.move.emit||(o.action.move.hits[0]&&o.action.move.hits[0].at)||0)
  const sharp=guard&&this.tick-o.lastGuard<=5
  const chip=guard&&!sharp&&a.move.accent?1:0
  let dmg=guard?Math.min(chip,o.life-1):Math.max(1,Math.round((h.d+(counter?2:0)+(a.charged?4:0))*(a.move.ultra||a.move.string?1:Math.max(.69,1-f.combo*.06))))
  // A clean cinematic reserves the last HP for its finishing blow.
  if(a.move.scene&&!final&&!guard)dmg=Math.min(dmg,o.life-1)
  const ko=!this.training&&o.life<=dmg
  const hard=ko||final||h.force>80||['heavy','launch','bounce','down'].includes(h.kind)
  const beat=a.move.ultra?a.move.hits.indexOf(h)+1:0
  const endString=a.move.string&&h===a.move.hits[a.move.hits.length-1]
  const stop=guard?(sharp?5:3):ko?13:a.name==='bolt'?10:a.name==='reverse'?9:a.name==='flurry'&&!hard?2:final?14:endString?9:a.move.string?3:beat===9?8:beat>0?(beat%3?3:5):hard?7:a.move.boot?5:4
  this.held=guard||ko||final?stop:h.stop??stop
  this.quiet=0
  this.focus=f.i;this.shake=guard?3:ko?19:hard?13:6;this.punch=guard?.002:hard?.015:.007
  this.whiten=guard?0:final?.36:beat>0?.062:hard?.23:.085
  if(a.move.string&&!guard){
   this.whiten=endString?.17:.025
   this.shake=endString?11:4

  }
  if(beat>0&&!guard){
   this.shake=final?19:beat===9?10:4+beat%3
   this.punch=final?.022:beat===9?.014:.004

   if(beat===9)this.sound('dash',.29,.62,.06)

  }
  const ix=a.move.scene?o.x:shot?(shot.type==='vent'?shot.x:o.x+o.dir*56):f.x+f.dir*clamp(this.gap-(low?61:28),Math.min(93,h.x),h.x)
  const contactY=shot||a.move.duo||h.follow&&a.connected?y:(h.contact??h.y)+(f.jump?f.y:0)
  const iy=clamp(contactY,bottom+12,wake?Math.min(top-8,137+progress*196):top-8)
  if(!a.move.scene&&!guard&&(final||endString||ko))this.fx('final',f,ix,iy,{ultra:!!final,twin:a.move.duo?.first,ko,duration:final?45:32})
  if(guard||!a.move.scene||(!final&&!['freeze','clutch','fire','toss'].includes(h.vfx)))this.fx(guard?'guard':'hit',f,ix,iy,{beat,hard,ultra:a.move.ultra,final,sharp,
   endString,ko,kind:h.kind,low:low||iy<83,chain:a.move.string?f.combo+1:0,
   duration:guard?17:final?31:endString?28:hard?26:beat?21:19})
  o.life=Math.max(this.training?1:0,o.life-dmg)
  o.meter=Math.min(100,o.meter+(guard?4:6+dmg*.6))
  if(!a.move.ultra)f.meter=Math.min(100,f.meter+(guard?5:a.move.string?3:10+dmg*.82))
  if(guard){
   o.def=sharp?4:12;o.mode=o.hold.d?'duck':'guard';o.lastGuard=-90;a.blocked=true;f.combo=0;f.show=0;f.points=0
   o.knockback=(sharp?7:31)*.21;this.stats[o.i].blocks++
   if(sharp){this.notice(o,'정확한 가드');f.knockback=6
    if(o.id==='ren'){o.guardWindow=20;this.notice(o,this.opts.easy?(o.i===1&&this.opts.mode==='local'?'↓+2 · 빙월각':'S+K · 빙월각'):o.i===1&&this.opts.mode==='local'?'3 · 빙월각':'N · 빙월각');this.fx('shatter',o,o.x+o.dir*126,224,{duration:21});this.log(o.i,'parry')}
   }
   this.sound('steel',.62,sharp?1.47:1.12);this.sound('snap',.23,1.25,.01)
  }else{
   f.combo++;f.points+=dmg;f.show=74;this.stats[f.i].hits++;this.stats[f.i].max=Math.max(this.stats[f.i].max,f.combo)
   if(counter&&!a.move.accent)this.notice(f,'카운터',44)
   o.charge=o.guardWindow=o.wall=o.bound=0;o.impact=beat||f.combo
   if(guarding&&a.move.breaker){this.notice(f,'가드 파괴');this.log(f.i,'break');this.sound('steel',.68,.88)}
   o.jump=o.land=o.def=o.dash=0;o.action=null;o.queue.length=0;o.mode='hurt';o.react=hard?15:10
   o.riseImpact=wake&&progress<.62?1-progress:0
   o.flinch=low||iy-o.y<81?51:iy-o.y>225?(hard?30:50):31;o.flash=7
   a.connected=true
   if((shot&&shot.type)==='moon'){o.mark=188;this.notice(f,f.i&&this.opts.mode==='local'?(this.opts.easy?'5  ·  낙뢰 추격':'O  ·  낙뢰 추격'):f.i?'월광 표식':'U  ·  낙뢰 추격',86)}
   if(a.charged){this.fx('sigil',f,ix,iy,{duration:25})}
   o.stun=a.move.ultra?23:h.kind==='launch'?29:hard?22:19
   o.knockback=(a.move.ultra&&!final?17:h.force||26)*.195
   if(!ko&&h.kind==='bind'&&!o.air&&o.y<10){
    o.stun=a.move.ultra?32:(shot&&shot.type)==='ward'?44:29;o.bound=o.stun;o.y=0
    this.sound('steel',.17,1.73);this.fx('shatter',f,o.x,iy,{duration:22})
   }else if(!ko&&h.kind==='wall'){
    o.air='';o.y=0;o.stun=31;o.cling=24;f.wall=0
   }else if(ko||['launch','down','rise','bounce','slam'].includes(h.kind)||o.y>10||o.air){
    o.air=ko?'down':h.kind==='bounce'?'bounce':h.kind==='launch'?'launch':h.kind==='rise'?'rise':'down';o.airAge=0
    o.v=h.kind==='slam'?10:h.kind==='bounce'?-13:h.kind==='launch'?17.8:h.kind==='rise'?11.5:ko?12:8.4
    if(h.kind==='rise'&&o.y>90)o.v=4
    if(a.move.ultra&&h.kind==='rise')o.v=beat===9?11.1:o.y<60?12:o.y<112?8:4
    o.stun=33
   }else{o.y=0}
   if(a.move.scene)this.sceneImpact(f,o,a,h,final)
   if(a.move.style41&&!ko){
    const next=a.move.hits[a.move.hits.indexOf(h)+1]
    if(next&&!shot){
     const dt=Math.max(1,next.at-a.t)
     // Use the game's gravity to arrive at the next authored height exactly.
     if(h.to>0){
      o.air='rise';o.airAge=0;o.v=(h.to-o.y)/dt+.56*(dt-1)
     }
     o.stun=Math.max(o.stun,dt+3)
     o.knockback=h.kind==='bind'?0:1.8
    }
    const lift=a.move.carry
    if(lift&&h.at===lift[0]&&!o.air){
     o.carried=true;o.stun=48;o.knockback=0;o.grab=0
     this.log(f.i,'lift',{name:a.name})
    }
    if(lift&&h.at===lift[1]){
     o.carried=false;o.v=h.kind==='bounce'?-12:10;o.air=h.kind==='bounce'?'bounce':'down';o.stun=36
     this.sound('drop',.63,.65);this.log(f.i,'throwDown',{name:a.name})
    }
    if(a.move.frost===h.at)this.sound('steel',.45,1.84)
    if(h.clone)this.sound('dash',.3,1.83)
    if(a.move.ultra&&final){
     this.sound(({kai:'thump',ren:'steel',tae:'drop',sora:'dash',noa:'spark',zin:'thump',ryu:'steel'})[f.id],.58,f.id==='ren'?1.54:.75,.05)
    }
   }

   if(!a.move.scene){
   // Only a hit confirmed by the simulation advances the velocity layer.
   const series=!!(a.auto||a.move.string||beat)
   const rank=beat||f.combo
   const tier=final||endString||ko?10:a.name==='flurry'?[3,5,7,9][a.move.hits.indexOf(h)]||6:a.name==='bolt'?9:series?Math.min(rank,9):hard?8:shot?6:a.move.boot?5:4
   const color={mira:1.064,kai:.973,ren:1.012,tae:.912,sora:1.103,noa:1.035,zin:.948,ryu:1.15}[f.id]
   this.sound('combo'+tier,tier===10?1.03:1,tier===10?.978+(color-1)*.31:color)
   if(a.name==='bolt'){this.sound('thump',.59,.68);this.sound('spark',.32,.82,.036)}
   if(a.name==='reverse'){this.sound('drop',.46,.82,.035);this.sound('dash',.27,.8)}
   if(a.name==='flurry'&&hard)this.sound('spark',.39,1.16)

   if(series){
    if(rank===4||rank===6)this.vocal(f,rank===4?0:1,.53,1.09)
    if(rank===9&&!ko)this.vocal(f,5,.87,1.04,beat?.079:0)
   }
   if(!series||tier===10){
    if(f.id==='ren')this.sound('steel',.18,1.6,.028)
    if(f.id==='tae')this.sound('drop',.22,.72,.052)
    if(f.id==='mira')this.sound('spark',.125,1.49,.027)
    if(f.id==='kai')this.sound('thump',.195,.82,.063)
   }
  }
  }
  this.log(f.i,guard?'guard':'hit',{name:a.name,n:f.combo,dmg,life:o.life,at:a.t,gap:Math.round(this.gap),y:Math.round(clamp(y,bottom+12,top-8))})
  if(a.move.ultra&&!guard)a.landed=(a.landed||0)+1
  if(ko){if(this.tag&&this.bench[o.i].life>0)this.startRelay(o.i);else this.close(f.i,'KO')}
  return true
 }
 close(i,why){
  for(const f of this.f){f.queue=[];f.hold={};this.releaseScene(f);f.walk=f.dash=f.grab=f.charge=f.bound=f.cling=0}
  this.shots=[];this.winner=i;this.finish=why;this.age=0;this.phase='over'
  this.log(i,why)
  if(i>=0)this.wins[i]++
  if(i>=0&&why==='KO'){const o=this.f[1-i];o.knockback=Math.max(23,o.knockback);o.air='down';o.v=14;o.y=Math.min(o.y,120)}
  this.sound(why==='KO'?'ko':'timeout',.92,1,why==='KO'?.27:0)
 }
 step(){
  this.tick++;this.age++
  if(this.cut){if(!--this.cut.left)this.cut=null;return}
  this.shake*=.82;this.whiten*=.61
  for(const e of this.effects)e.n++
  this.effects=this.effects.filter(e=>e.n<e.duration)
  for(const e of this.trails)e.n++
  this.trails=this.trails.filter(e=>e.n<10)
  for(const f of this.f){
   if(f.show)f.show--
   if(f.called)f.called--
   if(f.flash)f.flash--
   if(this.tick%2===0&&f.lag>f.life&&f.flash===0)f.lag=Math.max(f.life,f.lag-1.25)
  }
  if(this.held){this.held--;this.cameraStep();return}
  this.punch*=.73
  if(this.tag)for(let i=0;i<2;i++)if(this.exit[i]&&++this.exit[i].age>29)this.exit[i]=null
  if(this.phase==='relay'){
   let f=this.f[this.incoming]
   if(f.air){this.knockback(f);this.drive(f)}else f.knock=38
   this.bounds();this.cameraStep()
   if(this.age>=51){this.phase='fight';this.age=0;this.change(this.incoming,true)}
   return
  }
  if(this.phase==='intro'){
   if(this.age===1)this.sound(this.round<3?'round'+this.round:'final',.91)
   if(this.age===76)this.sound('start',.9)
   if(this.age===this.introLength){this.phase='fight';this.age=0}
   this.f.forEach(f=>f.clock++);this.cameraStep();return
  }
  if(this.phase==='over'){
   if(this.age<45&&this.age%2)return
   for(const f of this.f){f.clock++
    if(f.life===0){
     if(f.air)this.drive(f)
     if(!f.air){f.knock=32;f.mode='down'}
     this.knockback(f)
    }else if(f.action&&this.age<51)this.drive(f)
    else {f.action=null;f.y=f.jump=f.land=0;f.air='';f.stun=f.def=0;f.mode=this.age>65&&f.i===this.winner?'win':'idle'}
   }
   this.bounds();this.cameraStep()
   if(this.age>=155){
    if(this.wins.includes(2)){this.phase='result';this.age=0;this.sound('victory',1)}
    else{if(this.winner!==-1)this.round++;this.newRound()}
   }
   return
  }
  if(this.phase!=='fight')return
  this.time++;this.quiet++
  if(this.tag)for(let i=0;i<2;i++){
   if(this.tagCD[i]>0)this.tagCD[i]--
   for(let k of ['t','y'])if(this.bench[i].cool[k]>0)this.bench[i].cool[k]--
  }
  for(const f of this.f){if(f.bound>0)f.bound--;if(f.wall>0)f.wall--;if(f.guardWindow>0)f.guardWindow--;if(f.mark>0)f.mark--;if(f.cool.y>0)f.cool.y--;if(f.cool.t>0)f.cool.t--}
  this.ai()
  for(let f of this.f){f.clock++;this.knockback(f);this.drive(f)}
  // Resolve both players first. This makes the height and release identical
  // whether the thrower occupies seat one or two and at either screen edge.
  for(const v of this.f)if(v.captive){
   const owner=this.f[1-v.i],a=owner.action
   if(!a?.move.scene){this.releaseScene(v);v.stun=9;v.y=0}
   else this.direct(owner,v,a)
  }
  for(const v of this.f)if(v.carried&&!v.captive){
   const owner=this.f[1-v.i],a=owner.action,span=a?.move.carry
   if(!span||a.t>span[1]){
    v.carried=false;v.y=0;v.stun=9;v.grab=0;continue
   }
   const u=clamp((a.t-span[0])/(span[1]-span[0]),0,1)
   const distance=curve([[0,179],[.22,122],[.46,63],[.61,14],[.76,19],[.90,140],[1,187]],u)
   v.x=owner.x+distance*owner.dir
   v.y=curve([[0,0],[.23,51],[.4,170],[.55,270],[.64,282],[.74,266],[.9,97],[1,0]],u)
   v.grab=0;v.air='';v.walk=v.dash=v.knockback=0;v.stun=33;v.mode='hurt'
   if(u===1)v.carried=false
  }

  this.bounds()
  for(const v of this.f)if(v.cling>0){
   const attacker=this.f[1-v.i]
   v.cling--
   if(!v.stun){v.cling=0;continue}
   if((attacker.action&&attacker.action.name)==='ram'&&this.gap>200)attacker.x+=attacker.dir*Math.min(32,this.gap-200)
   if(Math.abs(v.x)>=1349){
    v.cling=v.knockback=0;v.stun=34;attacker.wall=31;attacker.cool.t=0
    this.notice(attacker,'벽 충돌 · 잡기',34);this.fx('quarry',attacker,v.x,142,{duration:22})
    this.sound('drop',.71,.59);this.log(attacker.i,'wall')
   }
  }
  this.fly()
  if(!this.play){this.cameraStep();return}
  const ready=[]
  for(let f of this.f){
   const o=this.f[1-f.i],a=f.action
   if(a)for(const h of a.move.hits)if(!a.hit.has(h)&&a.t>=h.at&&a.t<h.at+h.live)ready.push({f,o,a,h})
  }
  ready.sort((x,y)=>(y.h.d-x.h.d)||((this.tick&1)?1:-1))
  for(const {f,o,a,h} of ready)if(this.play&&f.action===a&&this.strike(f,o,a,h))a.hit.add(h)
  for(const f of this.f){
   if(f.pendingLink>=this.time&&this.canLink(f.i)){this.link(f.i);continue}
   const o=this.f[1-f.i]
   if(!o.grab&&!o.air&&!o.stun&&!o.knock){f.combo=0;f.points=0}
   if(f.show&&f.combo){f.total=f.combo;f.damage=f.points}
   if(this.training){f.meter=100;if(this.quiet>=92){f.life=f.lag=100}}
   if(f.action&&!f.action.move.scene&&!f.action.move.style41&&!f.action.move.ink4&&(!f.action.move.duo||f.action.t>15)&&f.action.name!=='tagIn'&&(f.action.move.accent||f.action.move.boot)&&f.action.t>3&&this.time%2===0)
    this.trails.push({i:f.i,x:f.x,y:f.y,n:0,pose:pose(f),alpha:f.action.move.accent?.165:.075})
  }
  if(!this.training&&this.play&&--this.remaining===0)this.close(this.teamLife(0)===this.teamLife(1)?-1:this.teamLife(0)>this.teamLife(1)?0:1,'TIME')
  this.cameraStep()
 }
 knockback(f){
  if(f.cling&&f.knockback>.3){f.x-=f.dir*f.knockback;f.knockback*=.894;return}
  if(f.knockback>.3){
   const d=f.knockback
   if(Math.abs(f.x-f.dir*d)>1350)this.f[1-f.i].x+=f.dir*d*.6
   f.x-=f.dir*d;f.knockback*=.803
  }
 }
 cameraStep(){
  const [a,b]=this.f
  let mid=(a.x+b.x)/2
  const lead=this.f.find(f=>f.action?.move.duo)
  if(lead){
   const {t,move:m}=lead.action
   const join=smooth(t/15)*smooth((m.duo.last-t+19)/19)
   mid=lerp(mid,this.f[1-lead.i].x,.92*join)
  }
  const alt=Math.max(a.y,b.y)
  const target=Math.min(1000/Math.max(1,this.gap),clamp(.804-.000045*this.gap,.697,.792))-.000105*alt
  this.zoom=lerp(this.zoom,target,.093)
  const wanted=mid+clamp(this.camera-mid,-38,38)
  this.camera=lerp(wanted,mid,.12)
  this.zoom=Math.min(this.zoom,600/(this.gap*.5+135+Math.abs(mid-this.camera)))
  this.rise=lerp(this.rise,Math.min(33,alt*.16),.13)
 }
}
function pose(f){
 const t=f.clock,ren=f.id==='ren',tae=f.id==='tae'
 if(f.action?.move.duo)return teamPose(f.action.move,f.action.t,true,f.id).cel
 if(f.action?.missed&&f.action.move.scene)return f.action.t-f.action.move.hits[0].at<7?atPose(f.action.move,f.action.move.hits[0].at):240+standing43[f.id]
 if(f.action?.missed)return f.action.t-f.action.move.hits[0].at<8?atPose(f.action.move,f.action.move.hits[0].at):f.id==='mira'?144:200
 if(f.frozen)return cast[f.id].fresh?37:ren||tae?49:31
 if(f.carried||f.flight)return cast[f.id].fresh?39:ren||tae?53:32
 if(cast[f.id].fresh){
  if(f.grab)return f.grab<7?37:f.grab<17?39:40
  if(f.knock){
   const n=f.knock
   return n>33?41:n>21?72:n>17?73:n>14?74:n>11?75:n>8?76:n>5?77:n>2?78:79
  }
  if(f.air)return f.v> -4?39:40
  if(f.stun)return f.riseImpact&&f.react>7?38:f.flinch===51?38:f.flinch===31?37:36
  if(f.mode==='win')return 47
  if(f.action)return atPose(f.action.move,f.action.t)
  if(f.jump)return f.jump<4?8:f.jump<9?9:f.jump<14?10:f.jump<20?69:f.jump<26?32:f.jump<30?69:f.jump<35?10:9
  if(f.land)return f.land>3?35:f.land>2?77:f.land>1?78:79
  if(f.mode==='duck')return 7
  if(f.def||f.mode==='guard')return 6
  if(f.dash)return f.dx*f.dir>0?5:4
  if(f.walk)return [79,80,2,4,81,82,3,83,1][Math.floor(((f.travel+12000060)%180)/20)]
  return 0
 }
 if(f.grab)return ren||tae?(f.grab<6?49:f.grab<12?51:f.grab<20?54:55):(f.grab<6?31:f.grab<12?30:f.grab<20?58:33)
 if(ren||tae){
  if(f.knock)return f.knock>22?55:f.knock>16?56:f.knock>10?57:f.knock>5?58:59
  if(f.air)return f.airAge<4?51:f.air==='bounce'||f.v< -4?54:f.v>3?53:52
  if(f.stun)return f.flinch===51?50:(f.flinch===31?49:48)
  if(f.mode==='win')return 47
  if(f.charge)return f.charge<6?60:f.charge<13?61:62
  if(f.action)return atPose(f.action.move,f.action.t)
  if(f.jump)return f.jump<4?36:f.jump<11?37:f.jump<25?38:f.jump<30?46:39
  if(f.land)return f.land>2?39:36
  if(f.mode==='duck')return 10
  if(f.guardWindow>0)return f.guardWindow>12?65:66
  if(f.def||f.mode==='guard')return f.def>6?9:8
  if(f.dash)return f.dx*f.dir>0?11:46
  if(f.walk)return [0,4,5,6,7,3][Math.floor(((f.travel+12000000)%192)/32)]
  return offset(f.id)
 }

 if(f.knock>0)return f.knock>17?33:f.knock>10?34:f.knock>4?35:3
 if(f.air)return f.y<115&&f.airAge<4&&f.air!=='bounce'?30:f.v< -3||f.air==='bounce'?58:32
 if(f.stun)return f.react?f.flinch:f.stun>4?f.flinch===30?50:31:3
 if(f.mode==='win')return 59
 if(f.action)return atPose(f.action.move,f.action.t)
 if(f.jump)return f.id==='mira'?(f.jump<5?72:f.jump<11?83:f.jump<28?80:23):(f.jump<5?60:f.jump<11?76:f.jump<28?77:79)
 if(f.land)return f.id==='mira'?79:63
 if(f.def)return f.mode==='duck'?29:28
 if(f.mode==='duck')return 29
 if(f.mode==='guard')return 28
 if(f.dash)return f.dx*f.dir>0?(f.id==='mira'?48:81):49
 if(f.walk)return [27,24,25,26,25,24][Math.floor(((f.travel+12000000)%180)/30)]
 if(f.mode==='idle')return offset(f.id)
 return 0
}
// Each fighter leads once and partners once. All first-round bouts have four
// different fighters. Team IDs, never the last active fighter, advance.
class Cup{
 constructor(left,right,level,director=false,seed=42351,reserves=[]){
  if(!fighters.includes(left)||!fighters.includes(right)||left===right)throw Error('Invalid team captains')
  this.level=level;this.director=director;this.seed=seed
  const [p,q]=partners(left,right,reserves)
  const pool=fighters.filter(id=>![left,right,p,q].includes(id))
  let state=seed>>>0
  for(let i=pool.length-1;i>0;i--){
   state=(Math.imul(1664525,state)+1013904223)>>>0
   const j=Math.floor((state/4294967296)*(i+1));[pool[j],pool[i]]=[pool[i],pool[j]]
  }
  const [a,b,c,d]=pool
  this.teams=[[left,p],[right,q],[a,b],[c,d],[p,a],[q,c],[b,left],[d,right]]
  this.pairs=[[0,1],[2,3],[4,5],[6,7],[null,null],[null,null],[null,null]]
  this.winners=Array(7).fill(null);this.scores=[];this.index=0
 }
 get done(){return this.winners[6]!==null}
 get next(){return this.pairs[this.index].map(n=>this.teams[n][0])}
 get partners(){return this.pairs[this.index].map(n=>this.teams[n][1])}
 get label(){return this.index<4?'8강 '+(this.index+1)+'경기':this.index<6?'준결승 '+(this.index-3)+'경기':'결승'}
 get watch(){return this.director||!this.pairs[this.index].includes(0)}
 match(){
  const [first,second]=this.next
  return {first,second,partners:this.partners,mode:this.watch?'director':'cpu',tag:true,mirror:false,cupRound:this.label,level:this.level,seed:(this.seed+this.index*31649)>>>0}
 }
 accept(g){
  if(this.done||g.phase!=='result'||!g.tag||g.wins[g.winner]!==2||
     g.opts.first!==this.next[0]||g.opts.second!==this.next[1]||g.pair.some((id,i)=>id!==this.partners[i]))return false
  this.record(g)
  // Spectators get every bout. In player mode compute the other seeds
  // with the full tag engine before displaying the next bracket.
  while(!this.done&&!this.director&&![4,6].includes(this.index)){
   const v=new Fight(this.match())
   for(let t=0;t<72000&&v.phase!=='result';t++){v.step();v.events.length=0}
   if(v.phase!=='result')throw Error('Unfinished bracket')
   this.record(v)
  }
  return true
 }
 record(g){
  const n=this.index
  this.winners[n]=this.pairs[n][g.winner];this.scores[n]=g.wins.slice()
  if(n<6){
   this.pairs[4+Math.floor(n/2)][n%2]=this.winners[n]
   this.index++
  }
 }
}
return {Fight,Cup,cel43,hurt43,hands43,stage43,fighters,partners,rivals,recipe,teamPose,cast,moves,cooldown,pose,clamp,smooth,lerp,curve}
})()
