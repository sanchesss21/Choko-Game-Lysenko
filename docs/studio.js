let studioAngle=0,studioZoom=1,studioAt=0
const view3=$('#alpine'),scene3=$('#mist'),drawPage=page,choose=selectHero
page=function(m,h){
 if(mode==='pick')scene3.before(view3)
 drawPage(m,h)
}
selectHero=function(n){
 choose(n)
 studioAngle=0;studioZoom=1;studioAt=t
 let slot=$('.character-art')
 if(!slot||!alpine)return
 slot.replaceChildren(view3)
 slot.insertAdjacentHTML('beforeend','<div class="turn"><button aria-label="Повернуть влево" onclick="studioAngle-=.55">↶</button><button onclick="studioZoom=studioZoom===1?1.32:1;this.textContent=studioZoom===1?\'Ближе\':\'Общий план\'">Ближе</button><button aria-label="Повернуть вправо" onclick="studioAngle+=.55">↷</button></div>')
 let prev=null
 view3.onpointerdown=e=>{prev=e.clientX;view3.setPointerCapture(e.pointerId)}
 view3.onpointermove=e=>{if(prev!=null){studioAngle+=(e.clientX-prev)*.014;prev=e.clientX}}
 view3.onlostpointercapture=view3.onpointerup=view3.onpointercancel=()=>prev=null
}
const menu8=mapView
mapView=function(){menu8();$('.map').insertAdjacentHTML('beforeend',button('<small>'+(best8?'Рекорд · '+best8:'Головоломка')+'</small><b>Три в ряд</b><em>Кристаллы Поляны</em>','puzzle()','gems'))}
let best8=0
try{best8=+localStorage.iceScore||0}catch{}
const nav8=backOne
$('#brand').onclick=()=>mode==='puzzle'?mapView():mode==='gemresult'?puzzle():nav8()
function puzzle(){
 page('puzzle','<div class="gemtop"><b id="gemscore"></b><span id="steps"></span><button onclick="puzzle()">Заново</button></div><div id="board"></div><p id="tips">Меняй соседние камни местами. Собери 36 за 18 ходов.</p>')
 let board=$('#board'),grid=[],moves=18,score=0,sel=-1,busy=false,down
 const rand=()=>Math.floor(Math.random()*6)
 function matches(){
 let out=new Set()
 for(let i=0;i<49;i++)for(let k of [1,7])if((k===1?i%7<5:i<35)&&grid[i]===grid[i+k]&&grid[i]===grid[i+k*2]){out.add(i);out.add(i+k);out.add(i+k*2)}
 return [...out]}
 function swap(a,b){[grid[a],grid[b]]=[grid[b],grid[a]]}
 function hint(){for(let i=0;i<49;i++)for(let j of [i+1,i+7])if(j<49&&(j-i===7||i%7!==6)){swap(i,j);let win=matches().length;swap(i,j);if(win)return [i,j]}}
 function fresh(){do{grid=[];for(let i=0;i<49;i++){let v;do{v=rand()}while(i%7>1&&grid[i-1]===v&&grid[i-2]===v||i>=14&&grid[i-7]===v&&grid[i-14]===v);grid.push(v)}}while(!hint())}
 function draw(){
 $('#gemscore').textContent=score+' / 36';$('#steps').textContent='Ходов '+moves
 board.innerHTML=grid.map((v,i)=>'<button data-i="'+i+'" aria-label="'+['Рубин','Сапфир','Изумруд','Янтарь','Аметист','Лёд'][v]+'" class="'+(sel===i?'selected':'')+'"><i class="stone s'+v+'"></i></button>').join('')
 }
 function finish(){
 if(score>best8){best8=score;try{localStorage.iceScore=score}catch{}}
 page('gemresult','<h2>'+(score>=36?'Кристаллы собраны!':'Ходы закончились')+'</h2><p>'+score+' / 36</p><nav>'+button('Заново','puzzle()')+button('Меню игр','mapView()','')+'</nav>')
 }
 function cascade(){
 if(!board.isConnected)return
 let hits=matches()
 if(!hits.length){busy=false;if(score>=36||!moves)return finish();if(!hint()){fresh();draw();$('#tips').textContent='Нет ходов. Поле перемешано.'}return}
 score+=hits.length;fx(480,.18,1150)
 for(let i of hits)board.children[i].classList.add('burst')
 setTimeout(()=>{if(!board.isConnected)return
 for(let x=0;x<7;x++){let j=42+x;for(let i=j;i>=0;i-=7)if(!hits.includes(i)){grid[j]=grid[i];j-=7}for(;j>=0;j-=7)grid[j]=rand()}
 draw();setTimeout(cascade,210)},210)}
 function tap(i){
 if(busy||!Number.isInteger(i))return
 let a=sel;sel=i
 if(a===i)sel=-1
 else if(a>=0&&Math.abs(i%7-a%7)+Math.abs(Math.floor(i/7)-Math.floor(a/7))===1){
 sel=-1;swap(a,i);if(!matches().length){swap(a,i);fx(140,.18,55);$('#tips').textContent='Нужен ряд из трёх. Ход сохранён.'}
 else{moves--;busy=true;$('#tips').textContent='Собери 36 кристаллов';draw();cascade();return}}
 draw()}
 board.onpointerdown=e=>{let b=e.target.closest('button');if(!b)return;down=+b.dataset.i;board.setPointerCapture(e.pointerId)}
 board.onpointerup=e=>{let end=document.elementFromPoint(e.clientX,e.clientY)?.closest('#board button');if(!end||down==null)return;let i=+end.dataset.i;if(i!==down)sel=down;tap(i);down=null}
 board.onclick=e=>{if(e.detail===0&&e.target.closest('button'))tap(+e.target.closest('button').dataset.i)}
 fresh();draw()
}
