/* =====================================================================
   DÉCORS : des lieux à 360°, dessinés par le jeu.
   Si img/decor/<id>.jpg existe (salon, manoir, supermarche, camping, cimetiere, metro),
   l'image est tendue tout autour du joueur à la place du dessin.
   Chaque objet : yaw/el = position en degrés (el = sa base), w/h = taille en degrés, d = dessin.
   ===================================================================== */
const box=(c,x,y,w,h,col,r=0)=>{c.fillStyle=col;if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)};
const disc=(c,x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fill()};
const poly=(c,col,...p)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()};
const txt=(c,s,x,y,size,col,f='Fredoka')=>{c.fillStyle=col;c.font=`700 ${size}px ${f}, sans-serif`;c.textAlign='center';c.fillText(s,x,y)};
const halo=(c,col,b,fn)=>{c.save();c.shadowColor=col;c.shadowBlur=b;fn();c.restore()};
const at=(o,yaw,el=-18)=>Object.assign({},o,{yaw,el});

const P_FENETRE={w:24,h:26,d(c,w,h){c.fillStyle='#4a3a2a';c.fillRect(-w/2,-h,w,h);const g=c.createLinearGradient(0,-h,0,0);g.addColorStop(0,'#0d1a4a');g.addColorStop(1,'#2c3f86');c.fillStyle=g;c.fillRect(-w/2+w*.07,-h+h*.07,w*.86,h*.86);halo(c,'#fff6c8',w*.15,()=>disc(c,w*.18,-h*.68,w*.11,w*.11,'#fff6c8'));c.fillStyle='#4a3a2a';c.fillRect(-w*.03,-h,w*.06,h);c.fillRect(-w/2,-h*.52,w,h*.05)}};
const P_CANAPE={w:36,h:15,d(c,w,h){box(c,-w/2,-h,w,h,'#6b2f5a',w*.06);box(c,-w*.42,-h*.55,w*.84,h*.35,'#843a70');for(const x of[-.22,.22])box(c,w*x-w*.18,-h*.95,w*.36,h*.42,'#843a70',w*.04);box(c,w*.05,-h*.85,w*.12,h*.3,'#ffcf4a',w*.02)}};
const P_LAMPE={w:9,h:36,d(c,w,h){box(c,-w*.06,-h*.8,w*.12,h*.8,'#2a2340');box(c,-w*.35,-h*.04,w*.7,h*.04,'#2a2340');halo(c,'#ffb347',w*1.2,()=>poly(c,'#ffd27a',-w*.3,-h*.8,w*.3,-h*.8,w*.18,-h,-w*.18,-h))}};
const P_BIBLIO={w:24,h:42,d(c,w,h){box(c,-w/2,-h,w,h,'#5a3b26');const cols=['#e2425f','#ffcf4a','#36d6ff','#7cffb2','#a58bff','#ff8fc1'];for(let s=0;s<4;s++){const y=-h+h*.06+s*h*.235;box(c,-w/2+w*.05,y+h*.2,w*.9,h*.025,'#3a2616');for(let b=0;b<7;b++){const k=((b*7+s)%3)*h*.01;box(c,-w/2+w*.08+b*w*.12,y+h*.05+k,w*.1,h*.15-k,cols[(b+s*2)%6])}}}};
const P_PORTE={w:17,h:42,d(c,w,h){box(c,-w/2,-h,w,h,'#3d2a1e');box(c,-w*.4,-h*.94,w*.8,h*.4,'#4f3727');box(c,-w*.4,-h*.48,w*.8,h*.44,'#4f3727');disc(c,w*.3,-h*.48,w*.05,w*.05,'#ffcf4a');box(c,-w*.25,-h*.82,w*.5,h*.12,'#fff');txt(c,'NE PAS HANTER',0,-h*.74,w*.055,'#1a1430')}};
const P_TELE={w:26,h:28,d(c,w,h){box(c,-w/2,-h*.35,w,h*.35,'#2b2238');box(c,-w*.42,-h,w*.84,h*.6,'#111');for(let i=0;i<40;i++)box(c,-w*.38+Math.random()*w*.76,-h*.96+Math.random()*h*.52,w*.04,h*.015,`rgba(255,255,255,${Math.random()*.5})`)}};
const P_PLANTE={w:11,h:24,d(c,w,h){poly(c,'#b5562e',-w*.32,-h*.3,w*.32,-h*.3,w*.24,0,-w*.24,0);c.fillStyle='#2f8a55';for(let i=0;i<7;i++){c.save();c.translate(0,-h*.3);c.rotate(-1.2+i*.4);c.beginPath();c.ellipse(0,-h*.32,w*.12,h*.32,0,0,7);c.fill();c.restore()}}};
const P_FRIGO={w:16,h:44,d(c,w,h){box(c,-w/2,-h,w,h,'#d9dbe6',w*.08);box(c,-w/2,-h*.62,w,h*.015,'#b8bacb');box(c,w*.3,-h*.92,w*.06,h*.2,'#b8bacb');box(c,w*.3,-h*.5,w*.06,h*.25,'#b8bacb');['#e2425f','#36d6ff','#ffcf4a'].forEach((k,i)=>disc(c,-w*.2+i*w*.15,-h*.8+i*h*.04,w*.06,w*.06,k))}};
// Manoir
const P_PORTRAIT={w:15,h:20,d(c,w,h){box(c,-w/2,-h,w,h,'#c9992e',w*.04);box(c,-w*.4,-h*.92,w*.8,h*.84,'#2a1a2e');poly(c,'#57203f',-w*.3,-h*.08,w*.3,-h*.08,w*.18,-h*.4,-w*.18,-h*.4);disc(c,0,-h*.56,w*.17,h*.17,'#e6c9b0');disc(c,0,-h*.72,w*.2,h*.08,'#ddd');const k=Math.sin(t*.7)*w*.025;for(const s of[-1,1]){disc(c,s*w*.07,-h*.58,w*.045,w*.035,'#fff');disc(c,s*w*.07+k,-h*.58,w*.02,w*.025,'#1a1430')}box(c,-w*.09,-h*.49,w*.18,h*.02,'#5a3b26')}};
const P_CHEMINEE={w:34,h:34,d(c,w,h){box(c,-w/2,-h,w,h,'#6a6078');box(c,-w*.56,-h*1.04,w*1.12,h*.1,'#8a7f9c');box(c,-w*.3,-h*.62,w*.6,h*.62,'#120c18',w*.05);halo(c,'#ff7a1f',w*.4,()=>{for(let i=0;i<5;i++){const x=-w*.18+i*w*.09,f=h*(.24+.1*Math.sin(t*7+i*2));poly(c,i%2?'#ffcf4a':'#ff7a1f',x-w*.06,0,x+w*.06,0,x+Math.sin(t*5+i)*w*.02,-f)}});for(const x of[-.38,.36]){box(c,w*x-w*.015,-h*1.2,w*.03,h*.16,'#f4ead0');halo(c,'#ffcf4a',w*.1,()=>disc(c,w*x,-h*1.24,w*.012,h*.04,'#ffe07a'))}}};
const P_ARMURE={w:12,h:40,d(c,w,h){box(c,-w*.32,-h*.42,w*.26,h*.42,'#8d94a8');box(c,w*.06,-h*.42,w*.26,h*.42,'#8d94a8');box(c,-w*.4,-h*.78,w*.8,h*.4,'#a9b0c4',w*.12);box(c,-w*.25,-h*.98,w*.5,h*.2,'#bcc3d6',w*.15);box(c,-w*.2,-h*.9,w*.4,h*.025,'#1a1430');poly(c,'#e2425f',0,-h*.98,w*.3,-h*1.1,w*.1,-h*.98);box(c,w*.44,-h*1.02,w*.05,h*1.02,'#5a3b26');poly(c,'#d9dff0',w*.465,-h*1.18,w*.58,-h,w*.35,-h)}};
const P_HORLOGE={w:11,h:42,d(c,w,h){box(c,-w/2,-h,w,h,'#4a2c1a',w*.1);disc(c,0,-h*.82,w*.36,w*.36,'#f4ead0');c.strokeStyle='#1a1430';c.lineWidth=w*.05;c.beginPath();c.moveTo(0,-h*.82);c.lineTo(Math.sin(-t)*w*.25,-h*.82-Math.cos(-t)*w*.25);c.moveTo(0,-h*.82);c.lineTo(w*.14,-h*.82);c.stroke();box(c,-w*.3,-h*.62,w*.6,h*.5,'#1f130c');const a=Math.sin(t*2)*.25;c.save();c.translate(0,-h*.6);c.rotate(a);box(c,-w*.02,0,w*.04,h*.32,'#ffcf4a');disc(c,0,h*.34,w*.12,w*.12,'#ffcf4a');c.restore()}};
const P_LUSTRE={w:26,h:20,d(c,w,h){box(c,-w*.01,-h*1.6,w*.02,h,'#c9992e');c.strokeStyle='#c9992e';c.lineWidth=w*.025;c.beginPath();c.arc(0,-h*.75,w*.4,.1,Math.PI-.1);c.stroke();for(let i=-2;i<=2;i++){const x=i*w*.19,y=-h*.62+(4-i*i)*h*.09;box(c,x-w*.015,y-h*.2,w*.03,h*.18,'#f4ead0');halo(c,'#ffcf4a',w*.15,()=>disc(c,x,y-h*.26,w*.015,h*.06,'#ffe07a'))}}};
// Cimetière
const tombe=(l1,l2)=>({w:15,h:20,d(c,w,h){box(c,-w*.4,-h,w*.8,h,'#7d8398',[w*.4,w*.4,0,0]);box(c,-w*.5,-h*.08,w,h*.1,'#5c6176');txt(c,'CI-GÎT',0,-h*.66,w*.1,'#2b2f40');txt(c,l1,0,-h*.5,w*.088,'#2b2f40');txt(c,l2,0,-h*.38,w*.088,'#2b2f40');disc(c,-w*.3,-h*.02,w*.14,h*.05,'#3f7a4a')}});
const P_CRYPTE={w:36,h:38,d(c,w,h){poly(c,'#6a7088',-w*.55,-h*.74,0,-h,w*.55,-h*.74);box(c,-w*.48,-h*.74,w*.96,h*.74,'#8088a0');for(const x of[-.42,-.26,.2,.36])box(c,w*x,-h*.72,w*.07,h*.72,'#a3abc2');box(c,-w*.13,-h*.52,w*.26,h*.52,'#14101f',[w*.13,w*.13,0,0]);for(const s of[-1,1])if(Math.sin(t*.9)>-.7)disc(c,s*w*.035,-h*.32,w*.016,w*.02,'#ffe14a');txt(c,'SONNEZ AVANT DE HANTER',0,-h*.78,w*.038,'#2b2f40')}};
const P_ARBRE={w:26,h:48,d(c,w,h){c.strokeStyle='#1b1426';c.lineCap='round';const b=(x,y,a,l,k)=>{const X=x+Math.sin(a)*l,Y=y-Math.cos(a)*l;c.lineWidth=k;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();if(k>w*.016){b(X,Y,a-.5,l*.7,k*.62);b(X,Y,a+.42,l*.74,k*.62)}};b(0,0,.05,h*.36,w*.1);disc(c,w*.2,-h*.62,w*.05,w*.06,'#3a2c50');for(const s of[-1,1])disc(c,w*.2+s*w*.018,-h*.63,w*.01,w*.01,'#ffcf4a')}};
const P_GRILLE={w:44,h:26,d(c,w,h){c.fillStyle='#14101f';for(let i=0;i<=12;i++){const x=-w/2+i*w/12;c.fillRect(x-w*.008,-h*.9,w*.016,h*.9);poly(c,'#14101f',x-w*.018,-h*.88,x+w*.018,-h*.88,x,-h)}c.fillRect(-w/2,-h*.75,w,h*.04);c.fillRect(-w/2,-h*.15,w,h*.04)}};
const P_LANTERNE={w:8,h:34,d(c,w,h){box(c,-w*.08,-h*.8,w*.16,h*.8,'#1b1426');halo(c,'#7cffb2',w*1.3,()=>box(c,-w*.25,-h,w*.5,h*.2,'#b8ffd6',w*.1));box(c,-w*.32,-h*1.02,w*.64,h*.03,'#1b1426')}};
const P_TROU={w:20,h:10,d(c,w,h){disc(c,0,-h*.2,w*.5,h*.28,'#0a0810');disc(c,w*.5,-h*.35,w*.25,h*.4,'#4a3526');box(c,w*.48,-h*1.5,w*.03,h*1.3,'#8a6b42');poly(c,'#9aa4b8',w*.42,-h*.5,w*.57,-h*.5,w*.495,0)}};
// Supermarché
const rayon=(titre,cols)=>({w:38,h:40,d(c,w,h){box(c,-w/2,-h,w,h,'#dfe4f0');box(c,-w/2,-h,w,h*.13,'#e2425f');txt(c,titre,0,-h*.905,w*.055,'#fff');for(let s=0;s<4;s++){const y=-h*.82+s*h*.21;box(c,-w*.48,y,w*.96,h*.19,'#aab2c6');for(let i=0;i<11;i++){const k=(i*5+s*3)%4,bh=h*(.11+k*.015);box(c,-w*.46+i*w*.085,y+h*.19-bh,w*.07,bh,cols[(i+s*2)%cols.length],w*.008)}box(c,-w*.48,y+h*.19,w*.96,h*.015,'#ffcf4a')}}});
const P_CAISSE={w:28,h:24,d(c,w,h){box(c,-w/2,-h*.5,w,h*.5,'#3f6fd8',w*.03);box(c,-w*.45,-h*.56,w*.9,h*.08,'#1a1430');box(c,w*.1,-h*.85,w*.25,h*.3,'#2b2f40');box(c,w*.13,-h*.81,w*.19,h*.14,'#7cffb2');box(c,-w*.4,-h*1.3,w*.02,h*.8,'#8088a0');halo(c,'#7cffb2',w*.12,()=>disc(c,-w*.39,-h*1.35,w*.1,w*.1,'#7cffb2'));txt(c,'4',-w*.39,-h*1.28,w*.13,'#10241a')}};
const P_CONSERVES={w:20,h:24,d(c,w,h){for(let r=0;r<5;r++)for(let i=0;i<5-r;i++){const x=(i-(4-r)/2)*w*.19,y=-r*h*.19;box(c,x-w*.085,y-h*.18,w*.17,h*.18,'#c8ccd8',w*.02);box(c,x-w*.085,y-h*.14,w*.17,h*.1,(r+i)%2?'#e2425f':'#ffcf4a')}}};
const P_PROMO={w:22,h:11,d(c,w,h){box(c,-w*.4,-h*2.2,w*.01,h*1.3,'#9aa4b8');box(c,w*.39,-h*2.2,w*.01,h*1.3,'#9aa4b8');box(c,-w/2,-h,w,h,'#ffcf4a',w*.03);txt(c,'-50 % SUR',0,-h*.6,w*.13,'#b0203f');txt(c,'LES ÂMES',0,-h*.2,w*.13,'#b0203f')}};
const P_SURGELE={w:34,h:20,d(c,w,h){box(c,-w/2,-h*.8,w,h*.8,'#eef3ff',w*.03);box(c,-w*.47,-h*.95,w*.94,h*.3,'#8fd8ff',w*.02);for(let i=0;i<4;i++)disc(c,-w*.35+i*w*.23,-h*(1.05+.05*Math.sin(t+i)),w*.09,h*.1,'rgba(255,255,255,.35)');txt(c,'SURGELÉS ET GELÉS',0,-h*.35,w*.065,'#3f6fd8')}};
// Métro
const P_BANC={w:26,h:10,d(c,w,h){for(let i=0;i<4;i++){const x=-w*.37+i*w*.25;box(c,x-w*.1,-h,w*.2,h*.55,'#ff8a3d',w*.03);box(c,x-w*.11,-h*.5,w*.22,h*.14,'#e06a1f',w*.02)}box(c,-w/2,-h*.38,w,h*.08,'#555');box(c,-w*.4,-h*.35,w*.03,h*.35,'#555');box(c,w*.37,-h*.35,w*.03,h*.35,'#555')}};
const P_STATION={w:40,h:9,d(c,w,h){box(c,-w/2,-h,w,h,'#12408f',w*.01);c.strokeStyle='#fff';c.lineWidth=w*.008;c.strokeRect(-w*.485,-h*.93,w*.97,h*.86);txt(c,'DRAP-BLANC · LES HALLES',0,-h*.34,w*.066,'#fff')}};
const P_RAME={w:80,h:36,d(c,w,h){const o=Math.max(0,Math.sin(t*.35))*w*.03;box(c,-w/2,-h,w,h*.94,'#8fd1b8',w*.02);box(c,-w/2,-h*.42,w,h*.07,'#fff');for(let i=0;i<5;i++){const x=-w*.4+i*w*.2;if(i%2){box(c,x-w*.055,-h*.9,w*.11,h*.82,'#1a1430');box(c,x-w*.055-o,-h*.9,w*.055,h*.82,'#6fb59b');box(c,x+o,-h*.9,w*.055,h*.82,'#6fb59b')}else{box(c,x-w*.08,-h*.86,w*.16,h*.36,'#ffe9a8',w*.01);disc(c,x+w*.02,-h*.6,w*.022,h*.09,'rgba(90,80,130,.55)')}}box(c,-w/2,-h*.06,w,h*.06,'#222')}};
const P_DISTRIB={w:14,h:36,d(c,w,h){box(c,-w/2,-h,w,h,'#e2425f',w*.05);halo(c,'#8fd8ff',w*.3,()=>box(c,-w*.38,-h*.92,w*.55,h*.62,'#dff4ff'));for(let r=0;r<4;r++)for(let i=0;i<3;i++)box(c,-w*.33+i*w*.17,-h*.89+r*h*.15,w*.11,h*.1,['#ffcf4a','#7cffb2','#ff8fc1','#a58bff'][(r+i)%4]);box(c,w*.25,-h*.7,w*.15,h*.14,'#1a1430');box(c,-w*.3,-h*.2,w*.45,h*.1,'#1a1430')}};
const affiche=(a,b,d,col)=>({w:16,h:22,d(c,w,h){box(c,-w/2,-h,w,h,'#333');box(c,-w*.46,-h*.96,w*.92,h*.92,col);txt(c,a,0,-h*.76,w*.15,'#1a1430');disc(c,0,-h*.46,w*.2,w*.2,'#fff');for(const s of[-1,1])disc(c,s*w*.07,-h*.48,w*.03,w*.045,'#1a1430');txt(c,b,0,-h*.2,w*.085,'#1a1430');txt(c,d,0,-h*.1,w*.085,'#1a1430')}});
const P_TOURNIQUET={w:24,h:18,d(c,w,h){for(const x of[-.36,0,.36]){box(c,w*x-w*.06,-h,w*.12,h,'#9aa4b8',w*.02);halo(c,'#7cffb2',w*.05,()=>disc(c,w*x,-h*.85,w*.025,w*.025,x?'#e2425f':'#7cffb2'))}c.strokeStyle='#d9dff0';c.lineWidth=w*.025;c.beginPath();for(const x of[-.3,.06]){c.moveTo(w*x,-h*.6);c.lineTo(w*x+w*.22,-h*.5);c.moveTo(w*x,-h*.6);c.lineTo(w*x+w*.12,-h*.25)}c.stroke()}};
// Camping
const tente=(a,b)=>({w:30,h:22,d(c,w,h){poly(c,a,-w/2,0,0,-h,w/2,0);poly(c,b,0,-h,w/2,0,w*.14,0);poly(c,'#1a1430',-w*.12,0,0,-h*.7,w*.12,0)}});
const P_FEU={w:14,h:14,d(c,w,h){halo(c,'#ff7a1f',w*.9,()=>{for(let i=0;i<5;i++){const x=-w*.22+i*w*.11;poly(c,i%2?'#ffcf4a':'#ff7a1f',x-w*.1,-h*.1,x+w*.1,-h*.1,x+Math.sin(t*6+i)*w*.03,-h*(.6+.3*Math.sin(t*8+i*2)))}});for(const s of[-1,1]){c.save();c.rotate(s*.3);box(c,-w*.42,-h*.14,w*.84,h*.13,'#5a3b26',w*.03);c.restore()}}};
const P_SAPIN={w:20,h:54,d(c,w,h){box(c,-w*.05,-h*.15,w*.1,h*.15,'#3a2616');for(let i=0;i<4;i++)poly(c,i%2?'#173d33':'#1d4a3c',-w*(.5-i*.1),-h*(.12+i*.2),w*(.5-i*.1),-h*(.12+i*.2),0,-h*(.45+i*.185))}};
const P_CARAVANE={w:40,h:25,d(c,w,h){box(c,-w/2,-h,w,h*.82,'#f4ead0',w*.1);box(c,-w/2,-h*.55,w,h*.12,'#ff8a3d');halo(c,'#ffd27a',w*.08,()=>box(c,-w*.36,-h*.86,w*.28,h*.26,'#ffe9a8',w*.02));box(c,w*.1,-h*.86,w*.17,h*.66,'#d9c9a0',w*.01);disc(c,-w*.18,-h*.12,w*.07,w*.07,'#222');disc(c,-w*.3,-h*.68,w*.03,h*.07,'#5a3b46');box(c,w*.48,-h*.2,w*.1,h*.04,'#555')}};
const P_WC={w:14,h:34,d(c,w,h){box(c,-w/2,-h,w,h,'#5a7f9c',w*.04);box(c,-w*.36,-h*.85,w*.72,h*.85,'#47667f');txt(c,'WC',0,-h*.66,w*.24,'#fff');txt(c,'(hantés)',0,-h*.58,w*.13,'#ffcf4a');disc(c,0,-h*.76,w*.07,w*.07,'#ffe9a8')}};
const P_GUIRLANDE={w:60,h:8,d(c,w,h){c.strokeStyle='#1a1430';c.lineWidth=w*.004;c.beginPath();c.moveTo(-w/2,-h);c.quadraticCurveTo(0,h*.4,w/2,-h);c.stroke();for(let i=1;i<9;i++){const k=i/9,x=-w/2+k*w,y=(1-k)*(1-k)*-h+2*k*(1-k)*h*.4+k*k*-h;halo(c,'#ffcf4a',w*.03,()=>disc(c,x,y+h*.1,w*.008,w*.01,['#ffcf4a','#ff8fc1','#7cffb2','#8fd8ff'][(i+(t*2|0))%4]))}}};

