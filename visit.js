import {finishLaunch, setLaunchProgress, showLaunchError} from './shared/launch.js';
import {clinicImagePaths, clinicSprite, prepareClinicImages} from './clinic-assets.js';
import {tracePosition} from './clinic-interactions.js';
import {clinicAudio} from './audio.js';
import {icon} from './visit-icons.js';
import {asset, button, chapters, chimeStops, earFluff, eyeLights, eyeLooks, eyeTrail, filledSipPath, fitting, floatingSeeds, hairLeaves, hairStrokes, info, lensStations, mouthMarks, noseMarks, noseStations, noseWipeAmount, png, scenePicture, scratch, sipTrail, snackFoods, snackMouth, snackPosition, towelStations, toothPoint, toothShape, washBead, washSpots, wetEyePath, wetLocks} from './visit-scenes.js';

const stage = document.querySelector('#clinic');
const picture = document.querySelector('#picture');
const mute = document.querySelector('#sound');
const back = document.querySelector('#back');
const live = document.querySelector('#live');
const curtain = document.querySelector('#curtain');
const debugEnabled = new URLSearchParams(window.location.search).get('debug')==='1';
const debugMenu = document.querySelector('#debug-menu');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const portraitBlocked = matchMedia('(orientation: landscape) and (pointer: coarse) and (hover: none)');
const key = 'little-world:little-clinic:rainy-visit';
const saved = (()=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}})();
const order = chapters.flat();
const completed = new Set(Array.isArray(saved.completed)?saved.completed.filter(id=>order.includes(id)):[]);
if(!completed.has('leg')) completed.delete('foot');
let muted = typeof saved.muted==='boolean' ? saved.muted : (()=>{try{return JSON.parse(localStorage.getItem('little-world:little-clinic:visit'))?.muted===true;}catch{return false;}})();
const audio = clinicAudio(muted,{roomVolume:.23,closeVolume:.105,score:'carefree',recorded:true,pauseWhen:portraitBlocked});
let shown = new Set(completed);
let state;
let mode = 'start';
let scene = '';
let timers = [];
let drag = null;
let lastTexture = -Infinity;
let brushStroke = 0;
let keyboard = false;
let roomCheck = '';
let curtainTimer;
let lastDebugScene = '';

const later = (callback, delay) => timers.push(setTimeout(callback,delay));
const fx = (name,rate,gain) => audio.play(name,rate,gain);
const tell = message => { live.textContent = message; };
function save() {
  if(debugEnabled) return;
  try { localStorage.setItem(key,JSON.stringify({muted,completed:[...completed]})); } catch {}
}
function clear() {
  audio.stop('brush');
  audio.stop('brush-return');
  audio.stop('faucet');
  timers.forEach(clearTimeout);
  timers=[];
  drag=null;
  stage.classList.remove('choosing-care');
  lastTexture=-Infinity;
}
function nextGroup() {
  return chapters.find(group=>group.some(id=>!completed.has(id)))||[];
}
function available() {
  return nextGroup().filter(id=>id!=='foot'||completed.has('leg'));
}
// The play area is 1:2. Width follows the source PNG at the selected portrait height.
const patient = {x:49,y:49,height:68,width:68*2*402/1050};
const badgePositions = {
  hair:[12,25], sleeve:[12,42], arm:[12,57], hands:[88,57],
  ear:[12,28], nose:[12,43], eye:[88,28], mouth:[88,43],
  heart:[12,49], lungs:[88,33], belly:[88,49], snack:[12,33],
  knee:[88,63], leg:[12,78], foot:[88,78], cabinet:[88,66],
};
const chapterOf = id=>chapters.findIndex(group=>group.includes(id));
const onPatient = (x,y)=>[patient.x+(x-50)*patient.width/100,patient.y+(y-50)*patient.height/100];
function location(id) {
  return id==='cabinet'?[79,70]:onPatient(...info[id].at);
}
function marker(id) {
  const [x,y]=badgePositions[id];
  const [bodyX,bodyY]=location(id);
  const direction=x<bodyX?1:-1;
  const elbow=x+direction*Math.min(13,Math.abs(bodyX-x)*.53);
  const leader='<svg class="map-leader" viewBox="0 0 100 200" aria-hidden="true">'+
    '<path d="M'+x+' '+y*2+' H'+(x+(elbow-x)*.28)+' C'+elbow+' '+y*2+' '+(bodyX-direction*8)+' '+bodyY*2+' '+bodyX+' '+bodyY*2+'"/>'+
    '<circle cx="'+bodyX+'" cy="'+bodyY*2+'" r=".95"/></svg>';
  const face='<span class="stamp-face">'+icon(id)+'</span>'+
    '<span class="map-tap" aria-hidden="true">'+icon('tap')+'</span>';
  return '<div class="map-mark chapter-'+chapterOf(id)+'">'+leader+
    button(id,info[id].name,x,y,12,'stamp ready',face)+'</div>';
}
function roomFinding(name,x,y,w,classes,painted=false) {
  return asset(name,...onPatient(x,y),w,classes,painted);
}
function roomPicture(welcome) {
  const currentGroup=nextGroup();
  const needs=available().filter(id=>!completed.has(id)&&shown.has(id));
  const [scrapeX,scrapeY]=onPatient(12,57);
  const receipt=roomCheck?button(roomCheck,'Finished. '+info[roomCheck].name,...badgePositions[roomCheck],11,
    'stamp checked chapter-'+chapterOf(roomCheck)+' new-check','<span class="stamp-face">'+icon('check')+'</span>')
    .replace('type="button"','type="button" disabled tabindex="-1"'):'';
  return '<div class="patient-shadow"></div>'+
    (welcome?'<div class="arrival-track" aria-hidden="true"><i></i><i></i><i></i></div>':'')+
    (currentGroup.includes('cabinet')?'<div class="wall-cabinet" aria-hidden="true"></div>':'')+
    '<div class="patient-acting">'+asset('patient-tall',patient.x,patient.y,patient.width,'patient '+(welcome?'patient-enter':''))+
    (!completed.has('hair')?roomFinding('leaf',42,9,6,'room-leaf',true):'')+
    (!completed.has('hands')?roomFinding('dirt',91,59,6,'room-mud',true):'')+
    (completed.has('arm')?roomFinding('patch',12,57,6,'saved-patch',true):
      '<i class="room-scrape" style="--x:'+scrapeX+'%;--y:'+scrapeY+'%"></i>')+
    (completed.has('leg')&&!completed.has('foot')?roomFinding('sock',34,91,7,'saved-sock'):'')+
    '</div><div class="doctor home">'+png('flying-doctor')+'</div><div class="callout-guide" aria-hidden="true"></div>'+
    '<div class="markers">'+needs.map(marker).join('')+receipt+'</div>';
}
function directionPicture() {
  return '<h1 class="clinic-label"><span>Sarbari’s Little</span> <strong>Clinic</strong></h1>'+
    '<div class="title-hover-shadow" aria-hidden="true"></div>'+
    '<div class="title-doctor" aria-hidden="true">'+
      '<div class="title-lantern"><i></i><b></b></div>'+png('flying-doctor')+
    '</div>'+
    button('play',completed.size===order.length?'Visit again':completed.size?'Continue your visit':'Enter the clinic',
      50,81,23,'big-play title-play','<span class="title-play-cap">'+icon('play')+'</span>');
}
function goodbyePicture() {
  return '<div class="goodbye-patient '+(state?.finished?'depart':'')+'">'+png('patient-tall')+'</div>'
    +asset('flying-doctor',17,74,23,'farewell-doctor '+(state?.finished?'farewell-rise':''))
    +(state?.finished
      ?(state.replay?button('replay','Visit again',50,76,17,'big-play',icon('replay')):'')
      :button('wave','Say goodbye to the patient',53,86,17,'big-play wave-prompt',icon('wave')));
}

