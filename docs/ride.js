const cv=$('#scene'),g=cv.getContext('2d'),tau=Math.PI*2,{sin,cos,max,min,abs}=Math
let W,H,unit,last=0,t=0,x=0,aim=0,dir=0,drag=false,dist=0,count=0,points=0,items=[],jump=0,slow=0,clock=0,notice=0,spin=false,shot=null,finish=704
function resize(){W=innerWidth;H=innerHeight;unit=min(W/9,H/10);let s=min(devicePixelRatio,1.6);cv.width=W*s;cv.height=H*s;g.setTransform(s,0,0,s,0,0)}
resize();onresize=resize
function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,tau);g.fill()}
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function poly(c,...p){g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
function line(c,w,...p){g.strokeStyle=c;g.lineWidth=w;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
function glow(x,y,r,c){let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,c);a.addColorStop(1,c.slice(0,7)+'00');oval(x,y,r,r,a)}
function at(x,y,s,draw){g.save();g.translate(x,y);g.scale(s,s);draw();g.restore()}
let lives=3,immunity=0,restartDelay=0,velocity=0,lean=0,giftFlash=0
function start(){
spin=false;hudCache='';
lives=3;immunity=restartDelay=velocity=lean=giftFlash=0
page('play','');main.innerHTML='<div id=hud></div><strong id=toast></strong><div class=keys><nav><button id=left aria-label="Влево">‹</button><button id=right aria-label="Вправо">›</button></nav><button class=cta id=act>'+acts[level]+'</button></div>'
x=aim=dir=dist=count=points=slow=jump=notice=0;clock=-3;shot=null;drag=false;items=[]
const trackLanes=[0,0,-1,1,1,0,-1,-1,0,1,0,-1]
for(let i=0;i<27;i++){
  let lane=trackLanes[i%12],z=38+i*24
  let kind=i%3===1?'ice':level<2?'gift':level===2?'man':'target'
  if(level===1&&i%6===5)kind='ramp'
  items.push({z,x:lane*2.28,kind})
  if(kind==='ice'&&level<2)items.push({z,x:(lane===0?(i%2?1:-1):0)*2.28,kind:'gift'})
}
for(let side of [-1,1]){let el=$(side<0?'#left':'#right');el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);dir=side};el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>{dir=0;aim=x}}
$('#act').onpointerdown=action;track(level==3?0:1);say(6);hud()}
main.onpointerdown=e=>{if(mode=='play'&&e.target===main){drag=true;main.setPointerCapture(e.pointerId);steer(e)}}
function steer(e){if(drag)aim=max(-2.7,min(2.7,(e.clientX-W/2)/unit))}
main.onpointermove=steer;main.onpointerup=main.onpointercancel=main.onlostpointercapture=()=>drag=false
onkeydown=e=>{if(mode!='play'||paused)return;if(e.key=='Escape')pauseGame();if(e.key=='ArrowLeft'||e.code=='KeyA')dir=-1;if(e.key=='ArrowRight'||e.code=='KeyD')dir=1;if(e.code=='Space'){e.preventDefault();if(!e.repeat)action()}}
onkeyup=e=>{if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){dir=0;aim=x}}
onblur=()=>{dir=0;drag=false;aim=x}
function tell(s){$('#toast').textContent=s;notice=1.15}
let hudCache=''
function hud(){
  const h=$('#hud'),label=clock<0?'Старт через '+Math.ceil(-clock):[ 'Подарки','Подарки','Снеговики','Доставка'][level]+' '+count+' / 5'
  let state=[label,lives,points,Math.floor(dist/4),giftFlash>0].join('/')
  if(hudCache===state&&h.innerHTML)return
  hudCache=state
  h.innerHTML='<div class="readings"><span class="hp" aria-label="Жизней '+lives+'">'+'♥'.repeat(lives)+'<i>'+'♥'.repeat(3-lives)+'</i></span><b class="'+(giftFlash>0?'golden':'')+'">'+label+'</b><span>'+points+' оч.</span></div><progress max="'+finish+'" value="'+dist+'"></progress>'
}
function hit(){
 if(immunity>0||lives<=0)return
 lives--;immunity=1.55;slow=hero===1?.32:.85
 fx(172,.35,34)
 if(!lives){restartDelay=1.45;tell('Жизни закончились. Ещё раз!')}
 else tell('−1 ♥')
 hud()
}
function win(o,bonus=100){o.done=true;giftFlash=.55;count++;points+=bonus*(hero==2?2:1);fx();tell(level==3?'Доставлено!':level==2?'Точно в цель!':'+ '+bonus*(hero==2?2:1))}
function range(o){return (o.kind=="target"||o.kind=="man")&&!o.done&&abs(o.x-x)<1.25&&o.z-dist> -2&&o.z-dist<(level==2?42:19)}
function action(){if(paused||clock<0||lives===0)return
if(level<2){if(jump>0)return;jump=1;spin=level==1&&items.some(o=>o.kind=='ramp'&&abs(o.z-dist)<13&&abs(o.x-x)<1.4);if(spin){points+=300;tell('Вращение! +300')}fx(230,.22,720)}
else{let o=items.find(range);fx(600,.2,80);shot={x,z:dist,time:.28,target:o};if(o)win(o);else tell(level==2?'Прицельтесь!':'Ближе к мишени!')}}
function update(dt){
 if(restartDelay>0){restartDelay-=dt;if(restartDelay<=0)start();return}
 clock+=dt;if(clock<0){hud();return}
 if(dir)aim=max(-2.75,min(2.75,x+dir*1.6))
 const v=max(-8.8,min(8.8,(aim-x)*13))
 velocity+=(v-velocity)*(1-Math.exp(-dt*19))
 lean+=(velocity/9-lean)*(1-Math.exp(-dt*9))
 x=max(-2.75,min(2.75,x+velocity*dt))
 jump=max(0,jump-dt*(hero===3?.83:1));slow-=dt;immunity=max(0,immunity-dt);giftFlash=max(0,giftFlash-dt)
 dist+=dt*(slow>0?6:hero===4?17:15)
 if(shot&&(shot.time-=dt)<0)shot=null
 for(let o of items){
   if(o.done||o.passed||o.z>dist+.65)continue
   o.passed=true
   let gap=abs(x-o.x)
   if(o.kind==='gift'&&gap<(hero===0?1.64:1.09))win(o)
   if(o.kind==='ice'&&gap<1.21&&sin(jump*Math.PI)<.34)hit()
   if(o.kind==='ramp'&&gap<1.15&&jump<=0){jump=1;spin=true;points+=150;tell('Трамплин! +150')}
 }
 if(!lives)return
 if((notice-=dt)<0)$('#toast').textContent=''
 hud();if(dist>=finish)result()
}
function tree(){box(-.11,-1,.22,1,'#503041');for(let i=0;i<3;i++){let w=1.15-i*.19,y=-i*.78-.28;poly('#144560',-w,y,0,y-2,w,y);poly('#24607a',0,y,0,y-2,w,y);poly('#e3faff',-w*.93,y-.15,0,y-2,w*.93,y-.15,.12,y-.46,-.4,y-.17,-.58,y-.32);for(let j=-1;j<2;j++){let xx=j*w*.49,yy=y-.16-abs(j)*.14;glow(xx,yy,.23,'#ffbc44');oval(xx,yy,.043,.043,'#fff6b3')}}}
function cabin(){box(-1.4,-1.7,2.8,1.7,'#72384a');box(.8,-2.9,.36,1.3,'#873746');poly('#51283b',-1.8,-1.6,0,-3,1.8,-1.6);line('white',.22,-1.8,-1.6,0,-3,1.8,-1.6);for(let a of [-.8,.8]){glow(a,-1,1,'#ffc55c');box(a-.27,-1.3,.54,.67,'#ffda82');box(a-.02,-1.3,.04,.67,'#984820')}}
function object(o){let c=range(o)?'#13b574':'#ffac2a';oval(0,0,.7,.13,'#486c9e66')
if(o.kind=='gift'){glow(0,-.6,1.45,'#ffec89');let y=-.86+.1*sin(t*4);box(-.44,y,.88,.76,'#c42540');box(-.5,y,.99,.2,'#fb4854');box(-.09,y,.18,.76,'#ffce46');for(let d of [-1,1])line('#ffe68f',.09,0,y,d*.35,y-.12,d*.18,y-.26,0,y)}
if(o.kind=='ice'){oval(0,-.18,.84,.46,'white');line('#973540',.055,0,-.6,0,-1.36);poly('#ed3546',0,-1.4,.65,-1.17,0,-1)}
if(o.kind=='ramp'){poly('#e09a26',-.8,0,-.62,-.75,.62,-.75,.8,0);line('white',.1,-.4,-.25,0,-.52,.4,-.25)}
if(o.kind=='man'){oval(0,-.62,.64,.66,'#fff');oval(0,-1.44,.5,.49,'white');box(-.34,-2.31,.68,.54,'#223455');box(-.59,-1.91,1.18,.13,'#243354');box(-.46,-1.13,.92,.19,'#e82f41');for(let d of [-1,1])oval(.2*d,-1.54,.065,.065,'#102844');poly('orange',0,-1.42,.38,-1.32,0,-1.28);if(range(o))line(c,.09,-.7,-2.53,.7,-2.53)}
if(o.kind=='target'){at(0,.4,.68,cabin);for(let i=3;i>0;i--)oval(0,-1.6,.32*i,.32*i,i==2?'white':c)}}
function face(i,a,b,r){oval(a,b,r+.05,r+.05,'#ffdf8e');g.save();g.beginPath();g.arc(a,b,r,0,tau);g.clip();if(imgs[i]?.naturalWidth)g.drawImage(imgs[i],a-r,b-r,2*r,2*r);g.restore()}
function team(){let y=sin(t*9)*.025;g.translate(0,y)
if(level==1){g.rotate(spin?jump*tau:dir*.17);oval(0,0,1.05,.18,'#aa2642');line('#20324f',.22,-.53,0,0,-.69,.46,0);line('#be2737',.22,-.81,-.75,0,-1.02,.8,-.84);oval(0,-.88,.38,.52,'#da3443');face(hero,0,-1.6,.53);return}
for(let d of [-1,1]){line('#945023',.09,0,-1.14,d*.28,-2.45);line('#ffcf6d',.1,d*1.27,-.47,d*1.37,-.07,d*.36,0)}
if(hero!=4){at(0,-2.48,.84,()=>{for(let d of [-1,1]){line('#3b2020',.12,d*.14,0,d*.24,.25*sin(18*t+d));line('#a45621',.062,d*.17,-.71,d*.33,-1.13,d*.29,-1.35,d*.33,-1.13,d*.52,-1.26);oval(d*.39,-.63+.09*sin(16*t),.14,.33,'#281923')}oval(0,-.3,.3,.54,'#251921');box(-.32,-.43,.64,.12,'#ee2733');oval(0,-.7,.35,.34,'#271b21');for(let d of [-1,1])oval(.15*d,-.76,.06,.036,'#dc9953');oval(0,-.55,.2,.13,'#b8733b');oval(0,-.58,.09,.07,'#110f17')})}
else glow(0,-2.18,1.35,'#ffda68')
let fam=[0,1,2,3].filter(i=>i!=hero)
poly('#741c30',-1.41,-.46,-1.26,-1.29,1.26,-1.29,1.41,-.46)
fam.forEach((i,j)=>{let a=(j-(fam.length-1)/2)*(hero==4?.69:.89);oval(a,-1,.42,.55,['#ffdba3','#164562','#cf6386','#344251'][i]);face(i,a,-1.53,.34)})
oval(0,-.71,.55,.52,'#ec3644');face(hero,0,-.99,.42)
for(let d of [-1,1]){line('#90273a',.19,d*.34,-.68,d*.61,-.93);oval(d*.61,-.93,.11,.13,'#ffd473')}
poly('#c32137',-1.52,-.82,-.81,-.54,.81,-.54,1.52,-.82,1.25,-.15,-1.25,-.15);line('#ffdc83',.075,-1.52,-.82,-.81,-.54,.81,-.54,1.52,-.82);oval(0,-.36,.12,.12,'#ffe4a0')}
function world(){let h=H*.28,base=H*.76,sky=g.createLinearGradient(0,0,0,h*1.45);sky.addColorStop(0,level==1?'#256da0':'#101746');sky.addColorStop(.7,level==3?'#504382':'#5998bb');sky.addColorStop(1,'#ffd1a4');box(0,0,W,H,sky);glow(W*.71,h*.65,unit*2,'#fff4ab');oval(W*.71,h*.65,.55*unit,.55*unit,'#ffedbc')
for(let i=-1;i<W/H*5+2;i++){let a=i*H*.23-x*6,b=h*(.43+.3*abs(sin(i*34)));poly('#5478a1',a-H*.31,h*1.4,a,b,a+H*.32,h*1.4);poly('#d5ebff',a-H*.16,(h*1.4+b)/2,a,b,a+H*.16,(h*1.4+b)/2,a+.03*H,b+.055*H,a-.04*H,b+.09*H)}
let road=level==3?'#647cb4':'#b4d2ee';box(0,h*1.24,W,H,road)
function proj(a,z){let k=14/(14+z);return [W/2+unit*k*a,h+(base-h)*k,k*unit]}
for(let j=0;j<33;j++){let z=156-j*5-dist%5,[l,y,s]=proj(-3.55,z),[b,Y,S]=proj(3.55,max(-10,z-5));poly(level==3?'#8093c8':(j+Math.floor(dist/5))%2?'#ebf6ff':'#dfedff',l,y,W-l,y,b,Y,W-b,Y);for(let d of [-1,1])line('#ffdd9f',s*.07,W/2+d*s*3.6,y,W/2+d*S*3.6,Y)}
let all=[];for(let i=Math.floor(dist/6);i<dist/6+24;i++)for(let d of [-1,1])all.push({x:d*(4.8+abs(sin(i*34+d))*1.8),z:i*6,decor:(i+d)%4?tree:cabin})
all.push(...items.filter(o=>!o.done));for(let o of all.sort((a,b)=>b.z-a.z)){let z=o.z-dist;if(z< -5||z>143)continue;let [a,b,s]=proj(o.x,z);if(a<-2*s||a>W+2*s)continue;at(a,b,s,()=>o.decor?o.decor():object(o))}
let X=W/2+x*unit;oval(X,base,1.4*unit,.23*unit,'#2f476544');at(X,base-sin(jump*Math.PI)*unit*1.7,unit*.86,team)
if(shot){let k=1-shot.time/.28,o=shot.target,[a,b,s]=proj(o?o.x:x,o?o.z-dist:25);oval(X*(1-k)+a*k,base-unit-(base-unit-b+s)*k-unit*sin(k*Math.PI),9,9,level==2?'white':'#ff4727')}}
let lastScene=false,sceneMode="";function frame(ms){let dt=min(.125,Math.max(0,(ms-last)/1000));last=ms;if(!paused)t+=dt;g.clearRect(0,0,W,H);if(mode=='play'&&!paused)update(dt)
if(alpine){try{if(mode==="pick"||(mode=="play"&&!paused)||!lastScene||sceneMode!==mode)alpine(t,mode=="play");lastScene=true;sceneMode=mode}catch(err){console.error(err);alpine=null;$('#alpine').style.display='none'}}
if(!alpine){if(mode=='play')world();else if(mode=='home'){let a=W<=H;at(W*(a?.5:.72),H*(a?.43:.75),Math.min(W/7,H/7),()=>{if(imgs.length)team();else cabin()})}}
for(let i=1;i<105;i++)oval((i*773+22*sin(t*.7+i))%W,(i*131+t*(12+i%57))%H,.55+i%4*.45,.55+i%4*.45,'#ffffffa1')
if(mode==='play'&&immunity>1.12){
g.save();g.globalAlpha=(immunity-1.12)*.56;box(0,0,W,H,'#ef3641');g.restore()}
if(mode=='end')for(let i=0;i<3;i++){let k=(t*.48+i/3)%1;g.globalAlpha=1-k;for(let j=0;j<46;j++)oval(W*[.14,.86,.55][i]+cos(j*8)*k*145,H*(.2+i*.23)+sin(j*8)*k*145+k*k*60,2,2,['#ffea87','#fc887e','#7efbff'][i]);g.globalAlpha=1}
requestAnimationFrame(frame)}
requestAnimationFrame(frame)
