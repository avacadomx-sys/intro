import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

/* ================================================================
   PERSONAL INTRODUCTION CONTENT
   Edit the text below. You do not need to edit the animation code.
   (The welcome page text is in index.html, inside the WELCOME PAGE section.)
   ================================================================ */
const INTRO = [
  { button: 'WELCOME', type: 'FLIGHT DECK BRIEFING', title: 'Welcome<br><em>aboard, sailor!</em>', body: 'Your captain is MADHVENDRA PRATAP SINGH. A 19 year old First-year student of Bachelor of Science in MATHEMATICS from Indira Gandhi National Open University, based in Jabalpur, M.P.', tag: 'EST. — PERSONAL PROFILE', coordinate: 'FLIGHT DECK · 001' },
  { button: 'ABOUT ME', type: 'PILOT PROFILE', title: 'The person<br><em>behind it.</em>', body: "It sure is an interesting world. And I have found myself to be interested in various of its aspects and subjects. I take great interest in constantly learing and discovering new things. I personally believe in the FAFO method. I would describe myself as an Adventorous, Responsible and Creative. Well if I am to descibe myself why stop on three, so I'd like to add Humorous to the list too. Say we don't have enough space here, how about we talk later?", tag: 'PILOT PROFILE', coordinate: 'PROFILE · 002' },
  { button: 'EXTRA-CURR', type: 'EXTRA-CURRICULLAR', title: "What<br><em>I've done.</em>", body: '1. AWWA National Quiz Competition Organizing Team<br>2. AWWA Command Quiz Competition Organizing Team<br>3. AWWA Ethics Bowl Team Captain<br>4. School Literary Captain<br>5. School Vice-House Captain<br>6. Command Football Team Captain<br>7. Mock Parliament Organisation<br>8. Several school event organizations<br>9. Anchoring of 30+ events', tag: 'PERSONAL INTERESTS', coordinate: 'INTERESTS · 003' },
  { button: 'PROJECTS', type: 'LOGBOOK', title: 'Things<br><em>built.</em>', body: 'A lot can be known about me here: <a href:"https://mpratap.substack.com">mpratap.substack.com</a><br>And here is something I made that stands out:<br><a href:"https://mpratap.substack.com/p/equity-market-analyser-and-predictor">EQUITY & GLOBAL MARKETS ANALYSER AND FORECASTER</a><br>Vibe coded a program in Python and Java integrating Equity Market data of all stock market around the globe with a pre-existing stock movement predictor. Why it sands out:<br>1. No money spent making it (resource efficient)<br>2. Took less than a week (time efficient)<br>3. I made it.', tag: 'EXPERIENCE LOG', coordinate: 'LOGBOOK · 004' },
  { button: 'ACCOMPLISHMENTS', type: 'ACCOMPLISHMENTS', title: 'NDA<br><em>AIR-383</em>', body: 'National Defence Academy & Naval Academy Examination (II) 2025<br>Course: NDA-156<br>All India Rank: 383', tag: 'ACC', coordinate: 'CHANNEL · 005' }
];
const SKILLS = ['Effective Communication', 'Team Management', 'Coordination', 'Leadership', 'Active Learning', 'Adaptability', 'Decision making', 'Networking', 'Event Management', 'Market research', 'Photography', 'AI Web Developement', 'Computer skills', 'Artificial intelligence'];

/* ================================================================
   MODEL FILE LOCATIONS
   ================================================================ */
const MODEL_PATHS = {
  carrier: './assets/models/ac.glb',
  jet: './assets/models/fj.glb',
  ocean: './assets/models/oc.glb',
  sky: './assets/models/sk.glb'
};

/* ================================================================
   MODEL CALIBRATION + TUNING
   The carrier model is long along Z. The F-14 model is rotated so its
   nose points toward -Z (toward the bow). If a model faces the wrong
   direction on your machine, adjust JET_ROTATION_Y by +/- Math.PI/2.
   ================================================================ */