function render(entrance=false) {
  let currentFocus;
  if(keyboard&&picture.contains(document.activeElement)) currentFocus=document.activeElement.dataset.action;
  picture.classList.toggle('working-gesture',mode==='work'&&Boolean(drag));
  stage.dataset.mode=mode;
  stage.dataset.scene=scene;
  back.hidden=mode!=='work';
  if(debugMenu.open) syncDebugMenu();
  picture.innerHTML=mode==='start'?directionPicture():
    mode==='room'?roomPicture(stage.classList.contains('welcoming')):
    mode==='goodbye'?goodbyePicture():scenePicture(scene,state);
  if(entrance){
    picture.classList.remove('arriving');
    void picture.offsetWidth;
    picture.classList.add('arriving');
  }
  if(currentFocus){
    const same=picture.querySelector('[data-action="'+currentFocus+'"]');
    (same||picture.querySelector('button:not(.checked)'))?.focus({preventScroll:true});
  }
}
function focusFirst() {
  if(keyboard) picture.querySelector('button:not(.checked)')?.focus({preventScroll:true});
}
function motif() {
  fx('bell',.76);
  later(()=>fx('bell',.95),180);
  later(()=>fx('bell',1.12),370);
}
function throughCurtain(swap) {
  if(curtain.dataset.phase==='closing') return;
  clearTimeout(curtainTimer);
  if(reducedMotion.matches) {
    swap();
    return;
  }
  curtain.dataset.phase='closing';
  fx('fabric',.75);
  curtainTimer=setTimeout(()=>{
    swap();
    curtain.dataset.phase='opening';
    curtainTimer=setTimeout(()=>delete curtain.dataset.phase,400);
  },315);
}
function startVisit() {
  if(mode!=='start') return;
  audio.start();
  throughCurtain(()=>{
    if(completed.size===order.length) {
      clear();mode='goodbye';state={};render(true);focusFirst();return;
    }
    openRoom('',true);
  });
}
function openRoom(check='',welcome=false) {
  clear();
  stage.classList.toggle('welcoming',welcome);
  roomCheck=check;
  scene='';
  audio.close(false);
  if(completed.size===order.length&&!check) {
    mode='goodbye';
    state={};
    render(true);
    tell('Say goodbye to the patient.');
    focusFirst();
    return;
  }
  mode='room';
  render(true);
  tell(check?'Care finished. '+completed.size+' of '+order.length+' activities complete.':'The doctor will show where to help.');
  if(welcome){
    [320,580,840].forEach((beat,i)=>later(()=>fx('shoe',.83+i*.055,.39),beat));
    later(motif,1050);
  }
  const reviewTime=check?showRoomCompletion(check):0;
  if(completed.size===order.length){
    later(()=>throughCurtain(()=>openRoom()),reviewTime+380);
    return;
  }
  scan(welcome?(reducedMotion.matches?550:1780):check?reviewTime:350,Boolean(check));
}
function showRoomCompletion(id) {
  const doctor=picture.querySelector('.doctor');
  const {lane,altitude}=careStop(id);
  const travel=fly(doctor,lane,altitude);
  fx('air',.82,.5);
  const approach=reducedMotion.matches?0:travel;
  later(()=>{
    pointDoctor(doctor,id,lane,altitude);
    fx('touch',.95,.74);
  },approach);
  later(()=>{
    doctor.classList.remove('noticing');
    doctor.classList.add('nod');
    picture.querySelector('.patient-acting')?.classList.add(chapterOf(id)===3?'patient-testing-step':'patient-relief');
    picture.querySelector('.stamp.new-check')?.classList.add('approved');
    const [x,y]=location(id);
    const glow=document.createElement('i');
    glow.className='map-completion-glow';
    glow.style.cssText='--x:'+x+'%;--y:'+y+'%';
    picture.append(glow);
    fx('bell',1.18,.60);
    later(()=>{
      picture.querySelector('.stamp.new-check')?.remove();
      glow.remove();
      roomCheck='';
    },890);
  },approach+290);
  return approach+1240;
}
const dock = [14,79];

function fly(doctor,x,y,durationLimit=Infinity) {
  const computed=getComputedStyle(doctor);
  const fromX=parseFloat(computed.left)*100/picture.clientWidth;
  const fromY=parseFloat(computed.top)*100/picture.clientHeight;
  doctor.getAnimations().find(animation=>animation.id==='doctor-travel')?.cancel();
  const crossing=Math.abs(fromX-x)>10;
  const poses=crossing?[[fromX,fromY],[fromX,12],[x,12],[x,y]]:[[fromX,fromY],[x,y]];
  const duration=Math.min(durationLimit,crossing?930:510);
  doctor.classList.toggle('right',crossing?x<fromX:x>50);
  doctor.classList.add('underway');
  const points=poses.map(([px,py])=>({left:px+'%',top:py+'%'}));
  doctor.style.setProperty('--doctor-lane',x+'%');
  doctor.style.setProperty('--doctor-height',y+'%');
  if(!reducedMotion.matches) doctor.animate(points,{duration,easing:'ease-in-out',id:'doctor-travel'});
  later(()=>{
    doctor.classList.remove('underway');
    doctor.classList.toggle('right',x>50);
  },duration);
  return duration;
}

function scanAltitude(y,right) {
  const rows=available().filter(id=>!completed.has(id)&&(badgePositions[id][0]>50)===right)
    .map(id=>badgePositions[id][1]);
  if(roomCheck&&(badgePositions[roomCheck][0]>50)===right) rows.push(badgePositions[roomCheck][1]);
  const buttonHeight=Math.max(44,Math.min(66,stage.clientWidth*.12));
  const clearance=4+50*buttonHeight/stage.clientHeight;
  const choices=[y,15,82,...rows.flatMap(row=>[row-clearance,row+clearance])];
  return choices.filter(value=>value>=15&&value<=82&&rows.every(row=>Math.abs(value-row)>=clearance-.01))
    .sort((a,b)=>Math.abs(a-y)-Math.abs(b-y))[0]??82;
}
function careStop(id) {
  const [,y]=location(id);
  const right=badgePositions[id][0]>50;
  return {lane:right?88:dock[0],altitude:scanAltitude(y,right)};
}
function pointDoctor(doctor,id,lane,altitude) {
  const guide=picture.querySelector('.callout-guide');
  const [targetX,targetY]=location(id);
  doctor.classList.remove('nod');
  doctor.classList.add('noticing');
  guide.style.setProperty('--origin-x',(lane+(lane>50?-7:7))+'%');
  guide.style.setProperty('--origin-y',(altitude+.7)+'%');
  guide.style.setProperty('--spot-x',targetX+'%');
  guide.style.setProperty('--spot-y',targetY+'%');
  guide.classList.remove('pointing');
  void guide.offsetWidth;
  guide.classList.add('pointing');
}
function scan(delay,returnToDock=false) {
  const doctor=picture.querySelector('.doctor');
  const stamps=picture.querySelector('.markers');
  const missing=available().filter(id=>!shown.has(id));
  if(!missing.length) {
    if(returnToDock) later(()=>fly(doctor,...dock),delay);
    focusFirst();
    return;
  }
  function visit(i) {
    if(!doctor.isConnected) return;
    if(i===missing.length) { fly(doctor,...dock); return; }
    const id=missing[i];
    const {lane,altitude}=careStop(id);
    const travel=fly(doctor,lane,altitude);
    fx('air',.76);
    later(()=>{
      if(!doctor.isConnected) return;
      pointDoctor(doctor,id,lane,altitude);
      fx('touch',.88);
    },travel);
    later(()=>{
      if(!doctor.isConnected) return;
      doctor.classList.remove('noticing');
      shown.add(id);
      stamps.insertAdjacentHTML('beforeend',marker(id));
      fx('paper');
      if(i===0&&keyboard) stamps.querySelector('[data-action="'+id+'"]')?.focus({preventScroll:true});
      later(()=>visit(i+1),370);
    },travel+330);
  }
  later(()=>visit(0),delay);
}
const startPhase={hair:'leaves',hands:'soap',arm:'work',mouth:'arrive',eye:'rinse',ear:'open',nose:'work',heart:'arrive',belly:'fill',leg:'work',foot:'work',sleeve:'lens',lungs:'work',cabinet:'work',knee:'work',snack:'work'};
function begin(id,fromStamp) {
  clear();
  stage.classList.remove('welcoming');
  scene=id;
  if(debugEnabled) lastDebugScene=id;
  mode='work';
  state={phase:startPhase[id],cover:{},gaps:new Set(),stains:new Set([0,3,5,8,9,11,13,16]),
    germs:new Set(),done:new Set(),soaped:new Set(),pulse:null,step:0,part:0,pull:0,selected:null,finished:false};
  if(id==='hands') state.washLather=[[],[]];
  if(id==='mouth') state.dentalFoam=new Set();
  if(fromStamp) tell(info[id].name);
  audio.close(true);
  if(id==='mouth') {
    fx('place',.79);
    mouthMarks.forEach(({x,y,tooth},i)=>later(()=>{
      state.germs.add(i);
      state.gaps.add(tooth);
      render();
      loseTooth(...jawPoint(x,y));
      fx('chomp',.84+i*.046);
    },500+i*270));
    later(()=>{change('uncap');focusFirst();},2660);
  } else if(id==='heart') {
    for(const [index,delay] of [430,640,860].entries()) later(()=>fx('shoe',1.08+index*.05,.46),delay);
    later(()=>{
      change('listen');
      tell('The patient just ran in. Listen to the heartbeat.');
      if(keyboard) picture.querySelector('.heart-tool')?.focus({preventScroll:true});
    },1350);
  } else {
    const cue={hair:'fabric',hands:'splatter',arm:'fabric',eye:'air',ear:'muffled',nose:'sip',belly:'sip',leg:'fabric',foot:'shoe',sleeve:'leaf',lungs:'air',cabinet:'latch',knee:'fabric',snack:'place'}[id];
    later(()=>fx(cue,.81),350);
  }
  render(true);
  if(id==='snack') focusSnackChoice();
  else if(id!=='mouth') focusFirst();
}
function enterCare(id) {
  const [x,y]=location(id);
  stage.style.setProperty('--focus-x',x+'%');
  stage.style.setProperty('--focus-y',y+'%');
  if(stage.classList.contains('choosing-care')||curtain.dataset.phase==='closing') return;
  fx('touch',.84);
  if(reducedMotion.matches){throughCurtain(()=>begin(id,true));return;}
  clear();
  roomCheck='';
  picture.querySelector('.stamp.new-check')?.remove();
  picture.querySelector('.map-completion-glow')?.remove();
  stage.classList.add('choosing-care');
  picture.querySelector('[data-action="'+id+'"]')?.classList.add('chosen-care');
  const doctor=picture.querySelector('.doctor');
  const {lane,altitude}=careStop(id);
  const travel=fly(doctor,lane,altitude,350);
  fx('air',.93,.55);
  later(()=>{
    pointDoctor(doctor,id,lane,altitude);
    fx('touch',1.03,.65);
    later(()=>throughCurtain(()=>begin(id,true)),105);
  },travel);
}
function effect(x,y,kind='pop') {
  const element=document.createElement('i');
  element.className='feedback '+kind;
  element.style.setProperty('--x',x+'%');
  element.style.setProperty('--y',y+'%');
  picture.append(element);
  element.addEventListener('animationend',()=>element.remove(),{once:true});
}
function loseTooth(x,y) {
  const tooth = document.createElement('img');
  tooth.src=clinicSprite('tooth-whole',true);
  tooth.alt='';
  tooth.className='loose-tooth';
  tooth.style.cssText='--x:'+x+'%;--y:'+y+'%';
  picture.append(tooth);
  tooth.addEventListener('animationend',()=>tooth.remove(),{once:true});
  effect(x,y,'crumb');
}
function finish(delay=1300) {
  if(state.finished) return;
  state.finished=true;
  completed.add(scene);
  save();
  const checked=scene;
  tell('All done. The doctor will check.');
  later(()=>fx('finish',.88),Math.max(330,delay-400));
  later(()=>throughCurtain(()=>openRoom(checked)),delay);
}
function goodbye() {
  if(state.finished) return;
  state.finished=true;
  render();
  fx('paper');
  later(()=>fx('shoe',.92),320);
  later(()=>fx('shoe',.8),740);
  later(()=>fx('latch',.92),1180);
  later(motif,1350);
  later(()=>{state.replay=true;render();focusFirst();tell('Goodbye. Visit again?');},1850);
}

