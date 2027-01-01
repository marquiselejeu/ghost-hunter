const $=id=>document.getElementById(id);
const view=$('view'),video=$('cam');
let ctx=view.getContext('2d');
const D2R=Math.PI/180;
const rnd=(a,b)=>a+Math.random()*(b-a);
const any=L=>L[Math.random()*L.length|0];

/* =====================================================================
   SAUVEGARDE
   ===================================================================== */
const SAVE='chasseurs-esprits-v2',OLD='chasseurs-esprits-v1';
function fresh(){return{v:2,coins:0,energy:0,xp:0,jar:{},seen:{},caught:{},items:{},up:{aspi:0,bocal:0,radar:0},skin:'ecto',skins:{ecto:1},
  stats:{caps:0,earned:0,crafts:0,buys:0,used:0,missions:0,orders:0,best:{}},daily:null,troph:{},sound:true,newSeen:{},grade:0,
  own:{aspi:1},gear:{arme:'aspi',vision:null,lampe:null,g1:null,g2:null},missions:{},place:'',name:'',opts:{vib:true,ar:false,sens:1}}}
let S=fresh();
function save(){try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}}
function load(d){
  let o=d&&d.v===2?d:null;
  if(!o){try{o=JSON.parse(localStorage.getItem(SAVE)||'null')}catch(e){}}
  const f=fresh();
  if(o&&o.v===2){S=Object.assign(f,o);S.up=Object.assign(fresh().up,o.up);S.stats=Object.assign(fresh().stats,o.stats);S.stats.best=S.stats.best||{};S.newSeen=S.newSeen||{};
    for(const k of['own','gear','opts'])S[k]=Object.assign(fresh()[k],o[k])}
  else{
    S=f;let old=null;try{old=JSON.parse(localStorage.getItem(OLD)||'null')}catch(e){}
    if(old&&old.jar){S.coins=old.coins|0;S.energy=old.energy|0;S.jar=old.jar||{};S.seen=old.seen||{};for(const k in S.jar)S.caught[k]=S.jar[k];S.stats.caps=Object.values(S.jar).reduce((a,b)=>a+b,0)}
  }
  S.grade=gradeOf(S.xp);ensureDaily();checkTrophies(true);refreshAll();
}
const hot=window.claude?.hot;
hot?.snapshot?.(()=>S);

/* =====================================================================
   IMAGES OPTIONNELLES (img/ghosts/<id>.png, img/logo.png, img/ui/<nom>.png)
   ===================================================================== */
const IMG={};
function loadImg(key,src,cb){const i=new Image();i.onload=()=>{IMG[key]=i;cb&&cb(i)};i.src=src}
const ART=new Set(ART_LIST);
const artLoad=(key,src,cb)=>ART.has(src)&&loadImg(key,src,cb);
KEYS.forEach(k=>artLoad(k,`img/ghosts/${k}.png`));
GEAR_KEYS.forEach(k=>artLoad('gear-'+k,`img/gear/${k}.png`));
ITEM_KEYS.forEach(k=>artLoad('item-'+k,`img/gear/${k}.png`));
Object.keys(CLIENTS).forEach(k=>artLoad('client-'+k,`img/clients/${k}.png`));
PLACE_KEYS.forEach(k=>artLoad('decor-'+(k||'salon'),`img/decor/${k||'salon'}.jpg`));
// Image si elle existe, sinon emoji
const pic=(key,ic)=>IMG[key]?`<img src="${IMG[key].src}" alt="">`:ic;
loadImg('logo','img/logo.png');
document.querySelectorAll('[data-ic]').forEach(el=>artLoad('ui-'+el.dataset.ic,`img/ui/${el.dataset.ic}.png`,i=>{el.textContent='';el.appendChild(i.cloneNode())}));
GRADES.forEach((G,i)=>loadImg('grade'+i,`img/ui/grade${i}.png`,()=>refreshHub()));

/* =====================================================================
   AUDIO
   ===================================================================== */
let ac=null,suckOsc=null,suckGain=null,suckFilt=null;
function audio(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume?.()}catch(e){}}
const buzz=p=>{if(S.opts.vib)try{navigator.vibrate?.(p)}catch(e){}};
function tone(f,d,type='square',v=.06,when=0){
  if(!ac||!S.sound)return;const t=ac.currentTime+when,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02);
}
const click=()=>tone(1400+Math.random()*900,.012,'square',.04);
const jingle=()=>[523,659,784,1046].forEach((f,i)=>tone(f,.18,'triangle',.09,i*.08));
const fanfare=()=>[392,523,659,784,659,1046].forEach((f,i)=>tone(f,.22,'triangle',.1,i*.11));
const cash=()=>{tone(880,.1,'triangle',.08);tone(1320,.15,'triangle',.08,.08)};
const bubbles=()=>{for(let i=0;i<6;i++)tone(300+Math.random()*500,.08,'sine',.07,i*.07)};
const sad=()=>[400,340,280].forEach((f,i)=>tone(f,.25,'sawtooth',.05,i*.18));
function suckStart(){
  if(!ac||suckOsc||!S.sound)return;
  suckOsc=ac.createOscillator();suckGain=ac.createGain();suckFilt=ac.createBiquadFilter();
  suckOsc.type='sawtooth';suckOsc.frequency.value=70;suckFilt.type='lowpass';suckFilt.frequency.value=500;suckGain.gain.value=.05;
  suckOsc.connect(suckFilt).connect(suckGain).connect(ac.destination);suckOsc.start();
}
function suckStop(){if(suckOsc){try{suckGain.gain.setTargetAtTime(0,ac.currentTime,.05);suckOsc.stop(ac.currentTime+.2)}catch(e){}suckOsc=null}}

/* =====================================================================
   VECTEURS ET CAMÉRA
   ===================================================================== */
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dir=(yaw,el)=>[Math.sin(yaw*D2R)*Math.cos(el*D2R),Math.cos(yaw*D2R)*Math.cos(el*D2R),Math.sin(el*D2R)];

let W=0,H=0,DPR=1,F=600;
let cam={right:[1,0,0],up:[0,0,1],fwd:[0,1,0]};
let yaw=0,pitch=0,gyro=false,gyroTarget=null;
function resize(){
  DPR=Math.min(2,window.devicePixelRatio||1);W=innerWidth;H=innerHeight;
  view.width=W*DPR;view.height=H*DPR;ctx.setTransform(DPR,0,0,DPR,0,0);
  F=Math.max(W,H)/2/Math.tan(32*D2R);
}
addEventListener('resize',resize);resize();
function devBasis(a,b,g){
  a*=D2R;b*=D2R;g*=D2R;
  const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),cg=Math.cos(g),sg=Math.sin(g);
  const X=[ca*cg-sa*sb*sg,sa*cg+ca*sb*sg,-cb*sg],Y=[-sa*cb,ca*cb,sb],Z=[ca*sg+sa*sb*cg,sa*sg-ca*sb*cg,cb*cg];
  const th=((screen.orientation&&screen.orientation.angle)||window.orientation||0)*D2R,c=Math.cos(th),s=Math.sin(th);
  return{right:[c*X[0]+s*Y[0],c*X[1]+s*Y[1],c*X[2]+s*Y[2]],up:[-s*X[0]+c*Y[0],-s*X[1]+c*Y[1],-s*X[2]+c*Y[2]],fwd:[-Z[0],-Z[1],-Z[2]]};
}
function onOrient(e){if(e.alpha==null)return;gyro=true;gyroTarget=devBasis(e.alpha,e.beta,e.gamma)}
function updateCam(){
  if(gyro&&gyroTarget){
    const k=.35,L=(a,b)=>norm([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]);
    const fwd=L(cam.fwd,gyroTarget.fwd),up0=L(cam.up,gyroTarget.up);
    const right=norm(cross(fwd,up0)),up=cross(right,fwd);
    cam={right,up,fwd};
  }else{
    const fwd=dir(yaw,pitch),right=[Math.cos(yaw*D2R),-Math.sin(yaw*D2R),0];
    cam={right,up:cross(right,fwd),fwd};
  }
}
function project(d){const z=dot(d,cam.fwd);if(z<.05)return null;return{x:W/2+dot(d,cam.right)/z*F,y:H/2-dot(d,cam.up)/z*F,z}}
const camAz=()=>Math.atan2(cam.fwd[0],cam.fwd[1])/D2R;
const pxDeg=()=>F*Math.tan(D2R);

/* =====================================================================
   PARTIE EN COURS
   ===================================================================== */
let spirits=[],parts=[],shots=[],t=0,last=0,nextSpawn=1.5,holding=false,paused=true,camOn=false,target=null,inR=[],run=null,hintShown=false,shake=0;
let fx={};
const realNight=()=>{const h=new Date().getHours();return h>=20||h<6};
const unlocked=()=>KEYS.filter(k=>TYPES[k].g<=S.grade&&!TYPES[k].only);
const accent=()=>S.skin==='arc'?`hsl(${(t*120)%360},100%,65%)`:SKINS[S.skin].c;
// Équipement porté
const arme=()=>GEAR[S.gear.arme]||GEAR.aspi;
const vision=()=>GEAR[S.gear.vision]||null;
const lampe=()=>GEAR[S.gear.lampe]||null;
const has=g=>S.gear.g1===g||S.gear.g2===g;
const seesHidden=()=>!!(vision()?.ir||lampe()?.uv);
const useAR=()=>camOn&&(!run.place||run.ar);

// Esprits susceptibles d'apparaître, selon le lieu, l'heure, le grade et le matériel
function pool(){
  const night=run.dark||realNight();
  return unlocked().filter(k=>{const T=TYPES[k];
    return(!T.place||T.place===run.place)&&(!T.night||night)&&(!T.ir||seesHidden()||run.mode==='libre')&&(k!=='roi'||Math.random()<.5)});
}
const weight=k=>{const T=TYPES[k];return T.w8*(T.place?1.5:1)*(has('grigri')&&!['Commun','Peu commun'].includes(T.rar)?2:1)};
function draw1(L){let s=L.reduce((a,k)=>a+weight(k),0)*Math.random();for(const k of L){s-=weight(k);if(s<0)return k}return L[0]||'bob'}
const activeOf=k=>spirits.filter(s=>s.type===k&&s.caught<0&&!s.fled).length;
function pick(){
  const m=run.m;if(!m)return draw1(pool());
  const need=Object.keys(m.goal).filter(k=>k!=='any'&&m.goal[k]-(run.done[k]||0)-activeOf(k)>0);
  if(need.length&&(m.boss||Math.random()<.65))return any(need);
  const ban=(m.ban||[]).filter(k=>activeOf(k)<2);
  if(ban.length&&Math.random()<.25)return any(ban);
  const L=pool().filter(k=>!(m.ban||[]).includes(k)&&k!=='roi'&&!(k in m.goal));
  return draw1(L.length?L:['bob']);
}

function spawn(force){
  const first=!force&&S.stats.caps===0&&!spirits.length&&run.caps===0&&!run.m;
  const type=force||(first?'bob':pick()),T=TYPES[type],az=camAz(),M=run.M;
  const rel=first?18:type==='poltergros'?rnd(-30,30):run.m?rnd(-120,120):rnd(-150,150);
  const life=type==='poltergros'?999:rnd(M.life[0],M.life[1])-(run.mode==='invasion'?Math.min(6,run.wave*.6):0);
  spirits.push({type,yaw:az+rel,el:rnd(T.el[0],T.el[1]),ph:Math.random()*10,age:0,life,
    drift:(Math.random()-.5)*T.spd*.6,catch:0,caught:-1,glitch:0,nextTp:rnd(3,7),sayT:rnd(2,8),say:null,
    dirc:Math.random()<.5?-1:1,turnT:rnd(2,4),poseT:rnd(2,5),pose:0,throwT:5,vis:1});
  if(run.mode==='invasion')return;
  const side=Math.abs(rel)<35?'juste devant toi':Math.abs(rel)>120?'derrière toi':rel>0?'sur ta droite':'sur ta gauche';
  if(type==='roi')toast('Fanfare spectrale !','Sa Majesté Drap Ier daigne apparaître '+side+'.','gold');
  else if(type==='poltergros'){toast('🏺 CRAAAC !','Le Poltergros arrive avec toute la vaisselle.','gold');shake=.8;sad()}
  else if(T.ir)toast('Le radar capte quelqu’un…',seesHidden()?'Mais tes yeux ne voient rien. Sors la vision spéciale !':'Mais tu ne vois personne. Il faudrait de l’infrarouge.');
  else if(type==='timide')toast('Le détecteur grésille…','Quelque chose de très discret.');
  else if(!run.m||spirits.length<2)toast(`Un esprit rôde ${side}.`);
}
const inReticleR=()=>Math.min(W,H)*.15*arme().r;
const missionTime=m=>m.time+(has('talkie')?25:0);