const PLACES={
  '':{name:'Chez toi',ic:'🏠',wall:'#2c2545',ceil:'#221c38',floor:'#3a2a2a',tint:'60,255,160,.05',props:[at(P_FENETRE,0,-2),at(P_CANAPE,45),at(P_LAMPE,82),at(P_BIBLIO,125),at(P_PORTE,180),at(P_TELE,230),at(P_PLANTE,272),at(P_FRIGO,316)]},
  manoir:{name:'Manoir de Vieilleporte',ic:'🏰',from:'manoir1',wall:'#3b1d38',stripe:'#45233f',ceil:'#1d1024',floor:'#42241f',tint:'190,90,255,.06',
    props:[at(P_CHEMINEE,0),at(P_LUSTRE,24,20),at(P_ARMURE,34),at(P_PORTRAIT,60,0),at(P_HORLOGE,84),at(P_FENETRE,112,0),at(P_ARMURE,138),at(P_BIBLIO,166),at(P_PORTRAIT,192,2),at(P_LUSTRE,205,20),at(P_CANAPE,226),at(P_PORTRAIT,256,0),at(P_PORTE,282),at(P_FENETRE,314,0),at(P_LAMPE,336)]},
  supermarche:{name:'Hyper Moumoute',ic:'🛒',from:'super1',wall:'#4f6688',stripe:'#566e92',ceil:'#8f9db8',floor:'#a8a294',tint:'120,200,255,.05',
    props:[at(rayon('CONSERVES ET REGRETS',['#e2425f','#ffcf4a','#7cffb2','#fff']),0),at(P_PROMO,24,14),at(P_CONSERVES,37),at(rayon('LITERIE HANTÉE',['#fff','#d9c8ff','#ffd0e6','#a8f4ff']),72),at(P_CAISSE,112),at(P_CAISSE,146),at(P_PROMO,165,14),at(rayon('RAYON FRAIS DANS LE DOS',['#8fd8ff','#fff','#b8f5c8','#ffe9a8']),186),at(P_SURGELE,228),at(P_PLANTE,256),at(rayon('SOUPES DE GRIMACES',['#ff8a3d','#b0203f','#ffcf4a','#5a9a4a']),288),at(P_PROMO,312,14),at(P_FRIGO,326)]},
  metro:{name:'Station Drap-Blanc',ic:'🚇',from:'metro1',wall:'#c9cfc4',tiles:'#b2b9ae',ceil:'#8d958c',floor:'#4b4d55',tint:'120,255,210,.05',
    props:[at(P_STATION,0,14),at(P_BANC,0),at(affiche('PERDU','Ma tête. Forte','récompense.','#ffe9a8'),32,-4),at(P_DISTRIB,54),at(P_RAME,110),at(P_STATION,110,22),at(affiche('BOUH','Le spectacle','qui traverse.','#ffb3d4'),166,-4),at(P_TOURNIQUET,196),at(P_PORTE,226),at(P_STATION,254,14),at(P_BANC,254),at(affiche('HANTEZ','Autrement. Avec','Draps & Co.','#b8ffd6'),288,-4),at(P_DISTRIB,312),at(P_PLANTE,334)]},
  camping:{name:'Camping des Flots Gris',ic:'⛺',from:'camp1',outdoor:true,sky:['#0b1338','#2b3d78'],wall:'#2b3d78',ceil:'#0b1338',floor:'#21382c',hill:'#16283a',tint:'150,255,120,.04',
    props:[at(P_SAPIN,14),at(tente('#ff8a3d','#d96a1f'),36),at(P_GUIRLANDE,40,16),at(P_FEU,64,-20),at(P_SAPIN,88),at(P_CARAVANE,118),at(P_SAPIN,148),at(P_SAPIN,164),at(P_WC,186),at(tente('#36a6d6','#2a7fae'),216),at(P_GUIRLANDE,222,16),at(P_SAPIN,246),at(tente('#c75fd0','#9a44a8'),276),at(P_SAPIN,302),at(P_LANTERNE,322),at(P_SAPIN,342)]},
  cimetiere:{name:'Cimetière des Soupirs',ic:'🪦',from:'cim1',outdoor:true,sky:['#171030','#4a3f78'],wall:'#4a3f78',ceil:'#171030',floor:'#28303a',hill:'#241c40',tint:'150,140,255,.06',
    props:[at(P_GRILLE,10,-12),at(tombe('MON WI-FI','2009 · 2011'),0),at(P_ARBRE,34),at(tombe('JEAN BON','fumé trop tôt'),54),at(P_LANTERNE,72),at(P_CRYPTE,102),at(tombe('LA PATIENCE','de Mamie'),134),at(P_TROU,158,-22),at(P_GRILLE,172,-12),at(tombe('UNE CHAUSSETTE','gauche'),184),at(P_ARBRE,212),at(tombe('LE SILENCE','parti trop tôt'),234),at(P_LANTERNE,254),at(P_CRYPTE,282),at(tombe('GÉRARD','(occupé)'),316),at(P_ARBRE,338)]}
};
const PLACE_KEYS=Object.keys(PLACES);
const STARS=Array.from({length:70},(_,i)=>({a:(i*137.5)%360,e:12+(i*53)%48,s:.6+(i%4)*.4}));

