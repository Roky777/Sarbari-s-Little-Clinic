import {sampleTrail} from './clinic-interactions.js';

import {clinicSprite} from './clinic-assets.js';

export const png = (name, painted=false) => '<img src="'+clinicSprite(name,painted)+'" alt="" draggable="false">';
export const position = (x,y,w) => ' style="--x:'+x+'%;--y:'+y+'%;--w:'+w+'%"';
const place = (kind,name,x,y,w,content='') => '<'+kind+' class="object '+name+'"'+position(x,y,w)+'>'+content+'</'+kind+'>';
export const asset = (name,x,y,w,classes='',painted=false) => place('div','sprite '+classes,x,y,w,png(name,painted));
export const button = (id,label,x,y,w,classes='',content='') =>
  '<button type="button" data-action="'+id+'" class="object button '+classes+'" aria-label="'+label+'"'+position(x,y,w)+'>'+content+'</button>';
const hit = (i,x,y,w,label,classes='',cue='') => button('hit'+i,label,x,y,w,'zone '+classes,cue&&gesture(cue));
const imageHit = (i,name,x,y,w,label,classes='',painted=false) => button('hit'+i,label,x,y,w,classes,png(name,painted));
const tool = (name,label,x,y,w,classes='',painted=false) => button('tool',label,x,y,w,'tool '+classes,png(name,painted));
const deco = (cls,x,y,w,inside='') => place('div','decor '+cls,x,y,w,inside);
const travelFrom = ([x,y],[endX,endY])=>
  ' style="--travel-x:'+(x-endX)+'cqw;--travel-y:'+(y-endY)+'cqh"';
const sceneFlight = (cls,at,w,content,from)=>'<div class="scene-flight '+cls+'"'+travelFrom(from,at)+
  '><div class="object"'+position(...at,w)+'>'+content+'</div></div>';
const loop = (list,fn) => list.map(fn).join('');
export const chapters = [['hair','hands','arm','sleeve'],['mouth','eye','ear','nose'],['heart','lungs','belly','snack'],['knee','leg','foot'],['cabinet']];
export const info = {
  hair:{name:'Remove leaves and smooth the wet hair', word:'Comb', at:[43,10]},
  hands:{name:'Soap, scrub, rinse and dry the muddy hands', word:'Wash', at:[91,59]},
  arm:{name:'Clean and cover the scraped hand', word:'Cover', at:[12,57]},
  mouth:{name:'Clean and repair the toy smile', word:'Brush', at:[51,23]},
  eye:{name:'Rinse the grit from the eye model', word:'Rinse', at:[64,17]},
  ear:{name:'Uncover the ear and hear the chime', word:'Listen', at:[25,18]},
  nose:{name:'Wipe the runny cartoon nose', word:'Wipe', at:[45,20]},
  heart:{name:'Listen to the heartbeat before and after a rest', word:'Listen', at:[55,34]},
  belly:{name:'Give the thirsty patient a drink', word:'Sip', at:[55,46]},
  leg:{name:'Pull both dry socks above the heel', word:'Socks', at:[35,88]},
  foot:{name:'Fit and fasten both shoes', word:'Shoes', at:[67,96]},
  sleeve:{name:'Lift the prickly seeds from the sleeve', word:'Lift', at:[23,43]},
  lungs:{name:'Put the two lungs in the breathing model', word:'Fit', at:[70,39]},
  cabinet:{name:'Put the clinic tools back in their places', word:'Tidy', at:[79,70]},
  snack:{name:'Offer a bite from the snack plate', word:'Eat', at:[51,23]},
  knee:{name:'Pull the soft sleeve over the sore knee', word:'Support', at:[65,76]},
};

export const floatingSeeds = [[28,43],[43,48],[59,39],[35,59],[55,55],[69,52]];
export const fitting = {
  lungs:[
    {name:'lung-left',label:'Left lung',start:[28,78],end:[33.5,58],size:32.5},
    {name:'lung-right',label:'Right lung',start:[72,78],end:[66.5,58],size:32.5},
  ],
  cabinet:[
    {name:'side-brush',label:'Brush',start:[29,73],end:[30,36],size:26},
    {name:'cloth',label:'Cloth',start:[65,78],end:[69,36],size:20},
    {name:'rinse-bottle',label:'Rinse bottle',start:[16,81],end:[30,55],size:16},
    {name:'stethoscope',label:'Stethoscope',start:[81,71],end:[69,55],size:23},
  ],
};

const rows = [
 [[15,34],[24,37],[33,39],[41,41],[50,42],[59,41],[67,39],[76,37],[85,34]],
 [[18,64],[27,69],[36,72],[45,74],[55,74],[64,72],[73,69],[82,64]],
];
const getTooth = (i,row)=>rows[row][i];
export const toothPoint = id=>getTooth(id%9,id>=9?1:0);
export const toothShape = id=>{
 const i=id%9;
 return 'tooth-fit '+(id<9?'upper ':'lower ')+
   ([0,8,9,16].includes(id)?'outer-tooth':i>=3&&i<=5?'front-tooth':'side-tooth');
};
const morsels = [[2,0],[6,0],[3,1],[7,0],[0,1],[6,1],[4,0],[5,1]];
export const mouthMarks = morsels.map(([index,row])=>{
 const [x,y]=getTooth(index,row);
 return {x,y,tooth:row*9+index,row};
});
const dentalInserts = mouthMarks.slice(4).map(({tooth})=>tooth).reverse();
export const washSpots = {
 work:[[34,22],[68,23],[43,45],[53,65]],
 back:[[33,23],[52,44],[64,63]],
};
export const washBead = ([x,y,w])=>'<i class="wash-bead"'+position(x,y,w)+'></i>';
export const scratch = [[58,48],[67,48],[76,47],[69,54]];
const sipRoute = [[50,6.5],[49.2,15.5],[43.5,24],[35,32.5],[33.7,39.5],[38.4,47.4],
 [42.6,54.7],[43.2,60.7],[45.5,67.7],[48,76]];