function texture(name, rate=1) {
  const now=performance.now();
  if(now-lastTexture<120) return;
  lastTexture=now;
  fx(name,rate);
}
function insidePoint(selector,x,y) {
  const box=picture.querySelector(selector).getBoundingClientRect();
  return point({clientX:box.left+box.width*x/100,clientY:box.top+box.height*y/100});
}
const jawPoint=(x,y)=>insidePoint('.jaw',x,y);
const hairPoint=(x,y)=>insidePoint('.hair-frame',x,y);
function brushSound(distance=3.6) {
  const now=performance.now();
  if(now-lastTexture<105) return;
  lastTexture=now;
  const pressure=Math.min(1,distance/8);
  fx(brushStroke++%2?'brush-return':'brush',.94+pressure*.19,.45+pressure*.45);
}
function change(phase, reset=true) {
  state.phase=phase;
  if(reset) state.done.clear();
  render();
}
function clean(i, list, sound, motion='pop', locate) {
  if(!list[i]||state.done.has(i)) return false;
  state.done.add(i);
  render();
  effect(...(locate?locate(...list[i]):list[i]),motion);
  texture(sound,.84+i*.036);
  return true;
}
function markTool(x,y,flip) {
  const graphic=picture.querySelector('[data-action="tool"] img');
  if(!graphic) return;
  const ghost=graphic.cloneNode();
  ghost.className='care-ghost '+(flip||'');
  ghost.style.cssText='--x:'+x+'%;--y:'+y+'%';
  picture.append(ghost);
  ghost.addEventListener('animationend',()=>ghost.remove(),{once:true});
}
function hair(i,tap) {
  if(state.phase==='leaves'){
    if(!hairLeaves[i]||state.done.has(i)) return;
    const from=hairPoint(...hairLeaves[i]);
    state.leafFlight={id:i,from};
    change('leaf-fall',false);
    fx('leaf',.94+i*.035);
    later(()=>{
      state.done.add(i);
      state.leafFlight=null;
      fx('place',1.17,.48);
      if(state.done.size===hairLeaves.length){
        change('drying',false);
        later(()=>{change('dry');fx('fabric',1.03);focusFirst();},490);
      } else {
        change('leaves',false);
        focusFirst();
      }
    },reducedMotion.matches?100:430);
  } else if(state.phase==='dry'&&clean(i,wetLocks,'fabric','water-trail',hairPoint)){
    if(tap) markTool(...hairPoint(...wetLocks[i]));
    if(state.done.size===wetLocks.length) later(()=>change('comb'),440);
  } else if(state.phase==='comb'&&clean(i,hairStrokes,'fabric','glint',hairPoint)){
    if(tap) markTool(...hairPoint(...hairStrokes[i]));
    if(state.done.size===hairStrokes.length){finish(1850); render();}
  }
}
function mouth(i,tap) {
  if(state.phase==='uncap'&&i===18){
    change('uncapping');fx('latch',1.04,.66);
    later(()=>{change('paste');focusFirst();},reducedMotion.matches?100:500);
  } else if(state.phase==='paste'&&i===19){
    change('pasting');fx('pump',.92,.72);
    later(()=>{change('work');focusFirst();},reducedMotion.matches?100:620);
  } else if(state.phase==='work'){
    if(!state.germs.has(i)||state.done.has(i)) return;
    const mark=mouthMarks[i];
    const [x,y]=jawPoint(mark.x,mark.y);
    state.done.add(i);
    state.dentalFoam.add(mark.tooth);
    render();
    if(tap) markTool(x,y,'brush-ghost '+(mark.row?'bottom':''));
    if(tap) brushSound(4.5);
    later(()=>fx('foam',1.13),110);
    if(state.done.size===mouthMarks.length){
      change('quiet',false);
      later(()=>{change('polish');fx('touch',.83);},850);
    }
  } else if(state.phase==='polish'&&state.stains.has(i)&&!state.done.has(i)){
    const [x,y]=jawPoint(...toothPoint(i));
    state.cover[i]=(state.cover[i]||0)+1;
    state.dentalFoam.add(i);
    if(tap||state.cover[i]>=2) state.done.add(i);
    render();
    if(tap) markTool(x,y,'brush-ghost '+(y>51?'bottom':''));
    if(tap) brushSound(4);
    if(state.done.size===state.stains.size) later(()=>change('rinse'),480);
  } else if(state.phase==='rinse'&&i===17){
    change('settle');fx('rinsing');
    mouthMarks.slice(0,4).forEach(({tooth},n)=>later(()=>{
      state.dentalRinsed=true;
      state.dentalFoam.clear();
      state.gaps.delete(tooth);
      state.newTooth=tooth;
      render();
      fx('place',.91+n*.037);
    },810+n*220));
    later(()=>{
      change('fit');
    },1790);
  } else if(state.phase==='fit'&&state.selected!==null&&state.gaps.has(i)&&toothShape(state.selected)===toothShape(i)) {
    const [x,y]=jawPoint(...toothPoint(i));
    state.gaps.delete(i);
    state.newTooth=i;
    state.selected=null;
    render();
    effect(x,y,'seat-glint');
    later(()=>{
      if(state.newTooth!==i) return;
      state.newTooth=null;
      picture.querySelector('.tooth.restored')?.classList.remove('restored');
    },430);
    fx(state.gaps.size?'place':'restore');
    if(!state.gaps.size) later(()=>change('grin'),900);
  } else if(state.phase==='grin'&&i===0){
    change('settled');fx('restore',.91);finish(1250);
  }
}
function wipe(i,tap,locations) {
  if(!locations[i]||state.cover[i]>=2) return false;
  state.cover[i]=tap?2:(state.cover[i]||0)+1;
  render();
  if(tap) markTool(...locations[i]);
  effect(...locations[i],'pop');
  texture('fabric',.91+i*.04);
  return locations.every((_,k)=>state.cover[k]>=2);
}
const soapDab=()=>[[44,45,15],[54,49,20],[59,56,13],[46,55,12],[51,41,8]];
function addLather(side,point) {
  const suds=state.washLather[side];
  const layer=picture.querySelectorAll('.wash-lather')[side];
  suds.push(point);
  layer.insertAdjacentHTML('beforeend',washBead(point));
  if(suds.length>100){suds.shift();layer.firstElementChild.remove();}
}
function washPatch(id,amount) {
  const progress=state.cover[id]||0;
  if(progress>=3) return;
  const next=Math.min(3,progress+amount);
  state.cover[id]=next;
  const mud=picture.querySelector('[data-mud="'+id+'"]');
  if(next===3){
    mud?.parentElement.remove();
    const target=picture.querySelector('[data-action="hit'+id+'"]');
    const focused=target===document.activeElement;
    target?.remove();
    if(focused) picture.querySelector('.scrub-spot')?.focus({preventScroll:true});
  } else mud?.style.setProperty('--mud',1-next*.31);
}
function checkScrub() {
  const count=washSpots[state.phase].length*2;
  if(state.washMoving||Object.values(state.cover).filter(value=>value>=3).length<count) return;
  state.washMoving=true;
  later(()=>{
    state.washMoving=false;
    if(state.phase==='work') change('turn');
    else {change('rinse');fx('water',.83);}
  },430);
}
function handContact(event) {
  const hands=picture.querySelectorAll('.wash-hand');
  for(const [side,hand] of hands.entries()){
    const box=hand.getBoundingClientRect();
    const x=(event.clientX-box.left)*100/box.width;
    const y=(event.clientY-box.top)*100/box.height;
    if(x>=3&&x<=97&&y>=4&&y<=76) return {side,x:side?100-x:x,y};
  }
  return null;
}
function rubHands(event) {
  const contact=handContact(event);
  const previous=drag.washPoint;
  if(!contact||previous?.side!==contact.side){
    drag.washPoint=contact;
    return;
  }
  const {side,x,y}=contact;
  const dx=x-previous.x,dy=y-previous.y;
  const distance=Math.hypot(dx,dy);
  if(distance<3.2) return;
  drag.washPoint=contact;
  const samples=Math.min(12,Math.ceil(distance/4));
  const spots=washSpots[state.phase];
  for(let index=1;index<=samples;index++){
    const px=previous.x+dx*index/samples,py=previous.y+dy*index/samples;
    const jitter=((state.washLather[side].length+index)*5)%9-4;
    addLather(side,[px+dy/distance*jitter,py-dx/distance*jitter,10+(index*3+state.washLather[side].length)%10]);
    for(const [spot,[sx,sy]] of spots.entries()){
      if(Math.hypot(sx-px,sy-py)<13) washPatch(side*spots.length+spot,distance/samples/8);
    }
  }
  texture('foam',.9+Math.min(.18,distance*.012));
  checkScrub();
}
function hands(i,tap) {
  const spots=washSpots[state.phase];
  if(state.phase==='soap'&&i>=8&&i<=10){
    const side=i===8?(state.soaped.has(0)?1:0):i-9;
    if(state.soaped.has(side)) return;
    state.soaped.add(side);
    state.washLather[side]=soapDab();
    render();fx('pump');
    if(state.soaped.size===2) later(()=>change('work'),540);
  } else if(spots&&tap&&i<spots.length*2){
    const side=Math.floor(i/spots.length);
    const [x,y]=spots[i%spots.length];
    for(const point of [[x,y,17],[x+6,y-4,13],[x-6,y+5,14]]) addLather(side,point);
    washPatch(i,3);texture('foam',.94+i*.025);checkScrub();
  } else if(state.phase==='turn'&&(i===13||i===14)&&!state.done.has(i)){
    state.done.add(i);
    state.lastTurn=i;
    state.washLather[i-13]=soapDab();
    render();
    if(state.done.size===2) later(()=>{
      state.cover={};
      change('back');
    },480);
  } else if(state.phase==='rinse'&&i===12){
    change('wait');fx('latch',1.22);fx('faucet');
    later(()=>{state.washLather=[[],[]];change('off');focusFirst();},2180);
  } else if(state.phase==='off'&&i===15){
    change('shut');audio.stop('faucet');fx('latch',.87,.68);
    later(()=>{change('dry');fx('fabric',.88);focusFirst();},reducedMotion.matches?100:430);
  } else if(state.phase==='dry'&&clean(i,[[29,54],[71,54]],'fabric','glint')){
    if(tap) markTool(i?71:29,54);
    if(state.done.size===2) later(()=>{change('hang');focusFirst();},reducedMotion.matches?100:410);
  } else if(state.phase==='hang'&&i===16){
    state.towelFrom=toolPosition(towelStations.counter);
    change('hanging');fx('fabric',.92);
    later(()=>{state.phase='settled';fx('place',1.07,.5);finish(1500);render();},reducedMotion.matches?100:510);
  }
}
function arm(i,tap) {
  if(state.phase==='work'&&wipe(i,tap,scratch)){
    later(()=>{change('peel');fx('paper',.9);},570);
  } else if(state.phase==='peel'&&i===4){
    change('unwrap');fx('unwrap');
    later(()=>{change('dress');focusFirst();},reducedMotion.matches?100:680);
  } else if(state.phase==='dress'&&i===5){
    change('press');fx('place',.91);
  } else if(state.phase==='press'&&clean(i,[[55,50],[73,50]],'paper','glint')){
    if(state.done.size===2){change('test');focusFirst();}
  } else if(state.phase==='test'&&i===6){
    state.phase='settled';
    fx('fabric',.86);
    finish(1890);
    render();
  }
}
function clearEyeGrit() {
  const grit=picture.querySelector('.eye-grit:not(.washing-away)');
  if(!grit) return;
  if(reducedMotion.matches){grit.remove();return;}
  grit.classList.add('washing-away');
  const from=grit.getBoundingClientRect();
  const to=picture.querySelector('.eye-drain').getBoundingClientRect();
  const x=to.left+to.width/2-from.left-from.width/2;
  const y=to.top+to.height/3-from.top-from.height/2;
  const motion=grit.animate([
    {transform:'translate(0,0)'},
    {transform:'translate('+x*.72+'px,'+y*.30+'px)'},
    {transform:'translate('+x+'px,'+y+'px) scale(.48)',opacity:0},
  ],{duration:440,easing:'ease-in-out',fill:'forwards'});
  motion.onfinish=()=>grit.remove();
}
function advanceEye(step) {
  if(step<=state.step) return;
  const previous=eyeTrail[state.step].marker;
  const {x,y,marker}=eyeTrail[step];
  state.step=step;
  const bead=picture.querySelector('.eye-bead');
  bead.style.setProperty('--x',x+'%');
  bead.style.setProperty('--y',y+'%');
  picture.querySelector('.eye-current').setAttribute('points',wetEyePath(step));
  for(let i=previous;i<marker;i++) clearEyeGrit();
  if(marker>previous) texture('sip',.91+marker*.045);
  if(step===eyeTrail.length-1){
    later(()=>{
      change('runoff');fx('water',.86);
      later(()=>{change('blink');focusFirst();},680);
    },300);
  }
}
function traceEye(event) {
  const box=picture.querySelector('.eye-board').getBoundingClientRect();
  const x=(event.clientX-box.left)*100/box.width;
  const y=(event.clientY-box.top)*100/box.height;
  advanceEye(tracePosition(eyeTrail,state.step,x,y));
}
function eye(i,tap) {
  if(state.phase==='rinse'&&i===6){
    change('pour');fx('rinsing',1.05);
    later(()=>{change('sweep');focusFirst();},490);
  } else if(state.phase==='sweep'&&i===0&&tap){
    const marker=eyeTrail[state.step].marker;
    const next=eyeTrail.findIndex(entry=>entry.marker>marker);
    if(next>=0) advanceEye(next);
  } else if(state.phase==='blink'&&i===7){
    change('blinking');fx('touch',1.06);
    later(()=>{state.step=0;change('track');focusFirst();},650);
  } else if(state.phase==='track'&&i===8&&!state.eyeTurning){
    state.eyeTurning=true;
    const light=eyeLights[state.step];
    const [x,y]=eyeLooks[state.step];
    state.eyeLook=[x,y];
    const iris=picture.querySelector('.eye-iris');
    iris.style.setProperty('--x',x+'%');
    iris.style.setProperty('--y',y+'%');
    effect(...insidePoint('.eye-board',...light),'glint');
    fx('touch',.92+state.step*.065);
    const target=picture.querySelector('.eye-light');
    if(++state.step===eyeLights.length){
      target.hidden=true;
      later(()=>{state.phase='settled';finish(1420);render();},460);
    } else later(()=>{
      const [tx,ty]=eyeLights[state.step];
      target.style.setProperty('--x',tx+'%');
      target.style.setProperty('--y',ty+'%');
      state.eyeTurning=false;
    },550);
  }
}
function ear(i) {
  if(state.phase==='open'&&earFluff[i]&&!state.done.has(i)){
    const tuft=picture.querySelector('[data-action="hit'+i+'"]');
    const rest=picture.querySelector('.lint-rest-'+i);
    const img=tuft.querySelector('img');
    const from=img.getBoundingClientRect();
    const to=rest.getBoundingClientRect();
    const [x,y]=point({clientX:from.left+from.width/2,clientY:from.top+from.height/2});
    const flying=img.cloneNode();
    const width=from.width*100/picture.clientWidth;
    flying.className='lint-in-flight';
    flying.style.cssText='--x:'+x+'%;--y:'+y+'%;--w:'+width+'%;--dx:'+
      (to.left+to.width/2-from.left-from.width/2)+'px;--dy:'+(to.top+to.height/2-from.top-from.height/2)+'px';
    state.done.add(i);
    tuft.remove();
    texture('fabric',.88+i*.08);
    if(keyboard) focusFirst();
    if(reducedMotion.matches) rest.classList.add('has-lint');
    else {
      picture.append(flying);
      later(()=>{flying.remove();rest.classList.add('has-lint');},460);
    }
    if(state.done.size===earFluff.length) later(()=>{change('listen');focusFirst();fx('bell',.72);},1080);
  } else if(state.phase==='listen'&&i===4){
    state.pulse=state.step++;
    fx('bell',.86+state.pulse*.09);
    later(()=>fx('bell',.69+state.pulse*.06),230);
    if(state.step===chimeStops.length){state.phase='settled';finish(1460);render();}
    else {change('echo');later(()=>change('listen'),820);}
  }
}
function nose(i) {
  if(state.phase==='work'&&i===0){
    state.tissueX=50;
    state.tissueFrom=toolPosition(noseStations.clean);
    change('sheet');fx('paper',.93);
    later(()=>{change('unfold');focusFirst();},reducedMotion.matches?100:380);
  } else if(state.phase==='unfold'&&i===2){
    change('spread');fx('unwrap',1.14,.55);
    later(()=>{
      state.tissueFrom=noseStations.open;
      change('lift');fx('paper',1.05,.45);
      later(()=>{change('wipe');focusFirst();},reducedMotion.matches?100:380);
    },reducedMotion.matches?100:450);
  } else if(state.phase==='wipe'&&i===1){
    const mark=noseMarks.findIndex((_,index)=>(state.cover[index]||0)<noseWipeAmount);
    state.tissueX=noseMarks[mark][0];
    picture.querySelector('.nose-tissue').style.setProperty('--x',state.tissueX+'%');
    wipeNoseMark(mark,noseWipeAmount);
    texture('paper',.9);
    checkNoseWipe();
  } else if(state.phase==='wrap'&&i===3){
    change('fold');fx('fabric',.83);
    later(()=>{change('discard');focusFirst();},reducedMotion.matches?120:720);
  } else if(state.phase==='discard'&&i===5){
    state.tissueFrom=toolPosition(noseStations.used);
    change('drop');
    later(()=>fx('paper',.9),280);
    later(()=>{state.phase='settled';finish(1300);render();},510);
  }
}
function wipeNoseMark(index,amount) {
  state.cover[index]=Math.min(noseWipeAmount,(state.cover[index]||0)+amount);
  const remaining=1-state.cover[index]/noseWipeAmount;
  for(const kind of ['mark','damp']) picture.querySelector('[data-nose-'+kind+'="'+index+'"]')
    .style.setProperty('--residue',remaining);
  picture.querySelector('.nose-wipe-cue')?.remove();
}
function checkNoseWipe() {
  if(!noseMarks.every((_,i)=>state.cover[i]===noseWipeAmount)) return;
  change('wrap',false);
  fx('exhale',.9,.6);
  focusFirst();
}
function rubNose(event) {
  const box=picture.querySelector('.nose-portrait').getBoundingClientRect();
  const x=Math.max(36,Math.min(64,(event.clientX-box.left)*100/box.width));
  const y=(event.clientY-box.top)*100/box.height;
  const lo=Math.min(x,state.tissueX);
  const hi=Math.max(x,state.tissueX);
  state.tissueX=x;
  picture.querySelector('.nose-tissue').style.setProperty('--x',x+'%');
  if(y<51||y>72||hi-lo<.05) return;
  for(const [i,[center]] of noseMarks.entries()){
    const contact=Math.min(hi,center+3.5)-Math.max(lo,center-3.5);
    if(contact>0&&(state.cover[i]||0)<noseWipeAmount){
      wipeNoseMark(i,contact);
      texture('paper',.9);
    }
  }
  checkNoseWipe();
}