// Panorama peint : l'image couvre 180°, puis son reflet couvre l'autre moitié, donc pas de raccord visible
function drawPano(im){
  const span=180*im.height/im.width,top=5+span/2,nx=60,ny=Math.max(6,Math.round(span/5)),sw=im.width/nx,sh=im.height/ny,az=camAz();
  const wide=Math.abs(cam.fwd[2])>.6?180:60;
  for(let i=0;i<120;i++){
    const a0=i*3,mid=((a0+1.5-az+540)%360)-180;if(Math.abs(mid)>wide)continue;
    const flip=i>=60,c=flip?119-i:i;
    for(let j=0;j<ny;j++){
      const e0=top-j*span/ny,e1=top-(j+1)*span/ny;
      const p=project(dir(flip?a0+3:a0,e0)),q=project(dir(flip?a0:a0+3,e0)),b=project(dir(flip?a0+3:a0,e1));
      if(!p||!q||!b)continue;
      if(Math.max(p.x,q.x,b.x)<-60||Math.min(p.x,q.x,b.x)>W+60||Math.max(p.y,q.y,b.y)<-90||Math.min(p.y,q.y,b.y)>H+90)continue;
      ctx.save();ctx.transform((q.x-p.x)/sw,(q.y-p.y)/sw,(b.x-p.x)/sh,(b.y-p.y)/sh,p.x,p.y);
      const ew=Math.min(sw+1.5,im.width-c*sw),eh=Math.min(sh+1.5,im.height-j*sh);ctx.drawImage(im,c*sw,j*sh,ew,eh,0,0,ew,eh);ctx.restore();
    }
  }
}
function drawProps(P){
  for(const o of P.props){
    const b=project(dir(o.yaw,o.el)),tp=project(dir(o.yaw,o.el+o.h));
    if(!b||!tp)continue;
    const hh=Math.hypot(tp.x-b.x,tp.y-b.y),ww=hh*o.w/o.h;
    if(b.x<-ww*1.5||b.x>W+ww*1.5)continue;
    ctx.save();ctx.translate(b.x,b.y);ctx.rotate(Math.atan2(tp.x-b.x,b.y-tp.y));o.d(ctx,ww,hh);ctx.restore();
  }
}
function drawRoom(id=''){
  const P=PLACES[id]||PLACES[''],az=camAz(),im=IMG['decor-'+(id||'salon')];
  ctx.fillStyle=P.wall;ctx.fillRect(0,0,W,H);
  const line=el=>{ctx.beginPath();let first=true;const a0=Math.round(az/8)*8;for(let a=-80;a<=80;a+=8){const p=project(dir(a0+a,typeof el==='function'?el(a0+a):el));if(!p)continue;if(first){ctx.moveTo(p.x,p.y);first=false}else ctx.lineTo(p.x,p.y)}return first};
  const above=c=>{ctx.lineTo(W*3,-H*3);ctx.lineTo(-W*3,-H*3);ctx.closePath();ctx.fillStyle=c;ctx.fill()};
  const below=c=>{ctx.lineTo(W*3,H*4);ctx.lineTo(-W*3,H*4);ctx.closePath();ctx.fillStyle=c;ctx.fill()};
  if(im){if(!line(20))above(P.ceil);if(!line(-20))below(P.floor);drawPano(im)}
  else{
    if(P.outdoor){
      const h=project(dir(az,0)),z=project(dir(az,40)),g=ctx.createLinearGradient(0,z?z.y:-H,0,h?h.y:H);g.addColorStop(0,P.sky[0]);g.addColorStop(1,P.sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      for(const s of STARS){const p=project(dir(s.a,s.e));if(p){ctx.globalAlpha=.5+.5*Math.sin(t*2+s.a);ctx.fillStyle='#fff';ctx.fillRect(p.x,p.y,s.s*2,s.s*2)}}ctx.globalAlpha=1;
      const m=project(dir(140,26));if(m)halo(ctx,'#fff6c8',50,()=>disc(ctx,m.x,m.y,F*.085,F*.085,'#fff6c8'));
      if(!line(a=>-7+4*Math.sin(a*D2R*3)+2*Math.sin(a*D2R*7)))below(P.hill);
    }else{
      if(P.stripe||P.tiles){ctx.strokeStyle=P.stripe||P.tiles;
        for(let a=Math.floor((az-44)/8)*8;a<az+44;a+=8){const p=project(dir(a,38)),q=project(dir(a,-18));if(p&&q){ctx.lineWidth=P.tiles?1.5:F*.05;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()}}
        if(P.tiles)for(let e=-14;e<38;e+=5)if(!line(e))ctx.stroke()}
      if(!line(38))above(P.ceil);
    }
    if(!line(-18))below(P.floor);
    drawProps(P);
  }
  const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.75);
  g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
}
// Vignette d'un lieu pour les menus
function placeThumb(cv,id){
  const keep=[W,H,F,cam,ctx],x=cv.getContext('2d'),im=IMG['decor-'+(id||'salon')];
  if(im){const w=cv.width,h=cv.height,k=Math.max(w/im.width,h/im.height);x.setTransform(1,0,0,1,0,0);x.drawImage(im,(w-im.width*k)/2,(h-im.height*k)*.45,im.width*k,im.height*k);return}
  try{W=cv.width;H=cv.height;F=W*.9;ctx=x;const f=dir(id===''?30:id==='camping'?48:id==='cimetiere'?78:id==='metro'?20:10,0);cam={fwd:f,right:[f[1],-f[0],0],up:[0,0,1]};x.setTransform(1,0,0,1,0,0);drawRoom(id)}
  finally{[W,H,F,cam,ctx]=keep}
}
