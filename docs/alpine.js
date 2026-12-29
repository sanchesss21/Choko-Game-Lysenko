function alpineScene(){
const canvas=document.querySelector('#alpine'),gl=canvas.getContext('webgl2',{antialias:true,alpha:true})
let cpu=gl?null:rasterRenderer(canvas)
const {sin:S,cos:C,PI,abs,sqrt}=Math
function program(v,f){
if(cpu)return;let p=gl.createProgram()
for(let [type,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
let a=gl.createShader(type);gl.shaderSource(a,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(a);if(!gl.getShaderParameter(a,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(a));gl.attachShader(p,a)}
gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p}
let sky=program('out vec2 uv;void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,.99999,1.);}',`
in vec2 uv;out vec4 color;uniform vec3 ratio;
void main(){
vec2 p=(uv-vec2(.74,ratio.z))*vec2(ratio.x,1.);
float r=length(p);
vec3 c=mix(vec3(1.,.68,.55),vec3(.29,.47,.66),smoothstep(.34,.78,uv.y));
c=mix(c,vec3(.038,.125,.235),smoothstep(.62,1.08,uv.y));
c+=.27*exp(-7.*r)*vec3(1.,.81,.45);
c=mix(c,vec3(1.,.965,.82),1.-smoothstep(.056,.058,r));
color=vec4(c,1.);}`)
let obj=program(`
layout(location=0) in vec3 pos;layout(location=1) in vec3 normal;
layout(location=2) in vec3 a;layout(location=3) in vec3 b;layout(location=4) in vec3 c;layout(location=5) in vec3 origin;layout(location=6) in vec4 tint;
uniform vec3 eye,R,U,F;uniform vec4 lens;out vec4 col;out vec3 n,V;out float depth;out vec3 worldPos;
void main(){
vec3 w=origin+mat3(a,b,c)*pos;worldPos=w;
V=eye-w;float z=-dot(V,F);depth=z;
gl_Position=vec4(-dot(V,R)*lens.x+lens.z*z,-dot(V,U)*lens.y+lens.w*z,z*1.001-.19,z);
n=normalize(mat3(a/dot(a,a),b/dot(b,b),c/dot(c,c))*normal);col=tint;}`,`
in vec4 col;in vec3 n,V,worldPos;in float depth;out vec4 color;
void main(){
vec3 N=normalize(n),v=normalize(V),L=normalize(vec3(.74,.59,.54));
float l=max(0.,dot(N,L)),h=clamp(N.y*.5+.5,0.,1.);
float edge=pow(1.-max(0.,dot(v,N)),3.);
vec3 rgb=col.rgb*(mix(vec3(.41,.43,.58),vec3(.81,.89,1.06),h)+l*vec3(.39,.22,.08));
rgb+=edge*(.063+max(0.,dot(N,L))*.25)*vec3(1.,.84,.68);
rgb+=pow(max(0.,dot(normalize(v+L),N)),26.)*(col.a==1.?.68:.075);
if(col.a==2.)rgb=col.rgb;
if(col.a==3.){float lane=abs(worldPos.x);rgb*=1.-.12*(1.-smoothstep(.025,.08,abs(lane-1.15)));rgb+=.035*sin(worldPos.x*6.+worldPos.z*1.5);}
rgb+=edge*mix(vec3(.16,.6,.91),vec3(1.,.17,.25),smoothstep(-.5,.5,N.x))*.52;
float haze=smoothstep(9.,95.,depth);
color=vec4(mix(rgb,vec3(.75,.78,.88),haze*.91),1.);}`)
let groups=[]
function mesh(vertices){
if(cpu){let m={vertices:new Float32Array(vertices),d:new Float32Array(16*5000),k:0};groups.push(m);return m}
let vao=gl.createVertexArray();gl.bindVertexArray(vao)
let geo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,geo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,64*5000,gl.DYNAMIC_DRAW)
for(let i=0;i<5;i++){gl.enableVertexAttribArray(i+2);gl.vertexAttribPointer(i+2,i==4?4:3,gl.FLOAT,false,64,12*i);gl.vertexAttribDivisor(i+2,1)}
let m={vao,buf,N:vertices.length/6,d:new Float32Array(16*5000),k:0};groups.push(m);return m}
function shape(sides,bands,kind){
let v=[]
for(let j=0;j<bands;j++)for(let i=0;i<sides;i++)for(let id of [0,1,2,2,1,3]){
let u=(i+(id&1))*2*PI/sides,w=(j+(id>>1))/bands,h=(w-.5)*PI
if(kind===0){let p=[S(u)*C(h),S(h),C(u)*C(h)];v.push(...p,...p)}
else {let r=kind===1?1-w:1,a=(i+.5)*2*PI/sides;v.push(r*S(u),w*2-1,r*C(u),S(a),kind===1?.5:0,C(a))
if(j===0&&id===3)for(let y of kind===1?[-1]:[-1,1])v.push(0,y,0,0,y,0,S(u),y,C(u),0,y,0,S(u+2*PI/sides),y,C(u+2*PI/sides),0,y,0)}}
return mesh(v)}
let cube=[]
for(let k=0;k<3;k++)for(let sign of [-1,1])for(let id of [0,1,2,2,1,3]){let p=[0,0,0],n=[0,0,0];p[k]=n[k]=sign;p[(k+1)%3]=(id&1)*2-1;p[(k+2)%3]=(id>>1)*2-1;cube.push(...p,...n)}
const B=mesh(cube),E=shape(cpu?14:28,cpu?9:18,0),P=shape(cpu?9:16,1,1),D=shape(12,1,2),dot=shape(6,3,0)
let lamps=[];let roll=0;let O=[0,0,0,1,0,1],T=0
function group(x,y,z,yaw,s,fn){let [X,Y,Z,c,a,k]=O,old=O;O=[X+k*(x*c+z*a),Y+y*k,Z+k*(z*c-x*a),c*C(yaw)-a*S(yaw),a*C(yaw)+c*S(yaw),k*s];fn();O=old}
function put(m,x,y,z,w,h,d,col,rz=0,mat=0,rx=0){
let [X,Y,Z,c,a,k]=O,i=m.k*16;if(i>=m.d.length)return;m.k++
if(roll){let a=x,b=y+.45;x=a*C(roll)-b*S(roll);y=a*S(roll)+b*C(roll)-.45;rz+=roll}let u=C(rz),v=S(rz),l=C(rx),r=S(rx);w*=k;h*=k;d*=k
if(mat==2&&w>.05&&w<.24)lamps.push([X+(x*c+z*a)*k,Y+y*k,Z+(z*c-x*a)*k,w])
m.d.set([c*u*w,v*w,-a*u*w,(-v*l*c+r*a)*h,u*l*h,(v*l*a+r*c)*h,(v*r*c+l*a)*d,-u*r*d,(-v*r*a+l*c)*d,X+(x*c+z*a)*k,Y+y*k,Z+(z*c-x*a)*k,(col>>16)/255,((col>>8)&255)/255,(col&255)/255,mat],i)}
const box=(...a)=>put(B,...a),e=(...a)=>put(E,...a),bead=(x,y,z,s,c=0xffd280)=>put(dot,x,y,z,s,s,s,c,0,2),wood=0x593540,gold=0xffb84a,red=0xc32032,snow=0xfff6e9,black=0x241c28,ds=[-1,1]
function powderFir(detail){
put(D,0,1,0,.102,1,.107,0x403a3e)
for(let n=0;n<7;n++){
 let r=1.26-n*.149,h=.92+n*.649
 put(P,0,h,0,r,.81,r,0x184055);put(P,0,h+.18,0,r*.91,.749,r*.91,0xd8e6f4)
 if(detail)for(let j=0;j<6;j++){let a=1.047*j+n*1.41,w=r*(.67+.135*C(j*2+n))
 group(0,h,0,a,1,()=>{put(dot,0,-.274,w,r*.417,.21,r*.566,0x174252,0,0,.468);put(dot,0,-.094,w,r*.417,.144,r*.574,0xe0ebf6,0,0,.46)})}
}}
function fir(lit){
put(D,0,.8,0,.16,.82,.16,wood)
for(let i=0;i<5;i++){let r=1.38-i*.235,y=1.28+i*.78
put(P,0,y,0,r,1.05,r,0x153f4a);put(P,0,y+.26,0,r*.88,.955,r*.88,0xa2c2e1)
if(lit)for(let j=0;j<9;j++){let a=j*.698+i;bead(C(a)*r*.93,y-.86+.04*C(a*3),S(a)*r*.93,.074,j%3?0xffe4a2:0xff9264)}}}
function house(){
box(0,1.34,0,2.4,1.34,1.74,wood)
box(1.33,3.87,0,.28,.92,.29,0x784249);box(1.33,4.79,0,.39,.12,.4,snow)
for(let d of ds){box(1.32*d,3.32,0,1.72,.17,2.13,0x432735,-d*.54);box(1.32*d,3.59,0,1.8,.16,2.2,snow,-d*.54)
for(let i=0;i<9;i++)bead(i*.33*d,3.92-i*.198,2.16,.063)
for(let m of [-1,1])for(let n of [-1,1]){box(d*1.45+m*.24,1.48+n*.31,1.78,.21,.275,.05,0xffbd58,0,2);box(d*2.41,1.48+n*.31,m*.3,.04,.28,.27,0xffc76b,0,2)}
box(d*1.45,.8,1.86,.65,.07,.15,snow)}
box(0,1,1.78,.49,1,.06,0x342736);bead(.31,1,1.89,.068)
}
function parcel(x,y,z,s,c){box(x,y,z,s,s,s,c);box(x,y,z,s*1.03,s*.16,s*1.03,gold,0,1);box(x,y,z,s*.15,s*1.04,s*1.04,gold,0,1);for(let d of ds)e(x+d*s*.31,y+s*1.14,z,s*.39,s*.18,s*.14,gold,d*.43,1)}
function person(i,driver=false,board=false){
let coat=[0xf16a29,0x265350,0xf9f4e9,0x24467a][i],hair=[0xd19155,0x482a24,0xf0ce85,0x472727][i],skin=0xffbb8a
e(0,.49,0,.39,.5,.31,coat)
if(i===2)for(let u of [-1,1])for(let a=0;a<3;a++)e(.167*u,.39+a*.136,.28,.026,.026,.029,0x1b2b41)
if(board){e(0,.585,0,.402,.081,.334,0x163753);e(0,.69,0,.398,.046,.34,0xf7f8ed)}
for(let d of ds){
e(d*.367,.47,driver?.22:0,.126,.36,.13,coat,d*.25,0,driver?-1.13:0);e(d*.44,.26,driver?.52:.04,.136,.155,.137,wood)
if(board){e(d*.207,-.068,.091,.154,.28,.185,0x243d62,d*.26,0,-.41)
e(d*.292,-.316,.08,.129,.235,.14,0x132742,d*.32,0,.36);box(d*.33,-.484,.099,.149,.091,.258,0x141e32)}}
e(0,.793,0,.372,.13,.339,i==2?red:snow)
e(0,1.21,-.067,.45,.486,.42,hair);e(0,1.185,.065,.39,.41,.363,skin)
if(i==1)e(0,1.02,.123,.391,.31,.328,hair)
for(let d of ds){e(d*.156,1.233,.397,.037,.052,.029,black);bead(d*.156-.01,1.25,.426,.011,0xffffff);e(d*.244,1.145,.35,.071,.043,.046,0xff916b)
if(i==0||i==2)e(d*.36,1.19,-.005,.118,i==2?.51:.38,.27,hair,d*.16)
if(i==3)for(let j=0;j<4;j++)e(d*(.07+j*.105),1.585-j*.043,.23,.114,.128,.123,hair)}
e(0,1.138,.445,.065,.059,.05,skin);e(0,1.026,.423,.085,.027,.035,i==1?skin:0x9a4744)
if(board){e(0,1.557,-.056,.475,.363,.484,0x112440);e(0,1.369,.051,.457,.083,.442,0x29394f);e(0,1.36,.35,.365,.133,.145,0xe1a544,0,1)}else if(i!=3){e(0,1.627,-.042,.432,.335,.435,coat);put(D,0,1.528,0,.468,.079,.464,i==2?red:snow);e(.058,1.978,0,.127,.13,.13,snow)}
}
function dog(){
let tan=0xbf6229,k=0x20181c
e(0,.48,0,.32,.314,.84,k);e(0,.445,.6,.29,.298,.28,tan)
for(let d of ds)for(let j of ds){let z=j*.54+.123*S(T*14+d*j*1.57);e(.19*d,.27,z,.094,.234,.113,k);e(.19*d,.103,z+.05,.104,.083,.16,tan)}
e(0,.735,.61,.36,.151,.338,red);e(.265,.77,.18,.135,.073,.543,red,.24,0,.12)
e(0,.996,.709,.36,.383,.359,k);e(0,.889,1.045,.208,.157,.259,tan);e(0,.954,1.254,.108,.083,.081,black)
for(let d of ds){e(d*.328,.906,.681,.15,.389,.222,0x341f21,d*(.35+.14*S(T*10)));e(d*.148,1.049,1.016,.065,.07,.052,0x080712);bead(d*.148,1.077,1.064,.022,0xffffff);e(d*.168,1.16,.988,.067,.038,.04,tan)
box(d*.228,1.492,.68,.035,.253,.037,0xb27442,-d*.38);box(d*.35,1.557,.68,.034,.127,.034,0xb27442,-d*.94)}
e(0,.78,-.755,.055,.34,.058,k,S(T*8)*.4,0,-.58)}
function sleigh(i){
for(let d of ds){
box(d*.82,.107,0,.07,.075,1.71,gold,0,1)
for(let j of ds)box(d*.82,.316,j*.85,.059,.26,.055,wood)
box(d*.82,.293,1.883,.07,.068,.272,gold,0,1,-.78)
box(d*1.09,.78,0,.085,.31,1.37,red);box(d*1.09,1.105,0,.093,.038,1.41,gold,0,1)
if(i!=4)box(.12+d*.32,1.114,2.52,.021,.021,1.674,wood,0,0,.13)}
box(0,.554,0,1.107,.172,1.39,0x8a1a29)
for(let j of ds){box(0,.86,j*1.36,1.13,.305,.094,red);box(0,1.162,j*1.36,1.15,.04,.109,gold,0,1);box(0,.669,j*1.36,1.15,.042,.109,gold,0,1)}
for(let j=0;j<3;j++)parcel((j-1)*.601,.86,-1.565,.267,[red,0x135f60,0xe36d28][j])
box(0,1.011,-.64,1.06,.365,.703,0x902038);box(0,1.386,-.64,1.062,.045,.703,0xa42431);box(0,1.32,-1.295,1.06,.276,.067,0xa42431);box(0,1.6,-1.295,1.06,.036,.078,gold);let rest=[0,1,2,3].filter(n=>n!=i)
rest.forEach((id,j)=>group((j-(rest.length-1)/2)*.763,1.58-j*.089+(j%2)*.055,j%2?-.73:-.68,0,.76,()=>person(id)))
if(i==4)group(0,.846,.528,0,.816,dog)
else{group(.16,.662,.738,0,.95,()=>person(i,true));group(0,.055+.053*S(14*T),3.51,0,1,dog)}
}
function bend(z,travel){return (S((travel-z)*.012)-S(travel*.012))*6*Math.min(1,Math.abs(z)/20)}
function environment(run,travel,night){
let start=run?Math.floor(travel/5)-2:-4
box(0,-.159,-32,82,.15,72,night?0x6b8cb8:0xf5f6ff,0,3)
if(!run||night)for(let i=0;i<17;i++){
let a=(i-8)*9,h=7+abs(S(i*46))*13
put(P,a,h*.3,-62-4*C(i),24,h*.67,21,0x6986ab);put(P,a,h*.72,-62-4*C(i),10,h*.276,8.65,0xe1e8fb)}
for(let d of ds)for(let j=0;j<21;j++){
let i=start+j,z=travel-i*5;if(!run&&d==1&&z>=0)continue;let b=abs(S(i*23+d*6)),v=d*(5.66+b*2.1)+(run?bend(z,travel):0)
if(run&&!night){
box(d*1.14+bend(z,travel),.009,z,.052,.011,1.63,0x6196bc,0,1)
box(d*3.47+bend(z,travel),.009,z,.068,.013,2.5,0xc24774,0,1)

if(i%5===0)group(v+d*.78,0,z,-d*.42,.92,house);else group(v,0,z,i*.72,.79+.44*b,()=>powderFir(j<7))
if(j<11)group(v*1.61,0,z-2,0,1.2+.33*C(i),()=>powderFir(false))
if(j<12){e(v*1.65,-.57,z,5.9,.75+b,5.7,0xe7effa);e(v-1.35,.004,z,2.37,.023,.6,0xb4c9df)}
if(i%2===0){put(D,d*3.88,.64,z,.037,.65,.037,0x244058);box(d*3.88,1.12,z,.22,.36,.039,0x213eb2);box(d*3.88,1.13,z,.145,.044,.047,snow,.36)}
continue}
if((i+d)%5==0)group(v+d,0,z,-d*.62,1.06,house)
else group(v,0,z,0,.75+b*.7,()=>fir(j<6))
group(v*1.86,0,z-2,0,1.15+C(i)*.42,()=>fir(false))
e(v*1.58,-.2,z,4.68,.55+b,4.43,0xdeedff)
if(run){put(D,d*3.98,.428,z,.04,.44,.04,wood);bead(d*3.98,.895,z,.102)}
}
if(!run){for(let j=0;j<13;j++)group(-21+j*.75,0,-5-j*1.41,0,1.6+.43*S(j*23),()=>fir(false));group(-2,0,-8,.34,1.25,house);group(2.36,0,-4,0,1.52,()=>fir(true))
for(let i=-14;i<=14;i++)bead(i*.43,4.49+i*i*.006,-3.68,.072,i%2?0xffc864:0xfff3ba)}
}
function obstacle(o){
let highlight=range(o),c=highlight?0x39ef9f:0xff9633
if(o.kind=='gift'){parcel(0,.78+.12*S(T*3),0,.55,red);for(let i=0;i<5;i++)bead(.86*S(i*4+T),1.3+.43*S(T*3+i),.75*C(i*4+T),.047)}
if(o.kind=='ice'){e(0,0,0,1,.714,.74,snow);box(0,.97,0,.041,.768,.048,wood);box(.37,1.55,0,.384,.236,.06,red)}
if(o.kind=='ramp'){box(0,.42,0,.97,.126,1.53,gold,0,1,.29);for(let d of ds)box(d*.5,.64,-.06,.06,.06,1.53,snow,0,0,.29)}
if(o.kind=='man'){e(0,.757,0,.767,.81,.758,snow);e(0,1.82,0,.604,.595,.59,snow);put(D,0,2.524,0,.44,.326,.445,black);put(D,0,2.266,0,.687,.081,.684,black);put(D,0,1.378,0,.577,.102,.582,red);for(let d of ds){e(d*.18,1.9,.561,.077,.078,.075,black);box(d*.849,1.07,0,.046,.467,.048,wood,-d*.926)}put(P,0,1.726,.684,.117,.28,.115,0xff6700,0,0,1.57)}
if(o.kind=='target'){group(0,-.95,0,0,.96,house);for(let i=3;i>0;i--)put(D,0,2.88,.5-i*.044,.418*i,.05,.418*i,i==2?snow:c,0,2,1.571)}
if(highlight&&level>=2)for(let j=0;j<22;j++)bead(1.53*C(j*.286),1.58+1.53*S(j*.286),.4,.093,c)}
// Cross-section lofts: y, half width, front depth, rear depth.
function loft(rows){
 const v=[],N=cpu?24:48
 function point(i,j){
 const [y,w,f,b=f]=rows[j],u=i*2*PI/N
 return [w*S(u),y,(f-b)/2+(f+b)*C(u)/2]}
 function vertex(i,j){
 const p=point(i,j),u=i*2*PI/N,A=point(i,Math.max(0,j-1)),B=point(i,Math.min(rows.length-1,j+1))
 const dy=B[1]-A[1],n=[S(u),-((B[0]-A[0])*S(u)+(B[2]-A[2])*C(u))/dy,C(u)],len=Math.hypot(...n)
 v.push(...p,...n.map(x=>x/len))}
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<N;i++)for(const id of [0,1,2,2,1,3])vertex(i+(id&1),j+(id>>1))
 return mesh(v)}
const headMesh=loft([[-.66,.01,.32,-.3],[-.63,.16,.435,-.1],[-.56,.26,.485,.09],[-.43,.383,.49,.32],[-.21,.471,.497,.47],[-.09,.51,.511,.53],[.04,.524,.467,.558],[.155,.527,.504,.56],[.36,.5,.465,.51],[.52,.437,.393,.41],[.65,.28,.26,.29],[.71,.01,.02,.02]])
const coatMesh=loft([[0,.75,.42],[.23,.71,.43],[.61,.65,.397],[.92,.76,.43],[1.23,.87,.475],[1.44,.88,.45],[1.56,.747,.372],[1.74,.3,.29],[1.76,.01,.02]])
const beardMesh=loft([[-.92,.01,.37,-.36],[-.86,.23,.5,-.19],[-.71,.37,.561,.05],[-.45,.475,.552,.15],[-.31,.48,.5,.16],[-.23,.445,.405,.13]])
function actor(i){
 let bob=.028*S(T*2.8),woman=i===0||i===2,dad=i===1,curly=i===3
 if(i===4){group(0,.32,-.1,-.56,1.09,()=>{dog();for(let d of ds){e(.18*d,1.276,.937,.202,.12,.062,gold,-d*.13,1);e(.18*d,1.277,.962,.174,.095,.059,0x244766,-d*.13,1)}e(0,1.27,.69,.382,.058,.344,red);e(0,.736,.958,.086,.088,.03,gold,0,1)});return}
 let skin=[0xffbb89,0xda916c,0xffc39d,0xeea379][i],hair=[0xc58342,0x472a20,0xd19b53,0x422322][i],coat=[0xc74816,0x164445,0xe5e4eb,0x2042a2][i],trim=[0xffbb4e,0x63edd5,0xe33a61,0x6feaff][i],w=woman?.85:dad?1.1:1
 const dark=0x151526
 group(0,bob,0,0,1,()=>{
 put(coatMesh,0,0,0,w,1,1,coat)
 put(D,0,1.85,0,.273,.36,.267,skin)
 for(let d of ds){
 let a=d*(.16+.035*S(T*2+d))
 e(d*.861*w,1.17,0,.283,.429,.372,coat,a)
 e(d*.966*w,.765,.055,.243,.485,.294,coat,a)
 e(d*1.03*w,.425,.169,.242,.407,.267,dark,-d*.12,0,-.4)
 e(d*.91*w,1.31,.065,.269,.196,.36,dark,a)
 e(d*.934*w,1.27,.081,.267,.065,.36,trim,a,1)
 e(d*.321,1.637,.005,.337,.219,.436,dark,d*.42)
 e(d*.321,1.7,.01,.348,.066,.454,trim,d*.42)
 box(d*.38*w,.995,.393,.163,.031,.029,dark,d*.19)
 box(d*.38*w,1.002,.425,.128,.012,.012,trim,d*.19,1)
 box(d*.20,1.334,.459,.038,.368,.027,dark,-d*.43)
 }
 for(let k=0;k<17;k++)box(0,.18+k*.074,.43+.035*C((k-16)*.24),.028,.022,.022,0xb9c1ca,0,1)
 e(0,1.58,0,.51,.177,.448,curly?red:dark)
 group(0,2.42,0,.105*S(T*1.65),1,()=>{
 put(headMesh,0,0,0,dad?1.07:i===0?.91:i===2?.982:1,1,1,skin)
 if(dad)put(beardMesh,0,0,0,1.04,1,1,hair)
 const blink=Math.max(.07,Math.min(1,Math.abs((T+1)%3.8-1.8)*13))
 for(let d of ds){
 let X=d*.201,Z=woman?.438:.447
 e(d*.49,-.063,0,.095,.162,.104,skin)
 if(woman)e(d*.494,-.217,.058,.041,.068,.045,gold,0,1)
 group(X,.011,Z,d*.34,1,()=>{
 e(0,.012,0,.131,.069*blink,.046,dark,d*.083)
 e(0,0,.005,.124,.06*blink,.047,0xffeee0,d*.083)
 e(-d*.013,0,.047,.054,.057*blink,.017,i==2?0x407d9a:0x583623)
 e(-d*.013,0,.061,.031,.039*blink,.009,0x160e19)
 e(.002,.017*blink,.07,.012,.012*blink,.007,0xffffff,0,2)
 e(-d*.003,.129,.023,.155,woman?.025:.039,.031,curly?hair:0x603222,d*.161)
 })
 e(.061*d,-.208,.509,.05,.037,.038,skin)
 e(.061*d,-.224,.534,.021,.011,.013,0x8b483a)
 if(dad)e(d*.141,-.322,.537,.188,.069,.07,0x543022,-d*.28)
 }
 e(0,-.103,.49,.064,.15,.078,skin,0,0,-.3)
 e(0,-.19,.564,.078,.057,.058,skin)
 let lip=dad?.566:.49
 e(0,-.383,lip,.144,.037,.029,woman?0xc54a51:0xa75447)
 e(0,-.366,lip+.024,.161,.012,.01,0x57252d)
 if(woman){
 e(0,.006,-.304,.587,.781,.446,hair)
 for(let d of ds)for(let j=0;j<7;j++){
 let u=j/6,q=i===0?-.131:.02
 e(d*(.46+u*.093)+q*.32,.005-u*.247,-.39+u*.56,.142,(i===0?.61:.82)+.19*u,.183,j%2?hair:hair+0x140e07,d*(.11+.024*S(T+j))-.05)
 e(d*(.243+u*.072)+q,.555-u*.085,.114+u*.202,.349,.229-u*.072,.25,j%2?hair:hair+0x140e07,-d*(.49+u*.32))
 }
 if(i===0){e(0,.44,.008,.704,.105,.587,dark);for(let d of ds){group(d*.235,.44,.534,d*.3,1,()=>{e(0,0,0,.29,.176,.094,0xffab39,d*.09,1);e(0,0,.027,.268,.152,.091,0x292441,d*.09,1);e(0,0,.05,.229,.127,.083,0x1c5887,d*.09,1);e(-.046,.047,.122,.117,.012,.012,0xb7faff,.22,2)})}}
 }else if(curly){
 e(0,.35,-.18,.595,.513,.58,hair)
 for(let k=0;k<41;k++){let u=k*2.4,h=k/41,r=.556*Math.sqrt(1-h*h)
 e(r*S(u),.337+.481*h+.055*S(k*5),r*C(u)-.06,.149,.147,.161,k%3?hair:0x643622,u)}
 }else{e(0,.313,-.229,.576,.438,.418,hair);for(let d of ds)e(d*.506,.159,-.042,.092,.236,.249,hair)}
 })
 })
}

function render(time,run){
let stage=mode==='pick',W=stage?canvas.clientWidth:innerWidth,H=stage?canvas.clientHeight:innerHeight
if(!W||!H)return

lamps=[];T=time
let vertical=W<=H,r=W/H,s=Math.min(1.65,devicePixelRatio,Math.sqrt((cpu?1040000:2200000)/(W*H)))
if(canvas.width!==Math.floor(W*s)||canvas.height!==Math.floor(H*s)){canvas.width=W*s;canvas.height=H*s}
if(gl){gl.viewport(0,0,canvas.width,canvas.height)
gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST)
if(!stage&&(!run||level===3)){gl.useProgram(sky);gl.uniform3f(gl.getUniformLocation(sky,'ratio'),r,0,vertical?.872:.787);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)}
}
let yaw=run?(level===1?-.052:0)+lean*.034:.669+.048*S(time*.28),pitch=run?(level===1?.324:.352):.325+.018*C(time*.33)
if(stage){yaw=0;pitch=.064}
let a=C(yaw),b=S(yaw),q=C(pitch),p=S(pitch)
let target=run?[x*.53,level===3?2.9:1.1,-3.3]:[0,1.28,.98],distance=run?(level===1?(vertical?10.85:11.2):vertical?12:12.4):vertical?11:9.6
let f=run?Math.min(1.67,r*2.18):vertical?r*2.55:2.08
let offsetX=run||vertical?0:.363,offsetY=run?(level===1?(vertical?-.207:-.108):(vertical?-.116:-.032)):vertical?.389:-.068
if(stage){offsetX=offsetY=0;target=[0,hero===4?1.28:1.81+(studioZoom-1)*1.15,0];distance=5.9;f=Math.min(r*4.25,3.64)*studioZoom}
let right=[a,0,-b],up=[-b*p,q,-a*p],forward=[-b*q,-p,-a*q],eye=target.map((n,i)=>n-distance*forward[i])
if(gl){gl.enable(gl.DEPTH_TEST);gl.useProgram(obj)
for(let [k,v] of Object.entries({eye,R:right,U:up,F:forward}))gl.uniform3fv(gl.getUniformLocation(obj,k),v)
gl.uniform4f(gl.getUniformLocation(obj,'lens'),f/r,f,offsetX,offsetY)}
if(stage){group(0,0,0,studioAngle-.26+.12*S(T*.85)+1.24*Math.exp(-6*(T-studioAt)),1,()=>actor(hero))}
else {
environment(run,run?dist:0,run&&level===3)
let y=run?1.63*S(jump*PI)+(level==3?2.35:.02):0
let rider=run?hero:mode=="home"?2:hero
let xx=run?x:0
e(xx,.029,0,run&&level===1?1.03:1.45,.036,run&&level===1?.475:2.03,0x8ba3c1)
if(rider!=4&&(!run||level!=1))e(xx,.035,run?-3.5:3.5,.48,.043,.98,0x899fc2);if(run&&level==1){
group(x,y+.66,0,PI-.625+lean*.474+(spin?jump*2*PI:0),1.16,()=>{e(0,-.548,0,1.14,.072,.322,0x0e2b50);for(let d of ds)e(d*1.017,-.482,0,.221,.058,.261,0xf07121,d*.29);if(hero==4)group(0,-.39,0,PI*.5,.79,dog);else {roll=-lean*.27-.12;person(hero,false,true);roll=0}})
}else group(xx,y,0,run?PI-lean*.162:0,1,()=>sleigh(rider))
if(run){
for(let o of items){let z=o.z-dist;if(o.done||z< -7||z>76)continue;group(o.x+bend(-z,dist),0,-z,0,1,()=>obstacle(o))}
if(level!==3&&jump<.14&&clock>=0){
 for(let j=0;j<(cpu?14:32);j++){let a=j*53.79+T*3,u=(T*2+j*.133)%1
 put(dot,x+S(a)*(.32+u*.69)-lean*u, .105+.55*S(PI*u)*(.65+.34*C(a)),.37+u*1.88,.068,.064,.099,0xf6fbff)}
}
if(shot){let k=1-shot.time/.28,o=shot.target;e(shot.x+(o?o.x-shot.x:0)*k,2+S(k*PI),-(o?o.z-dist:19)*k,.235,.235,.235,level==2?snow:red)}
}
}
g.save();g.globalCompositeOperation='screen'
for(let [X,Y,Z,radius] of lamps){
let a=X-eye[0],b=Y-eye[1],c=Z-eye[2],z=a*forward[0]+b*forward[1]+c*forward[2]
if(z<2||z>32)continue
let k=H*f*.5/z,u=W*(1+offsetX)*.5+k*(a*right[0]+c*right[2]),v=H*(1-offsetY)*.5-k*(a*up[0]+b*up[1]+c*up[2])
if(u>0&&v>0&&u<W&&v<H)glow(u,v,radius*k*4.1,'#ffac415e')
}
g.restore()
if(cpu)return cpu(groups,eye,right,up,forward,f,offsetX,offsetY,stage?-2:run?level:-1)
for(let m of groups){if(!m.k)continue;gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,m.d,0,m.k*16);gl.drawArraysInstanced(gl.TRIANGLES,0,m.N,m.k);m.k=0}
}
return render}
let alpine
try{alpine=alpineScene()}catch(err){console.error(err)}