function startRun(mode,m){
  const M=m?Object.assign({},MODES.mission,{name:m.title,ic:PLACES[m.place].ic,time:missionTime(m),go:goalText(m)}):MODES[mode];
  run={mode,m:m||null,M,t:0,score:0,caps:0,xp:0,lives:3+(has('gilet')?1:0),wave:0,waveDone:0,toSpawn:0,spawnT:0,recent:[],roiT:0,promo:0,used:0,end:false,lost:false,info:'',
    done:{any:0},wrong:0,missed:0,penalty:0,won:false,place:m?m.place:S.place,ar:m?S.opts.ar:false,dark:m?!!m.dark:mode==='panne',heat:0,jam:false,cd:0,stun:0,ir:false,irB:1};
  run.maxLives=run.lives;run.maxWrong=3+(has('gilet')?1:0);
  fx={lure:0,glasses:0,slow:0,spray:0,turbo:0,trap:0};
  spirits=[];parts=[];shots=[];target=null;inR=[];holding=false;shake=0;nextSpawn=mode==='libre'?1.5:1;
  if(run.dark&&lampe()&&useAR())setTorch(true);
  show(null);$('hud').hidden=false;$('suck').hidden=false;paused=false;
  $('suckTx').textContent=arme().btn;
  renderItems();renderTools();refreshHud();
  toastQ=[];toastOn=false;toast(M.ic+' '+M.name,M.go);
  if(run.dark&&!lampe())toast('Tu n’as pas de lampe…','L’écran du téléphone fera l’affaire. À peu près.');
  if(!camOn&&!hintShown){hintShown=true;setTimeout(()=>run&&toast(gyro?'Décor dessiné : pas de caméra ici.':'Mode démo : pas de caméra ici.',gyro?'Tourne-toi pour regarder autour.':'Glisse le doigt (ou les flèches) pour regarder autour.'),2600)}
}
function endRun(){
  if(!run)return;
  const r=run,M=r.M;run=null;paused=true;release();spirits=[];parts=[];shots=[];setTorch(false);
  $('hud').hidden=true;$('suck').hidden=true;$('items').hidden=true;$('tools').hidden=true;$('fx').innerHTML='';$('goals').innerHTML='';
  clearToasts();
  if(r.m)return endMission(r);
  const bonus=r.mode==='libre'?0:Math.round(r.score/4);S.coins+=bonus;
  const val=r.mode==='invasion'?r.waveDone:r.score,old=S.stats.best[r.mode]||0,rec=r.mode!=='libre'&&val>old&&val>0;
  if(rec)S.stats.best[r.mode]=val;
  ev('modeEnd',{mode:r.mode,score:r.score,wave:r.waveDone});
  save();
  // Écran de résultats
  const titles={libre:'Fin de balade',chrono:'Temps écoulé !',invasion:r.lost?'Submergé·e !':'Retraite stratégique',panne:'Le courant revient'};
  $('rTitle').textContent=titles[r.mode];
  $('rScore').textContent=r.mode==='invasion'?`${r.waveDone} vague${r.waveDone>1?'s':''}`:r.mode==='libre'?`${r.caps} esprit${r.caps>1?'s':''}`:`${r.score} pts`;
  $('rRec').textContent=rec?'🏅 Nouveau record !':r.mode==='libre'?'':`Record : ${S.stats.best[r.mode]||0} ${M.unit}`;
  $('rStats').innerHTML=`<div><b>${r.caps}</b>captures</div><div><b>+${r.xp}</b>XP</div><div><b>+${bonus}</b>crédits bonus</div>`;
  $('rPromo').innerHTML=promoHtml(r.promo);
  $('rLine').textContent=comment(r);
  $('againBtn').textContent='Rejouer';
  $('againBtn').onclick=()=>{audio();startRun(r.mode)};
  resultSell();show('results');
  if(rec||r.promo)fanfare();else if(r.lost)sad();else jingle();
}
const promoHtml=g=>g?`<div class="promo"><b>${GRADES[g].ic} PROMOTION !</b><br>Tu es maintenant ${GRADES[g].n}.<br><small>${unlockText(g)}</small></div>`:'';
function resultSell(){
  const v=jarValue();
  $('rSell').innerHTML=v?`<button class="buy" id="rSellBtn">Vendre tout le bocal (+${v} 💰)</button>`:'';
  if(v)$('rSellBtn').onclick=()=>{sellAll();$('rSell').innerHTML=`<span class="chip">💰 ${S.coins} crédits</span>`};
}
function endMission(r){
  const m=r.m,win=r.won,left=Math.max(0,1-(r.t+r.penalty)/r.M.time);
  let stars=0,coins=0,xp=0,firstWin=false,lines=[];
  if(win){
    stars=1+(left>=.35?1:0)+(r.wrong===0&&r.missed===0?1:0);
    S.stats.missions++;
    if(m.contract){const c=S.daily.contracts[m.idx];if(c&&c.id===m.id)c.done=true;coins=m.rw+25*(stars-1);xp=m.xp}
    else{
      const old=S.missions[m.id]||0;firstWin=!old;
      coins=firstWin?m.rw:Math.round(m.rw*.35);xp=firstWin?m.xp:Math.round(m.xp*.35);
      if(stars>old){coins+=50*(stars-old);S.missions[m.id]=stars}
      if(firstWin&&m.gift)for(const k in m.gift){S.items[k]=(S.items[k]||0)+m.gift[k];lines.push(`${ITEMS[k].ic} ${ITEMS[k].name} × ${m.gift[k]}`)}
      if(firstWin&&PLACES[m.place].from===m.id)lines.push(`${PLACES[m.place].ic} Nouvelle destination pour tes chasses : ${PLACES[m.place].name}`);
    }
    S.coins+=coins;const g0=S.grade;addXp(xp);if(S.grade>g0)r.promo=S.grade;ev('mission');
  }
  save();
  $('rTitle').textContent=win?'Mission réussie !':'Mission ratée';
  $('rScore').innerHTML=win?`<span class="stars">${'★'.repeat(stars)}<i>${'★'.repeat(3-stars)}</i></span>`:'💨';
  $('rRec').innerHTML=win?`<small>★ réussie · ★ avec 35 % du temps restant · ★ sans erreur ni fuite de cible</small>`:'';
  $('rStats').innerHTML=`<div><b>${r.caps}</b>captures</div><div><b>+${r.xp+xp}</b>XP</div><div><b>+${coins}</b>crédits</div>`;
  $('rPromo').innerHTML=(lines.length?`<div class="promo">${lines.join('<br>')}</div>`:'')+promoHtml(r.promo);
  $('rLine').textContent=win?m.win:r.wrong>=r.maxWrong?'Trop d’erreurs sur la personne. Le client te fixe en silence.':r.quit?'Tu as filé par la fenêtre. Le client n’a rien vu, mais il se doute.':'Temps écoulé. Le client a dit « c’est pas grave », mais avec une voix bizarre.';
  const again=!(win&&m.contract);
  $('againBtn').textContent=again?(win?'Rejouer':'Réessayer'):'Autres missions';
  $('againBtn').onclick=()=>{audio();again?startRun('mission',m):open('missions')};
  resultSell();show('results');
  if(win)fanfare();else sad();
}
function comment(r){
  const s=r.score,c=r.caps;
  if(r.mode==='libre')return c?`${c} esprit${c>1?'s':''} de plus dans le bocal. Belle promenade !`:'Tu n’as rien attrapé, mais tu as pris l’air. C’est déjà ça.';
  if(r.mode==='invasion'){const w=r.waveDone;return w<2?'Ils étaient trop nombreux. Ou toi pas assez.':w<5?'Belle résistance ! La maison est encore à toi… en partie.':'Les chasseurs professionnels t’appellent pour des conseils.'}
  const k=r.mode==='panne'?2:1;
  return s<100*k?'Tu as surtout aspiré de la poussière.':s<300*k?'Honnête. Mamie est fière, mais elle ne le dira pas.':s<600*k?'Impressionnant ! Les esprits parlent de toi dans les greniers.':'Légendaire. Le syndicat des fantômes a déposé un préavis de grève.';
}
const isGoal=k=>!!run?.m&&!(run.m.ban||[]).includes(k)&&((run.m.goal[k]||0)>(run.done[k]||0));
const isBad=k=>!!run?.m&&((run.m.ban||[]).includes(k)||(!!run.m.only&&!(k in run.m.goal)));
function onEscape(s){
  const T=TYPES[s.type];
  if(run.mode==='invasion'){
    run.lives--;buzz(150);tone(180,.3,'sawtooth',.06);
    if(run.lives<=0){run.lost=true;run.end=true;toast('La maison est tombée…',`${T.name} a ouvert la porte à tout le monde.`)}
    else toast(`${T.name} s’est échappé·e !`,`Encore ${run.lives} fuite${run.lives>1?'s':''} et c’est perdu.`);
  }else if(run.m){if(isGoal(s.type)){run.missed++;toast(`${T.name} s’est fait la malle.`,'C’était une cible ! Un autre va arriver.')}}
  else toast(`${T.name} s’est fait la malle.`,any(['Il reviendra. Ou pas.','Il avait un rendez-vous.','Trop lent·e !','Il a dit « à plus » sans se retourner.']));
}
function useItem(k){
  if(!run||!(S.items[k]>0))return;
  const I=ITEMS[k];
  if(k==='trap'&&fx.trap)return toast('Un piège est déjà armé.');
  if(k==='bait'&&run.m)return toast('Pas pendant une mission.','Sa Majesté refuse de partager l’affiche.');
  S.items[k]--;S.stats.used++;run.used++;
  if(I.dur)fx[k]=(fx[k]||0)+I.dur;
  if(k==='trap'){fx.trap=1;toast('🪤 Piège armé !','Le prochain esprit dans le viseur va avoir une surprise.')}
  else if(k==='bait'){run.roiT=2.5;toast('🎂 Appât royal posé…','On entend des trompettes au loin.','gold')}
  else toast(`${I.ic} ${I.name} activé·e !`,I.desc);
  tone(660,.12,'triangle',.08);tone(990,.12,'triangle',.08,.08);
  ev('item');save();renderItems();
}

// Un tir (ventouse, filet) : l'effet est immédiat, le projectile n'est qu'un dessin
function fire(){
  const A=arme();run.cd=A.cd;shots.push({l:0,net:!!A.multi,hit:inR.length>0});
  tone(A.multi?160:320,.09,'square',.09);tone(A.multi?90:140,.14,'sine',.12,.03);
  const k=A.dmg*(1+.25*S.up.aspi)*(fx.turbo>0?2:1);
  for(const s of A.multi?inR.slice():target?[target]:[])suckOn(s,k/TYPES[s.type].cap);
}
function suckOn(s,k){
  s.catch+=k;
  if(s.type==='baron'&&!s.dodged&&s.catch>=.5&&s.catch<1){s.dodged=true;s.hold=3;s.yaw+=(Math.random()<.5?-1:1)*rnd(25,38);s.say={txt:'Esquive !',l:1.5};tone(900,.1,'triangle',.06)}
  if(s.type==='poltergros'&&!s.dodged&&s.catch>=.5&&s.catch<1){s.dodged=true;s.hold=4;s.yaw+=(Math.random()<.5?-1:1)*rnd(35,55);s.say={txt:'MÊME PAS MAL',l:2};shake=.6}
  if(s.catch>=1&&s.caught<0)capture(s);
}

