const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path')
const nodes={},frames=[],noop=()=>{}
const ctx=new Proxy({},{get:()=>()=>({addColorStop:noop})})
const elem=s=>nodes[s]??={before:noop,replaceChildren:noop,insertAdjacentHTML:noop,clientWidth:360,clientHeight:400,querySelector:elem,querySelectorAll:()=>[{}, {}, {}],style:{},getContext:()=>ctx,append:noop,setPointerCapture:noop,showModal:noop,getBoundingClientRect:()=>({left:0,top:0,width:600,height:600})}
const env={console,assert,frames,Audio:class{play(){return Promise.resolve()}pause(){}},Image:class{},document:{head:elem('head'),body:{},createElement:elem,querySelector:elem},localStorage:{},innerWidth:390,innerHeight:844,devicePixelRatio:2,requestAnimationFrame:f=>frames.push(f),addEventListener:noop,setTimeout:noop,clearTimeout:noop}
vm.runInNewContext(['raster','alpine','app','ride','arcade','studio'].map(f=>fs.readFileSync(path.join(__dirname,'../docs',f+'.js'),'utf8')).join('\n')+`
begin(true);backOne();assert.equal(mode,'home');begin();story();selectHero(2);assert.equal(mode,'pick');mapView();puzzle();assert.equal(mode,'puzzle');assert.equal($('#board').innerHTML.split('data-i').length,50);$('#brand').onclick();assert.equal(mode,'mapview');brief(0);start()
$('#right').onpointerdown({preventDefault(){}});assert.equal(aim,2.28);$('#left').onpointerdown({preventDefault(){}});assert.equal(aim,0)
clock=0;items=[{x:0,z:0,kind:'gift'}];update(.04);assert.equal(count,1);assert(items[0].done)
for(let i=2;i>=0;i--){immunity=0;items=[{x:0,z:dist,kind:'ice'}];update(.04);assert.equal(lives,i);assert(!items[0].done)}
for(let i=0;i<37;i++)update(.04);assert.equal(lives,3);assert.equal(count,0)
backOne();assert.equal(mode,'brief');backOne();assert.equal(mode,'mapview')
let ms=0;function step(){frames.pop()(ms+=20)}
function touch(x,y){return {clientX:x,clientY:y,pointerId:1}}
for(let i=1;i<=3;i++){
brief(i);start();let c=$('#arc');step()
if(i===1)for(let n=0;n<5;n++){let o=arcade.target;c.onpointerdown(touch(300,490));c.onpointerup(touch(300-(o.x-300)/4.2,490+(490-o.y+43.2)/4.2));for(let j=0;j<40&&arcade?.shot;j++)step()}
if(i===2)for(let j=0;j<12;j++){arcade.objects=[{x:300,y:538,icon:'A'}];arcade.spawn=1;c.onpointermove(touch(300,510));step()}
if(i===3)for(let j=0;j<5;j++){while(arcade.t<=arcade.show)step();for(let n of [...arcade.seq])c.onpointerdown(touch(n%2*280+150,Math.floor(n/2)*280+150))}
assert.equal(mode,'result');assert(scores[i]>0)}
finale();assert.equal(mode,'end')
`,env)

let pixels
const raster={createImageData:(w,h)=>({data:new Uint8Array(w*h*4)}),createLinearGradient:()=>({addColorStop:noop}),fillRect:noop,beginPath:noop,arc:noop,fill:noop,getImageData:(x,y,w,h)=>({data:new Uint8Array(w*h*4)}),putImageData(i){pixels=i.data}}
const studio={g:{save:noop,restore:noop},glow:noop,document:{querySelector:()=>({clientWidth:160,clientHeight:160,getContext:s=>s=='2d'?raster:null})},devicePixelRatio:1,mode:'pick',hero:0,level:0,studioAt:0,studioZoom:1,studioAngle:0,console}
vm.runInNewContext(['raster','alpine'].map(n=>fs.readFileSync(path.join(__dirname,'../docs',n+'.js'),'utf8')).join('\n')+';this.draw=alpine',studio)
for(let n=0;n<5;n++){
 studio.hero=n;studio.studioAngle=0;studio.draw(2,false)
 const front=Buffer.from(pixels)
 assert(front.filter(x=>x).length>6000)
 studio.studioAngle=1.2;studio.draw(2,false)
 assert(!front.equals(Buffer.from(pixels)))
}

const puzzleSource=fs.readFileSync(path.join(__dirname,'../docs/studio.js'),'utf8').split('function puzzle(){')[1]
const board={isConnected:true,children:Array.from({length:49},()=>({classList:{add:noop}}))}
for(let n=0;n<10;n++){
 const game={page:noop,$:()=>board,fx:noop,localStorage:{},best8:0,button:noop,setTimeout:f=>f()}
 vm.runInNewContext(puzzleSource.slice(0,puzzleSource.lastIndexOf('}'))+';this.play={hint,tap,matches,swap,stats:()=>[moves,score]}',game)
 const {hint,tap,matches,swap,stats}=game.play
 assert.equal(matches().length,0)
 for(let i=0;i<42;i++){swap(i,i+7);const valid=matches().length;swap(i,i+7);if(!valid){tap(i);tap(i+7);assert.equal(stats()[0],18);break}}
 for(let m=18;m&&stats()[1]<36;m--){
 const pair=hint();assert(pair);pair.forEach(i=>tap(i));assert.equal(stats()[0],m-1);assert.equal(matches().length,0)
 }
 assert(stats()[1]>=36)
}
