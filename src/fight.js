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
// Pattern per pair. Heights are the target's lower edge, beats are simulation ticks.
// The same recipe works with either partner in front and with a reverse-facing team.
const linkBook=[
 [['쌍뢰 비천',0],['뇌염쌍룡',4],['빙뢰 만화경',2],['뇌호 붕천',5],['천뢰 유성각',1],['극광 삼바',3],['자전 파일벙커',6],['뇌월일섬',7]],
 [['쌍룡 폭쇄',6],['빙화 교차진',3],['용호 포효',5],['화룡 승천각',0],['일몰 윤무',4],['용광로',6],['적야 화둔',7]],
 [['쌍학 유빙',2],['설산 붕락',5],['서리 날갯짓',1],['백야 나선',3],['빙하 파쇄권',6],['월하 설영',7]],
 [['쌍호 태산격',5],['폭풍 산맥',0],['대지의 맥동',3],['철산 지진권',6],['야수의 발톱',4]],
 [['비연 쌍성',1],['태양의 날개',3],['스카이 브레이크',2],['일식 낙성각',7]],
 [['쌍일환',3],['황혼의 종',5],['금환 월식',4]],
 [['더블 임팩트',6],['크림슨 러시',2]],
 [['그림자 분신진',7]]
]
const formations=[
 [[103,174,209,161,132],[8,9,10],12,52,1],
 [[145,196,144,208,162],[9,7,9],17,162,3],
 [[121,154,120,185,207],[7,8,11],14,121,2],
 [[92,130,197,178,112],[9,10,8],11,75,0],
 [[173,108,161,112,190],[11,7,9],16,143,1],
 [[134,102,72,146,173],[10,11,8],12,64,2],
 [[94,118,150,182,197],[6,7,7],10,36,0],
 [[183,159,121,99,167],[8,7,10],15,189,3]
]
function recipe(a,b){
 let [i,j]=[fighters.indexOf(a),fighters.indexOf(b)].sort((l,r)=>l-r)
 const [name,form]=linkBook[i][j-i],[height,tempo,fall,finish,blow]=formations[form],key=i*8+j
 return {name,form,height,tempo,fall,finish,blow,key,pulse:(i+j)%3,offset:key===31?2:key%5}
}
// Each role has a different aerial vocabulary. Indices in the original group
// use the I/J/K/L grids. Newcomers use the A/B/C/D grids.
function volley(id,j,type,final=false){
 const ix=fighters.indexOf(id)
 const style=[[2,3,0,1],[0,1,3,0],[1,0,2,3],[1,0,0,1],[2,3,2,1],[3,2,0,2],[0,1,0,1],[3,0,1,3]][ix]
 const n=style[(j+type)%4]
 if(ix<4){
  let v=final?[[21,45,46,47],[4,5,29,30,6],[1,25,26,3],[8,9,33,10]][ix]:
   [[4,25,26,3],[4,28,29,6],[45,39,40,16],[21,45,46,22]][n]
  return {seq:v.map(c=>c+offset(id)),leg:final?ix===0:n>1}
 }
 let seq=final?[[69,32,70,33,45,46],[69,32,70,33,45,46],[20,57,21,58,59,45,46],[69,32,70,34,71,45,46]][ix-4]:
  [[52,49,14,50,51,15],[56,20,57,21,58,22],[62,63,64,66,65,28],ix<6?[69,32,70,33]:[69,32,33]][n]
 return {seq,leg:final?ix===4||ix===5:n>=2}
}
function linkMove(first,id,count){
 let r=recipe(first,id),hits=[],air=[[0,45]],fresh=cast[id].fresh
 let seq=fresh?[[0,31],[3,9],[6,10],[9,32]]:[[0,20],[3,37],[6,21],[9,45]].map(([t,p])=>[t,p+offset(id)])
 let total=13-count,last=0,cut=0
 for(let n=0;n<total;n++){
  const j=count+n+1,final=j===13,span=n===0?14:j===13?r.fall+5:j===12?11:r.tempo[(j+r.pulse)%3]
  const t=last+span,h=final?r.finish:j===12?185+r.offset*5:r.height[(n+r.offset)%5]
  const {seq:motion,leg}=volley(id,j,r.blow,final)
  if(n===0)motion.splice(0,motion.length,...(fresh?[69,32,70,id==='zin'||id==='ryu'?34:33]:[45,46,22].map(u=>offset(id)+u)))
  seq.push(...posesAt(motion,n?last+2:9,t))
  air.push([t,Math.max(26,h-(leg?12:74))])
  const beat=H(t,final?10:j>10?3:2,284,165,'mid',2,final?'down':'rush',final?210:1)
  beat.contact=h+159;beat.leg=n===0?(!fresh||id==='sora'||id==='noa'):leg;beat.height=h;beat.number=j
  hits.push(beat)
  if(j===11)cut=t+2
  last=t
 }
 air.push([last+4,air.at(-1)[1]],[last+16,0])
 seq.push(...posesAt(fresh?[71,32,69,10,11,77,78,79,0]:[45,21,23,44,19,0].map(u=>u+offset(id)),last+5,last+24))
 return M(r.name,last+26,inks(seq),hits,0,{air,accent:true,string:true,art:'link',evade:[0,last+1],duo:{first,r,cut,count,last},path:[[0,0],[14,146],[last,194]]})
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
  if(!cast[this.opts.second]||this.opts.first===this.opts.second)this.opts.second={mira:'kai',kai:'mira',ren:'tae',tae:'ren',sora:'noa',noa:'sora',zin:'ryu',ryu:'zin'}[this.opts.first]
  this.tag=!!this.opts.tag
  const reserve=partners(this.opts.first,this.opts.second,this.opts.partners)
  const tournament=this.opts.cupRound&&this.opts.partners?.length===2&&this.opts.partners.every((id,i)=>fighters.includes(id)&&id!==(i?this.opts.second:this.opts.first))
  this.pair=tournament?this.opts.partners.slice():this.opts.mirror?[this.opts.first,this.opts.second]:reserve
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
  f.mode='attack';f.y=45;this.focus=i;f.inv=1
  o.stun=38;o.air='launch';o.knockback=o.airAge=o.knock=0
  o.v=(move.hits[0].height-o.y)/14+13*.56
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
 startRelay(i){
  this.phase='relay';this.age=0;this.incoming=i;this.shots=[];this.cut=null
  this.sound('drop',.55,.72,.17)
  for(const v of this.f){
   v.hold={};v.queue=[];v.combo=0;v.brain.plan=[]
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
  f.queue.push({cmd:key,easyPunch,until:this.time+24+f.queue.length*11})
 }
 notice(f,str,frames=54){f.call=str;f.called=frames}
 start(f,name,cmd,depth){
  const move=moves[f.id][name]
  f.action={name,move,t:0,hit:new Set(),depth,clean:depth===1||!!((f.action&&f.action.clean)&&(f.action&&f.action.connected)),connected:false,blocked:false,slide:0}
  const o=this.f[1-f.i],a=f.action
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
  if(f.meter>=100&&dist<885&&x<.41){this.push(side,'i');return}
  if((this.opts.mode==='director'||this.tag&&L>0)&&dist<251&&x<(this.tag?.3:.19)){
   this.push(side,'auto');this.push(side,'auto');b.next=this.time+33;return
  }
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
   if(this.play&&m.duo&&a.t===m.duo.cut){
    this.cut={i:f.i,left:39,duo:true}
    this.sound('spark',.47,.9);this.sound('finish',.44,1.13)
    this.vocal(this.bench[f.i],2,.86,.99);this.vocal(f,2,.9,1.05,.29)
    this.log(f.i,'tandem',{name:m.name})
   }
   if(m.air)f.y=curve(m.air,a.t)
   if(m.air&&f.y===0&&a.t>m.air[m.air.length-1][0]-1&&a.t===m.air[m.air.length-1][0])this.fx('dust',f,f.x,0)
   if(this.play&&(m.emit===a.t||m.echo===a.t))this.emit(f,a)
   if(m.burst===a.t){this.fx('rupture',f,f.x+142*f.dir,0,{duration:21});this.sound('thump',m.ultra?.21:.48,.66);this.shake=Math.max(this.shake,4)}
   const limit=m.emit||m.hits[0].at+(m.ultra?0:1)
   if(m.art==='tag'&&a.t===33){this.sound('thump',.37,.83);this.fx('dust',f,f.x,0,{large:1})}
   const target=m.art==='tag'?a.reach*smooth((a.t-4)/21):(m.path?curve(m.path,a.t):m.step*smooth(a.t/limit))*(a.charged?1.92:1)
   let delta=target-a.slide;a.slide=target
   if(m.ultra&&a.connected&&a.t>limit&&a.t<=m.hits[m.hits.length-1].at)delta+=6.8
   const dist=m.art==='tag'?(f.id==='kai'?173:191):m.string?180:a.name==='knee'||m.art==='knee'?170:m.ultra?(f.id==='kai'?182:201):m.boot?196:184
   if(a.name!=='slam')f.x+=f.dir*Math.min(Math.max(0,this.gap-dist),delta)
   if(m.evade&&a.t===m.evade[0])this.sound('dash',.46,1.37)
   for(const h of m.hits)if(a.t===h.at-(m.boot?6:4)){
    if(!m.ultra&&!m.string&&h===m.hits[0])this.vocal(f,m.accent?2:m.boot?1:((f.clock>>3)%2),m.accent?.69:.54,.97+f.clock%7*.012)
    this.sound('dash',m.string||m.ultra?.129:m.accent?.29:.21,m.boot?1.4:2.1)
    if(m.accent)this.fx('dust',f,f.x,0)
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
  if(l.grab||r.grab){ const v=l.grab?l:r,o=l.grab?r:l;v.x=clamp(v.x,-1350,1350);o.x=clamp(o.x,-1350,1350);return }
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
  if(h.kind==='slam'){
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
  const y=a.move.duo?o.y+156:h.y+(!shot&&f.jump?f.y:0)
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
   f.wall=0;f.knockback=0;o.x=clamp(f.x+f.dir*196,-1350,1350);this.start(f,'slam','throw',1);this.sound('steel',.53,.68);this.held=4
   this.log(f.i,'catch');return true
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
  const dmg=guard?Math.min(chip,o.life-1):Math.max(1,Math.round((h.d+(counter?2:0)+(a.charged?4:0))*(a.move.ultra||a.move.string?1:Math.max(.69,1-f.combo*.06))))
  const ko=!this.training&&o.life<=dmg
  const hard=ko||final||h.force>80||['heavy','launch','bounce','down'].includes(h.kind)
  const beat=a.move.ultra?a.move.hits.indexOf(h)+1:0
  const endString=a.move.string&&h===a.move.hits[a.move.hits.length-1]
  const stop=guard?(sharp?5:3):ko?13:final?14:endString?9:a.move.string?3:beat===9?8:beat>0?(beat%3?3:5):hard?7:a.move.boot?5:4
  this.held=stop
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
  const ix=shot?(shot.type==='vent'?shot.x:o.x+o.dir*56):f.x+f.dir*clamp(this.gap-(low?61:28),Math.min(93,h.x),h.x)
  const contactY=shot||a.move.duo?y:(h.contact??h.y)+(f.jump?f.y:0)
  const iy=clamp(contactY,bottom+12,wake?Math.min(top-8,137+progress*196):top-8)
  if(!guard&&(final||endString||ko))this.fx('final',f,ix,iy,{ultra:!!final,twin:a.move.duo?.first,ko,duration:final?45:32})
  this.fx(guard?'guard':'hit',f,ix,iy,{beat,hard,ultra:a.move.ultra,final,sharp,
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
   if(a.move.duo&&!ko){
    const next=a.move.hits[a.move.hits.indexOf(h)+1]
    if(next){
     const dt=next.at-h.at
     o.v=(next.height-o.y)/dt+(dt-1)*.56;o.air='launch';o.knockback=0;o.stun=42
    }else{
     o.v=-19;o.air='down';o.knockback=29;this.whiten=.33;this.shake=19;this.punch=.024
     this.sound('drop',.79,.68,.08);this.sound('finish',.55,.89,.02)
     this.log(f.i,'tandemHit',{count:f.combo,name:a.move.name})
    }
   }
   // Only a hit confirmed by the simulation advances the velocity layer.
   const series=!!(a.auto||a.move.string||beat)
   const rank=beat||f.combo
   const tier=final||endString||ko?10:series?Math.min(rank,9):hard?8:shot?6:a.move.boot?5:4
   const color={mira:1.064,kai:.973,ren:1.012,tae:.912,sora:1.103,noa:1.035,zin:.948,ryu:1.15}[f.id]
   this.sound('combo'+tier,tier===10?1.03:1,tier===10?.978+(color-1)*.31:color)
   if(a.move.duo&&rank>9&&rank<13){
    this.sound(rank===11?'steel':'thump',.3+(rank-10)*.12,1.09-(rank-10)*.14)
    if(rank===12)this.sound('dash',.36,.65,.06)
   }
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
  this.log(f.i,guard?'guard':'hit',{name:a.name,n:f.combo,dmg,life:o.life,at:a.t,gap:Math.round(this.gap),y:Math.round(clamp(y,bottom+12,top-8))})
  if(a.move.ultra&&!guard)a.landed=(a.landed||0)+1
  if(ko){if(this.tag&&this.bench[o.i].life>0)this.startRelay(o.i);else this.close(f.i,'KO')}
  return true
 }
 close(i,why){
  for(const f of this.f){f.queue=[];f.hold={};f.walk=f.dash=f.grab=f.charge=f.bound=f.cling=0}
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
   if(f.action&&(!f.action.move.duo||f.action.t>15)&&f.action.name!=='tagIn'&&(f.action.move.accent||f.action.move.boot)&&f.action.t>3&&this.time%2===0)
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
  const [a,b]=this.f,mid=(a.x+b.x)/2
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
return {Fight,Cup,fighters,partners,rivals,recipe,volley,cast,moves,cooldown,pose,clamp,smooth,lerp,curve}
})()
