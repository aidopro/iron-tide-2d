// Deliberately independent of the game bundle, so a parse/load error cannot trap the user.
(function(){
 const tr=globalThis.TideLang?.tr??(s=>s)
 if(window.tideReady||window.tideProblem)return
 var el=document.getElementById('loading'), msg=document.getElementById('msg')
 var retry=document.getElementById('retryLoad')
 function fail(code){
  if(window.tideReady || window.tideProblem)return
  window.tideProblem=true
  el.hidden=false;el.setAttribute('data-busy','no')
  msg.textContent=tr("게임을 열지 못했습니다. ")+code
  retry.hidden=false
 }
 retry.onclick=function(){window.location.reload()}
 el.setAttribute('data-busy','yes')
 msg.textContent=tr("캐릭터 선택 화면을 여는 중")
 window.addEventListener('error',function(e){
  if(e.target&&e.target.id==='mainGame')fail(tr("파일을 다시 불러와 주세요. (L01)"))
  if(!window.tideReady&&e.filename&&e.filename.indexOf('extension://')===-1&&e.message)fail(tr("브라우저에서 실행 오류가 발생했습니다. (L02)"))
 },true)
 setTimeout(function(){fail(tr("다시 시도하거나 간편 실행을 이용하세요. (L03)"))},8500)
})()