const CONFIG = {
  carrierLength: 150,
  jetLength: 6.5,
  JET_ROTATION_Y: -(45*(Math.PI)) / 100,
  carrierDeckHeightOffset: 0,
  startJetZ: 70,
  cameraHeight: 4,
  cameraBehindJet: 16,
  taxiDistance: 40,
  taxiSecondsPerStage: 1.45,

  /* ---- TAKE-OFF ---- */
  launchDuration: 12,     // seconds for the whole take-off, from engine start until the jet comes to rest.
  launchFlyAway: 1400,    // fallback flight distance beyond the deck (only used when there is no sky.glb).
  climbSlope: 0.17,       // how steeply the jet climbs once airborne (rise per unit of distance, about 10 degrees).
  climbBlend: 150,        // how gradually the climb begins (bigger = gentler).
  takeoffPitch: 0.22,     // nose-up angle in radians. If the nose dips instead of lifting, make this negative.
  deckEndMargin: 6,       // how far before the bow tip the jet leaves the deck.

  /* ---- CAMERA SMOOTHING (seconds; bigger = lazier camera) ---- */
  cameraLagTaxi: 0.24,
  cameraLagFlight: 0.35,  // during take-off (smaller = camera sticks closer to the jet)
  cameraMaxTrail: 14,     // the camera can never fall more than this far behind its ideal spot during take-off
  cameraYaw: 0, // turns the camera to match the jet's heading (0 = straight down the deck; use a negative value to turn the other way)

  /* ---- OCEAN (your ocean.glb, stretched) ---- */
  oceanSize: 40000,       // the ocean.glb is stretched sideways to about this width (height is untouched)

  /* ---- SKY ---- */
  skyStopMargin: 0.12,    // the jet comes to rest this fraction of the sphere's radius before the 2nd sphere's wall
  skyOverlap: 0.5,        // where the 2nd sky sphere sits past the point the jet leaves the 1st (0 = its centre, 1 = its edge)
  skyPassFlash: true,     // soft white glow at the moment the camera crosses into the 2nd sky

  /* ---- HAZE (fades the far ocean toward the horizon; 0 = off) ---- */
  fogDensity: 0.00015,
  horizonColor: 0x8caebd,
  zenithColor: 0x5d86a3,  // only used by the fallback sky when sky.glb is missing

  /* ---- WELCOME PAGE CAMERA ---- */
  welcomeCamDistance: 30,
  welcomeCamHeight: 8,
  welcomeCamSwing: 0.45,  // how far the slow camera sway travels (radians)
  welcomeCamLag: 0.7,

  /* ---- RESET ---- */
  resetShowsWelcome: false // true = after the mission, RESET returns to the welcome page instead of stage 1
};

// The jet's resting tilt on the deck (your calibration values).
const JET_REST_X = 0.05, JET_REST_Z = 0.25;

const $ = s => document.querySelector(s);
const experienceEl = $('#experience'), welcomeEl = $('#welcomeScreen'), welcomeBtn = $('#welcomeButton');
const introCopyEl = $('#introCopy'), button = $('#advanceButton'), hintEl = $('#holdHint'), calloutEl = $('#holdCallout');
const labelEl = $('#buttonLabel'), instructionEl = $('#instructionText'), fadeEl = $('#screenFade'), pulseEl = $('#skyPulse');
const canvas = $('#scene');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.3;

const scene = new THREE.Scene();
scene.background = new THREE.Color(CONFIG.horizonColor);
scene.fog = new THREE.FogExp2(CONFIG.horizonColor, CONFIG.fogDensity);
const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.3, 25000);
const clock = new THREE.Clock();
const loader = new GLTFLoader();
const draco = new DRACOLoader();
draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
loader.setDRACOLoader(draco);

scene.add(new THREE.HemisphereLight(0xcce6f1, 0x273c46, 2.0));
const sun = new THREE.DirectionalLight(0xffe8cc, 3.0); sun.position.set(-80, 150, 90); scene.add(sun);
const fill = new THREE.DirectionalLight(0x9bcde0, 1.0); fill.position.set(80, 40, -100); scene.add(fill);

/* ---------- Fallbacks (only visible if ocean.glb / sky.glb are missing) ---------- */
const ocean = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000, 100, 100), new THREE.MeshStandardMaterial({ color: 0x244e60, roughness: 0.62, metalness: 0.12, side: THREE.DoubleSide }));
ocean.rotation.x = -Math.PI / 2; ocean.position.y = -3; scene.add(ocean);
const oceanPositions = ocean.geometry.attributes.position;
const oceanBase = new Float32Array(oceanPositions.array);
for (let i=0;i<oceanPositions.count;i++) { oceanBase[i*3+2] = 0; }
ocean.geometry.computeVertexNormals();

