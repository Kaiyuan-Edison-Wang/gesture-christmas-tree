import * as THREE from 'three';
import { HandLandmarker, FilesetResolver } from 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm';

const mount = document.querySelector('#scene');
const video = document.querySelector('#camera');
const startButton = document.querySelector('#start-camera');
const toggleButton = document.querySelector('#toggle-tree');
const statusText = document.querySelector('#scene-status');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
camera.position.set(0, 0.2, 8.4);
const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(mount.clientWidth, mount.clientHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 1.4));
const glow = new THREE.PointLight(0xe6c77d, 28, 12);
glow.position.set(2.4, 3.2, 3);
scene.add(glow);

const treeGroup = new THREE.Group();
scene.add(treeGroup);
const COUNT = 2600;
const positions = new Float32Array(COUNT * 3);
const treePositions = new Float32Array(COUNT * 3);
const cloudPositions = new Float32Array(COUNT * 3);
const colors = new Float32Array(COUNT * 3);
const palette = [new THREE.Color('#d8bd7a'),new THREE.Color('#9db99a'),new THREE.Color('#e8e0c9'),new THREE.Color('#47785c')];
for(let i=0;i<COUNT;i++){
  const t = Math.random();
  const y = -2.25 + t * 4.55;
  const radius = (1-t) * 1.48;
  const angle = Math.random()*Math.PI*2 + y*2.4;
  const r = radius * Math.sqrt(Math.random());
  const idx=i*3;
  treePositions[idx]=Math.cos(angle)*r;
  treePositions[idx+1]=y;
  treePositions[idx+2]=Math.sin(angle)*r;
  const spread=2.0+Math.random()*2.5;
  const a=Math.random()*Math.PI*2;
  const z=(Math.random()-.5)*5.5;
  cloudPositions[idx]=Math.cos(a)*spread + (Math.random()-.5)*1.5;
  cloudPositions[idx+1]=(Math.random()-.5)*5.6;
  cloudPositions[idx+2]=Math.sin(a)*spread+z*.35;
  positions[idx]=treePositions[idx];positions[idx+1]=treePositions[idx+1];positions[idx+2]=treePositions[idx+2];
  const c=palette[Math.random()<.68?1:Math.floor(Math.random()*palette.length)];
  colors[idx]=c.r;colors[idx+1]=c.g;colors[idx+2]=c.b;
}
const geometry=new THREE.BufferGeometry();
geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
const material=new THREE.PointsMaterial({size:.027,vertexColors:true,transparent:true,opacity:.92,depthWrite:false,blending:THREE.AdditiveBlending});
treeGroup.add(new THREE.Points(geometry,material));

// Decorative baubles share the same gather/scatter motion as the green particles.
const baubles=[];
const baubleGeometry=new THREE.SphereGeometry(1,16,12);
for(let i=0;i<34;i++){
  const t=.08+Math.random()*.82;
  const y=-2.2+t*4.5;
  const radius=(1-t)*1.48;
  const a=Math.random()*Math.PI*2;
  const treeTarget=new THREE.Vector3(Math.cos(a)*radius,y,Math.sin(a)*radius);
  const spread=2.0+Math.random()*2.5,cloudAngle=Math.random()*Math.PI*2;
  const cloudTarget=new THREE.Vector3(
    Math.cos(cloudAngle)*spread+(Math.random()-.5)*1.5,
    (Math.random()-.5)*5.6,
    Math.sin(cloudAngle)*spread+(Math.random()-.5)*1.8
  );
  const color=Math.random()>.5?0xd8bd7a:0xb85f42;
  const size=.035+Math.random()*.035;
  const mesh=new THREE.Mesh(baubleGeometry,new THREE.MeshStandardMaterial({color,metalness:.65,roughness:.28,emissive:color,emissiveIntensity:.12}));
  mesh.scale.setScalar(size);
  mesh.position.copy(treeTarget);
  treeGroup.add(mesh);
  baubles.push({mesh,treeTarget,cloudTarget});
}

// A top-to-bottom spiral garland. Its draw range animates with the tree state.
const spiral=[];
for(let i=0;i<=420;i++){
  const t=i/420,y=2.24-t*4.42,r=t*1.49+.035,a=t*Math.PI*8.5;
  spiral.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r));
}
const garlandGeometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral),420,.009,5,false);
const garland=new THREE.Mesh(garlandGeometry,new THREE.MeshBasicMaterial({color:0xd5b56e,transparent:true,opacity:.9}));
garlandGeometry.setDrawRange(0,0);
treeGroup.add(garland);
let garlandProgress=0;
// Star topper
const starShape=new THREE.Shape();
for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2===0?.22:.095;const x=Math.cos(a)*r,y=Math.sin(a)*r;i===0?starShape.moveTo(x,y):starShape.lineTo(x,y);}
starShape.closePath();
const star=new THREE.Mesh(new THREE.ExtrudeGeometry(starShape,{depth:.055,bevelEnabled:true,bevelThickness:.025,bevelSize:.02,bevelSegments:2}),new THREE.MeshStandardMaterial({color:0xf0d58d,emissive:0xc59a45,emissiveIntensity:.65,metalness:.55,roughness:.25}));
star.position.y=2.35;treeGroup.add(star);

