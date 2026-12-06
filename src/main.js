import * as THREE from 'three';

const container = document.querySelector('#game');
const intro = document.querySelector('#intro');
const hud = document.querySelector('#hud');
const pause = document.querySelector('#pause');
const toastEl = document.querySelector('#toast');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb2c1);
scene.fog = new THREE.FogExp2(0x9bb2c1, 0.0038);

const camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.1, 700);
const renderer = new THREE.WebGLRenderer({antialias:false, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
container.appendChild(renderer.domElement);

const hemi = new THREE.HemisphereLight(0xc6e1f5, 0x4c463e, 2.0);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe0b2, 3.1);
sun.position.set(-80, 130, 65);
sun.castShadow = true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=-110; sun.shadow.camera.right=110; sun.shadow.camera.top=110; sun.shadow.camera.bottom=-110;
scene.add(sun);

const mat = (color, roughness=0.85, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
const asphalt = mat(0x343a40), concrete=mat(0x8b8982), white=mat(0xd7d4c9), glass= new THREE.MeshStandardMaterial({color:0x426071,roughness:.22,metalness:.35}), dark=mat(0x18222a), green=mat(0x536d4d);
const world = new THREE.Group(); scene.add(world);

function box(parent,w,h,d,material,x,y,z){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
}
function road(x,z,w,d,angle=0){
  const g=new THREE.Group();g.position.set(x,.015,z);g.rotation.y=angle;world.add(g);
  const r=new THREE.Mesh(new THREE.BoxGeometry(w,.08,d),asphalt);r.receiveShadow=true;g.add(r);
  // lane markings
  const count=Math.floor(Math.max(w,d)/13);
  for(let i=-count/2;i<=count/2;i++){
    if(w>=d) box(g,3,.025,.16,white,i*13,.055,0);
    else box(g,.16,.025,3,white,0,.055,i*13);
  }
  return g;
}
function makeBuilding(x,z,w,d,h,seed){
  const group=new THREE.Group();group.position.set(x,0,z);world.add(group);
  const colors=[0x777d80,0x9a8e7e,0x59636b,0xb0a18d,0x6f7775,0x8a8178];
  const bodyMat=mat(colors[seed%colors.length]);
  box(group,w,h,d,bodyMat,0,h/2,0);
  // facade bands and windows
  const floors=Math.max(2,Math.floor(h/3.4));
  for(let f=0;f<floors;f++){
    const y=1.1+f*3.1;
    if(y>h-1) continue;
    const windows=Math.max(2,Math.floor(w/2.5));
    for(let i=0;i<windows;i++){
      const wx=-w/2+(i+.5)*w/windows;
      box(group,Math.min(1.35,w/windows*.62),1.45,.055,glass,wx,y,d/2+.035);
      box(group,Math.min(1.35,w/windows*.62),1.45,.055,glass,wx,y,-d/2-.035);
    }
    const sideCount=Math.max(2,Math.floor(d/3));
    for(let i=0;i<sideCount;i++){
      const wz=-d/2+(i+.5)*d/sideCount;
      box(group,.055,1.4,Math.min(1.2,d/sideCount*.65),glass,w/2+.035,y,wz);
      box(group,.055,1.4,Math.min(1.2,d/sideCount*.65),glass,-w/2-.035,y,wz);
    }
  }
  // roof edge, entrance, canopy
  box(group,w+.25,.35,d+.25,mat(0x454b50),0,h+.12,0);
  box(group,Math.min(3,w*.25),2.6,.15,dark,0,1.3,d/2+.09);
  box(group,Math.min(5,w*.55),.28,2,mat(0x4b5154),0,3,d/2+1);
  return group;
}
function tree(x,z,scale=1){
  const g=new THREE.Group();g.position.set(x,0,z);world.add(g);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22*scale,.36*scale,2.6*scale,7),mat(0x594333));trunk.position.y=1.3*scale;trunk.castShadow=true;g.add(trunk);
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.55*scale,1),mat(0x3d6246));crown.position.y=3.2*scale;crown.castShadow=true;g.add(crown);
  const crown2=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05*scale,1),mat(0x52764d));crown2.position.set(.55*scale,3.8*scale,.2*scale);g.add(crown2);
}
function lamp(x,z){
  const g=new THREE.Group();g.position.set(x,0,z);world.add(g);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,7,8),dark);pole.position.y=3.5;g.add(pole);
  box(g,1.2,.12,.18,dark,.45,7,0);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),mat(0xffe4a5,.3));bulb.position.set(.95,6.9,0);g.add(bulb);
}