function toolPosition(fallback) {
  const tool=picture.querySelector('[data-action="tool"]');
  return tool?['--x','--y'].map(axis=>parseFloat(tool.style.getPropertyValue(axis))):fallback;
}
function recordHeartbeat(afterRest) {
  const interval=afterRest?840:420;
  const peaks=afterRest?[29,74]:[29,49,72,94];
  change(afterRest?'slow':'quick');
  peaks.forEach((progress,index)=>later(()=>{
    const card=picture.querySelector('.heartbeat-card.measuring');
    const chest=picture.querySelector('.heartbeat-chest');
    fx('heart',1,.91);
    for(const element of [card,chest]){
      element.classList.remove('heartbeat-pulse');
      void element.offsetWidth;
      element.classList.add('heartbeat-pulse');
    }
    card.style.setProperty('--trace',progress+'%');
  },index*interval+120));
  later(()=>{
    picture.querySelector('.heartbeat-card.measuring').style.setProperty('--trace','100%');
  },1550);
  later(()=>{
    if(afterRest){
      change('settled');
      finish(2450);
      tell('The heartbeat is slower after sitting and resting.');
    } else {
      change('sit');
      tell('That was a quick heartbeat. Help the patient sit on the bench.');
      focusFirst();
    }
  },1810);
}
function heart(i) {
  if(state.phase==='listen'&&i===0) recordHeartbeat(false);
  else if(state.phase==='sit'&&i===1){
    change('resting');
    fx('fabric',.89);
    later(()=>fx('exhale',.85,.57),690);
    later(()=>{
      change('check');
      tell('The patient has rested. Listen to the heartbeat again.');
      if(keyboard) picture.querySelector('.heart-tool')?.focus({preventScroll:true});
    },2950);
  } else if(state.phase==='check'&&i===2) recordHeartbeat(true);
}
function advanceSip(step) {
  if(step<=state.step) return;
  const prior=sipTrail[state.step].marker;
  state.step=step;
  const {x,y,marker}=sipTrail[step];
  const drop=picture.querySelector('.sip-drop');
  drop.style.setProperty('--x',x+'%');
  drop.style.setProperty('--y',y+'%');
  picture.querySelector('.sip-current').setAttribute('points',filledSipPath(step));
  if(marker>prior) texture('sip',.84+marker*.032);
  if(step===sipTrail.length-1){
    state.part++;
    change('settle');fx('water',.87+state.part*.06);
    later(()=>change(state.part<3?'fill':'park'),920);
  }
}
function sip(i,tap) {
  if(state.phase==='fill'&&i===6){
    state.step=0;
    change('pour');fx('sip',1.06);
    later(()=>{change('work');focusFirst();},480);
  } else if(state.phase==='work'&&i===0&&tap){
    const marker=sipTrail[state.step].marker;
    const next=sipTrail.findIndex(point=>point.marker>marker);
    if(next>=0) advanceSip(next);
  } else if(state.phase==='park'&&i===7){
    state.phase='settled';fx('place',.91);finish(1450);render();
  }
}
function traceSip(event) {
  const body=picture.querySelector('.sip-board').getBoundingClientRect();
  const x=(event.clientX-body.left)*100/body.width;
  const y=(event.clientY-body.top)*100/body.height;
  advanceSip(tracePosition(sipTrail,state.step,x,y));
}
function liftSock(animate) {
  if(state.finished||state.phase!=='work') return;
  const stocking=picture.querySelector('.stocking');
  if(animate) stocking.classList.add('slide');
  state.pull=1;
  stocking.style.setProperty('--pull',1);
  state.phase='seat';
  fx('fabric',1.01);
  later(()=>{change('check');fx('place',.87);},360);
}
function checkSock(i) {
  if(i!==0||state.phase!=='check') return;
  change('wiggle');fx('fabric',.93);
  if(state.part===1){finish(1320);render();}
  else later(()=>{state.part++;state.pull=0;change('work');},780);
}
function shoe(i) {
  if(state.phase==='work'&&i===0){
    change('heel');fx('fabric',.96);
  } else if(state.phase==='heel'&&i===2){
    change('strap');fx('shoe',1.02);
  } else if(state.phase==='strap'&&i===1){
    change('ready');fx('tighten');
  } else if(state.phase==='ready'&&i===3){
    change('step');
    later(()=>fx('shoe',.83),360);
    if(state.part===1){
      later(()=>fx('shoe',.91),670);
      finish(1710);
    } else later(()=>{state.part++;change('work');fx('fabric',.87);},1440);
  }
}
function liftSeed(i) {
  if(state.phase==='lens'&&i===7){
    state.lensFrom=toolPosition(lensStations.rest);
    change('seating');fx('air',.85,.55);
    later(()=>{
      change('work');fx('place',.82,.71);focusFirst();
    },reducedMotion.matches?100:485);
  } else if(state.phase==='park'&&i===8){
    state.lensFrom=toolPosition(lensStations.center);
    change('parking',false);fx('air',.91,.47);
    later(()=>{
      state.phase='settled';fx('place',.87);
      finish(1750);render();
    },reducedMotion.matches?100:500);
  } else if(state.phase==='collect'&&i===6){
    const seed=picture.querySelector('.seed-in-hand').getBoundingClientRect();
    state.seedFrom=point({clientX:seed.left+seed.width/2,clientY:seed.top+seed.height/2});
    change('drop',false);
    later(()=>{
      state.done.add(state.heldSeed.id);
      state.heldSeed=null;
      fx('place',.91+state.done.size*.049,.78);
      if(state.done.size===floatingSeeds.length){
        change('park',false);
        focusFirst();
      } else {
        change('work',false);
        focusFirst();
      }
      effect(50,75,'glint');
    },reducedMotion.matches?100:430);
  } else if(state.phase==='work'&&floatingSeeds[i]&&!state.done.has(i)){
    const box=picture.querySelector('[data-action="hit'+i+'"]')?.getBoundingClientRect();
    if(!box) return;
    const [x,y]=point({clientX:box.left+box.width/2,clientY:box.top+box.height/2});
    state.heldSeed={id:i,x,y};
    change('collect',false);fx('leaf',.96+i*.07);
    effect(x,y,'leaf-lift');
  }
}
function fitPiece(i) {
  const piece=fitting[scene][i];
  if(!piece||state.selected===null||state.done.has(i)) return;
  if(state.selected!==i) {
    fx('touch',.72);
    picture.querySelector('.piece-slot.selected')?.animate([{scale:1},{scale:1.08},{scale:1}],260);
    return;
  }
  state.done.add(i);
  state.selected=null;
  if(state.done.size===fitting[scene].length) state.phase=scene==='cabinet'?'close':'connect';
  render();
  if(scene==='lungs'&&!reducedMotion.matches) picture.querySelector('.model-breathe.lung-'+i)?.animate(
    [{scale:.94},{scale:1.025,offset:.58},{scale:1}],{duration:260,easing:'ease-out'});
  fx('place',.92+i*.1);
  effect(...(scene==='lungs'?insidePoint('.lung-board',...piece.end):piece.end),'glint');
}
function breatheModel(i) {
  if(i===1&&state.phase==='connect'){
    change('test',false);fx('place',.89);effect(...insidePoint('.lung-board',50,33),'glint');
    focusFirst();return;
  }
  if(i!==0||state.phase!=='test') return;
  state.step++;
  change('breathing',false);fx('air',state.step===1?.9:.8);
  later(()=>fx('exhale',state.step===1?.87:.76),850);
  later(()=>{
    if(state.step===2){state.phase='settled';finish(1240);render();}
    else {change('test',false);focusFirst();}
  },1490);
}
function closeCabinet(i) {
  if(i!==0||state.phase!=='close') return;
  state.phase='settled';finish(1500);render();
  later(()=>fx('latch',.84),380);
}
const chewRhythms=[[265,245,295],[405,365],[280,285,335]];
function focusSnackChoice() {
  if(keyboard) picture.querySelector('.snack-bite')?.focus({preventScroll:true});
}
function selectBite(index) {
  if(!snackFoods[index]||state.done.has(index)||!['work','offer'].includes(state.phase)) return;
  state.selected=index;
  change('offer',false);fx('touch',1.06);
  if(keyboard) picture.querySelector('.snack-mouth-hit')?.focus({preventScroll:true});
}
function offerBite(i,origin) {
  if(i!==0||state.selected===null||!['work','offer'].includes(state.phase)) return;
  const [mouthX,mouthY]=insidePoint('.snack-portrait',...snackMouth);
  state.biteOrigin=origin||snackPosition(state.selected);
  const [x,y]=state.biteOrigin;
  change('feed',false);
  picture.querySelector('.snack-fly').style.cssText+=';--dx:'+(mouthX-x)+'cqw;--dy:'+(mouthY-y)+'cqh';
  later(()=>{
    change('ready-chew',false);fx('chomp',.83);
    if(keyboard) picture.querySelector('.snack-chew-hit')?.focus({preventScroll:true});
  },360);
}
function chewBite() {
  if(state.phase!=='ready-chew') return;
  const index=state.selected;
  state.chewOpen=false;
  change('chew',false);
  let elapsed=0;
  for(const [step,duration] of chewRhythms[index].entries()){
    later(()=>{state.step=step;state.chewOpen=true;render();},elapsed);
    later(()=>{
      state.chewOpen=false;render();
      fx('chomp',.87+index*.10+step*.055,.85);
    },elapsed+duration*.44);
    elapsed+=duration;
  }
  later(()=>{
    state.done.add(index);
    state.selected=null;
    state.phase='settled';
    fx('sip',.77);
    if(state.done.size===snackFoods.length) finish(1530);
    else later(()=>{change('work',false);focusSnackChoice();},820);
    render();
  },elapsed+125);
}
function snack(i) {
  if(i===0) offerBite(i);
  if(i===1) chewBite();
}
function supportKnee(i) {
  if(i===0&&state.phase==='work'){
    change('press');
    fx('fabric',.89);
  } else if(state.phase==='press'&&clean(i,[[41,43],[59,43]],'fabric','glint')) {
    if(state.done.size===2) change('flex');
  } else if(i===1&&state.phase==='flex') {
    finish(1700);
    render();
    fx('shoe',.85);
    effect(50,43,'glint');
  }
}
const care = {hair,hands,arm,mouth,eye,ear,nose,heart,belly:sip,foot:shoe,
  sleeve:liftSeed,lungs:breatheModel,cabinet:closeCabinet,snack,knee:supportKnee,leg:checkSock};
