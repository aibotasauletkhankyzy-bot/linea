const box=(x,y,z,w,h,d)=>{const p=[[x-w,y-h,z-d],[x+w,y-h,z-d],[x+w,y+h,z-d],[x-w,y+h,z-d],[x-w,y-h,z+d],[x+w,y-h,z+d],[x+w,y+h,z+d],[x-w,y+h,z+d]];return [[1,0,3,2],[4,5,6,7],[0,4,7,3],[5,1,2,6],[3,7,6,2],[0,1,5,4]].map(f=>f.map(i=>p[i]))};
function lathe(rings,n=48,flute=0){const grid=rings.map(([height,radius],j)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,r=radius*(1-(j<3?flute*(1+Math.cos(a*16))/2:0));return [Math.cos(a)*r,height,Math.sin(a)*r]}));let faces=[];for(let j=0;j<grid.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n;faces.push([grid[j][i],grid[j+1][i],grid[j+1][k],grid[j][k]])}faces.push(grid[0],grid.at(-1).slice().reverse());return faces}
function capital(kind){const rings=[[-1.08,.66],[-.96,.74],[-.24,.76],[-.19,.8],[-.13,.82],[-.08,.79],[-.02,.82],[.11,.89],[.24,1.01],[.33,1.05]];let mesh=[...lathe(rings,96,.09),...box(0,.46,0,1.12,.13,1.12),...box(0,.62,0,1.17,.04,1.17)];if(kind==="ionic")for(const x of [-.89,.89])for(const z of [-.84,.84]){let spiral=lathe([[-.15,.20],[-.13,.37],[.13,.37],[.15,.20]],36);mesh.push(...spiral.map(f=>f.map(([u,v,w])=>[u+x,w+.17,v+z])))}return mesh}
function geometry(id){switch(id){case "detail":return [...box(0,-.59,0,1,.41,.77),...box(-.5,.17,0,.5,.35,.77),...box(-.62,.73,-.29,.38,.21,.48)];case "cube":return box(0,0,0,.83,.83,.83);case "sphere":return lathe(Array.from({length:29},(_,i)=>[-Math.cos(i/28*Math.PI),Math.sin(i/28*Math.PI)]));case "cylinder":return lathe([[-1,.79],[1,.79]]);case "cone":return lathe([[-1,.96],[1,0]]);case "prism":return lathe([[-1,.91],[1,.91]],3);case "pyramid":return lathe([[-1,1.15],[1,0]],4);default:return capital(id)}}
function startMesh(id){
 BStop?.();
 const canvas=document.querySelector("#mesh"), g=canvas.getContext("2d"), faces=geometry(id);
 const view=document.querySelector("#view"), light=document.querySelector("#light"), zoom=document.querySelector("#zoom"), angle=document.querySelector("#angle"), intensity=document.querySelector("#intensity"),ortho=document.querySelector("#ortho");
 let yaw=.59,pitch=.28,panX=0,panY=0,drag=null;
 function draw(){
  const w=canvas.clientWidth,h=canvas.clientHeight,k=Math.min(devicePixelRatio||1,2);canvas.width=w*k;canvas.height=h*k;g.scale(k,k);
  const bg=g.createRadialGradient(w*.52,h*.44,5,w*.52,h*.51,Math.max(w,h)*.68);bg.addColorStop(0,"#555c55");bg.addColorStop(1,"#242824");g.fillStyle=bg;g.fillRect(0,0,w,h);
  const base=Math.min(w,h)*.3*Number(zoom.value)/100,c=Math.cos(yaw),s=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
  const rotate=([x,y,z])=>{const u=x*c+z*s,v=z*c-x*s;return [u,y*cx-v*sx,y*sx+v*cx]};
  const project=([x,y,z])=>{const b=base*(ortho.checked?1:5/(5-z));return [w*.5+panX+x*b,h*.49+panY-y*b]};
  const shadow=g.createRadialGradient(w*.5+panX,h*.78+panY,0,w*.5+panX,h*.78+panY,base*1.4);shadow.addColorStop(0,"#1119");shadow.addColorStop(1,"#1110");g.save();g.translate(0,(h*.78+panY)*.8);g.scale(1,.2);g.fillStyle=shadow;g.beginPath();g.ellipse(w*.5+panX,h*.78+panY,base*1.4,base*1.4,0,0,Math.PI*2);g.fill();g.restore();
  const l=Number(angle.value)/180*Math.PI, high=light.value==="Верхний"?1.8:light.value==="Академический 45°"?.92:.55, vl=[Math.sin(l),high,Math.cos(l)];let len=Math.hypot(...vl);const ambient=light.value==="Мягкий"?.49:light.value==="Контрастный"?.15:.28;
  for(const {p} of faces.map(f=>{const p=f.map(rotate);return {p,z:p.reduce((n,v)=>n+v[2],0)/p.length}}).sort((a,b)=>a.z-b.z)){
   let [a,b,d]=p;const u=b.map((x,i)=>x-a[i]),v=d.map((x,i)=>x-a[i]),normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
   if(normal[2]<-.00001)continue;
   const norm=Math.hypot(...normal);if(norm<1e-8)continue;
   const dot=Math.max(0,normal.reduce((n,x,i)=>n+x*vl[i],0)/(norm*len)),gray=Math.min(255,Math.round(95*ambient+65+151*dot*Number(intensity.value)/100));
   g.fillStyle=g.strokeStyle="rgb("+gray+","+Math.max(0,gray-3)+","+Math.max(0,gray-9)+")";g.lineWidth=.65;g.beginPath();
   p.forEach((v,i)=>{const [x,y]=project(v);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fill();g.stroke();
  }
 }
 function preset(){const [a,b]=[[.59,.28],[0,0],[0,Math.PI/2],[Math.PI/2,0]][view.selectedIndex];yaw=a;pitch=b;ortho.checked=view.selectedIndex!==0;draw()}
 view.onchange=preset;
 light.onchange=()=>{angle.value=[-40,-85,-60,-45,0,145][light.selectedIndex];draw()};
 [zoom,angle,intensity,ortho].forEach(el=>el.oninput=draw);
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,pan:e.shiftKey||e.button===1}};
 canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(drag.pan){panX+=dx;panY+=dy}else{yaw+=dx*.012;pitch+=dy*.012}drag.x=e.clientX;drag.y=e.clientY;draw()};
 canvas.onpointerup=canvas.onpointercancel=()=>{drag=null};
 canvas.onwheel=e=>{e.preventDefault();zoom.value=Number(zoom.value)+(e.deltaY<0?8:-8);draw()};
 canvas.onkeydown=e=>{const delta={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(delta){e.preventDefault();yaw+=delta[0];pitch+=delta[1];draw()}};
 document.querySelector("[data-act=reset-model]").onclick=()=>{view.selectedIndex=light.selectedIndex=0;zoom.value=intensity.value=100;angle.value=-40;panX=panY=0;preset()};
 const observer=new ResizeObserver(()=>{if(canvas.isConnected)draw();else observer.disconnect()});observer.observe(canvas);BStop=()=>observer.disconnect();draw();
}
let BStop;