// Broad connected street grid and deliberately varied blocks.
road(0,0,330,22); road(0,0,22,330);
road(0,65,330,18); road(0,-65,330,18);
road(65,0,18,330); road(-65,0,18,330);
road(0,130,330,16); road(130,0,16,330);
road(0,-130,330,16); road(-130,0,16,330);
for(let x=-145;x<=145;x+=26){ if(Math.abs(x)>18) road(x,0,7,300); }
for(let z=-145;z<=145;z+=26){ if(Math.abs(z)>18) road(0,z,300,7); }

// Building blocks in parcels, with varying heights and footprints.
let seed=7;
for(let x=-145;x<=145;x+=26){
  for(let z=-145;z<=145;z+=26){
    if(Math.abs(x)<22 || Math.abs(z)<22) continue;
    seed=(seed*9301+49297)%233280;
    const r=seed/233280;
    if(r<.16) { tree(x+4,z+3,.8+r); continue; }
    const w=10+r*8, d=10+((r*7)%1)*8, h=8+r*42;
    makeBuilding(x+5,z+5,w,d,h,Math.floor(seed));
    if(r>.72) makeBuilding(x-7,z-7,7,9,6+r*8,Math.floor(seed+2));
  }
}
// Central plaza / park
const park=box(world,46,.25,46,green,0,.12,0);park.receiveShadow=true;
for(let i=0;i<12;i++){const a=i*Math.PI/6;tree(Math.cos(a)*16,Math.sin(a)*16,.75+(i%3)*.15);}
const fountain=new THREE.Mesh(new THREE.CylinderGeometry(5,5,.5,24),mat(0x8b9696));fountain.position.set(0,.4,0);world.add(fountain);
const water=new THREE.Mesh(new THREE.CylinderGeometry(4.2,4.2,.18,24),new THREE.MeshStandardMaterial({color:0x4b91a8,metalness:.4,roughness:.18}));water.position.set(0,.75,0);world.add(water);
for(let x=-140;x<=140;x+=35){lamp(x,13);lamp(x,-13);}

// Player model: articulated low-poly human silhouette with non-cubic limbs.
const player=new THREE.Group();scene.add(player);player.position.set(0,0,32);
const skin=mat(0xb98262), jacket=mat(0x202a35), pants=mat(0x24272b), shoes=mat(0x111417);
function capsule(parent,r,len,material,x,y,z){
 const m=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,4,8),material);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;
}
const torso=capsule(player,.43,.82,jacket,0,1.35,0);
const head=new THREE.Mesh(new THREE.SphereGeometry(.29,14,12),skin);head.position.y=2.28;head.castShadow=true;player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.295,12,8,0,Math.PI*2,0,Math.PI*.52),mat(0x211b18));hair.position.set(0,2.36,0);player.add(hair);
const armL=capsule(player,.14,.62,jacket,-.57,1.43,0),armR=capsule(player,.14,.62,jacket,.57,1.43,0);
const legL=capsule(player,.19,.65,pants,-.22,.58,0),legR=capsule(player,.19,.65,pants,.22,.58,0);
const footL=box(player,.28,.13,.48,shoes,-.22,.12,.12),footR=box(player,.28,.13,.48,shoes,.22,.12,.12);
player.traverse(o=>{if(o.isMesh)o.castShadow=true;});

