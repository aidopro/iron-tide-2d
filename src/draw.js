/* Stage, sprite animation, effects, HUD & local menus. 1280 × 720 design coordinates. */
const Art=(()=>{
const tr=globalThis.TideLang?.tr??(s=>s)
const {cast,pose,clamp,lerp,smooth}=Tide
const W=1280,H=720,ink='#10101a',ivory='#fff5dc',yellow='#ffd560',red='#ff5839',mono='"Courier New", monospace'
const white='#fff',D='TideDisplay',K='TideKR',S='"Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif'
const pi=Math.PI,tau=2*pi
const rnd=n=>{let u=Math.sin(n*9.4217)*43658.54232;return u-Math.floor(u)}
const roster=Tide.fighters
// Per-cel registration point measured from the left edge of the ink, on the ground line.
const pivot={
 ren:[
 147,150,158,151,124,129,149,169,151,144,163,236,
 141,153,157,151,166,155,161,159,144,161,238,161,
 135,139,145,142,101,104,112,105,88,97,95,151,
 163,156,146,156,121,132,140,121,136,174,138,101,
 118,137,142,137,143,125,168,179,177,159,149,139,
 139,142,137,138,147,148,154,159,138,144,188,182,
 142,121,147,141,166,104,118,161,113,162,142,144],
 tae:[
 161,162,156,159,142,140,143,163,141,109,144,200,
 132,143,133,132,138,138,142,138,139,139,133,134,
 127,101,93,99,124,102,89,93,157,103,106,129,
 108,132,126,141,91,94,178,136,107,143,102,123,
 131,116,154,128,141,140,175,183,168,154,134,142,
 116,126,134,143,141,131,142,138,131,125,128,143,
 123,151,162,161,128,124,130,144,141,135,186,148],
 mira:[105,98,101,103, 112,111,104,111,113,113,107,114, 99,92,91,91,97,91,84,92,105,92,108,92,111,81,91,107,112,87,154,101,161,167,143,112, 93,96,91,96,88,98,94,101,88,80,117,109, 111,123,150,87,98,108,104,105,95,107,178,135,
 106,108,107,111,106,102,108,113,132,137,139,143,
 111,112,106,119,157,123,123,140,106,135,122,103,111,112,112,115,109,111,114,118,102,141,128,127],
 kai:[112,100,114,114, 119,120,114,122,119,113,114,121,100,95,97,91,99,94,103,103,102,103,116,93, 128,98,94,122,120,123,146,119,159,174,138,111,106,99,105,104,114,97,110,123,103,122,123,99, 129,150,146,86,111,117,112,118,104,102,174,141,
 133,129,150,147,143,153,160,145,141,143,147,132,
 136,118,126,167,116,110,142,127,119,141,177,159,131,131,151,152,137,145,166,149,131,147,150,129]
}
// V3.4 contact registration in the ink coordinates of I and J.
// Keep the support ankle fixed from the chamber to the retraction.
pivot.mira.push(99,124,120,116,114,121,116,106,104,109,109,110, 103,61,90,63,90,105,101,123, 128,101,144,91)
pivot.kai.push(108,117,120,125,123,118,117,120,117,118,119,118, 81,15,65,55,80,70,91,130, 140,98,126,105)
pivot.ren.push(140,155,156,153,147,143,147,156,146,154,143,151, 125,79,96,95,101,117,104,135, 145,103,158,147)
pivot.tae.push(138,139,145,147,139,120,126,143,139,132,126,147, 116,28,45,67,61,47,36,132, 152,92,211,145)
pivot.mira.push(104,121,116,116,117,123,114,116,107,109,111,113,100,66,93,82,93,109,101,70,111,108,130,111)
pivot.ren.push(140,155,155,150,147,141,142,156,144,151,151,153,116,72,86,92,99,109,112,53,123,125,145,133)
pivot.tae.push(139,143,145,147,139,123,129,144,141,136,127,146,113,29,56,59,60,52,40,31,125,83,113,95)
pivot.kai.push(116,123,125,125,125,132,125,129,121,126,118,129,84,33,68,64,73,70,86,63,92,107,95,99)
const register36={"sora":{"px":[132,120,97,154,86,216,129,133,107,129,138,135,130,121,124,146,135,125,143,140,102,140,148,146,148,127,126,142,138,134,172,183,145,162,170,147,180,82,117,208,142,184,134,131,155,138,166,143,128,128,127,145,139,137,149,145,114,146,138,147,132,72,125,131,135,134,135,129,141,125,142,129,174,163,132,106,133,80,92,107,93,87,145,118],"size":[0.971,0.968,0.966,0.974,0.983,0.971,1.021],"tags":["A0","A1","A2","A3","A4","A5","A6","A7","A8","A9","A10","A11","B0","B1","B2","B3","B4","B5","B6","B7","B8","B9","B10","B11","C0","C1","C2","C3","C4","C5","C6","C7","C8","C9","C10","C11","D0","D1","D2","D3","D4","D5","D6","D7","D8","D9","D10","D11","E0","E1","E2","E3","E4","E5","E6","E7","E8","E9","E10","E11","F0","F1","F2","F3","F4","F5","F6","F7","F8","F9","F10","F11","G0","G1","G2","G3","G4","G5","G6","G7","G8","G9","G10","G11"]},"noa":{"px":[124,130,134,158,92,200,129,126,125,137,122,141,124,124,115,151,98,97,134,133,125,146,151,145,123,100,80,111,101,113,81,178,132,155,164,165,184,99,128,202,156,192,135,134,147,116,219,106,123,119,128,148,127,124,137,139,107,148,144,149,136,85,102,104,94,99,102,112,116,148,175,140,176,167,136,89,121,99,104,107,94,74,150,112],"size":[0.957,0.957,0.968,0.997,0.985,0.966,1],"tags":["A0","A1","A2","A3","A4","A5","A6","A7","A8","A9","A10","A11","B0","B1","B2","B3","B4","B5","B6","B7","B8","B9","B10","B11","C0","C1","C2","C3","C4","C5","C6","C7","C8","C9","C10","C11","D0","D1","D2","D3","D4","D5","D6","D7","D8","D9","D10","D11","E0","E1","E2","E3","E4","E5","E6","E7","E8","E9","E10","E11","F0","F1","F2","F3","F4","F5","F6","F7","F8","F9","F10","F11","G0","G1","G2","G3","G4","G5","G6","G7","G8","G9","G10","G11"]},"zin":{"px":[114,86,77,150,96,197,120,117,99,115,89,136,115,119,115,132,99,129,150,123,98,128,140,132,120,42,48,82,76,62,54,180,92,137,165,133,120,92,70,172,133,185,130,127,148,128,169,121,112,117,120,133,110,137,153,134,107,133,131,129,104,62,62,84,84,81,74,58,125,108,146,110,165,157,118,71,117,86,81,109,103,74,142,122],"size":[1.003,1.009,0.994,1.021,1.04,0.988,1.063],"tags":["A0","A1","A2","A3","A4","A5","A6","A7","A8","A9","A10","A11","B0","B1","B2","B3","B4","B5","B6","B7","B8","B9","B10","B11","C0","C1","C2","C3","C4","C5","C6","C7","C8","C9","C10","C11","D0","D1","D2","D3","D4","D5","D6","D7","D8","D9","D10","D11","E0","E1","E2","E3","E4","E5","E6","E7","E8","E9","E10","E11","F0","F1","F2","F3","F4","F5","F6","F7","F8","F9","F10","F11","G0","G1","G2","G3","G4","G5","G6","G7","G8","G9","G10","G11"]},"ryu":{"px":[151,125,134,171,118,203,147,146,139,150,172,181,151,139,131,178,141,135,164,146,133,163,165,172,159,130,131,125,119,138,185,177,158,175,150,185,184,137,139,210,169,201,152,134,161,151,194,160,142,145,144,165,137,150,163,167,136,169,161,171,143,126,131,133,120,123,120,112,147,153,158,150,169,162,132,117,131,128,131,141,125,132,153,141],"size":[0.985,1.018,0.994,0.997,1.021,0.997,1.08],"tags":["A0","A1","A2","A3","A4","A5","A6","A7","A8","A9","A10","A11","B0","B1","B2","B3","B4","B5","B6","B7","B8","B9","B10","B11","C0","C1","C2","C3","C4","C5","C6","C7","C8","C9","C10","C11","D0","D1","D2","D3","D4","D5","D6","D7","D8","D9","D10","D11","E0","E1","E2","E3","E4","E5","E6","E7","E8","E9","E10","E11","F0","F1","F2","F3","F4","F5","F6","F7","F8","F9","F10","F11","G0","G1","G2","G3","G4","G5","G6","G7","G8","G9","G10","G11"]}}
for(let id of roster.slice(4)){
 pivot[id]=register36[id]?.px
}
const boot=new Set([14,18,22,38,39,42,45,47,56])
const anchors={mira:{6:[154,255],10:[185,235],14:[166,32],18:[199,266],22:[195,117],38:[155,194],39:[132,26],42:[205,184],45:[154,303],46:[125,125],47:[144,14],53:[164,226],55:[135,273],56:[201,209]},
 kai:{6:[172,250],10:[204,234],14:[173,32],18:[205,246],22:[195,121],38:[114,196],39:[100,332],42:[96,173],46:[209,197],47:[100,323],53:[193,220],55:[141,270],56:[198,196]}}
function Painter(ctx,images,atlas){
 const C=ctx,A=images,T=atlas
 let home='mira',simple=true,touch=false,overlay=false,frameHeight=720,wideScale=1,menuInset=0,hudInset=0
 const courts={mira:'여수항',kai:'홍련 제철소',ren:'설월봉',tae:'맹호문',sora:'운해사',noa:'살바도르',zin:'언더그라운드 짐',ryu:'홍월 신사'}
 let buttons=[],mx=-1,my=-1,quiet=false,weaker=false
 function solid(x,y,w,h,fill){C.fillStyle=fill;C.fillRect(x,y,w,h)}
 function path(points){C.beginPath();for(let i=0;i<points.length;i+=2)i?C.lineTo(points[i],points[i+1]):C.moveTo(points[0],points[1]);C.closePath()}
 function poly(points,fill,stroke,width=1){path(points);C.fillStyle=fill;C.fill();if(stroke){C.strokeStyle=stroke;C.lineWidth=width;C.stroke()}}
 function line(ps,c,w=1){C.beginPath();for(let i=0;i<ps.length;i+=2)i?C.lineTo(ps[i],ps[i+1]):C.moveTo(ps[0],ps[1]);C.strokeStyle=c;C.lineWidth=w;C.stroke()}
 function slash(x,y,w,h,col,s=10,b,l=1){poly([x+s,y,x+w+s,y,x+w,y+h,x,y+h],col,b,l)}
 function grad(x,y,x2,y2,...stops){let g=C.createLinearGradient(x,y,x2,y2);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
 function glow(x,y,r,col){let g=C.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');solid(x-r,y-r,2*r,2*r,g)}
 function word(t,x,y,size,color=ivory,font=D,align='left',edge=0,max=1200){
  t=tr(t)
  C.font=(font===S?'bold ':'')+size+'px '+font+', '+S;C.textAlign=align;C.textBaseline='alphabetic';C.lineJoin='round'
  if(edge){C.strokeStyle=ink;C.lineWidth=edge;C.strokeText(t,x,y,max)}
  C.fillStyle=color;C.fillText(t,x,y,max)
 }
 let panelScale=1,buttonYOffset=0
 function click(id,x,y,w,h){
  if(panelScale!==1){x=W/2+(x-W/2)*panelScale;w*=panelScale}
  y+=buttonYOffset
  buttons.push({id,x,y,w,h})
  return mx>x&&mx<x+w&&my>y&&my<y+h
 }
 function centeredPanel(draw){
  panelScale=wideScale
  C.save()
  C.translate(640,0);C.scale(panelScale,1);C.translate(-640,0)
  try{draw()}finally{C.restore();panelScale=1}
 }
 const themes=['아케이드','네온','수묵']
 let theme=0,time=0,pressed='',flashClick=null,hotSide=0
 const az='#4cf8fa',pink='#ff45cd',paper='#fff2cf',vermilion='#f44331'
 function brush(x,y,w,h,col,seed=2){
  C.save();C.translate(x,y)
  const jag=[0,h*.7,6,1,w*.38,2,w*.97,0,w-5,h*.34,w,h*.62,w-8,h-1,w*.1,h]
  poly(jag,col)
  for(let j=0;j<20;j++){
   let v=rnd(j+seed)*h,u=6+9*rnd(j+24+seed)
   poly([7,v-1,-u*.72,v+.6,8,v+2.3],col);poly([w-10,v-2,w+u*.82,v-1,w-9,v+2.2],col)
  }
  for(let j=0;j<5;j++){const v=rnd(seed-j),p=rnd(j+seed+8);line([v*w*.28,h-1+p*6,w*(1-p*.3),h-3+v*7],col,v*2+.35)}
  C.restore()
 }
 function orb(x,y,w,h,col,fill=false,weight=3){
  C.beginPath();C.ellipse(x,y,w,h,0,0,tau)
  if(fill){C.fillStyle=col;C.fill()}else{C.strokeStyle=col;C.lineWidth=weight;C.stroke()}
 }
 function plate(x,y,w,h,label,on,size,col=ivory,font=K,press=false){
  C.save()
  const accent=col===ivory?(theme===1?az:ivory):col
  if(press)C.translate(0,3)
  if(theme===1){
   let a=col===yellow?pink:accent
   const pts=[x+12,y,x+w,y,x+w,y+h-12,x+w-12,y+h,x,y+h,x,y+12]
   C.shadowColor=a;C.shadowBlur=on?14:3;poly(pts,on?a:'#0a0a22ee',a,2.4)
   C.shadowBlur=0
   if(on)line([x+6,y+h-4,x+w*.5,y+h-4],ink,1.4)
   else line([x+16,y+4,x+w*.36,y+4],a,2)
   word(label,x+w/2,y+h/2+size*.38,size,on?ink:ivory,font,'center',0,w-23)
  }else if(theme===2){
   let a=col===yellow?vermilion:paper
   brush(x+8,y+2,w-18,h-4,on?a:'#151315ed',w)
   if(!on){line([x+7,y+h-1,x+w-10,y+h-4],paper,2.3);solid(x+6,y+9,4,h-19,vermilion)}
   word(label,x+w/2,y+h/2+size*.38,size,!on||a===vermilion?white:ink,font,'center',0,w-28)
  }else{
   slash(x+2,y+4,w-11,h,on?'#a64b25':ink,10,ink,1)
   slash(x,y,w-10,h,on?grad(0,y,0,y+h,col===yellow?'#fff493':white,col,col===yellow?'#ffa42c':col):'#11101bf7',10,on?ink:col,on?2:1.7)
   if(on){line([x+13,y+3,x+w-6,y+3],'#ffffffaa',2);for(let k=0;k<3;k++)slash(x+w-16-7*k,y+h*.65,3,h*.25,'#100a1a65',4)}
   word(label,x+w/2,y+h/2+size*.38,size,on?ink:col,font,'center',0,w-26)
  }
  C.restore()
 }
 function box(id,x,y,w,h,t,color=ivory,filled=false,size=24,font=K){
  const on=click(id,x,y,w,h)
  plate(x,y,w,h,t,filled||on||pressed===id,size,color,font,pressed===id)
 }
 function tap(x,y){flashClick={x,y,t:time}}
 function ripple(){
  if(!flashClick||quiet)return
  let age=(time-flashClick.t)/19
  if(age<0||age>1)return
  C.save();C.globalAlpha=(1-age)*.8;C.translate(flashClick.x,flashClick.y)
  for(let i=0;i<10;i++){
   C.rotate(tau/10);const r=10+age*58
   if(theme===2)orb(r,0,6,3,i%2?ink:vermilion,true)
   else poly([r,0,r+21*(1-age),-3,r-3,4],theme===1?(i%2?az:pink):yellow)
  }
  if(theme!==2)orb(0,0,6+58*age,6+58*age,theme===1?az:white,false,2)
  C.restore()
 }
 function impactStyle(t,kind,seed,heavy,guard=false,col=yellow){
  C.save()
  const q=1-t,R=kind===1?az:kind===2?vermilion:yellow
  C.globalAlpha*=q
  if(guard){orb(0,0,40+90*t,65+90*t,kind===1?pink:kind===2?paper:'#bcfbff',false,7);C.restore();return}
  if(kind===1){
   C.globalCompositeOperation='lighter';glow(0,0,126,az+'7a')
   for(let j=0;j<3;j++){
    C.save();C.rotate(t*3+pi*j/3);C.scale(1,.56+.15*j)
    const r=55+22*j+t*116;orb(0,0,r,r,[az,pink,'#eeeaff'][j],false,j?3:8)
    for(let a=0;a<4;a++){C.rotate(pi/2);poly([r-5,0,r+1,7,r+18,1,r+1,-7],j?pink:az)}
    C.restore()
   }
   for(let j=0;j<15;j++){C.rotate(2.4);let r=158*rnd(j+seed)*(1-q*q)+13;line([r,-8,r+27,3,r+37,-8,r+95*q,-6],j%2?pink:az,3)}
   poly([0,-94,8,-9,133,0,10,8,0,74,-8,9,-89,0,-9,-6],'#fffefa')
  }else if(kind===2){
   C.rotate(-.42)
   for(let j=0;j<15;j++){let y=110*(rnd(seed+j)-.5);let r=134+99*rnd(seed+2*j)
    poly([-r*.85,y,2,y-11,r,y-3,r*.4,y+2,10,y+6],j%3===1?vermilion:j%3?ink:paper)
   }
   for(let j=0;j<41;j++){
    let a=2.4*j,r=18+(70+130*rnd(seed+j))*(1-q*q*.84)
    orb(r*Math.cos(a),r*Math.sin(a),2+12*rnd(seed*2+j),2+7*rnd(j),j%4===0?paper:j%4===1?vermilion:ink,true)
   }
   for(let j=0;j<8;j++){C.rotate(pi/4);poly([-12,0,44,-14,161*rnd(j+2)+53,-7,61,3,0,11],j%3===1?vermilion:j%3?paper:'#18181c')}
   orb(0,0,26*q,27*q,paper,true)
  }else{
   glow(0,0,122,'#ffb213a9')
   for(let j=0;j<17;j++){
    C.rotate(2.4);let s=57+120*rnd(seed+j)
    poly([-7,-13,38,-16,s,-3,59,6,-7,11],j%3===0?'#ff722e':j%3===1?yellow:col)
    poly([0,-4,s*.66,0,4,8],white)
   }
   orb(0,0,26,26,white,true)
  }
  C.restore()
 }
 function logo(x,y,s){
  C.save();C.translate(x,y);C.scale(s,s)
  word('IRON TIDE',0,0,100,ivory,D,'left',4)
  slash(371,-72,109,80,red,18)
  word('2D',433,-5,86,ink,D,'center')
  C.restore()
 }
 function portrait(id,x,y,w,h,dir=1,focus=0){
  let img=A[id+'Face']
  if(!img||!img.width){
   const c=cast[id];solid(x,y,w,h,grad(x,y,x+w,y+h,c.deep,ink))
   return
  }
  let sw=img.width,sh=Math.min(img.height,sw*h/w),cw=Math.min(sw,sh*w/h),sx=(sw-cw)*.7,sy=clamp(img.height*(focus||.36)-sh*.48,0,img.height-sh)
  C.save();C.translate(dir>0?x:x+w,y);C.scale(dir,1);C.drawImage(img,sx,sy,cw,sh,0,0,w,h);C.restore()
 }
 function stage(t,mid=0,dark=0,offset=0,scale=1,wide=1,floor=null){
  const w=1372*scale*wide,h=772*scale*wide
  const xr=640-w/2-mid*.024
  if(floor===null)offset-=(wide-1)*620*scale
  else offset+=floor-568-(scale*wide-1)*597
  const bg=A[home+'Stage']||A.stage
  const lift=bg===A.stage?0:home==='tae'?36:home==='ren'?18:6
  if(bg&&bg.width)C.drawImage(bg,xr,-29+offset-lift,w,h+lift*.38)
  else solid(0,0,1280,720,grad(0,0,0,720,'#191a41','#622a54','#150e26'))
  solid(0,0,1280,720,'rgba(19,14,45,'+(.08+dark)+')')
  solid(0,0,1280,180,grad(0,0,0,180,'#08071cc4','#0c102900'))
  solid(0,530,1280,190,grad(0,530,0,720,'#09082000','#0d0917b0'))
  for(let i=0;i<32;i++){
   let a=t*.008+i*9,x=(i*1123.8+t*(1.1+.5*Math.sin(i))+40*Math.sin(a)+200)%1450-90,y=(i*83+t*(.38+.4*rnd(i))+22*Math.cos(a*2)+100)%790-40
   if(home==='sora'){orb(x,y,1+3*rnd(i),1.9,'#d3fffe9a',true);continue}
   if(home==='zin'){if(i%3===0)glint(x,735-y,5,'#d5fb7bb2',i+t*.02);continue}
   if(home==='ren'){orb(x,y,1+2*rnd(i),1+2*rnd(i),'#deffffc2',true);continue}
   if(home==='kai'){y=735-y;flare(x,y,6,16,'#fb460a',.85,.3);glint(x,y,3+rnd(i)*5,'#fff9a3');continue}
   C.save();C.translate(x,y);C.rotate(a*3.1);C.scale(.35+1.3*rnd(i+7),Math.cos(a*2.2)*.76)
   poly([-7,0,0,-2,6,-1,2,1,-2,2],home==='tae'?(i%2?'#aadd51cc':'#ffe578af'):i%2?'#ff7437c9':'#fd315d99');C.restore()
  }
 }
 // 4.1: anchor at the supporting foot (hand in an inversion). The second
 // row group comes from a second exposure sheet, so scale each group once.
 const registration41={
  kai:[1.005,.982,224,220,211,214,197,205,219,230,230,211,214,224,224,216,216,213,207,211,208,201,221,216,210,224],
  ren:[1.035,1.052,237,239,225,240,220,214,222,236,228,226,206,209,203,202,191,221,214,225,216,223,215,201,222,221],
  tae:[1.06,.986,224,221,217,193,217,211,218,224,224,220,200,206,225,209,216,224,223,219,229,229,207,193,203,215],
  sora:[1.048,.985,228,218,230,244,197,183,219,237,231,234,232,215,227,208,216,233,242,191,160,160,221,214,225,227],
  noa:[.986,1.012,226,215,219,167,224,244,224,172,200,169,213,223,228,221,191,224,232,227,223,220,204,224,195,224],
  zin:[1.036,.989,224,222,217,201,220,221,198,224,197,200,219,219,224,205,223,221,228,224,224,198,194,219,229,224],
  ryu:[.991,1.007,231,236,226,212,215,213,210,222,229,229,226,217,231,207,221,218,216,223,228,221,216,191,229,225]
 }
 function ink41(id,p,x,y,d,sc,alpha,rot,adjust,flash,reflection){
  const j=p-200,reg=registration41[id],pic=A[id]?.v41
  if(!pic||!reg||j<0||j>=24)return
  const factor=reg[j<12?0:1]*sc
  C.save();C.translate(x,y)
  if(Math.abs(rot)<.08)C.transform(1,0,-rot,1,0,0);else C.rotate(rot)
  C.scale(d*factor,factor*adjust*(reflection?-.63:1))
  C.globalAlpha*=clamp(alpha,0,1)
  const sw=pic.width/4,sh=pic.height/6
  function ink(){C.drawImage(pic,j%4*sw,Math.floor(j/4)*sh,sw,sh,-reg[2+j],-373,448,384)}
  ink()
  if(flash>0&&!reflection&&!weaker){C.globalAlpha*=flash;C.globalCompositeOperation='lighter';ink()}
  C.restore()
 }
 function follow41(f,p){
  const {t,move:m}=f.action
  let dx=0,dy=0,rot=0,adjust=1
  if(m.phase&&m.phase.some(([a,b])=>a<t&&t<b))return {p,dx:0,dy:0,rot:0,adjust:1}
  // Never warp or dissolve limbs. A small anticipation and release are timed
  // to individual contacts. Keep palm plants and planted turning feet fixed.
  if(!(f.id==='noa'&&p>=202&&p<=210)&&!(f.id==='sora'&&p>=213&&p<=221)){
   const start=m.hits[0].at
   if(t<start){
    const w=Math.sin(pi*t/start)
    dx-=4*w;adjust-=.019*w;rot-=.015*w
   }
   for(const h of m.hits){
    const dt=t-h.at
    if(dt>=-3&&dt<6){
     const w=dt<0?smooth((dt+3)/3):1-smooth(dt/6)
     dx+=(f.id==='zin'?10:5)*w;rot+=(f.id==='tae'?.012:.025)*w
     adjust+=.012*w
    }
   }
  }
  return {p,dx:dx*f.dir,dy,rot:rot*f.dir,adjust}
 }
 function path41(f,front){
  const {move:m,t,connected,startX}=f.action,id=f.id,p=pigment(id),sc=cast[id].scale
  const big=m.ultra||m.string
  C.save();C.translate(f.x,0);C.scale(f.dir,1)
  const light=weaker?.45:1
  if(!front){
   const air=f.y,fade=smooth(t/6)*smooth((m.len-t)/14)*light
   C.save();C.globalAlpha*=fade
   if(id==='kai'&&air>10){
    for(let k=0;k<5;k++)plume(-96+k*33,-18,84+air*.65+rnd(k+7)*43,21+k*6,-1.8+.12*k,p,k+t)
    flare(0,-5,173,28,p[2],.71)
   }else if(id==='ren'){
    if(m.parry&&t<19){
     C.save();C.translate(94,-200);C.scale(.42,1)
     for(let i=0;i<6;i++){const a=t*.046+i*pi/3
      speedRing(0,0,a,.93,119,7,'#a5ffff');shard(Math.cos(a)*111,Math.sin(a)*111,.54,a)}
     C.restore()
    }
    if(m.frost&&t>=m.frost-7&&t<m.frost+17){
     for(let j=0;j<7;j++){
      let u=clamp((t-m.frost+7-j*1.3)/14,0,1),h=(54+86*rnd(j)+j*8)*Math.sin(pi*u)
      const x=67+j*(m.ultra?34:56)
      if(h<1)continue
      poly([x-22,0,x-17,-h*.4,x+24,-h,x+28,-.41*h,x+14,0],'#308cc7c9','#92eeff',2)
      poly([x-17,-h*.4,x+24,-h,x+5,-12],'#cdfaff')
      glint(x+23,-h,9,p[3],u)
     }
    }
   }else if(id==='sora'&&air>12){
    C.save();C.translate(-44,-air-31);C.rotate(-.51)
    for(let j=0;j<4;j++){
     const span=154+j*36
     line([-span,60+j*14,-span*.43,j*12,5,-12+j*8],p[2]+(j===1?'d4':'97'),j===1?5:2)
     glint(-span*.77,j*14+32,8,p[4],t*.07+j)
    }
    C.restore()
   }else if(id==='noa'&&t>3){
    C.save();C.translate(0,-143-air*.65);C.scale(1,.78)
    C.rotate(-.217*t)
    for(let j=0;j<3;j++){
     C.rotate(tau/3)
     speedRing(0,0,0,-1.66,217,14,j?'#ffbd3cc4':'#d139ffdf')
     speedRing(0,0,-.3,-1,224,4,p[4])
     glint(214,0,10,p[3],t*.05)
    }
    C.restore()
   }else if(id==='ryu'){
    for(const [begin,end] of m.phase||[]){
     if(t<begin||t>end+5)continue
     const u=clamp((t-begin)/(end-begin),0,1)
     const x=(startX-f.x)*f.dir
     if(!weaker){
      sprite(id,203,Math.max(x,-404),0,1,sc,.43*(1-u))
      sprite(id,205,Math.max(x,-298)*.42-47,-air,1,sc,.26*(1-smooth((t-end)/4)))
     }
     for(let j=0;j<11;j++){
      const x0=-(70+210*rnd(j))*(u+.25),h0=-air-63-rnd(j+32)*164
      const z=(1-smooth((t-end)/5))*rnd(j+4)*68
      if(z>0)orb(x0,h0,z,z*.7,j%2?'#64164187':'#2e1e4c88',true)
     }
     speedRing(-70,-air-133,.81,-2.14,159,10,p[2])
    }
    for(const at of m.clone||[]){
     const dt=t-at
     if(dt< -6||dt>8)continue
     const u=smooth((dt+6)/6),v=1-smooth(dt/8),x=(f.action.rival??196)+160+(1-u)*147
     C.save();C.globalAlpha*=v*u
     flare(x,-161,133,187,'#c61646',.77)
     sprite(id,dt< -3?205:dt<2?206:207,x,0,-1,sc,.83,0,1,.17)
     crescent(x-84,-158,136,2.37,1.79,21,p,.75)
     C.restore()
    }
   }
   C.restore()
  }
  for(let [i,h] of m.hits.entries()){
   if(h.kind==='catch'||h.clone)continue
   const dt=t-h.at
   if(dt< -5||dt>7)continue
   const u=smooth((dt+5)/6),v=1-smooth(dt/7),fin=i===m.hits.length-1
   const x=(h.follow&&connected?166:h.x)+Math.max(dt,0)*3-(1-u)*80,y=-(h.contact??h.y)
   C.save();C.globalAlpha*=light*u*v*(front?.84:1)
   if(!front){
    if(id==='tae'&&h.y<140){
     for(let j=0;j<3;j++){
      const rr=(70+60*j)*u+10
      orb(125,0,rr,rr*.178,p[j+1],false,8-j*2)
     }
     for(let j=0;j<8;j++){
      let q=dt+5+j%3,x0=120+(j%2?1:-1)*(30+rnd(j)*148)*u,ht=(51+70*rnd(7+j))*Math.sin(pi*clamp(q/14,0,1))
      if(ht>0)poly([x0-9,-ht,x0-4,-ht-13,x0+13,-ht-4,x0+4,-ht+6],'#713c26',p[3],1.5)
     }
    }else if(id==='zin'){
     for(let j=0;j<3;j++){
      const y0=y-31+j*32
      const d=isFinite(x)?x-121-45*j:0
      poly([d,y0+9,x-36,y0-5,x+4,y0,x-29,y0+3],j===1?p[4]:p[2])
     }
     if(fin)for(let j=0;j<3;j++)orb(x-46-j*55,y,10+j*6,39+j*17,p[j+1],false,4)
    }else if(id==='kai'){
     plume(x,y,fin?173:132,fin?60:33,h.kind==='rise'||h.kind==='launch'?1.94:fin&&h.y<130?-1.94:3,p,t)
    }else if(id==='ren'){
     for(let j=0;j<5;j++){
      const a=(j-2)*.41,r=30+46*u
      shard(x-59+r*Math.cos(a),y+r*Math.sin(a),.56+.22*v,a)
     }
    }else if(id==='sora'||id==='noa'){
     const down=h.l==='over'||fin&&big,sign=down?1:-1
     crescent(0,y+10,Math.max(115,x),sign*(-2.16+u*.3),sign*1.96,fin?24:16,p,id==='sora'?.82:.51)
    }else if(id==='ryu'){
     const sign=i%2===0?-1:1
     poly([x-234,y-sign*144,x+16,y-9,x+146,y+sign*85,x,y+13],p[2])
     line([x-160,y-sign*97,x+116,y+sign*65],p[4],4)
    }
   }else{
    if(id==='zin'&&big&&!fin&&dt<=2&&!weaker){
     const offset=i%2?1:-1
     line([x-127,y+offset*12,x-33,y+offset*4],p[3]+'c5',6)
     line([x-81,y+offset*27,x-22,y+offset*21],p[4],2)
    }
    if(id==='sora'||id==='noa'){
     const q=id==='noa'?.26:.45
     crescent(x-107,y,108,-q-.84*u,q+.94,7,p,.72)
    }
    if(id==='tae'&&m.carry&&t<m.carry[1]){C.restore();continue}
    if(id==='ryu'&&fin)line([x-52,y-79,x+77,y+88],p[4],4)
    flare(x,y,fin?67:38,fin?28:18,p[2],.73)
    glint(x,y,fin?14:8,p[4],t*.13)
   }
   C.restore()
  }
  C.restore()
 }


 // Draw the back arm and base figure normally. Only the near glove and
 // fingertips wrap around the victim. No second copy of either body.
 function ink43(id,p,x,y,d,alpha,rot=0,reflection=false,gloves=false,flash=0){
  const pic=A[id]?.v43
  if(!pic)return
  const {x:rx,y:ry,scale,k}=Tide.cel43(id,p-240)
  const sw=pic.width/4,sh=sw*6/7
  C.save();C.translate(x,y);C.rotate(rot);C.scale(d*scale,scale*(reflection?-.63:1))
  C.translate(-rx,-ry);C.globalAlpha*=clamp(alpha,0,1)
  if(gloves){
   const [x1,y1,x2,y2]=Tide.hands43[k],a=k===11||k===10||k===26,b=[1,17,24,9].includes(k)
   C.beginPath()
   C.ellipse(x1-(b?5:1),y1-(a?6:0),b?21:18,a?13:16,b?-.28:0,0,tau)
   C.moveTo(x2+12,y2);C.ellipse(x2,y2,12,a?10:11,0,0,tau)
   C.clip()
  }
  const paint=()=>C.drawImage(pic,k%4*sw,(k>>2)*sh,sw,sh,0,0,224,192)
  paint()
  if(flash>0&&!weaker&&!reflection){C.globalAlpha*=flash;C.globalCompositeOperation='lighter';paint()}
  C.restore()
 }
 function castScene43(g,f,stage){
  const o=g.f[1-f.i],{main,assist,victim,grip}=stage
  const actor=(p,gloves=false)=>{
   if(p.alpha===0)return
   if(gloves)ink43(p.id,p.p,p.x,-p.y,p.d,p.alpha,0,false,true)
   else sprite(p.id,p.p,p.x,-p.y,p.d,cast[p.id].scale,p.alpha??1,p.angle||0)
  }
  if(assist){
   C.save();C.globalAlpha*=assist.alpha*.83;C.translate(assist.x,0);C.scale(1,.12)
   glow(0,0,165-assist.y*.18,'#040314cc');C.restore()
   if(assist.alpha>.01)actor(assist)
  }
  if(victim){
   actor(main)
   actor(victim)
   if(grip)actor(grip.arm,true)
  }else{
   drawPerson(o,g.tick);actor(main)
  }
 }


 function sprite(id,p,x,y,d=1,sc=1,alpha=1,rot=0,adjust=1,flash=0,reflection=false){
  if(p>=240)return ink43(id,p,x,y,d,alpha,rot,reflection,false,flash)
  if(p>=200)return ink41(id,p,x,y,d,sc,alpha,rot,adjust,flash,reflection)
  if(id==='mira'&&p>=144){
   const i=p-144,pic=A[id].v4
   C.save();C.translate(x,y);C.scale(d*sc,sc*(reflection?-.63:1));C.globalAlpha*=alpha
   C.drawImage(pic,i%8*448,(i>>3)*368,448,368,-181,-358,448,368)
   if(flash>0&&!reflection&&!weaker){
    C.globalCompositeOperation='lighter';C.globalAlpha*=flash
    C.drawImage(pic,i%8*448,(i>>3)*368,448,368,-181,-358,448,368)
   }
   C.restore();return
  }
  const [a,b,w,h]=T[id][p],px=pivot[id][p],pic=A[id]
  const sx=pic.tideScaleX||1,sy=pic.tideScaleY||1
  let factor=(p===33?1.28:p===34||p===58?1.14:p===32?1.07:p===37&&id==='mira'?1.132:p===39&&id==='kai'?1.084:p===47&&id==='kai'?1.14:p===59?1.08:p===45&&id==='mira'?1.075:1)
  if(id==='ren'||id==='tae')factor=p===55?(id==='ren'?1.13:1.1):p===54?1.05:1
  const local=p-((id==='mira'||id==='kai')?96:84)
  if(local>=12)factor=id==='ren'?1.068:id==='tae'?1.005:1
  if(local>=24&&local<36)factor=1
  if(local>=36&&id==='kai')factor=1.05
  if(cast[id].fresh)factor=register36[id].size[Math.floor(p/12)]
  C.save();C.translate(x,y)
  // Lean from the ankles without lifting the planted foot.
  if(Math.abs(rot)<.084)C.transform(1,0,-rot,1,0,0);else C.rotate(rot)
  C.scale(d*sc*factor,sc*factor*(reflection?-.63:1));C.globalAlpha*=alpha
  C.drawImage(pic,a*sx,b*sy,w*sx,h*sy,-px,-h*adjust,w,h*adjust)
  if(flash>0&&!reflection&&!weaker){
   C.globalCompositeOperation='lighter';C.globalAlpha*=flash;C.drawImage(pic,a*sx,b*sy,w*sx,h*sy,-px,-h*adjust,w,h*adjust)
  }
  C.restore()
 }
 function sample(f){
  let p=pose(f),t=f.clock,dx=0,dy=0,adjust=1,rot=0
  if(f.captive)return {p,dx:0,dy:0,rot:0,adjust:1}
  if(f.action?.move.scene){
   const {move:m,t,missed}=f.action
   if(m.duo)dx=arrive(f)
   if(!missed&&!m.duo){
    if(m.scene.fx==='cannon'&&t<42)rot=-.04*Math.sin(pi*t/42)
    if(m.scene.fx==='gale'&&t>69&&t<85)rot=.31*Math.sin(pi*(t-69)/16)

   }
   return {p,dx:dx*f.dir,dy:0,rot:rot*f.dir,adjust:1}
  }
  if(f.action?.move.style41)return follow41(f,p)
  if(f.id==='mira'&&p>=144)return {p,dx,dy,rot,adjust}
  if((f.id==='mira'||f.id==='kai')&&(p>=60&&p<=63||p>=84&&p<=87||p===64)&&f.mode==='idle'&&!f.walk&&!f.action){
   const pulse=Math.sin((t-6)*Math.PI/36)
   adjust=(f.id==='mira'?341:276)/T[f.id][p][3]*(1+.022*pulse)
   dx=-pulse*2
  }
  if((f.id==='ren'||f.id==='tae')&&f.mode==='idle'&&p<=3&&!f.action){
   const rn=f.id==='ren',b=Math.sin(t*tau/(rn?80:90))
   const base=rn?336:322
   adjust=(base+(rn?4:6)*b)/T[f.id][p][3]
   dx=b*2.5
  }
  if(f.charge){const k=clamp(f.charge/24,0,1);dx=-8*k;dy=0;adjust=1-.012*k}
  if(f.grab){rot=f.grab<11?-.25*Math.sin(f.grab*.22):f.grab<21?-.19*Math.sin((f.grab-11)*.32):0}
  if(f.stun){
   let recoil=clamp(f.react/13,0,1),lead=(f.impact||1)%2
   dx=-recoil*(f.flinch===51?3:lead?12:6)
   rot=(f.flinch===31?.047:f.flinch===51?.025:-.068)*recoil*(lead?1:.7)
   if(!f.air)dy=-Math.sin(pi*recoil)*(lead?5:2)
   if(!f.air&&f.riseImpact&&f.react>0)adjust*=1-.14*f.riseImpact*smooth(f.react/9)
  }
  if(f.def){dx=-f.def*.88;rot=-.018*f.def/12}
  if(f.air){
   let a=clamp((f.airAge-3)/12,0,1)
   if((f.id==='mira'||f.id==='kai')?(p===32||p===58):(p===54||p===52)){rot=.055*Math.sin(f.airAge/8);dy=-4}
  }
  if(f.walk&&f.mode==='walk'&&!f.action){dy=-3*Math.abs(Math.sin(f.travel*Math.PI/60));dx=Math.sin(f.travel*Math.PI/60)*3}
  if(f.action){
   let a=f.action
   const m=a.move,t0=a.t
   if(!m.ultra&&!m.air&&a.name!=='slam'){
    const pivot=m.emit||(m.hits[0]&&m.hits[0].at)||12
    const swing=smooth(Math.min(t0/pivot,1))*smooth((m.len-t0)/Math.max(1,m.len-pivot))
    dx+=5*swing
    if(!m.boot&&a.name!=='tactic')rot+=.009*Math.sin(pi*clamp((t0-pivot+5)/11,0,1))
   }
   for(let h of a.move.hits){
    let t=a.t-h.at
    if(t>-5&&t<8)dx+=Math.sin(Math.PI*(t+5)/13)*6
   }
  }
  const rn=f.id==='ren',ta=f.id==='tae',ka=f.id==='kai'
  const height=T[f.id][p][3]
  const kaGuard=ka&&p>=28&&p<=31
  if(ka&&p<60&&!f.knock&&!f.air&&!f.grab&&!f.walk&&p!==59){
   // The legacy high-stance sheet is drawn larger than the low-stance set.
   // Keep the feet at the same plane through the pivot and recoil.
   adjust*=kaGuard?.93:.944
  }
  if(!f.stun&&!f.knock&&!f.air&&!f.grab){
   if(f.mode==='idle'&&!f.action&&!f.jump&&!f.land&&!f.walk&&!f.def&&!f.charge){
    let phase=t*tau/(rn?86:ta?103:ka?71:77)
    let breath=Math.sin(phase)+.18*Math.sin(2*phase+.66)
    adjust=((rn?338:ta?328:ka?338:341)+(ta?5:4)*breath)/height
    dx=1.7*Math.sin(phase-.93);rot=.017*Math.sin(phase-.59)
   }
   if(f.walk&&f.mode==='walk'&&!f.action&&!f.jump){
    let phase=tau*f.travel/(ta||rn?192:180)
    const lift=.5-.5*Math.cos(phase*2)
    dy=0;adjust=((rn?340:ta?331:ka?330:334)+lift*7)/height
    dx=3.1*Math.sin(phase)
    rot=(f.walk>0?.022:-.012)+.014*Math.sin(phase-.53)
   }
   if(f.jump&&!f.action){
    let u=clamp((f.jump-4)/34,0,1)
    rot+=.039*Math.sin(tau*u)
    adjust*=1-.053*Math.sin(pi*clamp(f.jump/6,0,1))+.027*Math.sin(pi*u)
   }
   if(f.land)adjust*=1-.061*Math.sin(pi*f.land/6)
   if(f.action){
    const m=f.action.move,a=f.action.t,pts=m.poses
    // Five-sample height envelope over cel boundaries. The drawing at the
    // actual hit stays crisp. No cross-faded duplicate limbs.
    const size=tick=>{
     let index=pts[0][1]
     for(const [at,k] of pts){if(at>tick)break;index=k}
     return T[f.id][index][3]*(cast[f.id].fresh?register36[f.id].size[Math.floor(index/12)]/register36[f.id].size[Math.floor(p/12)]:1)
    }
    const h=(size(a-2)+size(a+2)+2*size(a-1)+2*size(a+1)+height*3)/9
    adjust*=clamp(h/height,.942,1.058)
    let arrive=m.emit||m.hits[0]?.at||m.len*.43
    let coil=Math.sin(pi*clamp(a/arrive,0,1))
    const thrust=smooth((a-arrive*.64)/(arrive*.36))*smooth((m.len-a)/Math.max(1,m.len-arrive))
    if(!m.ultra&&!m.string&&!m.air){
     rot+=(-.024*coil+(m.boot?.012:.029)*thrust)*(ta?.72:1)
     dx+=-4*coil+3*thrust;adjust*=1-.018*coil
    }
    for(let h of m.hits){
     let v=a-h.at
     if(v>=-5&&v<=6){
      const push=v<0?-.017*Math.sin(pi*(v+5)/5):.018*Math.sin(pi*v/6)
      rot+=push
      adjust*=1-.013*Math.sin(pi*(v+5)/11)
     }
    }
   }
  }
  if(cast[f.id].fresh&&!f.action&&!f.stun&&!f.jump&&!f.def&&!f.knock&&!f.dash&&!f.land&&!f.grab&&!f.air&&!f.charge&&['idle','walk'].includes(f.mode))adjust/=register36[f.id].size[Math.floor(p/12)]
  if(f.action?.name==='tagIn'||f.action?.move.duo){dx+=arrive(f);rot+=.057*Math.sin(pi*clamp(f.action.t/32,0,1))}
  return {p,dx:dx*f.dir,dy,rot:rot*f.dir,adjust}
 }
 function drawPerson(f,t,shadow=false){
  let {p,dx,dy,rot,adjust}=sample(f),sc=cast[f.id].scale
  if(f.carried){dx=0;dy=0;rot=0;adjust=1}
  const x=f.x+dx,y=-f.y+dy
  if(shadow){
   C.save();C.beginPath();C.rect(x-392,0,784,132);C.clip()
   sprite(f.id,p,x,-y,f.dir,sc,.156*(1-f.y/340),-rot,adjust,0,true);C.restore()
   C.save();C.translate(x,0);C.scale(f.knock?1.52:1,.115)
   glow(0,0,(f.knock?194:173)-f.y*.15,'#040314e3');C.restore()
   if(f.y<2){C.fillStyle='#1008179c';C.beginPath();C.ellipse(x,1,f.knock?204:120,7,0,0,tau);C.fill()}
   return
  }
  if(f.captive&&Math.abs(f.turn42)>.001){
   C.save();C.translate(x,y-128);C.rotate(f.turn42*f.dir);sprite(f.id,p,0,128,f.dir,sc);C.restore();return
  }
  const hidden=f.action?.move.phase?.some(([a,b])=>a<f.action.t&&f.action.t<b)
  sprite(f.id,p,x,y,f.dir,sc,hidden?.23:1,rot,adjust,f.flash>0?f.flash*.095:0)
 }
 function speedRing(x,y,start,arc,r,width,clr,flip=1){
  C.save();C.translate(x,y);C.scale(flip,1)
  C.beginPath();C.arc(0,0,r,start,start+arc,arc<0)
  C.quadraticCurveTo(Math.cos(start+arc*.66)*(r-width*1.4),Math.sin(start+arc*.66)*(r-width*1.4),Math.cos(start+.02)*r,Math.sin(start+.02)*r)
  C.fillStyle=clr;C.fill();C.restore()
 }
 // Plumes, seals, sparks and traveling attacks live on the same world plane as the fighters.
 function moonBlade(x,y,d,t,r=1){
  C.save();C.translate(x,y);C.scale(d*r,r)
  glow(0,0,138,'#bc35f6a6')
  for(let j=0;j<4;j++){
   let a=t*.31+j*1.56
   const dy=21*Math.sin(a)
   line([-171,dy*1.3,-96,dy,-78,dy-12,-61,dy+8,-21,0],j%2?'#ff98e8b8':'#a978ffa9',3)
  }
  for(let j=0;j<3;j++){
   C.save();C.rotate(.22*Math.sin(t*.28))
   C.scale(1-j*.15,1-j*.035)
   C.beginPath();C.moveTo(-47,-112);C.bezierCurveTo(83,-54,81,67,-58,113);C.bezierCurveTo(27,52,22,-65,-47,-112)
   C.fillStyle=['#af2cf3','#ff76ed','#fff7f3'][j];C.fill();C.restore()
  }
  C.save();C.rotate(t*.18)
  for(let j=0;j<6;j++){C.rotate(Math.PI/3);poly([-3,0,-15,24,0,44,6,28],j%2?'#f4a5f4':'#fff7e3')}
  C.restore();glow(0,0,37,'#fffafaee');C.restore()
 }
 function flame(x,y,d,t,power=1){
  C.save();C.translate(x,y);C.scale(d*power,power)
  glow(2,-62,135,'#ff47119c')
  for(let j=0;j<5;j++){
   const k=rnd(j+Math.floor(t/3)*7),h=(48+k*91)*(1-.09*j)
   C.save();C.translate(-j*25,0);C.scale(1,1-.1*j)
   C.beginPath();C.moveTo(-73,0);C.quadraticCurveTo(-36,-21,-55,-h*.91)
   C.lineTo(-19,-h*.68);C.lineTo(-28,-h-20);C.bezierCurveTo(30,-h*.53,49,-40,38,0)
   C.fillStyle=j%2?'#ff621cdc':'#f43014e0';C.fill()
   poly([-42,0,-33,-h*.51,-20,-34,-14,-h*.8,20,-39,26,0],'#ffb42a')
   poly([-34,0,2,-h*.51,1,-22,22,0],'#fff7d1')
   C.restore()
  }
  for(let i=0;i<11;i++){
   const l=13+i%3*6,n=(t*7.4+i*31)%144
   line([-l-n*rnd(i),-n,-l-n*rnd(i)-12,-n+16],i%3?'#ffad38':'#fff5b9',3)
  }
  C.restore()
 }
 function shard(x,y,r,a,c='#a5faff'){
  C.save();C.translate(x,y);C.rotate(a);C.scale(r,r)
  poly([-36,0,-7,-10,46,0,-2,12],'#3485fc','#d6fbff',2)
  poly([-35,0,-9,-9,43,0,0,1],c);poly([-2,-5,46,0,-3,1],white)
  C.restore()
 }
 function rubble(x,y,r,t){
  C.save();C.translate(x,y);C.rotate(t);C.scale(r,r)
  poly([-31,19,-39,-13,-11,-36,26,-28,41,2,20,31,-9,35],'#263032','#99fbd3',3)
  poly([-36,-12,-11,-34,21,-26,1,-6,-12,0],'#c9aa56')
  poly([1,-6,22,-24,39,1,20,25,9,4],'#557268')
  line([-32,16,-11,0,4,12,3,24,20,31],'#35ffb0',3)
  C.restore()
 }
 function classFX(g,f){
  let x=f.x+f.dir*109,a=f.action,m=(a&&a.move),c=cast[f.id]
  if(f.bound){
   const p=clamp(f.bound/7,.16,1)
   C.save();C.translate(f.x,-f.y);C.globalAlpha*=p
   for(let j=-2;j<=2;j++){
    let x=j*38,y=248-49*Math.abs(j)+22*Math.sin(2*j)
    poly([x-37,0,x-46,-y*.53,x+6*j,-y,x+38,-y*.49,x+25,0],'#1f95ef60','#bbfbff',2)
    poly([x-34,0,x-46,-y*.53,x+6*j,-y,x-16,-y*.43],'#a2f5ff91')
   }
   C.restore()
  }
  if(f.id==='ren'&&f.guardWindow){
   glow(x,-227,94,'#44d6ffb4')
   for(let i=0;i<6;i++){let z=i*pi/3+g.tick*.065;shard(x+38*Math.cos(z),-227+38*Math.sin(z),.43,z)}
  }
  if(f.charge){
   let ready=f.charge>=21,r=Math.min(f.charge/21,1),z=f.x+68*f.dir
   glow(z,-212,97+41*r,(ready?'#ffe349':'#25ecc1')+'98')
   for(let j=0;j<9;j++){const a=g.time*.085+tau*j/9,k=110-r*44
    let u=z+k*Math.cos(a),v=-212+k*Math.sin(a)
    poly([u-6,v+2,u,v-11,u+8,v,u,v+11],ready?yellow:'#68ffc2')}
   solid(f.x-82,-379,164,13,ink);solid(f.x-80,-377,r*160,9,ready?yellow:c.col)
  }
  if(a&&a.name!=='range'&&a.t<m.emit&&f.id==='ren'){
   const p=a.t/m.emit,w=f.x+f.dir*89
   glow(w,-221,92*p,'#298effc4')
   for(let j=0;j<6;j++){let t=pi*j/3+a.t*.16,r=102-68*p;shard(w+r*Math.cos(t),-221+r*Math.sin(t),.46,t)}
  }
  if(a&&a.name!=='range'&&a.t<m.emit&&f.id==='tae'){
   let p=clamp((a.t-9)/14,0,1)
   if(p)rubble(f.x+f.dir*96,-29-314*p,1.16*p,a.t*.06)
   if(a.t>7){
    let z=a.target
    orb(z,1,91,16,'#28654591',true);orb(z,1,92,16,c.col,false,4)
    orb(z,1,97-65*p,16-p*8,yellow,false,2)
   }
  }
 }
 function missile(s){
  const t=s.age,d=s.dir,x=s.x,y=-s.y
  if(s.type==='shard'){
   C.save();C.translate(x,y);C.scale(d,1)
   glow(0,0,94,'#5398ffb4')
   for(let j=-1;j<=1;j++)poly([-181,10*j,23,22*j,37,4*j],j?'#51a8ffb0':'#baffff')
   shard(0,0,1.45,0)
   for(let i=0;i<5;i++){let p=(t*5+23*i)%163;shard(-p,-Math.sin(i+2.8)*p*.32,.52-p*.0026,t*.19+i)}
   C.restore();return true
  }
  if(s.type==='ward'){
   let p=clamp(Math.min(s.ttl-t,t)/8,.08,1)
   C.save();C.translate(x,0);C.scale(d*p,p)
   for(let j=-1;j<=1;j++){
    let h=335-Math.abs(j)*77,v=j*32
    poly([v-23,0,v-30,-h+95,v+j*35,-h,v+20,-h*.52,v+24,0],'#2a81ed99','#b6f9ff',3)
    poly([v-16,0,v-30,-h+95,v+j*35,-h,v,-h*.32],'#a6ebffde')
   }
   for(let j=0;j<7;j++){let y=(t*4+47*j)%327;shard(74*Math.sin(j+t*.028),-y,.28+y*.0015,-pi/2+j*.13)}
   C.restore();return true
  }
  if(s.type==='rock'){
   const p=s.age/s.frames
   let z=s.target;orb(z,2,89,15,'#072f21ae',true);orb(z,0,91,15,'#71fac6',false,4);orb(z,0,86*(1-p)+3,13*(1-p)+2,yellow,false,3)
   const arrow=Math.atan2(248-590*(1-2*p),s.target-s.origin)
   C.save();C.translate(x,y);C.rotate(arrow)
   for(let j=-2;j<=2;j++)poly([-110-rnd(t+j)*69,j*21,12,j*16,13,j*9-9],j%2?'#f6da73bf':'#13deacd6')
   C.restore();glow(x,y,127,'#10ffb989')
   rubble(x,y,1.19,t*.24*d)
   for(let k=0;k<5;k++)rubble(x+65*Math.cos(k*1.2+t*.09),y+61*Math.sin(k*1.2+t*.09),.12+.13*rnd(k),t*.06)
   return true
  }
  return false
 }
 // Spell silhouettes and their trails live at the simulated projectile position.
 function orbit33(p,t,k,r=57){
  flare(0,0,r*2.3,r*1.8,p[1],.87)
  C.save();C.rotate(t*.257)
  for(let j=0;j<3;j++){
   C.rotate(tau/3)
   crescent(0,0,r*1.18,-.64,2.76,r*.52,p)
   sweep(0,0,r*.85,-r*.08,r*.73,r*.65,r*.26,p[3])
   glint(r*.76,r*.65,r*.34,p[4],.42)
  }
  orb(0,0,r*.59,r*.59,p[0],true)
  orb(0,0,r*.59,r*.59,p[4],false,2.4)
  C.rotate(-t*.51)
  for(let j=0;j<5;j++){C.rotate(tau/5);poly([0,-r*.54,7,-6,0,4,-7,-6],p[2],p[4],1)}
  C.restore()
  flare(0,0,67,57,p[2],.99);glint(0,0,r*.65,p[4],.13)
 }
 function earth33(p,t,r=1){
  C.save();C.scale(r,r);C.rotate(t*.09)
  const border=[]
  for(let j=0;j<9;j++){
   let a=tau*j/9,l=54+rnd(j+14)*19
   border.push(Math.cos(a)*l,Math.sin(a)*l)
  }
  poly(border,grad(-49,-67,35,45,'#b5a577','#514036','#122829','#061c28'),p[2],4)
  for(let j=0;j<9;j++){
   let x=border[2*j],y=border[2*j+1],u=border[(2*j+2)%18],v=border[(2*j+3)%18]
   poly([x,y,u,v,u*.71,v*.61,5+x*.62,-2+y*.62],j%3===0?'#ce986b':j%3===1?'#765848':'#1b3839','#212424',2)
   line([x,y,5+x*.62,-2+y*.62,x*.35,y*.43],p[j%2?2:3],j%2?2.7:1.5)
  }
  poly([0,-34,32,-3,0,36,-33,1],p[0],p[3],4)
  poly([0,-22,16,0,0,23,-16,0],p[2],p[4],2)
  flare(0,0,39,38,p[2],.79);glint(0,0,17,p[4],.4)
  C.restore()
 }
 function aim33(x,u,p,t){
  C.save();C.translate(x,1)
  orb(0,0,100,19,p[0]+'86',true)
  orb(0,0,100,19,p[2],false,2.6)
  orb(0,0,97-73*u,18-12*u,p[3],false,3)
  for(let i=0;i<8;i++){
   let a=t*.07+i*tau/8,v=Math.cos(a),h=Math.sin(a)
   line([v*90,h*17,v*106,h*21],p[4],3)
  }
  C.restore()
 }
 function charge33(f){
  if(cast[f.id].fresh){
   const a=f.action,v=a.t/a.move.emit
   if(v>1)return
   C.save();C.translate(f.x+f.dir*109,-185);C.scale(f.dir,1);signature(f.id,a.t,v*.58);C.restore();return
  }
  const a=f.action,m=a.move,t=a.t,p=pigment(f.id),k=smooth(t/m.emit),r=t-m.emit
  if(r>12)return
  let x=({mira:143,kai:130,ren:130,tae:126})[f.id],y=({mira:236,kai:41,ren:242,tae:286})[f.id]
  if(f.id==='ren'&&r>5){x=130;y=144}
  if(f.id==='tae'&&r<0)aim33(a.target,0,p,t)
  C.save();C.translate(f.x,f.id==='tae'?-35-251*k:-y);C.scale(f.dir,1);C.translate(x*(.61+.39*k),0)
  if(r<0){
   C.globalAlpha*=.35+.65*k
   flare(0,0,41+105*k,36+94*k,p[1],.95)
   flare(0,0,16+58*k,10+55*k,p[2],.88)
   if(f.id==='mira')orbit33(p,t,0,7+36*k)
   if(f.id==='kai')for(let j=0;j<4;j++)plume(0,26,(41+84*k)*(1+.19*Math.cos(t*.38+j)),27+20*k,-.7-j*.6,p,t+j)
   if(f.id==='ren')for(let j=0;j<5;j++){const v=t*.123+j*tau/5,z=98-49*k;crystal(z*Math.cos(v),z*Math.sin(v),22+25*k,17,v+pi,p)}
   if(f.id==='tae')earth33(p,t-26,.25+.63*k)
   if(!weaker)for(let i=0;i<17;i++){
    const q=1-((i*.27+t*.047)%1),d=(37+q*117)*(1-.4*k),w=i*2.399+t*.071,y=Math.sin(w)*d,x=Math.cos(w)*d
    sweep(x*1.17,y*1.17,x,y,x*.63,y*.63,1+4*(1-q),p[3])
   }
  }else{
   let u=r/12;C.globalAlpha*=1-u
   flare(9,0,148,104,p[2],.77)
   for(let j=0;j<2;j++)orb(5-17*j,0,13+u*30,(j?42:64)+u*79,p[j?3:4],false,5-3*u)
   for(let j=-4;j<=4;j++)sweep(0,j*3,43+u*67,j*18,(124+u*103)*rnd(72+j),j*(19+22*u),6,p[3])
  }
  C.restore()
 }
 function flameDrake33(p,t){
  const b=Math.sin(t*.37)*7
  for(let j=0;j<6;j++){
   const q=j/5
   plume(-4-36*j,22-48*q,143+61*Math.sin(t*.28+j),70-31*q,pi+.21+q*.46,p,t+j*6)
  }
  // Recurved horns, swept-back brow, split jaw and teeth.
  C.save();C.translate(0,-23+b)
  sweep(-211,-116,-129,18,-4,-23,38,p[2])
  sweep(-161,-92,-86,-53,5,-21,11,p[4])
  poly([-147,-89,-69,-60,-105,-91,-54,-74,-20,-42,0,-42,17,-23,53,-12,64,6,43,16,7,11,22,30,54,23,30,47,-25,39,-70,5,-138,27,-96,-13,-168,-23,-95,-36],grad(-81,-63,7,50,p[1],p[2],p[3],p[1]),p[3],3.2)
  poly([-94,-54,-11,-30,18,-6,43,-6,57,4,16,4,-13,10,13,36,-44,20,-81,-4,-51,-4],p[0])
  poly([-62,-36,-19,-27,8,-6,-19,-9],p[3])
  poly([-21,-21,7,-7,-12,-11],p[4])
  poly([12,5,25,7,22,22],p[4]);poly([33,6,45,7,41,16],p[4])
  glint(-7,-13,26,p[4],.32)
  sweep(-177,-66,-95,78,35,38,21,p[3]);sweep(-134,-13,-62,56,26,37,6,p[4])
  C.restore()
  for(let j=0;j<10;j++){
   const q=((j*.15+t*.051)%1)
   sweep(51-204*q,38,38-222*q,30-29*q,16-247*q,37-80*q*rnd(j),4+9*q,p[j%2?2:3])
  }
  sweep(-355,41,-87,44,96,40,11,p[2]);sweep(-232,39,-52,37,96,40,5,p[4])
 }
 function spell33(s){
  const id=({moon:'mira',fissure:'kai',shard:'ren',rock:'tae'})[s.type]
  if(!id)return false
  const p=pigment(id),t=s.age,rock=id==='tae',fire=id==='kai'
  if(rock)aim33(s.target,clamp(t/s.frames,0,1),p,t)
  flare(s.x,1,fire?292:156,fire?39:21,p[2],fire?.9:.53)
  C.save();C.translate(s.x,-s.y);C.scale(s.dir,1)
  if(rock)C.rotate(Math.atan2(248-590*(1-2*t/s.frames),Math.abs(s.target-s.origin)))
  const grow=smooth(Math.min(1,(t+.2)/10)),extent=62+grow*(rock?145:232)
  flare(-26,0,179,114,p[1],.87)
  C.save();C.globalAlpha*=weaker?.5:1
  for(let j=-2;j<=2;j++){
   const v=(j+2)*.25,x=-extent*(.77+.23*Math.cos(t*.14+j)),z=Math.sin(t*.32+v*4.56)*(fire?21:39)
   const y=fire?-v*99:rock?-j*20-47:j*22
   sweep(x,y,-116,z+(fire?-21:0),13,j*11,32-j*j*4,p[1]+'ba')
   sweep(x,y,-96,z+(fire?-18:0),10,j*11,13-j*j*1.8,p[2])
   sweep(x*.8,y*.83,-84,z*.94+(fire?-11:0),5,j*11,4,p[4])
  }
  if(!weaker)for(let j=0;j<29;j++){
   const q=(t*.042+rnd(j+11.2))%1,u=-q*extent-12,v=(rnd(26+j)-(fire?.99:.5))*(38+q*147)-(rock?q*q*73:0)
   C.save();C.globalAlpha*=(1-q)*.92
   if(rock){C.translate(u,v);C.rotate(q*8+j);poly([-10,0,-7,-9,5,-7,11,3,2,8],'#3d3530',p[2],2)}
   else if(id==='ren'&&j%3===0)crystal(u,v,16+q*24,10,q*.8-.4,p)
   else if(j%4===0)glint(u,v,11+12*rnd(j),p[4],j+t*.05)
   else sweep(u-34,v-(fire?17:2),u,v,u+17,v*.89,2+4*rnd(j),p[j%2?2:3])
   C.restore()
  }
  C.restore()
  const sc=.68+.32*smooth(t/5)
  C.scale(sc,sc)
  if(id==='mira'){
   if(!weaker){bolt(-extent,29*Math.cos(.24*t),0,0,Math.floor(t*.47),2.2,p);bolt(-extent*.64,-61,0,0,5+Math.floor(t*.47),1.4,p)}
   orbit33(p,t,0,62)
  }else if(fire)flameDrake33(p,t)
  else if(rock){
   for(let j=0;j<3;j++)crescent(0,0,78,j*tau/3+t*.12,1.85,13,p)
   earth33(p,t)
  }else{
   const e=s.echo?-1:1
   C.scale(1,e)
   for(let j=-1;j<=1;j+=2){
    const z=j*(35+7*Math.sin(t*.32))
    crystal(-98,z,121,31,-j*.18,p,.57)
    sweep(-202,z*2,-138,-z*.53,27,z*.5,6,p[3])
   }
   crystal(-89,0,161,55,0,p,.4)
   glint(53,0,30,p[4],.21)
   C.save();C.translate(-51,0);C.scale(.39,1)
   for(let j=0;j<2;j++)crescent(0,0,68,t*.16+j*pi,2.95,9,p)
   C.restore()
   flare(-9,-1,93,18,p[3],.88)
  }
  C.restore()
  return true
 }
 function ranged(g){
  for(const f of g.f){
   const a=f.action,m=(a&&a.move)
   if(a&&a.name==='range')charge33(f)
   classFX(g,f)
   if(a&&a.name!=='range'&&a.t<m.emit&&(f.id==='mira'||f.id==='kai')){
    const power=a.t/m.emit
    if(f.id==='mira'){
     const x=f.x+f.dir*(20+110*power),y=-187
     glow(x,y,12+101*power,'#e974ffba')
     C.save();C.translate(x,y);C.scale(f.dir,1);C.rotate(.22*a.t)
     for(let j=0;j<6;j++){C.rotate(Math.PI/3);speedRing(0,0,.21,1,31+power*25,10,'#fff7df')}
     C.restore()
    }else{
     const w=m.art==='vent'?a.target:f.x+100*f.dir
     glow(w,0,12+158*power,'#fc430caa')
     for(let j=0;j<9;j++){const r=(1-power)*137+14;line([w+Math.cos(j)*r,0,w+Math.cos(j)*r*.87,-(15+30*rnd(j+Math.floor(g.time/3)))*power],'#ffbd3a',3)}
    }
   }
   if(f.mark&&g.play){
    const x=f.x,y=-f.y-357
    C.save();C.translate(x,y);C.rotate(g.time*.042);glow(0,0,55,'#b411d997')
    for(let j=0;j<4;j++){C.rotate(pi/2);poly([0,-6,9,-18,0,-33,-8,-18],'#ffbdec',ink,1)}
    C.beginPath();C.arc(0,0,39,0,tau*f.mark/188);C.lineWidth=4;C.strokeStyle='#ffc0f2';C.stroke();C.restore()
   }
  }
  for(const s of g.shots){
   if(s.type.startsWith('wave_')){
    C.save();C.translate(s.x,-s.y);C.scale(s.dir,1);signature(s.type.slice(5),s.age,s.echo?.72:1);C.restore();continue
   }
   if(spell33(s))continue
   projection(s);if(missile(s))continue
   let x=s.x,y=-s.y,t=s.age
   if(s.type==='moon'){moonBlade(x,y,s.dir,t,Math.min(1,.36+t/6));continue}
   if(s.type==='fissure'){
    C.save();C.translate(x,0);C.scale(s.dir,1)
    for(let i=0;i<2;i++)line([-209,i*7,-150,-6+i*5,-139,5,-87,-6,-48,4,20,-2],i?'#ffa632':'#fff5ba',5-i*2)
    C.restore();flame(x,0,s.dir,t);continue
   }
   C.save();C.translate(x,0)
   if(s.delay>0){
    const power=1-s.delay/26
    glow(0,-5,140,'#ff472978')
    C.beginPath();C.ellipse(0,1,105,19,0,0,tau);C.lineWidth=5;C.strokeStyle='#ff5124';C.stroke()
    C.beginPath();C.ellipse(0,1,110,22,0,-pi/2,tau*power-pi/2);C.lineWidth=6;C.strokeStyle='#ffe590';C.stroke()
    for(let i=-1;i<=1;i+=2)poly([i*86,-62,i*61,-72,i*87,-23,i*106,-72],'#ffcb54',ink,2)
    for(let i=0;i<16;i++){let u=(t*5+i*26)%90,r=(rnd(i)*2-1)*89
     line([r,-u*.6,r+3,-u*.6-9],'#ffdd6e',3)}
   }else{
    C.scale(1,.36+Math.sin(pi*(t-25)/17)*1.93)
    flame(-8,0,1,t);flame(12,0,-1,t+3,.82)
    poly([-27,0,-15,-98,5,-174,8,-94,30,0],'#fff1b5')
   }
   C.restore()
  }
 }
 // World-space effects. The simulation owns contact time, direction and position.
 // Every stroke has an age, so sparks keep moving through the impact pause.
 const spectrum={
  mira:['#440b86','#a535ff','#ff5cdc','#ffc7ff','#fff6fe'],
  kai:['#8c0d22','#fb2915','#ff7514','#ffe353','#fffcd6'],
  ren:['#122b84','#276af9','#15daff','#92ffff','#f5ffff'],
  tae:['#064239','#08a27c','#1dffbd','#ffcc44','#fffbd7'],
  sora:['#09416d','#028eab','#26f6ff','#bcffff','#fdffff'],
  noa:['#590477','#ba22ee','#ff9e12','#fff063','#fffacd'],
  zin:['#10512f','#0e9a3e','#4bfb4c','#cbff49','#faffd7'],
  ryu:['#440949','#b30c39','#ff3053','#ffad94','#fff2de'],
  block:['#142b86','#175ef7','#2ecaff','#96fff9','#ffffff']
 }
 function pigment(id){
  const s=spectrum[id]
  if(theme===2)return ['#140d1d','#221326','#ee3129','#fff0ca','#fff9ed']
  return theme===1?[s[0],s[1],s[2],id==='kai'||id==='mira'?'#fd84ff':'#5fffff','#ffffff']:s
 }
 function flare(x,y,rx,ry,c,alpha=1,angle=0){
  if(rx<.1||ry<.1||alpha<=0)return
  C.save();C.translate(x,y);if(angle)C.rotate(angle);C.scale(rx,ry)
  C.globalAlpha*=Math.min(1,alpha);C.globalCompositeOperation='lighter'
  const g=C.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,c);g.addColorStop(.24,c+'a1');g.addColorStop(.53,c+'3b');g.addColorStop(1,c+'00')
  solid(-1,-1,2,2,g);C.restore()
 }
 // A tapered brush with independent belly, taper and curvature.
 function sweep(x0,y0,x1,y1,x2,y2,w,col,skew=0){
  const a=Math.atan2(y2-y0,x2-x0)+skew,dx=-Math.sin(a)*w,dy=Math.cos(a)*w
  C.beginPath();C.moveTo(x0,y0)
  C.quadraticCurveTo(x1+dx,y1+dy,x2,y2)
  C.quadraticCurveTo(x1-dx,y1-dy,x0,y0)
  C.fillStyle=col;C.fill()
 }
 function glint(x,y,r,col,theta=0){
  C.save();C.translate(x,y);C.rotate(theta);C.scale(r,r)
  C.beginPath();C.moveTo(0,-1)
  for(let j=0;j<4;j++){C.quadraticCurveTo(.063,-.067,1,0);C.rotate(pi/2)}
  C.fillStyle=col;C.fill();C.restore()
 }
 function bolt(x,y,X,Y,seed,w,p,side=0){
  // Drift is deliberately limited to the interior: endpoints stay anchored.
  const dx=X-x,dy=Y-y,n=side?7:15,k=side?.14:.085
  const pts=[x,y]
  for(let j=1;j<n;j++){
   let t=(j+.7*rnd(seed+j)-.35)/n,a=k*(rnd(seed+j*13.1)-.5)*1.63*(.51+.49*Math.sin(pi*t))
   if(j%4===2)t-=.043
   pts.push(x+t*dx-a*dy,y+t*dy+a*dx)
  }
  pts.push(X,Y)
  C.save();C.lineJoin='round'
  line(pts,p[1]+'60',w*5);line(pts,p[2],w*2.3);line(pts,p[4],w)
  if(!side&&w>=2){
   for(let i of [8,20]){
    const h=i===8?.28:-.21
    const x0=pts[i],y0=pts[i+1]
    bolt(x0,y0,x0+dx*.19-dy*h,y0+dy*.19+dx*h,seed+i,w*.37,p,1)
   }
  }
  C.restore()
 }
 // Tapered, double-edged crescents for kick trails and cutting attacks.
 function crescent(x,y,r,start,arc,w,p,s=1){
  C.save();C.translate(x,y);C.scale(1,s)
  const n=21
  function edge(rad,width,col,from,to){
   let a=[],b=[]
   for(let i=0;i<=n;i++){
    const v=i/n,t=lerp(from,to,v),q=start+arc*t,c=Math.cos(q),d=Math.sin(q)
    const z=width*Math.sin(pi*v)*(.28+.98*v),dist=rad-r*.16*(1-t)*(1-t)
    a.push(c*dist,d*dist);b.unshift(c*(dist-z),d*(dist-z))
   }
   poly(a.concat(b),col)
  }
  edge(r+4,w*1.65,p[1]+'6c',0,1.035)
  edge(r,w,p[2],.045,1);edge(r-2,w*.48,p[4],.19,1.025)
  edge(r+w*.31,3.5,p[3],.31,.98)
  edge(r-w*.96,3,p[3]+'cc',.08,.78)
  C.restore()
 }
 function plume(x,y,len,w,a,p,k){
  C.save();C.translate(x,y);C.rotate(a);C.scale(len/160,w/70)
  const sway=11*Math.sin(k*.57)
  function tongue(fill,sc){
   C.save();C.scale(sc,sc)
   C.beginPath();C.moveTo(-12,0)
   C.bezierCurveTo(13,-52,47,-7,89,-38+sway)
   C.quadraticCurveTo(84,-24,68,-17)
   C.bezierCurveTo(98,-20,116,-3,166,-44-sway)
   C.bezierCurveTo(137,-3,111,-1,88,3)
   C.quadraticCurveTo(93,8,112,7)
   C.bezierCurveTo(81,31,48,8,36,22)
   C.quadraticCurveTo(42,21,61,24)
   C.quadraticCurveTo(4,51,-12,0)
   C.fillStyle=fill;C.fill();C.restore()
  }
  tongue(grad(0,0,167,0,p[2],p[1],p[1]+'49'),1)
  tongue(grad(0,0,140,0,p[3],p[2],p[1]),.82)
  tongue(grad(0,0,114,0,p[4],p[3],p[2]),.59)
  sweep(10,2,54,-21,111,-10,6,p[4])
  C.restore()
 }
 function crystal(x,y,len,w,a,p,s=0){
  C.save();C.translate(x,y);C.rotate(a);C.scale(len,w)
  const h=.29+s*.16
  poly([0,0,h,-.58,1,0,h+.07,.46],grad(0,0,1,0,p[0],p[1],p[2]))
  poly([.02,0,h,-.58,h+.055,-.05],p[2])
  poly([h,-.58,1,0,h+.055,-.05],grad(.23,0,.91,0,p[1],p[3]))
  poly([h+.055,-.05,1,0,h+.07,.46],p[2]+'b0')
  poly([h,-.58,h+.055,-.05,h+.07,.46,h+.024,-.02],p[4])
  poly([.03,0,h,-.58,1,0,h+.015,-.44],p[4])
  poly([.04,0,h+.05,-.09,1,0,h+.07,.02],p[4]);C.restore()
 }
 // Fast spark heads, long-exposure core, then gravity takes over.
 function spray(seed,t,p,count,rad,angle=0,fan=tau,fall=103,hot=0){
  if(t>=1)return
  C.save()
  if(theme!==2)C.globalCompositeOperation='lighter'
  const base=C.globalAlpha
  for(let j=0;j<count;j++){
   const r=seed+5.3*j,l=rnd(r+19),u=clamp((t-.12*rnd(r+2))*(1+.42*rnd(r+4)),0,1)
   if(!u||u>=1)continue
   const q=1-u,a=angle+fan*(rnd(r)-.5),d=rad*(.24+.84*l)*(1-q*q)
   const dx=Math.cos(a),dy=Math.sin(a),x=d*dx,y=d*dy+fall*u*u
   const sz=1+2.7*rnd(r+7),len=(7+52*l)*q*q*(j%4?.92:2.52)
   C.globalAlpha=base*Math.min(1,2.6*q)*(.49+.51*l)
   const vx=dx*len,vy=dy*len+u*u*fall*.17
   poly([x,y,x-vx*.37-dy*sz,y-vy*.37+dx*sz,x-vx,y-vy,x-vx*.32+dy*sz*.6,y-vy*.32-dx*sz*.6],p[2+j%3])
   if(!weaker&&hot&&j%6===1)glint(x,y,sz*(4+7*q),p[3],a+.3)
  }
  C.restore()
 }
 function shock(x,y,r,wide,angle,p,v){
  C.save();C.translate(x,y);C.rotate(angle);C.scale(1,wide)
  for(let i=0;i<3;i++){
   const start=i*tau/3
   for(let j=0;j<2;j++){
    const rings=[],inside=[],q=j?r+8:r
    for(let k=0;k<=15;k++){
     let u=k/15,a=start+(j?.35:0)+u*1.89
     const dx=Math.cos(a),dy=Math.sin(a),w=Math.sin(pi*u)*((j?3:9)*v+.7)
     rings.push(dx*q,dy*q);inside.unshift(dx*(q-w),dy*(q-w))
    }
    poly(rings.concat(inside),j?p[4]+'c2':p[2]+'e8')
   }
  }
  C.restore()
 }
 // Only the boot or glove leaves a trail. Match the arc to the current contact.
 function kinetic(f,front){
  const a=f.action,turn=a.name==='reverse',rapid=a.name==='flurry',punch=a.name==='bolt'
  C.save();C.translate(f.x,-f.y);C.scale(f.dir,1)
  if(!front&&turn&&a.t>5&&a.t<23){
   C.save();C.translate(0,-168);C.scale(1,.255)
   const t=(a.t-5)/18
   C.globalAlpha*=Math.sin(t*pi)*(weaker?.27:.79)
   for(let i=0;i<2;i++){
    C.beginPath();C.arc(0,0,203+i*11,t*5+i*.22,t*5+3.93)
    C.lineWidth=i?4:17;C.strokeStyle=i?'#fff2ac':'#fb68ca';C.stroke()
   }
   C.restore()
  }
  for(const [j,h] of a.move.hits.entries()){
   const dt=a.t-h.at
   if(dt< -4||dt>5)continue
   const t=smooth((dt+4)/5),fade=t*(1-smooth(dt/6)),high=h.y>265,low=h.l==='low'
   const ex=h.x-80*(1-t)+Math.max(0,dt)*4,ey=-h.y
   C.save();C.globalAlpha*=fade*(weaker?.48:1)
   if(!front){
    const sy=ey+(punch?14:low?-65:high?209:turn?75:103),sx=punch?-81:9
    const col=grad(sx,sy,ex,ey,'#cb19fd00',rapid?'#a243ffce':'#ff4bbbd9','#fff49e')
    if(!weaker){
     glow(ex-18,ey,rapid?58:82,'#ff56b9b0')
     if(!punch){
      const tail=high?186:low?-57:123
      const bend=high?152:low?-50:97, trail=rapid?-96:-151
      sweep(trail,ey+bend,4,ey-106,ex,ey,rapid?24:34,grad(trail,ey+bend,ex,ey,'#b620fa00','#b63aff99','#ff88e6'))
      sweep(trail-23,ey+bend+17,0,ey-121,ex,ey,3.8,'#ffb9ee')
      sweep(trail-51,ey+bend+27,-22,ey-102,ex,ey,1.7,'#fff6da')
      sweep(-65,ey+tail,ex*.72,ey+tail*.95,ex,ey,26,grad(-65,ey+tail,ex,ey,'#be34ff00','#de33ff7a','#ff63bbcc'))
      bolt(19,ey+tail*.94,ex,ey,13+j,1.9,pigment(f.id))
     }
    }
    for(let b=0;b<3;b++){
     const offset=b===1?13:b===2?-14:0
     sweep(sx-b*13,sy+offset,(punch?.5:turn?.92:.79)*ex,ey+offset+(punch?-13:low?-42:66),ex,ey+offset,b===0?(rapid?14:23):3,b===0?col:b===1?'#fff0a9':'#ff91dc')
    }
    if(punch&&!weaker)for(let b=0;b<4;b++){
     const yp=ey-39+b*25
     line([-112+b*17,yp,4,yp+8,31,yp-6,57,yp+3,ex-10,ey],b%2?'#ff9edf':'#fff8c2',2.4)
    }
   }else if(!weaker){
    const theta=dt*.25+j*.75
    glint(ex-11,ey,turn?17:rapid?8:13,'#fff4bc',theta)
    for(let z=0;z<(rapid?4:7);z++){
     const r=rnd(z+11*j),x=ex-24-r*122,y=ey+(z%2?1:-1)*(12+39*r+dt*3)
     line([x-7-dt,y+3,x+2,y],z%2?'#fb81ff':'#fff5c5',1.9)
    }
   }
   C.restore()
  }
  C.restore()
 }
 function strokeFX(f,front){
  const a=f.action;if(!a||!a.move.hits.length||a.move.art==='grab')return
  if(a.move.scene)return
  if(a.move.style41)return path41(f,front)
  if(a.move.ink4)return kinetic(f,front)
  const m=a.move,id=f.id,p=pigment(id)
  for(let j=0;j<m.hits.length;j++){
   let h=m.hits[j],dt=a.t-h.at
   const fast=m.string||m.ultra,end=fast&&j===m.hits.length-1
   if(dt< -5||dt>(fast&&!end?4:8))continue
   const lift=h.kind==='launch'||h.kind==='rise',kick=h.leg??(m.boot||id==='mira'&&fast)
   const fall=h.kind==='bounce'||a.name==='axe'||a.name==='slam'
   const big=m.accent||kick||end,span=end?1.24:fast?.87:big?1:.68
   const t=smooth((dt+6)/7),q=smooth(1-Math.max(0,dt)/(fast&&!end?5:9))
   const x=f.x+f.dir*((m.duo?166:h.x)-(1-t)*60),y=-((h.contact??h.y)+(f.jump?f.y:0))
   C.save();C.translate(x,y);C.scale(f.dir*span,span);C.globalAlpha*=t*q*(weaker?.54:1)
   if(!front){
    if(!weaker){
     flare(-45,0,big?195:122,big?101:59,p[1],.55)
     for(let i=0;i<(big?8:4);i++){
      let v=(rnd(i+5.3*j)-.5)*(big?153:87),w=131+rnd(i+17)*246
      sweep(-w-v*dt*.04,v,-81,v*.77,10,v*.21,i%3?2:9,p[i%2?3:2]+'9c')
     }
    }
   }else{
    const endAngle=-.27+dt*.048
    if(h.y<92&&id!=='tae'){
     // Keep the low trail on the deck instead of extending it under the stage.
     C.save();C.translate(-136,4);C.scale(1,.29)
     for(let f=0;f<2;f++)crescent(0,0,161-18*f,2.65,-2.87,42-f*16,p)
     C.restore()
     if(id==='kai')plume(8,0,175,68,-2.96,p,dt)
     if(id==='mira')bolt(-144,10,16,-7,j+4,2,p)
    }else if(id==='mira'&&big||id==='ren'&&h.kind!=='rush'){
     if(fall||!lift&&j%2)C.scale(1,-1)
     const r=id==='mira'?187:141,arc=1.14+1.14*t
     crescent(-r+5,47,r,endAngle+arc,-arc,32,p,.94)
     if(!weaker&&id==='mira'){
      bolt(-161,220,-32,134,j*31+60,1.8,p)
      bolt(-32,134,9,0,j*31+23,2.3,p)
     }
     if(!weaker&&id==='ren')for(let i=0;i<4;i++)crystal(-32-i*26,35+18*i,47-i*3,13,-1+.12*i,p)
    }else{
     C.rotate(fall?.85:lift?-.97:h.y<80?-.04:-.17+.29*(j%2))
     if(id==='kai'){
      C.save();C.scale(-1,1)
      plume(-5,0,168+51*t,72,0,p,dt+j*5)
      if(big&&!weaker)plume(27,-15,120,36,-.18,p,dt+2);C.restore()
     }else if(id==='tae'){
      for(let i=-1;i<=1;i++){
       let yy=i*33
       sweep(-233,yy*1.2,-49,yy-14,44,yy*.81,18,p[i?2:3])
       sweep(-189,yy*1.2,-49,yy-14,39,yy*.81,6,p[4])
      }
     }else{
      for(let i=-1;i<=1;i++){
       let yy=i*23
       if(id==='ren')crystal(-168+31*Math.abs(i),yy,172,18,-.08*i,p)
       else sweep(-163,yy*1.5,-58,yy,14,yy*.6,10,p[i?2:4])
      }
     }
    }
    if(!weaker)flare(0,0,91,65,p[2],.62)
   }
   C.restore()
  }
 }
 function repel(e){
  const p=pigment('block'),t=e.n/e.duration,v=1-t,a=1-v**3
  C.save();C.scale(-1,1);C.globalAlpha*=Math.min(1,1.75*v)
  const r=55+50*a+(e.sharp?33:0)
  flare(5,0,r,r*1.4,p[1],.9*v)
  C.save();C.scale(.44,1)
  const hex=[]
  for(let i=0;i<6;i++)hex.push(r*Math.sin(i*pi/3),r*Math.cos(i*pi/3))
  poly(hex,grad(-r,0,r,0,p[1]+'50',p[2]+'16',p[3]+'9a'),p[2],4)
  if(!weaker){
   C.save();path(hex);C.clip()
   for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
    const x=i*46+(j%2)*23,y=j*40
    line([x,y-26,x+23,y-13,x+23,y+13,x,y+26],p[3]+'68',2)
   }
   C.restore()
  }
  C.restore()
  shock(0,0,r,.49,pi/2,p,v)
  if(e.sharp)shock(0,0,r*(.94+.54*a),.44,pi/2,p,v)
  spray(e.seed,.13+.87*t,p,weaker?9:28,189,-.16,2.83,61,1)
  glint(0,0,65*v,p[4],.04);C.restore()
  if(e.sharp){
   C.save();C.scale(e.d,1);C.globalAlpha*=Math.min(1,v*2)
   word('PERFECT',0,-108-32*t,33,white,D,'center',5);C.restore()
  }
 }
 function contact(id,e){
  if(e.type==='guard'){repel(e);return}
  const p=pigment(id),t=e.n/e.duration,v=1-t,k=e.seed
  const last=e.final||e.endString||e.ko,heavy=e.hard||last
  const chain=e.beat||e.chain,large=heavy||chain>=7
  const scale=(weaker?.57:1)*(last?1.12:chain?.72+.024*chain:heavy?1.06:.75)
  C.save();C.scale(scale,scale)
  const a=e.kind==='launch'||e.kind==='rise'?-.88:e.low?-.42:e.kind==='bounce'?.45:(rnd(k)-.64)*.82
  const life=1-smooth((t-.29)/.71),burst=Math.max(0,1-t*(last?2.6:2.15))
  C.globalAlpha*=life
  if(theme===2){
   impactStyle(.08+.89*t,theme,k,large)
  }else{
   if(!weaker&&t<.64){
    flare(3,-4,184*burst+68,124*burst+48,p[1],.72,a)
    flare(1,0,285*burst+39,17*burst+4,p[3],.9,a)
   }
   const r=23+158*(1-v**4)
   if(theme===1||large&&!last)shock(0,0,r*1.05,theme===1?.85:.65,pi*.5+a+t*.9,p,v)
   if(!weaker&&theme===1){
    C.save();C.rotate(.21+t*1.8)
    for(let i=0;i<12;i++){C.rotate(tau/12);poly([r-11,0,r,5,r+11,0,r,-5],i%2?az:pink)}
    C.restore()
   }
   // Four different silhouettes at contact, starting small and opening outwards.
   if(!weaker){
    const b=.33+.67*(1-v**4)
    for(let j=0;j<(large?7:4);j++){
     let n=j+k,theta=a+(j===3?pi+.12:(j%2?1:-1)*(.13+j*.34+rnd(n)*.29))
     const l=103+113*rnd(n*.37),dist=l*b,dx=Math.cos(theta),dy=Math.sin(theta),w=27+19*rnd(n+27)
     if(id==='mira'){
      bolt(dx*dist*t*.65,dy*dist*t*.65,dx*dist,dy*dist,k+j*16+Math.floor(e.n/5),Math.max(.4,(j%2?2.8:1.7)*v),p)
     }else if(id==='kai'){
      plume(dx*dist*t*.91,dy*dist*t*.91-25*t*t,l*(.44+b*.46)*v,w*1.28*v,theta-.23*t,p,j*7+e.n)
     }else if(id==='ren'){
      crystal(dx*dist*t,dy*dist*t+53*t*t,dist*v,w*v,theta+t*.25,p,rnd(n))
      glint(dx*dist,dy*dist,16*v,p[4],theta)
     }else{
      const start=dist*t*.77
      sweep(dx*start,dy*start,dx*dist*.6-14*dy,dy*dist*.6+14*dx,dx*dist,dy*dist,w*v*.46,p[j%2?2:3])
      rubble(dx*dist,dy*dist+81*t*t,(.19+.27*rnd(n+7))*v,theta+t*4)
     }
    }
   }
   if(burst>0){
    // White-hot frame breaks into a coloured rim. Long axis follows the force.
    C.save();C.rotate(a);C.globalAlpha*=Math.min(1,burst*2.4)
    for(let j=0;j<11;j++){
     const rad=(69+100*rnd(j+k+3))*burst,theta=j*tau/11+.31*rnd(j+k)
     const x=rad*Math.cos(theta),y=rad*Math.sin(theta)
     sweep(-x*.13,-y*.13,x*.19-6,y*.19+4,x,y,16*burst,p[j%2?2:3])
     sweep(-x*.08,-y*.08,x*.19-3,y*.19+2,x*.82,y*.82,8*burst,p[4])
    }
    glint(0,0,104*burst,p[4]);flare(0,0,78,55,p[3],burst*.77)
    C.restore()
   }
  }
  C.restore()
  C.save();C.scale(scale,scale)
  spray(k+51,.098+.902*t,p,weaker?9:large?48:30,large?419:287,a,3.45,e.low?33:126,large)
  if(!weaker)spray(k+124,.09+.91*t,p,large?28:17,large?298:201,a+pi,3.1,88)
  C.restore()
 }
 // Ground light, sliding dust and the three-dimensional fan of a shock front.
 function floorFX(id,e){
  if(weaker)return
  const p=pigment(id),t=e.n/e.duration,v=1-t,z=1-v**4
  const strength=e.type==='final'?1:e.type==='rupture'?.79:e.hard?.6:e.low?.54:.33
  const x=e.x,depth=1-e.y*.0012,r=(90+z*394)*strength
  C.save();C.translate(x,1);C.scale(e.d,1);C.globalAlpha*=v*depth
  flare(0,5,r*1.18,55*strength,p[2],.81)
  flare(0,-9,r*.88,109*strength,p[1],.42)
  if(strength>.4){
   C.save();C.scale(1,.142)
   for(let j=0;j<4;j++){
    C.rotate(pi/2);speedRing(0,0,.08,1.28,r,20*v,p[j%2?2:3])
    speedRing(0,0,.3,1.2,r+7,7*v,p[4])
   }
   C.restore()
   for(let j=0;j<14;j++){
    let k=j+e.seed,a=(rnd(k)>.5?1:-1),d=r*(.31+.76*rnd(k+7))*a,h=9+rnd(k+16)*68
    sweep(d*.32,0,d*.7,-h*.09,d,-h*z*strength,3+rnd(k+10)*9,p[j%2?2:3]+'a0')
   }
  }
  C.restore()
 }
 function residue(id,e){
  // Extended, character-specific finish behind the fighters. No paused overlays.
  const p=pigment(id),t=e.n/e.duration,v=1-t,grow=.08+.92*(1-v**5)
  const size=e.ultra?1:e.ko?.84:.71,seed=e.seed
  C.save();C.translate(e.x,-e.y);C.scale(e.d*size,size)
  const base=e.y/size
  C.globalAlpha*=1-smooth((t-.38)/.62)
  flare(0,0,567,370,p[1],.71*v)
  if(id==='mira'){
   // Fork from the clouds to the contact point, then branch along the deck.
   const k=seed+Math.floor(e.n/5)
   const top=-743*grow
   flare(46,top*.48,172,512,p[2],.83*v,.14)
   for(let j=-1;j<=1;j++){
    const off=j*232+88
    bolt(off*grow,top,0,0,k+j*17,(j?3.2:9)*v,p)
   }
   bolt(0,0,-14,base,k+51,6*v,p)
   for(let d of [-1,1])bolt(0,base,539*grow*d,base-33*grow,k+d*42,4*v,p)
   C.save();C.rotate(-.45+t)
   for(let j=0;j<3;j++){C.rotate(tau/3);crescent(0,0,418*grow,1.7,-1.78,46*v,p,.86)}
   C.restore()
  }else if(id==='kai'){
   for(let j=0;j<11;j++){
    const a=(j-5)*.224-.3+.09*Math.sin(seed+j),z=Math.sin(t*pi)
    const d=(120+240*rnd(seed+j))*t
    plume(d*Math.cos(a),d*Math.sin(a)-138*t*t,(382+201*rnd(j+4))*grow*(1-.67*t),(82+105*rnd(j+8))*v,a-z*.15,p,e.n+6*j)
   }
   for(let j=0;j<5;j++){
    let r=47+j*103*grow
    plume(r,base,(128+192*rnd(j+2))*grow,111*v,-.94-.43*rnd(j),p,e.n+j)
   }
   for(let j=0;j<2;j++)crescent(0,0,414*grow+j*27,2+j*pi,-2.56,55*v,p,.81)
   flare(151,0,451,86,p[2],.7*v)
  }else if(id==='ren'){
   for(let j=0;j<12;j++){
    const a=j*tau/12-.17
    const length=(j%2?224:412)*grow,w=(j%2?30:63)*v
    const dx=Math.cos(a),dy=Math.sin(a),offset=(34+128*t*t)*grow
    const x=dx*offset,y=dy*offset+81*t*t
    if(y+dy*length>base)continue
    crystal(x,y,length,w,a+.105*t,p)
    glint(x+dx*length,y+dy*length,40*v,p[4],.2)
   }
   for(let j=-2;j<=3;j++){
    let x=j*102*grow
    crystal(x,base,(245+147*rnd(j+11))*grow*v**.34,77*v,-pi*.5+j*.216,p)
   }
   C.save();C.scale(1,.97)
   for(let j=0;j<6;j++){
    C.rotate(pi/3)
    let r=372*grow
    line([r*.77,-r*.444,r,0,r*.77,r*.444],p[3]+'ae',4*v)
    glint(r,0,27*v,p[4])
   }
   C.restore()
  }else{
   fracture(p,seed,base,grow,t)
   for(let j=-3;j<=5;j++){
    let delay=(Math.abs(j)*.033),u=clamp((t-delay)*2.1,0,1),b=Math.sin(pi*u)
    if(!b)continue
    let x=j*100*grow,h=(197+260*rnd(j+24))*b
    C.save();C.translate(x,base);C.transform(1,0,j<0?.32:-.35,1,0,0)
    poly([-62,0,-51,-h*.43,-8,-h,18,-h*.37,65,0],grad(0,-h,0,0,p[2]+'25',p[2],p[3]))
    sweep(0,0,0,-h*.44,-8,-h,29,p[4])
    rubble(0,-h*.75,.72*b,u+j)
    C.restore()
   }
   for(let i=-1;i<=1;i++){
    const dy=i*96
    sweep(-311*grow,dy+223*grow,143*grow,dy+28,576*grow,dy-390*grow,53*v,p[i?2:3])
    sweep(-290*grow,dy+213*grow,143*grow,dy+24,566*grow,dy-382*grow,21*v,p[4])
   }
  }
  C.restore()
 }
 function finisher(id,e){
  if(weaker)return
  const p=pigment(id),t=e.n/e.duration,v=1-t,z=1-v**4,r=84+490*z,k=e.seed
  C.save();C.translate(e.x,-e.y);C.scale(e.d,1)
  C.globalAlpha*=Math.min(1,2.5*v)
  if(t<.56){
   C.save();C.globalAlpha*=.85*(1-smooth(t/.56))
   shock(0,0,r,.87,.21+t,p,v)
   flare(0,0,677,17,p[3],.75,-.116)
   flare(0,0,41,412,p[2],.52,.119)
   C.restore()
  }
  for(let j=0;j<24;j++){
   const a=j*2.4+.5*rnd(j+12),b=.25+.75*rnd(j+k),dx=Math.cos(a),dy=Math.sin(a)
   let x=dx*(r+134*t)*b,y=dy*r*b*.86+224*t*t
   if(y>e.y)y=e.y-(y-e.y)*.44
   if(id==='ren')crystal(x,y,96*b*v,32*b*v,a+t*5,p)
   else if(id==='tae')rubble(x,y,(.22+.54*b)*v,a+t*3)
   else if(id==='mira')glint(x,y,(12+33*rnd(j+8))*v,p[j%2?3:4],.12+t*.45)
   else if(j%2===0)plume(x,y,79*b*v,39*v,a-t*1.9,p,e.n+j)
  }
  spray(k,.04+.96*t,p,96,784,-.3,5.87,213,1)
  spray(k+12,t,p,59,585,-.35,3.79,76,1)
  C.restore()
 }
 function landing(e,t){
  const z=1-(1-t)**3,v=1-t,k=e.seed
  C.globalAlpha*=v*.68
  const width=e.large?267:126
  for(let j=0;j<(weaker?4:15);j++){
   let u=rnd(k+j)*2-1,x=u*z*width,h=(13+42*rnd(k+j+22))*Math.sin(t*2.4)
   sweep(x*.22,1,x*.71,-1,x,-h,6+11*rnd(k+j+18),j%3?'#eebc9282':'#fff0d5ae')
   if(j%3===0)poly([x,-h,x+3,-h-6,x+7,-h+1,x+3,-h+3],'#ffe5bd')
  }
 }
 function projection(s){
  if(weaker||s.delay>0||s.type==='ward')return
  const id=({moon:'mira',fissure:'kai',vent:'kai',rock:'tae',shard:'ren'})[s.type]
  if(!id)return
  const p=pigment(id),t=s.age,low=id==='kai',w=low?151:127
  C.save();C.translate(s.x,low?-47:-s.y);C.scale(s.dir,1)
  if(s.type==='rock')C.rotate(Math.atan2(248-590*(1-2*t/s.frames),Math.abs(s.target-s.origin)))
  flare(0,0,w,w*.81,p[1],.86)
  if(s.type==='vent')C.rotate(-pi/2)
  for(let i=0;i<19;i++){
   const q=((t*7+19*i)%212)/212,x=-q*234,y=(rnd(i+5.4)-.5)*(26+98*q)-(low?q*85:0)
   C.save();C.globalAlpha*=1-q
   if(i%4===1)glint(x,y,6+12*rnd(2*i),p[3],.24)
   else sweep(x-88*q,y*.95,x,y,x+48,y*.77,2+i%4,p[i%2?2:3])
   C.restore()
  }
  if(id==='mira')bolt(-176,16,0,0,Math.floor(t*.33)+11,2.4,p)
  if(id==='kai'&&s.type!=='vent')plume(-7,0,166,76,-2.83,p,t)
  C.restore()
 }
 function backdrop(g,power,fin,z,ground){
  if(!power&&!fin)return
  const f=fin?g.f[fin.k]:power,p=pigment(f.id)
  let phase=0,fade=1
  if(fin){
   phase=1-smooth(fin.n/fin.duration)
   fade=phase*(fin.ultra?1:.79)
  }else{
   const a=power.action
   phase=smooth((a.t-a.move.hits.at(-1).at+17)/17)
   fade=smooth(a.t/8)*smooth((a.move.len-a.t)/14)
  }
  if(weaker){solid(-22,-25,1324,776,'#13082a3a');return}
  const e=fin||g.effects.find(e=>e.type==='hit'&&e.k===f.i)
  let x=640+((fin?fin.x:f.x+158*f.dir)-g.camera)*z,y=fin?ground-fin.y*z:386
  const intensity=e?Math.max(0,1-e.n/10):0
  C.save()
  C.globalAlpha=fade
  const shade=C.createRadialGradient(x,y,37,x,y,774)
  shade.addColorStop(0,p[0]+'7c');shade.addColorStop(.58,'#0a061adc');shade.addColorStop(1,'#07051afd')
  solid(-24,-25,1328,778,shade)
  if(!quiet)flare(x,y,648,417,p[1],.12+.22*phase+.13*intensity)
  C.save();C.translate(x,y)
  C.globalAlpha*=.58+.29*phase
  // The speed lines come from outside the stage, leaving the exchange unobscured.
  for(let j=0;j<89;j++){
   const a=j*2.39996,shift=quiet?0:((g.tick*13+317*j)%193)
   const r=322+rnd(j+14)*163+shift-88*phase
   const h=rnd(j+48)**3*(9+22*phase)+2
   const k=r+182+412*rnd(j+43),dx=Math.cos(a),dy=Math.sin(a)*.65
   poly([r*dx,r*dy,k*dx-dy*h,k*dy+dx*h,(k+106)*dx+dy*h,(k+106)*dy-dx*h],j%8===0?p[4]+'a7':j%3?p[2]+'64':p[1]+'70')
  }
  C.restore()
  if(!quiet)for(let j=0;j<32;j++){
   let k=(j*241+g.tick*2.6)%768,r=(j*319+70*Math.sin(j*17+g.tick*.067))%1330
   glint(r,721-k,2+6*rnd(j+16),p[j%2?2:3],g.tick*.063+j)
  }
  C.restore()
 }
 function focusZoom(power,fin){
  if(quiet||weaker)return 0
  if(fin)return (fin.ultra?.053:.025)*(1-smooth(fin.n/23))
  if(!power)return 0
  const a=power.action,t=a.t,release=a.move.hits.at(-1).at
  if(a.missed)return 0
  const impulse=t>release?.027*(1-smooth((t-release)/10)):0
  return impulse+.049*smooth((t-release+17)/17)*(1-smooth((t-release)/11))
 }
 function cutEnergy(f,n,opacity){
  if(weaker)return
  const p=pigment(f.id),k=quiet?21:39-n,t=k/39
  C.save();C.globalAlpha=opacity
  C.beginPath();C.rect(-40,184,1380,352);C.clip()
  const seam=773-(1-opacity)*230
  C.translate(seam,185)
  flare(-93,167,102,347,p[1],.95,.55)
  sweep(-245,378,-112,157,60,-67,38,p[2]+'8d')
  sweep(-222,356,-99,175,9,0,8,p[4])
  if(f.id==='mira'){
   bolt(24,0,-183,355,Math.floor(k/6)*17+3,4,p)
   bolt(-116,188,223,21,Math.floor(k/7)+1,1.9,p)
  }else if(f.id==='kai'){
   for(let j=0;j<6;j++)plume(-184+j*32,350-j*54,165+52*Math.sin(.13*k+j),66,-.61+.32*Math.sin(j),p,k+j*5)
  }else if(f.id==='ren'){
   for(let j=0;j<8;j++){
    const y=335-j*46+7*Math.sin(.23*k+j)
    crystal(-y*.59,y,60+82*rnd(j+9),24+9*rnd(j+1),-.66-.18*Math.sin(j),p)
   }
  }else{
   for(let j=0;j<3;j++){
    sweep(-209+j*42,338,-59+j*42,156,219+j*42,-43,22,p[j===1?3:2])
    sweep(-209+j*42,338,-59+j*42,156,219+j*42,-43,6,p[4])
   }
  }
  spray(41,.04+.83*t,p,62,725,-.51,2.23,96,1)
  C.restore()
  C.save();C.globalAlpha=opacity
  for(let j=0;j<2;j++){
   const x=j?1320-1511*t:-72+1460*t,y=j?537:182
   flare(x,y,319,26,p[2],1)
   glint(x,y,34,p[4])
  }
  C.restore()
 }

 function slipstream(f){
  if(!f.dash||weaker)return
  const d=Math.sign(f.dx)||f.dir,p=pigment(f.id),t=f.dash/13
  C.save();C.translate(f.x,0);C.scale(d,1);C.globalAlpha=.73*Math.sin(t*pi)
  flare(-72,0,159,22,p[2],.84)
  for(let j=0;j<9;j++){
   let h=28+rnd(j+4)*221,w=134+rnd(j+18)*232
   sweep(-w,-h-12*t,-112,-h-7,21,-h,2+5*rnd(j+31),p[2+j%3])
  }
  spray(f.i+11,1-t,p,18,232,pi+.21,.57,47);C.restore()
 }
 function fracture(p,k,base,grow,age){
  C.save();C.translate(0,base);C.scale(1,.2)
  for(let i=0;i<11;i++){
   const a=i*2.39996+.11,r=(298+347*rnd(k+i))*grow
   const arm=[0,0]
   for(let j=1;j<8;j++){
    let d=r*j/7,b=a+.39*(rnd(30*i+j)-.5)
    arm.push(Math.cos(b)*d,Math.sin(b)*d)
   }
   line(arm,'#120e1d',13)
   line(arm,p[i%3?2:3],6*(1-age)+1)
  }
  C.restore()
  for(let j=-3;j<=5;j++){
   const v=clamp((age-.022*Math.abs(j))*1.37,0,1)
   if(!v||v===1)continue
   const h=(82+121*rnd(j+14))*Math.sin(pi*v)
   const x=j*93*grow
   C.save();C.translate(x,base);C.scale(j<0?-1:1,1)
   poly([-52,3,-31,-h*.58,12,-h,71,-h*.82,43,-h*.36,50,1],grad(0,-h,0,0,p[0],'#102023',p[1]),p[2],2)
   poly([-31,-h*.58,12,-h,71,-h*.82,9,-h*.46],grad(-32,0,57,0,p[3],p[2],'#237962'))
   poly([9,-h*.46,71,-h*.82,43,-h*.36,50,1,2,1],'#18262d')
   line([-46,1,-22,-h*.26,-28,-h*.31,9,-h*.46,14,-h*.69,36,-h*.91],p[3],2.6)
   C.restore()
  }
 }
 function fx(g,e){
  let f=e.n/e.duration,v=1-f,k=e.seed
  C.save();C.translate(e.x,-e.y);C.scale(e.d,1)
  if(e.type==='shatter'&&e.shell){splitPrism(e);C.restore();return}
  if(e.type==='quarry'||e.type==='shatter'){
   const frost=e.type==='shatter'
   for(let i=0;i<12;i++){
    const a=rnd(i+k)*tau,sz=(.13+.37*rnd(i*3+k))*v,r=19+(59+153*rnd(i+k*4))*(1-v*v)
    const x=r*Math.cos(a),y=e.y>80?r*Math.sin(a):-(25+147*rnd(i+k))*Math.sin(f*pi)
    if(frost)shard(x,y,sz,a+f)
    else rubble(x,y,sz,a+f*2)
   }
   C.restore();return
  }
  if(e.type==='final'||e.type==='guard'||e.type==='hit'){
   C.restore()
   const id=g.f[e.k].id
   if(e.type==='final')finisher(id,e)
   else{
    C.save();C.translate(e.x,-e.y);C.scale(e.d,1)
    contact(id,e);C.restore()
   }
   return
  }
  if(e.type==='rupture'&&g.f[e.k].id==='tae'){
   C.globalAlpha=v
   for(let j=0;j<16;j++){
    let z=(rnd(j+1)-.5)*573*(1-v**3),rise=-143*rnd(j+11)*Math.sin(pi*f)
    rubble(z,rise,(.13+rnd(j)*.43)*v,j+f*2)
    line([z*.66,0,z*.8,-18,z*.89,0,z,rise],'#74ffd4',3)
   }
   orb(0,0,318*(1-v**3),50*(1-v**3),yellow,false,5)
  }else if(e.type==='rupture'){
   C.globalAlpha=v
   glow(0,-17,174,'#ff6c2999')
   for(let d of [-1,1]){
    C.save();C.scale(d,1)
    for(let i=0;i<11;i++){
     let a=(i+1)*21*(1-v**3),up=-(i%4+1)*31*Math.sin(pi*f)
     poly([a,up,a+13,up+6,a+7,up-14,a-5,up-11],i%2?'#ffe499':'#ed4e2c')
    }
    const r=200*(1-v**3)
    line([0,0,r*.37,-12,r*.48,5,r*.71,0,r*.77,-18,r,-11],'#ffb647',6)
    C.restore()
   }
  }else if(e.type==='sigil'){
   C.globalAlpha=v
   for(let i=0;i<4;i++){C.rotate(pi/2);line([0,0,-10,86,15,94,0,182,12,218],i%2?'#ff96e9':'#fff7f6',5)}
  }else if(e.type==='dust')landing(e,f)
  C.restore()
 }
 function otherBar(g,f,c){
  const neon=theme===1,cl=neon?(f.i?pink:az):paper
  const X=f.i?1280:0,d=f.dir
  C.save();C.translate(X,0);C.scale(d,1)
  if(neon){
   C.shadowBlur=13;C.shadowColor=cl
   poly([16,20,555,20,584,51,560,78,45,78,16,58],'#100e24',cl,2)
   C.shadowBlur=0
   C.save();path([132,30,553,30,574,51,555,68,132,68]);C.clip()
   solid(132,30,441,38,'#211d38')
   solid(132,30,441*f.lag/100,38,'#ef276f')
   solid(132,30,441*f.life/100,38,grad(0,30,0,68,ivory,cl,f.i?'#991485':'#1871c2'))
   for(let j=0;j<30;j++)line([153+j*16,31,143+j*16,70],'#110a2e88',1.8)
   C.restore()
   poly([16,12,139,12,139,101,119,119,16,119],cl)
   C.save();path([21,17,134,17,134,99,116,114,21,114]);C.clip()
   portrait(f.id,18,11,122,105,1,.386);C.restore()
   line([142,84,391,84,403,93,554,93],cl,2)
   for(let j=0;j<2;j++){let x=538-36*j;poly([x-9,101,x+8,101,x+16,110,x+8,120,x-9,120,x-16,110],g.wins[f.i]>j?cl:ink,cl,2)}
  }else{
   brush(35,20,532,57,paper)
   brush(124,26,439,44,'#2a2527')
   if(f.lag>2)brush(124,28,438*f.lag/100,40,'#7a4936')
   if(f.life>0)brush(124,29,438*f.life/100,39,f.i?'#ea4731':'#2bb8a2',28)
   for(let j=0;j<2;j++)orb(535-j*37,103,12,12,g.wins[f.i]>j?vermilion:'#170d15',true),orb(535-j*37,103,12,12,paper,false,2)
   orb(76,68,58,58,vermilion,true)
   C.save();C.beginPath();C.arc(76,68,53,0,tau);C.clip();portrait(f.id,20,12,114,110,1,.39);C.restore()
   brush(145,80,213,43,'#15121a')
  }
  C.restore()
  word(c.eng,X+d*155,120,43,ivory,D,f.i?'right':'left',4)
  word(g.opts.ranked?(g.opts.onlineSeat===f.i?'YOU':'RIVAL'):f.i?(['cpu','director'].includes(g.opts.mode)?'CPU':g.training?'TRAIN':'2P'):'1P',X+d*323,116,26,cl,D,f.i?'left':'right',3)
 }
 function bar(g,f){
  const c=cast[f.id],d=f.dir,X=f.i?W:0
  if(theme)otherBar(g,f,c);else{
  C.save();C.translate(X,0);C.scale(d,1)
  poly([22,22,561,22,592,60,565,86,26,86],ink,ivory,2)
  C.save();path([38,30,551,30,575,60,560,75,37,75]);C.clip()
  solid(30,30,550,48,'#3b2032')
  const span=450
  solid(126,30,span*f.lag/100,48,'#ff5444')
  const l=span*f.life/100
  solid(126,30,l,47,f.life<=24?grad(0,30,0,74,'#fff092','#ff452e','#bb1a41'):grad(0,30,0,76,'#fff6ad','#ffbd37','#fe732f'))
  solid(126,31,l,5,'#fffadf')
  for(let z=1;z<10;z++)line([126+z*45,32,120+z*45,74],'#20152666',2)
  C.restore()
  slash(17,16,109,110,c.col,17,ink,5)
  C.save();path([37,21,139,21,123,121,22,121]);C.clip()
  portrait(f.id,15,19,130,112,1,f.id==='mira'?.39:.45)
  C.restore()
  slash(146,85,216,43,'#0b0917db',-10)
  solid(151,83,175,4,c.col)
  for(let a=0;a<2;a++){let x=532-a*35;poly([x,92,x+11,103,x,114,x-11,103],g.wins[f.i]>a?yellow:ink,ivory,2)}
  C.restore()
  word(c.eng,X+d*155,120,45,ivory,D,f.i?'right':'left',3)
  word(g.opts.ranked?(g.opts.onlineSeat===f.i?'YOU':'RIVAL'):f.i?(['cpu','director'].includes(g.opts.mode)?'CPU':g.training?'TRAIN':'2P'):'1P',X+d*326,116,27,c.col,D,f.i?'left':'right')
  C.save();C.translate(X,0);C.scale(d,1)
  C.restore()
  }
  C.save();C.translate(X,0);C.scale(d,1)
  const full=f.meter===100
  if(theme===2)brush(26,655,367,37,paper)
  if(theme===1){C.shadowColor=f.i?pink:az;C.shadowBlur=12}
  slash(30,658,356,32,ink,13,theme===1?f.i?pink:az:ivory,2)
  C.shadowBlur=0
  C.save();path([45,664,389,664,381,685,37,685]);C.clip()
  solid(36,662,364,25,c.deep+'ba');solid(38,662,352*f.meter/100,25,grad(0,662,0,686,c.lite,c.col,c.deep))
  if(full){let x=g.tick*7%530-70;slash(x,660,37,29,'#ffffffbb',-11)}
  for(let i=1;i<4;i++)line([41+i*87,662,31+i*87,688],ink,4)
  C.restore();C.restore()
  word(full?'MAX':'POWER',X+d*40,649,29,full?yellow:white,D,f.i?'right':'left',4)
  word(Math.floor(f.meter)+'',X+d*390,650,30,white,D,f.i?'left':'right',4)
  if(full)word((touch||g.opts.mode==='director'||g.opts.mode==='cpu'&&f.i)?tr(c.super):(g.opts.mode==='online'?(g.opts.onlineSeat===f.i?'I  ':''):f.i?simple?'6  ':'P  ':'I  ')+tr(c.super),X+d*212,648,23,c.lite,K,'center',4,218)
  const smart=f.id==='mira',p2=f.i
  const which=g.opts.mode==='local'&&f.i
  for(let j=0;j<2;j++){
   const k=j?'t':'y',time=f.cool[k],max=Tide.cooldown[f.id][j]
   let x=p2?1131-144*j:16+144*j,y=139
   const label=Tide.moves[f.id][j?'tactic':'range'].name
   slash(x,y,128,29,'#100d1ecf',7)
   solid(x+2,y+29,124*(1-time/max),3,time?'#e5ccd0':c.col)
   const control=g.opts.mode==='online'?(!touch&&g.opts.onlineSeat===f.i?(j?'T':'Y'):''):touch||g.opts.mode==='director'||f.i&&g.opts.mode!=='local'?'':(which?(j?'7':simple?'4':'6'):(j?'T':'Y'))
   if(control)word(control,x+18,y+23,23,time?'#bbb0c2':yellow,D,'center',1)
   word(label,x+(control?75:66),y+22,18,time?'#bcaebf':ivory,K,'center',1,93)
  }
  if(g.tag)relayBar(g,f.i)
  if(f.called&&(!g.tag||touch&&['조금 더 가까이','기력 부족','재사용 대기','자세를 잡은 뒤 연타'].includes(f.call))&&g.phase==='fight'){
   const w=clamp(f.called/10,0,1);C.save();C.globalAlpha=w
   const left=f.i?1003:47
   if(g.tag)C.translate(0,54)
   slash(left,186,225,41,ink,9);slash(left,186,6,41,c.col,9)
   word(f.call,left+118,216,25,ivory,K,'center',0,197);C.restore()
  }
  if(f.show>0&&f.total>1){
   C.save();C.globalAlpha=clamp(f.show/12,0,1)
   let x=f.i?1136:134,y=302,boost=clamp((f.show-66)/8,0,1)
   if(!weaker&&boost>0&&f.total>=2&&f.total<10){
    const p=pigment(f.id)
    C.save();C.translate(x-10,y-29);C.scale(f.i?-1:1,1);C.globalAlpha*=boost
    flare(0,0,128,47,p[1],.55,-.24)
    sweep(-162,33,-43,-9,138,-37,33,p[1]+'92')
    sweep(-127,39,7,15,127,-36,7,p[3])
    C.restore()
   }
   if(f.total>=10){
    const col=theme===1?az:theme===2?paper:yellow
    C.save();C.translate(x,y-21);C.rotate(-.085)
    glow(0,0,109,c.flare+'a5')
    if(!weaker){
     const p=pigment(f.id)
     C.save();C.globalAlpha*=Math.min(1,f.show/43)
     for(let j=0;j<9;j++){
      const yy=j*12-47
      sweep(-141,yy+13,-34,yy,134+62*rnd(j+51),yy-19,12,p[j%3?2:3])
     }
     spray(23,Math.min(1,(76-f.show)/28),p,33,202,-.31,tau,31,1);C.restore()
    }
    if(theme===2)brush(-110,-61,219,111,vermilion)
    else slash(-124,-52,231,100,ink+'ee',20,col,3)
    word(f.action?.move.duo||f.total>10?'TEAM':'BURST',0,-58,25,col,D,'center',5)
    word(String(f.total),-6,34,103,col,D,'right',4)
    word('HITS',-2,18,51,white,D,'left',5)
    word(f.damage+'   DMG',0,85,32,white,D,'center',6)
    C.restore();C.restore();return
   }
   word(f.total,x-17,y,95+boost*23,yellow,D,'right',9)
   word('HITS',x-6,y-20,51,ivory,D,'left',6)
   word(f.damage+'   DMG',x+4,y+15,26,c.lite,D,'left',4)
   C.restore()
  }
 }
 // Touch play uses one status strip. Charge and cooldown hints live on
 // the touch buttons, so they never cover either fighter.
 function touchHud(g){
  const clock=g.training?'∞':String(Math.ceil(g.remaining/60)).padStart(2,'0')
  slash(592,14,91,57,'#100d1ce8',6,'#e9dcd36b',2)
  word(clock,640,54,g.training?41:47,g.remaining<600?red:white,g.training?S:D,'center')
  word(g.training?'TRAIN':(g.tag?'TAG · ':'')+'R'+g.round,640,92,21,ivory,D,'center',3)
  for(const f of g.f){
   const c=cast[f.id],opposite=!!f.i
   const x=opposite?W:0,dir=opposite?-1:1
   const buddy=g.bench[f.i]
   C.save()
   C.translate(x,0);C.scale(dir,1)
   slash(68,20,491,34,ink+'e5',8,c.col,2)
   C.save()
   path([78,24,562,24,556,50,72,50]);C.clip()
   solid(72,24,490,26,'#382439')
   solid(72,24,490*clamp(f.lag/100,0,1),26,'#c95052')
   solid(72,24,490*clamp(f.life/100,0,1),26,grad(0,24,0,50,c.lite,c.col))
   C.restore()
   slash(30,15,51,52,ink,5,c.lite,2)
   C.save();path([35,17,84,17,79,64,30,64]);C.clip()
   portrait(f.id,30,16,54,50,1,.39)
   C.restore()
   for(let i=0;i<2;i++)orb(550-20*i,70,6,6,g.wins[f.i]>i?yellow:'#382d48',true)
   if(buddy){
    solid(32,106,191,4,'#3a3046')
    solid(32,106,191*clamp(buddy.life/100,0,1),4,cast[buddy.id].col)
   }
   C.restore()
   word(c.eng+(g.opts.ranked&&g.opts.onlineSeat===f.i?'  /  YOU':''),x+dir*93,80,g.opts.ranked?33:27,ivory,D,opposite?'right':'left',4)
   if(buddy){
    const status=buddy.life===0?' · KO':''
    word(cast[buddy.id].eng+status,x+dir*32,101,19,buddy.life?cast[buddy.id].lite:'#bab3c2',D,opposite?'right':'left',3)
   }
   if(f.show>0&&f.total>1){
    const label=f.total+' HITS'
    C.save();C.globalAlpha=clamp(f.show/12,0,1)
    word(label,x+dir*549,100,27,f.total>=10?yellow:c.lite,D,opposite?'left':'right',4)
    C.restore()
   }
  }
  if(g.training){
   // Training controls live in the match menu, alongside the other settings.
   word(tr("연습"),640,116,19,ivory,K,'center',3)
  }
  if(g.phase==='intro'){
   const label=g.age<74?'ROUND '+g.round:'FIGHT'
   word(label,640,157,38,g.age<74?ivory:yellow,D,'center',5)
  }
  if(g.phase==='relay')word('TAG IN',640,157,36,yellow,D,'center',5)
  if(g.phase==='over'){
   const label=g.age<92?(g.finish==='KO'?'K.O.':'TIME UP'):g.winner===-1?'DRAW':cast[g.f[g.winner].id].eng+' WINS'
   word(label,640,157,38,yellow,D,'center',5)
  }
  if(!g.play)return
  const actionable=['조금 더 가까이','기력 부족','재사용 대기','자세를 잡은 뒤 연타']
  const notice=g.f.find(f=>f.called>0&&(g.opts.mode==='online'?f.i===g.opts.onlineSeat:!f.i||g.opts.mode==='local')&&actionable.includes(f.call))
  if(notice)word(notice.call,640,153,23,ivory,K,'center',4)
  const special=g.f.find(f=>f.action?.move.ultra||f.action?.move.duo)
  if(special&&g.f.every(q=>q.y<210))word(special.action.move.name,640,notice?185:153,26,yellow,K,'center',4,420)
 }
 function hud(g){
  if(overlay){touchHud(g);return}
  g.f.forEach(f=>bar(g,f))
  if(theme===2){orb(640,59,60,60,ink,true);orb(640,59,55,55,vermilion,true);orb(640,59,57,57,paper,false,2)}
  else if(theme===1){poly([601,7,679,7,715,59,680,108,600,108,565,59],ink,az,3);line([679,7,715,59,680,108,610,108],pink,3)}
  else poly([575,11,705,11,720,47,699,109,581,109,560,47],ink,ivory,3)
  const clock=g.training?'∞':String(Math.ceil(g.remaining/60)).padStart(2,'0')
  word(clock,640,86,g.training?64:81,g.remaining<600?red:white,g.training?S:D,'center')
  word(g.training?'TRAINING':g.tag?'TAG    /    R'+g.round:'ROUND   '+g.round,640,133,25,ivory,D,'center',5)
  if(g.training){
   const cmds=(g.f[0].lastCmd.filter(c=>g.tick-c.t<175)).map(c=>({flurry:simple?tr("앞+K"):tr("앞+M"),reverse:simple?tr("뒤+K"):tr("뒤+M"),bolt:simple?tr("앞+M"):tr("앞+K")})[c.cmd]||(c.cmd.startsWith('ten')?(simple?'L':'L × 2'):simple&&({k:'M',m:'K',dj:'S+J',dm:'S+N'})[c.cmd]||c.cmd.replace('d','↓+').toUpperCase())).join('   ')
   if(cmds){
    const names=touch?TouchDeck.labels(simple,g.f[0].id):null
    const label=touch?cmds.replace(/QUICKJ/g,'J').replace(/[JKNMLYUIT]/g,k=>names[k==='L'?'auto':k.toLowerCase()]||k):cmds
    word(label,640,635,25,white,S,'center',4,458)
   }
   box('dummy',404,151,234,40,[tr("상대는 대기"),tr("상대는 가드"),tr("상대는 반격")][g.dummy],ivory,false,20)
   box('distance',646,151,223,40,tr("거리   ")+[tr("근접"),tr("중거리"),tr("원거리"),tr("끝과 끝")][g.distance],yellow,false,20)
  }
  if(g.opts.cupRound)word(g.opts.cupRound,640,168,21,yellow,K,'center',4)
  if(g.phase==='relay')word('TAG IN',640,234,74,yellow,D,'center',7)
  if(g.phase==='intro'){
   const a=g.age
   if(a<74)word('1P   /   '+tr(courts[home]),640,509,29,cast[home].lite,K,'center',6)
   titleSplash(a<74?'ROUND  '+g.round:'FIGHT',a<74?a:a-74,a<74?74:34,a<74?ivory:yellow)
  }else if(g.phase==='over'){
   if(g.age<92)titleSplash(g.finish==='KO'?'K.O.':'TIME UP',g.age,92,yellow)
   else titleSplash(g.winner===-1?'DRAW':cast[g.f[g.winner].id].eng+' WINS',g.age-92,65,ivory)
  }
  if(g.cut){
   if(frameHeight>H)solid(0,0,W,frameHeight,'#06051bba')
   C.save();C.translate(0,Math.round((frameHeight-H)*.30));superCut(g);C.restore()
  }
 }
 function titleSplash(t,n,max,col){
  let a=clamp(Math.min(n,max-n)/8,0,1)
  C.save();C.globalAlpha=a
  C.translate(0,Math.round((frameHeight-H)*.22))
  slash(0,280,1290,154,'#08071596',0)
  word(t,640+(n<7?-1:1)*145*(1-a),417,162+(1-a)*58,col,D,'center',11,960);C.restore()
 }
 function superCut(g){
  if(g.cut.duo)return linkCard(g)
  let n=g.cut.left,f=g.f[g.cut.i],c=cast[f.id],a=clamp(Math.min(n,39-n)/6,0,1)
  C.save();C.globalAlpha=a;solid(0,0,W,H,'#06051bdd')
  const y=350;C.translate(640,360);C.rotate(-.066);C.translate(-640,-360)
  solid(-40,184,W+80,352,grad(0,0,1180,0,c.deep,'#190e2c',c.deep))
  for(let i=0;i<88;i++){
   const x=((i*371+18*n)%1720)-295,yy=185+rnd(i)*346
   poly([x,yy,x+40+rnd(i+7)*490,yy,x+315,yy+1+3*rnd(i+8)],i%2?c.col+'88':'#fff5cf3b')
  }
  let off=(1-a)*275+n*1.9
  C.save();path([0,184,786,184,568,536,-60,536]);C.clip()
  portrait(f.id,-off,180,826,356,1,f.id==='mira'?.345:.317)
  C.restore()
  for(let y0 of [182,537])solid(-40,y0,1390,5,c.lite)
  cutEnergy(f,n,a)
  word('SUPER    /    '+c.eng,956+off,319,49,c.lite,D,'center',4)
  word(tr(c.super),955+off,451,119,white,K,'center',11,529)
  C.restore()
 }
// The oncoming fighter owns the clock. Paint this layer behind the fighters,
// in chest-relative world units. No offscreen surfaces, fonts or random state.
// Four ink-and-light familiars. Draw under the active sprite in facing space.
function newSpirit(C,id,age,weak=false){
 if(!(age>0&&age<42))return
 const palette={
  sora:['#031835','#074367','#007894','#00e5df','#99fff2','#ffffff','#ffe655','#e98515'],
  noa:['#250943','#491071','#8824bf','#fa9817','#ffda37','#ffffce','#ff5bd7','#c5a0ff'],
  zin:['#042932','#035142','#008354','#58de31','#ccff5b','#ffffdb','#ffb66f','#bc522b'],
  ryu:['#090824','#222250','#463778','#ff1644','#ff634e','#f6ffff','#ceecff','#6f8db6']
 }[id]
 if(!palette)return
 const [ink,nite,mid,fire,ray,white,gold,bronze]=palette
 const {sin,cos,PI}=Math,phase=age*.28
 const E=v=>{v=v<0?0:v>1?1:v;return v*v*(3-2*v)}
 const birth=E(age/8),fall=E((age-28)/14),strike=E((age-16)/9)*(1-E((age-25)/9)),hit=E(1-Math.abs(age-25)/5)
 function grad(x,y,X,Y,...colors){
  const g=C.createLinearGradient(x,y,X,Y)
  for(let i=0;i<colors.length;i++)g.addColorStop(i/(colors.length-1),colors[i])
  return g
 }
 function trace(bg,fg,w,x,y,...points){
  C.beginPath();C.moveTo(x,y)
  for(let p of points)if(p.length===2)C.lineTo(...p)
   else if(p.length===4)C.quadraticCurveTo(...p)
   else C.bezierCurveTo(...p)
  if(bg){C.closePath();C.fillStyle=bg;C.fill()}
  if(fg){C.strokeStyle=fg;C.lineWidth=w;C.stroke()}
 }
 const F=(color,...p)=>trace(color,null,0,...p),R=(color,...p)=>trace(color,ray,1.8,...p)
 const solid=(color,...p)=>trace(color,ink,2.5,...p),L=(color,w,...p)=>trace(null,color,w,...p)
 function streak(x,y,X,Y,u,v,width,color){
  const a=Math.atan2(v-y,u-x),dx=width*sin(a),dy=-width*cos(a)
  F(color,x,y,[X+dx,Y+dy,u,v],[X-dx,Y-dy,x,y])
 }
 function lens(x,y,rx,ry,k,alpha){
  if(weak)return
  C.save();C.translate(x,y);C.scale(rx,ry);C.globalAlpha*=alpha;C.globalCompositeOperation='lighter'
  const g=C.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,k);g.addColorStop(.29,k+'9d');g.addColorStop(1,k+'00')
  C.fillStyle=g;C.fillRect(-1,-1,2,2);C.restore()
 }
 function spark(x,y,r,a,k=white){
  C.save();C.translate(x,y);C.rotate(a)
  F(k,-r,0,[-.1*r,-.09*r,0,-.89*r],[.08*r,-.1*r,r,0],[.08*r,.1*r,0,.89*r],[-.1*r,.09*r,-r,0])
  C.restore()
 }
 function eye(x,y,k){
  lens(x,y,31,20,k,.69);spark(x,y,8+hit*4,.05)
  if(weak)return
  C.save();C.globalCompositeOperation='lighter'
  streak(x-211,y+18,x-63,y,x+58+hit*91,y-6,2.3+hit*1.6,k+'ab')
  streak(x-89,y-15,x-33,y-5,x+87,y+14,1+hit,white+'ac')
  lens(x,y,86,17,k,.27+.24*hit);C.restore()
 }
 function ring(x,y,w,h,a,k,d,fill=false){
  C.beginPath();C.ellipse(x,y,w,h,a,0,PI*2)
  if(fill){C.fillStyle=k;C.fill()}else{C.lineWidth=d;C.strokeStyle=k;C.stroke()}
 }
 function tail(x,y,q,k,n){
  for(let j=0;j<n;j++){
   const h=y+q*(j/(n-1)-.5)+sin(phase-j)*16,u=x-305-60*cos(phase*.67-j*.57)
   streak(u,h-11,u+115,h+28+sin(j)*30,x,y,11+4*cos(phase-j),grad(u,h,x,y,k+'00',k,white,fire))
   if(!weak)streak(u+29,h-8,u+97,h+18+cos(j)*22,x+16,y-1,3,ray)
  }
 }
 function falcon(){
  const flap=sin(phase-.35)
  // Both wings close ahead of impact. Each feather follows the wrist with a delay.
  function wing(near){
   C.save();C.translate(near?-99:-44,near?-78:-110)
   C.rotate((near?.13:-.12)*flap+(near?.14:-.10)*strike)
   C.scale(near?1:.89,near?-.84:.69)
   R(grad(-95,-162,-120,10,white,fire,nite,ink),
    54,-3,[3,-66,-60,-106,-150,-108],[-199,-116,-261,-163,-319,-168],[-262,-117,-235,-41,-150,-22],[-91,-9,-16,50,54,-3])
   for(let i=7;i>=0;i--){
    const v=i/7,lag=sin(phase-.47*i)
    const x=-329+139*v+lag*14+24*strike,y=-163+158*v+lag*9
    const u=-105+33*v,b=-98+86*v
    const color=grad(x,y,u,b,i%2?white:ray,fire,near?mid:nite,ink)
    solid(color,u+37,b-1,[u-28,b+3,x+65,y+8,x,y],[x+22,y+27,x+52,y+34],[x+33,y+31],[x+112,y+82,u+18,b+40,u+37,b-1])
    F(i%3?nite:ink,x+8,y+7,[x+33,y+14,x+69,y+22],[x+46,y+22],[x+96,y+42,u-31,b+20,u+6,b+16],[x+96,y+56,x+31,y+35,x+8,y+7])
    streak(x,y,x+73,y+25,u+2,b+10,3.6,white)
    if(!weak)for(let j=0;j<3;j++){
     let a=x+71+j*20,c=y+22+j*7
     F(ray,a,c,[a-1,c+7],[a+13,c+14],[a+7,c+1])
    }
   }
   R(grad(20,0,-103,-118,ink,mid,white,ray),39,4,[-30,-18,-49,-118,-176,-119],[-143,-107,-134,-86],[-185,-91],[-132,-70,-143,-47,-92,-38],[-128,-40],[-71,-19,-68,6,-33,9],[-68,11],[2,32,39,4])
   for(let j=0;j<5;j++){
    const a=-156+23*j,h=-105+23*j
    F(j%2?nite:mid,a,h,[a+45,h+2,a+69,h+38],[a+25,h+17,a,h])
    streak(a,h,a+31,h+9,a+83,h+36,3.6,white)
   }
   streak(-197,-134,-65,-129,20,-15,6,white)
   C.restore()
  }
  tail(-76,-84,118,fire,5)
  wing(false)
  // Breast, back and short tail.
  R(grad(-119,-141,-134,-12,fire,nite,mid,ray),
   -338,-91,[-218,-100,-144,-176,-35,-133],[32,-152,82,-137,96,-93],[59,-20,-86,3,-183,-67],[-230,-72,-263,-65,-319,-46],[-300,-64],[-356,-60],[-319,-78])
  for(let j=0;j<4;j++)streak(-361,-81+11*j,-260,-68-j*5,-84,-92,5,j%2?ray:ink)
  F(grad(-136,-112,8,-51,nite,white,ray),-171,-90,[-105,-91,8,-107,72,-119],[59,-62,40,-48,-12,-40],[-2,-52],[-59,-32,-128,-69,-171,-90])
  for(let j=0;j<6;j++){
   let x=-81+j*20,y=-79+13*sin(j*.64)
   F(nite,x-3,y-7,[x+14,y-11,x+19,y-13],[x+9,y+3,x-8,y+4])
   if(!weak)F(mid,x,y+8,[x+10,y+6],[x-5,y+17])
  }
  // Extended foot hooks.
  for(let j=0;j<2;j++){
   C.save();C.translate(j?-61:-97,-62+j*11);C.rotate(-.19*strike+.08*flap+j*.11)
   solid(grad(38,9,32,72,mid,white,ray),-17,9,[24,11,24,37,68,39],[57,53,35,49],[46,57],[1,50,-17,9])
   for(let n=2;n>=0;n--){
    let x=52+9*n,y=44+n*5
    solid(grad(x,y,x+2,y+15,white,gold,bronze),x-9,y-3,[x+8,y+7,x+18,y-10],[x+32,y-16,x+39,y-9],[x+23,y+13,x-3,y+12,x-9,y-3])
    solid(ink,x+28,y-13,[x+43,y-26,x+49,y+2],[x+44,y-6,x+31,y-5])
    streak(x+28,y-13,x+44,y-21,x+48,y,3,white)
   }
   C.restore()
  }
  wing(true)
  // White hood, black malar bars and hooked golden bill.
  C.save();C.translate(26,-120);C.rotate(-.12*(1-strike)+.045*flap);C.translate(-26,120)
  R(grad(6,-196,28,-35,white,ray,fire,mid),
   -116,-123,[-49,-124,-47,-182,25,-182],[89,-185,126,-163,124,-122],[107,-81,68,-71,33,-55],[44,-74],[2,-53,-44,-41],[-18,-64],[-67,-49,-128,-72],[-73,-85],[-97,-89,-129,-100],[-79,-106])
  F(white,-90,-133,[-41,-144,-29,-186,48,-176],[100,-170,116,-142,123,-128],[78,-146,50,-135,22,-116],[-35,-89,-34,-86,-92,-78],[-36,-94,-30,-117,-8,-134],[-48,-117])
  F(ink,-67,-149,[25,-157,37,-113,123,-139],[116,-117,79,-106,84,-75],[58,-75,42,-103,17,-103],[14,-91,-1,-77,-38,-69],[-10,-93,0,-122],[25,-115],[-3,-127,-34,-126,-67,-149])
  F(nite,-148,-103,[-36,-118,-11,-149,34,-150],[-16,-117,-65,-96,-148,-103])
  F(ink,-63,-176,[58,-197,111,-172,122,-139],[93,-144,54,-150,32,-152],[52,-157],[-3,-167,-22,-162,-79,-146],[-27,-169])
  streak(-84,-164,35,-215,116,-149,7,fire)
  F(gold,27,-145,[60,-130,96,-136],[68,-111,27,-145])
  F(white,46,-141,[59,-136,83,-134],[63,-118,46,-141])
  solid(grad(82,-132,128,-82,bronze,white,gold,bronze),90,-132,[129,-150,169,-132,153,-80],[147,-105,103,-94,83,-114],[107,-112])
  F(ink,99,-130,[114,-127,132,-131],[119,-117,99,-130])
  solid(gold,85,-108,[106,-102,128,-98],[126,-87,94,-82,77,-92])
  F(white,126,-133,[150,-127,154,-100],[144,-115,126,-133])
  streak(-108,-56,-17,-50,6,-102,5,white)
  streak(-151,-117,-125,-103,12,-153,4,fire)
  F(ink,60,-149,[70,-140,97,-138],[88,-132,66,-136,60,-149])
  F(ray,-25,-82,[7,-97,8,-105],[-11,-86,-25,-82])
  for(let i=0;i<3;i++){
   let xx=-46+i*22
   F(mid,xx,-30,[xx+25,-55,xx+39,-78],[xx+17,-62,xx,-30])
   streak(xx,-39,xx+14,-54,xx+40,-84,3,white)
  }
  eye(70,-131,gold)
  C.restore()
 }
 function cobra(){
  const wave=sin(phase),rise=sin(phase-.94)
  tail(-111,-48,167,mid,4)
  C.save();C.translate(-221,-71);C.rotate(.09*rise);C.scale(1,.88+.07*wave)
  // Recurving tail and double helix of belly scales.
  R(grad(-150,-43,-27,107,mid,fire,ray,white),
   -220,114,[-117,98,-208,-113,-79,-128],[-10,-140,39,-71,62,-38],[44,-13,15,-4],[-14,-62,-45,-112,-96,-83],[-160,-39,-102,134,-220,114])
  F(nite,-206,111,[-119,89,-184,-99,-73,-115],[-27,-121,22,-85,41,-54],[-13,-103,-49,-99,-57,-96],[-172,-100,-95,96,-206,111])
  for(let k=0;k<6;k++){
   const a=-2.66+k*.304,x=-86+76*cos(a),y=-16+87*sin(a)
   F(fire,x,y,[x+8,y+10],[x+22,y+1],[x+12,y-10])
  }
  R(grad(-71,-48,-17,119,nite,mid,fire,ray),
   -197,-58,[-125,-46,-88,90,-2,68],[55,49,1,-62,65,-65],[137,-65,154,24,95,84],[54,133,-60,140,-108,48],[-138,-11,-158,-33,-197,-58])
  F(ink,-183,-50,[-99,-5,-117,102,-13,107],[58,109,91,55,97,-34],[36,-8,65,76,8,81],[-86,90,-109,-20,-183,-50])
  for(let i=0;i<9;i++){
   const x=[72,60,40,15,-11,-36,-64,-85,-102][i],y=[43,69,85,96,98,95,83,67,43][i],t=i*.25+.42
   const w=.28*sin(t*3)
   C.save();C.translate(x,y);C.rotate(t-PI/2+w)
   F(i%2?ray:gold,0,-10,[9,1],[0,11],[-12,1])
   F(nite,0,-6,[5,1],[-2,8],[-8,0])
   C.restore()
  }
  streak(-111,32,-16,213,94,57,5,white)
  C.restore()
  // Hood expands laterally just before the fangs reach the target.
  C.save();C.translate(-9,-112);C.rotate(.056*rise);C.scale(.92+.11*strike+.04*wave,.937+.05*strike);C.translate(9,112)
  const hood=grad(-181,-131,37,-6,ray,fire,mid,ink)
  R(hood,-184,-81,[-231,-139,-188,-218,-93,-224],[-8,-236,76,-211,120,-144],[137,-81,45,-23,-14,-4],[-56,18,-109,59,-186,37],[-124,23,-113,4,-132,-26],[-149,-51,-165,-56,-184,-81])
  F(ink,-199,-134,[-197,-221,-78,-240,11,-200],[-95,-191,-114,-172,-108,-140],[-94,-94,-55,-92,-49,-37],[-76,-18,-127,32,-161,34],[-91,4,-132,-48,-159,-72],[-194,-99,-199,-134])
  for(let j=0;j<12;j++){
   const t=PI*(.19+.119*j),x=-74+127*cos(-t),y=-135+83*sin(-t)
   streak(x,y,x*.95-5,y*.88-11,x*.85-12,y*.72-41,5,j%2?ray:fire)
  }
  F(grad(-107,-198,-72,-52,ray,fire,bronze,mid),-168,-158,[-106,-209,-51,-198,32,-175],[-29,-146,-57,-130,-25,-83],[-44,-52,-89,7,-146,29],[-84,-11,-105,-32,-157,-81],[-184,-102,-193,-135,-168,-158])
  F(nite,-177,-139,[-124,-195,-100,-178,-44,-183],[-90,-158,-104,-123,-60,-93],[-40,-78,-85,-29,-103,-21],[-98,-47,-129,-62,-156,-89],[-178,-107,-183,-125,-177,-139])
  // The hood's ocellus is a stylised sun disk.
  C.save();C.translate(-132,-127);C.rotate(-.53)
  for(let j=0;j<11;j++){
   C.rotate(PI*2/11)
   F(j%2?ray:gold,-4,-28,[0,-47],[6,-27])
  }
  ring(0,0,31,32,0,fire,0,true);ring(0,0,27,28,0,ray,2.3)
  ring(0,0,22,23,0,nite,0,true)
  F(ray,-18,0,[0,-18,18,0],[0,19,-18,0]);F(ink,-4,-7,[0,-16],[6,0],[0,15])
  spark(3,1,8,.04)
  C.restore()
  F(grad(-36,-151,46,-32,white,ray,fire,mid),-61,-151,[24,-219,146,-156,79,-77],[55,-38,3,-3,-85,14],[-15,-38,-38,-97,-61,-151])
  for(let j=0;j<7;j++){
   const v=j/6,y=-101+108*v,x=-32+9*sin(5*v)-37*v**3,U=111-86*v*v
   streak(x,y,x+U*.45,y-2+v*16,x+U,y-31,7,ink)
   if(!weak)streak(x,y+1,x+U*.45,y+6+v*16,x+U-3,y-24,3,white)
  }
  L(white,2,-202,-148,[-181,-231,-1,-257,81,-176])
  C.restore()
  // The lower jaw moves independently, keeping the palate and tongue inside.
  C.save();C.translate(-31+31*strike,5*wave);C.rotate(-.056*rise)
  const open=.78+.16*wave+.13*strike
  F(ink,4,-128,[76,-165,141,-124],[126,-111,74,-74,137,-34],[107,-14,73,-15,27,-51],[17,-66,-2,-105,4,-128])
  C.save();C.translate(21,-86);C.rotate(.21*open);C.translate(-21,86)
  solid(grad(49,-82,112,-14,mid,gold,fire,ray),23,-98,[44,-65,100,-54,136,-64],[141,-43,108,-33,74,-41],[49,-45,11,-69,23,-98])
  F(ink,32,-88,[59,-71,78,-53,123,-57],[70,-37,38,-68,32,-88])
  for(let j=0;j<4;j++){
   let x=84+j*12,y=-49-2*j
   F(white,x-5,y,[x,y-12],[x+5,y])
  }
  F(gold,50,-77,[97,-56,140,-99,178,-78],[190,-77,202,-86,222,-97],[197,-69,175,-70],[198,-68,212,-55],[185,-65,161,-59,144,-66],[102,-70,60,-44,50,-77])
  streak(60,-71,134,-75,172,-73,3,white)
  C.restore()
  F(mid,-54,-151,[4,-185,92,-191,125,-149],[159,-147,152,-117,130,-112],[-21,-60,-54,-151])
  solid(grad(113,-120,121,-61,white,white,ray),109,-125,[106,-90,135,-62],[126,-93,138,-125])
  F(fire,112,-114,[115,-89,130,-73],[122,-104,123,-120])
  R(grad(14,-194,26,-82,white,ray,fire,ink),-86,-143,[-42,-207,62,-200,104,-164],[115,-153,133,-157,151,-145],[178,-132,152,-108,129,-111],[66,-116,46,-93,16,-81],[-7,-89,-58,-97,-86,-143])
  F(ink,-59,-164,[33,-180,48,-131,105,-139],[73,-122,43,-113,13,-99],[-8,-92,-24,-108,-59,-164])
  F(mid,-63,-154,[0,-152,-11,-119,30,-117],[7,-116,-25,-119,-63,-154])
  for(let j=0;j<5;j++){
   let x=-44+18*j,y=-163-11*sin(j*.88)
   F(nite,x-8,y,[x+2,y-9],[x+20,y],[x+8,y+9])
   streak(x-6,y,x+6,y-5,x+17,y,3,white)
  }
  F(ray,5,-151,[36,-145,60,-133],[30,-117,5,-151])
  F(white,20,-142,[37,-142,55,-134],[39,-126,20,-142])
  F(ink,37,-144,[43,-136],[40,-126],[36,-136])
  F(ink,104,-152,[120,-165,150,-149],[129,-135,104,-152])
  F(nite,132,-135,[153,-143,154,-131],[140,-134,132,-125])
  solid(grad(64,-111,89,-46,white,white,ray),42,-99,[53,-79,64,-53,101,-40],[77,-72,91,-100,83,-111])
  streak(52,-95,56,-76,91,-49,6,bronze)
  for(let i=0;i<3;i++)F(white,85+10*i,-114,[91+10*i,-104],[96+10*i,-115])
  F(white,-11,-89,[32,-101,117,-125,151,-117],[135,-110,88,-118,68,-101],[26,-78,4,-79,-11,-89])
  eye(41,-134,ray)
  C.restore()
 }
 function bull(){
  const gallop=sin(phase+.73)
  tail(-94,-63,177,fire,6)
  // Arched shoulders, massive neck and tucked cloven hooves.
  R(grad(-218,-181,-224,-13,ray,mid,nite,ink),
   -408,-113,[-256,-112,-279,-190,-156,-204],[-80,-220,-52,-126,42,-144],[94,-149,75,-73,23,-39],[-10,-5,-142,32,-238,-25],[-276,-41,-345,-31,-371,-25],[-327,-61,-310,-65],[-401,-56],[-338,-82])
  F(nite,-369,-97,[-232,-116,-248,-174,-172,-178],[-203,-163,-229,-107,-189,-59],[-217,-79,-258,-72,-301,-64],[-277,-92])
  F(ink,-297,-95,[-195,-157,-230,-194,-154,-202],[-176,-190,-219,-111,-174,-56],[-180,-81,-175,-87],[-152,-33,-98,-30,-60,-29],[-116,7,-186,-6,-200,-68],[-224,-130,-276,-86,-297,-95])
  streak(-338,-104,-194,-126,-160,-211,6,white)
  F(ray,-215,-149,[-184,-191,-145,-181,-105,-165],[-146,-210,-191,-198,-215,-149])
  for(let n=1;n>=0;n--){
   C.save();C.translate(n?-85:-209,n?-76:-84);C.rotate(.1+(n?.25:-.24)*gallop-.12*strike)
   R(grad(-90,-61,-128,113,fire,mid,ink),-98,-53,[-13,-103,36,-8,11,40],[16,61,78,51,97,77],[99,88,91,100],[64,118,23,100,-11,92],[-38,82,-35,59,-54,40],[-95,-3,-50,-27,-98,-53])
   F(nite,-69,-54,[1,-48,17,-1,-15,51],[-30,34,-63,13,-60,-9],[-47,-19,-69,-54])
   F(ink,-43,-44,[1,-37,-13,-1,-11,13],[-44,-10,-43,-44])
   F(fire,-64,-43,[-23,-49,-19,-84,12,-97],[-16,-71,-4,-41,-35,-29],[-49,-32])
   F(ink,-16,-27,[33,-3,16,51,43,52],[3,36,-11,7,-16,-27])
   streak(-35,-51,-21,-57,12,-108,6,ray)
   streak(-65,-8,-28,55,34,73,7,ray)
   streak(-65,-8,-32,51,32,68,3,white)
   streak(-81,-59,-20,-55,-4,-16,6,white)
   F(gold,13,39,[12,54,56,60,76,62],[53,62,12,58,13,39])
   F(mid,16,45,[26,62,48,55,73,65],[56,75,38,71,35,67])
   L(gold,2.3,20,57,[31,74,46,69,68,74])
   solid(grad(62,65,97,115,bronze,ray,white,fire),72,66,[104,61,147,77,143,119],[81,116,58,100],[55,72,72,66])
   F(nite,70,75,[122,91,143,116],[106,104,87,106])
   streak(-62,22,-4,109,73,100,5,white)
   C.restore()
  }
  // Far horn sweeps over the brow.
  C.save();C.translate(-5,10*Math.sin(phase+.29)+15*strike);C.rotate(.018+.044*strike)
  const copper=grad(83,-193,177,-81,white,gold,bronze,gold)
  solid(copper,40,-123,[79,-191,148,-115,190,-213],[205,-124,113,-88,81,-78],[46,-94])
  F(ink,66,-129,[168,-113,190,-209],[197,-150,127,-110,92,-102])
  streak(95,-137,170,-128,186,-209,6,white)
  R(grad(-18,-198,54,-22,ray,mid,nite,ink),-144,-118,[-102,-199,36,-193,71,-133],[125,-113,121,-84,153,-67],[187,-43,142,-1,104,-10],[61,-20,20,-13,-2,-22],[-34,-11,-73,-22,-86,-43],[-185,-27,-160,-99,-165,-111])
  F(ink,-130,-93,[-110,-157,-89,-144,-46,-156],[-60,-145,-75,-115,-49,-88],[-45,-111,-27,-170,32,-145],[12,-118,-20,-87,-18,-71],[5,-94,29,-82,65,-118],[56,-63,8,-58,-29,-45],[-66,-39,-93,-23,-115,-39],[-62,-55,-49,-59,-48,-66],[-83,-51,-125,-65,-130,-93])
  // Crest and folded ear.
  F(grad(-184,-157,13,-157,fire,ray,white),-197,-175,[-65,-126,-99,-211,-12,-193],[-43,-184,-31,-169,-5,-168],[-2,-184,12,-191,37,-197],[21,-151,80,-171,73,-129],[40,-131,19,-135,13,-118],[-11,-132,-31,-143,-53,-128],[-97,-111,-132,-121,-197,-175])
  F(ink,-111,-143,[-62,-130,-35,-181,12,-144],[-38,-153,-38,-122,-111,-143])
  solid(grad(-218,-112,-27,-78,fire,mid,nite),-25,-102,[-82,-144,-162,-118,-214,-134],[-186,-94,-138,-61,-65,-74])
  F(ink,-187,-122,[-122,-113,-89,-129,-42,-99],[-82,-76,-149,-92,-187,-122])
  streak(-187,-122,-124,-76,-42,-99,6,ray)
  // Near horn arcs nearly across the full shoulder.
  solid(grad(-165,-256,-128,-93,gold,white,gold,bronze,'#71211a'),-12,-107,[-63,-170,-185,-119,-194,-260],[-218,-214,-221,-124,-118,-104],[-73,-90,-54,-71,-20,-78])
  F(bronze,-195,-243,[-184,-148,-103,-166,-28,-127],[-162,-161,-177,-121,-195,-243])
  F(ink,-198,-239,[-214,-124,-94,-109,-40,-96],[-169,-103,-214,-152,-198,-239])
  F(white,-171,-170,[-138,-135,-56,-110,-28,-121],[-132,-139,-135,-165,-171,-170])
  streak(-193,-248,-194,-165,-122,-154,5,white)
  for(let j=0;j<4;j++){
   const x=-54+11*j,y=-134+6*j
   streak(x,y,x-21,y+18,x-15,y+37,4,bronze)
  }
  // Brow, glowing eye, cheek facets, nostril and heavy nose-ring.
  F(grad(44,-147,70,-57,ray,fire,mid),-3,-135,[85,-152,95,-94,135,-78],[112,-58,103,-53],[67,-54,65,-72,32,-70],[14,-72,3,-69,-40,-44],[-8,-83,17,-66,45,-103])
  F(ink,14,-129,[44,-114,81,-109,92,-103],[80,-80,40,-89,16,-69],[21,-82,21,-87,29,-94],[17,-112])
  F(white,0,-145,[72,-133,85,-104],[47,-130,0,-145])
  F(gold,26,-118,[68,-101,78,-100],[54,-82,26,-118])
  F(white,40,-113,[58,-104,73,-100],[56,-92,40,-113])
  streak(-94,-51,-7,-46,39,-85,5,fire)
  streak(-127,-46,-67,-56,-63,-79,4,ray)
  F(gold,-85,-39,[-59,-60,-22,-42,9,-60],[-49,-41,-85,-39])
  F(ink,72,-135,[90,-126,97,-115,101,-99],[101,-79,110,-76,120,-74],[88,-68,93,-117,72,-135])
  F(ink,-29,-51,[29,-56,66,-89,100,-66],[90,-60,65,-40,75,-31],[18,-38,-29,-51])
  solid(grad(131,-83,108,-6,ray,fire,nite),61,-52,[85,-71,95,-66,118,-79],[142,-96,169,-72,168,-45],[157,-10,119,-12,96,-18],[75,-19,49,-35,61,-52])
  F(ink,88,-41,[92,-64,114,-68,125,-62],[115,-50,101,-37,88,-41])
  F(ink,145,-72,[156,-65,167,-63,162,-46],[151,-55,146,-46,145,-72])
  streak(69,-44,91,-81,127,-64,6,white)
  F(ink,75,-19,[99,-24,147,-13],[109,5,75,-19])
  L(ink,13,150,-55,[191,-17,129,20,111,-5],[95,-19,99,-30,107,-46])
  L(gold,8,150,-55,[191,-17,129,20,111,-5],[95,-19,99,-30,107,-46])
  L(white,3,151,-55,[179,-27,148,-6])
  spark(153,-11,16,.32);eye(59,-100,ray)
  C.restore()
 }
 function wolf(){
  const run=sin(phase),open=.1+.16*strike+.054*run
  // Speed-etched mane, trailing segmented scarf and raked armor fins.
  tail(-63,-78,174,fire,7)
  for(let i=0;i<5;i++){
   const y=-154+i*42+17*sin(phase-i),x=-404+14*i
   const bend=32*cos(phase-i*.54)
   F(grad(x,y,-93,-69,mid+'00',fire,ray,mid),-51,-98,[x+121,y+41+bend,x+70,y-43,x,y],[x+91,y-15,x+164,y+99+bend,-49,-35])
   streak(x-13,y+4,x+107,y+bend,-66,-78,5,i%2?gold:fire)
  }
  const steel=grad(-177,-198,-85,-42,white,gold,bronze,mid,nite)
  solid(steel,-337,-112,[-217,-124,-221,-170,-116,-176],[-21,-191,43,-129,36,-72],[-117,26,-233,-21,-303,-3],[-274,-24],[-359,-17],[-240,-88])
  for(let j=0;j<6;j++){
   const x=-308+15*j,y=-186+j*47+10*sin(phase-j*.54)
   const b=-102+12*j,h=-125+18*j
   solid(grad(x,y,b,h,white,bronze,nite,ink),x-15,y-10,[x+75,y+26,b-53,h-31,b,h-9],[b+51,h-5],[b+15,h+11],[b-81,h+23],[x+61,y+35])
   F(nite,x+7,y+1,[b-80,h-6],[b+15,h-8],[b-100,h+11])
   streak(x-33,y-19,x+53,y+19,b+16,h,5,fire)
   streak(x+16,y+13,b-98,h-16,b,h+2,2.5,white)
  }
  C.save();C.translate(-12+23*strike,10*run);C.rotate(-.07+.09*strike)
  // Triangular ear pair, neck plates and lower jaw.
  solid(grad(46,-238,36,-147,white,bronze,mid),10,-131,[-41,-244],[12,-222],[63,-159],[56,-134])
  F(nite,-34,-234,[12,-211],[43,-153],[19,-151])
  R(grad(-79,-173,-42,-45,mid,nite,ink),-221,-103,[-99,-117,-88,-196,25,-173],[92,-166,64,-127,148,-126],[110,-51,92,-19,40,-36],[2,-46,-26,-12,-107,5],[-74,-21],[-153,-16],[-122,-49],[-234,-56],[-163,-83])
  F(fire,-158,-95,[-59,-130,3,-187,70,-147],[11,-146,-51,-96,-60,-69],[-45,-73],[-139,-34],[-115,-54],[-182,-59],[-105,-81])
  F(ink,13,-112,[94,-114,154,-104],[102,-72,142,-61],[45,-28,12,-47,13,-112])
  C.save();C.translate(27,-70);C.rotate(open);C.translate(-27,70)
  F(fire,42,-88,[84,-68,126,-72,149,-78],[103,-48,48,-59,42,-88])
  solid(grad(120,-74,83,-29,white,gold,bronze,nite),-20,-62,[25,-77,54,-69,86,-60],[127,-60],[146,-72],[176,-65],[162,-44],[124,-37],[70,-35],[37,-25],[9,-31])
  F(nite,14,-62,[48,-48],[84,-41],[45,-39],[32,-35])
  F(mid,86,-51,[151,-57],[158,-50],[101,-43])
  F(white,85,-60,[147,-69],[120,-57])
  solid(white,142,-67,[159,-95],[157,-66])
  for(let i=0;i<4;i++){const x=81+14*i;F(white,x,-60,[x+7,-73],[x+11,-62])}
  C.restore()
  // Silver face mask broken by crimson circuitry.
  solid(grad(21,-192,27,-67,gold,white,bronze,mid),-119,-128,[-43,-160,25,-206,71,-160],[101,-131],[158,-130],[184,-145],[199,-129],[180,-96],[144,-84],[86,-87],[72,-81],[1,-52],[-64,-57],[-46,-74],[-111,-70],[-55,-98])
  F(nite,-51,-143,[39,-160],[69,-154],[94,-128],[178,-124],[159,-99],[103,-96],[59,-109],[33,-102],[64,-96],[-19,-71],[13,-99],[-46,-94],[11,-118])
  F(ink,159,-134,[186,-146],[197,-133],[178,-112],[166,-110])
  F(white,163,-128,[184,-141],[191,-135],[177,-134])
  F(gold,99,-120,[158,-116],[160,-103],[124,-108])
  F(white,-71,-148,[13,-172,65,-165,88,-131],[44,-146],[58,-143],[12,-147])
  F(fire,-39,-158,[27,-160],[66,-131],[90,-131],[85,-118],[132,-113],[98,-111],[82,-115],[74,-108],[50,-116],[14,-99],[30,-119],[-87,-120],[2,-139])
  F(ink,-72,-137,[10,-149],[49,-140],[82,-117],[48,-112],[-10,-120],[22,-132])
  F(fire,18,-146,[69,-122,72,-118],[62,-104,36,-111,18,-146])
  F(white,22,-142,[54,-124,67,-119],[41,-115,22,-142])
  for(let i=0;i<4;i++){
   const x=105+i*13
   F(white,x,-91,[x+6,-78],[x+12,-91])
  }
  solid(grad(70,-88,85,-48,white,gold,bronze),72,-88,[102,-88],[90,-45])
  solid(white,145,-90,[158,-70],[166,-98])
  streak(58,-90,79,-104,156,-91,5,ray)
  // Near ear and circular audio sensor behind the eye.
  solid(grad(-139,-252,-56,-116,white,gold,bronze,nite),-104,-127,[-151,-245],[-78,-220],[-38,-169],[5,-147],[-22,-116])
  F(ink,-139,-236,[-86,-206],[-57,-170],[-39,-146],[-84,-157])
  F(fire,-119,-217,[-77,-187],[-65,-163],[-80,-167])
  F(white,-155,-248,[-88,-227],[-34,-163],[-75,-203])
  for(let j=0;j<3;j++){
   const u=-152+j*15,y=-134+j*22
   solid(j%2?mid:bronze,u-46,y,[u+89,y-17],[u+117,y-4],[u+85,y+11])
   streak(u-29,y,u+60,y+6,u+92,y-4,3,ray)
  }
  ring(-48,-111,35,35,0,ink,0,true)
  ring(-48,-111,30,30,0,bronze,4.6)
  ring(-48,-111,21,21,0,fire,3)
  for(let n=0;n<4;n++){
   const t=phase+n*PI/2
   C.beginPath();C.arc(-48,-111,30,t,t+.75);C.strokeStyle=white;C.lineWidth=4;C.stroke()
  }
  F(fire,-65,-118,[-41,-118],[-53,-102],[-31,-106],[-38,-101],[-60,-99],[-49,-113])
  lens(-48,-111,42,42,fire,.52)
  streak(-31,-107,12,-118,38,-110,2,ray)
  streak(101,-94,127,-98,159,-94,3,white)
  L(ray,2,-153,-26,[-96,-41],[-76,-62],[-42,-67])
  ring(-44,-66,4,4,0,white,0,true)
  eye(54,-120,fire);C.restore()
 }
 C.save()
 const intensity=birth*(1-fall),alpha=C.globalAlpha*intensity*(weak?.74:1)
 C.globalAlpha=alpha;C.lineJoin='round';C.lineCap='round'
 C.translate(-64*(1-birth)+25*strike-110*fall,-4+6*sin(phase)-28*fall)
 const size=.65+.35*birth+.06*strike
 C.scale(size,size)
 lens(-128,-67,358,164,fire,.46);lens(53,-85,212,163,fire,.49)
 if(!weak)for(let j=0;j<12;j++){
  const u=(age*.034+j*.381)%1,y=-83+139*sin(j*2.14),x=64-437*u
  streak(x-139,y+23*cos(j),x+19,y-22,x+132,y,1.1+j%5,j%4?fire+'8f':white+'77')
 }
 if(id==='sora')falcon()
 else if(id==='noa')cobra()
 else if(id==='zin')bull()
 else wolf()
 if(!weak){
  C.save();C.globalCompositeOperation='lighter'
  for(let i=0;i<22;i++){
   const u=(i*.618033+age*.048)%1,x=136-579*u,y=-78+(u+.47)*138*sin(i*1.7)
   C.globalAlpha=alpha*sin(u*PI)
   if(i%6)streak(x-5,y-1,x+18,y+4,x+36+hit*48,y-5,1+i%5,i%3?ray:white)
   else spark(x,y,7+4*sin(phase+i),phase*.56,white)
  }
  C.restore()
 }
 C.restore()
}

function tagSpirit(C,id,age,weak=false){
 if(cast[id].fresh)return newSpirit(C,id,age,weak)
 if(!(age>0&&age<42))return
 const P={
  mira:['#1d063e','#44116b','#9d21e9','#ff4bcb','#ff9eea','#fff4f5','#ffc754','#ff7241'],
  kai:['#340619','#921425','#f02f15','#ff710e','#ffd535','#fffed7','#ffe875','#ff8d0d'],
  ren:['#051433','#082f73','#186acf','#18d6fc','#82fdff','#f8ffff','#b4fcff','#1686d9'],
  tae:['#032329','#025053','#00a589','#08f3b1','#8bffcf','#fffbcb','#ffc641','#e17017']
 }[id]
 if(!P)return
 const [ink,shade,deep,hot,light,ice,gold,copper]=P
 const sin=Math.sin,cos=Math.cos,pi=Math.PI,phase=age*.29
 const E=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
 const start=E(age/8),release=E((age-28)/14),focus=E((age-17)/8)*(1-E((age-25)/9)),pulse=Math.max(0,1-Math.abs(age-25)/5)
 function grad(x,y,u,v,...colors){
  const g=C.createLinearGradient(x,y,u,v)
  colors.forEach((k,j)=>g.addColorStop(j/(colors.length-1),k));return g
 }
 function mark(fill,outline,w,x,y,...lines){
  C.beginPath();C.moveTo(x,y)
  for(const l of lines){
   if(l.length===2)C.lineTo(l[0],l[1])
   else if(l.length===4)C.quadraticCurveTo(...l)
   else C.bezierCurveTo(...l)
  }
  if(fill){C.closePath();C.fillStyle=fill;C.fill()}
  if(outline){C.strokeStyle=outline;C.lineWidth=w;C.stroke()}
 }
 const F=(fill,...pts)=>mark(fill,null,0,...pts)
 const rim=(fill,...pts)=>mark(fill,light,2,...pts)
 const line=(s,w,...pts)=>mark(null,s,w,...pts)
 function blade(x,y,u,v,m,n,w,k){
  let a=Math.atan2(n-y,m-x),dx=sin(a)*w,dy=-cos(a)*w
  F(k,x,y,[u+dx,v+dy,m,n],[u-dx,v-dy,x,y])
 }
 function halo(x,y,w,h,color,power){
  if(weak)return
  C.save();C.globalCompositeOperation='lighter';C.globalAlpha*=power
  C.translate(x,y);C.scale(w,h)
  const g=C.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,color);g.addColorStop(.43,color+'73');g.addColorStop(1,color+'00')
  C.fillStyle=g;C.fillRect(-1,-1,2,2);C.restore()
 }
 function star(x,y,r,k=ice,a=0){
  C.save();C.translate(x,y);C.rotate(a)
  F(k,-r,0,[-r*.1,-r*.1,0,-r*.76],[r*.1,-r*.1,r,0],[r*.1,r*.1,0,r*.76],[-r*.1,r*.1,-r,0])
  C.restore()
 }
 // Sweep from the outer wing to the breast; plumage hinges about the shoulder.
 function pinions(crane,near){
  C.save()
  C.translate(near?-107:-61,near?-52:-95)
  let f=sin(phase-.7)
  C.rotate(near?-.13*f-.13*focus:.115*f-.12*focus)
  C.scale(near?1:.80,near?-.78:.85)
  const n=near?8:7
  const shadeWing=grad(17,0,-254,-110,ink,deep,hot,light)
  rim(shadeWing,21,21,[-128,9,-90,-87,-160,-131],[-224,-145,-313,-175],[-217,-65,-97,-4,-8,44])
  for(let i=n-1;i>=0;i--){
   let z=i/(n-1),d=sin(phase-i*.32)
   let x=-278+135*z+13*d+23*focus,y=-164+194*z+10*d
   let u=-105+36*z,v=-75+84*z
   let q=grad(u,v,x,y,shade,deep,crane?light:hot,ice)
   if(crane){
    mark(q,ink,1.8,u,v,[x+81,y+5,x,y],[x+18,y+27],[x+32,y+32],[x+28,y+38],[x+90,y+54,u+13,v+20])
    F(ink,u,v,[x+84,y+10,x+13,y+5],[x+71,y+42,u+10,v+20])
    F(ice,x,y,[x+80,y+13,u+5,v+8],[x+83,y+10,x,y])
    blade(x+13,y+10,x+64,y+41,u,v+16,5,hot)
   }else{
    rim(q,u+42,v+17,[u-70,v-26,x+62,y+24,x,y],[x+17,y+31,x+66,y+42],[x+40,y+41,x+35,y+38],[x+87,y+76,u+13,v+53,u+42,v+17])
    F(shade,x+22,y+20,[x+91,y+60,u-18,v+7,u+27,v+20],[u-8,v+44,x+65,y+53,x+22,y+20])
    blade(x,y,x+83,y+64,u+46,v+21,5,ice)
    if(!weak)blade(x+43,y+34,x+66,y+50,x+93,y+50,8,gold)
   }
  }
  const arm=grad(0,-45,-143,-47,shade,deep,crane?ice:light)
  rim(arm,12,26,[-91,17,-72,-104,-184,-117],[-139,-82,-143,-46,-93,-32],[-125,-34],[-113,-14,-74,-8],[-91,-4],[-61,18,-29,14],[-43,22],[-7,39,12,26])
  for(let i=0;i<5;i++){
   let x=-147+i*22,y=-88+i*22
   F(i%2?shade:ink,x,y,[x+20,y+18,x+61,y+36],[x+29,y+33,x,y])
   blade(x+1,y-4,x+16,y+15,x+62,y+35,4,i%2?ice:light)
  }
  blade(-173,-112,-90,-86,-57,-33,6,ice)
  C.restore()
 }
 function bird(crane){
  pinions(crane,false)
  // Long train. Distinct tapered tail feathers follow with staggered phase.
  for(let i=0;i<(crane?3:5);i++){
   let y=-68+i*29+22*sin(phase-i),x=-391+i*21,h=-107+i*42
   F(grad(x,y,-54,-45,hot+'00',deep,hot,shade),-67,-64,[-176,27,-268,h-55,x,y],[-266,h-16,-170,22,-67,-42])
   line(i%2?hot:light,2,x,y,[-266,h-40,-160,8,-67,-48])
   if(!crane){
    let m=x+65,k=y*.58+(h-37)*.42
    blade(m-58,k-4,m+32,k+6,m+114,h-18,13,hot)
    F(gold,m-34,k,[m+14,k-17,m+38,k+2],[m+12,k+17,m-34,k])
    blade(m-28,k,m,k+1,m+34,k+2,10,shade)
    star(m+9,k,10,ice)
   }
  }
  rim(grad(-143,-110,-73,-12,ice,crane?hot:gold,deep,ink),-247,-31,[-166,-113,-144,-117,-81,-93],[-30,-72,-16,-73],[0,-38,-92,-8,-121,-22],[-154,-37,-175,-49,-247,-31])
  if(crane){
   // Serpentine white neck and black cheek of a red-crowned crane.
   mark(grad(-24,-164,1,-52,ice,light,hot,shade),ink,3,-155,-80,[-90,-80,-88,-54,-65,-62],[-42,-73,-74,-115,-42,-140],[-17,-161,33,-151,68,-132],[91,-127,103,-109],[86,-95,62,-98],[10,-123,-20,-112],[-39,-99,1,-22,-75,-16],[-127,-20,-109,-57,-155,-80])
   F(ink,-128,-73,[-59,-44,-30,-61,-44,-99],[-38,-115,-19,-120,2,-125],[-14,-120,-26,-108,-24,-86],[-13,-32,-70,-20,-98,-38])
   blade(-59,-99,-56,-177,68,-123,8,ice)
   F(ink,-66,-161,[2,-158,52,-121,83,-129],[129,-132,123,-105],[108,-90,81,-99,61,-112],[7,-124,-20,-115],[-1,-133,24,-131])
   F(grad(51,-143,92,-110,'#ff9e77','#fb1b42','#ba0753'),22,-152,[93,-146,119,-124,123,-111],[94,-134,82,-105,22,-152])
   line(ice,2,31,-150,[102,-144,119,-117])
   F(hot,43,-115,[102,-121,107,-104],[90,-102,68,-113])
   mark(grad(114,-119,186,-92,light,ice,gold),ink,2,111,-119,[133,-112],[207,-86],[127,-98],[108,-104])
   F(shade,111,-107,[204,-87],[119,-101])
   blade(106,-106,112,-107,202,-84,4,ice)
   F(ice,75,-125,[98,-120,105,-111],[92,-106,75,-125])
   star(94,-115,11);halo(94,-115,26,14,light,.85)
   blade(102,-123,158,-142,199,-106,2,light)
   blade(-89,-192,-95,-161,29,-128,4,ice)
  }else{
   // Crown flames, ember mane and hooked beak.
   let s=sin(phase)*10
   for(let j=0;j<4;j++){
    let x=-194+j*36,y=-189+j*12+s*(j%2?1:-1)
    F(grad(x,y,65,-107,deep+'00',hot,gold),80,-118,[-9,-210,-84+j*24,y+35,x,y],[-64+j*17,y+60,-9,-175,47,-108])
    blade(x,y,-92+j*27,y+49,51,-139,5,ice)
   }
   rim(grad(-55,-145,24,-25,hot,deep,shade,ink),-201,-102,[-65,-61,-30,-113,36,-140],[73,-161,111,-151,131,-113],[105,-93],[92,-93,78,-75],[65,-54,29,-46,6,-39],[24,-60],[-33,-25,-98,-26],[-69,-42],[-136,-32,-201,-102])
   F(grad(65,-150,46,-60,ice,gold,hot),-84,-167,[40,-95,68,-203,123,-115],[52,-128,92,-87,-15,-67],[16,-90],[-45,-64,-97,-83],[-17,-88,7,-116,32,-119],[-6,-121,-56,-137,-84,-167])
   F(ink,23,-150,[72,-115,119,-121],[112,-101,79,-96],[104,-106],[47,-106,29,-84],[56,-114],[15,-112,-44,-140],[28,-128,56,-127])
   mark(grad(115,-128,149,-95,ice,gold,copper),ink,2.4,112,-119,[154,-121,159,-92],[147,-101,138,-96],[112,-102,92,-89])
   mark(gold,ink,2,91,-88,[117,-84,145,-90],[121,-68,86,-71])
   blade(92,-115,72,-121,39,-141,6,light)
   F(ice,71,-125,[85,-119,106,-113],[90,-104,71,-125])
   halo(97,-114,27,14,hot,1);star(96,-114,12)
   blade(-16,-38,44,-86,100,-103,7,light)
   blade(-80,-44,-9,-70,48,-110,7,hot)
   line(gold,1.8,65,-84,[19,-36,-10,-70,-45,-30])
  }
  pinions(crane,true)
  C.save();C.translate(-101,-58);C.rotate(.11*sin(phase))
  for(let i=0;i<5;i++){
   let u=-82+17*i,v=-46+19*i
   F(i%2?ink:shade,u-34,v-11,[u+16,v+9,19,4],[u+23,v+34,u-34,v-11])
   blade(u-43,v-13,u-6,v+14,27,3,5,i%2?light:ice)
  }
  C.restore()
  if(crane){
   blade(-82,-85,-75,-5,-26,-61,6,hot)
   for(let i=0;i<5;i++)blade(-346+i*26,-76+i*11,-244+i*15,-34+i*8,-191+i*12,-59+i*6,3,i%2?light:ice)
   line(ice,1.4,-47,-137,[-32,-159,5,-163,49,-137])
  }else{
   F(ink,98,-107,[118,-111,147,-96],[137,-84,95,-82])
   F(copper,110,-98,[126,-88,145,-91],[98,-85])
   blade(137,-114,154,-108,157,-95,4,ice)
   for(let i=0;i<3;i++){
    let a=-46-27*i,b=-180-10*i+7*sin(phase-.58*i)
    F(grad(a,b,43,-141,ice,hot,shade),a-28,b-12,[a+34,b-4,34,-186,54,-140],[49,-148,a+23,b+23,a-28,b-12])
    blade(a-38,b-16,a+17,b+12,50,-147,3.2,gold)
    star(a-6,b,10-i*2,ice)
   }
   for(let i=0;i<4;i++){
    let x=36-i*20,y=-85+i*5
    blade(x,y,x-19,y+24,x-63,y+25,6,i%2?light:gold)
   }
  }
 }
 function drake(){
  const sn=sin(phase),jaw=.5+.5*sin(phase-.8)
  // River of fire solidifies into an undulating scaled neck.
  const tail=25*sn
  F(grad(-408,23,-53,-79,deep+'00',deep,hot,light),-450,24+tail,[-288,27,-361,-164,-168,-138],[-109,-135,-115,-28,-16,-92],[30,-67,-93,36,-181,-20],[-311,-93,-318,76,-450,24+tail])
  rim(grad(-249,-153,-217,1,hot,shade,ink,deep),-404,36+tail,[-293,2,-334,-162,-189,-139],[-134,-137,-87,-51,-22,-128],[3,-106,-9,-31,-88,-18],[-160,6,-232,-127,-300,-36],[-333,8,-339,25,-404,36+tail])
  F(gold,-412,38+tail,[-267,-6,-288,-117,-187,-66],[-70,-4,-70,-73,-11,-78],[-65,-18,-91,-2,-185,-51],[-264,-91,-277,31,-412,38+tail])
  for(let j=0;j<10;j++){
   let u=j/10,x=-280+208*u,y=-68-22*sin(u*5.8)
   F(j%2?hot:deep,x-19,y-24,[x-7,y-12,x+15,y-17],[x+10,y-12,x+11,y-10],[x+24,y-11],[x+3,y+8,x-19,y-24])
   blade(x,y-8,x+3,y-3,x+21,y-6,3,light)
  }
  for(let i=0;i<10;i++){
   const v=sin(age*.52-i),x=-330+i*28,y=-85-54*sin(i*.52)+11*v
   F(grad(x,y-59,x,y+32,hot,deep,shade),x,y+25,[x-35,y-7,x-56,y+8,x-87,y-59+v*21],[x-64,y-32,x-19,y-42],[x-34,y-55],[x-12,y-51,x+28,y-8,x,y+25])
   blade(x-70,y-46+v*17,x-60,y-23,x+4,y-6,5,light)
  }
  for(let i=0;i<5;i++){
   let x=-235+28*i,y=-121+47*i,v=19*sin(phase-i*2)
   F(grad(x,y,44,-97,deep+'00',deep,hot,light),8,-129,[x+165,y-42+v,x+93,y+55,x,y+v],[x+65,y+79,x+111,y+3,x+147,y+36],[x+127,y+33],[-55,y+53,-11,-49,45,-58])
   blade(x,y+v,x+43,y+51,-7,-80,12,hot)
  }
  if(!weak)for(let i=0;i<6;i++){
   let v=sin(.39*age-i),x=-311+i*32,y=-88-50*sin(i*.7)+v*14
   blade(x-66,y-55,x-19,y-10,x+37,y+14,8,i%2?gold:light)
   blade(x-68,y-54,x-13,y-12,x+38,y+14,3,ice)
   blade(x+18,y-15,x+50,y+35,x+112,y+27,5,i%2?hot:copper)
  }
  // Gold antlers and backwards ears.
  mark(grad(-110,-213,23,-121,copper,gold,ice),ink,2,33,-130,[-30,-141,-33,-179],[-92,-215],[-28,-198],[-57,-237],[-24,-210,4,-200],[11,-216],[11,-176],[51,-153])
  F(deep,-79,-212,[-14,-181,16,-150],[1,-180],[-36,-191])
  rim(grad(-164,-226,8,-96,ice,copper,gold),-38,-114,[-83,-166,-170,-197],[-87,-183],[-122,-226],[-56,-175,-18,-181],[-34,-208],[2,-188,8,-154],[55,-131])
  blade(-161,-195,-41,-164,6,-131,8,ice)
  mark(grad(-51,-192,-64,-91,hot,deep,shade),ink,3,26,-118,[-26,-105,-82,-155,-146,-129],[-93,-128,-77,-85],[-37,-111,10,-89])
  // Open mouth and hinged lower jaw.
  F(ink,18,-111,[131,-122,153,-76],[98,-73,136,-39+13*jaw],[66,-10,14,-55,18,-111])
  C.save();C.translate(53,-62);C.rotate(.15*jaw);C.translate(-53,62)
  rim(grad(21,-60,21,-2,deep,hot,gold),-4,-61,[46,-89,85,-34,146,-42],[157,-20,120,-15],[136,-27],[91,-11,42,-27],[52,-19],[7,-25,-4,-61])
  F(copper,42,-70,[65,-47,116,-42],[69,-55,42,-70])
  for(let i=0;i<4;i++){let x=79+14*i;F(ice,x,-43,[x+5,-51-i*2],[x+9,-41])}
  mark(ice,ink,1.4,129,-43,[142,-57,145,-63],[145,-42,136,-37])
  blade(17,-39,85,-20,135,-27,8,ice)
  C.restore()
  mark(grad(-6,-159,53,-64,hot,deep,shade),light,2,-110,-147,[-65,-113,-51,-130,-8,-144],[38,-174,84,-168,109,-114],[135,-111,160,-124],[178,-110,162,-80],[119,-79,70,-67],[35,-59,90,-49],[43,-40,2,-56],[-23,-37],[-37,-54,-23,-80],[-48,-82,-83,-49,-117,-47],[-88,-68,-80,-92,-74,-94],[-114,-90,-155,-111,-164,-118],[-124,-104,-78,-119])
  F(grad(15,-152,5,-54,ice,gold,hot),-106,-142,[10,-109,23,-157,57,-145],[81,-143,99,-103],[130,-97,163,-116],[148,-84,112,-82],[72,-82,48,-76],[8,-78,-18,-55],[8,-84],[0,-92,-75,-80,-92,-61],[-79,-83,-44,-105],[-103,-91,-134,-111],[-68,-103,-27,-119,-9,-120])
  F(ink,-45,-142,[4,-121,61,-145,95,-103],[64,-101,46,-92],[55,-103],[19,-105,-28,-89],[13,-110],[-47,-106,-66,-118],[11,-115,19,-123],[-5,-122,-45,-142])
  F(ice,-25,-150,[78,-153,90,-107],[20,-144,-25,-150])
  F(ice,37,-125,[60,-122,81,-108],[56,-100,37,-125])
  halo(63,-112,32,26,hot,.91);star(63,-113,12)
  F(ink,129,-96,[150,-117,158,-108],[149,-96,129,-96])
  F(ice,140,-79,[140,-65,128,-54],[131,-66,125,-79])
  for(let j=0;j<4;j++){
   const x=67+j*14
   F(ice,x,-73,[x+2,-63],[x+10,-76])
  }
  blade(69,-72,116,-79,162,-79,5,light)
  F(gold,103,-97,[114,-140,143,-143,150,-180],[126,-153,95,-165,98,-103])
  line(ice,2.4,152,-106,[172,-156,32,-231,-125,-175+sn*30])
  line(gold,3.4,136,-90,[62,-8,6,8,-75,19+sn*20],[-105,23+sn*20,-143,-11,-161,23+sn*20])
  line(light,1.8,145,-88,[102,-7,24,15,-40,30-sn*16])
  blade(116,-78,188,-72,187,-146,4,ice)
 }
 function tiger(){
  const breath=sin(phase),push=sin(phase-.47)
  for(let j=0;j<4;j++){
   let x=-415+j*18,y=-152+j*66+breath*27
   blade(x,y,-235,y-44+47*push,-30,-58,31,j%2?deep:hot)
   blade(x+63,y,-220,y-26+44*push,-13,-66,4,j%2?gold:ice)
  }
  // Coiled shoulder, lightning stripes and a paw in three successive depths.
  rim(grad(-280,-176,-152,-20,light,deep,shade,ink),-372,-123,[-266,-136,-215,-190,-120,-160],[-10,-126,49,-168,33,-79],[-34,-49,-44,4,-155,-15],[-264,-25,-259,-80,-355,-65],[-327,-92,-285,-96],[-339,-100])
  for(let j=0;j<6;j++){
   let x=-284+36*j,y=-105-42*sin(.56*j)
   F(ink,x-13,y,[x-8,y+46,x+40,y+76],[x+16,y+48,x+8,y+4])
   blade(x+10,y,x+21,y+45,x+43,y+61,4,light)
  }
  C.save()
  C.translate(-71,-81);C.rotate(.13*push);C.translate(71,81)
  rim(grad(-107,-68,-77,69,deep,hot,shade),-317,-61,[-205,-151,-143,-108,-126,-72],[-108,-28,-152,-11,-91,2],[-52,7,-53,49,-68,54],[-93,94,-176,57,-197,10],[-223,-17,-223,-73,-317,-61])
  F(ink,-285,-69,[-242,-105,-202,-63,-166,-29],[-191,-71,-179,-97],[-157,-54,-122,-23,-152,-3],[-194,11,-217,-59,-285,-69])
  F(gold,-221,-84,[-180,-66,-149,-24,-146,9],[-188,-43,-221,-84])
  for(let j=0;j<3;j++){
   let x=-125+j*20,y=17+j*10
   mark(grad(x,y-12,x,y+28,ice,hot,shade),ink,2,x-32,y+18,[x-24,y-33,x+45,y-14,x+28,y+10],[x+19,y+36,x-28,y+35,x-32,y+18])
  }
  C.restore()
  for(let j=0;j<3;j++){
   let x=-126+j*21,y=13+j*10
   C.save();C.translate(-71,-81);C.rotate(.13*push);C.translate(71,81)
   blade(x-22,y+7,x+3,y-3,x+12,y+15,5,light)
   mark(grad(x,y,x+66,y+22,hot,ice,gold),ink,1.6,x+12,y+5,[x+37,y-2,x+67,y-2+j*14],[x+32,y+4+j*7,x+11,y+22])
   blade(x+9,y+8,x+46,y+1+j*7,x+62,y-2+j*14,3,ice)
   C.restore()
  }
  // Back ear and front ear with folded rims.
  rim(shade,74,-135,[66,-230,127,-191,102,-125])
  rim(grad(-85,-197,-24,-112,gold,hot,shade),-75,-104,[-133,-193,-49,-225,-7,-145])
  F(ink,-71,-126,[-103,-191,-48,-203,-26,-142],[-46,-135,-71,-126])
  blade(-75,-157,-76,-198,-38,-157,7,ice)
  blade(-70,-155,-39,-191,-32,-146,6,gold)
  // Flared cheeks and lower muzzle.
  mark(grad(-21,-172,50,-44,hot,light,deep,shade),light,2,-141,-93,[-89,-92,-64,-152,-3,-152],[45,-182,94,-157,109,-115],[140,-115,170,-97,171,-72],[150,-32,135,-19,105,-18],[81,-16,63,-32],[31,-13,15,-21],[-18,0,-52,-10,-99,-11],[-65,-24],[-115,-23,-157,-51],[-99,-55],[-162,-77])
  F(ink,-149,-50,[-103,-45,-31,-93,-27,-138],[-42,-92,-34,-81,-36,-72],[-10,-86,-2,-122,21,-155],[16,-104,6,-94,-15,-74],[13,-90,31,-104,78,-104],[69,-78,62,-68,118,-70],[166,-68,125,-24,96,-35],[79,-36,53,-52,27,-37],[39,-54,44,-59],[-10,-44,-19,-23,-57,-19],[-32,-34,-11,-60],[-57,-38,-123,-35,-149,-50])
  for(let i=0;i<4;i++){
   const x=-120+13*i,y=-126+18*i
   F(ink,x,y,[x+32,y+3,-16,y-29],[x+35,y+12,x-8,y+15],[x+7,y+9,x,y])
   blade(x-7,y+17,x+33,y+12,-12,y-29,3,i%2?ice:gold)
  }
  // Open maw with curved canines.
  F(ink,26,-92,[137,-107,148,-65],[131,-19,118,-11],[39,-3,33,-65,26,-92])
  F(copper,68,-61,[78,-63,88,-39,130,-27],[116,-10,90,-14,57,-57])
  F(ice,43,-44,[82,-14,132,-27],[130,-12,89,-8],[60,-10,43,-44])
  for(let j=0;j<3;j++)F(ice,86+j*13,-26,[91+j*13,-36],[99+j*13,-26])
  mark(gold,ink,2,119,-22,[144,-47,142,-51],[148,-29,137,-20])
  mark(grad(61,-166,118,-49,hot,deep,ice),ink,2,12,-140,[58,-178,96,-157,118,-121],[123,-112,165,-112,177,-83],[159,-69,135,-66],[98,-63,79,-67,64,-77],[49,-81,29,-75,21,-68],[42,-86,49,-93],[-1,-106,0,-123])
  F(ink,43,-141,[71,-124,106,-119],[101,-99,78,-96],[69,-97,48,-106,7,-103],[42,-111,54,-116],[19,-124,-9,-151],[39,-136,63,-122])
  F(ink,-25,-124,[17,-82,38,-91],[8,-79,-31,-92,-60,-77],[-31,-101,-25,-124])
  F(ink,79,-165,[85,-135,105,-128],[102,-111,75,-136,54,-151],[77,-143,79,-165])
  F(ink,118,-114,[118,-143,96,-143],[102,-122,118,-114])
  F(gold,8,-152,[49,-126,89,-121],[60,-139,8,-152])
  F(ice,52,-126,[89,-111,100,-111],[82,-92,52,-126])
  halo(83,-111,29,20,hot,1);star(85,-110,14)
  F(ink,104,-100,[113,-132,123,-133],[120,-118,132,-102],[117,-113,104,-100])
  F(ice,111,-120,[117,-108,146,-103],[122,-98,106,-98,109,-108])
  F(ink,141,-101,[178,-108,177,-89],[166,-77,159,-80],[142,-89,141,-101])
  F(gold,147,-100,[165,-104,174,-96],[153,-92,147,-100])
  mark(grad(63,-82,139,-58,light,ice,gold),ink,1.4,48,-76,[67,-102,98,-83,115,-92],[140,-102,160,-80,165,-74],[137,-62,103,-65],[64,-60,48,-76])
  for(let j=0;j<3;j++)F(ice,108+j*13,-70,[114+j*13,-61],[121+j*13,-70])
  mark(ice,ink,1.7,75,-72,[86,-58,87,-36],[107,-51,101,-70])
  mark(ice,ink,1.4,143,-73,[151,-66,149,-51],[161,-61,160,-76])
  blade(67,-88,107,-93,132,-96,3,ink)
  blade(21,-36,58,-66,79,-56,4,hot)
  blade(-107,-30,-55,-20,1,-59,4,gold)
  for(let j=0;j<3;j++){
   let y=-86+j*7;line(light,1.6,94,y,[6,y+j*10,-86,y+13+22*j])
   F(ink,81+j*11,-76,[84+j*11,-82],[90+j*11,-78])
  }
 }
 C.save()
 const opacity=C.globalAlpha*start*(1-release)*(weak?.76:1)
 C.globalAlpha=opacity
 C.lineCap='round';C.lineJoin='round'
 C.translate(-64*(1-start)+25*focus-110*release,-4+6*sin(phase)-28*release)
 const s=.65+.35*start+.06*focus
 C.scale(s,s)
 halo(-86,-55,348,176,deep,.47)
 halo(86,-93,160,135,hot,.69)
 halo(-140,-31,351,108,hot,.23)
 if(!weak)for(let i=0;i<15;i++){
  const t=(i*.618+.06*age)%1,y=-84+117*sin(i*2.57),x=24-421*t
  blade(x-148,y+27*cos(i),x,y-19,x+121,y,(i%3)+.7,i%3?hot+'77':light+'88')
 }
 if(id==='tae')tiger()
 else if(id==='kai')drake()
 else bird(id==='ren')
 if(!weak){
  C.save();C.globalCompositeOperation='lighter'
  for(let i=0;i<25;i++){
   const t=(.048*age+i*.618)%1
   const x=133-510*t,y=-52-145*sin(i*2.44)*(t+.39)
   C.globalAlpha=opacity*sin(t*pi)
   if(i%5)blade(x,y,x+18+13*pulse,y-5,x+31+pulse*53,y-8,2+i%4,i%3?gold:light)
   else star(x,y,7+cos(phase+i)*5,ice,i)
  }
  C.restore()
  const eyeX={mira:96,kai:63,ren:94,tae:85}[id]
  C.save();C.globalCompositeOperation='lighter'
  blade(eyeX-175,-91,eyeX-78,-110,eyeX+57,-119,3.4+1.8*pulse,light+'ad')
  star(eyeX,-113,12+pulse*11,ice,.33)
  C.restore()
  if(pulse>0)halo(eyeX,-103,131,69,light,.39*pulse)
 }
 C.restore()
}

// The world effects are driven by the same action clock as contact tests.
// Each impact has its own shape. Only the small after-effects use the hit-stop clock.
function inkImpact(tile,x,y,w,h,alpha=1,angle=0,flip=1){
 const im=A.finish42
 if(!im||alpha<=0||w<2||h<2)return
 C.save()
 C.translate(x,y);C.rotate(angle);C.scale(flip,1)
 C.globalAlpha*=clamp(alpha,0,1)
 const sw=im.width/3,sh=im.height/2
 C.drawImage(im,tile%3*sw,Math.floor(tile/3)*sh,sw,sh,-w*.5,-h,w,h)
 C.restore()
}
// Fracture the ice at the last impact. A shard keeps its initial position
// on the shell and follows its own ballistic path through hit stop.
function splitPrism(e){
 const t=e.n/e.duration,v=1-t,blast=1-v**3,k=e.seed
 const n=weaker?11:38
 C.save()
 if(t<.36){
  const a=1-t/.36
  inkImpact(1,0,166,372+blast*112,453+blast*71,.71*a)
  flare(0,-36,260+blast*180,301,'#23bffe',a*.47)
  for(let j=0;j<9;j++){
   const q=6.28*j/9+.13,dx=Math.cos(q),dy=Math.sin(q)
   sweep(28*dx,-26+28*dy,84*dx+11,-26+81*dy,215*dx,-26+232*dy,7*a,'#ddfeff')
  }
 }
 C.globalAlpha*=Math.min(1,v*1.62)
 for(let i=0;i<n;i++){
  const a=(i+rnd(k+i*3)*.6)*tau/n
  const dx=Math.cos(a),dy=Math.sin(a),speed=141+251*rnd(i+k+33)
  const x=dx*(94+speed*blast)+blast*59
  const y=-32+dy*(133+speed*.84*blast)+t*(345*t-143)
  const r=(.37+1.03*rnd(i+k+61))*(1-t*.48),q=a+Math.sin(k+i)*t*6
  if(i%3===0){
   C.save();C.translate(x,y);C.rotate(q);C.scale(r,r)
   poly([-27,-15,-4,-25,32,2,9,22,-22,8],'#317aff','#caffff',2)
   poly([-27,-15,-4,-25,32,2,-6,-7],'#abfbff')
   poly([-6,-7,32,2,9,22],'#70dfff')
   line([-27,-15,-6,-7,9,22],'#ecffff',2)
   C.restore()
  }else shard(x,y,r,q)
  if(i%4===0)glint(x,y,7+11*Math.sin(t*pi),white,a+t*5)
  if(!weaker&&t<.5)sweep(x-dx*107*v,y-dy*91*v,x-dx*42,y-dy*42,x,y,2.8,'#d6ffffb7')
 }
 C.restore()
}

function prism42(x,y,u,t,front,crack){
 const p=pigment('ren'),shimmer=.8+.18*Math.sin(t*.22)
 const h=462*u
 C.save();C.translate(x,y)
 if(!front){
  flare(0,-195,399,452,p[1],.59*u)
  inkImpact(1,0,14,366,h,.9)
  for(let i=-3;i<=3;i++)crystal(i*39,0,u*(130+51*rnd(42+i)),53,-1.57+i*.28,p)
 }else{
  inkImpact(1,0,14,366,h,.41+.07*shimmer)
  C.save();C.beginPath();C.rect(-152,-h,304,h);C.clip()
  for(let i=0;i<3;i++){
   const yy=-((t*5+i*163)%490)
   sweep(-122,yy+60,8,yy-15,126,yy-79,13,'#b5faff70')
  }
  C.restore()
  for(let i=0;i<5;i++){
   const k=i+182,tall=(80+62*rnd(k))*u
   crystal(-126+i*63,9,tall,52,-1.6+(i-2)*.44,p,i*.05)
  }
  if(crack>0)for(let j=0;j<7;j++){
   let q=j*.895,k=167*smooth(crack*1.3-j*.047),w=Math.cos(q),v=Math.sin(q)
   if(k>7)line([0,-181,w*k*.29+10,-174+v*k*.48,w*k*.49-8,-198+v*k*.54,w*k,-181+v*k*1.23],j%2?'#e1ffff':'#94faff',2.4)
  }
  for(let i=0;i<(weaker?5:25);i++){
   const r=(t*1.9+17*i)%439
   glint(177*Math.sin(i*7.6),-r,2+7*rnd(i),p[4],t*.021+i)
  }
 }
 C.restore()
}
function groundRing(x,y,rx,ry,p,n,stroke=3){
 C.save();C.translate(x,y);C.scale(1,ry/rx);C.rotate(n)
 C.beginPath();C.arc(0,0,rx,0,tau);C.strokeStyle=p;C.lineWidth=stroke;C.stroke()
 for(let i=0;i<3;i++)speedRing(0,0,tau*i/3,1.21,rx*.91,9,p)
 C.restore()
}
function tower42(x,base,t,k,scale,front){
 const p=pigment('kai'),hot=smooth((k+7)/10)*smooth((24-k)/14),b=1+.066*Math.sin(t*.47)
 if(k< -16||k>24)return
 C.save();C.translate(x,base)
 if(!front){
  const q=smooth((k+16)/11)*smooth((24-k)/18)
  flare(0,0,320*q,83,p[1],.84);groundRing(0,0,211*q+.1,41*q,p[2],.17*t,7)
  if(hot>.02){
   const h=hot*scale*535*b
   flare(0,-h*.49,379*hot,h,p[1],.64)
   for(let n=-2;n<3;n++){
    const x=n*61*scale
    plume(x,1,h*(.79-.12*Math.abs(n)+.15*Math.sin(t*.37+n*2)),133*hot,-1.59+n*.19,p,t+n*77)
   }
   inkImpact(0,0,23,489*scale*(.69+.31*hot),h,.98,.03*Math.sin(t*.47),Math.sin(k*.111)>.99?-1:1)
   flare(0,-64,245,133,p[3],.63*hot)
  }
 }else if(hot>.02){
  for(const d of [-1,1]){
   plume(d*121,5,hot*scale*(210+37*Math.cos(t*.33+d)),73,-1.57+d*.5,p,t)
   sweep(0,5,139*d,-12,331*d,-178*hot,13,p[3]+'c9')
  }
  for(let i=0;i<(weaker?6:35);i++){
   const a=.01*(i*43+3*t)%1,dx=(rnd(i+21)-.5)*(325+177*a),h=331+171*rnd(i*31)
   sweep(dx,-a*h,dx+4,-a*h-9,dx+11,-a*h-28,5*(1-a),i%2?'#fff6ac':'#ff7321')
  }
 }
 C.restore()
}
function impact42(v,x,y,t,k,front,scale=1){
 if(k< -14||k>26)return
 const id=Object.keys(fxId42).find(id=>fxId42[id].includes(v)),p=pigment(id)
 if(v==='fire'||v==='inferno'){
  const large=v==='inferno'
  tower42(x,0,t,k,(large?1.32:.85)*scale,front)
  if(large&&!weaker)for(let d of [-1,1])tower42(x+d*185,0,t,k-4,.70*scale,front)
  return
 }
 const hit=smooth((k+6)/7)*smooth((22-k)/15)
 const action=smooth((k+12)/11)*smooth((12-k)/12)
 const u=clamp((k+1)/21,0,1),late=smooth((k+13)/11)*smooth((23-k)/15)
 if(!action&&!late&&!hit)return
 C.save();C.translate(x,y);C.scale(scale,scale)
 if(v==='quake'){
  if(!front){
   flare(0,-54,486,240,'#ffc036',.61*hit)
   inkImpact(2,0,30,838+124*u,389*hit,.97*hit)
   if(k>=-2&&k<21){
    for(let i=0;i<3;i++)groundRing(0,0,99+u*533+i*27,14+u*94+i*6,i?'#ffffffc8':'#61ffcb',t*.08+i*.44,7-2*i)
    for(let i=0;i<10;i++){
     const xx=(i-4.5)*85
     line([0,0,xx*.40,19+5*rnd(i),xx*.37,41,xx*.82,96,xx,131],'#0c0918',6)
     line([0,0,xx*.40,17,xx*.37,39,xx*.82,94,xx,130],'#fcce5e',2)
    }
   }
  }else if(k>=-2){
   C.globalAlpha*=hit
   for(let i=0;i<(weaker?7:26);i++){
    const q=i*18+13,dx=(i%2?1:-1)*(48+u*(110+338*rnd(q)))
    const dy=-(65+302*rnd(q+8))*Math.sin(u*2.84)
    rubble(dx,dy,(.05+.55*rnd(q+1))*(1-u*.45),q+u*9)
   }
   sweep(-391,-26,2,29,426,-25,18,p[4])
  }
 }else if(v==='shatter'){
  if(!front){flare(0,-166,400,370,p[2],hit);glint(0,-177,301*hit,p[3],t*.09)}
 }else if(v==='thunder'||v==='arc'||v==='lift'){
  if(!front){
   if(v==='thunder'){
    inkImpact(3,0,23,633,762*late,late)
    if(!weaker)for(let i=-1;i<=1;i++)bolt(225*i,-738,34*i,-10,t>>1,4*late,p)
    flare(0,-31,418,169,p[2],hit)
   }else if(action>.03)bolt(-262,-246,0,-129,Math.floor(t/2),action*4,p)
  }else if(action>.03){
   crescent(-119,-166,217,-2.34+(k+8)*.14,2.91,24*action,p,.81)
   if(k>0)spray(29,u,p,23,240)
  }
 }else if(v==='wind'||v==='wing'||v==='dive'){
  if(!front){
   if(v==='dive')inkImpact(4,0,10,481,614,late)
   flare(0,-171,208,326,p[2],.48*hit)
  }else if(action>.02){
   C.globalAlpha*=action
   for(let i=0;i<3;i++)crescent(i*19,-198+i*37,149+i*59,-2.4+.24*k+.57*i,3.03,17-i*3,p,v==='dive'?.58:.9)
  }
 }else if(v==='sweep'||v==='sun'||v==='solar'){
  if(!front){
   const sun=v==='solar',r=(sun?249:144)*late
   C.save();C.translate(0,-(v==='sweep'?54:163));C.rotate(t*.094)
   flare(0,0,r*1.58,r*1.58,'#ec4a13',.77)
   for(let n=0;n<18;n++){
    C.rotate(tau/18)
    sweep(r,0,r*1.12,-17,r*(n%2?1.4:1.65),-37,12*late,n%3?p[2]:p[3])
   }
   groundRing(0,0,r+.01,r+.01,p[3],t*.09,5)
   C.restore()
  }else if(action>.04){
   C.globalAlpha*=action
   crescent(-74,-139,206,-2.03+.19*k,3.61,27,p,v==='sweep'?.46:.91)
   crescent(-74,-139,226,1+.19*k,2.99,10,pigment('ryu'),v==='sweep'?.46:.91)
  }
 }else if(v==='cannon'||v==='fist'){
  C.translate(0,-192)
  if(!front){
   flare(3,0,633,132,p[2],hit*.86)
   if(v==='cannon'&&k>=-4){
    for(let j=1;j<4;j++){
     const r=80+j*33+172*u
     groundRing((u*408-84)*j*.58,0,r,r,p[j]+'cf',t*.15+j,6)
    }
    for(let j=0;j<32;j++){
     const q=rnd(j)*392-195
     sweep(-376,q*.43,-88,q*.64,391+rnd(j*11)*192,q*1.18,4+rnd(j)*7,p[2+j%3]+'c4')
    }
   }
  }else if(action>.02){
   C.globalAlpha*=action
   sweep(-409,4,-56,-1,374,-6,21,p[3])
   glint(0,0,87*hit,p[4],.76)
  }
 }else if(v==='shade'||v==='cross'){
  if(!front){
   flare(0,-186,370,248,p[1],.74*hit)
   if(v==='cross')inkImpact(5,0,82,644,604,late,.08)
  }else{
   C.globalAlpha*=late
   for(let d of v==='shade'?[1]:[-1,1]){
    sweep(-425,-174+d*131,0,-163,460,-185-d*153,19,p[2])
    sweep(-423,-174+d*131,0,-163,459,-185-d*153,4,p[4])
   }
  }
 }
 C.restore()
}
const fxId42={mira:['lift','arc','thunder'],kai:['fire','inferno'],ren:['freeze','shatter'],tae:['clutch','toss','quake'],sora:['wind','wing','dive'],noa:['sweep','sun','solar'],zin:['fist','cannon'],ryu:['shade','cross']}
// Effects are layered around, never in place of, the fighters. An ice shell
// has independent front/rear passes and releases at the actual break tick.
function scene42(g,f,front){
 const a=f.action,m=a.move,s=m.scene,t=a.t,hits=m.hits,over=hits.at(-1).at,o=g.f[1-f.i],d=f.dir
 if(a.missed)return
 const x=a.impactX??(s.trap&&!a.connected?a.mark??o.x:o.x),y=-(a.impactY??o.y)
 const p=pigment(f.id)

 if(!front&&!weaker){
  if(s.fx==='throw'&&a.connected&&t>24&&t<88){
   const h=t>70?1:.4
   for(let j=0;j<24;j++){
    const X=x+(j%2?-1:1)*(126+447*rnd(j+12)),Y=-((j*111+t*(t>70?-22:13)+3600)%844)
    sweep(X,Y,X+2,Y+88,X,Y+123+59*rnd(j+62),2+4*rnd(j),j%2?'#ffd98071':'#96fff2a0')
   }
   const r=226-71*smooth((t-65)/20)
   groundRing(x,0,r,37,p[2],t*.19,6*h)
   if(t<50||t>76)flare(x,0,285,50,p[3],.37)
  }
  if(s.fx==='gale'&&a.connected&&t<over){
   inkImpact(4,x,15,421,525+o.y,.55*smooth((t-10)/22),Math.sin(t*.23)*.07)
   for(let j=0;j<4;j++)crescent(x,-133-j*85,121+21*j,t*.21+j*1.21,3.31,14,p,.44)
  }
  if(s.fx==='cannon'&&t<over){
   const z=smooth((t-5)/33)
   flare(f.x-d*86,-154,166*z,127*z,p[1],.72*z)
   for(let j=0;j<11;j++){
    const v=1-(j*.161+t*.041)%1,ang=j*2.3999
    sweep(f.x-d*49+v*185*Math.cos(ang),-182+v*143*Math.sin(ang),f.x-d*72,-195,f.x-d*42,-155,4*z,p[3])
   }
  }
  if(s.fx==='shadow'&&a.connected&&t<over){
   const v=smooth((t-16)/11)*smooth((63-t)/22),r=221-smooth((t-17)/19)*45
   for(let j=0;j<3;j++){
    const x1=x+d*(r+79*j),k=j?241+t%3:243
    sprite(f.id,k,x1,-(46*j+23*Math.sin(t*.18)),-d,1.07,v*(j?.31:1),0,1,.14)
   }
   if(t>=38)for(let q of [-1,1])sweep(x-263,y-160+100*q,x,y-160,x+263,y-160-100*q,5,'#ff3754cc')
  }
  if(s.fx==='thunder'&&a.connected&&t<over){
   for(let i=1;i<=3;i++){
    const tt=t-3*i
    if(tt<hits[0].at)continue
    const cel=m.poses.reduce((v,[k,pose])=>k<=tt?pose:v,144)
    sprite(f.id,cel,f.x-d*67*i,-Tide.curve(s.air,tt),d,1.07,.37/i,0,1,.22)
   }
  }
 }
 if(o.frozen){
  const freeze=hits.find(h=>h.vfx==='freeze').at
  prism42(x,y,smooth((t-freeze+3)/13),t,front,smooth((t-over+22)/15))
 }
 for(const h of hits){
  if(!m.duo&&h!==hits[0]&&!a.connected)continue
  const n=t-h.at
  if(n< -16||n>26)continue
  if(n>0&&!a.hit.has(h))continue
  if(h.vfx==='freeze'||h.vfx==='clutch'||h.vfx==='toss')continue
  C.save()
  const sign=(h.main===false||h.vfx==='shade'&&h.at===35)?-d:d
  C.translate(x,0);C.scale(sign,1)
  impact42(h.vfx,0,y,t,n,front,h===hits.at(-1)?1:.9)
  C.restore()
 }
}
function sceneBackdrop(g,f,z,ground){
 const a=f.action,s=a.move.scene,duo=a.move.duo,t=a.t,last=a.move.hits.at(-1).at
 const focus=g.f[1-f.i]
 const x=640+(focus.x-g.camera)*z,y=ground-(focus.y+150)*z
 const alpha=smooth(t/12)*smooth((a.move.len-t)/22)*(a.missed?.12:1)
 if(alpha<.01)return
 const p=pigment(f.id),q=duo?pigment(duo.first):p
 C.save();C.globalAlpha*=alpha
 const shade=C.createRadialGradient(x,y,83,x,y,743)
 shade.addColorStop(0,'#12082b2e');shade.addColorStop(.61,'#0c081ed7');shade.addColorStop(1,'#080512fa')
 solid(-22,-24,1328,frameHeight+53,shade)
 if(!weaker){
  flare(x,y,603,432,p[1],.16)
  if(duo)flare(x+303*f.dir,y-60,427,363,q[2],.24)
  if(s.fx==='shadow'){
   const r=92+6*Math.sin(t*.07)
   flare(640,264,270,251,'#ff1848',.47)
   C.beginPath();C.arc(640,256,r,0,tau);C.fillStyle='#b5173b';C.fill()
   C.beginPath();C.arc(665,228,r*.92,0,tau);C.fillStyle='#210e23';C.fill()
  }
  const horizontal=s.fx==='cannon'||s.fx==='shadow'
  for(let j=0;j<30;j++){
   const offset=(t*(quiet?0:9)+j*79)%778,b=j%2===0,u=(j*213)%1280
   const clr=(b?p:q)[j%2+2]+'74'
   if(horizontal){
    const X=(b?-160:1290)+(b?1:-1)*(offset*.41)
    sweep(X,offset,X+120,offset+1,X+242,offset+1,j%4+1,clr)
   }else if(u<253||u>1027){
    sweep(u,777-offset,u+12,620-offset,u+30,506-offset,1+j%4,clr)
   }
  }
  if(t>last-2&&t<last+5&&!quiet)solid(-12,-22,1310,frameHeight+50,p[1]+'22')
 }
 C.restore()
}

function linkCard(g){
 const f=g.f[g.cut.i],m=f.action.move,{first,r}=m.duo,n=g.cut.left,held=39-n
 const p=cast[first],q=cast[f.id],a=smooth(Math.min(n,held)/6)
 C.save();C.globalAlpha=a
 solid(0,0,W,H,'#050317bd')
 C.translate(640,355);C.rotate(-.048);C.translate(-640,-355)
 for(let j=0;j<2;j++){
  const id=j?f.id:first,c=cast[id]
  C.save();path(j?[718,157,1345,157,1345,531,558,531]:[-72,157,707,157,547,531,-72,531]);C.clip()
  const shift=(1-a)*160+Math.pow(n/39,2)*48
  portrait(id,j?501+shift:-96-shift,150,885,396,j?-1:1,.368)
  solid(-30,376,1370,165,grad(0,376,0,541,c.deep+'00',c.deep+'f2'))
  for(let l=0;l<46;l++){
   let v=rnd(l+r.key),y=164+v*355,x=(l*419+(j?-1:1)*held*26)%1521-102
   poly([x,y,x+(j?231:-231),y+3,x-41,y+4],l%3?c.lite+'52':ivory+'65')
  }
  C.restore()
 }
 for(let y of [151,529])solid(-60,y,1400,7,grad(0,0,1280,0,p.col,ivory,q.col))
 sweep(714,145,652,328,543,550,19,p.lite)
 if(!weaker)bolt(713,158,551,528,Math.floor(held/4),3,pigment(first))
 word(p.eng,49,505,79,ivory,D,'left',7,351)
 word(q.eng,1231,505,79,ivory,D,'right',7,351)
 slash(393,402,483,135,'#090518f6',22,ivory,3)
 word('T A G    /    F I N I S H',640,440,27,yellow,D,'center',0,390)
 word(m.name,640,508,62,ivory,K,'center',2,434)
 C.restore()
}
function signature(id,t,scale=1){
 const p=pigment(id)
 C.save();C.scale(scale,scale)
 flare(0,0,156,96,p[1],.75)
 for(let k=0;k<6;k++){
  let off=Math.sin(t*.19+k*13)*38
  sweep(-204-k*18,off*1.7,-98,off*.8,3,0,k?4:18,p[k%3+1]+'a6')
 }
 if(id==='ryu'){
  C.rotate(.37*t)
  for(let j=0;j<4;j++){C.rotate(pi*.5);poly([-13,8,-30,-8,27,-68,9,-14,21,0],p[2],white,2.8)}
  orb(0,0,15,15,ink,true);orb(0,0,8,8,p[3],true)
 }else if(id==='sora'){
  for(let j=-1;j<=1;j+=2){
   sweep(-167,-77*j,-60,31*j,61,0,40,p[2])
   sweep(-176,-83*j,-51,19*j,60,0,10,p[4])
   crescent(0,0,75,-1.24+t*.07,2.7,12,p)
  }
 }else if(id==='zin'){
  for(let j=0;j<4;j++)shock(-j*23,0,86-9*j,.68,pi/2,p,1-j*.2)
  poly([-89,-14,-47,-45,30,-39,56,-17,49,33,-40,37,-79,21],p[2],p[4],3)
  for(let j=0;j<4;j++)line([35-3*j,-26+j*15,52-j*3,-20+j*15],p[0],4)
 }else{
  for(let j=0;j<3;j++)crescent(0,0,65-9*j,t*.28+j*2,4,18,p)
  for(let j=0;j<14;j++)glint(Math.cos(j+t*.1)*58,Math.sin(j+t*.1)*53,6,p[3],j)
 }
 flare(0,0,84,33,p[3],.62)
 C.restore()
}

 function arrive(f){
  if(f.action?.move.duo)return -865*(1-clamp(f.action.t/14,0,1))**1.61
  return f.action?.name==='tagIn'?-1100*(1-clamp(f.action.t/24,0,1))**1.67:0
 }
 function entourage(g,f){
  const a=f.action,id=f.id,sc=cast[id].scale
  if(g.tag){
   const out=g.exit[f.i]
   if(out){
    const j=out.id,base=(j==='mira'||j==='kai')?96:84,t=out.age/30
    const cel=cast[j].fresh?(out.down?41:t<.15?8:t<.29?9:10):out.down?(j==='mira'||j==='kai'?33:55):base+(t<.15?12:t<.29?13:21)
    sprite(j,cel,out.x-out.dir*910*t*t,out.down?0:-130*Math.sin(pi*t),out.dir,cast[j].scale,(1-t)**1.5,-out.dir*t*.43)
   }
  }
  if(!a)return
  if(g.opts.mirror&&a.name==='tagIn'&&a.t>9&&a.t<33){
   const t=smooth((a.t-10)/15),fade=smooth((34-a.t)/8),n=cast[id].fresh?(t<.4?31:t<.77?32:33):(id==='kai'||id==='mira'?96:84)+(t<.4?20:t<.77?21:22)
   const dx=160*(1-t)+29
   sprite(id,n,f.x+f.dir*(arrive(f)-dx),-f.y-(1-t)*92-22,f.dir,sc,.49*fade,0,1,.54)
  }
  if(a.move.style41)return
  if(a.move.scene)return
  const m=a.move,join=m.art==='tag',str=m.ultra||m.string
  const age=join?a.t:str&&(a.connected||a.blocked)?a.t-m.hits.at(-1).at+25:-1
  const x=f.x+f.dir*arrive(f),p=pigment(id)
  if(age>0&&age<42){
   if(join&&!weaker&&age>6&&age<29){
    for(let l=3;l>=1;l--){
     let q=age-1.65*l,ph=m.poses[0][1]
     for(let [k,n] of m.poses)if(k<=q)ph=n
     const shift=85*l+1100*(1-clamp(q/24,0,1))**1.67
     sprite(id,ph,f.x-f.dir*shift,-Tide.curve(m.air,q),f.dir,sc,.30*(1-.16*l)*smooth((29-age)/6),0,1,.45)
    }
   }
   C.save()
   C.translate(x,-Math.min(f.y,120)-(join?135:184));C.scale(f.dir,1)
   if(!join)C.globalAlpha=.85
   if(!weaker){
    flare(-93,-56,548,267,p[1],.45)
    for(let j=0;j<10;j++){
     const dy=(rnd(j*6)-.5)*369,dx=-(age*19+j*191)%499
     sweep(dx-471,dy-25,dx-102,dy-14,dx+42,dy,2+3*rnd(j+9),p[2+j%2]+'8b')
    }
   }
   tagSpirit(C,id,age,weaker)
   C.restore()
  }
  if(!m.hits.length||weaker||m.ink4||m.art==='grab'||join)return
  // Build a calligraphic wake from the sweep of the next contact, anchored
  // to the shoulder or the planted foot. Only the wake goes behind the body.
  for(let j=0;j<m.hits.length;j++){
   let h=m.hits[j],dt=a.t-h.at
   if(dt< -7||dt>8)continue
   const kick=h.leg??(m.boot||h.y<94||(str&&id==='mira')),power=str?Math.min(1,.55+j*.061):m.accent?1:.68
   const v=clamp((dt+7)/15,0,1),speed=smooth((dt+7)/7),s=Math.sin(v*pi)
   C.save();C.translate(f.x,-(f.jump?f.y:0));C.scale(f.dir,1);C.globalAlpha*=power*s
   const ey=-(h.contact??h.y),ex=(m.duo?166:h.x)*speed
   const trail=-125-(1-s)*75,from=kick?-42:ey+45,cy=kick?Math.min(ey-44,-260):ey+(j%2?-79:63)
   flare(-16,ey,212,111,p[1],.29)
   sweep(trail,from,-29,cy,ex,ey,kick?55:24,p[1]+'88')
   sweep(trail-26,from,-24,cy-8,ex,ey,kick?17:8,p[2]+'df')
   for(let u=0;u<4;u++){
    const d=rnd(14*j+u+27)-.5
    sweep(trail-172*rnd(u+3),from+d*206,17,cy+d*87,ex,ey+d*16,1+3*rnd(5+u),p[u%2+3])
   }
   if(id==='mira')bolt(trail,from,ex,ey,Math.floor(a.t/3),1.7,p)
   if(id==='kai')plume(32,ey,161,54,Math.PI+(kick?-.38:.25),p,dt)
   if(id==='ren')for(let c=0;c<5;c++)crystal(-138+53*c,ey+Math.sin(.7*c+v)*72,29+21*rnd(c),8,.35-v,p,c)
   if(id==='tae')shock(32,ey,41+v*133,.42,pi*.42,p,1-v)
   flare(20,1,214,22,p[2],s*.45)
   C.restore()
  }
 }

 function draft(ui,ids,opp,prime){
  const fmt=ui.format||'single',cup=fmt==='cup',tag=fmt==='tag'||cup,mode=ui.mode
  const reserve=Tide.partners(...ids,ui.reserves)
  const px=theme===1?'#060822f7':'#0d0a1bf4'
  poly([347,158,933,158,974,631,306,631],px,theme===1?'#47f3eb9e':theme===2?'#efe6ccab':'#fae19677',2)
  ;[['single',tr("일반전")],['tag',tr("태그전")],['cup',tr("태그 토너먼트")]].forEach(([id,name],j)=>box(id,364+j*186,173,179,51,name,fmt===id?yellow:ivory,fmt===id,24))
  for(let j=0;j<2;j++){
   const y=239+j*62,id=ids[j],c=cast[id],label=j?opp:'1P'
   word(TideLang.en&&j&&mode==='training'?'CPU':label,377,y+34,label===tr("연습")?20:26,c.col,label===tr("연습")?K:D,'center')
   roster.forEach((k,n)=>{
    let x=407+65*n
    const sel=k===id,over=click((j?'vs_':'')+k,x,y,61,49)
    slash(x,y,58,49,sel||over?cast[k].lite:'#252236',4,sel?ivory:cast[k].col+'b8',sel?2:1.2)
    if(sel)slash(x-1,y+46,59,4,c.col,1)
    word(cast[k].name,x+31,y+33,21,sel||over?ink:ivory,K,'center',0,54)
   })
   if(tag){
    let who=ui.mirror?id:reserve[j],e=cast[who],x=j?1006:20
    const over=click('partner'+j,x,271,254,106)
    C.save();C.translate(j?1280:0,0);C.scale(j?-1:1,1)
    slash(22,271,244,106,over?'#241736':'#09081bf5',12, e.col,2)
    C.save();path([38,274,133,274,124,374,25,374]);C.clip()
    portrait(who,12,273,130,102,1,.37);C.restore();C.restore()
    let tx=x+(j?70:182)
    word(ui.mirror?'ECHO':TideLang.en?tr('변경'):e.name+'  변경',tx,302,20,e.col,ui.mirror?D:K,'center',0,116)
    word(e.eng+'  ›',tx,347,37,ivory,D,'center',0,122)
    word(Tide.recipe(id,who).name,x+129,257,25,ivory,K,'center',5,249)
   }
  }
  if(tag){
   box('swap',369,366,240,42,ui.mirror?tr("동료 태그"):tr("양쪽 파트너 교환"),ivory,false,21)
   if(cup)word(tr("8팀  /  2인 1조 태그전"),764,395,21,yellow,K,'center')
   else box('mirror',617,366,286,42,ui.mirror?tr("분신 태그  ON"):tr("분신 태그  OFF"),yellow,!!ui.mirror,21)
  }else word(touch?tr("왼쪽 패드로 이동하고 오른쪽 버튼으로 공격하세요"):simple?tr("J  주먹    K  발차기    L  10연타    Y  원거리    I  필살기"):tr("근접 L 두 번은 10연타    ·    기력 100에서 I 필살기"),640,396,21,cast[ui.first].lite,K,'center',0,520)
  if(!cup){
   ;[['cpu',tr("CPU 대전")],['local',tr("2인 대전")],['training',tr("연습")],['friends',tr("친구 대전")]].forEach(([v,label],j)=>box(v,367+j*138,420,130,44,label,mode===v||v==='friends'?yellow:ivory,mode===v,21))
  }else{
   word(tr("8강부터 결승까지 · 매 경기 2라운드 선승"),573,452,20,ivory,K,'center',0,387)
   box('friends',790,420,130,44,tr("친구 대전"),yellow,false,21)
  }
  if(mode==='cpu')box('level',367,473,548,40,tr("난이도    ")+[tr("쉬움"),tr("보통"),tr("어려움")][ui.level]+(tag?tr("      /      초상화를 눌러 동료 변경"):''),ivory,false,21)
  else word(touch?(mode==='local'?tr("두 사람이 한 화면에서 터치로 대전합니다"):tr("연습  ·  거리와 상대 행동은 화면에서 바꿀 수 있습니다")):tag?(mode==='local'?tr("1P   Q      /      2P   숫자 0      ·      태그 공격"):tr("Q  태그    ·    C  거리 변경    ·    B  상대 행동")):mode==='local'?tr("키보드 하나로 두 명이 대전합니다"):tr("기력 무제한    ·    C로 연습 거리 변경"),640,502,21,ivory,K,'center',0,550)
  if(tag&&ui.first==='mira'&&!cup&&simple)word(touch?tr("미라   앞 + 발차기  4연각    뒤 + 발차기  회전 뒤차기    앞 + 강펀치  파워 펀치"):tr("미라    앞 + K  4연각     뒤 + K  회전 뒤차기     앞 + M  파워 펀치"),640,541,20,cast.mira.lite,K,'center',1,553)
  else if(tag)word(touch?(simple?tr("근접 10연타 중 태그를 눌러 합동기를 쓰세요"):tr("근접 연속기 두 번  ·  태그가 빛날 때 누르면 합동기")):(simple?'L':tr("L 두 번"))+tr("  10연타 명중 중  Q      /      공중 연계  +  합동 필살기"),640,542,21,yellow,K,'center',1,560)
  box('start',365,tag?553:534,550,tag?58:71,cup?tr("8강 대진표 보기"):mode==='training'?tr("연습 시작"):tag?tr("태그 대전 시작"):tr("대전 시작"),yellow,true,33)
 }
 function bracket(ui){
  const cup=ui.cup,done=cup.done,active=done?6:cup.index
  const accent=theme===1?'#4feaea':theme===2?'#ffdfae':yellow
  const xs=[44,453,862],w=337,row=50,mid=[190,313,436,559,251.5,497.5,374.5]
  const player=!cup.director
  solid(0,0,W,H,grad(0,0,W,H,'#100d23f8','#110e21ee','#060615fc'))
  const spotlight=done?cup.winners[6]:cup.pairs[active][0],heroes=cup.teams[spotlight]
  const [c,b]=heroes.map(id=>cast[id])
  C.save()
  for(let j=0;j<2;j++){
   let x=794+j*222
   C.save();path([x+40,0,x+248,0,x+208,98,x,98]);C.clip()
   portrait(heroes[j],x,-10,248,126,j?-1:1,.36)
   solid(x,0,252,100,grad(x,0,x+222,0,j?b.deep+'44':c.deep+'44','#08041625'))
   C.restore()
  }
  glow(393,271,358,c.col+'17')
  C.restore()
  solid(40,98,1200,2,'#84719561')
  slash(43,23,6,54,accent,12)
  word('TAG CUP',74,74,64,accent,D)
  word(done?tr("우승  ")+tr(c.name)+'  ×  '+tr(b.name):tr(cup.label)+'   /   '+(cup.director?tr("감독 모드"):cup.watch?tr("관전"):tr("태그 토너먼트")),283,64,31,ivory,K,'left',0,492)
  for(let i=0;i<3;i++){
   const col=active<4?0:active<6?1:2,on=col===i
   word([tr("8강"),tr("준결승"),tr("결승")][i],xs[i]+3,125,20,on?accent:ivory,K)
   word(['QUARTERFINALS','SEMIFINALS','FINAL'][i],xs[i]+w,125,22,on?accent:'#bfb6d1',D,'right')
   if(i<2)for(let j=0;j<(i?1:2);j++){
    const n=4*i+j*2,m=4+2*i+j,v=mid[m]
    const x=xs[i]+w+11,hx=x+21
    for(let a=0;a<2;a++){
     const col=cup.winners[n+a]!==null?accent:'#534963'
     line([x,mid[n+a],hx,mid[n+a],hx,v,xs[i+1]-5,v],col,2.5)
    }
   }
  }
  for(let n=0;n<7;n++){
   const x=xs[n<4?0:n<6?1:2],y=mid[n],victor=cup.winners[n]
   const up=!done&&active===n
   if(up){
    slash(x-7,y-row-8,w+13,2*row+16,accent,8)
    slash(x-4,y-row-5,w+7,2*row+10,'#473242',8)
   }
   for(let j=0;j<2;j++){
    const slot=cup.pairs[n][j],v=y+(j-1)*row+(j?2:-1),win=slot!==null&&victor===slot,out=victor!==null&&!win
    const mine=slot===0&&player
    const bg=win?'#48351c':mine?'#153747':up?'#312841':slot===null?'#19162b':'#221d37'
    slash(x,v,w,row-2,bg,5,win?accent:mine?'#7bfff9':up?'#937855':'#413959',1)
    if(slot===null){
     word((TideLang.en?(n===6?'Semifinal ':'Quarterfinal '):(n===6?'준결승 ':'8강 '))+(2*(n-4)%4+j+1)+(TideLang.en?' winner':'경기 승리 팀'),x+w/2,v+31,19,'#a59cbc',K,'center')
     continue
    }
    let team=cup.teams[slot]
    C.save();if(out)C.globalAlpha=.52
    for(let k=0;k<2;k++){
     let id=team[k],u=x+61*k
     C.save();path([u+6,v+1,u+66,v+1,u+61,v+47,u+1,v+47]);C.clip()
     portrait(id,u,v,66,48,1,.36)
     solid(u,v+44,68,3,cast[id].col);C.restore()
    }
    word(tr(cast[team[0]].name)+' · '+tr(cast[team[1]].name),x+139,v+32,22,win?accent:ivory,K,'left',0,125)
    if(mine)word('1P',x+275,v+32,21,'#77fffb',D,'center')
    word(victor!==null?String(cup.scores[n][j]):mine?'':'CPU',x+w-9,v+34,victor!==null?32:21,win?accent:victor!==null?ivory:'#b7abcf',D,'right')
    C.restore()
   }
  }
  // Spotlight the pair and its actual finisher. Both in-game portraits are
  // shown on the championship screen, even when a reserve scored the KO.
  const x=862
  const mx=x+w*.5
  C.save()
  path([x+16,152,x+w+6,152,x+w-10,292,x,292]);C.clip()
  for(let j=0;j<2;j++){
   let u=x+j*167
   C.save();path([u+12,152,u+181,152,u+165,292,u-4,292]);C.clip()
   portrait(heroes[j],u-7,152,195,140,j?-1:1,.37)
   C.restore()
  }
  solid(x,152,w+12,150,grad(0,165,0,292,'#06071500','#0c08161c','#070613fa'))
  C.restore()
  word(done?'CHAMPIONS':player&&!cup.watch?'1P  TEAM':'ON DECK',mx,281,37,accent,D,'center',4)
  word(c.eng+'  ×  '+b.eng,mx,489,45,ivory,D,'center',0,w-10)
  word(tr("합동기   /   ")+tr(Tide.recipe(...heroes).name),mx,527,22,c.lite,K,'center',0,w)
  word(done?tr("태그 토너먼트 우승"):cup.watch?tr("감독 모드로 관전합니다"):touch?tr("10연타 도중 태그로 합동기"):tr("10연타 도중 Q로 합동기"),mx,576,22,accent,K,'center',0,w)
  solid(0,633,W,87,'#080716f4')
  box('title',42,649,239,53,tr("캐릭터 선택"),ivory,false,22)
  word(done?tr("7경기 종료    ·    8팀 참가"):cup.director?tr("전 경기 관전    ·    2라운드 선승"):tr("8팀    ·    2라운드 선승    ·    다른 경기는 자동 진행"),554,684,20,ivory,K,'center',0,493)
  box(active===0?'start':'again',828,646,397,59,done?tr("새 토너먼트"):tr(cup.label)+(cup.watch?tr(" 관전"):tr(" 시작")),accent,true,25)
 }
 function relayBar(g,i){
  const b=g.bench[i],x=i?993:22,c=cast[b.id],life=b.life,cd=g.tagCD[i]
  const player=g.opts.mode==='online'?i===g.opts.onlineSeat:g.opts.mode!=='director'&&(!i||g.opts.mode==='local')
  const label=!life?'KO':g.canLink(i)?touch?'LINK':i&&g.opts.mode!=='online'?'0 LINK':'Q LINK':cd?Math.ceil(cd/60)+'s':player&&!touch?i&&g.opts.mode!=='online'?'0  TAG':'Q  TAG':'TAG'
  const over=player&&life&&g.play&&click('tag'+i,x,181,265,53)
  const color=g.canLink(i)?yellow:life?(cd?'#b3a7b6':over?white:c.lite):'#868091'
  slash(x,181,257,52,'#0c0b1ae6',8,color,1.4)
  C.save();path([x+10,182,x+73,182,x+65,232,x+2,232]);C.clip()
  portrait(b.id,x,182,78,51,i?-1:1,.37);C.restore()
  word(c.eng+(g.opts.mirror?'  II':''),x+81,213,28,color,D,'left',0,91)
  word(label,x+243,212,24,life&&!cd?yellow:ivory,D,'right')
  solid(x+79,219,163,7,'#372536');solid(x+79,219,163*life/100,7,c.col)
  if(cd&&life)solid(x+78,230,163*(1-cd/480),2,yellow)
 }

 function battle(g){
  const t=g.tick,u=quiet?0:g.shake*(overlay?.35:1)
  let sx=Math.cos(t*2.68)*u,sy=Math.sin(t*2.17)*u*.52
  const tall=frameHeight>720
  const floorShare=g.opts.mode==='local' ? .53 : .625
  const floor=tall ? frameHeight*floorShare : overlay ? 488 : 568
  const ground=floor+g.rise
  if(tall){
   solid(0,0,W,frameHeight,grad(0,0,0,frameHeight,'#201a3c','#12101f','#080614'))
   // Fill the tall view with a centered portion of the stage, then fade its
   // floor into the lower part of the view where the touch controls sit.
   const scale=floor/568
   C.save();C.translate(640+sx*.62,sy*.48);C.scale(scale,scale);C.translate(-640,0)
   stage(t,g.camera,0,g.rise*.14)
   C.restore()
   const fadeEnd=Math.min(frameHeight,scale*710)
   solid(0,ground,W,frameHeight-ground,grad(0,ground,0,fadeEnd,'#100b1d00','#100b1d'))
  }else{
   C.save();C.translate(sx*.62,sy*.48)
   const stageScale=overlay?Math.max(1.08,1.34*wideScale):1
   stage(t,g.camera,0,g.rise*.14,stageScale,1/wideScale,overlay?floor:null)
   C.restore()
  }
  const power=g.f.find(f=>f.action?.move.ultra)
  const scene=g.f.find(f=>f.action?.move.scene)
  const fin=g.effects.find(e=>e.type==='final')
  const stage43=scene?Tide.stage43(scene,g.f[1-scene.i]):null
  let z=g.zoom+(quiet?0:g.punch)+focusZoom(power,fin)
  if(tall)z=Math.min(z*1.17,1160/(g.gap+345))
  if(scene){
   const peak=Math.max(g.f[0].y,g.f[1].y,stage43?.main.y??0,stage43?.assist?.y??0,(stage43?.victim?.y??0)-113)
   z=Math.min(z,Math.max(.32,(ground-(overlay?113:141))/(peak+372)))
   if(scene.action.move.duo)z=Math.min(z,.755)
   if(scene.action.move.scene.grab&&scene.action.connected){
    const t=scene.action.t
    const margin=smooth((t-29)/14)*smooth((72-t)/15)
    z=Math.min(z,(ground-145)/(538+439*margin))
   }
  }
  C.save();C.translate(640,0);C.scale(wideScale,1);C.translate(-640,0)
  if(scene)sceneBackdrop(g,scene,z,ground)
  else if(!overlay)backdrop(g,power,fin,z,ground)
  C.translate(640+sx,ground+sy);C.scale(z,z);C.translate(-g.camera,0)
  let order=g.focus===0?[g.f[1],g.f[0]]:g.f
  for(let f of order){if(stage43?.victim&&f!==scene)continue;drawPerson(f,t,true)}
  if(!weaker)for(let e of g.effects){
   const id=g.f[e.k].id
   if(e.type==='final'&&!overlay)residue(id,e)
   if(e.type==='final'||e.type==='hit'||e.type==='rupture')floorFX(id,e)
  }
  if(!weaker)for(let e of g.trails){let f=g.f[e.i];sprite(f.id,e.pose,e.x-f.dir*e.n*4,-e.y,f.dir,cast[f.id].scale,e.alpha*(1-e.n/10))}
  if(scene)scene42(g,scene,false)
  for(let f of order){entourage(g,f);slipstream(f);strokeFX(f,false)}
  if(stage43)castScene43(g,scene,stage43)
  else for(let f of order){drawPerson(f,t);strokeFX(f,true)}
  ranged(g)
  if(scene)scene42(g,scene,true)
  if((g.tag||g.opts.ranked)&&g.f[0].id===g.f[1].id)for(const f of g.f){
   const clr=f.i?'#ff8b62':'#68faff',x=f.x,y=-f.y-(f.knock?203:375)
   slash(x-33,y-29,58,30,clr,7)
   poly([x-8,y,x+8,y,x,y+10],clr)
   word(g.opts.ranked?(g.opts.onlineSeat===f.i?'YOU':'VS'):f.i?'2P':'1P',x,y-4,27,ink,D,'center')
  }
  for(const e of g.effects){
   if(overlay&&e.type==='final'){
    // Keep the finishing impact at the point of contact in touch play.
    fx(g,{...e,type:'hit',hard:true})
   }else fx(g,e)
  }
  C.restore()
  if(g.whiten>0.01&&!quiet&&!weaker)solid(0,0,W,frameHeight,'rgba(255,242,201,'+(g.whiten*(overlay?.09:.38))+')')
  C.save()
  C.translate(hudInset,menuInset);C.scale(1-2*hudInset/W,1)
  buttonYOffset=menuInset;panelScale=1-2*hudInset/W
  hud(g)
  buttonYOffset=0;panelScale=1
  C.restore()
  if(!overlay&&g.tag&&g.play&&!g.cut){
   for(let f of g.f)if(f.action?.move.duo||g.canLink(f.i)&&(!f.i||g.opts.mode==='local')){
    let linked=f.action.move.duo,c=cast[f.id],b=cast[g.bench[f.i].id],n=f.combo
    C.save();C.translate(640,628)
    slash(-241,-32,464,71,'#070615ef',17,b.col,2)
    slash(-238,-31,6,69,c.col,17)
    word(linked?b.eng+'  ×  '+c.eng:touch?'LINK':!f.i?'Q  LINK':'0  LINK',-127,7,30,yellow,D,'center',0,177)
    word(linked?f.action.move.name:tr("공중 연계  +  합동기"),84,7,24,ivory,K,'center',0,245)
    const slots=linked?linked.count+linked.r.extra:10
    for(let j=0;j<slots;j++)slash(-207+410*j/slots,19,410/slots-3,7,n>j?(linked&&j>=linked.count?yellow:c.col):'#544461',3)
    C.restore()
   }
  }
  if(!overlay&&power&&g.play&&!g.cut&&!g.training){
   const a=power.action,m=a.move,n=a.landed||0,cap=m.hits.length
   if(!a.missed){
    const c=cast[power.id],col=n===cap?yellow:c.lite
    C.save();C.translate(640,634)
    slash(-163,-31,315,54,'#09071adf',11)
    word(m.name,-147,3,23,col,K,'left',0,193)
    word(n+' / '+cap,144,4,29,col,D,'right',0,85)
    C.restore()
   }
  }
 }
 function lobby(ui){
  let t=ui.t,mode=ui.mode,ids=[ui.first,ui.second],opp=mode==='local'?'2P':mode==='training'?tr("연습"):'CPU'
  stage(t,0,.16)
  solid(0,0,W,H,grad(0,0,0,H,'#0a0620ba','#140c1812','#09091ae9'))
  const prime=theme===1?az:theme===2?paper:yellow
  for(let i=0;i<2;i++){
   let id=ids[i],c=cast[id]
   let x=i?1280:0,d=i?-1:1
   C.save();C.translate(x,0);C.scale(d,1)
   const edge=theme===2?paper:theme===1?i?pink:az:c.col
   if(theme===1){C.shadowColor=edge;C.shadowBlur=32}
   poly([-12,0,384,0,294,649,-12,649],edge)
   C.shadowBlur=0
   C.save();path([-12,0,374,0,284,649,-12,649]);C.clip()
   portrait(id,-63-4*Math.cos(t*.015+i),-5,466,675,1,.397)
   solid(0,0,480,650,grad(0,140,0,650,'#08061100','#120f1c11','#140e1cdb','#0b0917'))
   for(let j=0;j<7;j++)poly([0,634-j*10,0,641-j*10,169,599-j*10],c.col+'43')
   if(theme===2)brush(0,470,320,136,'#151313da')
   C.restore()
   for(let j=0;j<3;j++)slash(304+11*j,552,6,69,edge,-9)
   C.restore()
   const tx=i?1253:27,alignment=i?'right':'left'
   word(c.eng,tx,555,119,ivory,D,alignment,6,260)
   word(TideLang.en?tr(c.style):c.name+'  /  '+c.style,tx,605,26,c.lite,K,alignment,5,264)
   const label=i?opp:'1P'
   slash(i?1156:28,395,87,49,edge,10,ink,3)
   word(TideLang.en&&i&&mode==='training'?'CPU':label,i?1204:76,433,label===tr("연습")?26:38,ink,label===tr("연습")?K:D,'center')
  }
  logo(419,102,.88)
  word(tr("1P   홈 무대     /     ")+tr(courts[home]),640,142,23,cast[home].lite,K,'center',4)
  draft(ui,ids,opp,prime)
  solid(0,649,W,71,'#0b0918f7')
  word('V.4.4',26,696,27,prime)
  box('world',111,658,159,51,tr("세계 랭킹전"),theme===1?az:yellow,true,22)
  box('director',285,661,176,45,tr("감독 모드"),prime,false,21)
  box('easy',475,661,213,45,simple?tr("간편 조작  /  변경"):tr("기존 조작  /  변경"),ivory,false,21)
  box('settings',702,661,199,45,touch?tr("설정"):tr("설정    ESC"),ivory,false,21)
  box('mute',915,661,140,45,ui.muted?tr("소리 켜기"):tr("소리 끄기"),ivory,false,20)
  box('language',1069,658,185,51,TideLang.label,az,false,23)
 }
 function settings(ui,g){
  solid(0,0,W,H,'#060412db')
  const pale=theme===1?az:theme===2?paper:yellow
  poly([130,37,1171,37,1149,683,108,683],'#0e0e1efc','#bbb3b7',2)
  word(tr("설정"),170,115,TideLang.en?32:50,ivory,K,'left',0,138)
  if(g?.opts.mode!=='online')box('easy',327,69,337,56,simple?tr("간편 조작  /  변경"):tr("기존 조작  /  변경"),pale,false,24)
  box('guide',696,69,370,56,tr("조작과 기술표"),yellow,true,25)
  word(tr("버튼과 타격 효과"),177,176,22,ivory,K)
  const active=theme
  for(let i=0;i<3;i++){
   let x=174+316*i,y=199,w=294,h=243,on=active===i,hover=click('skin'+i,x,y,w,h)
   const cc=[yellow,az,vermilion][i]
   theme=i
   solid(x,y,w,h,hover||on?'#302944':'#1b192b')
   C.strokeStyle=hover||on?cc:'#433f56';C.lineWidth=on?4:1;C.strokeRect(x,y,w,h)
   C.save();C.beginPath();C.rect(x+3,y+3,w-6,h-6);C.clip()
   C.translate(x+w/2,y+83);C.scale(.62,.62)
   let effectAge=quiet?.21:((time+46)%96)/96
   C.scale(.81,.81)
   const preview={n:4+14*Math.abs(effectAge-.5)*2,duration:26,d:1,type:'hit',hard:true,seed:32}
   contact(g?g.f[0].id:ui.first,preview);C.restore()
   if(on){slash(x+8,y+9,60,29,cc,6);word(tr("선택"),x+41,y+31,17,i===2?white:ink,K,'center',0,53)}
   plate(x+34,y+167,224,54,themes[i],true,25,yellow,K,pressed==='skin'+i)
  }
  theme=active
  box('mute',172,477,218,52,ui.muted?tr("소리 끔"):tr("소리 켬"),ivory,false,22)
  box('voices',406,477,218,52,ui.voices===false?tr("기합 끔"):tr("기합 켬"),ivory,false,22)
  box('quiet',640,477,218,52,ui.quiet?tr("흔들림 끔"):tr("흔들림 켬"),ivory,false,22)
  box('effects',874,477,218,52,ui.reduced?tr("효과 약하게"):tr("효과 강하게"),ivory,false,22)
  box('language',873,139,197,47,TideLang.label,az,false,22)
  if(!ui.webApp)box('wide',172,538,218,34,tr("전체 화면"),ivory,false,19)
  if(g){
   box('title',176,577,287,63,ui.online?tr("방 나가기"):tr("캐릭터 선택"),ivory,false,24)
   if(!ui.online)box('again',490,577,286,63,ui.demo?tr("다시 보기"):tr("처음부터"),ivory,false,24)
   box('resume',802,577,289,63,tr("계속하기"),yellow,true,24)
  }else{
   box('demo',214,571,381,65,tr("시범 대전   /   렌 vs 태"),ivory,false,23)
   box('resume',627,571,411,65,tr("선택 완료"),yellow,true,27)
  }
 }
 function modal(ui,g){
  const winner=g.f[g.winner]
  solid(0,0,W,H,'#0c071bc7')
  slash(362,104,528,525,'#100e1afe',28,ivory,3)
  word((g.opts.mirror?cast[winner.id].eng+' II':g.tag?cast[winner.id].eng+' + '+cast[g.bench[g.winner].id].eng:cast[winner.id].eng)+' WINS',640,230,g.tag?63:92,yellow,D,'center',0,474)
  word(g.wins.join('   :   '),640,307,67,white,D,'center')
  word(tr("최대 연속 타격   ")+hitCount(g.stats[g.winner].max,'회'),640,358,22,ivory,S,'center')
  if(ui.ranked){word(tr("경기 결과 확인 중"),640,469,30,yellow,K,'center');return}
  box('again',465,403,350,65,ui.demo?tr("다시 보기"):tr("다시 대전"),yellow,true,25)
  box('title',465,498,350,59,ui.online?tr("방 나가기"):tr("캐릭터 선택"))
 }
 function paint(ui,g){
  home=g?g.opts.first:ui.first;simple=ui.easy!==false;touch=!!ui.touch;overlay=!!ui.overlay;frameHeight=ui.frameHeight||H
  wideScale=ui.wideScale||1;menuInset=ui.menuInset||0;hudInset=ui.hudInset||0
  buttons=[];quiet=!!ui.quiet;weaker=!!ui.reduced;theme=ui.theme||0;pressed=ui.pressed||'';time=ui.t
  C.save();C.scale(C.canvas.width/W,C.canvas.height/frameHeight)
  if(!g){if(ui.cup){stage(time,0,.15);bracket(ui)}else lobby(ui)}
  else{
   battle(g)
   if(ui.director&&g.phase!=='result'&&!g.cut){
    box('speed',735,frameHeight-61,139,39,(ui.speed||1)+(TideLang.en?'×':' 배속'),yellow,false,19)
    slash(406,frameHeight-61,139,39,ink,9,ivory,1);word(tr("감독 모드"),480,frameHeight-33,21,ivory,K,'center')
    if(g.play){
     for(let i=0;i<2;i++){
      const r=g.stats[i],x=i?876:404
      slash(x-117,143,232,32,'#090716c9',6)
      word(tr("명중 ")+r.hits+tr("    가드 ")+r.blocks+tr("    최고 ")+hitCount(r.max,'타'),x,166,18,cast[g.f[i].id].lite,K,'center',2,220)
     }
    }
   }
   if(ui.demo&&g.phase!=='result'){slash(741,659,132,38,ink,9,yellow,2);word(tr("시범 대전"),811,687,21,yellow,K,'center')}
   if(g.cut)buttons=[];
   if(g.phase==='result'){
    buttons=[]
    if(ui.cup)centeredPanel(()=>bracket(ui))
    else if(!ui.portrait)centeredPanel(()=>modal(ui,g))
   }
   else if(!g.cut){
    if(!overlay&&!ui.matchMenu)box('pause',561,frameHeight-61,158,39,touch?tr("설정"):tr("ESC   설정"),ivory,false,18)
    if(g.training&&!overlay)box('reset',733,frameHeight-61,106,39,tr("초기화"),ivory,false,18)
   }
  }
  if(ui.padSettings)buttons=[]
  else if(ui.pause&&!ui.book){buttons=[];solid(0,0,W,frameHeight,'#060412bb');centeredPanel(()=>settings(ui,g))}
  ripple()
  C.restore()
 }
 return {paint,tap,point(x,y){mx=x;my=y;const hit=buttons.slice().reverse().find(b=>x>b.x&&y>b.y&&x<b.x+b.w&&y<b.y+b.h);return hit&&hit.id},buttons:()=>buttons,stage}
}
return {Painter}
})()