function step(dt){
  if(!run)return;
  if(run.end){endRun();return}
  t+=dt;run.t+=dt;shake=Math.max(0,shake-dt);run.cd=Math.max(0,run.cd-dt);run.stun=Math.max(0,run.stun-dt);
  for(const k in fx)if(k!=='trap'&&fx[k]>0)fx[k]=Math.max(0,fx[k]-dt);
  const M=run.M,A=arme();
  if(M.time&&!run.won&&run.t+run.penalty>=M.time)run.end=true;
  // Batterie infrarouge
  const V=vision();
  if(V?.ir){
    if(run.ir){run.irB-=dt/V.ir;if(run.irB<=0){run.irB=0;run.ir=false;tone(300,.2,'sine',.06);renderTools();toast('Batterie infrarouge à plat.','Elle se recharge toute seule. Comme toi, le dimanche.')}}
    else run.irB=Math.min(1,run.irB+dt/18);
  }
  // Surchauffe
  const heating=holding&&A.heat&&!run.jam;
  run.heat=Math.max(0,Math.min(1,run.heat+(heating?A.heat:-.38)*dt));
  if(heating&&run.heat>=1){run.jam=true;suckStop();buzz(120);tone(140,.4,'sawtooth',.07);toast('🔥 Surchauffe !','Lâche le bouton et souffle dessus. Ça n’aide pas, mais ça occupe.')}
  if(run.jam&&run.heat<.25){run.jam=false;tone(880,.1,'triangle',.07);if(holding&&A.kind==='suck')suckStart()}

  const alive=s=>s.caught<0&&!s.fled;
  const active=spirits.filter(alive).length;
  if(run.mode==='invasion'){
    if(!spirits.length&&run.toSpawn===0){
      if(run.wave>0){run.waveDone=run.wave;S.coins+=10*run.wave}
      run.wave++;run.toSpawn=run.wave+2;run.spawnT=2;
      toast(`🚨 Vague ${run.wave} !`,run.wave===1?'Ils arrivent de partout. Tourne-toi !':`${run.toSpawn} esprits en approche.`);
      tone(520,.15,'square',.06);tone(390,.25,'square',.06,.15);
    }
    run.spawnT-=dt;if(run.toSpawn>0&&run.spawnT<=0){spawn();run.toSpawn--;run.spawnT=rnd(.8,1.6)}
  }else{
    nextSpawn-=dt;const lure=fx.lure>0;
    if(nextSpawn<=0&&active<M.max+(lure?2:0)){
      // En mission, on garde toujours de la place pour une cible
      const k=pick(),decoys=run.m?spirits.filter(s=>alive(s)&&!isGoal(s.type)).length:0;
      if(!run.m||isGoal(k)||decoys<(run.m.goal.any?5:run.m.boss?1:3))spawn(k==='bob'&&!run.m&&S.stats.caps===0?null:k);
      nextSpawn=rnd(M.spawn[0],M.spawn[1])*(lure?.45:1);
    }
  }
  if(run.roiT>0){run.roiT-=dt;if(run.roiT<=0)spawn('roi')}

  const R=inReticleR(),power=(A.pow||1)*(1+.25*S.up.aspi)*(fx.turbo>0?2:1),slowK=fx.slow>0?.4:1,calm=has('semelles');
  const working=holding&&!run.jam&&run.stun<=0,prevR=inR;
  target=null;inR=[];let best=1e9,nearest=180;
  for(const s of spirits){
    const T=TYPES[s.type],big=T.cap>=4;
    if(s.caught>=0){s.caught+=dt;continue}
    if(!(fx.spray>0)||s.fled)s.age+=dt;
    if(!s.fled&&s.age>=s.life){s.fled=true;onEscape(s)}
    const sucked=working&&s.catch>0&&prevR.includes(s),tug=sucked?(big?2.2:1.7):1,sp=T.spd*slowK;
    let dy=sp*Math.sin(t*T.w+s.ph)+s.drift*slowK,de=sp*.45*Math.cos(t*T.w*1.3+s.ph*2);
    if(s.type==='comptable'||s.type==='controleur'||s.type==='caddie'){s.turnT-=dt*slowK;if(s.turnT<0){s.dirc*=-1;s.turnT=s.type==='caddie'?rnd(1.6,3):rnd(3,6);if(s.type==='caddie')s.say={txt:'BONG',l:.8}}dy=s.dirc*sp;de=s.type==='caddie'?Math.sin(t*18)*2:0}
    if(s.type==='bebe')de=Math.cos(t*5+s.ph)*sp*2.4;
    if(s.type==='moustique'){dy=sp*(Math.sin(t*3.1+s.ph)+.7*Math.sin(t*7.3+s.ph*3));de=sp*.7*Math.cos(t*4.7+s.ph*2)}
    if(s.type==='somnambule'){dy=s.dirc*sp;de=Math.sin(t*.8+s.ph)*2;if(s.catch>.35&&!s.awake){s.awake=true;s.say={txt:'HEIN ?!',l:1.5}}if(s.awake){dy*=3.2;de+=Math.sin(t*9)*6}}
    if(s.type==='croque'){const c=Math.sin(t*.75*slowK+s.ph);s.vis=Math.max(.06,Math.min(1,(c+.55)*3));if(s.vis<.1&&!s.under){s.under=true;s.yaw+=rnd(-22,22)}if(s.vis>.5)s.under=false}
    if(s.type==='lulu')s.vis=.35+.65*Math.max(0,Math.sin(t*2.2+s.ph));
    if(s.type==='selfie'){s.poseT-=dt;if(s.poseT<0){s.pose=1.8;s.poseT=rnd(5,8);s.say={txt:'Clic !',l:1.4}}if(s.pose>0){s.pose-=dt;dy=0;de=0}}
    if(s.type==='poltergros'){s.throwT-=dt*slowK;if(s.throwT<0){s.throwT=rnd(5,8);s.say={txt:any(T.says),l:1.6};shots.push({l:0,thrown:true,from:s,ic:any(['🏺','🫖','🍽️','🪑','🥄'])});const r0=run;setTimeout(()=>{if(run===r0&&!paused){run.stun=.9;shake=.5;buzz([60,40,60]);tone(120,.25,'sawtooth',.1);tone(2200,.15,'square',.05)}},550)}}
    if(s.fled){dy=s.drift*3+8;de=10}
    s.yaw+=dy*dt*tug;s.el+=de*dt*tug;
    if(!s.fled){if(s.el<T.el[0]-4)s.el+=(T.el[0]-4-s.el)*dt;if(s.el>T.el[1]+4)s.el-=(s.el-T.el[1]-4)*dt}
    if(s.type==='wifi'){s.nextTp-=dt*slowK;s.glitch=Math.max(0,s.glitch-dt);if(s.nextTp<0){s.yaw+=(Math.random()<.5?-1:1)*rnd(15,35);s.glitch=.5;s.nextTp=rnd(4,8)}}
    if(sucked){const k=big?2:1;s.yaw+=(Math.random()-.5)*20*dt*k;s.el+=(Math.random()-.5)*14*dt*k}
    s.sayT-=dt;if(s.sayT<0){s.sayT=rnd(7,16);s.say={txt:any(T.says),l:2.2}}if(s.say)s.say.l-=dt;
    if(s.hold>0)s.hold-=dt;
    const d=dir(s.yaw,s.el);
    if(!s.fled)nearest=Math.min(nearest,Math.acos(Math.max(-1,Math.min(1,dot(d,cam.fwd))))/D2R);
    const p=project(d);s.p=p;
    if(p){
      const r=T.size*pxDeg()/2.7,dist=Math.hypot(p.x-W/2,p.y-H/2);
      s.r=r;s.shy=dist<Math.min(W,H)*.24;s.dist=dist;
      if(s.type==='timide'&&s.shy&&!holding&&!calm)s.yaw+=Math.sign(dot(d,cam.right)||1)*6*dt*slowK;
      if(s.type==='raleur'&&s.shy&&!sucked&&!calm){s.yaw+=Math.sign(dot(d,cam.right)||1)*10*dt*slowK;if(!s.say||s.say.l<=0)s.say={txt:'Pfff',l:1}}
      if(!s.fled&&s.vis>.15&&dist<R+r*.4){inR.push(s);if(dist<best){best=dist;target=s}}
    }
  }
  const decay=A.kind==='shot'?.1:.45;
  for(const s of spirits)if((!inR.includes(s)||!working)&&!(s.hold>0))s.catch=Math.max(0,s.catch-(s.type==='poltergros'?.05:decay)*dt);
  if(fx.trap&&target&&!isBad(target.type)){
    fx.trap=0;toast('Clac ! Le piège s’est refermé.');tone(200,.08,'square',.1);suckOn(target,target.type==='poltergros'?.15:target.type==='roi'?.5:1);
  }
  if(working&&A.kind==='shot'){if(run.cd<=0)fire()}
  else if(working&&target){
    const L=A.multi?inR:[target];
    for(const s of L){if(s.caught>=0)continue;
      if(Math.random()<.6)parts.push({x:s.p.x+(Math.random()-.5)*s.r*2,y:s.p.y+(Math.random()-.5)*s.r*2,l:1});
      suckOn(s,dt/TYPES[s.type].cap*power)}
    if(suckOsc){suckOsc.frequency.value=70+target.catch*140;suckFilt.frequency.value=500+target.catch*1500}
  }
  if(target&&target.caught>=0)target=null;
  spirits=spirits.filter(s=>(s.caught<0&&s.age<s.life+2)||(s.caught>=0&&s.caught<.7));
  parts.forEach(q=>{q.x+=(W/2-q.x)*dt*6;q.y+=(H/2-q.y)*dt*6;q.l-=dt*2});parts=parts.filter(q=>q.l>0);
  shots.forEach(q=>q.l+=dt*(q.thrown?1.8:4));shots=shots.filter(q=>q.l<1);
  const rate=nearest<70?2+(70-nearest)/70*20:.4;
  if(Math.random()<rate*dt)click();
  if(run.m&&!run.won&&Object.keys(run.m.goal).every(k=>(run.done[k]||0)>=run.m.goal[k])){run.won=true;run.end=false;run.winAt=run.t}
  if(run.won&&run.t>run.winAt+1.1){run.t=run.winAt;run.end=true}
  updateRunInfo();
}
function capture(s){
  if(!s.p)return;
  s.caught=0;s.cx=s.p.x;s.cy=s.p.y;
  const k=s.type,T=TYPES[k],mult=run.dark?2:1;
  if(isBad(k)){
    run.wrong++;buzz(200);sad();
    if(run.m.only){run.penalty+=10;toast(`⛔ ${T.name} n’était pas sur la liste !`,'−10 secondes. Tu le relâches discrètement.')}
    else if(run.wrong>=run.maxWrong){run.end=true;toast(`⛔ Encore ${T.name} !`,'Le client te raccompagne à la porte.')}
    else toast(`⛔ Pas touche à ${T.name} !`,`Relâché·e. Encore ${run.maxWrong-run.wrong} erreur${run.maxWrong-run.wrong>1?'s':''} et c’est fichu.`);
    return;
  }
  if(run.m){run.done.any++;if(k in run.m.goal)run.done[k]=(run.done[k]||0)+1}
  let sub=T.line;
  if(jarTotal()>=jarCap()){const e=Math.round(T.val/2);S.energy+=e;sub=`Bocal plein ! Recyclé d’office : +${e} énergie.`}
  else S.jar[k]=(S.jar[k]||0)+1;
  S.caught[k]=(S.caught[k]||0)+1;S.stats.caps++;
  const isNew=!S.seen[k];S.seen[k]=1;if(isNew)S.newSeen[k]=1;
  run.score+=T.val*mult;run.caps++;run.xp+=T.val*mult;
  addXp(T.val*mult);
  jingle();buzz([40,30,80]);
  toast(`${isNew?'✨ Nouveau ! ':''}${T.name} capturé·e (+${T.val*mult})`,isNew?'Ajouté·e à la Spectropédie. '+sub:sub,isNew||T.cap>=4?'gold':'');
  ev('capture',{type:k});
  run.recent=run.recent.filter(x=>run.t-x<25);run.recent.push(run.t);
  if(run.recent.length>=3){run.recent=[];ev('combo')}
  refreshHud();
}
function addXp(n){
  const g0=S.grade;S.xp+=n;S.grade=gradeOf(S.xp);
  if(S.grade>g0){
    const rw=100*S.grade;S.coins+=rw;if(run)run.promo=S.grade;
    setTimeout(()=>{toast(`${GRADES[S.grade].ic} PROMOTION : ${GRADES[S.grade].n} !`,`+${rw} crédits. ${unlockText(S.grade)}`,'gold');fanfare()},1200);
  }
  save();
}
function unlockText(g){
  const L=[];
  KEYS.filter(k=>TYPES[k].g===g).forEach(k=>L.push('nouvel esprit'));
  const m=Object.values(MODES).filter(M=>M.g===g).map(M=>`mode ${M.name}`);
  const it=ITEM_KEYS.filter(k=>ITEMS[k].g===g&&g>0).map(k=>ITEMS[k].name);
  const n=L.length,ge=GEAR_KEYS.filter(k=>GEAR[k].g===g&&g>0).length,mi=MISSIONS.filter(q=>q.g===g&&g>0).length;
  const parts=[...m,...it.map(x=>`recette ${x}`)];if(mi)parts.push(`${mi} mission${mi>1?'s':''}`);if(ge)parts.push(`${ge} équipement${ge>1?'s':''} en boutique`);if(n)parts.push(n>1?`${n} nouveaux esprits`:'un nouvel esprit');
  return parts.length?'Débloqué : '+parts.join(', ')+'.':GRADES[g].txt;
}
function updateRunInfo(){
  const r=run,M=r.M,fmt=s=>`${s/60|0}:${String(s%60|0).padStart(2,'0')}`,left=Math.max(0,(M.time||0)-r.t-r.penalty);
  let s='';
  if(r.won)s='Gagné !';
  else if(r.m)s=fmt(left);
  else if(r.mode==='libre')s=`${r.caps} capture${r.caps>1?'s':''}`;
  else if(r.mode==='invasion')s=`${'❤️'.repeat(Math.max(0,r.lives))}${'🖤'.repeat(r.maxLives-Math.max(0,r.lives))} V.${r.wave}`;
  else s=`${fmt(left)} · ${r.score} pts`;
  if(s!==r.info){r.info=s;$('runInfo').textContent=s;$('runInfo').classList.toggle('hurry',!!M.time&&left<15&&!r.won)}
  if(r.m){
    const g=goalChips(r.m,r.done)+(r.m.ban?`<span class="no">⛔ ${r.m.ban.map(k=>TYPES[k].name).join(', ')}${r.wrong?` (${r.wrong}/${r.maxWrong})`:''}</span>`:'')+(r.m.only?'<span class="no">⛔ Rien d’autre</span>':'');
    if(g!==r.gh){r.gh=g;$('goals').innerHTML=g}
  }
  const L=[];
  for(const k of['lure','glasses','slow','spray','turbo'])if(fx[k]>0)L.push(`${ITEMS[k].ic} ${Math.ceil(fx[k])} s`);
  if(fx.trap)L.push('🪤 armé');if(r.jam)L.push('🔥 surchauffe');if(r.stun>0)L.push('💫 sonné');
  const h=L.map(x=>`<span>${x}</span>`).join('');
  if(h!==r.fxh){r.fxh=h;$('fx').innerHTML=h}
  const ib=$('irBtn');if(ib)ib.style.setProperty('--b',Math.round(r.irB*100)+'%');
  $('suck').style.setProperty('--h',Math.round((arme().kind==='shot'?(arme().cd?1-r.cd/arme().cd:0):r.heat)*100)+'%');
}