export const sipTrail = sampleTrail(sipRoute);
const sipPoints = sipTrail.map(({x,y})=>x.toFixed(2)+','+y.toFixed(2));
export const filledSipPath = step=>sipPoints.slice(0,step+1).join(' ');
const sipLine = sipPoints.join(' ');
const poolLevels = [86,78,74,69];
export const hairLeaves = [[24,25],[73,22],[12,58],[86,61]];
export const hairStrokes = [[33,20],[19,37],[11,59],[62,13],[79,31],[89,55]];
export const wetLocks = [[45,23],[76,36],[15,53]];
const eyeRoute = [[16.5,62],[27,70],[40,76.5],[53,77],[65,73.5],[75,66],[82,62]];
export const eyeTrail = sampleTrail(eyeRoute);
const eyePoints=eyeTrail.map(({x,y})=>x.toFixed(2)+','+y.toFixed(2));
export const wetEyePath = step=>eyePoints.slice(0,step+1).join(' ');
export const eyeLights = [[16,-11],[85,-9],[50,-25]];
export const eyeLooks = [[35,57],[64,57],[49,51]];
export const earFluff = [[64,13],[89,38],[75,71]];
const lintRest = [[36,74],[47,73],[58,75]];
export const chimeStops = [[74,56],[75,37],[25,35]];
const phases = {
 'hair-leaves':'Lift','hair-leaf-fall':'Lift','hair-drying':'Dry','hair-dry':'Dry','hair-comb':'Comb','hands-soap':'Soap','hands-work':'Scrub','hands-turn':'Turn','hands-back':'Scrub','hands-rinse':'Rinse','hands-wait':'Rinse','hands-off':'Turn off','hands-shut':'Turn off','hands-dry':'Dry','hands-hang':'Hang','hands-hanging':'Hang',
 'arm-work':'Wipe','arm-peel':'Peel','arm-unwrap':'Peel','arm-dress':'Cover','arm-press':'Press','arm-test':'Move','arm-settled':'Move',
 'mouth-uncap':'Open','mouth-uncapping':'Open','mouth-paste':'Squeeze','mouth-pasting':'Squeeze','mouth-work':'Brush','mouth-polish':'Polish','mouth-rinse':'Rinse','mouth-settle':'Rinse','mouth-fit':'Fit','mouth-grin':'Smile',
 'eye-rinse':'Rinse','eye-pour':'Rinse','eye-sweep':'Sweep','eye-runoff':'Rinse','eye-blink':'Blink','eye-blinking':'Blink','eye-track':'Follow',
 'ear-open':'Uncover','ear-listen':'Listen',
 'nose-work':'Tissue','nose-sheet':'Tissue','nose-unfold':'Unfold','nose-spread':'Unfold','nose-lift':'Wipe','nose-wipe':'Wipe','nose-wrap':'Fold','nose-fold':'Fold','nose-discard':'Tidy','nose-drop':'Tidy','heart-arrive':'Heart','heart-listen':'Listen','heart-quick':'Listen','heart-sit':'Sit','heart-resting':'Rest','heart-check':'Listen','heart-slow':'Listen','heart-settled':'Heart',
 'belly-fill':'Pour','belly-pour':'Pour','belly-work':'Sip','belly-settle':'Sip','belly-park':'Tidy',
 'leg-check':'Wiggle','leg-wiggle':'Wiggle',
 'knee-work':'Support','knee-press':'Press','knee-flex':'Bend',
 'foot-work':'Fit','foot-heel':'Heel','foot-strap':'Fasten','foot-ready':'Step','foot-step':'Step',
 'sleeve-lens':'Look','sleeve-seating':'Look','sleeve-park':'Tidy','sleeve-parking':'Tidy','sleeve-work':'Lift','sleeve-collect':'Drop','sleeve-drop':'Drop','sleeve-settled':'All clear','lungs-connect':'Connect','lungs-test':'Breathe','lungs-breathing':'Breathe','lungs-settled':'Breathe',
 'snack-offer':'Feed','snack-feed':'Bite','snack-ready-chew':'Chew','snack-chew':'Chew','cabinet-close':'Close',
};
const rubbingPath="M9 23 C19 14 42 13 44 21 C46 28 12 26 12 34 C12 41 28 41 43 32";
const cueArt = {
  scrub:'<path class="cue-trail" d="'+rubbingPath+' M43 32 L34 31 M43 32 L40 41" pathLength="100"/><g class="cue-suds"><circle cx="9" cy="23" r="4"/><circle cx="24" cy="14" r="3"/><circle cx="45" cy="20" r="4"/></g><circle class="cue-rubbing-bead" r="3.2"><animateMotion dur="2.85s" repeatCount="indefinite" keyTimes="0;0.15;0.68;1" keyPoints="0;0;1;1" calcMode="linear" path="'+rubbingPath+'"/></circle>',
  flip:'<path d="M12 33 C6 27 8 19 16 16 L22 14 M22 14 L16 10 M22 14 L19 20 M44 21 C50 26 48 34 40 37 L34 39 M34 39 L40 43 M34 39 L37 33"/><path class="cue-accent" d="M22 23 L29 18 L36 23 V33 L29 38 L22 33Z M29 19 V37"/>',
  soap:'<path class="cue-drop" d="M28 11 C25 18 20 22 20 27 A8 8 0 0 0 36 27 C36 22 31 18 28 11Z"/><path d="M13 39 Q28 48 43 39"/>',
  pour:'<path class="cue-drop" d="M30 9 C27 15 23 19 23 23 A7 7 0 0 0 37 23 C37 19 33 15 30 9Z"/><path d="M12 36 Q27 47 43 35 M38 35 H43 V40"/>',
  turn:'<path d="M10 33 A19 15 0 0 1 44 23 M44 23 L36 20 M44 23 L45 15"/><path class="cue-accent" d="M20 34 H35 M27.5 30 V38"/>',
  pat:'<path class="cue-approach" d="M28 13 V26 M22 20 L28 26 L34 20"/><path d="M13 36 Q28 42 43 36"/><path class="cue-accent" d="M15 23 L19 27 M41 23 L37 27"/>',
  press:'<path class="cue-approach" d="M28 9 V27 M20 19 L28 27 L36 19"/><path d="M14 37 H42"/><path class="cue-accent" d="M12 22 L16 26 M44 22 L40 26"/>',
  peel:'<path d="M14 38 H34 Q43 38 43 29 V19 M22 32 Q19 16 36 13 M36 13 L29 10 M36 13 L32 19"/>',
  cover:'<path d="M10 20 L10 14 H18 M38 14 H46 V20 M46 34 V41 H38 M18 41 H10 V34"/><path class="cue-accent" d="M20 28 H36"/>',
  blink:'<path d="M10 25 Q28 44 46 25 M16 32 L13 37 M28 35 V41 M40 32 L43 37"/><path class="cue-accent" d="M22 17 L28 22 L34 17"/>',
  chime:'<path d="M13 33 V22 L34 17 V29 M13 22 L34 17"/><ellipse class="cue-fill" cx="10" cy="34" rx="4" ry="3"/><ellipse class="cue-fill" cx="31" cy="30" rx="4" ry="3"/><path class="cue-accent" d="M43 19 Q50 26 43 33"/>',
  wipe:'<path class="cue-trail" d="M11 35 Q22 22 43 27 M43 27 L37 21 M43 27 L36 31" pathLength="100"/>',
  air:'<path class="cue-trail" d="M10 26 Q18 20 28 24 T46 22 M15 34 Q22 30 30 33 T42 32" pathLength="100"/>',
  drop:'<path class="cue-approach" d="M28 11 V30 M21 23 L28 30 L35 23"/><path d="M13 37 Q28 44 43 37"/>',
  pulse:'<path class="cue-trail" d="M8 30 H18 L23 21 L28 36 L34 18 L39 30 H48" pathLength="100"/>',
  wiggle:'<path d="M13 34 Q8 29 12 22 M19 25 Q18 16 24 14 M31 24 Q35 16 40 19 M39 31 Q47 29 48 35"/>',
  strap:'<path d="M13 34 C12 17 24 12 40 20 M40 20 L33 21 M40 20 L36 14 M30 36 H46"/>',
  sit:'<circle class="cue-fill" cx="24" cy="14" r="4"/><path d="M23 22 L21 34 H35 V44 M12 36 H26 M15 36 V44"/><path class="cue-accent cue-approach" d="M40 11 V24 M35 19 L40 24 L45 19"/>',
  step:'<path class="cue-fill" d="M16 32 C12 29 12 24 15 22 C19 19 23 24 23 28 C24 32 20 35 16 32Z M35 40 C31 37 33 29 37 29 C42 29 44 35 41 39 C40 41 37 42 35 40Z"/><path d="M12 17 L11 15 M17 15 V12 M22 17 L24 15 M34 25 L33 23 M39 24 V21 M44 27 L46 25"/>',
  bite:'<path d="M10 27 Q28 36 46 27 M14 20 L17 23 M42 20 L39 23"/><path class="cue-accent" d="M22 36 Q28 40 34 36"/>',
  bend:'<path d="M13 15 L26 25 L19 40 M32 18 Q43 23 39 33 M39 33 L36 27 M39 33 L45 30"/>',
  slide:'<path class="cue-trail" d="M9 43 Q28 37 40 16 M40 16 L30 20 M40 16 L41 26" pathLength="100"/><circle class="cue-fill" cx="10" cy="42" r="2"/>',
};
const gesture = kind=>'<svg class="gesture-cue cue-'+kind+'" viewBox="0 0 56 56" aria-hidden="true">'+cueArt[kind]+'</svg>';
const hint = (x,y,w,direction='') => deco('motion-hint '+direction,x,y,w,gesture('slide'));
const foamCluster = (x,y,w,classes='')=>deco('foam-cluster '+classes,x,y,w,'<i></i><i></i><i></i><i></i><i></i><i></i>');
const positions = (list,s,which,label,w=16,cue='pat') => loop(list,([x,y],i)=>
 s.done.has(i)?'':hit(i,x,y,w,label,'',which===i?cue:''));

