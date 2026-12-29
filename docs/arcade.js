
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
const oldHome=home,oldBegin=begin,oldStory=story,oldPick=selectHero,oldMap=mapView,oldBrief=brief,oldStart=start,oldPage=page,oldSettings=settings,oldResult=result;
let arcade=null,entry='home';
const gameNames=['Сани: зимний форсаж','Снежный тир','Охота Чоко','Взлом подарков'];
const descriptions=['Три полосы · прыжки · подарки','Натяни снежок и сбей мишени','Лови кости, лапки и карамель','Запомни и повтори комбинацию'];
function backOne(){if(dlg.open){dlg.close();return}switch(mode){case 'splash':case 'story':home();break;case 'pick':story();break;case 'mapview':selectHero(hero);break;case 'brief':mapView();break;case 'play':case 'arcade':brief(level);break;case 'result':brief(level);break;case 'end':mapView();break;default:home()}}
$('#brand').textContent='← Назад';$('#brand').onclick=backOne;
page=function(m,h){if(arcade){arcade.stop=true;arcade=null}oldPage(m,h);$('#brand').textContent='← Назад';$('#brand').hidden=m==='home';main.onpointerdown=main.onpointermove=main.onpointerup=null};
home=function(){oldHome();main.querySelector('small').textContent='SASHA GAMES • 2027';main.querySelector('nav').innerHTML=button('Начать игру','begin()')+button('Меню игр','begin(true)','')};
begin=function(skip){try{ac??=new AudioContext();ac.resume()}catch{};track(1);if(skip){mapView();return}page('splash','<div class=studio><span class=star>★</span><strong>Sasha Games</strong><em>Presents</em></div><p>'+button('Продолжить','story()','')+'</p>');fx(65,.7,30);timer=setTimeout(()=>{if(mode==='splash')story()},2300)};
story=function(){oldStory();main.querySelector('h2').textContent='Операция: Новый год';const p=main.querySelectorAll('p');p[0].textContent='23:45. Дед Мороз выходит из метели. Татуировки, тяжёлые ботинки, красная куртка. У него одна задача.';p[1].textContent='«Лысенко! Праздник под угрозой. Выбирайте бойца. Чоко уже готова!»'};
selectHero=function(n){oldPick(n);main.querySelector('small').textContent='ВЫБЕРИ БОЙЦА';main.querySelector('.cta').textContent='В бой →'};
mapView=function(){page('mapview','<small>SASHA GAMES / '+names[hero]+'</small><h2>Меню игр</h2><div class=map>'+gameNames.map((n,i)=>button('<small>0'+(i+1)+' / '+(scores[i]?'★ '+scores[i]:'ARCADE')+'</small><b>'+n+'</b><em>'+descriptions[i]+'</em>','brief('+i+')','')).join('')+'</div><nav>'+button('Сменить бойца','selectHero(hero)','')+button('Поздравление','finale()','')+'</nav>');track(1)};
brief=function(i){level=i;page('brief','<small>МИНИ-ИГРА 0'+(i+1)+'</small><h2>'+gameNames[i]+'</h2><p>'+['Переключайся между тремя полосами, прыгай через препятствия. Собери минимум пять подарков.','Потяни снежок назад и отпусти. Сбей пять мишеней. Три промаха — поражение.','Води корзину пальцем или стрелками. Поймай 12 вкусняшек, избегай льда.','Запомни последовательность светящихся плиток и повтори её. Пройди пять раундов.'][i]+'</p><p>Три жизни. Можно начать заново.</p>'+button('Играть','start()'));track(1)};
start=function(){if(level===0){oldStart();const el=document.createElement('div');el.className='lane-hint';el.id='laneHint';main.append(el);return}startArcade(level)};
function startArcade(kind){page('arcade','<div class=arcade-shell><div class=arcade-hud><b id=ah></b><span id=ap></span><button onclick="start()">↻</button></div><div class=arcade-board><canvas id=arc></canvas></div><p class=arcade-help>'+descriptions[kind]+'</p></div>');track(1);
const c=$('#arc'),g=c.getContext('2d'),W=600,H=600; c.width=W;c.height=H;
const s=arcade={stop:false,hp:3,score:0,t:0,objects:[],basket:300,drag:null,shot:null,seq:[],round:0,step:0,show:0,spawn:0};
const hud=()=>{$('#ah').textContent='♥'.repeat(s.hp)+'♡'.repeat(3-s.hp);$('#ap').textContent=s.score+' / '+(kind===2?12:5)};
function end(ok){if(s.stop)return;const score=s.score;page('result','<small>'+gameNames[kind]+'</small><h2>'+(ok?'Миссия выполнена':'Попробуй ещё раз')+'</h2><p>Результат: '+score+'</p><nav>'+button('Заново','start()')+button('Меню игр','mapView()','')+(ok?button('Дальше','brief('+((kind+1)%4)+')',''):'')+'</nav>');if(ok){scores[kind]=Math.max(scores[kind],score*100);save()}track(0)}
function gain(){s.score++;fx(520,.13,1050);hud();if(s.score>=(kind===2?12:5))end(true)}
function lose(){s.hp--;fx(160,.25,45);hud();if(!s.hp)end(false)}
function target(){s.target={x:80+Math.random()*440,y:110+Math.random()*130,r:38}}
function nextRound(){s.round++;s.seq.push(Math.floor(Math.random()*4));s.step=0;s.show=s.t+1.0+s.seq.length*.65}
if(kind===1)target();if(kind===3)nextRound();hud();
const pos=e=>{const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
c.onpointerdown=e=>{if(s.stop)return;c.setPointerCapture(e.pointerId);const p=pos(e);if(kind===1&&!s.shot)s.drag=p;else if(kind===2)s.basket=p.x;else if(kind===3&&s.t>s.show){const i=(p.x>300?1:0)+(p.y>300?2:0);if(i===s.seq[s.step]){s.step++;fx(420+i*130,.12,600);if(s.step===s.seq.length){gain();if(!s.stop)nextRound()}}else{lose();s.step=0;s.show=s.t+1+s.seq.length*.65}}};
c.onpointermove=e=>{if(kind===1&&s.drag)s.drag=pos(e);if(kind===2)s.basket=pos(e).x};
c.onpointerup=e=>{if(kind===1&&s.drag&&!s.shot){const p=pos(e),dx=300-p.x,dy=490-p.y;s.drag=null;if(Math.hypot(dx,dy)>15)s.shot={x:300,y:490,vx:dx*4,vy:dy*4}}};
c.onpointercancel=()=>s.drag=null;
let last=0;function circle(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function loop(ms){if(s.stop)return;let dt=last?Math.min(.04,(ms-last)/1000):0;last=ms;s.t+=dt;
let grad=g.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#14253d');grad.addColorStop(1,'#080e19');g.fillStyle=grad;g.fillRect(0,0,W,H);
for(let i=0;i<35;i++)circle((i*137)%W,(i*83+s.t*18)%H,1.5,'#ffffff66');
if(kind===1){const o=s.target;circle(o.x,o.y,48,'#ffbb5033');circle(o.x,o.y,o.r,'#eac99a');circle(o.x,o.y,26,'#a72e36');circle(o.x,o.y,13,'#fff0c7');circle(300,490,22,'#e7f4ff');if(s.drag){g.strokeStyle='#e6ae64';g.lineWidth=5;g.beginPath();g.moveTo(270,480);g.lineTo(s.drag.x,s.drag.y);g.lineTo(330,480);g.stroke();circle(s.drag.x,s.drag.y,18,'white')}if(s.shot){let b=s.shot;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=240*dt;circle(b.x,b.y,14,'white');if(Math.hypot(b.x-o.x,b.y-o.y)<o.r+12){s.shot=null;gain();target()}else if(b.y< -40||b.y>650||b.x< -40||b.x>640){s.shot=null;lose()}}}
if(kind===2){s.spawn-=dt;if(s.spawn<=0){s.spawn=.62;s.objects.push({x:45+Math.random()*510,y:-25,bad:Math.random()<.24,icon:['🦴','🐾','🍬','🎁'][Math.floor(Math.random()*4)]})}g.fillStyle='#e8b65b';g.fillRect(s.basket-65,540,130,25);g.fillStyle='#9b512c';g.fillRect(s.basket-54,565,108,22);for(const o of s.objects){o.y+=dt*(155+s.score*6);g.font='38px system-ui';g.textAlign='center';g.fillText(o.bad?'🧊':o.icon,o.x,o.y);if(o.y>=535&&o.y<580&&Math.abs(o.x-s.basket)<76){o.done=true;o.bad?lose():gain();if(s.stop)return}else if(o.y>620)o.done=true}s.objects=s.objects.filter(o=>!o.done)}
if(kind===3){const colors=['#ef534c','#2ca9e8','#edb94b','#49d28c'];const idx=s.t<s.show?Math.floor((s.t-(s.show-1-s.seq.length*.65)-.6)/.65):-1;for(let i=0;i<4;i++){let x=35+i%2*280,y=35+Math.floor(i/2)*280;g.globalAlpha=(idx>=0&&s.seq[idx]===i)?1:.35;g.fillStyle=colors[i];g.fillRect(x,y,250,250);g.globalAlpha=1;g.fillStyle='white';g.font='bold 52px system-ui';g.textAlign='center';g.fillText(String(i+1),x+125,y+145)}}
if(!s.stop)requestAnimationFrame(loop)}requestAnimationFrame(loop)}
const priorFrame=frame;function laneLoop(){if(mode==='play'&&level===0){const e=$('#laneHint');if(e){const lane=Math.max(0,Math.min(2,Math.round(x/2.28)+1));e.textContent=['●','●','●'].map((v,i)=>i===lane?'◆':'○').join('　')+'　Полоса '+(lane+1)+'/3'}}requestAnimationFrame(laneLoop)}requestAnimationFrame(laneLoop);
home();