// Drivable sports sedan.
const car=new THREE.Group();scene.add(car);car.position.set(8,0,32);car.rotation.y=Math.PI;
const carPaint=new THREE.MeshStandardMaterial({color:0x8f2927,metalness:.65,roughness:.28});
const body=new THREE.Mesh(new THREE.BoxGeometry(2.15,.72,4.45),carPaint);body.position.y=.78;body.castShadow=true;car.add(body);
const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.72,.75,2.15),glass);cabin.position.set(0,1.42,-.2);car.add(cabin);
const hood=new THREE.Mesh(new THREE.BoxGeometry(2.05,.18,1.1),carPaint);hood.position.set(0,1.02,1.35);car.add(hood);
const wheelMeshes=[];
for(const x of [-1.08,1.08])for(const z of [-1.42,1.42]){
 const w=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.22,14),dark);w.rotation.z=Math.PI/2;w.position.set(x,.42,z);w.castShadow=true;car.add(w);wheelMeshes.push(w);
}
for(const x of [-.72,.72]){const light=new THREE.Mesh(new THREE.BoxGeometry(.48,.18,.06),mat(0xffe5b1));light.position.set(x,.86,2.25);car.add(light);}
let inCar=false, carSpeed=0, carYaw=0, cameraMode=0, gameStarted=false, paused=false;
const keys={};let yaw=0, pitch=.18, lastTime=performance.now(), elapsed=0;
let missionDone=false;
const missionPoint=new THREE.Vector3(-44,0,-52);
const marker=new THREE.Mesh(new THREE.TorusGeometry(2.2,.16,8,28),new THREE.MeshBasicMaterial({color:0xe8c078}));
marker.rotation.x=Math.PI/2;marker.position.copy(missionPoint).add(new THREE.Vector3(0,.22,0));scene.add(marker);
const beacon=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,8,8),new THREE.MeshBasicMaterial({color:0xe8c078,transparent:true,opacity:.25}));beacon.position.copy(missionPoint).add(new THREE.Vector3(0,4,0));scene.add(beacon);

