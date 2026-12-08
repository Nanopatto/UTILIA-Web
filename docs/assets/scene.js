(function(G){'use strict';
const PI=Math.PI,C=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), L=(a,b,t)=>a+(b-a)*t, E=(p,a,b)=>{p=C((p-a)/(b-a));return p*p*(3-2*p)};
const rot=([x,y,z],[a,b,c])=>{let u=y*Math.cos(a)-z*Math.sin(a),v=y*Math.sin(a)+z*Math.cos(a);y=u;z=v;u=x*Math.cos(b)+z*Math.sin(b);z=-x*Math.sin(b)+z*Math.cos(b);x=u;return [x*Math.cos(c)-y*Math.sin(c),x*Math.sin(c)+y*Math.cos(c),z]};
function outline(w,h,r){let pts=[];for(let q=0;q<4;q++){let b=q*PI/2,x=(q===0||q===3?1:-1)*(w/2-r),y=(q<2?1:-1)*(h/2-r);for(let j=0;j<=9;j++){let a=b+j*PI/18;pts.push([x+r*Math.cos(a),y+r*Math.sin(a)])}}return pts}
const path=(c,vs)=>{c.beginPath();vs.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
const col=(v,k)=>'rgb('+v.map(x=>Math.round(C(x*k,0,255))).join(',')+')';
function rendering(ctx,cx,cy,s){
 let Q=[];const project=([x,y,z])=>[cx+x*s,cy-y*s,z];
 function shape(pos,ang){return p=>p.map?rot(p,ang).map((v,i)=>v+pos[i]):p}
 function poly(T,pts,n,k){
 const n2=T.n(n),vs=pts.map(p=>project(T(p)));
 if(n2[2]<-0.0001)return;
 const isFace=Math.abs(n[2])===1, metal=k[0]>152&&Math.abs(k[0]-k[2])<35, gray=Math.abs(k[0]-k[2])<40;
 const key=C(-n2[0]*.45+n2[1]*.58+n2[2]*.72+.13), rim=Math.pow(Math.abs(n2[0]*.29+n2[1]*.76+n2[2]*.33),3);
 const shade=typeof k==='string'?k:col(k,.63+.40*key+(gray?.25:.13)*rim);
 Q.push({z:vs.reduce((t,p)=>t+p[2],0)/vs.length,draw(){
  path(ctx,vs);let brush=shade;
  if(isFace&&typeof k!=='string'){
   const ys=vs.map(p=>p[1]),xs=vs.map(p=>p[0]),top=Math.min(...ys),bottom=Math.max(...ys),left=Math.min(...xs),right=Math.max(...xs);
   const grad=ctx.createLinearGradient(left,top,right,Math.max(top+1,bottom));
   if(metal){grad.addColorStop(0,col(k,1.18));grad.addColorStop(.27,col(k,.88));grad.addColorStop(.42,col(k,1.24));grad.addColorStop(.74,col(k,.76));grad.addColorStop(1,col(k,1.03));}
   else {const lim=.69+.33*key;grad.addColorStop(0,col(k,lim+(gray?.27:.16)));grad.addColorStop(.39,col(k,lim+.025));grad.addColorStop(.72,col(k,lim));grad.addColorStop(1,col(k,lim-(gray?.15:.085)));}
   brush=grad;
  }
  ctx.fillStyle=brush;ctx.fill();
  if(!isFace){ctx.strokeStyle=brush;ctx.lineWidth=Math.max(.45,s*.0021);ctx.stroke()}
 }});
}
 function box(T,x,y,z,w,h,d,r,k,bev=.045){const a=outline(w,h,r),b=outline(w-2*bev,h-2*bev,Math.max(.008,r-bev));const layers=[[b,z-d/2],[a,z-d/2+bev],[a,z+d/2-bev],[b,z+d/2]];poly(T,b.map(([u,v])=>[x+u,y+v,z+d/2]),[0,0,1],k);poly(T,b.map(([u,v])=>[x+u,y+v,z-d/2]),[0,0,-1],k);
 for(let j=0;j<3;j++)for(let i=0;i<a.length;i++){let n=(i+1)%a.length,p=layers[j],q=layers[j+1];const vx=(a[i][0]+a[n][0])/w,vy=(a[i][1]+a[n][1])/h;poly(T,[[x+p[0][i][0],y+p[0][i][1],p[1]],[x+p[0][n][0],y+p[0][n][1],p[1]],[x+q[0][n][0],y+q[0][n][1],q[1]],[x+q[0][i][0],y+q[0][i][1],q[1]]],[vx,vy,j===0?-.58:j===2?.58:0],k);}}
 function face(T,z,n,draw){let N=T.n([0,0,n]);if(N[2]<.035)return;let a=project(T([0,0,z])),b=project(T([1,0,z])),d=project(T([0,-1,z]));Q.push({z:a[2]+.0001,draw(){ctx.save();ctx.transform(b[0]-a[0],b[1]-a[1],d[0]-a[0],d[1]-a[1],a[0],a[1]);draw(ctx);ctx.restore()}})}
 function xf(pos,ang){let t=shape(pos,ang);t.n=v=>rot(v,ang);return t}
 return {box,face,xf,project,flush(){Q.sort((a,b)=>a.z-b.z).forEach(x=>x.draw());Q=[]}}
}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect(x,y,w,h,r)}
function rect(c,x,y,w,h,r,color){rr(c,x,y,w,h,r);c.fillStyle=color;c.fill()}
function circle(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=fill;c.fill()}
function lens(c,x,y){
 const ring=(radius,stops)=>{let g=c.createLinearGradient(x-radius,y-radius,x+radius,y+radius);stops.forEach(([v,k])=>g.addColorStop(v,k));circle(c,x,y,radius,g)};
 ring(.312,[[0,'#666a70'],[.35,'#111419'],[1,'#090a0d']]);ring(.288,[[0,'#9da2aa'],[.2,'#31363e'],[.58,'#121419'],[1,'#4c5057']]);
 ring(.266,[[0,'#16181c'],[.38,'#343741'],[1,'#090a0e']]);circle(c,x,y,.235,'#071014');
 let g=c.createRadialGradient(x-.057,y-.075,.008,x,y,.226);g.addColorStop(0,'#616e8c');g.addColorStop(.24,'#35455f');g.addColorStop(.50,'#182235');g.addColorStop(.72,'#111823');g.addColorStop(.91,'#080c15');g.addColorStop(1,'#0c1730');circle(c,x,y,.220,g);
 c.strokeStyle='#707d8c9e';c.lineWidth=.005;c.beginPath();c.arc(x,y,.229,3.40,4.87);c.stroke();
 c.strokeStyle='#8a70ba67';c.lineWidth=.006;c.beginPath();c.arc(x,y,.212,.11,1.35);c.stroke();
 c.save();c.translate(x-.08,y-.096);c.rotate(-.35);c.scale(1,.38);
 let sheen=c.createRadialGradient(0,0,0,0,0,.083);sheen.addColorStop(0,'#f5f9ff');sheen.addColorStop(.25,'#e5efffd9');sheen.addColorStop(.58,'#aac5ec40');sheen.addColorStop(1,'#a7b8eb00');circle(c,0,0,.083,sheen);c.restore();
 circle(c,x+.067,y+.063,.015,'#8295b96f');circle(c,x-.031,y+.115,.009,'#9c82bc5c');
}
function unit(r,T){
 const b=r.box,f=r.face;
 b(T,0,0,0,2.64,.87,.78,.15,[49,51,55],.075);
 b(T,0,0,.35,2.55,.79,.16,.13,[44,47,52],.037);
 b(T,1.19,0,.32,.19,.74,.16,.08,[32,34,37],.023);
 b(T,0,.49,-.05,.44,.22,.21,.055,[49,51,57],.025);
 b(T,0,.737,-.05,.43,.34,.19,.053,[190,193,199],.022);
 b(T,0,.892,-.05,.35,.024,.135,.041,[56,59,68],.008);
 b(T,0,.908,-.05,.25,.008,.092,.032,[19,21,28],.003);
 b(T,0,.912,-.05,.19,.006,.041,.016,[99,89,67],.002);
 f(T,.447,1,c=>{
 const seam=c.createLinearGradient(-1.2,-.4,1.2,.4);seam.addColorStop(0,'#bdc4cc83');seam.addColorStop(.55,'#6b727e2e');seam.addColorStop(1,'#0d0e126b');
 rr(c,-1.218,-.365,2.431,.724,.105);c.strokeStyle=seam;c.lineWidth=.007;c.stroke();
 // A restrained stipple in the moulded plate softens the CG finish without covering markings.
 c.save();rr(c,-1.207,-.352,2.40,.694,.099);c.clip();
 for(let j=0;j<17;j++)for(let i=0;i<54;i++){const h=((i*73+j*43+i*j*7)%83)/83; if(h>.42){c.fillStyle=h>.73?'#c8ced919':'#070b1220';c.fillRect(-1.19+i*.045+h*.013,-.33+j*.041+(1-h)*.011,.0065,.0065)}}
 c.restore();
 lens(c,.71,-.005);
 c.save();c.scale(.01,.01);c.fillStyle='#e8eaed';c.font='700 15px Montserrat';c.textAlign='left';c.textBaseline='middle';c.fillText('UNI-T',-110,-7);c.font='500 7px Montserrat';c.fillStyle='#acadb2';c.fillText('UTi120Mobile',-109,9.5);c.restore();
 for(let i=0;i<3;i++){rect(c,1.068+i*.041,-.251,.014,.502,.007,'#17191e');rect(c,1.083+i*.041,-.244,.004,.488,.002,'#81889172');}
 });
 f(T,-.398,-1,c=>{c.fillStyle='#707379';c.font='500 .072px sans-serif';c.textBaseline='middle';c.textAlign='center';c.save();c.scale(-1,1);c.fillText('THERMAL IMAGER',0,0);c.restore();for(let i=0;i<4;i++){rect(c,-1.02+i*.055,-.28,.014,.56,.006,'#25272b');rect(c,.84+i*.055,-.28,.014,.56,.006,'#25272b')}});
}
const P='#140a29', HOT='#ffd251';
function thermal(c,w,h,p){
 const bg=c.createRadialGradient(w*.57,h*.46,0,w*.5,h*.52,Math.max(w,h)*.65);
 bg.addColorStop(0,'#4a1454');bg.addColorStop(.43,'#260b48');bg.addColorStop(1,'#090719'); c.fillStyle=bg;c.fillRect(0,0,w,h);
 const f=C(p), s=Math.min(w/6.3,h/4)*L(.90,1.24,f);
 const r=rendering(c,w*.50,h*.51,s);
 const T=r.xf([0,0,0],[L(.23,.10,f),L(-.39,.18,f),L(-.10,.034,f)]);
 const B=r.box;
 B(T,0,0,-.48,6.5,3.45,.14,.14,[41,23,83],.048);
 B(T,0,.57,-.29,5.75,.38,.18,.06,[71,29,106],.04);B(T,0,-.81,-.29,5.75,.38,.18,.06,[94,28,111],.04);
 r.face(T,-.382,1,c2=>{for(let j=0;j<31;j++){let x=(j-15)*.197;rect(c2,x,-1.38,.042,2.76,.013,'#81499c42');} });
 for(const x of [-2.72,2.72])for(const y of [-1.34,1.34]){
 B(T,x,y,-.31,.18,.18,.16,.064,[115,50,137],.028);
 r.face(T,-.227,1,c2=>{circle(c2,x,-y,.065,'#ad69ac');rect(c2,x-.044,-y-.008,.088,.016,.004,'#683772');});
 }
 for(let j=0;j<5;j++){let x=(j-2)*.82, hot=[.06,.27,1,.39,.13][j], k=[L(85,240,hot),L(37,115,hot),L(151,54,hot)];
 B(T,x,-.05,.02,.75,2.06,.52,.065,k,.043);
 B(T,x,.04,.32,.59,.88,.23,.055,[L(117,246,hot),L(45,140,hot),L(151,63,hot)],.045);
 B(T,x,.03,.48,.34,.42,.22,.044,[L(113,255,hot),L(56,194,hot),L(161,68,hot)],.034);
 r.face(T,.311,1,c2=>{
   for(const yy of [-.73,.82]){circle(c2,x,yy,.121,j===2?'#b35432':'#692d82');circle(c2,x,yy,.091,j===2?'#ffe699':'#b870b1');circle(c2,x,yy,.067,j===2?'#ffa852':'#9552a3');rect(c2,x-.050,yy-.009,.10,.018,.005,j===2?'#d4713b':'#653272');}
   for(let i=0;i<7;i++){rect(c2,x-.215+i*.066,.47,.044,.012,.004,'#e2a6ce9b');rect(c2,x-.215+i*.066,.515,.035,.009,.003,'#d897c47f');}
   rr(c2,x-.316,-.935,.632,1.83,.038);c2.strokeStyle='#e3a6765a';c2.lineWidth=.013;c2.stroke();
 });
 B(T,x,1.18,-.05,.10,.63,.09,.035,[L(111,251,hot),L(46,143,hot),L(144,71,hot)],.025);
 B(T,x,-1.22,-.12,.11,.52,.09,.036,[L(105,251,hot),L(50,107,hot),L(143,72,hot)],.03);
 }
 r.flush();
 const [x,y]=r.project(T([0,.73,.36])), rad=s*.84;
 let glow=c.createRadialGradient(x,y,0,x,y,rad);glow.addColorStop(0,'rgba(255,253,201,.97)');glow.addColorStop(.15,'rgba(255,235,135,.63)');glow.addColorStop(.38,'rgba(255,171,50,.31)');glow.addColorStop(.64,'rgba(240,92,58,.14)');glow.addColorStop(1,'rgba(255,66,44,0)'); c.fillStyle=glow;c.fillRect(x-rad,y-rad,2*rad,2*rad);
 c.strokeStyle='rgba(255,240,213,.88)';c.lineWidth=Math.max(1,w/800);const m=Math.max(6,s*.14);
 c.beginPath();c.moveTo(x-m*1.6,y);c.lineTo(x-m*.35,y);c.moveTo(x+m*.35,y);c.lineTo(x+m*1.6,y);c.moveTo(x,y-m*1.6);c.lineTo(x,y-m*.35);c.moveTo(x,y+m*.35);c.lineTo(x,y+m*1.6);c.stroke();
 if(w>650){const px=w*.034,py=h*.073; c.strokeStyle='rgba(242,216,241,.30)';c.lineWidth=Math.max(1,w*.00045);
 for(const [u,v,a,b] of [[px,py,1,1],[w-px,py,-1,1],[px,h-py,1,-1],[w-px,h-py,-1,-1]]){const q=w*.016;c.beginPath();c.moveTo(u+a*q,v);c.lineTo(u,v);c.lineTo(u,v+b*q*.67);c.stroke();}}
 const bar=c.createLinearGradient(0,h*.79,0,h*.22);['#251251','#662b91','#bb358b','#f66544','#ffd157','#fff6a1'].forEach((v,j)=>bar.addColorStop(j/5,v));rect(c,w*.927,h*.20,Math.max(3,w*.012),h*.60,Math.max(1,w*.004),bar);
}
function phone(r,T,t){
 r.box(T,0,0,0,1.96,3.72,.235,.23,[65,69,75],.043);
 r.box(T,0,0,.119,1.87,3.63,.076,.20,[24,25,29],.025);
 r.box(T,.965,.60,0,.071,.43,.096,.027,[112,118,130],.018);
 r.box(T,.965,.18,0,.068,.22,.096,.022,[113,119,132],.016);
 r.face(T,.164,1,c=>{
   const glass=c.createLinearGradient(-.86,-1.74,.86,1.74);glass.addColorStop(0,'#273040');glass.addColorStop(.36,'#0f121a');glass.addColorStop(.72,'#181a21');glass.addColorStop(1,'#0b0e14');
 rect(c,-.865,-1.746,1.73,3.492,.15,glass);
 rr(c,-.884,-1.766,1.768,3.53,.16);c.strokeStyle='#9aa8c947';c.lineWidth=.012;c.stroke();
   c.save();rr(c,-.865,-1.746,1.73,3.492,.15);c.clip();
   if(t>.001){c.save();c.globalAlpha*=t;c.translate(-.865,-1.746);c.scale(1/256,1/256);thermal(c,1.73*256,3.492*256,.16);c.restore();}
   circle(c,0,-1.636,.045,'#0b0c0f');rect(c,-.29,1.61,.58,.022,.009,'rgba(255,255,255,.65)');
   c.restore();
 });
}
function shadow(c,x,y,w,h,a){c.save();c.translate(x,y);c.scale(w,h);const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(21,25,32,'+a+')');g.addColorStop(1,'rgba(21,25,32,0)');circle(c,0,0,1,g);c.restore()}
function draw(ctx,w,h,p,{titles=false}={}){
 p=C(p);ctx.save();ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
 const mobile=w/h<1.05, centerX=w*(mobile?.5: titles ? .5+.115*E(p,.35,.52)*(1-E(p,.76,.95)) : L(.60,.5,E(p,.75,.95))), centerY=h*(mobile?.51:.51);
 const dock=E(p,.37,.67),appear=E(p,.36,.56),lit=E(p,.685,.755),zoom=E(p,.76,.94),imm=E(p,.76,.955);
 let scale=Math.min(w*.22,h*.36)*L(1,mobile?.90:.44,E(p,.34,.58))*(1+zoom*2.15);
 let cy=centerY+.03*h-(mobile?.0:.057)*h*E(p,.34,.57)+zoom*h*.14;
 let cx=centerX;
 let turn=-.28+PI*2*E(p,0,.38);
 let yaw=L(turn,PI*3-.06,dock),pitch=L(-.23+.23*Math.sin(turn-.5),.05,dock),roll=L(-.12+.09*Math.sin(turn),0,dock);
 const phoneY=L(3.2,.47,appear),phoneYaw=L(-.32,0,appear),phonePitch=L(-.08,0,appear);
 if(imm<1){
 shadow(ctx,cx,Math.min(h*.86,cy+scale*L(.97,2.65,dock)),scale*L(1.55,1.24,dock),scale*.12,.16*(1-zoom));
 const accessoryY=L(.10,-2.31,E(p,.35,.55))+L(0,.36,E(p,.555,.68));
 const R=rendering(ctx,cx,cy,scale);unit(R,R.xf([0,accessoryY,.027],[pitch,yaw,roll]));R.flush();
 if(appear>.001){const F=rendering(ctx,cx,cy,scale);phone(F,F.xf([0,phoneY,.034],[phonePitch,phoneYaw,0]),lit);F.flush()}
 }
 if(imm>.001){
  const expand=E(p,.80,.955), k=L(.16,1,imm);
  const sw=Math.max(1,L(1.73*scale,w,expand)),sh=Math.max(1,L(3.492*scale,h,expand));
  const x=L(cx-w/2,0,expand)+(w-sw)*.5,y=L(cy-phoneY*scale-h/2,0,expand)+(h-sh)*.5;
  ctx.save();rr(ctx,x,y,sw,sh,L(.15*scale,0,expand));ctx.clip();ctx.translate(x,y);thermal(ctx,sw,sh,k);ctx.restore();
 }
 if(titles){
  const dark=p>.83;const ink=dark?'#f8f3fa':'#18191b';const sub=dark?'#d8badb':'#55585e';
  const px=w*.046, top=h*.084;ctx.textAlign='left';ctx.textBaseline='middle';
  const stage=p<.40?0:p<.72?1:2;if(dark){const veil=ctx.createLinearGradient(0,0,w*.63,0);veil.addColorStop(0,'rgba(9,7,25,.88)');veil.addColorStop(1,'rgba(9,7,25,0)');ctx.fillStyle=veil;ctx.fillRect(0,0,w*.63,h);const fade=ctx.createLinearGradient(0,h*.77,0,h);fade.addColorStop(0,'rgba(9,7,25,0)');fade.addColorStop(1,'rgba(9,7,25,.78)');ctx.fillStyle=fade;ctx.fillRect(0,h*.77,w,h*.23);}
  ctx.fillStyle=ink;ctx.font='800 '+(w*.026)+'px M-Heavy, Montserrat, sans-serif';ctx.fillText('UTILIA',px,top);
  ctx.font='500 '+(w*.0095)+'px Montserrat, sans-serif';ctx.fillStyle=sub;ctx.fillText('I N N O V A C I Ó N',px,top+h*.043);
  ctx.fillStyle=ink;ctx.font='700 '+(w*.026)+'px M-Bold, Montserrat, sans-serif';ctx.fillText(['Haz visible lo invisible.','Conexión USB-C.','Dentro de la imagen térmica.'][stage],px,h*.862);
  ctx.font='500 '+(w*.012)+'px Montserrat, sans-serif';ctx.fillStyle=sub;ctx.fillText(['UNI-T UTi120Mobile  /  Cámara para Android compatible','UNI-T UTi120Mobile  /  Cámara para Android compatible','Simulación 3D · no es una lectura real ni una función de la cámara'][stage],px,h*.918);
  ctx.fillStyle=dark?'#b58bae':'#e6e7e9';ctx.fillRect(px,h*.955,w-2*px,1);ctx.fillStyle=dark?'#ff9e55':'#c8102e';ctx.fillRect(px,h*.955,(w-2*px)*p,2);
 }
 ctx.restore();
}
G.UtiliaScene={draw,E};if(typeof module!=='undefined')module.exports=G.UtiliaScene;
})(globalThis);