const toolDestinations={hands:{hang:16},mouth:{rinse:17},eye:{rinse:6},ear:{listen:4},nose:{work:0,discard:5},heart:{listen:0,check:2},sleeve:{lens:7,collect:6,park:8},lungs:{connect:1},belly:{fill:6,park:7}};
const toolDestination=()=>toolDestinations[scene]?.[state.phase];
function act(id,tap) {
  if(curtain.dataset.phase==='closing') return;
  if(mode==='start'&&id==='play') { startVisit(); return; }
  if(mode==='room'&&shown.has(id)&&available().includes(id)&&!completed.has(id)) {enterCare(id);return;}
  if(mode==='goodbye'){
    if(id==='wave') goodbye();
    if(id==='replay') {
      clear();completed.clear();shown.clear();save();
      throughCurtain(()=>openRoom('',true));
    }
    return;
  }
  if(mode!=='work'||state.finished) return;
  if(scene==='snack'&&id.startsWith('bite')){selectBite(Number(id.slice(4)));return;}
  if(scene==='mouth'&&state.phase==='fit'&&id.startsWith('insert')) {
    state.selected=Number(id.slice(6));
    render();
    if(keyboard) picture.querySelector('.tooth-seat.matching-seat')?.focus({preventScroll:true});
    return;
  }
  if(fitting[scene]&&id.startsWith('piece')) {
    state.selected=Number(id.slice(5));
    render();
    fx('touch',1.06);
    if(keyboard) picture.querySelector('[data-action="slot'+state.selected+'"]')?.focus({preventScroll:true});
    return;
  }
  if(fitting[scene]&&id.startsWith('slot')) {
    fitPiece(Number(id.slice(4)));
    return;
  }
  if(id==='tool'){
    if(tap&&scene==='leg') liftSock(true);
    const destination=toolDestination();
    if(tap&&destination!==undefined) care[scene](destination,true);
    return;
  }
  if(id.startsWith('hit')) care[scene]?.(Number(id.slice(3)),tap);
}

