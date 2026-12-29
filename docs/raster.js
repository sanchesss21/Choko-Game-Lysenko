function rasterRenderer(canvas){
let ctx=canvas.getContext('2d',{alpha:true}),w,h,pixels,depth,im,shade,sky
const min=Math.min,max=Math.max,pack=(r,g,b)=>0xff000000|min(255,r)|min(255,g)<<8|min(255,b)<<16
function resize(){
w=canvas.width;h=canvas.height;im=ctx.createImageData(w,h);pixels=new Uint32Array(im.data.buffer);depth=new Float32Array(w*h)
let grad=ctx.createLinearGradient(0,0,0,h*.56);grad.addColorStop(0,'#092240');grad.addColorStop(.5,'#487699');grad.addColorStop(1,'#fdbb9e');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h)
ctx.shadowColor='#ffdaad';ctx.shadowBlur=h*.07;ctx.fillStyle='#fff3d5';ctx.beginPath();ctx.arc(w*.74,h*(w<h?.12:.21),h*.055,0,7);ctx.fill();ctx.shadowBlur=0
sky=new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer)}
function triangle(x1,y1,z1,x2,y2,z2,x3,y3,z3,c){
if(y1>y2){let t=x1;x1=x2;x2=t;t=y1;y1=y2;y2=t;t=z1;z1=z2;z2=t}
if(y1>y3){let t=x1;x1=x3;x3=t;t=y1;y1=y3;y3=t;t=z1;z1=z3;z3=t}
if(y2>y3){let t=x2;x2=x3;x3=t;t=y2;y2=y3;y3=t;t=z2;z2=z3;z3=t}
if(y3<0||y1>=h||y3==y1)return
let a=(x3-x1)/(y3-y1),b=(z3-z1)/(y3-y1),dx=x2-x1-a*(y2-y1)
if(dx===0)return
let dz=(z2-z1-b*(y2-y1))/dx
for(let j=0;j<2;j++){
let x=j?x2:x1,y=j?y2:y1,end=j?y3:y2,slope=((j?x3:x2)-x)/(end-y)
for(let row=max(0,Math.ceil(y)),stop=min(h,Math.ceil(end));row<stop;row++){
let l=x1+a*(row-y1),r=x+slope*(row-y),start=max(0,Math.ceil(min(l,r))),last=min(w,Math.ceil(max(l,r))),z=z1+b*(row-y1)+(start-l)*dz
for(let i=row*w+start,k=row*w+last;i<k;i++,z+=dz)if(z>depth[i]){pixels[i]=c;depth[i]=z}
}}}
let points=new Float64Array(9)
return function(groups,eye,R,U,F,f,ox,oy,stage){
if(w!=canvas.width||h!=canvas.height)resize()
let day=stage>=0&&stage<3;if(day||stage===-2)pixels.fill(0);else pixels.set(sky);depth.fill(0)
let scale=h*f*.5,cx=w*(1+ox)*.5,cy=h*(1-oy)*.5
for(let y=0;stage!==-2&&y<h;y++){
let slope=(cy-y)/scale,dy=F[1]+U[1]*slope
if(dy>=-.04)continue
let z=-dy/eye[1],fog=min(1,.014/z)
let glint=3*Math.sin(y*.79)+3*Math.sin(y*.042)
pixels.fill(day?pack(246-40*fog+glint,245-24*fog+glint,250-14*fog+glint):pack(157+32*fog,187+18*fog,221+3*fog),w*y,w*y+w);depth.fill(z,w*y,w*y+w)}
for(let m of groups){
let d=m.d,v=m.vertices
for(let j=0;j<m.k*16;j+=16){
let X=d[j+9]-eye[0],Y=d[j+10]-eye[1],Z=d[j+11]-eye[2],D=F[0]*X+F[1]*Y+F[2]*Z
if(d[j+15]==3||D<.22||D>90)continue
let sx=cx+scale*(R[0]*X+R[2]*Z)/D,rad=scale*(Math.hypot(d[j],d[j+1],d[j+2])+Math.hypot(d[j+3],d[j+4],d[j+5])+Math.hypot(d[j+6],d[j+7],d[j+8]))/D
if(sx+rad<0||sx-rad>w)continue
let fog=min(.96,max(0,(D-9)/79)),red=255*d[j+12],green=255*d[j+13],blue=255*d[j+14]
let ia=1/Math.hypot(d[j],d[j+1],d[j+2]),ib=1/Math.hypot(d[j+3],d[j+4],d[j+5]),ic=1/Math.hypot(d[j+6],d[j+7],d[j+8])
for(let i=0;i<v.length;i+=18){
let ok=true
for(let l=0;l<3;l++){
let k=i+l*6,x=v[k],y=v[k+1],z=v[k+2],a=X+d[j]*x+d[j+3]*y+d[j+6]*z,b=Y+d[j+1]*x+d[j+4]*y+d[j+7]*z,c=Z+d[j+2]*x+d[j+5]*y+d[j+8]*z
let dep=F[0]*a+F[1]*b+F[2]*c;if(dep<.17){ok=false;break}
points[l*3]=cx+scale*(R[0]*a+R[2]*c)/dep;points[l*3+1]=cy-scale*(U[0]*a+U[1]*b+U[2]*c)/dep;points[l*3+2]=1/dep}
if(!ok)continue
let x=(v[i+3]+v[i+9]+v[i+15])*ia/3,y=(v[i+4]+v[i+10]+v[i+16])*ib/3,z=(v[i+5]+v[i+11]+v[i+17])*ic/3
let a=d[j]*x+d[j+3]*y+d[j+6]*z,b=d[j+1]*x+d[j+4]*y+d[j+7]*z,c=d[j+2]*x+d[j+5]*y+d[j+8]*z
if(a*X+b*Y+c*Z>0)continue
let l=max(0,a*.62+b*.69+c*.37),k=.66+b*.22,light=d[j+15]==2
let color=pack(red*(light?1:k+.44*l)*(1-fog)+fog*185,green*(light?1:k+.06+.28*l)*(1-fog)+202*fog,blue*(light?1:k+.15+.08*l)*(1-fog)+223*fog)
triangle(points[0],points[1],points[2],points[3],points[4],points[5],points[6],points[7],points[8],color)
}}
m.k=0}
ctx.putImageData(im,0,0)}
}
