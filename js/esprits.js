/* =====================================================================
   DESSIN DES ESPRITS
   ===================================================================== */
function sheet(c,r,t){
  const h=r*1.25;
  c.beginPath();c.moveTo(-r,0);c.arc(0,0,r,Math.PI,0);
  c.lineTo(r+Math.sin(t*2.6)*r*.1,h);
  for(let i=0;i<4;i++){const x0=r-2*r*i/4,x1=r-2*r*(i+1)/4;c.quadraticCurveTo((x0+x1)/2,h+r*.42+Math.sin(t*4+i*1.7)*r*.14,x1,h)}
  c.lineTo(-r+Math.sin(t*2.6+1)*r*.1,h);c.lineTo(-r,0);c.closePath();
}
function eyes(c,r,t,ph,square){
  const blink=((t+ph)%4.2)<.13;
  for(const s of[-1,1]){
    c.save();c.translate(s*r*.36,-r*.08);
    if(blink){c.strokeStyle='#1a1430';c.lineWidth=r*.07;c.beginPath();c.moveTo(-r*.12,0);c.lineTo(r*.12,0);c.stroke()}
    else if(square){c.fillStyle='#0b2b38';c.fillRect(-r*.12,-r*.14,r*.24,r*.24);c.fillStyle='#fff';c.fillRect(-r*.06,-r*.1,r*.08,r*.08)}
    else{c.fillStyle='#1a1430';c.beginPath();c.ellipse(0,0,r*.15,r*.21,0,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-r*.05,-r*.08,r*.055,0,7);c.fill()}
    c.restore();
  }
}
// Version « caméra thermique » d'une illustration, calculée une seule fois
const HOT={};
function hotImg(k){
  if(HOT[k])return HOT[k];
  const im=IMG[k],cv=document.createElement('canvas');cv.width=cv.height=192;const x=cv.getContext('2d');
  x.drawImage(im,0,0,192,192);x.globalCompositeOperation='source-atop';
  const g=x.createRadialGradient(96,90,10,96,96,100);g.addColorStop(0,'#fff6a8');g.addColorStop(.45,'#ff9a1f');g.addColorStop(1,'#e01f5a');
  x.globalAlpha=.78;x.fillStyle=g;x.fillRect(0,0,192,192);return HOT[k]=cv;
}
function drawSpirit(c,type,x,y,r,t,alpha,ph=0,opt={}){
  const T=TYPES[type];
  c.save();c.translate(x,y-r*.55);c.globalAlpha=Math.max(0,Math.min(1,alpha));
  c.rotate(Math.sin(t*1.3+ph)*.12+(opt.spin||0));
  if(opt.dark){sheet(c,r,t+ph);c.fillStyle='rgba(120,110,160,.5)';c.fill();c.fillStyle='#fff';c.font=`700 ${r*.8}px Fredoka`;c.textAlign='center';c.fillText('?',0,r*.35);c.restore();return}
  c.shadowColor=opt.hot?'#ff3b00':T.glow;c.shadowBlur=r*(opt.hot?1.4:.7);
  // Illustration fournie : elle remplace le dessin
  if(IMG[type]){const im=opt.hot?hotImg(type):IMG[type],w=r*2.8,h=w*im.height/im.width;c.drawImage(im,-w/2,r*.35-h/2,w,h);c.restore();return}
  if(type==='roi'){c.fillStyle='#b0203f';c.beginPath();c.moveTo(-r*.8,-r*.3);c.quadraticCurveTo(-r*1.6,r*1.1,-r*1.3+Math.sin(t*2)*r*.1,r*1.85);c.lineTo(r*1.3+Math.sin(t*2+1)*r*.1,r*1.85);c.quadraticCurveTo(r*1.6,r*1.1,r*.8,-r*.3);c.fill()}
  if(type==='wifi'&&opt.glitch){
    c.save();c.translate(-r*.12,0);sheet(c,r,t);c.fillStyle='rgba(255,60,120,.6)';c.fill();c.restore();
    c.save();c.translate(r*.12,0);sheet(c,r,t);c.fillStyle='rgba(60,180,255,.6)';c.fill();c.restore();
  }
  sheet(c,r,t+ph);if(opt.hot){const g=c.createRadialGradient(0,r*.2,r*.1,0,r*.3,r*1.5);g.addColorStop(0,'#fff6a8');g.addColorStop(.45,'#ff9a1f');g.addColorStop(1,'#e01f5a');c.fillStyle=g}else c.fillStyle=T.col;c.fill();c.shadowBlur=0;
  c.fillStyle='rgba(255,255,255,.45)';c.beginPath();c.ellipse(-r*.45,-r*.5,r*.18,r*.3,-.5,0,7);c.fill();
  const ink='#1a1430';
  if(type==='bob'){
    eyes(c,r,t,ph);
    c.fillStyle=ink;c.beginPath();c.ellipse(0,r*.42,r*.18,r*.24+Math.sin(t*3)*r*.04,0,0,7);c.fill();
    c.fillStyle='#ff7aa8';c.beginPath();c.ellipse(0,r*.58,r*.1,r*.09,0,0,7);c.fill();
  }else if(type==='gerard'){
    eyes(c,r,t,ph);
    c.fillStyle='#2b1f3a';c.beginPath();c.ellipse(-r*.12,-r*.98,r*.62,r*.2,-.25,0,7);c.fill();c.fillRect(-r*.16,-r*1.24,r*.08,r*.16);
    c.fillStyle='#7a4a2a';
    for(const s of[-1,1]){c.beginPath();c.moveTo(0,r*.3);c.quadraticCurveTo(s*r*.3,r*.15,s*r*.48,r*.32);c.quadraticCurveTo(s*r*.3,r*.45,0,r*.36);c.fill()}
    c.strokeStyle=ink;c.lineWidth=r*.06;c.beginPath();c.arc(r*.05,r*.42,r*.16,.3,2.2);c.stroke();
  }else if(type==='mamie'){
    c.fillStyle='#bfb8cc';c.beginPath();c.arc(0,-r*1.02,r*.34,0,7);c.fill();
    c.fillStyle='#ff8fc1';for(const a of[-.9,0,.9]){c.save();c.translate(Math.sin(a)*r*.4,-r*1.05-Math.cos(a)*r*.18);c.rotate(a);c.fillRect(-r*.1,-r*.05,r*.2,r*.1);c.restore()}
    eyes(c,r,t,ph);
    c.strokeStyle='#5b4a7a';c.lineWidth=r*.05;for(const s of[-1,1]){c.beginPath();c.arc(s*r*.36,-r*.08,r*.24,0,7);c.stroke()}
    c.beginPath();c.moveTo(-r*.12,-r*.08);c.lineTo(r*.12,-r*.08);c.stroke();
    c.strokeStyle=ink;c.lineWidth=r*.06;c.beginPath();c.arc(0,r*.3,r*.16,.3,2.8);c.stroke();
    c.strokeStyle='#c9a36a';c.lineWidth=r*.05;const k=Math.sin(t*6)*r*.06;
    c.beginPath();c.moveTo(r*.5,r*.6+k);c.lineTo(r*1.1,r*.2);c.moveTo(r*.55,r*.45-k);c.lineTo(r*1.15,r*.5);c.stroke();
    c.fillStyle='#e2425f';c.beginPath();c.arc(r*.75,r*.82,r*.2,0,7);c.fill();
  }else if(type==='wifi'){
    eyes(c,r,t,ph,true);
    c.fillStyle='#0b2b38';for(let i=0;i<4;i++)c.fillRect(-r*.3+i*r*.16,r*.4,r*.1,r*.07);
    c.strokeStyle='#36d6ff';c.lineWidth=r*.08;c.lineCap='round';
    for(let i=1;i<=3;i++){c.globalAlpha*=((t*3|0)%4>=i)?1:.35;c.beginPath();c.arc(0,-r*.9,r*.18*i,-2.3,-.84);c.stroke();c.globalAlpha=Math.max(0,Math.min(1,alpha))}
    c.lineCap='butt';
  }else if(type==='timide'){
    c.fillStyle='rgba(255,110,160,.55)';for(const s of[-1,1]){c.beginPath();c.ellipse(s*r*.5,r*.18,r*.16,r*.09,0,0,7);c.fill()}
    eyes(c,r,t,ph);
    const cover=opt.shy?1:0;
    c.fillStyle=T.col;c.strokeStyle='rgba(200,110,150,.8)';c.lineWidth=r*.04;
    for(const s of[-1,1]){c.beginPath();c.ellipse(s*r*(.75-cover*.39),-r*.05+(1-cover)*r*.55,r*.2,r*.17,0,0,7);c.fill();c.stroke()}
    c.strokeStyle=ink;c.lineWidth=r*.05;c.beginPath();c.moveTo(-r*.12,r*.42);c.quadraticCurveTo(-r*.06,r*.36,0,r*.42);c.quadraticCurveTo(r*.06,r*.48,r*.12,r*.42);c.stroke();
  }else if(type==='chaussette'){
    eyes(c,r,t,ph);
    c.fillStyle=ink;c.beginPath();c.arc(0,r*.3,r*.34,.15,Math.PI-.15);c.fill();
    c.fillStyle='#fff';c.fillRect(-r*.2,r*.34,r*.12,r*.1);c.fillRect(r*.06,r*.34,r*.12,r*.1);
    c.save();c.translate(r*1.05,r*.3);c.rotate(.5+Math.sin(t*8)*.2);
    for(let i=0;i<4;i++){c.fillStyle=i%2?'#fff':'#e2425f';c.fillRect(-r*.16,-r*.5+i*r*.18,r*.32,r*.18)}
    c.fillStyle='#e2425f';c.beginPath();c.ellipse(r*.12,r*.25,r*.28,r*.16,0,0,7);c.fill();c.restore();
  }else if(type==='frigo'){
    c.fillStyle='#3d7be0';c.beginPath();c.ellipse(0,-r*.78,r*.72,r*.42,0,Math.PI,0);c.fill();c.fillRect(-r*.76,-r*.82,r*1.52,r*.16);
    c.fillStyle='#fff';c.beginPath();c.arc(0,-r*1.24,r*.17,0,7);c.fill();
    eyes(c,r,t,ph);
    const ch=Math.abs(Math.sin(t*14))*r*.06;
    c.fillStyle='#fff';c.strokeStyle=ink;c.lineWidth=r*.04;c.fillRect(-r*.22,r*.3,r*.44,r*.16+ch);c.strokeRect(-r*.22,r*.3,r*.44,r*.16+ch);
    c.beginPath();for(let i=1;i<4;i++){c.moveTo(-r*.22+i*r*.11,r*.3);c.lineTo(-r*.22+i*r*.11,r*.46+ch)}c.stroke();
    c.fillStyle='#e2425f';c.fillRect(-r*.92,r*.64,r*1.84,r*.2);c.fillRect(r*.35,r*.7,r*.22,r*.62+Math.sin(t*3)*r*.06);
    c.fillStyle='#fff';for(let i=0;i<5;i++)c.fillRect(-r*.85+i*r*.38,r*.64,r*.1,r*.2);
  }else if(type==='comptable'){
    c.strokeStyle=ink;c.lineWidth=r*.05;c.beginPath();c.moveTo(-r*.5,-r*.8);c.quadraticCurveTo(0,-r*1.2,r*.55,-r*.78);c.stroke();
    eyes(c,r,t,ph);
    c.strokeStyle='#2b1f3a';c.lineWidth=r*.06;for(const s of[-1,1])c.strokeRect(s*r*.36-r*.2,-r*.25,r*.4,r*.32);
    c.beginPath();c.moveTo(-r*.16,-r*.1);c.lineTo(r*.16,-r*.1);c.moveTo(-r*.15,r*.36);c.lineTo(r*.15,r*.36);c.stroke();
    c.fillStyle='#2f4fb0';c.beginPath();c.moveTo(-r*.1,r*.56);c.lineTo(r*.1,r*.56);c.lineTo(r*.16,r*1.05);c.lineTo(0,r*1.2);c.lineTo(-r*.16,r*1.05);c.closePath();c.fill();
    c.save();c.translate(-r*1.02,r*.62);c.rotate(-.2);c.fillStyle='#555a6e';c.fillRect(-r*.22,-r*.3,r*.44,r*.6);c.fillStyle='#b8f5c8';c.fillRect(-r*.16,-r*.24,r*.32,r*.14);
    c.fillStyle='#ddd';for(let i=0;i<3;i++)for(let j=0;j<3;j++)c.fillRect(-r*.15+i*r*.11,-r*.04+j*r*.1,r*.07,r*.06);c.restore();
  }else if(type==='selfie'){
    c.fillStyle='#1a1430';for(const s of[-1,1]){c.beginPath();c.ellipse(s*r*.3,-r*.8,r*.2,r*.12,0,0,7);c.fill()}c.fillRect(-r*.12,-r*.83,r*.24,r*.05);
    eyes(c,r,t,ph);
    c.strokeStyle=ink;c.lineWidth=r*.04;for(const s of[-1,1])for(let i=0;i<3;i++){c.beginPath();c.moveTo(s*r*(.26+i*.08),-r*.26);c.lineTo(s*r*(.26+i*.12),-r*.4);c.stroke()}
    c.fillStyle='#ff3d8b';c.beginPath();c.ellipse(-r*.07,r*.36,r*.09,r*.07,0,0,7);c.ellipse(r*.07,r*.36,r*.09,r*.07,0,0,7);c.fill();
    c.save();c.translate(r*1.05,opt.pose?-r*.35:r*.35);c.rotate(.25);c.fillStyle='#222';c.beginPath();c.roundRect(-r*.18,-r*.32,r*.36,r*.64,r*.06);c.fill();c.fillStyle='#ff8fd0';c.fillRect(-r*.13,-r*.25,r*.26,r*.48);
    if(opt.flash){c.fillStyle='rgba(255,255,255,.95)';c.shadowColor='#fff';c.shadowBlur=r;c.beginPath();c.arc(0,-r*.22,r*.35,0,7);c.fill();c.shadowBlur=0}c.restore();
  }else if(type==='bebe'){
    c.strokeStyle='#e0a84a';c.lineWidth=r*.07;c.beginPath();c.arc(r*.05,-r*1.05,r*.14,Math.PI*.2,Math.PI*1.7);c.stroke();
    eyes(c,r,t,ph);
    c.fillStyle='rgba(255,140,170,.5)';for(const s of[-1,1]){c.beginPath();c.ellipse(s*r*.6,r*.15,r*.13,r*.08,0,0,7);c.fill()}
    c.fillStyle='#ff8fc1';c.beginPath();c.ellipse(0,r*.38,r*.26,r*.14,0,0,7);c.fill();c.strokeStyle='#ff5fa8';c.lineWidth=r*.06;c.beginPath();c.arc(0,r*.44,r*.13,0,7);c.stroke();
  }else if(type==='raleur'){
    eyes(c,r,t,ph);
    c.strokeStyle=ink;c.lineWidth=r*.09;c.lineCap='round';
    for(const s of[-1,1]){c.beginPath();c.moveTo(s*r*.58,-r*.42);c.lineTo(s*r*.16,-r*.26);c.stroke()}
    c.lineWidth=r*.07;c.beginPath();c.arc(0,r*.58,r*.2,Math.PI+.4,-.4);c.stroke();c.lineCap='butt';
    c.fillStyle=T.col;c.strokeStyle='rgba(60,70,50,.55)';c.lineWidth=r*.04;c.beginPath();c.ellipse(0,r*.88,r*.66,r*.16,.08,0,7);c.fill();c.stroke();
    c.fillStyle='rgba(150,150,150,.55)';for(let i=0;i<3;i++){const k=(t*.8+i/3)%1;c.beginPath();c.arc(r*.7+k*r*.3,-r*.9-k*r*.6,r*(.08+k*.12),0,7);c.fill()}
  }else if(type==='roi'){
    eyes(c,r,t,ph);
    c.fillStyle=T.col;for(const s of[-1,1])c.fillRect(s*r*.36-r*.2,-r*.36,r*.4,r*.18);
    c.fillStyle='#8a6a2a';for(const s of[-1,1]){c.beginPath();c.moveTo(0,r*.22);c.quadraticCurveTo(s*r*.35,r*.05,s*r*.58,r*.2);c.quadraticCurveTo(s*r*.3,r*.4,0,r*.29);c.fill()}
    c.fillStyle='#ffcf4a';c.strokeStyle='#b8860b';c.lineWidth=r*.04;c.beginPath();c.moveTo(-r*.5,-r*.82);c.lineTo(-r*.56,-r*1.3);c.lineTo(-r*.27,-r*1.05);c.lineTo(0,-r*1.42);c.lineTo(r*.27,-r*1.05);c.lineTo(r*.56,-r*1.3);c.lineTo(r*.5,-r*.82);c.closePath();c.fill();c.stroke();
    c.fillStyle='#e2425f';c.beginPath();c.arc(0,-r*.98,r*.08,0,7);c.fill();c.fillStyle='#36d6ff';for(const s of[-1,1]){c.beginPath();c.arc(s*r*.33,-r*.94,r*.06,0,7);c.fill()}
    c.fillStyle='#fff';c.beginPath();c.ellipse(0,r*.72,r*.88,r*.18,0,0,7);c.fill();c.fillStyle=ink;for(let i=-3;i<=3;i++)c.fillRect(i*r*.22-r*.02,r*.68,r*.05,r*.08);
  }else if(type==='lulu'){
    c.strokeStyle='#d9a520';c.lineWidth=r*.07;c.beginPath();c.moveTo(0,-r);c.lineTo(0,-r*1.25);c.stroke();
    c.fillStyle='#ffd23d';c.beginPath();c.moveTo(-r*.55,-r*.72);c.quadraticCurveTo(0,-r*1.5,r*.55,-r*.72);c.quadraticCurveTo(0,-r*.95,-r*.55,-r*.72);c.fill();
    eyes(c,r,t,ph);c.strokeStyle=ink;c.lineWidth=r*.06;c.beginPath();c.arc(0,r*.25,r*.2,.3,2.8);c.stroke();
    c.fillStyle='#ff9f1c';for(let i=0;i<3;i++){c.beginPath();c.arc(-r*.4+i*r*.4,r*.85,r*.09,0,7);c.fill()}
  }else if(type==='somnambule'){
    c.fillStyle='#4f62d8';c.beginPath();c.moveTo(-r*.75,-r*.62);c.quadraticCurveTo(0,-r*1.7,r*1.15,-r*.75+Math.sin(t*2)*r*.08);c.quadraticCurveTo(r*.4,-r*.85,r*.75,-r*.62);c.closePath();c.fill();
    c.fillStyle='#fff';c.fillRect(-r*.8,-r*.72,r*1.6,r*.2);c.beginPath();c.arc(r*1.15,-r*.7,r*.15,0,7);c.fill();
    if(opt.awake)eyes(c,r,t,ph);else{c.strokeStyle=ink;c.lineWidth=r*.07;for(const s of[-1,1]){c.beginPath();c.arc(s*r*.36,-r*.12,r*.15,.3,2.8);c.stroke()}}
    c.fillStyle=ink;c.beginPath();c.ellipse(0,r*.35,r*.12,r*(.1+.06*Math.sin(t*2)),0,0,7);c.fill();
    c.fillStyle=T.col;c.strokeStyle='rgba(60,70,130,.6)';c.lineWidth=r*.04;for(const s of[-1,1]){c.beginPath();c.ellipse(s*r*.7,r*.5,r*.34,r*.14,s*-.15,0,7);c.fill();c.stroke()}
  }else if(type==='incognito'){
    c.fillStyle='#8a6b42';c.beginPath();c.moveTo(-r,r*.5);c.lineTo(r,r*.5);c.lineTo(r*1.02,r*1.25);c.lineTo(-r*1.02,r*1.25);c.fill();c.fillStyle='#6d5230';c.fillRect(-r,r*.8,r*2,r*.14);
    c.fillStyle='#4a3a28';c.beginPath();c.ellipse(0,-r*.62,r*1.1,r*.18,0,0,7);c.fill();c.beginPath();c.roundRect(-r*.6,-r*1.25,r*1.2,r*.65,r*.2);c.fill();c.fillStyle='#1a1430';c.fillRect(-r*.6,-r*.82,r*1.2,r*.13);
    c.fillStyle='#14101f';for(const s of[-1,1]){c.beginPath();c.roundRect(s*r*.36-r*.25,-r*.25,r*.5,r*.32,r*.1);c.fill()}c.fillRect(-r*.15,-r*.18,r*.3,r*.06);
    c.fillStyle='#2b1f1a';for(const s of[-1,1]){c.beginPath();c.ellipse(s*r*.18,r*.3,r*.2,r*.09,s*.3,0,7);c.fill()}
  }else if(type==='baron'){
    c.fillStyle='#fff';c.beginPath();for(let i=-3;i<=3;i++)c.arc(i*r*.27,-r*.55,r*.2,0,7);c.fill();
    c.save();c.translate(r*.95,r*.45);c.scale(.62,.62);c.fillStyle=T.col;c.beginPath();c.arc(0,0,r*.85,0,7);c.fill();c.strokeStyle='rgba(80,50,130,.6)';c.lineWidth=r*.06;c.stroke();
    eyes(c,r*.9,t,ph);c.fillStyle='#e8e2f4';for(const s of[-1,1])for(let i=0;i<3;i++){c.beginPath();c.arc(s*r*.85,-r*.5+i*r*.38,r*.24,0,7);c.fill()}
    c.strokeStyle=ink;c.lineWidth=r*.08;c.beginPath();c.moveTo(-r*.4,r*.28);c.quadraticCurveTo(0,r*.12,r*.4,r*.28);c.stroke();c.restore();
    c.fillStyle='#6b2f9a';c.beginPath();c.moveTo(-r*.25,-r*.35);c.lineTo(r*.25,-r*.35);c.lineTo(0,r*.1);c.fill();c.fillStyle='#ffcf4a';for(let i=0;i<3;i++){c.beginPath();c.arc(-r*.05,r*.3+i*r*.28,r*.07,0,7);c.fill()}
  }else if(type==='caddie'){
    eyes(c,r,t,ph);c.fillStyle=ink;c.beginPath();c.ellipse(0,r*.25,r*.22,r*.14,0,0,7);c.fill();
    c.strokeStyle='#9aa4b8';c.lineWidth=r*.07;c.beginPath();c.moveTo(-r*1.25,r*.3);c.lineTo(-r*1.05,r*.45);c.lineTo(r*1.05,r*.45);c.lineTo(r*.85,r*1.2);c.lineTo(-r*.8,r*1.2);c.lineTo(-r*1.05,r*.45);
    for(let i=-2;i<=2;i++){c.moveTo(i*r*.35,r*.45);c.lineTo(i*r*.3,r*1.2)}c.moveTo(-r*.95,r*.82);c.lineTo(r*.95,r*.82);c.stroke();
    c.fillStyle='#333';for(const s of[-1,1]){c.beginPath();c.arc(s*r*.6,r*1.45+Math.sin(t*20+s)*r*.04,r*.15,0,7);c.fill()}
    c.fillStyle='#e2425f';c.fillRect(-r*.2,r*.55,r*.4,r*.24);c.fillStyle='#fff';c.font=`700 ${r*.2}px Fredoka`;c.textAlign='center';c.fillText('-50%',0,r*.74);
  }else if(type==='controleur'){
    c.fillStyle='#1f4f6b';c.beginPath();c.ellipse(0,-r*.85,r*.85,r*.35,0,Math.PI,0);c.fill();c.fillRect(-r*.8,-r*.88,r*1.6,r*.2);c.fillStyle='#14303f';c.beginPath();c.ellipse(0,-r*.66,r*.7,r*.12,0,0,Math.PI);c.fill();c.fillStyle='#ffcf4a';c.beginPath();c.arc(0,-r*.95,r*.12,0,7);c.fill();
    eyes(c,r,t,ph);c.strokeStyle=ink;c.lineWidth=r*.07;c.beginPath();c.moveTo(-r*.55,-r*.42);c.lineTo(-r*.18,-r*.32);c.moveTo(r*.55,-r*.42);c.lineTo(r*.18,-r*.32);c.moveTo(-r*.18,r*.35);c.lineTo(r*.18,r*.35);c.stroke();
    c.save();c.translate(r*.95,r*.4);c.rotate(.2+Math.sin(t*3)*.1);c.fillStyle='#fff6c8';c.fillRect(-r*.28,-r*.18,r*.56,r*.36);c.strokeStyle='#c98f2a';c.lineWidth=r*.04;c.strokeRect(-r*.28,-r*.18,r*.56,r*.36);c.fillStyle=ink;c.fillRect(-r*.18,-r*.06,r*.36,r*.05);c.restore();
  }else if(type==='croque'){
    c.fillStyle='#1d1826';c.fillRect(-r*.5,-r*1.55,r,r*.75);c.beginPath();c.ellipse(0,-r*.82,r*.85,r*.16,0,0,7);c.fill();c.fillStyle='#e06a80';c.fillRect(-r*.5,-r*1,r,r*.14);
    eyes(c,r,t,ph);c.fillStyle=ink;c.beginPath();c.arc(0,r*.25,r*.25,0,Math.PI);c.fill();
    c.save();c.translate(-r*.85,r*.5);c.rotate(-.3);c.fillStyle='#e8b56a';c.beginPath();c.roundRect(-r*.45,-r*.24,r*.9,r*.18,r*.08);c.fill();c.fillStyle='#ff9fb0';c.fillRect(-r*.45,-r*.08,r*.9,r*.1);c.fillStyle='#8fd15a';c.fillRect(-r*.42,r*.02,r*.84,r*.06);c.fillStyle='#e8b56a';c.beginPath();c.roundRect(-r*.45,r*.07,r*.9,r*.16,r*.08);c.fill();c.restore();
  }else if(type==='moustique'){
    c.fillStyle='rgba(230,255,255,.6)';for(const s of[-1,1]){c.save();c.translate(s*r*.8,-r*.4);c.rotate(s*(.5+Math.sin(t*50)*.35));c.beginPath();c.ellipse(s*r*.5,0,r*.75,r*.3,0,0,7);c.fill();c.restore()}
    eyes(c,r*1.1,t,ph);c.strokeStyle=ink;c.lineWidth=r*.1;c.beginPath();c.moveTo(0,r*.2);c.lineTo(0,r*1.05);c.stroke();
    c.lineWidth=r*.06;for(const s of[-1,1]){c.beginPath();c.moveTo(s*r*.3,-r*.9);c.quadraticCurveTo(s*r*.4,-r*1.4,s*r*.75,-r*1.4);c.stroke()}
  }else if(type==='poltergros'){
    c.strokeStyle=ink;c.lineWidth=r*.1;c.lineCap='round';for(const s of[-1,1]){c.beginPath();c.moveTo(s*r*.62,-r*.5);c.lineTo(s*r*.15,-r*.3);c.stroke()}c.lineCap='butt';eyes(c,r,t,ph);
    c.fillStyle=ink;c.beginPath();c.ellipse(0,r*.45,r*.55,r*(.28+.08*Math.sin(t*5)),0,0,7);c.fill();c.fillStyle='#fff';for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(i*r*.2-r*.08,r*.24);c.lineTo(i*r*.2+r*.08,r*.24);c.lineTo(i*r*.2,r*.4);c.fill()}
    for(let i=0;i<4;i++){const a=t*1.4+i*1.57,x=Math.cos(a)*r*1.45,y=r*.4+Math.sin(a)*r*.45;c.save();c.translate(x,y);c.rotate(a*2);c.fillStyle=['#36d6ff','#ffcf4a','#fff','#ff8fc1'][i];
      if(i%2){c.beginPath();c.ellipse(0,0,r*.24,r*.1,0,0,7);c.fill()}else{c.beginPath();c.moveTo(-r*.1,-r*.22);c.lineTo(r*.1,-r*.22);c.lineTo(r*.18,r*.1);c.lineTo(r*.08,r*.24);c.lineTo(-r*.08,r*.24);c.lineTo(-r*.18,r*.1);c.fill()}c.restore()}
  }
  c.restore();
}
function thumb(cv,k,dark,size=24){
  const x=cv.getContext('2d'),s=cv.width/90;x.setTransform(s,0,0,s,0,0);x.clearRect(0,0,90,90);
  drawSpirit(x,k,45,58,size,1.2,dark?1:Math.max(.75,TYPES[k].alpha),0,{dark});
}