/* =====================================================================
   RENDU
   ===================================================================== */
function bubble(x,y,txt,a){
  ctx.save();ctx.globalAlpha=a;ctx.font='600 13px Fredoka, sans-serif';
  const w=ctx.measureText(txt).width+16;
  ctx.fillStyle='rgba(255,255,255,.93)';ctx.beginPath();ctx.roundRect(x-w/2,y-26,w,22,10);ctx.fill();
  ctx.beginPath();ctx.moveTo(x-5,y-5);ctx.lineTo(x+5,y-5);ctx.lineTo(x,y+2);ctx.fill();
  ctx.fillStyle='#1a1430';ctx.textAlign='center';ctx.fillText(txt,x,y-10);ctx.restore();
}
function render(){
  const ar=run&&useAR(),place=run?run.place:S.place||(S.missions.manoir1?'manoir':'');
  ctx.save();
  if(shake>0)ctx.translate((Math.random()-.5)*26*shake,(Math.random()-.5)*26*shake);
  if(ar){ctx.clearRect(-40,-40,W+80,H+80);if(run.place){ctx.globalAlpha=.88;drawProps(PLACES[run.place]);ctx.globalAlpha=1}}
  else drawRoom(place);
  ctx.fillStyle=run?.ir?'rgba(30,10,120,.5)':`rgba(${PLACES[place].tint||'60,255,160,.05'})`;ctx.fillRect(-40,-40,W+80,H+80);
  for(let y=(t*40)%4;y<H;y+=4){ctx.fillStyle='rgba(0,0,0,.06)';ctx.fillRect(0,y,W,1)}
  if(!run){ctx.restore();return}
  const acc=accent();
  const darkR=run.dark?Math.min(W,H)*.15*((lampe()?.l||1.5)+Math.sin(t*23)*.03+(Math.random()<.02?-.2:0)):0;
  const minA=Math.max(fx.glasses>0?.85:0,vision()?.min||0),uv=lampe()?.uv;
  const list=spirits.filter(s=>s.p||s.caught>=0).sort((a,b)=>(a.p?.z||1)-(b.p?.z||1));
  for(const s of list){
    const T=TYPES[s.type];
    if(s.caught>=0){const k=s.caught/.7,x=s.cx+(W/2-s.cx)*k,y=s.cy+(H/2-s.cy)*k;drawSpirit(ctx,s.type,x,y,(s.r||40)*(1-k),t,T.alpha*(1-k*.5),s.ph,{spin:k*8});continue}
    const fade=Math.min(1,s.age/1.5)*Math.min(1,(s.life+2-s.age)/2);
    let a=T.alpha*fade;
    if(s.type==='wifi')a*=.35+.65*Math.abs(Math.sin(t*1.7+s.ph));
    if(s.type==='timide'&&s.shy)a*=.75;
    if(s.type==='lulu'||s.type==='croque')a*=s.vis;
    const seen=!T.ir||fx.glasses>0;
    if(seen&&s.type!=='croque')a=Math.max(a,minA*fade);
    if(uv&&s.dist<Math.min(W,H)*.15*2.5)a=Math.max(a,.8*fade*Math.max(.1,s.vis));
    if(T.ir&&s.catch>0)a=Math.max(a,.35);
    const hot=run.ir;if(hot){if(run.dark)continue;a=.95*fade*Math.max(.25,s.vis)}
    const sh=s===target&&holding?(Math.random()-.5)*s.r*.15:0;
    drawSpirit(ctx,s.type,s.p.x+sh,s.p.y+sh,s.r,t,a,s.ph,{hot,awake:s.awake,glitch:s.glitch>0||Math.random()<.02,shy:s.shy,pose:s.pose>0,flash:s.pose>1.4});
    if(s.say&&s.say.l>0&&!s.fled)bubble(s.p.x,s.p.y-s.r*1.95,s.say.txt,Math.min(1,s.say.l*2)*(s.type==='timide'&&!(minA>0)?.5:1)*fade);
  }
  for(const q of parts){ctx.globalAlpha=q.l;ctx.fillStyle=acc;ctx.beginPath();ctx.arc(q.x,q.y,3+q.l*3,0,7);ctx.fill()}
  ctx.globalAlpha=1;
  if(run.dark){
    const g=ctx.createRadialGradient(W/2,H/2,darkR*.55,W/2,H/2,darkR*1.25);
    g.addColorStop(0,uv?'rgba(170,80,255,.16)':'rgba(255,240,190,.06)');g.addColorStop(.6,'rgba(0,0,0,.25)');g.addColorStop(1,run.ir?'rgba(6,2,40,.82)':'rgba(3,2,10,.95)');ctx.fillStyle=g;ctx.fillRect(-40,-40,W+80,H+80);
    // Ce qui se voit malgré le noir : la chaleur (infrarouge) et la lueur de Lulu
    for(const s of list){if(s.caught>=0||!s.p)continue;const fade=Math.min(1,s.age/1.5)*Math.min(1,(s.life+2-s.age)/2);
      if(run.ir)drawSpirit(ctx,s.type,s.p.x,s.p.y,s.r,t,.95*fade*Math.max(.25,s.vis),s.ph,{hot:true,awake:s.awake});
      else if(s.type==='lulu'){const k=s.r*3*s.vis,h=ctx.createRadialGradient(s.p.x,s.p.y,0,s.p.x,s.p.y,k);h.addColorStop(0,`rgba(255,225,90,${.75*s.vis*fade})`);h.addColorStop(1,'rgba(255,225,90,0)');ctx.fillStyle=h;ctx.fillRect(s.p.x-k,s.p.y-k,k*2,k*2)}}
  }
  for(const q of shots){
    if(q.thrown){const p=q.from.p;if(!p)continue;const k=q.l;ctx.font=`${20+k*150}px sans-serif`;ctx.textAlign='center';ctx.save();ctx.translate(p.x+(W/2-p.x)*k,p.y+(H*.55-p.y)*k-Math.sin(k*3.1)*60);ctx.rotate(k*7);ctx.fillText(q.ic,0,20+k*50);ctx.restore();continue}
    const x=W/2,y=H-90+(H/2-H+90)*q.l,z=1-q.l*.55;ctx.save();ctx.translate(x,y);ctx.scale(z,z);
    if(q.net){const n=20+q.l*inReticleR()*1.9;ctx.strokeStyle=acc;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,n,0,7);for(let i=-2;i<=2;i++){const o=i*n*.36,l=Math.sqrt(n*n-o*o);ctx.moveTo(o,-l);ctx.lineTo(o,l);ctx.moveTo(-l,o);ctx.lineTo(l,o)}ctx.stroke()}
    else{ctx.fillStyle='#8a5a33';ctx.fillRect(-5,0,10,60);ctx.fillStyle='#e2425f';ctx.beginPath();ctx.ellipse(0,0,34,20,0,Math.PI,0);ctx.lineTo(28,10);ctx.lineTo(-28,10);ctx.fill()}
    ctx.restore();
  }
  if(holding&&arme().kind==='suck'&&!run.jam&&run.stun<=0){
    ctx.strokeStyle=acc;ctx.globalAlpha=.55;const pw=arme().pow;ctx.lineWidth=2+pw*1.4;
    for(let i=0;i<3;i++){ctx.beginPath();const bx=W/2,by=H-90;ctx.moveTo(bx,by);
      for(let k=1;k<=10;k++){const f=k/10;ctx.lineTo(bx+Math.sin(t*20+k+i*2)*12*(1-f)*(pw>2?1.6:1)+(i-1)*10*(1-f),by+(H/2-by)*f)}ctx.stroke()}
    ctx.globalAlpha=1;
  }
  ctx.restore();
  const R=inReticleR(),cx=W/2,cy=H/2;
  const bad=target&&isBad(target.type);
  ctx.strokeStyle=bad?'#ff4040':target?'#ff5fa8':acc;ctx.lineWidth=bad?6:3;
  for(let i=0;i<4;i++){const a=i*Math.PI/2+t*.3;ctx.beginPath();ctx.arc(cx,cy,R,a+.2,a+Math.PI/2-.2);ctx.stroke()}
  ctx.beginPath();ctx.moveTo(cx-8,cy);ctx.lineTo(cx+8,cy);ctx.moveTo(cx,cy-8);ctx.lineTo(cx,cy+8);ctx.stroke();
  ctx.textAlign='center';ctx.font='600 15px Fredoka, sans-serif';
  if(target&&target.catch>0){
    ctx.strokeStyle=acc;ctx.lineWidth=9;ctx.lineCap='round';ctx.beginPath();ctx.arc(cx,cy,R+12,-Math.PI/2,-Math.PI/2+target.catch*Math.PI*2);ctx.stroke();ctx.lineCap='butt';
    ctx.fillStyle='#fff';ctx.fillText(S.seen[target.type]?TYPES[target.type].name:'Esprit inconnu',cx,cy+R+38);
  }else if(target&&!bad){ctx.fillStyle='#ff5fa8';ctx.fillText(isGoal(target.type)?'🎯 Cible ! '+arme().verb:arme().verb,cx,cy+R+34)}
  if(bad){ctx.fillStyle='#ff6b6b';ctx.font='700 18px Fredoka, sans-serif';ctx.fillText('⛔ PAS CELUI-LÀ !',cx,cy-R-22)}
  if(S.up.radar>=2)edgeArrow();
  radar();
}
function edgeArrow(){
  let bestS=null,ba=1e9;
  for(const s of spirits){if(s.caught>=0||s.fled)continue;const p=s.p;if(p&&p.x>0&&p.x<W&&p.y>0&&p.y<H)return;
    const d=dir(s.yaw,s.el),a=Math.acos(Math.max(-1,Math.min(1,dot(d,cam.fwd))));if(a<ba){ba=a;bestS=d}}
  if(!bestS)return;
  const a=Math.atan2(dot(bestS,cam.up),dot(bestS,cam.right)),x=W/2+Math.cos(a)*(W/2-34),y=H/2-Math.sin(a)*(H/2-90);
  ctx.save();ctx.translate(x,y);ctx.rotate(-a);ctx.fillStyle='#ff5fa8';ctx.globalAlpha=.6+.4*Math.sin(t*6);
  ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-10,-12);ctx.lineTo(-4,0);ctx.lineTo(-10,12);ctx.closePath();ctx.fill();ctx.restore();
}
function radar(){
  const rr=Math.max(38,Math.min(56,W*.12)),cx=W-rr-14,cy=H-rr-40,acc=accent();
  ctx.fillStyle='rgba(18,15,31,.75)';ctx.beginPath();ctx.arc(cx,cy,rr,0,7);ctx.fill();
  ctx.strokeStyle=acc;ctx.globalAlpha=.6;ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();ctx.arc(cx,cy,rr*.5,0,7);ctx.stroke();ctx.globalAlpha=.18;
  ctx.fillStyle=acc;ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,rr,-Math.PI/2-.45,-Math.PI/2+.45);ctx.closePath();ctx.fill();
  ctx.globalAlpha=.5;const sw=(t*2)%(Math.PI*2);ctx.strokeStyle=acc;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(sw)*rr,cy+Math.sin(sw)*rr);ctx.stroke();
  ctx.globalAlpha=1;
  for(const s of spirits){
    if(s.caught>=0||s.fled)continue;
    const d=dir(s.yaw,s.el),a=Math.atan2(dot(d,cam.right),dot(d,cam.fwd)),T=TYPES[s.type];
    ctx.fillStyle=S.up.radar>=1?RAR[T.rar]:(s.type==='timide'&&!(fx.glasses>0||vision())?'rgba(255,95,168,.4)':'#ff5fa8');
    ctx.beginPath();ctx.arc(cx+Math.sin(a)*rr*.75,cy-Math.cos(a)*rr*.75,s.type==='chaussette'||s.type==='moustique'?3:T.cap>=4?7:5,0,7);ctx.fill();
    if(isGoal(s.type)){ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()}
  }
  ctx.fillStyle=acc;ctx.beginPath();ctx.arc(cx,cy,3,0,7);ctx.fill();
}
function loop(now){
  const dt=Math.min(.05,(now-last)/1000||0);last=now;
  if(!run&&!gyro)yaw+=dt*4;
  if(!run)t+=dt;
  updateCam();
  if(!paused)step(dt);
  render();
  requestAnimationFrame(loop);
}

