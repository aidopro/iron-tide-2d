// Playable move reference. Only tactics and curated routes are authored here.
// Names, team attacks, timing and touch keys come from the current game.
const MoveBook=(()=>{
 const tr=globalThis.TideLang?.tr??(s=>s)
 const roster=Tide.fighters
 const play={
  mira:{
   plan:'월광륜을 맞히고 천공 낙뢰로 거리를 좁히세요. 근접전에서는 앞뒤 방향으로 발차기를 바꿀 수 있습니다.',
   core:['빠른 손날로 상단을 찌른다.','양손으로 몸통을 밀어낸다.','몸통과 머리를 연속으로 찬다.','발목을 낮게 쓸어 친다.','손바닥으로 복부를 친다.','앉은 자세에서 짧게 밀어찬다.'],
   art:['상단 원반을 맞히면 약 3초간 표식이 남는다.','상단을 차고 뒤로 뛰어 거리를 벌린다.','도약해 내려찍는다. 표식이 있으면 더 멀리 날아가 피해가 4 늘어난다.','상대를 공중으로 몰아친 뒤 바닥에 튕긴다.'],
   extra:[['flurry','고속 발차기','F+h','하단에서 시작해 몸통 두 번, 머리까지 4연타.'],['reverse','회전 공격','B+h','상단을 숙여 피하고 뒤꿈치로 넘어뜨린다.'],['bolt','파워 펀치','F+x','약한 상단이나 몸통 공격을 한 번 버티고 뻗는다.']],
   routes:[['j p h h','jab body launch chase','번개 도약으로 띄운 뒤 공중에서 추격한다.'],['j p h d+side','jab body launch axe','상대가 뜨면 아래를 누른 채 마지막 타를 넣는다.'],['y u','range special','원반을 던진 뒤 특수를 미리 입력해 추격한다.']]
  },
  kai:{
   plan:'용맥파로 상대를 앉힌 뒤 비룡각을 노리세요. 멀리서 가드를 굳히면 발밑에 화산진을 깔아 보세요.',
   core:['짧고 빠르게 몸통을 찌른다.','위에서 찍어 바닥에 튕긴다.','뛰어 차서 앉은 가드를 뚫는다.','정강이를 찍어 하단을 노린다.','몸을 낮춰 갈비뼈를 친다.','발바닥으로 몸통을 밀어낸다.'],
   art:['바닥을 타고 전진한다. 앉아서 막거나 점프로 피한다.','상대 발밑이 잠시 뒤 폭발해 위로 띄운다.','약한 상단이나 몸통 공격을 한 번 버티며 어깨로 넘어뜨린다.','불꽃 연타 뒤 어깨로 돌파해 넘어뜨린다.'],
   routes:[['j p j h','jab body hook knee','몸통에서 앞손 훅, 무릎으로 이어 넘어뜨린다.'],['j p d+j h','jab body upper high','역화권으로 띄우고 비룡각으로 추격한다.'],['n x h','low body knee','진각으로 하단을 연 뒤 무릎을 꽂는다.']]
  },
  ren:{
   plan:'빙경진 뒤에서 상대의 접근을 기다리세요. 상대 공격이 닿기 직전에 막고 하단을 누르면 빙월각으로 반격합니다.',
   core:['앞손으로 얼굴을 견제한다.','손바닥으로 상대를 띄운다.','발끝으로 턱을 노린다.','발목을 쓸어 장법으로 잇는다.','낮은 자세에서 몸통을 친다.','옆으로 차서 넘어뜨린다.'],
   art:['높이가 다른 얼음 날 두 개를 쏘아 움직임을 묶는다.','얼음벽이 투사체를 한 번 막거나 닿은 상대를 얼린다.','장법으로 밀어내 다시 거리를 벌린다.','연속 장법으로 얼린 뒤 마지막 일격으로 넘어뜨린다.'],
   extra:[['counter','가드 반격','g n','피격 직전 5프레임 안에 가드한 뒤 20프레임 안에 하단을 누른다.']],
   routes:[['j n x','jab low return','청류각 다음에 장법이 두 번 들어간다.'],['j p h','jab cross chase','승천장으로 띄운 뒤 공중에서 내려찬다.'],['j n h','jab low side','상단에서 하단으로 바꾸고 옆차기로 마친다.']]
  },
  tae:{
   plan:'가드하는 상대에게 바짝 붙어 포호 던지기를 쓰세요. 벽 쪽으로 몰았다면 철벽 붕산을 모아 가드를 깨세요.',
   core:['앞손으로 상단을 찌른다.','내리쳐 상대를 바닥에 튕긴다.','발바닥으로 강하게 밀어낸다.','낮게 정강이를 찍는다.','몸통을 올려쳐 띄운다.','짧은 거리에서 무릎을 꽂는다.'],
   art:['상대 위치로 바위를 던진다. 이동하거나 서서 막아야 한다.','지상에서 가드 중인 상대도 잡는다. 범 내려꽂기로 자동 연결.','짧게 눌러 어깨로 들이받고 넘어뜨린다.','무거운 연타 끝에 상대를 지면에 튕긴다.'],
   extra:[['ram','모으기','u!','준비 표시가 뜨면 놓아 가드를 깬다. 벽에 맞으면 즉시 고유기로 잡는다.']],
   routes:[['j h x','jab knee break','호랑이 무릎 다음 세 번째 공격이 가드를 깬다.'],['j p h','jab body high','호아권으로 띄워 발바닥으로 밀어낸다.'],['j h n','jab knee low','무릎을 막는 상대에게 하단을 섞는다.']]
  },
  sora:{
   plan:'구름 밟기로 하단 공격을 넘고 비연 이단차기로 상대를 띄우세요. 착지 지점을 노리는 상대에게는 청람각으로 거리를 만드세요.',
   core:['빠른 앞지르기로 상단을 노린다.','뒷손으로 깊게 찌른다.','머리 위에서 감아 차 앉은 가드를 뚫는다.','발목을 쓸어 옆차기로 잇는다.','앞지르기에서 몸통을 친다.','멀리 뻗어 상대를 넘어뜨린다.'],
   art:['앞으로 뻗는 바람의 칼날로 중거리를 견제한다.','도약으로 하단을 넘고 내려차 넘어뜨린다.','몸통을 찬 뒤 두 번째 발차기로 위로 띄운다.','연속 발차기로 몰아붙이고 내려찍어 마친다.'],
   routes:[['j p h','jab body high','앞지르기에서 몸통을 거쳐 돌려찬다.'],['j n h','jab low side','하단을 친 뒤 긴 옆차기로 넘어뜨린다.'],['x h','cross high','뒤지르기 후 짧게 돌려차기로 잇는다.']]
  },
  noa:{
   plan:'황금 물결로 상대가 앉도록 유도하세요. 황혼의 반달은 낮게 시작해 위에서 떨어지므로 막으려면 도중에 일어서야 합니다.',
   core:['손바닥으로 상단을 견제한다.','회전하며 몸통을 친다.','큰 반원을 그려 위에서 내려찬다.','발을 쓸어 곧바로 넘어뜨린다.','낮은 자세에서 복부를 친다.','공간을 벌리며 넘어뜨린다.'],
   art:['지면을 따라 움직인다. 서서 가드하면 맞는다.','상체를 숙여 상단을 피한 뒤 다리를 쓸어 넘어뜨린다.','하단을 찬 뒤 위에서 내려차는 2단 회전기.','회전 연타 후 상대를 멀리 넘어뜨린다.'],
   routes:[['j p h','jab body high','몸통을 친 뒤 반달 궤적으로 내려찬다.'],['j p n','jab body low','같은 시작에서 발목을 쓸어 넘어뜨린다.'],['x h','cross high','뒤손으로 견제하고 곧바로 회전한다.']]
  },
  zin:{
   plan:'더킹 카운터로 상대 앞손 밑을 파고드세요. 가까워지면 피스톤 러시나 리버 어퍼로 띄우세요.',
   core:['짧고 빠르게 얼굴을 찌른다.','몸통을 올려쳐 띄운다.','위에서 내려차 앉은 가드를 흔든다.','복싱 연타 사이에 하단을 노린다.','잽 다음 복부를 압박한다.','상대가 붙으면 차서 넘어뜨린다.'],
   art:['두 주먹의 묵직한 충격파로 상대를 밀어낸다.','숙여 파고든다. 약한 공격을 한 번 버티고 몸통을 친다.','좌우 두 번 치고 세 번째 어퍼컷으로 띄운다.','주먹으로 압박하고 마지막 강타로 넘어뜨린다.'],
   routes:[['j p h','jab body cross','세 번째 입력은 발차기지만 리버 어퍼가 나간다.'],['j p h h','jab body cross high','리버 어퍼 뒤에 하이킥을 한 번 더 잇는다.'],['j n h','jab low side','짧은 잽에서 다리를 노리고 옆차기로 마친다.']]
  },
  ryu:{
   plan:'쌍월륜의 두 칼날로 상대 움직임을 묶어 두세요. 거리를 좁힐 때는 안개 걸음으로 공격을 피하며 들어갑니다.',
   core:['상단을 빠르게 찌른다.','몸통에 강한 일격을 넣는다.','위에서 아래로 급하게 내려찬다.','하단으로 가드를 흔든다.','첫 공격 뒤 복부를 친다.','옆차기로 상대를 넘어뜨린다.'],
   art:['상단과 몸통 높이의 칼날이 시차를 두고 날아간다.','돌진 중 잠깐 공격을 피한 뒤 몸통을 친다.','빠르게 도약해 내려찍고 상대를 넘어뜨린다.','잔영을 남기며 몰아친 뒤 마지막 타로 넘어뜨린다.'],
   routes:[['x h','cross high','암습으로 파고들고 낙월각으로 마친다.'],['j n h','jab low side','빠르게 높이를 바꾸고 옆차기로 넘어뜨린다.'],['j p h','jab body high','앞손과 몸통 연타 뒤에 낙월각을 넣는다.']]
  }
 }
 const authored={
  kai:[
   '상대가 허리를 숙이면 역화 내려찍기, 가볍게 견제하면 작열 철산고로 파고드세요.',
   '어깨로 밀고 솟구친 뒤 두 주먹으로 바닥까지 내리찍는다.',
   ['승천 연타','낮은 자세에서 띄운 뒤 뛰어올라 양손으로 찍는다.'],
   ['내리찍기','반 발 물러나 뛰어든다. 앉아 있는 상대를 바닥에 튕긴다.'],
   ['갑옷 돌진','5~14프레임에 약한 상·중단 한 번을 버티고 어깨로 밀어낸다.'],
   ['j u','jab finish','짧은 주먹이 닿자마자 몸을 돌려 뒷주먹으로 끝낸다.']],
  ren:[
   '뒤로 흘리며 반격하고, 멀어진 상대는 빙하 지맥으로 발을 얼리세요. 하단과 잡기는 흘릴 수 없습니다.',
   '장법으로 상대를 묶고 바닥에서 얼음을 솟구친 뒤 쌍장으로 깨뜨린다.',
   ['쌍장','첫 장타로 움직임을 묶은 뒤 두 손바닥으로 밀어낸다.'],
   ['반격 자세','3~16프레임에 상·중단이나 내리찍기를 받으면 빙경 반조가 나간다. 원거리·필살기는 제외.'],
   ['하단 결빙','손을 바닥에 짚고 먼 거리까지 발밑을 얼린다. 점프로 피할 수 있다.'],
   ['n u','low finish','발목을 쓸고 솟아오른 상대를 공중에서 손날로 내리친다.']],
  tae:[
   '가드를 굳히면 사자 메치기로 들어 올리세요. 상대가 잡기를 피해 뛰면 발을 구르는 대신 맹호 낙하로 덮치세요.',
   '발구르기와 양손 찍기를 잇고 상대를 머리 위까지 들어 바닥에 꽂는다.',
   ['전진 잡기','지상 가드를 뚫고 상대를 머리 위까지 들어 던진다. 점프에 약하다.'],
   ['지진파','발을 들어 내딛고 지면을 흔든다. 맞으면 상대가 뜬다.'],
   ['몸통 낙하','두 팔을 벌리고 날아들어 몸 전체로 덮친다. 빗나가면 빈틈이 크다.'],
   ['j h u','jab knee finish','무릎으로 배를 친 뒤 상대를 들어 양손으로 내던진다.']],
  sora:[
   '지상에서는 뒤후려차기로 거리를 조절하세요. 가위를 벌려 뛰고 뒤꿈치를 세워 내려차는 공중전이 강점입니다.',
   '지상 회전차기로 띄우고 공중에서 연속으로 차다가 뒤꿈치로 내리꽂는다.',
   ['공중 연타','앞차기에서 양다리를 펼치고 마지막에 뒤꿈치를 내리꽂는다.'],
   ['뒤후려차기','몸을 돌리며 잠시 피한 뒤 상단을 후려친다. 앉은 상대에게는 빗나간다.'],
   ['도끼차기','발끝을 머리 위까지 세워 앉은 가드를 뚫고 바닥에 튕긴다.'],
   ['j p u','jab body finish','몸통을 친 뒤 축발을 돌려 띄우고 공중 가위차기로 추격한다.']],
  noa:[
   '상체를 낮춰 상대의 상단을 흘리세요. 지면 쓸기와 물구나무 회전을 섞어 방어 높이를 흔드세요.',
   '한 손으로 체중을 받치며 발목과 몸통을 번갈아 찬다. 마지막에는 날아올라 다리를 펼친다.',
   ['역회전','손을 짚고 발목, 몸통 두 번, 발목 순으로 휘감아 찬다.'],
   ['기상 반격','등을 대고 굴러 상단을 피하며 걷어찬 뒤 다리를 쓴다.'],
   ['공중 회전','몸을 옆으로 띄워 양다리를 펼친 뒤 땅에서 다시 걷어찬다.'],
   ['x u','cross finish','뒤손에서 바로 물구나무로 전환해 쓸어 차고 위로 띄운다.']],
  zin:[
   '복부를 때려 가드를 흔들고 턱을 노리세요. 상대가 맞받아치면 상체를 뒤로 뺐다가 긴 스트레이트를 뻗으세요.',
   '복부와 얼굴을 빠르게 몰아친 뒤 한 박자 쉬고 오른손 한 방으로 멀리 보낸다.',
   ['복싱 5연타','몸을 숙인 채 복부부터 공략해 다섯 번째 어퍼컷으로 띄운다.'],
   ['풀백','4~9프레임에 상체를 뒤로 빼고 상단으로 되받는다.'],
   ['스트레이트','상단을 숙여 피하면서 깊게 발을 내딛고 긴 뒷손을 뻗는다.'],
   ['j p j u','jab body roll finish','짧은 보디를 한 번 더 섞고 훅과 어퍼컷으로 올려친다.']],
  ryu:[
   '그림자 협공은 등 뒤에서 분신이 두 번째 타격을 넣습니다. 발을 묶은 뒤 빠른 일섬과 뒤집어 차기를 섞으세요.',
   '본체와 등 뒤 분신이 번갈아 베고 공중에서 비스듬히 찍어 내린다.',
   ['분신 협공','돌진한 본체와 뒤에서 나타난 분신이 번갈아 세 번 친다.'],
   ['공중 반전','뒤로 공중제비를 돌아 공격을 피한 뒤 대각선으로 꽂는다.'],
   ['순간 돌진','잠깐 사라졌다가 멀리까지 파고들며 한 번에 벤다.'],
   ['j u','jab finish','주먹 뒤에 사라졌다가 손날로 띄우고 비스듬히 급강하한다.']]
 }
 for(const [id,[plan,superTip,a,b,c,route]] of Object.entries(authored)){
  const page=play[id]
  page.plan=plan;page.art[3]=superTip;page.routes.unshift(route)
  page.variants=[a,b,c].map(([kind,tip],i)=>[['flurry','reverse','bolt'][i],kind,['F+h','B+h','F+x'][i],tip])
 }
 play.noa.core[2]='양손을 짚고 몸을 뒤집어 발뒤꿈치로 몸통을 내려친다.'
 play.sora.core[2]='지지발을 돌리고 뒤꿈치를 길게 펴서 머리를 노린다.'
 play.ryu.art[2]='상대에게 뛰어들어 손날로 내리친다.'

 function keys(id,easy,mode){
  const two=mode==='p2',pad=mode==='pad',label=TouchDeck.labels(easy,id)
  const k=pad?{...label,d:tr("아래"),w:tr("점프"),g:tr("가드"),F:tr("앞"),B:tr("뒤"),tag:tr("태그")}:
   two?{j:'1',k:'2',n:easy?'8':'3',m:easy?'9':'4',u:easy?'5':'O',y:easy?'4':'6',t:'7',i:easy?'6':'P',auto:easy?'3':'5',tag:'0',d:'↓',w:'↑',g:'/',F:'←',B:'→'}:
   {j:'J',k:'K',n:'N',m:'M',u:'U',y:'Y',t:'T',i:'I',auto:'L',tag:'Q',d:'S',w:'W',g:'G',F:'D',B:'A'}
  k.h=easy?k.k:k.m;k.x=easy?k.m:k.k;k.p=easy||id==='tae'||roster.indexOf(id)>3?k.j:k.x
  k.side=easy?k.n:k.h;k.ten=easy||pad?k.auto:k.auto+' ×2'
  return k
 }
 function page(id,easy=true,mode='p1'){
  const c=Tide.cast[id],v=Tide.moves[id],p=play[id],k=keys(id,easy,mode),pad=mode==='pad'
  const cmd=s=>s.split(' ').map(a=>a.split('+').map(b=>b==='u!'?k.u+tr(" 길게"):k[b]).join('+')).join(' → ')
  function row(key,kind,code,note,add={}){return {key,kind:tr(kind),name:tr(v[key].name),cmd:cmd(code),note:tr(note),...add}}
  const basics=['jab','cross','high','low','body','side','jumpHand','jumpKick'].map((key,n)=>{
   const kind=[tr("주먹"),tr("강펀치"),tr("발차기"),tr("하단"),tr("앉아 주먹"),tr("앉아 차기"),tr("점프 주먹"),tr("점프 차기")][n]
   const hits=v[key].hits.map(h=>({high:tr("상단"),mid:tr("중단"),low:tr("하단"),over:tr("내리찍기")})[h.l]).join(' → ')
   return row(key,kind,['j','x','h','n','d+j','d+side','w j','w h'][n],p.core[n]||(n===6?tr("점프한 뒤 주먹으로 내려친다."):tr("점프한 뒤 발을 뻗어 앉은 가드를 뚫는다.")),{hits})
  })
  const arts=['range','tactic','special'].map((key,n)=>row(key,[tr("원거리"),tr("고유기"),tr("특수기")][n],['y','t','u'][n],p.art[n],n<2?{cool:(Tide.cooldown[id][n]/60).toFixed(1)+tr("초")}:{}))
  for(const [key,kind,code,desc] of p.extra||[])arts.push(row(key,kind,code,desc))
  if(id!=='mira')arts.unshift(...p.variants.map(([key,kind,cmd,tip])=>row(key,kind,cmd,tip)))
  const superMove=row('super',tr("필살기"),'i',v.super.scene.note,{cost:tr("기력 100 · ")+(globalThis.TideLang?.en&&v.super.hits.length===1?'1 hit':v.super.hits.length+tr("타"))})
  const ten=row('ten1',tr("10연타"),'ten',tr("가까이서 첫 타를 맞히면 10타까지 자동으로 이어진다."))
  arts.push(ten,superMove)
  const combos=p.routes.map(([code,path,note])=>{
   const route=path.split(' '),end=route.at(-1)
   return row(end,end==='special'?tr("표식 추격"):tr("연속기"),code,note,{route,steps:route.map(t=>tr(v[t].name)).join(' → ')})
  })
  const partner=roster.map(b=>({id:b,name:tr(Tide.cast[b].name)+(b===id?tr(" 분신"):''),attack:tr(Tide.recipe(id,b).name),note:tr(Tide.recipe(id,b).note),extra:Tide.recipe(id,b).extra}))
  const tag=[row('tagIn',tr("교대 공격"),'tag',tr(c.name)+tr("의 등장 공격. 동료가 살아 있고 교대 대기 8초가 지나면 쓸 수 있다.")),
   {key:'link',kind:tr("합동기"),name:tr("태그 합동 필살기"),cmd:cmd('ten')+' → '+(pad?tr("합동기"):k.tag),note:tr("10연타 중 1~9타가 적중했을 때 빛나는 태그를 누른다. 동료가 합류해 조합별로 2~6타를 더한다.")}]
  const common=[
   [tr("앞 / 뒤"),k.F+' / '+k.B,tr("상대를 향하는 쪽이 앞이다. 자리가 바뀌면 반대로 입력한다.")],
   [tr("대시"),cmd('F F'),tr("같은 방향을 두 번 빠르게 입력한다. 뒤로도 가능하다.")],
   [tr("점프 / 앉기"),k.w+' / '+k.d,tr("방향을 누른 채 점프하면 그쪽으로 뛰어오른다.")],
   [tr("서서 가드"),k.g+((!pad&&mode==='p1'&&easy)?tr(" 또는 Space"):''),tr("상단과 중단, 위에서 내려찍는 공격을 막는다.")],
   [tr("앉아 가드"),cmd('d+g'),tr("하단을 막고 상단을 피한다. 내려찍기는 서서 막는다.")],
   [tr("훈련 설정"),pad?tr("경기 메뉴"):'B / C / R',tr("훈련에서 상대 행동 변경, 거리 변경, 초기화 순서.")]
  ].map(([name,cmd,note])=>({kind:tr("공통"),name,cmd,note}))
  const sideInfo=pad?tr("앞은 상대 쪽, 뒤는 반대쪽입니다."):mode==='p2'?tr("한 기기에서 2P로 플레이할 때의 시작 방향입니다."):tr("1P 시작 위치 기준입니다. 온라인에서는 양쪽 모두 1P 키를 씁니다.")
  const sections=[
   {label:tr("특수기"),hint:(tr("방향 기술은 선 자세에서 쓰세요. "))+tr("초 단위 표시는 재사용 대기 시간입니다."),items:arts},
   {label:tr("기본기"),hint:tr("상단은 앉아서 피하고, 하단은 낮게 막으세요. 위에서 내려찍는 공격은 서서 막으세요."),items:basics},
   {label:tr("연속기"),hint:tr("가까이 붙은 뒤 첫 타부터 순서대로 입력하세요. 거리와 방어에 따라 후속타가 빗나갈 수 있습니다."),items:combos.concat(ten,superMove)},
   {label:tr("태그"),hint:tr("태그전과 태그 토너먼트에서 사용합니다. 합동기는 동료에 따라 달라집니다."),items:tag,partner},
   {label:tr("조작법"),hint:sideInfo,items:common}
  ]
  return {id,name:tr(c.name),eng:c.eng,style:tr(c.style),col:c.col,lite:c.lite,plan:tr(p.plan),sections,sideInfo}
 }
 return {page,keys}
})()