const leafRest=i=>[34+10.6*i,77+(i%2)*1.3];
function hair(s) {
 const leafStage=['leaves','leaf-fall','drying'].includes(s.phase);
 const knots=loop(hairStrokes,([x,y],i)=>s.phase!=='comb'||!s.done.has(i)?deco('knot',x,y,13):'');
 const wet=leafStage||s.phase==='dry'?loop(wetLocks,([x,y],i)=>
   s.phase==='dry'&&s.done.has(i)?'':deco('wet-drop hair-wet',x,y,7)) : '';
 const leaves=leafStage?loop(hairLeaves,([x,y],i)=>s.done.has(i)||s.leafFlight?.id===i?'':
   s.phase==='leaves'?imageHit(i,'leaf',x,y,17,'Lift the leaf out of the hair','little-leaf',true):
     asset('leaf',x,y,15,'',true)):'';
 const board=asset('hair-portrait',50,50,100,'hair-portrait'+(s.finished?' hair-smooth':''))+knots+wet+leaves+
   (s.phase==='dry'?positions(wetLocks,s,s.done.size?null:0,'Pat this wet lock dry',18):'')+
   (s.phase==='comb'&&!s.finished?positions(hairStrokes,s,s.done.size?null:0,'Smooth this tangle',14,'wipe'):'')+
   (s.finished?deco('hair-sheen',50,38,85):'');
 return place('div','hair-frame',50,41,88,board)+
   (leafStage?deco('hair-leaf-tray',50,78,58)+loop([...s.done],i=>asset('leaf',...leafRest(i),8,'leaf-at-rest',true)):'')+
   (s.leafFlight?sceneFlight('leaf-flight',leafRest(s.leafFlight.id),8,png('leaf',true),s.leafFlight.from):'')+
   (s.phase==='dry'?tool('cloth','Dry the wet hair with the towel',63,76,22):'')+
   (s.phase==='comb'&&!s.finished?tool('comb','Draw the comb down the tangled hair',62,76,24):'');
}
function mouth(s) {
 const teeth=rows.map((row,k)=>loop(row,([x,y],i)=>{
   const id=k*9+i;
   if(s.gaps.has(id)) {
     const matching=s.selected!==null&&toothShape(id)===toothShape(s.selected);
     return deco('gap '+toothShape(id)+(matching?' matching-gap':''),x,y,8.4,'<span class="socket-shape"></span>')+
       (s.phase==='fit'?hit(id,x,y,10.5,'Fit a tooth into this socket','tooth-seat'+(matching?' matching-seat':'')):'');
   }
   const stain=s.phase==='polish'&&!s.done.has(id)&&s.stains.has(id);
   return asset('tooth-whole',x,y,8.4,'tooth '+toothShape(id)+(s.newTooth===id?' restored':'')+(stain?' stained':''),true);
 })).join('');
 const germs=loop(mouthMarks,({x,y},i)=>{
   if(!s.germs.has(i)||s.done.has(i)||!['arrive','uncap','uncapping','paste','pasting','work'].includes(s.phase)) return '';
   return s.phase==='work'?imageHit(i,'germ',x,y,13,'Brush away the toy germ','germ',true):
     asset('germ',x,y,13,'germ',true);
 });
 const stains=s.phase==='polish'?loop([...s.stains],id=>{
   if(s.done.has(id)) return '';
   const [x,y]=toothPoint(id);
   return deco('tooth-film '+(s.cover[id]?'film-thin':''),x,y,6)+hit(id,x,y,12,'Brush the cloudy film');
 }):'';
 const inserts=s.phase==='fit'?dentalInserts:[];
 const suds=[...s.dentalFoam].map(id=>{
   const [x,y]=toothPoint(id);
   return foamCluster(x,y,id%2?8:9,'dental-suds');
 }).join('');
 const prep=['uncap','uncapping','paste','pasting'].includes(s.phase);
 const tube='<span class="paste-body">'+png('toothpaste-tube')+'</span>'+
   (s.phase==='uncap'||s.phase==='uncapping'?'<span class="paste-cap">'+png('toothpaste-cap')+'</span>':'');
 const pastePrep=prep?asset('side-brush',46,78,40,'prep-brush')+
   (s.phase==='uncap'?button('hit18','Open the toothpaste cap',63,66,20,'paste-tube',tube+gesture('peel')):
    s.phase==='paste'?button('hit19','Squeeze a little toothpaste onto the brush',63,66,20,'paste-tube',tube+gesture('press')):
    deco('paste-tube '+s.phase,63,66,20,tube))+
   (s.phase==='pasting'?deco('paste-ready',63,75.7,9):''):'';
 const brush=s.phase==='work'||s.phase==='polish'?button('tool','Brush the toy teeth',49,81,31,'tool side-brush',
   png('side-brush')+(s.phase==='work'&&!s.done.size?'<span class="brush-paste"></span>':'')):'';
 const flushing=s.phase==='settle'&&!s.dentalRinsed;
 return deco('dental-bench',50,69,92)+'<div class="jaw">'+png('dental-model')+teeth+germs+stains+
    (suds?'<div class="dental-foam'+(flushing?' flushing':'')+'" aria-hidden="true">'+suds+'</div>':'')+
    (flushing?deco('mouth-rinse',50,55,79,'<i></i><i></i><i></i>')+
       deco('dental-pour',65,24,6)+asset('cup',76,-8,24,'dental-rinse-cup'):'')+'</div>'+
    pastePrep+brush+
    (inserts.length?deco('insert-dish',50,77,82)+loop(inserts,(id,i)=>s.gaps.has(id)?button('insert'+id,
      'Pick up the '+(id<9?'upper':'lower')+' toy tooth',22+18*i,76,14,toothShape(id)+' fitting-tooth '+
      (s.selected===id?'selected':'') ,png('tooth-whole',true)):''):'')+
    (s.phase==='work'&&!s.done.size?hint(59,77,13,'left'):'')+
    (s.phase==='rinse'?tool('cup','Pour water over the toy teeth',69,76,23,'cup-active')+
      hit(17,59,49,43,'Rinse the toy teeth','rinse-target')+hint(63,67,12,'left'):'')+
    (s.phase==='grin'?hit(0,50,53,64,'See the clean smile','grin-target')+deco('clean-smile',52,43,50):'');
}
export const towelStations = { counter:[78,76], hook:[84,33.1] };
function hands(s) {
 const scrubbing=Boolean(washSpots[s.phase]);
 const backUp=['back','rinse','wait','off','shut'].includes(s.phase);
 const locations=backUp?washSpots.back:washSpots.work;
 const palms=loop([29,71],(x,side)=>{
   const turned=backUp||s.phase==='turn'&&s.done.has(side+13);
   const flip=s.phase==='turn'&&s.lastTurn===side+13;
   const pose=turned?'back':'palm';
   const washing=['soap','work','turn','back','rinse','wait'].includes(s.phase);
   const foam=s.soaped.has(side)&&washing?foamCluster(49,51,s.phase==='soap'?38:48,'wash-foam-base'):'';
   const dirty=s.phase==='soap'||scrubbing;
   const patches=dirty?locations.flatMap(([px,py],i)=>{
     const id=side*locations.length+i;
     const progress=s.cover[id]||0;
     return progress>=3?[]:[{id,px,py,progress}];
   }):[];
   const mud=loop(patches,({id,px,py,progress})=>deco('wash-mud',px,py,22,
     '<div data-mud="'+id+'" style="--mud:'+(1-progress*.31)+'">'+png('dirt',true)+'</div>'));
   const spots=scrubbing?loop(patches,({id,px,py})=>hit(id,px,py,27,'Rub this muddy patch','scrub-spot','scrub')):'';
   const wet=['off','shut','dry'].includes(s.phase)&&!s.done.has(side)?loop([[38,47],[51,57],[64,42]],([px,py])=>deco('wet-drop',px,py,7)):'';
   const surface='<div class="wash-surface '+(side?'wash-mirror':'')+'">'+png('wash-'+pose+'-cuff')+
     '<div class="wash-mud-layer" aria-hidden="true">'+mud+'</div>'+spots+
     '<div class="wash-foam'+(s.phase==='wait'?' flushing':'')+'" aria-hidden="true">'+foam+
     '<div class="wash-lather">'+loop(s.washLather[side],washBead)+wet+'</div></div>'+
     (scrubbing?button('rub'+side,'Rub this hand in small circles',50,39,94,'wash-rub').replace('type="button"','type="button" tabindex="-1"'):'')+'</div>';
   return place('div','wash-hand wash-'+pose+' '+(side?'right-hand':'left-hand')+(flip?' turning-palm':''),x,56,39,surface);
 });
 const soap = s.phase==='soap'
  ?imageHit(8,'soap',82,75,22,'Pump soap onto each hand','pump',true)+
    (!s.soaped.has(0)?hit(9,29,54,22,'Pump soap onto the left palm','','soap'):'')+
    (!s.soaped.has(1)?hit(10,71,54,22,'Pump soap onto the right palm','','soap'):'')
  :'';
 const water=(['wait','off','shut'].includes(s.phase)?deco('running-water',50,43,11):'')+
   (s.phase==='wait'?deco('drain-suds',50,58,29,'<i></i><i></i><i></i><i></i><i></i>'):'');
 const dry=s.phase==='dry'?
  tool('cloth','Draw the towel across the wet hands',...towelStations.counter,21,'cloth-tool')+positions([[29,54],[71,54]],s,s.done.size?null:0,'Dry this hand',25):'';
 const towel=['dry','hang','hanging','settled'].includes(s.phase)?
   asset('towel-hook',82,27,12,'towel-hook'+(s.phase==='hang'?' receiving-towel':'')):'';
 const hanging=s.phase==='hang'?tool('cloth','Pick up the used towel',...towelStations.counter,21,'')+
   asset('cloth',...towelStations.hook,20,'towel-guide')+
   hit(16,...towelStations.hook,26,'Hang the towel on the hook'):'';

 return palms+soap+
   (s.phase==='turn'?loop([29,71],(x,i)=>s.done.has(i+13)?'':hit(i+13,x,54,28,'Turn this hand over','wash-turn','flip')):'')+
   (s.phase==='rinse'?hit(12,50,17,26,'Turn the faucet to rinse','faucet-guide','turn'):'')+
   (s.phase==='off'?hit(15,50,17,26,'Turn off the faucet','faucet-guide','turn'):'')+
   water+dry+towel+hanging+
   (s.phase==='hanging'?sceneFlight('towel-flight',towelStations.hook,20,png('cloth'),s.towelFrom):'')+
   (s.phase==='settled'?asset('cloth',...towelStations.hook,20,'towel-hung'):'');
}
function arm(s) {
 const spots=loop(scratch,([x,y],i)=>{
   const progress=s.cover[i]||0;
   return s.phase==='work'&&progress<2?asset('dirt',x,y,7,'scrape-grit '+(progress?'faded':''),true)+hit(i,x,y,12,'Wipe grit beside the scrape'):'';
 });
 const placed=['press','test','settled'].includes(s.phase);
 const pose=asset('forearm',50,49,96,'patient-forearm')+
   (!placed?deco('scrape',64,50,21):'')+spots+
   (placed?asset('patch',64,50,23,'applied-plaster',true):'')+
   (s.phase==='press'?[[55,50],[73,50]].map(([x,y],i)=>s.done.has(i)?'':
     deco('patch-curl patch-curl-'+i,x,y,8)+hit(i,x,y,14,'Press down the plaster end','','press')).join(''):'')+
   (s.phase==='test'?hit(6,84,47,27,'Wiggle the hand to check the plaster','','wiggle'):'');
 const packageArt=png('patch',true)+'<span class="plaster-paper left"></span><span class="plaster-paper right"></span>';
 return '<div class="arm-pose'+(s.finished?' hand-flex':'')+'">'+pose+'</div>'+
   (s.phase==='work'?tool('cotton-disc','Wipe with the cotton pad',36,76,23,'cotton-disc')+hint(48,69,12):'')+
   (s.phase==='peel'?button('hit4','Peel the plaster wrapper',55,76,30,'plaster-package',packageArt+gesture('peel')):'')+
   (s.phase==='unwrap'?deco('plaster-package unwrapping',55,76,30,packageArt):'')+
   (s.phase==='dress'?tool('patch','Place the opened plaster over the scrape',65,76,27,'present',true)+hit(5,64,50,28,'Cover the scrape','','cover'):'');
}
function eye(s) {
 const flow=s.phase==='sweep';
 const dirty=flow||s.phase==='rinse'||s.phase==='pour';
 const {x,y,marker}=eyeTrail[Math.min(s.step,eyeTrail.length-1)];
 const [irisX,irisY]=s.eyeLook??[49,60];
 const light=eyeLights[Math.min(s.step,eyeLights.length-1)];
 const [entryX,entryY]=eyeRoute[0];
 const pupil='<div class="eye-window">'+deco('eye-iris',irisX,irisY,16.8,'<i></i>')+
   (s.phase==='blinking'?'<span class="eye-lid"></span>':'')+'</div>';
 const grit=dirty?loop(eyeRoute.slice(1,-1),([px,py],i)=>flow&&marker>i?'':deco('eye-grit',px,py+2.8,i%2?2.6:3.2,'<i></i><i></i>')):'';
 const flowLine=flow?'<svg class="eye-flow" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
   '<polyline class="eye-guide" points="'+eyePoints.join(' ')+'"/><polyline class="guide-flow" pathLength="100" points="'+eyePoints.slice(s.step).join(' ')+'"/><polyline class="eye-current" points="'+wetEyePath(s.step)+'"/></svg>':'';
 const board=place('div','eye-board',50,43,90,png('eye-model')+pupil+grit+flowLine+
   (s.phase==='rinse'?hit(6,entryX,entryY,21,'Pour onto the edge of the practice model','eye-entry','pour'):'')+
   (s.phase==='pour'?asset('rinse-bottle',10,32,17,'eye-tilt')+
     '<svg class="eye-flow" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path class="eye-jet" d="M24 18 Q27 34 16.5 62" pathLength="100"/></svg>'+
     deco('eye-rinse-bead',24,18,4.5):'')+
   (flow?button('hit0','Slide the water along the lower lid or tap to move it forward',x,y,16,'eye-bead','<i></i>'):'')+
   (s.phase==='blink'?hit(7,50,61,30,'Make the model blink','eye-blink-target','blink'):'')+
   (s.phase==='track'&&s.step<eyeLights.length?button('hit8','Guide the eye to the little light',...light,16,'eye-light','<i></i>'):''));
 return deco('eye-table',50,70,96)+board+deco('eye-bottle-dock',26,81,29)+deco('eye-drain',78,62,30)+
    (s.phase==='rinse'?tool('rinse-bottle','Bring the rinse bottle to the corner',26,71,22,'eye-bottle'):'')+
    (!['rinse','pour'].includes(s.phase)?asset('rinse-bottle',26,71,22,'eye-bottle-rest'):'')+
    (s.phase==='runoff'?deco('eye-runoff',80,54,5)+deco('eye-ripple',78,62,24):'')+
    (s.finished?deco('eye-ready-glint',81,32,7,'<i></i><b></b>'):'');
}
function ear(s) {
 const stop=chimeStops[Math.min(s.step,chimeStops.length-1)];
 const ring=s.pulse===null?null:chimeStops[s.pulse];
 const open=s.phase==='open';
 return deco('exam-pad',42,50,70)+place('div','ear-board '+(s.pulse!==null?'turn-ear':''),45,49,52,png('ear')+
   (open?loop(earFluff,([x,y],i)=>s.done.has(i)?'':imageHit(i,'lint-'+i,x,y,27,'Lift the lint from the outside of the ear model','outer-lint lint-'+i)):''))+
   (open?deco('lint-dish',47,75,41)+loop(lintRest,([x,y],i)=>asset('lint-'+i,x,y,10,'lint-rest lint-rest-'+i+
     (s.done.has(i)?' has-lint':'')))+asset('bell',80,72,17,'sleeping-chime',true):'')+
   (s.phase==='listen'?tool('bell','Move the chime to the listening spot',...(ring||[74,72]),19,'listening-bell',true)+
     hit(4,...stop,21,'Ring the chime at this spot','','chime'):'')+
   (s.phase==='echo'||s.phase==='settled'?asset('bell',...ring,19,'resting-chime',true)+
     deco('sound-wave sound-travel wave-route-'+s.pulse,...ring,24):'')+
   (open?deco('muffled-wave',77,59,19):'');
}
export const noseMarks = [[45.8,55.8],[50.5,57.1],[55.1,55.8]];
export const noseWipeAmount = 6;
export const noseStations = { clean:[26,70], open:[53,74], used:[53,75], bin:[77,73] };
const nosePortraitWidth=75;
const nosePortraitY=43;
const wipeHeight=62;
const tissueAt = (x,y)=>[50+(x-50)*nosePortraitWidth/100,nosePortraitY+(y-50)*nosePortraitWidth/200];
function nose(s) {
 const wiping=s.phase==='wipe';
 const wrapping=s.phase==='wrap';
 const relieved=['wrap','fold','discard','drop','settled'].includes(s.phase);
 const tissueX=s.tissueX??50;
 const residue=i=>1-Math.min(1,(s.cover[i]||0)/noseWipeAmount);
 const marks=relieved?'':loop(noseMarks,([x,y],i)=>deco('nose-mark',x,y,i===1?4:4.6,
   '<i data-nose-mark="'+i+'" style="--residue:'+residue(i)+'"></i>'));
 const damp=deco('tissue-damp',50,35,64,loop(noseMarks,(_,i)=>
   '<i data-nose-damp="'+i+'" style="--residue:'+residue(i)+'"></i>'));
 const face=png('nose-sniff')+'<div class="nose-face-relieved'+(relieved?' showing':'')+'">'+png('snack-smile')+'</div>'+marks+
   (wiping||wrapping?button(wrapping?'hit3':'hit1',wrapping?'Fold the used tissue':'Wipe sideways under the nose, or tap to wipe a mark',
     tissueX,wipeHeight,31,'nose-tissue',png('tissue-folded')+damp+(wrapping?gesture('peel'):'')):'')+
   (wiping&&!Object.keys(s.cover).length?deco('nose-wipe-cue',50,74,22,gesture('wipe')):'');
 const portrait='<div class="nose-face">'+face+'</div>';
 return place('div','nose-portrait',50,nosePortraitY,nosePortraitWidth,portrait)+deco('nose-table',50,62,96)+
    deco('tissue-box',26,75,32,'<i></i><b></b>')+deco('care-bin nose-bin',77,77,22)+
    (s.phase==='work'?tool('tissue-folded','Pull a tissue from the box',...noseStations.clean,24,'tissue-from-box')+
      hit(0,...noseStations.open,24,'Put the clean tissue on the counter','','drop'):'')+
    (s.phase==='sheet'?sceneFlight('clean-sheet-flight',noseStations.open,20,png('tissue-folded'),s.tissueFrom):'')+
    (s.phase==='unfold'?button('hit2','Unfold the clean tissue',...noseStations.open,23,'counter-tissue',png('tissue-folded')+gesture('peel')):'')+
    (s.phase==='spread'?asset('tissue-folded',...noseStations.open,23,'counter-tissue spreading'):'')+
    (s.phase==='lift'?sceneFlight('tissue-lift',tissueAt(tissueX,wipeHeight),23.25,png('tissue-folded'),s.tissueFrom):'')+
    (s.phase==='fold'?sceneFlight('tissue-fold-flight',noseStations.used,20,png('tissue-folded')+png('tissue-used'),tissueAt(tissueX,wipeHeight)):'')+
    (s.phase==='discard'?tool('tissue-used','Put the used tissue in the bin',...noseStations.used,20,'used-tissue')+
      hit(5,...noseStations.bin,25,'Drop the tissue into the opening','bin-target','drop'):'')+
    (s.phase==='drop'?sceneFlight('tissue-dropping',noseStations.bin,20,png('tissue-used'),s.tissueFrom):'');
}
const heartbeatLines = {
  quick:'M2 24 H10 l4 3 5-14 5 19 5-8 H35 l4 3 5-14 5 19 5-8 H60 l4 3 5-14 5 19 5-8 H85 l4 3 5-14 5 19 5-8 H111',
  slow:'M2 24 H10 l4 3 5-14 5 19 5-8 H60 l4 3 5-14 5 19 5-8 H111',
};
function heartbeatCard(kind,active,complete) {
 const line=heartbeatLines[kind];
 const graph='<svg viewBox="0 0 113 44" aria-hidden="true"><path class="heartbeat-grid" d="M2 14 H111 M2 24 H111 M2 34 H111"/>'+
   '<path class="heartbeat-trace" d="'+line+'"/></svg>';
 return '<div class="heartbeat-card '+kind+(active?' measuring':'')+(complete?' recorded':'')+'" aria-hidden="true">'+
   (active||complete?png('heart')+graph:'<span class="heartbeat-awaiting"></span>')+'</div>';
}
function heart(s) {
 const seated=['resting','check','slow','settled'].includes(s.phase);
 const listening=s.phase==='listen'||s.phase==='check';
 const measuring=s.phase==='quick'||s.phase==='slow';
 const readyToSit=s.phase==='sit';
 const chestTarget=s.phase==='check'?2:0;
 const chest=deco('heartbeat-chest',59,38,16,
   (listening?'<i class="heartbeat-contact"></i>':'')+
   (measuring?png('stethoscope'):''));
 const runLegs=s.phase==='arrive'?'<span class="heart-run-leg left">'+png('patient-tall')+'</span><span class="heart-run-leg right">'+png('patient-tall')+'</span>':'';
 const patient=place('div','heart-patient '+(seated?'seated':'standing'),seated?67:39,0,35,
   '<div class="heart-body">'+png(seated?'patient-seated':'patient-tall')+runLegs+chest+'</div>'+
   (listening?hit(chestTarget,59,38,50,'Put the stethoscope against the chest','heart-target'):'')+
   (s.phase==='arrive'||s.phase==='listen'?'<div class="heart-puffs" aria-hidden="true"><i></i><i></i><i></i></div>':''));
 return deco('heart-floor-shadow',seated?67:39,73,32)+
   deco('heart-bench',69,65,49,'<i></i><b></b>')+
   (s.phase==='arrive'?deco('heart-steps',22,72,31,'<i></i><i></i><i></i>'):'')+
   patient+
   (readyToSit?hit(1,69,61,43,'Help the patient sit on the bench','heart-sit','sit'):'')+
   (listening?deco('heart-tool-hook',83,29,24)+tool('stethoscope','Take the stethoscope to the chest',83,32,24,'heart-tool'):'')+
   (s.phase==='arrive'||s.phase==='listen'?'':'<div class="heartbeat-record" aria-hidden="true">'+
     heartbeatCard('quick',s.phase==='quick',s.phase!=='quick')+heartbeatCard('slow',s.phase==='slow',s.phase==='settled')+'</div>');
}
function belly(s) {
 const {x,y}=sipTrail[s.step];
 const [inletX,inletY]=sipRoute[0];
 const level=poolLevels[s.part];
 const overlay='<svg class="sip-overlay" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+
    '<defs><clipPath id="sip-basin"><path d="M43 58 C44 63 47 63 52 61 C57 59 60 57 64 57 C71 57 74 63 73 69 C72 77 60 82 46 82 C35 82 26 79 26 73 C26 68 30 65 36 63 C40 62 41 60 43 58Z"/></clipPath></defs>'+
    (s.part?'<g clip-path="url(#sip-basin)"><path class="sip-pool '+(s.phase==='settle'?'rising':'')+'" style="--rise:'+(poolLevels[s.part-1]-level)+'px" d="M22 '+level+' Q30 '+(level-1.8)+' 41 '+level+' T60 '+level+' T80 '+level+' V87 H22Z"/></g>':'')+
    (s.phase==='work'?'<polyline class="sip-guide" points="'+sipLine+'"/><polyline class="guide-flow" pathLength="100" points="'+sipPoints.slice(s.step).join(' ')+'"/><polyline class="sip-current" points="'+filledSipPath(s.step)+'"/>':'')+
    (s.phase==='pour'?'<path class="sip-stream" d="M62 6 Q54 4 50 7" pathLength="100"/>':'')+'</svg>';
 const board=place('div','sip-board',47,43,82,png('sip-model')+overlay+
   (s.phase==='fill'?hit(6,inletX,inletY,24,'Tip the cup into the model','sip-inlet','pour'):'')+
   (s.phase==='pour'?asset('cup',76,4,29,'tipping-cup'):'')+
   (s.phase==='work'?button('hit0','Slide the drop down the channel or tap to move it forward',x,y,22,'sip-drop','<span></span>'):'')+
   (s.phase==='settle'?deco('sip-ripple',49,level,27)+deco('sip-splash',49,level,14,'<i></i><i></i><i></i>'):'')+
   deco('sip-score',50,91,34,loop([0,1,2],i=>'<i class="'+(s.part>i?'lit':'')+'"></i>')));
 return board+deco('sip-coaster',80,81,29)+
    (s.phase==='fill'?tool('cup','Carry the cup up to the inlet',80,75,24,'sip-cup'):'')+
    (s.phase==='park'?tool('cup-empty','Put the empty cup back on its coaster',27,78,24,'sip-cup')+
     hit(7,80,81,30,'Set the cup on the coaster','sip-park','drop'):'')+
    (s.finished?asset('cup-empty',80,75,24,'sip-cup-return'):'');
}
function leg(s) {
 return '<div class="foot-work '+(s.part===1?'other-foot':'')+'">'+
  (s.phase!=='work'?asset('sock-dry',55,55,73,'completed-sock '+(s.phase==='wiggle'?'wiggle-sock':'')) :
   '<div class="stocking picture-sock" style="--pull:'+s.pull+'">'+
    asset('sock-loose',55,55,73,'sock-layer sock-loose')+
    asset('sock-half',55,55,73,'sock-layer sock-half')+
    asset('sock-dry',55,55,73,'sock-layer sock-dry')+'</div>'+
    button('tool','Pull the visible cuff up over the heel',48,63,38,'cuff-hit')+hint(44,55,16))+
    (s.phase==='check'?hit(0,74,68,25,'Wiggle the toes inside the sock','toes-test','wiggle'):'')+
    '</div>'+deco('pair-count',50,83,22,[0,1].map(i=>'<i class="'+(s.part>i||s.finished?'lit':'')+'"></i>').join(''));
}
function foot(s) {
 const pose={work:'fit-sock',heel:'shoe-pose-toe',strap:'shoe-pose-heel',ready:'shoe-pose-strap',step:'shoe-pose-strap'}[s.phase];
 return '<div class="foot-work '+(s.part===1?'other-foot':'')+'">'+
   (['ready','step'].includes(s.phase)?deco('step-mat',52,79,53):'')+
   asset(pose,51,48,68,'aligned-foot '+(s.phase==='step'?'press-foot':''))+
    (s.phase==='work'?tool('shoe-tray','Slide the open shoe onto the socked foot',70,77,48,'shoe-loose')+hit(0,64,62,25,'Guide the shoe over the toes','shoe-seat','cover')+hint(69,70,12):'')+
    (s.phase==='heel'?hit(2,32,50,25,'Press the raised heel into the shoe','heel-press','press'):'')+
    (s.phase==='strap'?hit(1,55,50,25,'Fold the raised strap across the shoe','strap','strap'):'')+
    (s.phase==='ready'?hit(3,52,79,40,'Step onto the mat','step-target','step'):'')+
    '<div class="shoe-shadow"></div>'+
    '</div>'+deco('pair-count',50,85,22,[0,1].map(i=>'<i class="'+(s.part>i||s.finished?'lit':'')+'"></i>').join(''));
}
export const lensStations = { center:[50,44.56], rest:[77,66] };
const lensChrome='<i></i><b></b>';
const handLens='<span class="hand-lens-glass">'+lensChrome+'</span>';
function sleeve(s) {
 const looking=['work','collect','drop','park'].includes(s.phase);
 const seeds=loop(floatingSeeds,([x,y],i)=>s.done.has(i)||s.heldSeed?.id===i?'':
   !looking?deco('seed-shape',50+(x-50)/1.27,51+(y-51)/1.27,6,'<span></span>'):
   s.phase!=='work'?deco('seed-shape',x,y,8,'<span></span>'):
   button('hit'+i,'Lift the prickly seed',x,y,12,'pocket-seed seed-'+i,'<span></span>'));
 return place('div','seed-board'+(s.finished?' sleeve-relief':''),50,45,88,
   asset('forearm',50,51,96,'seed-sleeve')+
   (looking?'<div class="seed-optics" aria-hidden="true">'+asset('forearm',50,51,96,'seed-sleeve')+'</div>':'')+
   (looking&&s.phase!=='park'?deco('seed-lens',50,49,68,lensChrome):'')+seeds)+
   deco('seed-bowl',50,76,48,loop([...s.done],(_,i)=>'<i style="--chip:'+i+'"></i>'))+
   (s.phase==='lens'?button('tool','Pick up the magnifying glass',...lensStations.rest,21,'tool lens-tool',handLens)+
     hit(7,...lensStations.center,33,'Place the magnifying glass over the prickly seeds','','cover'):'')+
   (s.phase==='seating'?sceneFlight('lens-seat-flight',lensStations.center,59.84,handLens,s.lensFrom):'')+
   (s.phase==='collect'?button('tool','Carry the lifted seed to the bowl',s.heldSeed.x,s.heldSeed.y,13,'tool seed-in-hand','<span></span>')+
     hit(6,50,76,44,'Drop the seed into the bowl','seed-drop','drop'):'')+
   (s.phase==='drop'?sceneFlight('seed-flight',[36+s.done.size*5.76,74.8+(s.done.size%2)*.9],6,
     '<span></span>',s.seedFrom):'')+
   (['park','parking','settled'].includes(s.phase)?deco('lens-rest',...lensStations.rest,24):'')+
   (s.phase==='park'?button('tool','Pick up the magnifier to put it away',...lensStations.center,59.84,'tool lens-tool',handLens)+
     hit(8,...lensStations.rest,27,'Put the magnifying glass back on its mat','','drop'):'')+
   (s.phase==='parking'?sceneFlight('lens-park-flight'+(s.lensFrom[1]===lensStations.center[1]?' wide-lens':''),lensStations.rest,21,handLens,s.lensFrom):'')+
   (s.phase==='settled'?deco('lens-home',...lensStations.rest,21,handLens):'');
}
const airwayRoutes=[
 'M50 19 L50 37',
 'M50 37 C50 44 47 49 41 54',
 'M50 37 C50 44 53 49 59 54',
];
function airwayPicture(kind,view='0 0 100 100') {
 const paths=loop(airwayRoutes,route=>'<path d="'+route+'" pathLength="100"/>');
 return '<svg viewBox="'+view+'" class="airway-drawing '+kind+'" aria-hidden="true">'+paths+'</svg>';
}
function lungPicture(s) {
 const connected=!['work','connect'].includes(s.phase);
 const lungs=loop(fitting.lungs,({name,label,end,size},i)=>s.done.has(i)?
   asset(name,...end,size,'piece-fitted model-breathe lung-'+i):
   button('slot'+i,'Fit the '+label.toLowerCase(),...end,size,'piece-slot lung-slot lung-'+i+
     (s.selected===i?' selected':''),'<i></i>'));
 const loose=loop(fitting.lungs,({name,label,start},i)=>s.done.has(i)?'':
   button('piece'+i,'Pick up the '+label.toLowerCase(),...start,20,'loose-piece lung-loose'+
     (s.selected===i?' selected':''),png(name)));
 const bellows='<i></i><b></b><em></em>';
 const board=place('div','lung-board',50,39,85,png('lung-board')+lungs+
   airwayPicture(connected?'airway-fitted':'airway-recess')+
   (s.phase==='breathing'?airwayPicture('airway-flow'):'')+
   (s.phase==='connect'?hit(1,50,33,23,'Connect the airway to both lungs','airway-fit-target'):'')+
   (connected?(s.finished?deco('breathe-model',50,10,29,bellows):button('hit0',
     s.step?'Press the bellows for one more breath':'Press the bellows to send air into both lungs',
     50,10,29,'breathe-model '+(s.phase==='breathing'?'pumping':''),bellows+(s.phase==='test'?gesture('press'):''))):'')+
   (connected?deco('lung-breath-count',50,88,22,loop([0,1],i=>'<i class="'+(s.step>i?'lit':'')+'"></i>')):''));
 return deco('lung-tray',50,81,87)+board+loose+
    (s.phase==='connect'?button('tool','Pick up the airway piece',50,78,20,'tool airway-piece',
     airwayPicture('airway-loose','34 15 32 44')):'');
}
function cabinetPicture(s) {
 const pieces=fitting.cabinet;
 const destinations=loop(pieces,({name,label,end,size},i)=>s.done.has(i)?
   asset(name,...end,size,'piece-fitted'):
   button('slot'+i,'Place '+label+' here',...end,size,'piece-slot '+(s.selected===i?'selected':''),png(name)));
 const loose=loop(pieces,({name,label,start,size},i)=>s.done.has(i)?'':
   button('piece'+i,'Pick up '+label,...start,size,'loose-piece '+(s.selected===i?'selected':''),png(name)));
 return deco('tool-cabinet',50,45,89)+destinations+loose+
   (s.phase==='settled'?deco('cabinet-doors',50,45,89,'<i></i><b></b>'):'')+
   (s.phase==='close'?button('hit0','Close the cabinet when all tools are inside',50,68,22,'cabinet-latch','<span></span>'+gesture('press')):'');
}
export const snackFoods = ['apple','pear','carrot'];
export const snackPosition = index=>[25+25*index,73];
export const snackMouth = [50.5,61.5];
function snack(s) {
 const choosing=s.phase==='work'||s.phase==='offer';
 const pose=s.phase==='offer'||s.phase==='feed'||s.phase==='chew'&&s.chewOpen?'open':
   s.phase==='ready-chew'||s.phase==='chew'?'chew':'smile';
 const face='<div class="snack-expression" data-pose="'+pose+'">'+png('snack-smile')+
   png('snack-open')+png('snack-chew')+'</div>';
 const mouth=hit(0,...snackMouth,27,'Offer the selected bite','snack-mouth-hit',s.phase==='offer'?'bite':'');
 return place('div','snack-portrait',50,43,75,face+
   (choosing?(s.phase==='work'?mouth.replace('type="button"','type="button" tabindex="-1"'):mouth):'')+
   (s.phase==='ready-chew'?hit(1,...snackMouth,30,'Tap to chew the bite','snack-chew-hit','bite'):'')+
   (s.phase==='chew'&&s.chewOpen?asset('snack-'+snackFoods[s.selected],...snackMouth,9.6-s.step*2.4,'snack-nibble'):''))+
   deco('snack-table',50,63,96)+deco('snack-plate',50,74,87)+
   loop(snackFoods,(name,i)=>{
     if(s.done.has(i)||!choosing&&s.selected===i) return '';
     const [x,y]=snackPosition(i);
     const selected=s.selected===i?' snack-selected':'';
     return choosing?button('bite'+i,'Pick up the '+name+' bite',x,y,22,'snack-bite'+selected,png('snack-'+name)):
       asset('snack-'+name,x,y,20,'waiting-bite');
   })+
   (s.phase==='feed'?asset('snack-'+snackFoods[s.selected],...s.biteOrigin,20,'snack-fly'):'')+
   (s.finished?deco('snack-glint',77,46,10,'<i></i><b></b>'):'');
}
function knee(s) {
 const fittingSleeve=s.phase==='work';
 return deco('knee-shadow',52,83,36)+
   '<div class="knee-figure '+(s.finished?'knee-flex':'')+'">'+asset('knee-bare',46,51,68,'knee-leg')+
     (fittingSleeve?deco('knee-sore',50,43,18):deco('knee-band fitted-knee',50,43,26))+'</div>'+
   (s.phase==='work'?
    button('tool','Slide the soft sleeve onto the knee',79,70,27,'tool knee-tool','<span class="knee-band"></span>')+
    hit(0,50,43,29,'Rest the sleeve around the knee','','cover'):'')+
   (s.phase==='press'?loop([41,59],(x,i)=>s.done.has(i)?'':deco('knee-lip',x,43,9)+
     hit(i,x,43,16,'Smooth the loose edge of the knee sleeve','','press')):'')+
   (s.phase==='flex'&&!s.finished?hit(1,50,43,29,'Try bending the supported knee','','bend'):'');
}
const scenes={hair,hands,arm,mouth,eye,ear,nose,heart,belly,leg,foot,sleeve,
 lungs:lungPicture,cabinet:cabinetPicture,snack,knee};

export function scenePicture(id,s) {
 return '<div class="scene-caption" aria-hidden="true">'+(phases[id+'-'+s.phase]||info[id].word)+'</div>'+
   '<div class="close-up '+id+' phase-'+s.phase+(s.finished?' local-result':'')+'">'+scenes[id](s)+'</div>';
}