const SKY_RADIUS = 15000;
const skyGeometry = new THREE.SphereGeometry(SKY_RADIUS, 48, 32);
{
  const horizon = new THREE.Color(CONFIG.horizonColor), zenith = new THREE.Color(CONFIG.zenithColor), c = new THREE.Color();
  const pos = skyGeometry.attributes.position, colors = [];
  for (let i=0;i<pos.count;i++) { const h = Math.max(0, pos.getY(i) / SKY_RADIUS); c.copy(horizon).lerp(zenith, Math.pow(h, 0.5)); colors.push(c.r, c.g, c.b); }
  skyGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
}
const skyDome = new THREE.Mesh(skyGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false }));
skyDome.renderOrder = -3; scene.add(skyDome);

// Your ocean.glb lives in this group so it can be stretched sideways without touching its wave height.
let oceanLevelY = -3;
const oceanRoot = new THREE.Group(); oceanRoot.position.y = oceanLevelY; scene.add(oceanRoot);

// Sky spheres from sky.glb (A = original, B = the copy the jet flies into)
let skyA = null, skyB = null, skyCenter = new THREE.Vector3(), skyRadius = 0, skyPassed = false;

// Soft procedural cloud banks (invisible unless you raise the opacity).
const cloudGroup = new THREE.Group(); scene.add(cloudGroup);
const cloudMaterial = new THREE.MeshStandardMaterial({ color: 0xe4edf0, roughness: 1, transparent: true, opacity: 0, depthWrite: false });
for (let i=0;i<18;i++) {
  const cloud = new THREE.Group();
  const count = 4 + (i%4);
  for(let j=0;j<count;j++) { const puff = new THREE.Mesh(new THREE.SphereGeometry(5 + ((i+j)%4)*1.8, 12, 10), cloudMaterial); puff.position.set((j-(count-1)/2)*5.3, Math.sin(j*1.7)*1.7, Math.cos(j*2.1)*1.6); puff.scale.y=.55; cloud.add(puff); }
  cloud.position.set((Math.random()-.5)*430, 35+Math.random()*90, (Math.random()-.5)*520); cloud.scale.setScalar(.65+Math.random()*.8); cloud.userData.drift=.3+Math.random()*.5; cloudGroup.add(cloud);
}

const carrierRoot = new THREE.Group(); scene.add(carrierRoot);
const jetRoot = new THREE.Group(); scene.add(jetRoot);

/* ---------- State ---------- */
let carrierDeckY = 0, carrierLengthActual = CONFIG.carrierLength, jetReady = false, carrierReady = false;
let currentStage = 0, isHolding = false, stageProgress = 0, launching = false, launchProgress = 0, missionComplete = false;
let jetStartZ = CONFIG.startJetZ, jetStartY = 0, taxiStartZ = CONFIG.startJetZ;
let welcomeActive = true, introSettle = 0, resetting = false, lastHold = -1, camYawBlend = 1;
// Take-off timing: speed builds gently from zero, then eases back to zero so the jet comes to rest smoothly.
const ACCEL_POWER = 2.5, ACCEL_END = 0.55;
const ACCEL_SHARE = (3/(1-ACCEL_END)) / (ACCEL_POWER/ACCEL_END + 3/(1-ACCEL_END)); // keeps speed continuous where the two phases meet
let jetBaseRotX = JET_REST_X, jetBaseRotZ = JET_REST_Z, launchStopDist = 1, launchRotateD = 20;

/* ---------- Loading (carrier + jet + ocean + sky) ---------- */
const loadingFill = $('#loadingBarFill'), loadingPercent = $('#loadingPercent'), loadingSubtitle = $('#loadingSubtitle');
const LOAD_KEYS = ['carrier','jet','ocean','sky'];
const loadState = { carrier:0, jet:0, ocean:0, sky:0 };
let loadingFinished = false;
function setLoad(key, frac, label) {
  loadState[key] = Math.max(loadState[key], Math.min(1, frac));
  const pct = Math.round(LOAD_KEYS.reduce((s,k)=>s+loadState[k],0) / LOAD_KEYS.length * 100);
  loadingFill.style.width = pct + '%'; loadingPercent.textContent = pct + '%';
  if (label) loadingSubtitle.textContent = label;
  if (!loadingFinished && LOAD_KEYS.every(k => loadState[k] >= 1)) {
    loadingFinished = true;
    setTimeout(() => { $('#loadingScreen').classList.add('done'); setTimeout(() => welcomeEl.classList.add('show'), 450); }, 500);
  }
}
const onProgress = key => xhr => { if (xhr.total) setLoad(key, xhr.loaded / xhr.total * 0.95); };

function getBounds(object) { return new THREE.Box3().setFromObject(object); }

