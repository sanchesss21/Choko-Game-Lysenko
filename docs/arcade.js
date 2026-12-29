
/* Sasha Games arcade expansion */
const style=document.createElement('style');
style.textContent=`
body{font-family:system-ui;background-color:#080b13}#brand{visibility:visible!important}body.home #brand{visibility:hidden!important}
body.pick #mist,body.mapview #mist,body.story #mist{background:radial-gradient(ellipse at 24% 50%,#57311d99,#090d18f5 75%);backdrop-filter:blur(12px)}
body.pick .character-art{border:0;background:transparent;box-shadow:none;overflow:hidden;isolation:isolate;perspective:900px}
body.pick .character-art img{animation:heroEnter .65s cubic-bezier(.13,.8,.2,1) both,heroIdle 4s ease-in-out .65s infinite;filter:contrast(1.15) saturate(.83);mask-image:linear-gradient(black 85%,transparent)}
.character-art:after{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,#ffcf7a66 49%,transparent 60%);animation:scan .75s ease-out both;pointer-events:none}
@keyframes heroEnter{from{opacity:0;transform:translateX(-25%) scale(1.2) rotateY(-24deg);filter:brightness(3) blur(12px)}to{opacity:1;transform:none}}
@keyframes heroIdle{50%{transform:scale(1.045) translateY(-5px)}}@keyframes scan{from{transform:translateX(-100%)}to{transform:translateX(110%)}}
body.pick h2,body.mapview h2,body.story h2{font-family:Impact,'Arial Black',system-ui;font-weight:900;text-transform:uppercase;letter-spacing:-.035em}
body.pick .character-details{animation:detail .4s both}@keyframes detail{from{opacity:0;transform:translateX(30px)}}
body.pick .cta,body.mapview .cta,body.story .cta{background:#f7b83d;color:#131016;border-radius:4px;text-transform:uppercase}
body.mapview .map button{border-radius:5px;background:linear-gradient(125deg,#49291d,#101827 70%);border-left:4px solid #e8ad45}
body.mapview .map button b{font-family:system-ui;font-weight:900;text-transform:uppercase}
body.splash #mist{background:#07090e;backdrop-filter:none}.studio{font:900 clamp(42px,11vw,120px)/.95 system-ui;letter-spacing:-.08em;text-transform:uppercase}.studio em{display:block;font-size:.32em;letter-spacing:.32em;color:#f2bd5a;font-style:normal;margin-top:24px}.studio .star{display:block;color:#f2bd5a;font-size:1.2em;animation:starIn .8s cubic-bezier(.2,.9,.3,1) both;text-shadow:0 0 65px #ffb331}.studio strong{display:block;animation:detail .8s .3s both}@keyframes starIn{from{transform:translate(-45vw,-35vh) rotate(-240deg) scale(.1);opacity:0}to{transform:none;opacity:1}}
body.arcade #mist{background:#080e19ee;backdrop-filter:none}body.arcade main{padding:68px 8px 12px;overflow:hidden;touch-action:none}.arcade-shell{width:min(95vw,780px);margin:auto;display:grid;gap:8px}.arcade-hud{display:flex;justify-content:space-between;align-items:center;font-weight:800;letter-spacing:.04em}.arcade-hud b{color:#ff785e}.arcade-board{position:relative;width:100%;height:min(65dvh,520px);border:1px solid #c28d4b;border-radius:12px;overflow:hidden;background:#121d2b;box-shadow:0 0 40px #ffb43b22}.arcade-board canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:auto;touch-action:none}.arcade-help{font-size:13px;color:#cbd5e1;margin:0}.arcade-shell button{padding:9px 16px;border-radius:5px}.lane-hint{position:fixed;bottom:115px;left:50%;transform:translateX(-50%);font-size:12px;background:#081323b8;padding:7px 12px;border-radius:20px;pointer-events:none}
@media(prefers-reduced-motion:reduce){.studio *,body.pick .character-art img,.character-art:after{animation:none!important}}
`;document.head.append(style);
music[1].src='drop.mp3';voice.preservesPitch=false;voice.defaultPlaybackRate=.93;
scores=[0,0,0,0];try{scores=JSON.parse(localStorage.arcade27)||scores}catch{}
save=function(){try{localStorage.arcade27=JSON.stringify(scores);localStorage.choko27=JSON.stringify([vol,[0,0,0,0],muted])}catch{}}
const oldHome=home,oldBegin=begin,oldStory=story,oldPick=selectHero,oldMap=mapView,oldBrief=brief,oldStart=start,oldPage=page,oldSettings=settings,oldResult=result;
let fromMenu=false,arcade=null,entry='home';
const gameNames=['Сани: зимний форсаж','Снежный тир','Охота Чоко','Код подарка'];
const descriptions=['Три полосы · прыжки · подарки','Натяни снежок и сбей мишени','Лови кости, лапки и карамель','Запомни и повтори комбинацию'];
let returning=false;function backOne(){if(dlg.open){dlg.close();return}switch(mode){case 'splash':case 'story':home();break;case 'pick':if(fromMenu){fromMenu=false;mapView()}else story();break;case 'mapview':if(entry==='home')home();else {returning=true;fromMenu=false;selectHero(hero);returning=false}break;case 'brief':mapView();break;case 'play':case 'arcade':brief(level);break;case 'result':brief(level);break;case 'end':mapView();break;default:home()}}
$('#brand').textContent='← Назад';$('#brand').onclick=backOne;
page=function(m,h){if(arcade){arcade.stop=true;arcade=null}oldPage(m,h);$('#brand').textContent='← Назад';$('#brand').hidden=m==='home';main.onpointerdown=main.onpointermove=main.onpointerup=null;$('#pauseBtn').hidden=!['arcade','play'].includes(m)};
home=function(){oldHome();main.querySelector('section').innerHTML='<small>★　SASHA GAMES　 /　 2027</small><h1>ЧОКО<span>спасает</span><b>Новый год</b></h1><nav></nav>';main.querySelector('nav').innerHTML=button('Начать игру','begin()')+button('Меню игр','begin(true)','')};
begin=function(skip){try{ac??=new AudioContext();ac.resume()}catch{};track(1);if(skip){entry='home';mapView();return}page('splash','<div class=studio><span class=star>★</span><strong>Sasha Games</strong><em>Presents</em></div><p>'+button('Продолжить','story()','')+'</p>');fx(125,.7,30);timer=setTimeout(()=>{if(mode==='splash'&&!dlg.open)story()},3100)};
story=function(){page('story','<div class="selection"><div class="character-art"><img src="frost.webp" alt="Дед Мороз"></div><div class="character-details"><small>31 декабря　 /　 23:45</small><h2>Дед Мороз</h2><p>Лысенко, до полуночи пятнадцать минут. Помогите развезти подарки! Я достал сани. Чоко — права.</p>'+button('Выбрать героя','selectHero()')+'</div></div>');say(7)};
selectHero=function(n){if(mode==='mapview'&&!returning)fromMenu=true;if(mode==='story')fromMenu=false;if(!fromMenu)entry='pick';oldPick(n);main.querySelector('small').textContent='CHOOSE YOUR CHARACTER';fx(90,.5,28);main.querySelector('.cta').textContent='Выбрать　ⓧ'};
mapView=function(){page('mapview','<small>SASHA GAMES / '+names[hero]+'</small><h2>Меню игр</h2><div class=map>'+gameNames.map((n,i)=>button('<small>0'+(i+1)+' / '+(scores[i]?'★ '+scores[i]:'ARCADE')+'</small><b>'+n+'</b><em>'+descriptions[i]+'</em>','brief('+i+')','')).join('')+'</div><nav>'+button('Сменить бойца','selectHero(hero)','')+button('Поздравление','finale()','')+'</nav>');track(1)};
brief=function(i){level=i;page('brief','<small>МИНИ-ИГРА 0'+(i+1)+'</small><h2>'+gameNames[i]+'</h2><p>'+['Переключайся между тремя полосами, прыгай через препятствия. Собери минимум пять подарков.','Потяни снежок назад и отпусти. Сбей пять мишеней. Три промаха — поражение.','Води корзину пальцем или стрелками. Поймай 12 вкусняшек, избегай льда.','Запомни последовательность светящихся плиток и повтори её. Пройди пять раундов.'][i]+'</p><p>Три жизни. Можно начать заново.</p>'+button('Играть','start()'));track(1)};
start=function(){if(level===0){oldStart();let lane=1;const shift=d=>{lane=Math.max(0,Math.min(2,lane+d));dir=0;aim=(lane-1)*2.28;fx(180,.08,260)};for(const [id,d] of [['#left',-1],['#right',1]]){const b=$(id);b.onpointerdown=e=>{e.preventDefault();shift(d)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=null}let down=null;main.onpointerdown=e=>{if(e.target===main&&!paused){down=e.clientX;main.setPointerCapture(e.pointerId)}};main.onpointermove=e=>{if(down!==null&&Math.abs(e.clientX-down)>35){shift(Math.sign(e.clientX-down));down=null}};main.onpointerup=main.onpointercancel=()=>down=null;onkeydown=e=>{if(mode!=='play'||paused)return;if(e.repeat)return;if(e.key==='ArrowLeft'||e.code==='KeyA')shift(-1);if(e.key==='ArrowRight'||e.code==='KeyD')shift(1);if(e.code==='Space'){e.preventDefault();action()}if(e.key==='Escape')pauseGame()};onkeyup=null;const el=document.createElement('div');el.className='lane-hint';el.id='laneHint';main.append(el);return}startArcade(level)};
function startArcade(kind){page('arcade','<div class=arcade-shell><div class=arcade-hud><b id=ah></b><span id=ap></span><button onclick="start()">↻</button></div><div class=arcade-board><canvas id=arc></canvas></div><p class=arcade-help>'+descriptions[kind]+'</p></div>');track(1);
const c=$('#arc'),g=c.getContext('2d'),W=600,H=600; c.width=W;c.height=H;
const s=arcade={stop:false,hp:3,score:0,t:0,objects:[],basket:300,drag:null,shot:null,seq:[],round:0,step:0,show:0,spawn:0};
const hud=()=>{$('#ah').textContent='♥'.repeat(s.hp)+'♡'.repeat(3-s.hp);$('#ap').textContent=s.score+' / '+(kind===2?12:5)};
function end(ok){if(s.stop)return;const score=s.score;page('result','<small>'+gameNames[kind]+'</small><h2>'+(ok?'Миссия выполнена':'Попробуй ещё раз')+'</h2><p>Результат: '+score+'</p><nav>'+button('Заново','start()')+button('Меню игр','mapView()','')+(ok?kind===3?button('К поздравлению','finale()'):button('Дальше','brief('+((kind+1)%4)+')',''):'')+'</nav>');if(ok){scores[kind]=Math.max(scores[kind],score*100);save()}track(0)}
function gain(){s.score++;fx(520,.13,1050);hud();if(s.score>=(kind===2?12:5))end(true)}
function lose(){s.hp--;fx(160,.25,45);hud();if(!s.hp){end(false);timer=setTimeout(()=>{if(mode==='result')start()},1800)}}
function target(){s.target={x:80+Math.random()*440,y:110+Math.random()*130,r:38}}
function nextRound(){s.round++;s.seq.push(Math.floor(Math.random()*4));s.step=0;s.show=s.t+1.0+s.seq.length*.65}
s.move=d=>s.basket=Math.max(58,Math.min(542,s.basket+d*52));if(kind===1)target();if(kind===3)nextRound();hud();
const pos=e=>{const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
c.onpointerdown=e=>{if(s.stop||paused)return;c.setPointerCapture(e.pointerId);const p=pos(e);if(kind===1&&!s.shot&&Math.hypot(p.x-300,p.y-490)<85)s.drag=p;else if(kind===2)s.basket=Math.max(58,Math.min(542,p.x));else if(kind===3&&s.t>s.show){const i=(p.x>300?1:0)+(p.y>300?2:0);if(i===s.seq[s.step]){s.step++;fx(420+i*130,.12,600);if(s.step===s.seq.length){gain();if(!s.stop)nextRound()}}else{lose();s.step=0;s.show=s.t+1+s.seq.length*.65}}};
c.onpointermove=e=>{if(kind===1&&s.drag)s.drag=pos(e);if(kind===2)s.basket=Math.max(58,Math.min(542,pos(e).x))};
c.onpointerup=e=>{if(kind===1&&s.drag&&!s.shot){const p=pos(e),dx=300-p.x,dy=490-p.y;s.drag=null;if(Math.hypot(dx,dy)>15)s.shot={x:300,y:490,vx:dx*7,vy:dy*7}}};
c.onpointercancel=()=>s.drag=null;
let last=0;function circle(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function loop(ms){if(s.stop)return;if(paused||dlg.open){last=0;requestAnimationFrame(loop);return}let dt=last?Math.min(.04,(ms-last)/1000):0;last=ms;s.t+=dt;
let grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#14253d');grad.addColorStop(1,'#080e19');g.fillStyle=grad;g.fillRect(0,0,W,H);
for(let i=0;i<35;i++)circle((i*137)%W,(i*83+s.t*18)%H,1.5,'#ffffff66');
if(kind!==3){for(let j=0;j<25;j++){let h=35+Math.abs(Math.sin(j*42))*150;g.fillStyle='#090e25';g.fillRect(j*25,455-h,26,h);for(let k=10;k<h;k+=16){g.fillStyle=(k+j)%3?'#db638148':'#46def284';g.fillRect(j*25+6,455-k,11,5)}}g.fillStyle='#84205a';g.fillRect(0,454,600,3)}
if(kind===1){const o=s.target;circle(o.x,o.y,48,'#ffbb5033');circle(o.x,o.y,o.r,'#eac99a');circle(o.x,o.y,26,'#a72e36');circle(o.x,o.y,13,'#fff0c7');if(!s.drag&&!s.shot){circle(300,490,34,'#54dfff38');circle(300,490,23,'white');g.fillStyle='#abdef9';g.textAlign='center';g.font='bold 21px Arial';g.fillText('Тяни вниз',300,555)}if(s.drag){for(let k=.04;k<1.4;k+=.045)circle(300+(300-s.drag.x)*7*k,490+(490-s.drag.y)*7*k+120*k*k,3,'#fff9');g.strokeStyle='#e6ae64';g.lineWidth=5;g.beginPath();g.moveTo(270,480);g.lineTo(s.drag.x,s.drag.y);g.lineTo(330,480);g.stroke();circle(s.drag.x,s.drag.y,18,'white')}if(s.shot){let b=s.shot;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=240*dt;circle(b.x,b.y,14,'white');if(Math.hypot(b.x-o.x,b.y-o.y)<o.r+12){s.shot=null;gain();target()}else if(b.y< -40||b.y>650||b.x< -40||b.x>640){s.shot=null;lose()}}}
if(kind===2){s.spawn-=dt;if(s.spawn<=0){s.spawn=.62;s.objects.push({x:45+Math.random()*510,y:-25,bad:Math.random()<.24,icon:['🦴','🐾','🍬','🎁'][Math.floor(Math.random()*4)]})}g.save();g.beginPath();g.arc(s.basket,511,38,0,Math.PI*2);g.clip();if(imgs[4].naturalWidth)g.drawImage(imgs[4],s.basket-42,469,84,84);g.restore();g.fillStyle='#e8b65b';g.fillRect(s.basket-65,540,130,25);g.fillStyle='#9b512c';g.fillRect(s.basket-54,565,108,22);for(const o of s.objects){o.y+=dt*(155+s.score*6);g.font='38px system-ui';g.textAlign='center';g.fillText(o.bad?'🧊':o.icon,o.x,o.y);if(o.y>=535&&o.y<580&&Math.abs(o.x-s.basket)<76){o.done=true;o.bad?lose():gain();if(s.stop)return}else if(o.y>620)o.done=true}s.objects=s.objects.filter(o=>!o.done)}
if(kind===3){const colors=['#ef534c','#2ca9e8','#edb94b','#49d28c'];const elapsed=s.t-s.show+.6+s.seq.length*.65,idx=s.t<s.show&&elapsed%.65<.44?Math.floor(elapsed/.65):-1;$('.arcade-help').textContent=s.t<s.show?'Запоминай…':'Повтори · '+s.step+' / '+s.seq.length;for(let i=0;i<4;i++){let x=35+i%2*280,y=35+Math.floor(i/2)*280;g.globalAlpha=(idx>=0&&s.seq[idx]===i)?1:.35;g.fillStyle=colors[i];g.fillRect(x,y,250,250);g.globalAlpha=1;g.fillStyle='white';g.font='bold 52px system-ui';g.textAlign='center';g.fillText(String(i+1),x+125,y+145)}}
if(!s.stop)requestAnimationFrame(loop)}requestAnimationFrame(loop)}
function laneLoop(){if(mode==='play'&&level===0){const e=$('#laneHint');if(e){const lane=Math.max(0,Math.min(2,Math.round(x/2.28)+1));e.textContent=['●','●','●'].map((v,i)=>i===lane?'◆':'○').join('　')+'　Полоса '+(lane+1)+'/3'}}requestAnimationFrame(laneLoop)}requestAnimationFrame(laneLoop);
home();


pauseGame=function(){if((mode==='arcade'||mode==='play')&&!paused)settings()}
settings=function(){if(mode!=='arcade')return oldSettings();oldSettings();paused=true;music.forEach(m=>m.pause());dlg.querySelector('h2').textContent='Пауза';dlg.querySelector('.cta').textContent='Продолжить'}
addEventListener('keydown',e=>{if(dlg.open)return;if(mode==='arcade'){if(e.key==='Escape')pauseGame();if(level===2&&['ArrowLeft','ArrowRight'].includes(e.key))arcade.move(e.key==='ArrowLeft'?-1:1)}else if(mode==='pick'){if(e.code==='KeyX')mapView();if(e.key.startsWith('Arrow'))selectHero((hero+(e.key==='ArrowLeft'?4:1))%5)}})
const originalFinal=finale
finale=function(){
originalFinal()
const notes=main.querySelectorAll('.letter .note')
notes[0].textContent='Алла Анатольевна, Сергей Романович, Анастасия и Никита! Спасибо за этот Новый год и за то, как тепло вы меня встретили.'
notes[1].textContent='Пусть в 2027-м будет побольше вечеров, когда все дома, чай уже остыл, а из-за стола никто не уходит, потому что кто-то опять начал смешную историю.'
notes[2].textContent='Желаю вам здоровья, любви и счастья. Пусть всегда хватает времени друг на друга. А если вдруг захочется приключений — вы уже знаете, кому доверить сани.'
}