function toast(msg){toastEl.textContent=msg;toastEl.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>toastEl.classList.remove('show'),2600);}
function saveGame(){
 const data={player:[player.position.x,player.position.y,player.position.z],missionDone,inCar};
 localStorage.setItem('gta2_v01_save',JSON.stringify(data));toast('PROGRESS SAVED TO THIS BROWSER');
}
function loadGame(){
 try{const d=JSON.parse(localStorage.getItem('gta2_v01_save'));if(d?.player)player.position.set(...d.player);missionDone=!!d.missionDone;updateMission();}catch{}
}
function updateMission(){
 document.querySelector('#progressBar').style.width=missionDone?'100%':'0%';
 document.querySelector('#missionTitle').textContent=missionDone?'THE RETURN — COMPLETE':'THE RETURN';
 document.querySelector('#missionText').textContent=missionDone?'You reached the meeting point. Explore Los Andes freely.':'Reach the marked meeting point near the city boulevard.';
 document.querySelector('#objectiveStatus').textContent=missionDone?'MISSION COMPLETED':'OBJECTIVE 1 / 1';
}
function startGame(){
 gameStarted=true;intro.classList.add('hidden');hud.classList.remove('hidden');loadGame();
 renderer.domElement.requestPointerLock?.();
 toast('WELCOME TO LOS ANDES, JASON.');
}
document.querySelector('#startBtn').addEventListener('click',startGame);
document.querySelector('#resumeBtn').addEventListener('click',()=>{paused=false;pause.classList.add('hidden');renderer.domElement.requestPointerLock?.();});
document.querySelector('#saveBtn').addEventListener('click',saveGame);
document.addEventListener('keydown',e=>{
 keys[e.code]=true;
 if(e.code==='Escape'&&gameStarted){paused=!paused;pause.classList.toggle('hidden',!paused);if(paused)document.exitPointerLock?.();else renderer.domElement.requestPointerLock?.();}
 if(e.code==='KeyV'&&gameStarted){cameraMode=(cameraMode+1)%2;toast(cameraMode?'FIRST PERSON CAMERA':'THIRD PERSON CAMERA');}
 if(e.code==='KeyE'&&gameStarted){interact();}
});
document.addEventListener('keyup',e=>keys[e.code]=false);
document.addEventListener('mousemove',e=>{
 if(document.pointerLockElement===renderer.domElement&&!paused){yaw-=e.movementX*.0022;pitch=Math.max(-.18,Math.min(.65,pitch+e.movementY*.0015));}
});
function interact(){
 if(inCar){inCar=false;player.position.copy(car.position).add(new THREE.Vector3(2.2,0,0));toast('YOU EXITED THE VEHICLE');return;}
 if(player.position.distanceTo(car.position)<4){inCar=true;carSpeed=0;toast('VEHICLE ENTERED — DRIVE WITH WASD');return;}
 if(player.position.distanceTo(missionPoint)<5&&!missionDone){missionDone=true;updateMission();saveGame();toast('MISSION COMPLETE: THE RETURN');return;}
 toast('NOTHING TO INTERACT WITH HERE');
}
function updatePlayer(dt){
 const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
 const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
 if(inCar){
   const accel=(keys.KeyW?1:0)-(keys.KeyS?1:0);
   carSpeed+=accel*dt*15;carSpeed*=Math.pow(.985,dt*60);carSpeed=THREE.MathUtils.clamp(carSpeed,-10,26);
   if(keys.KeyA)carYaw+=dt*(carSpeed>=0?1:-1)*1.45;
   if(keys.KeyD)carYaw-=dt*(carSpeed>=0?1:-1)*1.45;
   car.rotation.y=carYaw;car.position.add(new THREE.Vector3(-Math.sin(carYaw),0,-Math.cos(carYaw)).multiplyScalar(carSpeed*dt));
   wheelMeshes.forEach(w=>w.rotation.x-=carSpeed*dt*1.8);
   player.position.copy(car.position);
 }else{
   let move=new THREE.Vector3();
   if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);
   if(move.lengthSq()>0){move.normalize();const speed=keys.ShiftLeft?10:5.2;player.position.addScaledVector(move,speed*dt);player.rotation.y=Math.atan2(-move.x,-move.z);}
   const walking=move.lengthSq()>0;
   const swing=walking?Math.sin(elapsed*10)*.42:0;
   legL.rotation.x=swing;legR.rotation.x=-swing;armL.rotation.x=-swing*.7;armR.rotation.x=swing*.7;
   player.position.y=Math.abs(Math.sin(elapsed*10))*(walking?.045:0);
 }
 player.position.x=THREE.MathUtils.clamp(player.position.x,-158,158);
 player.position.z=THREE.MathUtils.clamp(player.position.z,-158,158);
}
function updateCamera(dt){
 const target=inCar?car.position.clone().add(new THREE.Vector3(0,1.2,0)):player.position.clone().add(new THREE.Vector3(0,1.55,0));
 if(cameraMode===1&&!inCar){
   const dir=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
   camera.position.copy(target).add(new THREE.Vector3(0,.35,0));
   camera.lookAt(target.clone().add(dir.multiplyScalar(10)));
 }else{
   const distance=inCar?8:6.5;
   const horizontal=new THREE.Vector3(Math.sin(yaw)*distance,0,Math.cos(yaw)*distance);
   const desired=target.clone().add(horizontal).add(new THREE.Vector3(0,2.2+pitch*5,0));
   camera.position.lerp(desired,1-Math.pow(.001,dt));
   camera.lookAt(target);
 }
}
function updateClock(dt){
 elapsed+=dt;
 const hour=(8+elapsed/180)%24;
 const hh=Math.floor(hour),mm=Math.floor((hour-hh)*60);
 document.querySelector('#clock').textContent=String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0');
 const daylight=Math.max(.22,Math.sin((hour-6)/12*Math.PI));
 sun.intensity=.45+daylight*2.7;hemi.intensity=.7+daylight*1.3;
 scene.fog.color.setHSL(.57,.16,.42+daylight*.2);
 scene.background.copy(scene.fog.color);
}
function animate(now){
 requestAnimationFrame(animate);
 const dt=Math.min((now-lastTime)/1000,.04);lastTime=now;
 if(gameStarted&&!paused){
   updatePlayer(dt);updateCamera(dt);updateClock(dt);
   marker.rotation.z+=dt*.7;beacon.position.y=4+Math.sin(elapsed*2)*.4;
   if(!missionDone&&player.position.distanceTo(missionPoint)<5){missionDone=true;updateMission();saveGame();toast('MISSION COMPLETE: THE RETURN');}
   const dist=player.position.distanceTo(missionPoint);
   document.querySelector('#district').textContent=Math.abs(player.position.x)<35&&Math.abs(player.position.z)<35?'CENTRAL PARK':Math.abs(player.position.x)>90?'INDUSTRIAL EDGE':'DOWNTOWN';
 }
 renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight);
});
updateMission();