/* =====================================================================
   DÉFIS ET TROPHÉES
   ===================================================================== */
const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
function seeded(str){let h=2166136261;for(const ch of str)h=Math.imul(h^ch.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}}
function genDaily(){
  const r=seeded(today()+'#'+S.grade),g=S.grade,U=unlocked().filter(k=>TYPES[k].w8>=9&&k!=='roi'&&!TYPES[k].place&&!TYPES[k].night&&!TYPES[k].ir);if(!U.length)U.push('bob');
  const T=[
    ()=>{const n=6+g*2+(r()*3|0)*2;return{id:'cap',text:`Aspire ${n} esprits`,goal:n,rw:50+n*5}},
    ()=>{const k=U[r()*U.length|0],n=2+(r()*2|0);return{id:'capT',key:k,text:`Capture ${n} × ${TYPES[k].name}`,goal:n,rw:90}},
    ()=>g>=1&&{id:'rare',text:'Capture un esprit Rare (ou plus rare encore)',goal:1,rw:120},
    ()=>{const n=150+g*100;return{id:'sell',text:`Encaisse ${n} crédits en vendant des esprits`,goal:n,rw:80}},
    ()=>({id:'craft',text:'Fabrique un gadget au labo',goal:1,rw:90}),
    ()=>({id:'mission',text:'Réussis une mission ou un contrat',goal:1,rw:110}),
    ()=>({id:'item',text:'Utilise 2 objets pendant tes chasses',goal:2,rw:70}),
    ()=>({id:'combo',text:'Enchaîne 3 captures en moins de 25 secondes',goal:1,rw:100}),
    ()=>g>=1&&{id:'chrono',text:`Marque ${150+g*50} points en Chrono-Frousse`,goal:150+g*50,rw:120},
    ()=>g>=2&&{id:'invasion',text:`Tiens ${2+(g>>1)} vagues en Invasion`,goal:2+(g>>1),rw:130},
    ()=>g>=3&&{id:'panne',text:`Marque ${200+g*50} points en Panne de courant`,goal:200+g*50,rw:140}
  ];
  const idx=T.map((_,i)=>i);for(let i=idx.length-1;i>0;i--){const j=r()*(i+1)|0;[idx[i],idx[j]]=[idx[j],idx[i]]}
  const out=[];for(const i of idx){const q=T[i]();if(q&&out.length<3)out.push(Object.assign(q,{prog:0,claimed:false}))}
  return out;
}
function ensureDaily(){
  if(!S.daily||S.daily.day!==today())S.daily={day:today(),list:genDaily()};
  if(!S.daily.contracts){S.daily.contracts=genContracts();S.daily.orders=genOrders()}
}
// Trois contrats par jour : lieu, client et consigne tirés au sort
function genContracts(){
  const r=seeded(today()+'@'+S.grade),pk=L=>L[r()*L.length|0],g=S.grade,out=[],kinds=['only','rush','dark','ban'];
  const places=PLACE_KEYS.filter(p=>!p||S.missions[PLACES[p].from]||g>=1);
  for(let i=0;i<3;i++){
    const kind=kinds.splice(r()*kinds.length|0,1)[0],place=pk(places),m={id:today()+'-'+i,idx:i,contract:true,kind,client:pk(Object.keys(CLIENTS)),place,g:0,title:pk(CONTRACT_NAMES),goal:{},xp:50+g*25};
    const here=unlocked().filter(k=>{const T=TYPES[k];return T.w8>=9&&(!T.place||T.place===place)&&!T.night&&!T.ir}),common=here.filter(k=>!TYPES[k].place&&TYPES[k].g<=1);
    let n,k;
    if(kind==='only'){k=pk(here);n=5+(g>2?1:0);m.goal[k]=n;m.only=true;m.time=120;m.rw=Math.round(120+n*TYPES[k].val*1.2)}
    else if(kind==='rush'){n=8+Math.min(4,g);m.goal.any=n;m.time=75;m.rw=130+n*(12+g*3)}
    else if(kind==='dark'){n=7+Math.min(4,g);m.goal.any=n;m.time=130;m.dark=true;m.hint='lampe';m.rw=130+n*(18+g*4)}
    else{k=pk(common);n=10+Math.min(4,g);m.goal.any=n;m.ban=[k];m.time=130;m.rw=130+n*(13+g*3)}
    m.brief=pk(CONTRACT_TXT[kind]).replace('%n',n).replace('%k',k?TYPES[k].name:'');
    m.win=pk(['Le client a signé le reçu avec un stylo qui ne marche pas.','Satisfait ou hanté. Il est satisfait.','Cinq étoiles, dont deux sincères.']);
    out.push(m);
  }
  return out;
}
// Trois commandes par jour : livrer des esprits du bocal, payés bien au-dessus du prix de vente
function genOrders(){
  const r=seeded(today()+'!'+S.grade),L=unlocked().filter(k=>TYPES[k].w8>=7&&!TYPES[k].ir&&!TYPES[k].night&&(!TYPES[k].place||S.missions[PLACES[TYPES[k].place].from])),out=[];
  const why=['pour décorer une pizzeria','pour un escape game','pour faire peur à sa belle-mère','pour remplacer son babyphone','pour meubler un silence','pour un vernissage','pour ne plus dormir seul'];
  while(out.length<3&&L.length){const k=L.splice(r()*L.length|0,1)[0],n=TYPES[k].val>50?1+(r()*2|0):2+(r()*3|0);out.push({k,n,rw:Math.round(TYPES[k].val*n*(1.7+r()*.6)/5)*5,why:why[r()*why.length|0],done:false})}
  return out;
}
// Cote du jour : chaque esprit se vend entre 70 % et 150 % de sa valeur
const cote=k=>.7+.8*seeded(today()+'$'+k)();
const price=k=>Math.max(1,Math.round(TYPES[k].val*cote(k)*(has('aimant')?1.15:1)));
function ev(name,d={}){
  ensureDaily();
  if(name==='craft')S.stats.crafts++;
  for(const q of S.daily.list){
    if(q.prog>=q.goal)continue;
    let inc=0;
    switch(q.id){
      case'cap':if(name==='capture')inc=1;break;
      case'capT':if(name==='capture'&&d.type===q.key)inc=1;break;
      case'rare':if(name==='capture'&&['Rare','Très rare','Légendaire'].includes(TYPES[d.type].rar))inc=1;break;
      case'sell':if(name==='sell')inc=d.amount;break;
      case'craft':if(name==='craft')inc=1;break;
      case'mission':if(name==='mission')inc=1;break;
      case'item':if(name==='item')inc=1;break;
      case'combo':if(name==='combo')inc=1;break;
      case'chrono':case'panne':if(name==='modeEnd'&&d.mode===q.id)q.prog=Math.max(q.prog,d.score);break;
      case'invasion':if(name==='modeEnd'&&d.mode==='invasion')q.prog=Math.max(q.prog,d.wave);break;
    }
    q.prog=Math.min(q.goal,q.prog+inc);
    if(q.prog>=q.goal)toast('✅ Défi du jour réussi !',q.text+'. Récompense à récupérer dans Défis.','gold');
  }
  checkTrophies();save();refreshBadges();
}
function checkTrophies(silent){
  for(const T of TROPHIES)if(!S.troph[T.id]&&T.ok()){S.troph[T.id]='ready';if(!silent)toast(`${T.ic} Trophée débloqué : ${T.name}`,'Récupère ta récompense dans Défis.','gold')}
}
const claimable=()=>(S.daily?S.daily.list.filter(q=>q.prog>=q.goal&&!q.claimed).length:0)+TROPHIES.filter(T=>S.troph[T.id]==='ready').length;

/* =====================================================================
   INTERFACE
   ===================================================================== */
let toastQ=[],toastOn=false,toastTimer=0;
function toast(msg,sub,cls){toastQ.push({msg,sub,cls});if(toastQ.length>3)toastQ.splice(0,toastQ.length-3);if(!toastOn)nextToast()}
function clearToasts(){clearTimeout(toastTimer);toastQ=[];toastOn=false;$('toast').classList.remove('on')}
function nextToast(){
  const el=$('toast'),o=toastQ.shift();
  if(!o){toastOn=false;el.classList.remove('on');return}
  toastOn=true;el.textContent=o.msg;el.className='on'+(o.cls?' '+o.cls:'');
  if(o.sub){const e=document.createElement('em');e.textContent=o.sub;el.appendChild(e)}
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.classList.remove('on');setTimeout(nextToast,250)},toastQ.length?1500:(o.sub?3600:2300));
}
const jarTotal=()=>KEYS.reduce((a,k)=>a+(S.jar[k]||0),0);
const jarValue=()=>KEYS.reduce((a,k)=>a+(S.jar[k]||0)*price(k),0);
const seenCount=()=>KEYS.filter(k=>S.seen[k]).length;

const TABS={hub:'hub',modes:'hub',lab:'hub',chal:'hub',missions:'missions',brief:'missions',shop:'shop',jar:'jar',book:'book',fiche:'book'};
function show(id){
  document.body.classList.toggle('inrun',!!run&&!id);document.body.classList.toggle('inmission',!!run?.m&&!id);
  document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==id);if(id)$(id).scrollTop=0;
  const tab=!run&&TABS[id];$('nav').hidden=!tab;document.body.classList.toggle('hasnav',!!tab);
  document.querySelectorAll('#nav button').forEach(b=>{const on=b.dataset.go===tab;b.classList.toggle('on',on);on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
}
let sub={shop:'arme',jar:'equip',missions:'clients'};
function open(id){
  if(!run)clearToasts();
  const[a,b]=id.split(':');if(b)sub[a]=b;
  ({hub:refreshHub,modes:renderModes,jar:renderJar,shop:renderShop,lab:renderLab,book:renderBook,chal:renderChal,missions:renderMissions,settings:renderSettings,start:renderStart}[a]||(()=>{}))();
  show(a);
}
// Sous-onglets : <div class="tabs" data-tabs="shop"> avec des boutons data-sub
document.addEventListener('click',e=>{const b=e.target.closest('[data-sub]');if(!b)return;const k=b.closest('[data-tabs]').dataset.tabs;sub[k]=b.dataset.sub;tone(700,.05,'triangle',.05);open(k)});
const subTabs=k=>document.querySelectorAll(`[data-tabs="${k}"] [data-sub]`).forEach(b=>{b.classList.toggle('on',b.dataset.sub===sub[k]);if(b.dataset.sub===sub[k]&&b.parentElement.scrollWidth>b.parentElement.clientWidth)b.parentElement.scrollLeft=b.offsetLeft-60});
document.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b){tone(700,.05,'triangle',.05);open(b.dataset.go)}});

