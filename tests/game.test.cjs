const fs=require('fs'),vm=require('vm'),assert=require('assert'),test=require('node:test'),path=require('node:path')
test('all heroes, routes, hearts, gifts and pointer controls',()=>{
let dummy=()=>{},ctx=new Proxy({},{get:()=>()=>({addColorStop:dummy})}),els={}
let env={Audio:class{pause(){this.paused=true}play(){this.paused=false;return Promise.resolve()}},Image:class{},document:{body:{},querySelector:s=>els[s]??={getContext:()=>ctx,showModal:dummy,setPointerCapture:dummy,style:{}}},innerWidth:390,innerHeight:844,devicePixelRatio:2,requestAnimationFrame:dummy,clearTimeout,setTimeout,console,assert}
vm.runInNewContext(['alpine','app','ride'].map(f=>fs.readFileSync(path.join(__dirname,'../docs',f+'.js'),'utf8')).join('\n')+`
;(()=>{alpine(1,false);assert(data.names.length==5);for(let n=0;n<5;n++){selectHero(n);mapView();for(let l=0;l<4;l++){brief(l);start();settings();paused=false;let i=0;while(mode=='play'&&i++<2200){let o=items.find(a=>!a.done&&!a.passed&&a.kind!=="ice"&&a.z>dist);if(o){aim=o.x;if(l>=2&&range(o))action();if(l>=2&&items.some(a=>a.kind==="ice"&&a.z-dist>0&&a.z-dist<9&&Math.abs(a.x-aim)<1.2))aim=aim===0?2.28:0;if(l<2&&items.some(a=>a.kind==="ice"&&a.z-dist>4&&a.z-dist<6))action()}update(.04);if(i%60==0)alpine(i,true)}assert.equal(mode,'result');assert(count>=5)}}finale();frame(200);console.log('20 passed',scores);for(level=0;level<4;level++){
 start();clock=0
 let a={kind:"ice",x:0,z:0};items=[a]
 update(.04);assert.equal(lives,2);assert(a.passed&&!a.done)
 update(.04);assert.equal(lives,2)
 items.push({kind:'ice',x:0,z:dist});update(.04);assert.equal(lives,2)
 for(let i=0;i<2;i++){immunity=0;items.push({kind:'ice',x:0,z:dist});update(.04)}
 assert.equal(lives,0);for(let k=0;k<37;k++)update(.04)
 assert.equal(lives,3);assert.equal(count,0);assert.equal(dist,0)
}
level=0;start();clock=0;jump=.6;items=[{kind:"ice",x:0,z:0}];update(.04);assert.equal(lives,3)
items=[{kind:"gift",x:0,z:0},{kind:"gift",x:2.28,z:0}];update(.04);update(.04)
assert.equal(count,1);assert(items[0].done&&!items[1].done)
 
start();clock=1;$('#left').onpointerdown({pointerId:1});assert.equal(dir,-1);$('#left').onpointerup();assert.equal(dir,0);
$('#right').onpointerdown({pointerId:2});assert.equal(dir,1);$('#right').onpointercancel();assert.equal(dir,0);
main.onpointerdown({pointerId:3,target:main,clientX:W*.8});assert(aim>0);main.onpointerup();assert(!drag);
})()`,env)
})