function point(event) {
  const box=picture.getBoundingClientRect();
  return [(event.clientX-box.left)*100/box.width,(event.clientY-box.top)*100/box.height];
}
function touched(event) {
  const node=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-action]');
  if(node&&node.dataset.action!=='tool'&&picture.contains(node)) return node.dataset.action;
  for(const item of picture.querySelectorAll('[data-action^="hit"]')){
    const rect=item.getBoundingClientRect();
    if(event.clientX>=rect.left&&event.clientX<=rect.right&&event.clientY>=rect.top&&event.clientY<=rect.bottom)
      return item.dataset.action;
  }
  return null;
}
function moveTool(x,y,action='tool') {
  const node=picture.querySelector('[data-action="'+action+'"]');
  if(!node) return;
  if(scene==='foot'&&state.part===1) x=100-x;
  node.style.setProperty('--x',Math.min(95,Math.max(5,x))+'%');
  node.style.setProperty('--y',Math.min(92,Math.max(8,y))+'%');
  return node;
}
function returnPiece(action, event) {
  if(reducedMotion.matches) return;
  const piece=picture.querySelector('[data-action="'+action+'"]');
  if(!piece) return;
  const box=piece.getBoundingClientRect();
  const dx=event.clientX-(box.left+box.width/2);
  const dy=event.clientY-(box.top+box.height/2);
  const sign=scene==='foot'&&state.part===1?-1:1;
  piece.animate([
    {translate:'calc(-50% + '+(dx*sign)+'px) calc(-50% + '+dy+'px)'},
    {translate:'-50% -50%'},
  ],{duration:235,easing:'ease-out'});
}
const gestureScenes = ['hair','mouth','hands','arm','eye','ear','nose','heart','belly','leg','foot','snack','knee','sleeve','lungs'];
const stampAt = (e) => e.target.closest('[data-action]');
function onDown(event) {
  if(event.button!==0||drag||curtain.dataset.phase) return;
  const node=stampAt(event);
  if(!node||mode==='work'&&state.finished) return;
  const id=node.dataset.action;
  keyboard=false;
  event.preventDefault();
  picture.setPointerCapture(event.pointerId);
  const start=point(event);
  drag={id:event.pointerId,action:id,start,prev:start,moved:false,phase:state?.phase,last:null,mark:start};
  if(mode==='work') picture.classList.add('working-gesture');
  if(mode==='work'&&scene==='hands'&&washSpots[state.phase]) drag.washPoint=handContact(event);
  if(mode==='work'&&scene==='lungs'&&state.phase==='test'&&id==='hit0') node.classList.add('pressed');
}
function onMove(event) {
  if(drag?.id===event.pointerId&&mode==='work'&&fitting[scene]&&drag.action.startsWith('piece')){
    const [x,y]=point(event);
    if(!drag.moved&&Math.hypot(x-drag.start[0],y-drag.start[1])<2) return;
    drag.moved=true;
    const piece=picture.querySelector('[data-action="'+drag.action+'"]');
    piece.style.setProperty('--x',x+'%');
    piece.style.setProperty('--y',y+'%');
    piece.classList.add('carrying-piece');
    return;
  }
  if(drag?.id!==event.pointerId||mode!=='work'||state.finished||!gestureScenes.includes(scene)) return;
  const [x,y]=point(event);
  const distance=Math.hypot(x-drag.start[0],y-drag.start[1]);
  if(distance<1.7&&!drag.moved) return;
  drag.moved=true;
  if(scene==='hands'){
    if(drag.phase!==state.phase) return;
    if(washSpots[state.phase]){rubHands(event);return;}
  }
  if(scene==='mouth'&&drag.phase==='uncap'&&drag.action==='hit18'){
    if(state.phase==='uncap') act('hit18',false);
    return;
  }
  if(scene==='arm'&&drag.phase==='peel'&&drag.action==='hit4'){
    if(state.phase==='peel') act('hit4',false);
    return;
  }
  if(scene==='ear'&&drag.phase==='open') return;
  if(scene==='nose'){
    if(drag.phase==='wipe'){
      if(state.phase==='wipe'&&drag.action==='hit1') rubNose(event);
      return;
    }
    if((drag.phase==='unfold'&&drag.action==='hit2')||(drag.phase==='wrap'&&drag.action==='hit3')){
      if(state.phase===drag.phase) act(drag.action,false);
      return;
    }
  }
  if(scene==='snack'&&drag.action.startsWith('bite')){
    const food=moveTool(x,y,drag.action);
    food?.classList.add('carrying-piece');
    const near=touched(event)==='hit0';
    food?.classList.toggle('bite-near',near);
    picture.querySelector('.snack-expression').dataset.pose=near?'open':'smile';
    return;
  }
  if(scene==='eye'&&drag.phase==='sweep'){
    if(state.phase==='sweep'&&drag.action==='hit0') traceEye(event);
    return;
  }
  if(scene==='belly'&&drag.phase==='work'){
    if(state.phase==='work'&&drag.action==='hit0') traceSip(event);
    return;
  }
  if(scene==='sleeve'&&state.phase==='work'&&drag.action.startsWith('hit')){
    liftSeed(Number(drag.action.slice(3)));
    drag.action='tool';
    drag.phase=state.phase;
  }
  if(scene==='mouth'&&state.phase==='fit'&&drag.action.startsWith('insert')) {
    moveTool(x,y,drag.action)?.classList.add('carrying-piece');
    return;
  }
  if(drag.action==='tool'&&scene==='leg'&&state.phase==='work'){
    const pull=Math.max(0,Math.min(1,(drag.start[1]-y)/21));
    state.pull=pull;
    const stocking=picture.querySelector('.stocking');
    stocking.style.setProperty('--pull',pull);
    if(Math.abs(y-drag.prev[1])>.13&&pull>0) texture('fabric',.76+pull*.35);
    drag.prev=[x,y];
    if(pull>=.98) liftSock(false);
    return;
  }
  if(drag.action==='tool'&&drag.phase===state.phase){
    const tool=moveTool(x,y);
    if(toolDestination()!==undefined) tool?.classList.add('carrying-piece');
  }
  if(scene==='arm'&&drag.phase!==state.phase) return;
  const target=touched(event);
  if(scene==='mouth'&&drag.action==='tool'&&['work','polish'].includes(state.phase)){
    const jaw=picture.querySelector('.jaw').getBoundingClientRect();
    const across=(event.clientX-jaw.left)/jaw.width;
    const down=(event.clientY-jaw.top)/jaw.height;
    const contact=across>.13&&across<.88&&((down>.24&&down<.51)||(down>.60&&down<.83));
    const stroke=Math.hypot(x-drag.prev[0],y-drag.prev[1]);
    if(!contact||stroke>=2.5){
      if(contact) brushSound(stroke);
      drag.prev=[x,y];
    }
    const moving=picture.querySelector('.side-brush');
    drag.brushBottom=down>.55;
    moving?.classList.toggle('brush-bottom',drag.brushBottom);
    moving?.classList.add('brush-contact');
  }
  if(toolDestination()!==undefined) return;
  if(!target||!target.startsWith('hit')) {drag.last=null;return;}
  const same=drag.last===target;
  const scrubbing=scene==='arm'&&state.phase==='work'||scene==='mouth'&&state.phase==='polish';
  if((same&&(!scrubbing||Math.hypot(x-drag.mark[0],y-drag.mark[1])<3.7))||
    ['foot','snack','knee'].includes(scene)||scene==='arm'&&state.phase==='dress'||scene==='mouth'&&state.phase==='fit') return;
  drag.last=target;
  drag.mark=[x,y];
  act(target,false);
  if(drag&&drag.action==='tool'&&drag.phase===state.phase&&!state.finished){
    moveTool(x,y);
    if(scene==='mouth'){
      const moving=picture.querySelector('.side-brush');
      moving?.classList.add('brush-contact');
      moving?.classList.toggle('brush-bottom',drag.brushBottom);
    }
  }
}
function onUp(event,cancelled=false) {
  if(drag?.id!==event.pointerId) return;
  const action=drag;
  drag=null;
  picture.classList.remove('working-gesture');
  const done=mode==='work'&&state.finished;
  if(mode==='work'&&scene==='lungs'&&action.phase==='test'&&action.action==='hit0'){
    picture.querySelector('.breathe-model')?.classList.remove('pressed');
    if(!cancelled&&touched(event)==='hit0') act('hit0',true);
    return;
  }
  if(mode==='work'&&scene==='snack'&&action.action.startsWith('bite')&&action.moved){
    const target=touched(event);
    if(!cancelled&&target==='hit0'){
      state.selected=Number(action.action.slice(4));
      offerBite(0,point(event));
    } else {
      render();
      returnPiece(action.action,event);
    }
    return;
  }
  if(mode==='work'&&scene==='ear'&&action.phase==='open'&&action.moved){
    if(!cancelled) act(action.action,false);
    return;
  }
  if(mode==='work'&&scene==='mouth'&&state.phase==='fit'&&action.moved&&action.action.startsWith('insert')){
    const target=touched(event);
    const slots=state.gaps.size;
    state.selected=Number(action.action.slice(6));
    render();
    if(!cancelled&&target?.startsWith('hit')) act(target,false);
    if(state.gaps.size===slots) returnPiece(action.action,event);
    return;
  }
  if(mode==='work'&&scene==='foot'&&!cancelled&&action.moved&&action.phase===state.phase&&
    ((state.phase==='heel'&&action.action==='hit2')||(state.phase==='strap'&&action.action==='hit1'))){
    if(point(event)[1]-action.start[1]>4) act(action.action,false);
    return;
  }
  if(mode==='work'&&fitting[scene]&&action.moved&&action.action.startsWith('piece')){
    const slot=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-action^="slot"]');
    state.selected=Number(action.action.slice(5));
    render();
    if(!cancelled&&slot) act(slot.dataset.action,false);
    if(cancelled||!slot||picture.querySelector('[data-action="'+action.action+'"]')) returnPiece(action.action,event);
    return;
  }
  if(mode==='work'&&scene==='leg'&&state.phase==='work'&&action.moved&&!done){
    state.pull=0;
    const stocking=picture.querySelector('.stocking');
    stocking.classList.add('slide');
    stocking.style.setProperty('--pull',0);
    fx('fabric',.68);
    return;
  }
  if(cancelled||done) {
    if(!done&&mode==='work'&&action.action==='tool'&&state.phase===action.phase) render();
    return;
  }
  if(!action.moved){act(action.action,true);return;}
  if(mode==='work'&&action.action==='tool'&&action.phase===state.phase){
    const target=touched(event);
    if(target&&(target!==action.last||scene==='foot'||scene==='arm'&&state.phase==='dress')) act(target,false);
    if(!state.finished&&action.phase===state.phase) {
      render();
      if(!target&&(['foot','snack','knee'].includes(scene)||toolDestination()!==undefined))
        returnPiece(action.action,event);
    }
  }
}
picture.addEventListener('pointerdown',onDown);
picture.addEventListener('pointermove',onMove);
picture.addEventListener('pointerup',onUp);
picture.addEventListener('pointercancel',event=>onUp(event,true));
picture.addEventListener('click',event=>{
  const node=stampAt(event);
  if(event.detail===0&&node){
    keyboard=true;
    const tapTool=scene==='leg'||toolDestination()!==undefined;
    if(node.dataset.action==='tool'&&!tapTool) picture.querySelector('[data-action^="hit"]')?.focus();
    else act(node.dataset.action,true);
  }
});
document.addEventListener('keydown',event=>{
  if(portraitBlocked.matches||debugMenu.open) return;
  if(event.key==='Tab'||event.key==='Enter'||event.key===' ') keyboard=true;
  if(event.key==='Escape'&&mode==='work') throughCurtain(()=>openRoom());
});
const debugNames = {
  hair:'Comb hair', hands:'Wash hands', arm:'Cover a scrape', sleeve:'Lift seeds',
  mouth:'Brush and fit teeth', eye:'Rinse the eye', ear:'Listen with the ear', nose:'Wipe the nose',
  heart:'Check the heartbeat', lungs:'Fit the lungs', belly:'Take a drink', snack:'Eat a snack',
  knee:'Support the knee', leg:'Pull on socks', foot:'Fit shoes', cabinet:'Tidy the cabinet',
};
function syncDebugMenu() {
  const status={start:'Title screen',room:'Clinic map',goodbye:'Goodbye'};
  debugMenu.querySelector('#debug-status').textContent=mode==='work'
    ?debugNames[scene]+' · '+state.phase+(state.finished?' · finished':''):status[mode];
  debugMenu.querySelector('[data-debug-action="restart"]').disabled=!lastDebugScene;
  for(const item of debugMenu.querySelectorAll('[data-debug-scene]')){
    if(item.dataset.debugScene===scene) item.setAttribute('aria-current','true');
    else item.removeAttribute('aria-current');
  }
}
function setupDebugMenu() {
  const trigger=document.querySelector('#debug-open');
  const titles=['First care','Head and senses','Checkup and snack','Legs and feet','Cleanup'];
  debugMenu.querySelector('#debug-activities').innerHTML=chapters.map((group,index)=>
    '<fieldset><legend>'+titles[index]+'</legend>'+group.map(id=>
      '<button type="button" data-debug-scene="'+id+'">'+icon(id)+debugNames[id]+'</button>'
    ).join('')+'</fieldset>'
  ).join('');
  trigger.hidden=false;
  const open=()=>{
    if(portraitBlocked.matches||stage.inert||debugMenu.open) return;
    syncDebugMenu();
    debugMenu.showModal();
  };
  trigger.addEventListener('click',open);
  document.addEventListener('keydown',event=>{
    if(event.shiftKey&&event.code==='KeyD'&&!event.repeat&&!event.ctrlKey&&!event.metaKey&&!event.altKey){
      event.preventDefault();
      open();
    }
  });
  debugMenu.addEventListener('click',event=>{
    const target=event.target.closest('[data-debug-scene],[data-debug-action]');
    if(!target||target.disabled) return;
    const action=target.dataset.debugAction;
    const id=target.dataset.debugScene||(action==='restart'?lastDebugScene:'');
    debugMenu.close();
    clearTimeout(curtainTimer);
    delete curtain.dataset.phase;
    if(id){
      audio.start();
      const [x,y]=location(id);
      stage.style.setProperty('--focus-x',x+'%');
      stage.style.setProperty('--focus-y',y+'%');
      begin(id,true);
    } else if(action==='title'){
      clear();
      audio.pause();
      stage.classList.remove('welcoming');
      roomCheck='';
      scene='';
      mode='start';
      render(true);
      focusFirst();
    } else {
      if(action==='fresh'){
        completed.clear();
        shown.clear();
        lastDebugScene='';
      }
      if(action==='ending') order.forEach(id=>completed.add(id));
      audio.start();
      openRoom('',action==='fresh');
    }
  });
}
if(debugEnabled) setupDebugMenu();
portraitBlocked.addEventListener('change',()=>{
  if(portraitBlocked.matches && debugMenu.open) debugMenu.close();
});
function syncSound() {
  mute.setAttribute('aria-label',muted?'Unmute sound':'Mute sound');
  mute.setAttribute('aria-pressed',String(muted));
  mute.innerHTML=icon(muted?'muted':'sound');
}
mute.addEventListener('click',()=>{
  muted=!muted;
  audio.mute(muted);
  syncSound();
  save();
});
back.addEventListener('click',()=>throughCurtain(()=>openRoom()));
back.innerHTML=icon('back');
async function launchClinic() {
  syncSound();
  setLaunchProgress(12);
  const total=clinicImagePaths.length+audio.assetCount+1;
  let ready=0;
  const advance=()=>setLaunchProgress(12+86*++ready/total);
  try {
    await Promise.all([
      prepareClinicImages(stage,advance),
      audio.prepare(advance),
      document.fonts.load('700 1em "Launch Fredoka"').then(advance,advance),
    ]);
    render(true);
    setLaunchProgress(100);
    const splash=document.querySelector('.game-launch--clinic');
    if(splash&&!reducedMotion.matches) {
      await splash.animate([{opacity:1},{opacity:0}],{duration:210,easing:'ease-in',fill:'forwards'}).finished;
    }
    finishLaunch();
  } catch(error) {
    console.error(error);
    showLaunchError();
  }
}
launchClinic();