function refreshHud(){
  $('jarHud').textContent=`${jarTotal()}/${jarCap()}`;$('coinHud').textContent=S.coins;
}
const missionOpen=m=>S.grade>=m.g&&(!m.after||S.missions[m.after]);
const todo=()=>MISSIONS.filter(m=>missionOpen(m)&&!S.missions[m.id]);
function refreshBadges(){
  const n=claimable(),b=$('chalBadge');b.hidden=!n;b.textContent=n;
  const m=todo().length,c=$('navMis');c.hidden=!m;c.textContent=m;$('navHub').hidden=!n;
}
function refreshAll(){refreshHud();refreshHub();document.querySelectorAll('.vCoins').forEach(e=>e.textContent=S.coins);document.querySelectorAll('.vEnergy').forEach(e=>e.textContent=S.energy)}
function refreshHub(){
  const g=S.grade,G=GRADES[g],N=GRADES[g+1];
  const gb=$('gBadge');if(IMG['grade'+g]){gb.textContent='';gb.appendChild(IMG['grade'+g].cloneNode())}else gb.textContent=G.ic;
  $('gLabel').textContent=`Grade ${g+1} sur ${GRADES.length}`;$('gName').textContent=G.n;$('gWho').textContent=S.name?S.name:'Agence sans nom';
  $('xpBar').style.width=(N?Math.min(100,(S.xp-G.xp)/(N.xp-G.xp)*100):100)+'%';
  $('xpTxt').textContent=N?`${S.xp} / ${N.xp} XP · prochain grade : ${N.n}`:`${S.xp} XP · grade maximum atteint`;
  $('hCoins').textContent=S.coins;$('hEnergy').textContent=S.energy;
  $('tJar').textContent=`Bocal ${jarTotal()}/${jarCap()} · ${ITEM_KEYS.reduce((a,k)=>a+(S.items[k]||0),0)} objets`;
  const craftable=ITEM_KEYS.filter(k=>ITEMS[k].rec&&canCraft(k)).length;
  $('tLab').textContent=craftable?`${craftable} recette${craftable>1?'s':''} possible${craftable>1?'s':''} !`:`${S.energy} énergie en stock`;
  
  ensureDaily();const dd=S.daily.list.filter(q=>q.prog>=q.goal).length;
  $('tChal').textContent=`${dd}/3 défis du jour · ${Object.keys(S.troph).length}/${TROPHIES.length} trophées`;
  const nx=todo()[0],cl=nx&&CLIENTS[nx.client];
  $('nextMis').innerHTML=nx?`<span class="face">${pic('client-'+nx.client,cl.ic)}</span><span class="tx"><small>${cl.name} t’attend</small><b>${nx.title}</b><small>${PLACES[nx.place].ic} ${PLACES[nx.place].name} · ${nx.rw} 💰</small></span><span class="go">→</span>`
    :`<span class="face">📋</span><span class="tx"><small>Missions</small><b>Trois contrats du jour</b><small>De nouveaux clients chaque matin</small></span><span class="go">→</span>`;
  $('nextMis').onclick=()=>{if(nx)openBrief(nx);else open('missions:contrats')};
  const od=S.daily.orders.filter(o=>!o.done),or=od.filter(o=>(S.jar[o.k]||0)>=o.n).length;
  $('tOrd').textContent=or?`${or} à livrer maintenant !`:od.length?`${od.length} client${od.length>1?'s':''} en attente`:'Tout est livré pour aujourd’hui';
  refreshBadges();
}
let tick=0;
function ticker(){const[a,b]=TICKER[tick++%TICKER.length];$('ticker').innerHTML=`<b>${a}</b> : ${b}`}
ticker();setInterval(ticker,7000);

const placeOpen=p=>!p||!!S.missions[PLACES[p].from];
function renderModes(){
  if(!placeOpen(S.place))S.place='';
  $('placeList').innerHTML=PLACE_KEYS.map(p=>{const P=PLACES[p],ok=placeOpen(p),m=ok?null:MISSIONS.find(x=>x.id===P.from);
    return`<button class="place${S.place===p?' on':''}" data-place="${p}" ${ok?'':'disabled'} title="${P.name}"><canvas width="200" height="130" data-pl="${p}"></canvas><b>${ok?P.ic:'🔒'} ${p?P.name:camOn?'Chez toi (caméra)':P.name}</b>${m?`<small>Mission « ${m.title} »</small>`:''}</button>`}).join('');
  $('placeList').querySelectorAll('canvas').forEach(c=>placeThumb(c,c.dataset.pl));
  $('placeList').querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{S.place=b.dataset.place;save();const x=$('placeList').scrollLeft;renderModes();$('placeList').scrollLeft=x});
  $('modeList').innerHTML=Object.entries(MODES).filter(([,M])=>!M.hidden).map(([k,M])=>{
    const lock=S.grade<M.g,best=S.stats.best[k];
    return`<div class="item${lock?' locked':''}"><div class="ic">${M.ic}</div><div class="tx"><b>${M.name}</b><small>${M.desc}</small>${
      lock?`<small class="need">🔒 Grade requis : ${GRADES[M.g].n}</small>`:best!=null?`<small class="need">🏅 Record : ${best} ${M.unit}</small>`:''}</div>
      <button class="buy p" data-mode="${k}" ${lock?'disabled':''}>Go !</button></div>`}).join('');
  $('modeList').querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{audio();startRun(b.dataset.mode)});
}

/* ---- Missions, contrats, commandes ---- */
const goalText=m=>Object.entries(m.goal).map(([k,n])=>k==='any'?`${n} esprits${Object.keys(m.goal).length>1?' au total':' au choix'}`:`${n} × ${TYPES[k].name}`).join(' · ');
const goalChips=(m,done)=>Object.entries(m.goal).map(([k,n])=>{const d=Math.min(n,done[k]||0);return`<span class="${d>=n?'ok':''}">${d>=n?'✓':'🎯'} ${k==='any'?'Esprits':TYPES[k].name} ${d}/${n}</span>`}).join('');
const starsHtml=n=>`<span class="stars sm">${'★'.repeat(n)}<i>${'★'.repeat(3-n)}</i></span>`;
function renderMissions(){
  refreshAll();subTabs('missions');
  let h='';
  if(sub.missions==='clients'){
    h=`<p class="sub" style="margin:0 0 6px">${starCount()} étoiles sur ${MISSIONS.length*3}. Chaque lieu visité devient une destination pour tes autres chasses.</p>`+
    MISSIONS.map((m,i)=>{const ok=missionOpen(m),st=S.missions[m.id]||0,C=CLIENTS[m.client];
      return`<button class="item mis${ok?'':' locked'}" data-m="${i}" ${ok?'':'disabled'}><span class="face">${ok?pic('client-'+m.client,C.ic):'🔒'}</span><span class="tx"><b>${m.title}</b><small>${PLACES[m.place].ic} ${PLACES[m.place].name}${m.dark?' · 🌑 de nuit':''}</small>
      <small class="need">${ok?(st?starsHtml(st):`<span class="tag">Nouveau</span> ${m.rw} 💰`):S.grade<m.g?'Grade requis : '+GRADES[m.g].n:`Termine d’abord « ${MISSIONS.find(x=>x.id===m.after).title} »`}</small></span><span class="go">→</span></button>`}).join('');
  }else if(sub.missions==='contrats'){
    const tg={only:'🎯 ciblé',rush:'⏱️ express',dark:'🌑 de nuit',ban:'⛔ avec interdit'};
    h='<p class="sub" style="margin:0 0 6px">Trois petits boulots par jour, payés cash. Ils changent à minuit.</p>'+S.daily.contracts.map((m,i)=>{const C=CLIENTS[m.client];
      return`<button class="item mis${m.done?' locked':''}" data-c="${i}" ${m.done?'disabled':''}><span class="face">${m.done?'✅':pic('client-'+m.client,C.ic)}</span><span class="tx"><b>${m.title}</b><small>${PLACES[m.place].ic} ${PLACES[m.place].name} · ${tg[m.kind]}</small><small class="need">${m.done?'Terminé':goalText(m)+' · '+m.rw+' 💰'}</small></span><span class="go">→</span></button>`}).join('');
  }else{
    h='<p class="sub" style="margin:0 0 6px">Ces clients paient bien plus que la cote. Garde les bons esprits dans ton bocal !</p>'+S.daily.orders.map((o,i)=>{const T=TYPES[o.k],n=S.jar[o.k]||0;
      return`<div class="item${o.done?' locked':''}"><canvas width="120" height="120" data-k="${o.k}" style="width:56px;height:56px;flex:none"></canvas><div class="tx"><b>${o.n} × ${T.name}</b><small>${o.why}</small><small class="need">${o.done?'Livré':`<span class="${n>=o.n?'ok':'ko'}">En bocal : ${n}/${o.n}</span> · vente normale : ${price(o.k)*o.n} 💰`}</small></div>
      <button class="buy" data-o="${i}" ${o.done||n<o.n?'disabled':''}>${o.done?'Livré':o.rw+' 💰'}</button></div>`}).join('');
  }
  const L=$('misList');L.innerHTML=h;
  L.querySelectorAll('canvas').forEach(c=>thumb(c,c.dataset.k,false));
  L.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>openBrief(MISSIONS[b.dataset.m]));
  L.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>openBrief(S.daily.contracts[b.dataset.c]));
  L.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const o=S.daily.orders[b.dataset.o];if(o.done||(S.jar[o.k]||0)<o.n)return;
    S.jar[o.k]-=o.n;o.done=true;S.coins+=o.rw;S.stats.earned+=o.rw;S.stats.orders++;cash();toast(`📦 Livré ! +${o.rw} crédits`,'Le client a signé sans regarder dans le bocal. Erreur classique.');ev('sell',{amount:o.rw});renderMissions()});
}
function openBrief(m){
  const C=CLIENTS[m.client],P=PLACES[m.place],st=S.missions[m.id]||0,night=m.dark;
  const need=m.hint==='lampe'?{ok:!!lampe(),t:'une lampe',go:'lampe',own:GEAR_KEYS.some(k=>S.own[k]&&GEAR[k].slot==='lampe')}:m.hint==='ir'?{ok:seesHidden()||S.items.glasses>0,t:'une vision infrarouge ou une lampe UV',go:'vision',own:!!(S.own.infra||S.own.thermo||S.own.uv)}:null;
  clearToasts();
  $('bTitle').textContent=m.title;placeThumb($('bPlace'),m.place);
  const re=!m.contract&&st;
  $('bBody').innerHTML=`<div class="client"><span class="face xl">${pic('client-'+m.client,C.ic)}</span><div class="says"><b>${C.name}</b>« ${m.brief} »</div></div>
    <div class="facts"><p><b>Objectif</b>${goalText(m)}</p>${m.ban?`<p><b>Interdit</b><span class="ko">⛔ ${m.ban.map(k=>TYPES[k].name).join(', ')}</span> (3 erreurs et c’est raté)</p>`:''}${m.only?'<p><b>Interdit</b><span class="ko">⛔ Tous les autres esprits</span> (10 secondes de pénalité par erreur)</p>':''}
    <p><b>Lieu</b>${P.ic} ${P.name}${night?' · 🌑 plongé dans le noir, points ×2':''}</p><p><b>Temps</b>${Math.floor(missionTime(m)/60)} min ${String(missionTime(m)%60).padStart(2,'0')} s${has('talkie')?' (talkie compris)':''}</p>
    <p><b>Récompense</b>${re?Math.round(m.rw*.35)+' 💰 (déjà réussie), +50 💰 par nouvelle étoile':`${m.rw} 💰 · ${m.xp} XP${m.gift?' · '+Object.entries(m.gift).map(([k,n])=>`${ITEMS[k].ic} × ${n}`).join(' '):''}`}</p></div>
    ${need&&!need.ok?`<div class="warn">⚠️ Il te faudrait ${need.t}. <button class="link" data-go="${need.own?'jar:equip':'shop:'+need.go}">${need.own?'L’équiper':'Voir en boutique'}</button></div>`:''}
    ${camOn&&m.place?`<div class="tabs" id="bAr"><button data-ar="0" class="${S.opts.ar?'':'on'}">${P.ic} Dans le décor</button><button data-ar="1" class="${S.opts.ar?'on':''}">📷 Chez toi</button></div>`:''}`;
  $('bAr')?.querySelectorAll('button').forEach(b=>b.onclick=()=>{S.opts.ar=b.dataset.ar==='1';save();openBrief(m)});
  $('bGo').onclick=()=>{audio();startRun('mission',m)};
  show('brief');
}

/* ---- Vente ---- */
const trend=k=>{const c=cote(k);return c>=1.2?'<span class="ok">▲ cote en hausse</span>':c<=.85?'<span class="ko">▼ cote en baisse</span>':'<span>● cote stable</span>'};
const sell=(k,n)=>{const g=price(k)*n;S.jar[k]-=n;S.coins+=g;S.stats.earned+=g;return g};
const conv=(k,n)=>{const g=TYPES[k].val*n;S.jar[k]-=n;S.energy+=g;return g};
function sellAll(){let g=0;KEYS.forEach(k=>{if(S.jar[k])g+=sell(k,S.jar[k])});cash();toast(`+${g} crédits`,'Raymond compte les billets en marmonnant.');ev('sell',{amount:g});return g}

