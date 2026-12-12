(()=>{
const T=window.THREE,box=document.querySelector('#room'),canvas=box.querySelector('canvas'),fallback=box.querySelector('img');
if(!T)return;
let renderer;
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})}catch{return}
const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,4,-4,.1,80),room=new T.Group();scene.add(room);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const materials=new Map(),cub=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,30),sphere=new T.SphereGeometry(1,20,16);
function mat(c){if(typeof c!=='string')return c;if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.71}));return materials.get(c)}
function shape(geo,c,x,y,z,w,h,d,parent=room){const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const cube=(...a)=>shape(cub,...a),round=(...a)=>shape(cyl,...a),orb=(...a)=>shape(sphere,...a);
const ink='#152445',blue='#224ecc',snow='#f4f8ff',metal='#536889',gold='#ffb91e',oak='#dca36e';
function soft(x,z,w,d,y=.012,opacity=.33){let m=shape(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:ao,transparent:true,opacity,depthWrite:false}),x,y,z,w,d,1);m.rotation.x=-Math.PI/2;m.castShadow=false;m.receiveShadow=false}
function tex(w,h,paint){let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const ao=tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#0a1c42');g.addColorStop(1,'#0a1c4200');c.fillStyle=g;c.fillRect(0,0,128,128)});
const panel=tex(1024,576,c=>{let g=c.createLinearGradient(0,0,800,550);g.addColorStop(0,'#152765');g.addColorStop(1,'#376fff');c.fillStyle=g;c.fillRect(0,0,1024,576);for(let i=0;i<38;i++){c.beginPath();c.moveTo(0,390+i*6);c.bezierCurveTo(320,110+i*4,640,810-i*9,1024,60+i*6);c.strokeStyle='#c3e6ff80';c.lineWidth=3;c.stroke()}c.fillStyle='white';c.font='bold 124px sans-serif';c.fillText('09:00',60,171);c.font='44px sans-serif';c.fillText('Salle de réunion',66,246)});
cube(ink,0,-.27,0,6.85,.22,5.55);cube(blue,0,-.146,0,6.87,.05,5.57);cube('#d7e1f4',0,-.06,0,6.88,.12,5.58);
for(let i=0;i<12;i++)cube(i%2?'#dce4ef':'#e5eaf2',0,.001,-2.52+i*.455,6.83,.012,.449);
cube('#f4f8ff',0,1.56,-2.7,6.88,3.13,.18);cube('#edf3ff',-3.34,.32,0,.2,.64,5.58);
for(let i=0;i<4;i++){let z=-1.96+i*1.35;cube('#bfddfa',-3.35,1.84,z,.06,2.52,1.32);cube('#daeaff',-3.305,2.36,z,.02,1.44,1.31);cube('#4875ac',-3.3,1.65,z,.06,.044,1.36)}
for(let i=0;i<5;i++)cube(ink,-3.29,1.87,-2.62+i*1.335,.14,2.58,.075);
cube(ink,-3.29,3.14,.02,.22,.11,5.53);cube('#8195be',-3.24,.655,0,.28,.08,5.53);
for(let i=0;i<15;i++)cube(i%2?oak:'#edbd88',1.45+i*.132,1.55,-2.565,.095,3.11,.105);
cube('#ced9ee',-.84,1.62,-2.55,4.23,2.92,.08);
cube(ink,-.69,1.84,-2.425,3.15,1.82,.12);
const display=cube(new T.MeshBasicMaterial({map:panel}),-.69,1.84,-2.355,3.055,1.72,.02);
cube(ink,-.69,.794,-2.37,1.64,.115,.11);orb(metal,-.69,.814,-2.308,.081,.081,.053);orb(blue,-.69,.814,-2.26,.04,.04,.02);
cube('#f6f7fb',-.65,.32,-2.34,4.1,.42,.49);cube(oak,-.65,.55,-2.34,4.12,.048,.5);
for(let x of [-1.7,-.65,.4])cube('#adbde0',x,.33,-2.09,.018,.39,.01);
soft(0,.27,6.6,4.9);cube('#8ea6ce',0,.023,.34,5.67,.022,3.64);
soft(0,.32,5.6,3,.04,.5);
for(let x of [-1.55,1.55])cube(ink,x,.475,.31,.16,.9,1.03);
cube('#be8859',0,.939,.31,4.56,.092,1.38);cube('#f4ca98',0,.997,.31,4.59,.04,1.4);
for(let x of [-1.45,0,1.45]){round(ink,x,1.03,.31,.099,.029,.099);round(metal,x,1.048,.31,.053,.01,.053)}
function chair(x,z,a,c){const group=new T.Group();room.add(group);group.position.set(x,0,z);group.rotation.y=a;soft(x,z,.99,.96,.04,.48);round(metal,0,.32,0,.049,.52,.049,group);for(let i=0;i<3;i++){cube(ink,0,.12,0,.59,.045,.042,group).rotation.y=i*Math.PI/3}
cube(c,0,.564,0,.59,.124,.58,group);cube(c,0,.89,.264,.595,.64,.105,group).rotation.x=.12;cube(c,0,1.21,.303,.59,.045,.103,group);for(let x of [-.31,.31]){cube(ink,x,.702,.03,.032,.27,.046,group);cube(ink,x,.83,.03,.052,.04,.35,group)}}
for(let i=0;i<5;i++){chair((i-2)*.865,1.49,(i-2)*.045,blue);chair((i-2)*.865,-.9,Math.PI,blue)}
chair(2.72,.31,Math.PI/2,gold);chair(-2.72,.31,-Math.PI/2,gold);
for(let [x,z] of [[-.95,.72],[1.2,-.12]]){cube(metal,x,1.045,z,.55,.027,.33);cube(ink,x,1.22,z-.15,.55,.34,.023).rotation.x=-.19;cube(blue,x,1.22,z-.132,.504,.296,.009).rotation.x=-.19}
cube(snow,.56,1.04,.74,.34,.025,.42).rotation.y=.15;cube(blue,.68,1.065,.76,.018,.02,.26);
function plant(x,z){soft(x,z,1.2,1.1);round(snow,x,.29,z,.303,.56,.303);round(ink,x,.571,z,.267,.015,.267);for(let i=0;i<17;i++){let a=i*2.4,r=.14+(i%4)*.044,h=.38+(i%6)*.064;let leaf=orb(['#187369','#1c9582','#52b77e'][i%3],x+Math.cos(a)*r,.54+h,z+Math.sin(a)*r,.113,h,.05);leaf.rotation.order='YXZ';leaf.rotation.y=Math.PI/2-a;leaf.rotation.x=.22+i%4*.16}}
plant(2.79,-1.96);plant(-2.78,2.17);
scene.add(new T.HemisphereLight(0xfffaf4,0xb6ceff,1.88));let sun=new T.DirectionalLight(0xfff7eb,2.06);sun.position.set(3.5,9,5);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.1,far:23});sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.018;sun.shadow.bias=-.0002;scene.add(sun);
let rim=new T.DirectionalLight(0xc9e3ff,1.2);rim.position.set(-5,3,-4);scene.add(rim);
let angle=.65,alt=.49;
function render(){camera.position.set(14*Math.sin(angle),1.27+14*Math.tan(alt),14*Math.cos(angle));camera.lookAt(0,1.27,0);camera.updateProjectionMatrix();renderer.render(scene,camera)}
renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(840,700,false);render();canvas.hidden=false;fallback.hidden=true;
let start;canvas.onpointerdown=e=>{if(e.pointerType==='touch')return;start=[e.clientX,angle];canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(start){angle=Math.max(.08,Math.min(1.38,start[1]-(e.clientX-start[0])*.006));render()}};canvas.onlostpointercapture=()=>start=null;
box.querySelectorAll('button').forEach(b=>b.onclick=()=>{angle=b.value==='0'?.65:Math.max(.08,Math.min(1.38,angle+Number(b.value)));render()});box.classList.add('ready');canvas.addEventListener('webglcontextlost',()=>{canvas.hidden=true;fallback.hidden=false;box.classList.remove('ready')});
})();