/* ---------- Carrier ---------- */
loader.load(MODEL_PATHS.carrier, gltf=>{
  const model=gltf.scene; carrierRoot.add(model); carrierRoot.rotation.y = Math.PI;
  const b=getBounds(model), size=b.getSize(new THREE.Vector3()), center=b.getCenter(new THREE.Vector3());
  const scale=CONFIG.carrierLength/size.z; model.scale.setScalar(scale);
  model.position.copy(center).multiplyScalar(-scale);
  const scaledBounds=getBounds(model);
  // The uploaded Nimitz model's arresting wires and elevator surfaces sit at y=127.7,
  // which is the actual flight-deck plane. The top of the bounding box is the island/mast.
  carrierDeckY=(127.7-center.y)*scale+CONFIG.carrierDeckHeightOffset;
  carrierLengthActual=scaledBounds.max.z-scaledBounds.min.z;
  oceanLevelY=scaledBounds.min.y-2.5;
  ocean.position.y=oceanLevelY; oceanRoot.position.y=oceanLevelY;
  carrierReady=true; setLoad('carrier',1,'Carrier model ready'); placeJetIfReady();
}, onProgress('carrier'), err=>{console.error('Carrier GLB failed to load',err); loadingSubtitle.textContent='Carrier model could not be loaded. Check the model path.'; });

/* ---------- Jet ---------- */
loader.load(MODEL_PATHS.jet, gltf=>{
  const model=gltf.scene; jetRoot.add(model);
  const b=getBounds(model), size=b.getSize(new THREE.Vector3()), center=b.getCenter(new THREE.Vector3());
  const longest=Math.max(size.x,size.y,size.z), jetScale=CONFIG.jetLength/longest;
  model.scale.setScalar(jetScale); model.position.copy(center).multiplyScalar(-jetScale);
  jetRoot.rotation.y=CONFIG.JET_ROTATION_Y; jetRoot.rotation.x = JET_REST_X; jetRoot.rotation.z = JET_REST_Z; jetRoot.rotation.order = 'YXZ';
  jetReady=true; setLoad('jet',1,'Fighter aircraft ready'); placeJetIfReady();
}, onProgress('jet'), err=>{console.error('Jet GLB failed to load',err); loadingSubtitle.textContent='Fighter model could not be loaded. Check the model path.'; });

function placeJetIfReady(){ if(!jetReady||!carrierReady)return; const b=getBounds(jetRoot); jetRoot.position.set(0,carrierDeckY-b.min.y+0.05,CONFIG.startJetZ); jetStartY=jetRoot.position.y; jetStartZ=CONFIG.startJetZ; taxiStartZ=jetStartZ; updateCamera(1/60); }

/* ---------- Ocean: your ocean.glb, stretched ---------- */
function loadOcean(){
  const path = MODEL_PATHS.ocean;
  if (!path || path.includes('ADD_')) { setLoad('ocean',1); return; }
  loader.load(path, gltf=>{
    const model = gltf.scene;
    const b = getBounds(model), size = b.getSize(new THREE.Vector3()), center = b.getCenter(new THREE.Vector3());
    // Centre it under the carrier (sideways only) and keep its own height untouched...
    model.position.set(-center.x, 0, -center.z);
    // ...then stretch it sideways so it reaches the horizon. Height scale stays 1, so waves look the same.
    const stretch = Math.max(1, CONFIG.oceanSize / Math.max(size.x, size.z, 0.001));
    oceanRoot.scale.set(stretch, 1, stretch);
    oceanRoot.add(model);
    ocean.visible = false;                       // hide the small fallback ocean
    setLoad('ocean',1,'Ocean ready');
  }, onProgress('ocean'), e=>{ console.warn('ocean.glb not loaded, using fallback ocean:', e); setLoad('ocean',1); });
}

