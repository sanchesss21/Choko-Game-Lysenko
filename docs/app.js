const $=s=>document.querySelector(s),main=$('main'),dlg=$('dialog'),imgs=[],music=[new Audio('30s-f.mp3'),new Audio('24s.mp3')],voice=new Audio()
let hero=0,level=0,mode='',ac,song=-1,paused=false,album=0,vol=[.43,.7,.95],scores=[0,0,0,0],timer,muted=false
try{[vol,scores,muted]=JSON.parse(localStorage.choko27)||[vol,scores,false]}catch{}
function save(){try{localStorage.choko27=JSON.stringify([vol,scores,muted])}catch{}}
const names=['Алла Анатольевна','Сергей Романович','Анастасия Сергеевна','Никита Сергеевич','Чоко · Чипиньэ']
const data={names};for(let i=0;i<8;i++)data['v'+i]='v'+i+'.mp3'
for(let i=0;i<5;i++){imgs[i]=new Image();imgs[i].src=data[i]='hero-'+i+'.webp'}
const icon='<svg viewBox="0 0 24 24"><path d="M8 5l10 7-10 7z" fill="currentColor"/></svg>'
function button(t,f,c='cta'){return '<button class="'+c+'" onclick="'+f+'">'+t+'</button>'}
function page(m,html){clearTimeout(timer);mode=m;paused=false;voice.pause();mix();document.body.className=m;$('#pauseBtn').hidden=m!='play';main.innerHTML='<section class="appear">'+html+'</section>';main.scrollTop=0}
voice.onplay=()=>mix();voice.onpause=()=>mix();
function mix(){music.forEach(a=>a.volume=muted?0:vol[0]*(voice.paused?1:.22));voice.volume=muted?0:vol[2]}
voice.onended=mix
function track(n){if(n!=song){music.forEach(a=>a.pause());song=n;if(n>=0)music[n].currentTime=0}if(n>=0){music[n].loop=true;music[n].play().catch(()=>{});mix()}}
function say(i){if(!data['v'+i])return;voice.src=data['v'+i];voice.play().catch(mix);mix()}
function fx(f=650,d=.16,end=1200){if(!ac||muted)return;let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.value=vol[1]*.19;g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start();o.stop(t+d)}
function home(){page('home','<small>Семья Лысенко 　 / 　 2027</small><h1>Чоко<span>спасает</span><b>Новый год</b></h1><nav>'+button('Начать приключение　 →','begin()')+(scores.some(Boolean)?button('Маршруты','begin(true)',''):'')+'</nav>');track(-1)}
home()
function begin(skip){
try{ac??=new AudioContext();ac.resume()}catch{}
track(0);if(skip)mapView();else story()}
function story(){
track(0)
page('story','<small>31 декабря　 •　 23:45</small><h2>Тук-тук!</h2><p>За дверью стоит Дед Мороз. На шапке снег, в руках огромный мешок.</p><p class=note>«Семья Лысенко! Помогите мне доставить подарки до полуночи!»</p><p>Из-под ёлки раздаётся решительное «Гав!». Чоко уже в упряжке. Осталось решить, кто возьмёт вожжи.</p>'+button('Выбрать героя　→','selectHero()'));say(7)}
const roles=['Мамина магия','Папа решит','Звёздный режим','Режим легенды','Турбо-такса']
const abilities=['Притягивает подарки с большей дистанции','Быстрее восстанавливает скорость после удара','Удваивает очки за подарки','Прыгает выше и дольше','Сани мчатся быстрее']
function selectHero(n){if(n!=null)hero=n
page('pick','<div class="selection"><div class="character-art"><img src="'+data[hero]+'" alt="Мультяшный аватар '+names[hero]+'"><div class="character-index">0'+(hero+1)+' / 05</div></div><div class="character-details"><small>Choose your character</small><h2>'+names[hero]+'</h2><p class="role">'+roles[hero]+'</p><p>'+abilities[hero]+'</p><nav class="faces">'+imgs.map((img,i)=>button('<img alt="'+names[i]+'" src="'+img.src+'">','selectHero('+i+')',i===hero?'chosen':'')).join('')+'</nav><nav>'+button('Выбрать героя　→','mapView()')+'</nav></div></div>')
track(1);fx(155,.45,38);if(n==null){say(0);timer=setTimeout(()=>{if(mode=='pick')say(hero+1)},3070)}else say(hero+1)}
const titles=['Чоко, погнали!','Красная Поляна','Снежная заварушка','Ночной полёт'],acts=['Прыжок','Трюк','Снежок','Подарок'],goals=['Соберите 5 подарков. Перепрыгивайте сугробы с красными флажками.','Соберите 5 подарков на сноуборде. Подпрыгните у золотого трамплина, чтобы выполнить вращение.','Попадите в 5 снеговиков. Направьте сани на цель и нажмите «Снежок», пока снеговик впереди.','Доставьте 5 подарков. Летите к золотым мишеням и нажимайте «Подарок», когда прицел станет зелёным.']
function mapView(){page('mapview','<small>За вожжами　 •　 '+data.names[hero]+'</small><h2>Куда отправимся?</h2><div class=map>'+titles.map((t,i)=>button('<small>0'+(i+1)+'　'+(scores[i]?'★ '+scores[i]+' очков':'')+'</small><b>'+t+'</b><em>'+['Гонка на санях','Спуск с горы','Битва снежками','Доставка подарков'][i]+'</em>','brief('+i+')','')).join('')+'</div><nav>'+button('Сменить героя','selectHero(hero)','')+button('Праздничное письмо','finale()','')+'</nav>');track(0)}
function brief(i){level=i;page('brief','<small>Глава 0'+(i+1)+'</small><h2>'+titles[i]+'</h2><p>'+goals[i]+'</p><p>У вас три жизни. Избегайте красных флажков. Управляйте пальцем или стрелками, действие — пробел.</p><nav>'+button('К маршрутам','mapView()','')+button('Поехали!','start()')+'</nav>')}
function settings(stop=false){paused=mode=='play';if(paused){music.forEach(a=>a.pause());voice.pause();dir=0;drag=false;aim=x}dlg.innerHTML='<h2>'+(paused?'Пауза':'Звук')+'</h2>'+['Музыка','Эффекты','Диктор'].map((s,i)=>'<label>'+s+' <output>'+Math.round(vol[i]*100)+'%</output><input type=range value='+Math.round(vol[i]*100)+' oninput="vol['+i+']=this.value/100;this.previousElementSibling.value=this.value+\'%\';mix();save()"></label>').join('')+'<nav>'+button(muted?'Включить звук':'Без звука','muted=!muted;mix();save();this.innerText=muted?\'Включить звук\':\'Без звука\'','')+button(paused?'Продолжить':'Готово','dlg.close()')+(paused?button('К маршрутам','dlg.close();mapView()',''):'')+'</nav>';dlg.showModal()}
dlg.onclose=()=>{if(paused){paused=false;track(song)}}
function pauseGame(){if(mode=='play'&&!paused)settings()}
document.onvisibilitychange=()=>{if(document.hidden)pauseGame()}
function result(){let ok=lives>0&&count>=5;if(ok){scores[level]=Math.max(scores[level],points);save()}
page('result','<small>'+titles[level]+'　 •　 '+points+' очков</small><h2>'+(ok?['Мандарины целы!','Вот это спуск!','Сугробы сдаются!','Все подарки дома!'][level]:'Ещё один заезд?')+'</h2><p>'+['Собрано подарков','Собрано подарков','Побеждено снеговиков','Доставлено подарков'][level]+' — '+count+'. '+(ok?'Чоко заслужила ещё одну вкусняшку.':'Цель — 5. Чоко готова попробовать снова!')+'</p><nav>'+button('Маршруты','mapView()','')+button('Заново','start()',ok?'':'cta')+(ok?button(level==3||scores.every(Boolean)?'К поздравлению':'Дальше →',level==3||scores.every(Boolean)?'finale()':'brief(level+1)'):'')+'</nav>');track(0)}
function finale(){page('end','<div class="letter"><small>С Новым 2027 годом!</small><h2>Дорогая семья Лысенко!</h2><p class="note">Алла Анатольевна, Сергей Романович, Анастасия Сергеевна и Никита! Спасибо за этот Новый год, за тепло, за улыбки и за то, что рядом с вами так уютно.</p><p class="note">Пусть 2027 год принесёт вам крепкое здоровье, счастье, любовь, прекрасные путешествия и исполнения самых заветных желаний. Пусть дома всегда будет тепло, за столом будет много смеха, а рядом — родные люди.</p><p class="note">Берегите друг друга. Пусть каждый день будет поводом для маленькой радости.</p><div class="final-faces">'+imgs.map((i,n)=>'<img alt="'+names[n]+'" src="'+i.src+'">').join('')+'</div><small>С любовью, от девушки Никиты ♥</small><p>Чипиньэ — двойную порцию вкусняшек за спасение праздника!</p>'+button('Вернуться к маршрутам','mapView()','')+'</div>');track(0)}