// Soft floating background motes
const moteCount=420,moteGeo=new THREE.BufferGeometry(),motePos=new Float32Array(moteCount*3);
for(let i=0;i<moteCount;i++){motePos[i*3]=(Math.random()-.5)*10;motePos[i*3+1]=(Math.random()-.5)*8;motePos[i*3+2]=(Math.random()-.5)*5-1;}
moteGeo.setAttribute('position',new THREE.BufferAttribute(motePos,3));
scene.add(new THREE.Points(moteGeo,new THREE.PointsMaterial({color:0xc9b77e,size:.012,transparent:true,opacity:.5})));

let isGathered=true,targetRotation=0,currentRotation=0,handLandmarker=null,lastVideoTime=-1,lastGestureAt=0;
function setMode(gathered){
  isGathered=gathered;
  statusText.textContent=gathered?'THE TREE IS GATHERED':'LET THE MAGIC BLOOM';
  toggleButton.innerHTML=gathered?'Scatter the particles <span>→</span>':'Gather the tree <span>→</span>';
}
toggleButton.addEventListener('click',()=>setMode(!isGathered));

async function enableCamera(){
  if(!navigator.mediaDevices?.getUserMedia){statusText.textContent='CAMERA REQUIRES HTTPS';return;}
  startButton.disabled=true;startButton.textContent='Connecting…';
  try{
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:640,height:480},audio:false});
    video.srcObject=stream;await video.play();
    const vision=await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
    try{
      handLandmarker=await HandLandmarker.createFromOptions(vision,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',delegate:'GPU'},runningMode:'VIDEO',numHands:1});
    }catch{
      handLandmarker=await HandLandmarker.createFromOptions(vision,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'},runningMode:'VIDEO',numHands:1});
    }
    startButton.textContent='Camera enabled ✓';statusText.textContent='SHOW YOUR HAND TO BEGIN';
  }catch(error){
    console.error(error);startButton.disabled=false;startButton.textContent='Try camera again ↗';
    statusText.textContent=error.name==='NotAllowedError'?'CAMERA PERMISSION DENIED':'CAMERA SETUP FAILED';
  }
}
startButton.addEventListener('click',enableCamera);

function detectGesture(){
  if(!handLandmarker||video.readyState<2||video.currentTime===lastVideoTime)return;
  lastVideoTime=video.currentTime;
  const result=handLandmarker.detectForVideo(video,performance.now());
  if(!result.landmarks?.length)return;
  const lm=result.landmarks[0],wrist=lm[0],middleMcp=lm[9];
  const palmWidth=Math.hypot(lm[5].x-lm[17].x,lm[5].y-lm[17].y)+.0001;
  const tips=[8,12,16,20],bases=[5,9,13,17];
  const openness=tips.reduce((sum,id)=>sum+Math.hypot(lm[id].x-wrist.x,lm[id].y-wrist.y),0)/4/palmWidth;
  const curled=tips.reduce((sum,id,i)=>sum+(Math.hypot(lm[id].x-wrist.x,lm[id].y-wrist.y)<Math.hypot(lm[bases[i]].x-wrist.x,lm[bases[i]].y-wrist.y)*1.22?1:0),0);
  const now=performance.now();
  if(now-lastGestureAt>260){
    if(openness>2.25&&curled<=1){if(isGathered)setMode(false);lastGestureAt=now;}
    else if(openness<1.85&&curled>=3){if(!isGathered)setMode(true);lastGestureAt=now;}
  }
  targetRotation=(.5-wrist.x)*1.8;
}

const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const delta=Math.min(clock.getDelta(),.04);
  detectGesture();
  const p=geometry.attributes.position.array;
  const target=isGathered?treePositions:cloudPositions;
  for(let i=0;i<p.length;i++)p[i]+=(target[i]-p[i])*(1-Math.exp(-delta*2.5));
  geometry.attributes.position.needsUpdate=true;

  // Move every bauble between its matching tree and cloud positions.
  for(const bauble of baubles){
    const destination=isGathered?bauble.treeTarget:bauble.cloudTarget;
    bauble.mesh.position.lerp(destination,1-Math.exp(-delta*2.5));
  }

  // Reveal or erase the spiral from its top endpoint down to its base.
  const targetGarlandProgress=isGathered?1:0;
  garlandProgress+=(targetGarlandProgress-garlandProgress)*(1-Math.exp(-delta*1.35));
  const totalIndices=garlandGeometry.index.count;
  const visibleIndices=Math.floor(totalIndices*garlandProgress/3)*3;
  garlandGeometry.setDrawRange(0,visibleIndices);

  currentRotation+=(targetRotation-currentRotation)*(1-Math.exp(-delta*3));
  treeGroup.rotation.y=currentRotation+Math.sin(performance.now()*.00025)*.045;
  star.rotation.y+=delta*.5;
  renderer.render(scene,camera);
}
animate();

const resizeObserver=new ResizeObserver(()=>{
  const w=mount.clientWidth,h=mount.clientHeight;
  camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);
});
resizeObserver.observe(mount);
window.addEventListener('beforeunload',()=>{video.srcObject?.getTracks().forEach(track=>track.stop());});