function renderJar(){
  refreshAll();subTabs('jar');
  for(const k of['equip','bocal','sac'])$('j_'+k).hidden=sub.jar!==k;
  // Équipement porté
  const slotCard=(slot,k,label)=>{const G=GEAR[k];return`<button class="slot${G?'':' none'}" data-slot="${slot}"><span class="ic">${G?pic('gear-'+k,G.ic):SLOTS[slot].ic}</span><small>${label}</small><b>${G?G.name:'Vide'}</b></button>`};
  $('slots').innerHTML=slotCard('arme',S.gear.arme,'Arme')+slotCard('vision',S.gear.vision,'Vision')+slotCard('lampe',S.gear.lampe,'Lampe')+slotCard('gadget',S.gear.g1,'Gadget 1')+slotCard('gadget',S.gear.g2,'Gadget 2')+
    `<button class="slot none" data-go="shop"><span class="ic">＋</span><small>Boutique</small><b>Acheter</b></button>`;
  $('slots').querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{const own=GEAR_KEYS.some(k=>S.own[k]&&GEAR[k].slot===b.dataset.slot);if(own)$('own-'+b.dataset.slot)?.scrollIntoView({behavior:'smooth',block:'start'});else open('shop:'+b.dataset.slot)});
  $('ownList').innerHTML=Object.entries(SLOTS).map(([sl,L])=>{const ks=GEAR_KEYS.filter(k=>S.own[k]&&GEAR[k].slot===sl);if(!ks.length)return'';
    return`<h3 id="own-${sl}">${L.name}${sl==='gadget'?' (deux à la fois)':''}</h3>`+ks.map(gearRow).join('')}).join('');
  bindGear($('ownList'),renderJar);
  // Bocal
  const ks=KEYS.filter(k=>S.jar[k]>0);
  $('jarTitle').textContent=`Le bocal · ${jarTotal()}/${jarCap()}`;
  $('jarList').innerHTML=ks.length?ks.map(k=>{const T=TYPES[k],n=S.jar[k],o=S.daily.orders.find(o=>o.k===k&&!o.done);
    return`<div class="item"><canvas width="120" height="120" data-k="${k}" style="width:52px;height:52px;flex:none"></canvas><div class="tx"><b>${T.name} × ${n}</b><small style="color:${RAR[T.rar]}">${T.rar}</small><small>${price(k)} 💰 ou ${T.val} ⚡ pièce</small><small>${trend(k)}</small>${o?`<small class="need" style="color:var(--gold)">📦 Commande : ${o.n} pour ${o.rw} 💰</small>`:''}</div>
    <div class="btns"><button class="buy" data-sell="${k}">Vendre</button><button class="buy g" data-conv="${k}">Recycler</button></div></div>`}).join('')
    :'<div class="empty">Le bocal est vide. Il sent un peu le renfermé.</div>';
  $('jarList').querySelectorAll('canvas').forEach(c=>thumb(c,c.dataset.k,false));
  const v=jarValue();
  $('jarAll').innerHTML=v?`<button class="buy" id="sellAll">Tout vendre (+${v} 💰)</button><button class="buy g" id="convAll">Tout recycler (+${KEYS.reduce((a,k)=>a+(S.jar[k]||0)*TYPES[k].val,0)} ⚡)</button>`:'';
  $('jarList').querySelectorAll('[data-sell]').forEach(b=>b.onclick=()=>{const g=sell(b.dataset.sell,1);cash();ev('sell',{amount:g});renderJar()});
  $('jarList').querySelectorAll('[data-conv]').forEach(b=>b.onclick=()=>{conv(b.dataset.conv,1);bubbles();save();renderJar()});
  if(v){
    $('sellAll').onclick=()=>{sellAll();renderJar()};
    $('convAll').onclick=()=>{let g=0;KEYS.forEach(k=>{if(S.jar[k])g+=conv(k,S.jar[k])});bubbles();toast(`+${g} énergie`,'Ça fait des bulles. C’est normal. Normalement.');save();renderJar()};
  }
  const bag=ITEM_KEYS.filter(k=>S.items[k]>0);
  $('bagList').innerHTML=bag.length?bag.map(k=>`<div class="item"><div class="ic">${pic('item-'+k,ITEMS[k].ic)}</div><div class="tx"><b>${ITEMS[k].name} × ${S.items[k]}</b><small>${ITEMS[k].desc}</small></div></div>`).join('')
    :'<div class="empty">Rien dans le sac, à part un vieux ticket de métro. Passe à la boutique ou au labo.</div>';
}

/* ---- Équipement ---- */
const worn=k=>Object.values(S.gear).includes(k);
function equip(k){
  const G=GEAR[k],g=S.gear;
  if(G.slot!=='gadget')g[G.slot]=worn(k)&&G.slot!=='arme'?null:k;
  else if(g.g1===k)g.g1=null;else if(g.g2===k)g.g2=null;
  else if(!g.g1)g.g1=k;else if(!g.g2)g.g2=k;else{g.g1=g.g2;g.g2=k}
  save();
}
function gearRow(k){
  const G=GEAR[k],own=S.own[k],on=worn(k),lock=!own&&S.grade<G.g;
  const bars=G.bars?`<div class="bars">${['Puissance','Largeur','Souffle'].map((n,i)=>`<span>${n}<i>${'▰'.repeat(G.bars[i])}<u>${'▱'.repeat(5-G.bars[i])}</u></i></span>`).join('')}</div>`:'';
  const btn=own?`<button class="buy${on?'':' g'}" data-eq="${k}" ${on&&G.slot==='arme'?'disabled':''}>${on?(G.slot==='arme'?'Équipé':'Retirer'):'Équiper'}</button>`:`<button class="buy" data-buy="${k}" ${lock||S.coins<G.price?'disabled':''}>${G.price} 💰</button>`;
  return`<div class="item gear${on?' on':''}${lock?' locked':''}"><div class="ic">${pic('gear-'+k,G.ic)}</div><div class="tx"><b>${G.name}</b><small>${G.desc}</small>${bars}${lock?`<small class="need">🔒 Grade requis : ${GRADES[G.g].n}</small>`:''}</div>${btn}</div>`;
}
function bindGear(el,again){
  el.querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{equip(b.dataset.eq);tone(600,.07,'triangle',.07);tone(900,.09,'triangle',.07,.06);again()});
  el.querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const k=b.dataset.buy,G=GEAR[k];if(S.own[k]||S.coins<G.price||S.grade<G.g)return;
    S.coins-=G.price;S.own[k]=1;S.stats.buys++;if(!worn(k)&&!(G.slot==='gadget'&&S.gear.g1&&S.gear.g2))equip(k);cash();toast(`${G.ic} ${G.name} : à toi !`,worn(k)?'Équipé d’office. Raymond garde l’emballage.':'À équiper dans l’Arsenal.','gold');ev('buy');again()});
}

function renderShop(){
  refreshAll();subTabs('shop');$('rayFace').innerHTML=pic('client-raymond','🕴️');
  const tab=sub.shop;let h='';
  if(SLOTS[tab])h=`<p class="sub" style="margin:0 0 4px">${{arme:'Une arme à la fois. Le moteur amélioré les booste toutes.',vision:'Pour voir ceux qui ne veulent pas être vus.',lampe:'Indispensable la nuit, et la nuit paie double.',gadget:'Deux gadgets portés à la fois, choisis selon la chasse.'}[tab]}</p>`+GEAR_KEYS.filter(k=>GEAR[k].slot===tab&&k!=='aspi').map(gearRow).join('');
  if(tab==='conso')for(const[k,U]of Object.entries(UPS)){
    const l=S.up[k],max=l>=U.costs.length,c=U.costs[l];
    h+=`<div class="item"><div class="ic">${U.ic}</div><div class="tx"><b>${U.name}</b><span class="dots">${'●'.repeat(l)}${'○'.repeat(U.costs.length-l)}</span><small>${U.desc(l)}</small></div>
      <button class="buy" data-up="${k}" ${max||S.coins<c?'disabled':''}>${max?'Max':c+' 💰'}</button></div>`;
  }
  if(tab==='conso')h='<h3>Consommables</h3>'+(()=>{let c='';for(const k of['lure','glasses']){const I=ITEMS[k];
    c+=`<div class="item"><div class="ic">${pic('item-'+k,I.ic)}</div><div class="tx"><b>${I.name}</b><small>${I.desc}</small><small class="need">En stock : ${S.items[k]||0}</small></div>
      <button class="buy" data-item="${k}" ${S.coins<I.price?'disabled':''}>${I.price} 💰</button></div>`}return c})()+'<h3>Améliorations définitives</h3>'+h;
  if(tab==='style')h+='<h3>Couleur du rayon</h3>';
  if(tab==='style')for(const[k,K]of Object.entries(SKINS)){const own=S.skins[k],cur=S.skin===k;
    const sw=K.c?`background:${K.c}`:'background:conic-gradient(red,orange,yellow,lime,cyan,blue,magenta,red)';
    h+=`<div class="item"><div class="ic"><span style="display:inline-block;width:30px;height:30px;border-radius:50%;${sw}"></span></div><div class="tx"><b>${K.name}</b><small>${cur?'Équipé':own?'Dans ta collection':'Change la couleur du viseur, du rayon et du radar.'}</small></div>
      <button class="buy${own?' g':''}" data-skin="${k}" ${cur||(!own&&S.coins<K.price)?'disabled':''}>${cur?'Équipé':own?'Équiper':K.price+' 💰'}</button></div>`}
  $('shopList').innerHTML=h;bindGear($('shopList'),renderShop);
  const paid=(c)=>{S.coins-=c;S.stats.buys++;cash();ev('buy');renderShop()};
  $('shopList').querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const k=b.dataset.up,c=UPS[k].costs[S.up[k]];if(S.coins<c)return;S.up[k]++;toast(`${UPS[k].ic} ${UPS[k].name} niveau ${S.up[k]} !`,'Raymond jure que ça marche.');paid(c)});
  $('shopList').querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{const k=b.dataset.item,c=ITEMS[k].price;if(S.coins<c)return;S.items[k]=(S.items[k]||0)+1;paid(c)});
  $('shopList').querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{const k=b.dataset.skin;if(S.skins[k]){S.skin=k;save();renderShop();return}const c=SKINS[k].price;if(S.coins<c)return;S.skins[k]=1;S.skin=k;paid(c)});
}

function canCraft(k){const R=ITEMS[k].rec;if(!R||S.grade<ITEMS[k].g)return false;return S.energy>=R.energy&&Object.entries(R).every(([i,n])=>i==='energy'||(S.jar[i]||0)>=n)}
function renderLab(){
  refreshAll();
  $('labList').innerHTML=ITEM_KEYS.filter(k=>ITEMS[k].rec).map(k=>{const I=ITEMS[k],R=I.rec,lock=S.grade<I.g;
    const need=Object.entries(R).map(([i,n])=>i==='energy'?`<span class="${S.energy>=n?'ok':'ko'}">${n} ⚡</span>`:`<span class="${(S.jar[i]||0)>=n?'ok':'ko'}">${n} × ${S.seen[i]?TYPES[i].name:'???'}</span>`).join(' + ');
    return`<div class="item${lock?' locked':''}"><div class="ic">${pic('item-'+k,I.ic)}</div><div class="tx"><b>${I.name}${S.items[k]?` <small style="display:inline">(× ${S.items[k]})</small>`:''}</b><small>${I.desc}</small>
      <small class="need">${lock?`🔒 Grade requis : ${GRADES[I.g].n}`:need}</small></div><button class="buy g" data-craft="${k}" ${canCraft(k)?'':'disabled'}>Fabriquer</button></div>`}).join('');
  $('labList').querySelectorAll('[data-craft]').forEach(b=>b.onclick=()=>{const k=b.dataset.craft;if(!canCraft(k))return;
    for(const[i,n]of Object.entries(ITEMS[k].rec)){if(i==='energy')S.energy-=n;else S.jar[i]-=n}
    S.items[k]=(S.items[k]||0)+1;bubbles();toast(`${ITEMS[k].ic} ${ITEMS[k].name} fabriqué·e !`,ITEMS[k].quip);ev('craft');renderLab()});
}