/* ---------- Sky: sky.glb plus a second copy ---------- */
// Makes each sky sphere draw only its INSIDE (so leaving one sphere reveals the other).
function orientSkyInward(root){
  root.updateMatrixWorld(true);
  root.traverse(o=>{
    if(!o.isMesh||!o.geometry) return;
    const g=o.geometry, pos=g.attributes.position, nor=g.attributes.normal;
    let side=THREE.DoubleSide;
    if(pos&&nor){
      g.computeBoundingSphere(); const c=g.boundingSphere.center;
      let sum=0,n=0; const step=Math.max(1,Math.floor(pos.count/2000));
      for(let i=0;i<pos.count;i+=step){
        const dx=pos.getX(i)-c.x, dy=pos.getY(i)-c.y, dz=pos.getZ(i)-c.z, len=Math.hypot(dx,dy,dz)||1;
        sum+=(nor.getX(i)*dx+nor.getY(i)*dy+nor.getZ(i)*dz)/len; n++;
      }
      const avg=sum/n;
      if(avg<-0.3) side=THREE.FrontSide;        // normals point inward: front faces are the inside
      else if(avg>0.3) side=THREE.BackSide;     // normals point outward: back faces are the inside
      if(side!==THREE.DoubleSide && o.matrixWorld.determinant()<0) side = side===THREE.FrontSide ? THREE.BackSide : THREE.FrontSide;
    }
    (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ m.side=side; m.fog=false; m.needsUpdate=true; });
  });
}
function setSkyDrawing(root, order, writeDepth){
  root.traverse(o=>{ if(o.isMesh){ o.renderOrder=order; o.frustumCulled=false; (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ m.depthWrite=writeDepth; }); } });
}
function loadSky(){
  const path = MODEL_PATHS.sky;
  if (!path || path.includes('ADD_')) { setLoad('sky',1); return; }
  loader.load(path, gltf=>{
    const m = gltf.scene; m.scale.setScalar(1); m.position.set(0,0,0); m.rotation.z = Math.PI;
    skyA = new THREE.Group(); skyA.add(m); scene.add(skyA);
    orientSkyInward(skyA);
    const b = getBounds(skyA), size = b.getSize(new THREE.Vector3());
    skyCenter = b.getCenter(new THREE.Vector3()); skyRadius = Math.max(size.x, size.y, size.z) / 2;
    // The copy: same model, its own materials, hidden until take-off.
    skyB = skyA.clone(true);
    skyB.traverse(o=>{ if(o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(x=>x.clone()) : o.material.clone(); });
    setSkyDrawing(skyA, -1, false);   // first sky: a backdrop that never hides the jet
    setSkyDrawing(skyB, -2, true);    // second sky: drawn first, only seen once the first is left behind
    skyB.visible = false; scene.add(skyB);
    skyDome.visible = false;          // hide the fallback sky
    setLoad('sky',1,'Sky ready');
  }, onProgress('sky'), e=>{ console.warn('sky.glb not loaded, using fallback sky:', e); setLoad('sky',1); });
}
loadOcean(); loadSky();

/* ---------- Flight path ---------- */
// Fraction (0..1) of the whole flight distance covered at take-off progress p. Starts and ends at zero speed.
function runFraction(p){
  p=Math.min(1,Math.max(0,p));
  if(p<=ACCEL_END) return ACCEL_SHARE*Math.pow(p/ACCEL_END,ACCEL_POWER);
  const q=(p-ACCEL_END)/(1-ACCEL_END);
  return ACCEL_SHARE+(1-ACCEL_SHARE)*(1-Math.pow(1-q,3));
}
// The flight line itself: straight down the deck, then a gradual climb after the nose lifts.
function pathPoint(d){
  const x=Math.max(0,d-launchRotateD), w=CONFIG.climbBlend;
  return { x, z: taxiStartZ-d, y: jetStartY+CONFIG.climbSlope*w*(Math.sqrt(1+(x/w)*(x/w))-1) };
}
// Works out the whole flight before it starts: where the 2nd sky goes and where the jet comes to rest.
function planFlight(){
  const deckEndZ=-carrierLengthActual/2+CONFIG.deckEndMargin;
  const toDeckEnd=Math.max(20,taxiStartZ-deckEndZ);
  launchRotateD=toDeckEnd*0.8;                         // the nose starts to rise just before the bow
  launchStopDist=toDeckEnd+CONFIG.launchFlyAway;       // fallback when there is no sky.glb
  if(skyA&&skyB){ const stop=placeSecondSky(); if(stop>0) launchStopDist=Math.max(stop,toDeckEnd+100); }
}
// Puts the 2nd sky sphere where the jet leaves the 1st one. Returns how far the jet may fly before stopping inside it.
function placeSecondSky(){
  skyB.visible=false; skyPassed=false;
  const v=new THREE.Vector3(), step=Math.max(0.5,skyRadius/2000), maxD=skyRadius*4+1000;
  let prevInside=false, hit=-1;
  for(let d=0;d<=maxD;d+=step){
    const s=pathPoint(d); v.set(0,s.y,s.z); const inside=v.distanceTo(skyCenter)<skyRadius;
    if(d===0){ prevInside=inside; continue; }
    if(prevInside&&!inside){ hit=d; break; }
    prevInside=inside;
  }
  if(hit<0) return -1;                                 // the jet never leaves the 1st sphere
  const p0=pathPoint(hit), p1=pathPoint(hit+step*5);
  const exitPoint=new THREE.Vector3(0,p0.y,p0.z), dir=new THREE.Vector3(0,p1.y-p0.y,p1.z-p0.z).normalize();
  const c2=exitPoint.clone().addScaledVector(dir, skyRadius*CONFIG.skyOverlap);
  skyB.position.copy(c2).sub(skyCenter);               // the copy is shifted by the distance between the two centres
  skyB.visible=true;
  // The jet rests just short of the 2nd sphere's wall.
  const limit=skyRadius*(1-CONFIG.skyStopMargin);
  for(let d=hit;d<=maxD;d+=step){ const s=pathPoint(d); v.set(0,s.y,s.z); if(v.distanceTo(c2)>=limit) return d; }
  return hit+skyRadius*(CONFIG.skyOverlap+1-CONFIG.skyStopMargin);
}

/* ---------- Text, labels and button states ---------- */
let copyTimer = null;
function applyCopyText(index){
  const item=INTRO[index];
  $('#chapterNumber').textContent=String(index+1).padStart(2,'0')+' / 06'; $('#chapterType').textContent=item.type;
  $('#chapterTitle').innerHTML=item.title; $('#chapterBody').innerHTML=item.body;
  $('#chapterTag').textContent=item.tag; $('#coordinate').textContent=item.coordinate;
}
function setLabel(text){ labelEl.textContent=text; labelEl.classList.remove('swap'); void labelEl.offsetWidth; labelEl.classList.add('swap'); }
function setHint(text){ hintEl.textContent=text; }
function setMode(mode){
  button.dataset.mode=mode;
  const callout={hold:'HOLD',launch:'PRESS',reset:'CLICK'}[mode];
  calloutEl.textContent=callout||''; calloutEl.style.display=callout?'':'none';
  button.setAttribute('aria-label',{hold:'Press and hold to move forward',launch:'Press to take off',busy:'Flight in progress',reset:'Click to start over'}[mode]);
}
function playCopyIn(){ introCopyEl.classList.remove('copy-out','copy-in'); void introCopyEl.offsetWidth; introCopyEl.classList.add('copy-in'); }
// Changes stage text with a transition: old text slides out, new text slides in.
function updateCopy(index, animate=true){
  setLabel(INTRO[index+1]?.button || 'TAKE OFF');
  $('#stageCurrent').textContent=String(index+1).padStart(2,'0');
  $('#progressFill').style.width=((index+1)/6*100)+'%';
  clearTimeout(copyTimer);
  if(!animate){ introCopyEl.classList.remove('copy-out'); applyCopyText(index); return; }
  introCopyEl.classList.remove('copy-in'); introCopyEl.classList.add('copy-out');
  copyTimer=setTimeout(()=>{ applyCopyText(index); playCopyIn(); },380);
}
setMode('hold'); setHint('PRESS & HOLD'); updateCopy(0,false);
function showToast(){const t=$('#toast');t.classList.add('show');setTimeout(()=>t.classList.remove('show'),1500)}

/* ---------- Welcome page ---------- */
function enterIntro(){
  if(!welcomeActive) return;
  welcomeActive=false; introSettle=1;
  welcomeEl.classList.add('leaving');
  setTimeout(()=>{ experienceEl.classList.remove('is-welcome'); playCopyIn(); },520);
  setTimeout(()=>welcomeEl.classList.add('gone'),1400);
}
function showWelcome(){
  welcomeActive=true; experienceEl.classList.add('is-welcome');
  welcomeEl.classList.remove('leaving','gone','show'); void welcomeEl.offsetWidth; welcomeEl.classList.add('show');
}
welcomeBtn.addEventListener('click',enterIntro);

/* ---------- Take-off, button input and reset ---------- */
function startTakeoff(){
  launching=true; launchProgress=0;
  jetBaseRotX=jetRoot.rotation.x; jetBaseRotZ=jetRoot.rotation.z;   // start exactly from the resting pose
  planFlight();
  introCopyEl.classList.add('hidden');
  $('#skillsList').innerHTML=SKILLS.map((s,i)=>'<li style="transition-delay:'+(0.6+i*0.18).toFixed(2)+'s">'+s+'</li>').join('');
  $('#launchReveal').classList.add('visible');
  setLabel('IN FLIGHT'); setHint('LAUNCHING'); setMode('busy');
  instructionEl.textContent='FLIGHT SEQUENCE IN PROGRESS';
}
function pressStart(e){
  if(welcomeActive||resetting||missionComplete||launching) return;   // RESET works on click (below), not on hold
  e.preventDefault(); if(!jetReady||!carrierReady) return;
  if(currentStage>=INTRO.length){ startTakeoff(); return; }
  isHolding=true; button.classList.add('is-pressed'); setHint('ENGAGED · KEEP HOLDING'); button.setPointerCapture?.(e.pointerId);
}
function pressEnd(){ if(!isHolding) return; isHolding=false; button.classList.remove('is-pressed'); setHint(stageProgress>0?'HOLD TO CONTINUE':'PRESS & HOLD'); }
button.addEventListener('pointerdown',pressStart); button.addEventListener('pointerup',pressEnd); button.addEventListener('pointercancel',pressEnd); button.addEventListener('lostpointercapture',pressEnd); window.addEventListener('pointerup',pressEnd); window.addEventListener('blur',pressEnd);
button.addEventListener('click',()=>{ if(missionComplete&&!resetting) resetExperience(); });

function resetExperience(){
  resetting=true; fadeEl.classList.add('on');
  setTimeout(()=>{ applyReset(); setTimeout(()=>{ fadeEl.classList.remove('on'); resetting=false; },350); },750);
}
function applyReset(){
  launching=false; launchProgress=0; missionComplete=false; isHolding=false; stageProgress=0; currentStage=0; taxiStartZ=CONFIG.startJetZ; lastHold=-1;
  skyPassed=false; camYawBlend=1; if(skyB) skyB.visible=false; pulseEl.classList.remove('pulse');
  jetRoot.position.set(0,jetStartY,CONFIG.startJetZ); jetRoot.rotation.x=JET_REST_X; jetRoot.rotation.z=JET_REST_Z;
  camera.position.set(0,jetStartY+CONFIG.cameraHeight,CONFIG.startJetZ+CONFIG.cameraBehindJet);
  button.classList.remove('is-pressed');
  introCopyEl.classList.remove('hidden');
  $('#launchReveal').classList.remove('visible'); $('#skillsList').innerHTML='';
  instructionEl.textContent='HOLD TO MOVE FORWARD';
  setMode('hold'); setHint('PRESS & HOLD'); updateCopy(0,false);
  if(CONFIG.resetShowsWelcome) showWelcome(); else { introSettle=1; playCopyIn(); }
}

/* ---------- Camera ---------- */
// Chase camera. yaw turns the view to match the jet's heading; maxTrail stops it falling behind during take-off.
function updateCamera(dt=1/60, lagSeconds=CONFIG.cameraLagTaxi, yaw=CONFIG.cameraYaw*smooth(camYawBlend), maxTrail=Infinity){
  const j=jetRoot.position, sy=Math.sin(yaw), cy=Math.cos(yaw);
  const desired=new THREE.Vector3(j.x+sy*CONFIG.cameraBehindJet, j.y+CONFIG.cameraHeight, j.z+cy*CONFIG.cameraBehindJet);
  camera.position.lerp(desired,1-Math.exp(-dt/lagSeconds));
  if(maxTrail<Infinity){ const off=camera.position.clone().sub(desired); if(off.length()>maxTrail){ off.setLength(maxTrail); camera.position.copy(desired).add(off); } }
  camera.lookAt(new THREE.Vector3(j.x-sy*10, j.y+2, j.z-cy*10));
}
// Slow cinematic sway around the jet and carrier while the welcome page is up.
function updateWelcomeCamera(dt,time){
  const a=-0.55+Math.sin(time*0.15)*CONFIG.welcomeCamSwing, d=CONFIG.welcomeCamDistance, yaw=CONFIG.cameraYaw;
  const desired=new THREE.Vector3(Math.sin(a)*d, jetRoot.position.y+CONFIG.welcomeCamHeight+Math.sin(time*0.2)*1.2, jetRoot.position.z+Math.cos(a)*d);
  camera.position.lerp(desired,1-Math.exp(-dt/CONFIG.welcomeCamLag));
  camera.lookAt(new THREE.Vector3(jetRoot.position.x-Math.sin(yaw)*10, jetRoot.position.y+2, jetRoot.position.z-Math.cos(yaw)*10));
}
function smooth(t){return t*t*(3-2*t)}

/* ---------- Main loop ---------- */
function animate(){ requestAnimationFrame(animate); const dt=Math.min(clock.getDelta(),.04), time=clock.elapsedTime;
  skyDome.position.copy(camera.position);

  // Fallback ocean movement (skipped once your ocean.glb has replaced it).
  if(ocean.visible){
    for(let i=0;i<oceanPositions.count;i++){const x=oceanBase[i*3],z=oceanBase[i*3+1]; oceanPositions.array[i*3+2]=Math.sin(x*.018+time*.65)*.48+Math.cos(z*.022-time*.5)*.34+Math.sin((x+z)*.009+time*.35)*.25;}
    oceanPositions.needsUpdate=true; ocean.geometry.computeVertexNormals();
  }
  cloudGroup.children.forEach(c=>{c.position.x+=dt*c.userData.drift;if(c.position.x>250)c.position.x=-250;});

  // Taxi: hold the button to move to the next stop.
  if(isHolding && !launching){
    stageProgress=Math.min(1,stageProgress+dt/CONFIG.taxiSecondsPerStage);
    const distance=CONFIG.taxiDistance/INTRO.length; const nextZ=taxiStartZ-distance*(currentStage+1);
    jetRoot.position.z=THREE.MathUtils.lerp(taxiStartZ,nextZ,smooth(stageProgress));
    if(stageProgress>=1){
      isHolding=false; button.classList.remove('is-pressed'); taxiStartZ=nextZ; currentStage++; stageProgress=0;
      if(currentStage<INTRO.length){ updateCopy(currentStage); setHint('PRESS & HOLD'); }
      else { setLabel('TAKE OFF'); $('#stageCurrent').textContent='05'; instructionEl.textContent='PRESS TO INITIATE TAKE-OFF'; $('#progressFill').style.width='83%'; setMode('launch'); setHint('PRESS TO LAUNCH'); }
    }
  }

  // Take-off: speed builds from zero, the jet leaves the deck, climbs, then eases to rest inside the 2nd sky.
  let cameraLag=CONFIG.cameraLagTaxi;
  if(launching){
    launchProgress=Math.min(1,launchProgress+dt/CONFIG.launchDuration);
    const p=launchProgress, s=pathPoint(launchStopDist*runFraction(p));
    jetRoot.position.set(0,s.y,s.z);
    // Nose lifts as the climb begins, then levels out again as the jet comes to rest.
    const lift=smooth(Math.min(1,s.x/CONFIG.climbBlend)), level=1-smooth(Math.min(1,Math.max(0,(p-0.72)/0.28)));
    jetRoot.rotation.x=jetBaseRotX;
    jetRoot.rotation.z=jetBaseRotZ-CONFIG.takeoffPitch*lift*level;
    // Camera stays close: it turns to straight-behind and follows tightly.
    camYawBlend=Math.max(0,camYawBlend-dt/2.2);
    cameraLag=THREE.MathUtils.lerp(CONFIG.cameraLagTaxi,CONFIG.cameraLagFlight,smooth(Math.min(1,p/0.3)));
    $('#progressFill').style.width=(83+17*p)+'%';

    // Glow at the moment the camera crosses out of the 1st sky and into the 2nd.
    if(CONFIG.skyPassFlash && skyB && skyB.visible && !skyPassed && camera.position.distanceTo(skyCenter)>=skyRadius){
      skyPassed=true; pulseEl.classList.remove('pulse'); void pulseEl.offsetWidth; pulseEl.classList.add('pulse');
    }
    // Mission complete: the same button becomes RESET (works on click).
    if(p>=1 && !missionComplete){
      missionComplete=true; instructionEl.textContent='MISSION COMPLETE';
      setLabel('RESET'); setHint('CLICK TO START OVER'); setMode('reset');
    }
  }

  // Button fill follows hold progress (taxi), flight progress (take-off), or stays full (reset).
  const holdVal = missionComplete ? 1 : (launching ? Math.min(1,launchProgress) : stageProgress);
  if(holdVal!==lastHold){ lastHold=holdVal; button.style.setProperty('--hold',holdVal.toFixed(3)); }

  if(jetReady){
    if(welcomeActive) updateWelcomeCamera(dt,time);
    else {
      if(!launching && introSettle>0){ introSettle=Math.max(0,introSettle-dt/2.4); cameraLag=THREE.MathUtils.lerp(CONFIG.cameraLagTaxi,1.1,smooth(introSettle)); }
      updateCamera(dt,cameraLag,CONFIG.cameraYaw*smooth(camYawBlend),launching?CONFIG.cameraMaxTrail:Infinity);
    }
  }
  renderer.render(scene,camera);
}
animate();

window.addEventListener('resize',()=>{camera.aspect=window.innerWidth/window.innerHeight;camera.updateProjectionMatrix();renderer.setSize(window.innerWidth,window.innerHeight);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));});