let ficheK=null;
const where=T=>T.place?PLACES[T.place].ic+' '+PLACES[T.place].name:T.night?'🌙 Sort la nuit':T.ir?'🥽 Invisible à l’œil nu':'';
function renderBook(){
  const n=seenCount(),tot=KEYS.reduce((a,k)=>a+(S.caught[k]||0),0);
  $('bookSum').textContent=`${n} esprits découverts sur ${KEYS.length} (${Math.round(n/KEYS.length*100)} %) · ${tot} captures au total`;
  $('bookBar').style.width=(n/KEYS.length*100)+'%';
  $('bookGrid').innerHTML=KEYS.map(k=>{const T=TYPES[k],seen=S.seen[k];
    return`<button class="sp${S.newSeen[k]?' new':''}" data-f="${k}"><canvas width="168" height="168" data-k="${k}"></canvas><b>${seen?T.name:'???'}</b><i style="color:${RAR[T.rar]}">${T.rar}</i><br><small style="color:var(--muted)">${seen?`× ${S.caught[k]||0} capturé${(S.caught[k]||0)>1?'s':''}`:S.grade<T.g?'🔒 '+GRADES[T.g].n:where(T)||'Jamais vu'}</small></button>`}).join('');
  $('bookGrid').querySelectorAll('canvas').forEach(c=>thumb(c,c.dataset.k,!S.seen[c.dataset.k]));
  $('bookGrid').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>openFiche(b.dataset.f));
}
function openFiche(k){
  ficheK=k;const T=TYPES[k],seen=S.seen[k];
  if(S.newSeen[k]){delete S.newSeen[k];save()}
  $('fName').textContent=seen?T.name:'Esprit inconnu';
  $('fMeta').innerHTML=`<span class="rar" style="background:${RAR[T.rar]}">${T.rar}</span> <span class="chip">💰 ${price(k)}</span>${where(T)?` <span class="chip">${where(T)}</span>`:''} <span class="chip">🫙 ${S.caught[k]||0} capturé${(S.caught[k]||0)>1?'s':''}</span>`;
  const I=T.info;
  $('fFacts').innerHTML=seen?`<p><b>Description</b>${I.bio}</p><p><b>Habitat</b>${I.hab}</p><p><b>Aime</b>${I.aime}</p><p><b>Déteste</b>${I.deteste}</p><p><b>Conseil de chasse</b>${I.astuce}</p><p><b>Dernière parole connue</b>« ${T.says[0]} »</p>`
    :`<p><b>Fiche classée secret-défense</b>${S.grade<T.g?`Cet esprit ne se montre qu’aux chasseurs de grade « ${GRADES[T.g].n} » ou plus.`:where(T)?`Où le trouver : ${where(T)}.`:'Il rôde quelque part. Capture-le pour débloquer sa fiche.'}</p><p><b>Indice</b>${I.astuce.split(':')[0].trim().replace(/\.$/,'')}.</p>`;
  show('fiche');
}
(function ficheLoop(n){if(ficheK&&!$('fiche').hidden){const c=$('ficheCv'),x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,400,400);
  drawSpirit(x,ficheK,200,250+Math.sin(n/500)*8,TYPES[ficheK].size>15?90:100,n/1000,S.seen[ficheK]?Math.max(.8,TYPES[ficheK].alpha):1,0,{dark:!S.seen[ficheK],pose:ficheK==='selfie'&&(n/1000)%4<1,flash:ficheK==='selfie'&&(n/1000)%4<.3})}
  requestAnimationFrame(ficheLoop)})(0);

let chalTab='day';
$('tabDay').onclick=()=>{chalTab='day';renderChal()};$('tabTro').onclick=()=>{chalTab='tro';renderChal()};
function renderChal(){
  ensureDaily();
  $('tabDay').className=chalTab==='day'?'on':'';$('tabTro').className=chalTab==='tro'?'on':'';
  let h='';
  if(chalTab==='day'){
    h=S.daily.list.map((q,i)=>{const done=q.prog>=q.goal;
      return`<div class="item"><div class="ic">${q.claimed?'✅':done?'🎁':'🎯'}</div><div class="tx"><b>${q.text}</b><small>Récompense : ${q.rw} 💰 + 25 XP</small><div class="prog"><i style="width:${q.prog/q.goal*100}%"></i></div><small>${Math.min(q.prog,q.goal)} / ${q.goal}</small></div>
      <button class="buy p" data-q="${i}" ${done&&!q.claimed?'':'disabled'}>${q.claimed?'Fait':'Récupérer'}</button></div>`}).join('')+
      '<p class="fine">Nouveaux défis chaque jour à minuit. Les fantômes, eux, ne dorment jamais.</p>';
  }else{
    h=TROPHIES.map(T=>{const st=S.troph[T.id];
      return`<div class="item${st?'':' locked'}"><div class="ic">${st?T.ic:'🔒'}</div><div class="tx"><b>${T.name}</b><small>${T.desc}</small><small>Récompense : ${T.rw} 💰 + 50 XP</small></div>
      <button class="buy p" data-t="${T.id}" ${st==='ready'?'':'disabled'}>${st==='done'?'Obtenu':'Récupérer'}</button></div>`}).join('');
  }
  $('chalList').innerHTML=h;
  $('chalList').querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const q=S.daily.list[b.dataset.q];if(q.claimed||q.prog<q.goal)return;q.claimed=true;S.coins+=q.rw;cash();addXp(25);toast(`+${q.rw} crédits`,'Défi encaissé. Raymond est jaloux.');save();renderChal();refreshBadges()});
  $('chalList').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const T=TROPHIES.find(x=>x.id===b.dataset.t);if(S.troph[T.id]!=='ready')return;S.troph[T.id]='done';S.coins+=T.rw;fanfare();addXp(50);toast(`${T.ic} ${T.name}`,`+${T.rw} crédits. Ce trophée est en plastique, mais il brille.`,'gold');save();renderChal();refreshBadges()});
}

function renderItems(){
  const L=ITEM_KEYS.filter(k=>S.items[k]>0),el=$('items');
  el.hidden=!run||!L.length;
  el.innerHTML=L.map(k=>`<button data-use="${k}" aria-label="${ITEMS[k].name}">${pic('item-'+k,ITEMS[k].ic)}<b>${S.items[k]}</b></button>`).join('');
  el.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>useItem(b.dataset.use));
}

/* ---- Outils en chasse : infrarouge et vraie lampe du téléphone ---- */
let torchOn=false;
const torchTrack=()=>{const tr=camOn&&video.srcObject?.getVideoTracks?.()[0];return tr&&tr.getCapabilities?.().torch?tr:null};
function setTorch(on){const tr=torchTrack();if(!tr){torchOn=false;return}if(on===torchOn)return;torchOn=on;tr.applyConstraints({advanced:[{torch:on}]}).catch(()=>{torchOn=false;renderTools()})}
function renderTools(){
  const el=$('tools');if(!run){el.hidden=true;return}
  let h='';
  if(vision()?.ir)h+=`<button id="irBtn" class="${run.ir?'on':''}" aria-label="Vision infrarouge" aria-pressed="${run.ir}">🥽</button>`;
  if(lampe()&&useAR()&&torchTrack())h+=`<button id="torchBtn" class="${torchOn?'on':''}" aria-label="Lampe du téléphone" aria-pressed="${torchOn}">🔦</button>`;
  el.innerHTML=h;el.hidden=!h;
  if($('irBtn'))$('irBtn').onclick=()=>{if(!run.ir&&run.irB<.15)return toast('Batterie presque vide.','Laisse-la recharger quelques secondes.');run.ir=!run.ir;tone(run.ir?1200:500,.12,'sine',.08);renderTools()};
  if($('torchBtn'))$('torchBtn').onclick=()=>{setTorch(!torchOn);renderTools()};
}

/* ---- Menu principal et réglages ---- */
function renderStart(){
  const played=S.stats.caps>0||S.xp>0;
  $('go').textContent=played?'Continuer':'Jouer';
  $('saveLine').textContent=played?`${GRADES[S.grade].n} · ${S.coins} 💰 · ${seenCount()}/${KEYS.length} esprits`:'SpectroScan 3000 · licence de chasse n°0000 (périmée)';
}
let backTo='start';
function renderSettings(){
  $('setName').value=S.name;
  document.querySelectorAll('[data-opt]').forEach(b=>{const k=b.dataset.opt,on=k==='sound'?S.sound:S.opts[k];b.textContent=on?'Oui':'Non';b.classList.toggle('g',!!on);b.setAttribute('aria-pressed',!!on)});
  $('setSens').value=S.opts.sens;
}
document.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{const k=b.dataset.opt;if(k==='sound'){S.sound=!S.sound;if(S.sound){audio();jingle()}}else S.opts[k]=!S.opts[k];if(k==='vib')buzz(60);save();renderSettings()});
$('setName').oninput=e=>{S.name=e.target.value.slice(0,24);save()};
$('setSens').oninput=e=>{S.opts.sens=+e.target.value;save()};
document.querySelectorAll('[data-settings]').forEach(b=>b.onclick=()=>{backTo=b.dataset.settings;open('settings')});
$('setBack').onclick=()=>open(backTo);
$('helpBtn').onclick=()=>show('help');

/* ---- Boutons ---- */
$('huntBtn').onclick=()=>{audio();open('modes')};
let resetArm=0;
$('resetBtn').onclick=()=>{
  if(Date.now()-resetArm>4000){resetArm=Date.now();$('resetBtn').textContent='Vraiment ? Tape encore pour tout effacer';setTimeout(()=>$('resetBtn').textContent='Effacer la sauvegarde',4000);return}
  S=fresh();S.grade=0;save();ensureDaily();refreshAll();renderSettings();$('resetBtn').textContent='Sauvegarde effacée. Bob ne se souvient plus de toi.';
};
$('menuBtn').onclick=()=>{if(!run)return;paused=true;release();
  const M=run.M;$('pauseInfo').textContent=`${M.ic} ${M.name} · ${run.caps} capture${run.caps>1?'s':''}`;
  $('quitBtn').textContent=run.mode==='libre'?'Retour au QG':run.m?'Abandonner la mission':'Abandonner (le score compte)';
  $('modeInfo').textContent=(useAR()?'Caméra active':PLACES[run.place].name)+' · '+(gyro?'gyroscope':'glisse pour regarder');
  show('pause')};
$('resumeBtn').onclick=()=>{show(null);paused=false};
$('quitBtn').onclick=()=>{if(run){run.end=true;run.quit=true}show(null);paused=false};
$('hubBtn').onclick=()=>open('hub');

const suck=$('suck');
const press=e=>{e.preventDefault();if(paused||!run)return;holding=true;suck.classList.add('on');if(arme().kind==='suck'&&!run.jam)suckStart();try{suck.setPointerCapture(e.pointerId)}catch(_){}};
function release(){holding=false;suck.classList.remove('on');suckStop()}
suck.addEventListener('pointerdown',press);suck.addEventListener('pointerup',release);suck.addEventListener('pointercancel',release);
suck.addEventListener('contextmenu',e=>e.preventDefault());

let drag=null;
view.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId}});
addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||gyro)return;const k=S.opts.sens/pxDeg();yaw-=(e.clientX-drag.x)*k;pitch=Math.max(-40,Math.min(45,pitch+(e.clientY-drag.y)*k));drag.x=e.clientX;drag.y=e.clientY});
addEventListener('pointerup',e=>{if(drag&&e.pointerId===drag.id)drag=null});
const keys={};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.code==='Space'&&run&&!paused&&!holding){holding=true;suck.classList.add('on');if(arme().kind==='suck'&&!run.jam)suckStart();e.preventDefault()}keys[e.key]=1});
addEventListener('keyup',e=>{if(e.code==='Space')release();keys[e.key]=0});
setInterval(()=>{if(gyro||!run)return;if(keys.ArrowLeft)yaw-=1.6;if(keys.ArrowRight)yaw+=1.6;if(keys.ArrowUp)pitch=Math.min(45,pitch+1.2);if(keys.ArrowDown)pitch=Math.max(-40,pitch-1.2)},16);

let started=false;
$('go').onclick=async()=>{
  audio();
  if(!started){
    started=true;
    try{if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==='function')await DeviceOrientationEvent.requestPermission()}catch(e){}
    addEventListener('deviceorientation',onOrient);
    try{
      const st=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
      video.srcObject=st;await video.play();video.style.display='block';camOn=true;
    }catch(e){camOn=false}
  }
  jingle();open('hub');
  if(S.stats.caps===0)setTimeout(()=>toast('Bienvenue au QG, stagiaire !','Commence par une chasse, ou va voir ta première cliente dans Missions.'),600);
};

const lc=$('logo').getContext('2d');
(function logo(n){if(!$('start').hidden){lc.clearRect(0,0,360,360);
  if(IMG.logo){const im=IMG.logo,s=Math.min(340/im.width,340/im.height);lc.drawImage(im,180-im.width*s/2,180-im.height*s/2+Math.sin(n/600)*8,im.width*s,im.height*s)}
  else drawSpirit(lc,'bob',180,200+Math.sin(n/600)*10,80,n/1000,.95,0)}
  requestAnimationFrame(logo)})(0);

if(location.hash==='#debug')window.GH={get S(){return S},set S(v){S=v},step,render,look:(a,b=0)=>{yaw=a;pitch=b;updateCam()},place:k=>S.place=k,openBrief,missions:MISSIONS,pause:v=>paused=v,hold:v=>holding=v,spirits:()=>spirits,run:()=>run,fx:()=>fx,startRun,endRun,capture,addXp,open,save,refreshAll};
hot?.ready?hot.ready(d=>load(d)):load(hot?.data);
renderStart();
requestAnimationFrame(loop);
