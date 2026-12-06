/* Bike location map: simplified 3D bike, selected part marked in red + floating name label */
var BikeMap = (function(){
function M(c,r,m,o){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.5:r,metalness:m==null?0.4:m,transparent:o!=null,opacity:o==null?1:o});}
var FR=M(0x46536a,.5,.6), TNK=M(0x1d4ed8,.4,.5), ENGM=M(0x9aa4ad,.4,.6), TYR=M(0x22262e,.85,.1),
    ST=M(0x2a3245,.6,.4), EXH=M(0xb8bfc9,.3,.8), CHN=M(0x8a7440,.5,.6), BAT=M(0x1f3a5f,.5,.3);
function cyl(rt,rb,h,mt,sg){return new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,sg||14),mt);}
function box(w,h,d,mt){return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);}
function V(x,y,z){return new THREE.Vector3(x,y,z);}
function tube(a,b,r,mt){
  var d=new THREE.Vector3().subVectors(b,a), len=d.length();
  var m=cyl(r,r,len,mt,10);
  m.position.copy(a).addScaledVector(d,.5);
  m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());
  return m;
}
function buildBike(){
  var g=new THREE.Group(), refs={};
  function wheel(x){
    var w=new THREE.Group();
    var t=new THREE.Mesh(new THREE.TorusGeometry(.5,.16,12,26),TYR); w.add(t);
    var hub=cyl(.28,.28,.12,ENGM,18); hub.rotation.x=Math.PI/2; w.add(hub);
    var disc=cyl(.18,.18,.05,EXH,16); disc.rotation.x=Math.PI/2; disc.position.z=.09; w.add(disc);
    w.position.set(x,.56,0); g.add(w); return w;
  }
  refs.wheelF=wheel(1.45); refs.wheelR=wheel(-1.45);
  g.add(tube(V(1.45,.56,.07),V(1.12,1.42,.07),.05,FR));
  g.add(tube(V(1.45,.56,-.07),V(1.12,1.42,-.07),.05,FR));
  g.add(tube(V(1.12,1.42,0),V(.1,1.05,0),.055,FR));
  g.add(tube(V(-.95,1.3,0),V(0,.8,0),.055,FR));
  g.add(tube(V(-1.45,.56,.1),V(-.35,.72,.1),.045,FR));
  g.add(tube(V(-1.45,.56,-.1),V(-.35,.72,-.1),.045,FR));
  var hb=box(.1,.08,.7,FR); hb.position.set(1.02,1.55,0); g.add(hb);
  var tk=box(.62,.32,.42,TNK); tk.position.set(.42,1.28,0); g.add(tk); refs.tank=tk;
  var st2=box(.85,.14,.36,ST); st2.position.set(-.5,1.34,0); g.add(st2); refs.seat=st2;
  var en=box(.62,.55,.48,ENGM); en.position.set(-.02,.78,0); g.add(en); refs.engine=en;
  var ex=cyl(.07,.09,1.9,EXH,12); ex.rotation.z=Math.PI/2; ex.position.set(-.55,.42,.2); g.add(ex); refs.exhaust=ex;
  var ch=new THREE.Mesh(new THREE.TorusGeometry(.42,.035,8,24),CHN); ch.scale.set(1.5,.55,1); ch.position.set(-.95,.62,.13); g.add(ch); refs.chain=ch;
  var bt=box(.3,.26,.3,BAT); bt.position.set(-.52,1.05,0); g.add(bt); refs.battery=bt;
  var cb=box(.22,.2,.24,M(0x8b93a1,.5,.5)); cb.position.set(-.3,1.08,0); g.add(cb); refs.carb=cb;
  var af=box(.24,.22,.26,M(0xc9a227,.6,.2)); af.position.set(-.62,1.18,0); g.add(af); refs.airfilter=af;
  var sp=cyl(.045,.045,.16,M(0xe8e4d8,.6,.1),8); sp.position.set(.12,1.1,0); g.add(sp); refs.plug=sp;
  var inj=cyl(.04,.05,.15,ENGM,8); inj.position.set(-.16,1.1,.14); g.add(inj); refs.inj=inj;
  var cl=cyl(.2,.2,.1,M(0x7c8794,.5,.5),16); cl.rotation.x=Math.PI/2; cl.position.set(-.28,.72,.26); g.add(cl); refs.clutch=cl;
  return {g:g, refs:refs};
}
/* marker position + meshes to tint, per part */
var PLOC={
  p0:{m:[-.02,.78,.45], r:['engine']},
  p1:{m:[-.3,1.08,.4],  r:['carb']},
  p2:{m:[-.16,1.1,.4],  r:['inj']},
  p3:{m:[-.62,1.18,.4], r:['airfilter']},
  p4:{m:[.12,1.1,.35],  r:['plug']},
  p5:{m:[-.28,.72,.5],  r:['clutch']},
  p6:{m:[-.95,.62,.4],  r:['chain']},
  p7:{m:[1.45,.56,.4],  r:['wheelF']},
  p8:{m:[-.52,1.05,.4], r:['battery']},
  p9:{m:[0,.56,.5],     r:['wheelF','wheelR']}
};
var Q2P={q0:'p4',q1:'p0',q2:'p3',q3:'p6',q4:'p7',q5:'p8',q6:'p0',q7:'p0',q8:'p5'};
var CAPB={
  te:'బైక్‌లో ఈ భాగం ఎక్కడ ఉందో ఎరుపు గుర్తు చూపిస్తుంది. ఒక వేలుతో తిప్పి చూడండి. (సరళీకృత నమూనా)',
  en:'The red marker shows where this part sits on the bike. Drag to rotate. (Simplified model)'
};
function roundRect(c,x,y,w,h,r){
  c.beginPath();
  c.moveTo(x+r,y); c.lineTo(x+w-r,y); c.arcTo(x+w,y,x+w,y+r,r);
  c.lineTo(x+w,y+h-r); c.arcTo(x+w,y+h,x+w-r,y+h,r);
  c.lineTo(x+r,y+h); c.arcTo(x,y+h,x,y+h-r,r);
  c.lineTo(x,y+r); c.arcTo(x,y,x+r,y,r); c.closePath();
}
function makeLabel(text){
  var cv=document.createElement('canvas'); cv.width=640; cv.height=140;
  var c=cv.getContext('2d');
  c.fillStyle='rgba(10,16,32,.88)'; roundRect(c,4,4,632,132,26); c.fill();
  c.strokeStyle='#f97316'; c.lineWidth=5; roundRect(c,4,4,632,132,26); c.stroke();
  c.fillStyle='#ffffff'; c.font='bold 50px "Noto Sans Telugu","Noto Sans",sans-serif';
  c.textAlign='center'; c.textBaseline='middle';
  c.fillText(text,320,74,600);
  var tx=new THREE.CanvasTexture(cv);
  tx.anisotropy=4;
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false}));
  sp.scale.set(2.3,.5,1); sp.renderOrder=5;
  return sp;
}
function mount(box,kind,idx){
  if(box._mini){box._mini.kill(); box._mini=null;}
  box.innerHTML='';
  var key=(kind==='q')?(Q2P['q'+idx]||'p0'):('p'+idx);
  var loc=PLOC[key]||PLOC.p0;
  var txt='';
  try{
    if(kind==='q'){ txt=PROBLEMS[idx][LANG].n; }
    else{ var d=PARTS[idx][LANG]; txt=d.n+(d.e?' • '+d.e:''); }
  }catch(e){ txt=''; }
  var cv=document.createElement('canvas'); cv.className='minigl bikemapgl'; box.appendChild(cv);
  var cap=document.createElement('div'); cap.className='minicap';
  cap.textContent=CAPB[LANG]||CAPB.te; box.appendChild(cap);
  var r;
  try{ r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true}); }
  catch(e){ box.removeChild(cv); return; }
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  var w=box.clientWidth||300, h=230; r.setSize(w,h,false);
  if('outputColorSpace' in r && THREE.SRGBColorSpace) r.outputColorSpace=THREE.SRGBColorSpace;
  r.toneMapping=THREE.ACESFilmicToneMapping;
  var sc=new THREE.Scene();
  var cam=new THREE.PerspectiveCamera(40,w/h,0.1,60);
  cam.position.set(3.1,2.1,4.4);
  sc.add(new THREE.HemisphereLight(0xdfeaff,0x2a2118,0.75));
  var d=new THREE.DirectionalLight(0xffffff,1.1); d.position.set(4,7,5); sc.add(d);
  var d2=new THREE.DirectionalLight(0x88aaff,0.3); d2.position.set(-5,3,-4); sc.add(d2);
  var g=new THREE.Group(); sc.add(g);
  var bk=buildBike(); g.add(bk.g);
  var grid=new THREE.GridHelper(8,16,0x2b3a5e,0x1a2440); grid.position.y=0; sc.add(grid);
  var mk=new THREE.Mesh(new THREE.SphereGeometry(.13,14,14), new THREE.MeshBasicMaterial({color:0xef4444}));
  mk.position.set(loc.m[0],loc.m[1],loc.m[2]); g.add(mk);
  var ring=new THREE.Mesh(new THREE.TorusGeometry(.22,.025,8,22), new THREE.MeshBasicMaterial({color:0xef4444,transparent:true,opacity:.9}));
  ring.position.copy(mk.position); g.add(ring);
  var lbl=makeLabel(txt); lbl.position.set(loc.m[0],Math.min(loc.m[1]+.6,2.1),loc.m[2]); g.add(lbl);
  var hiMeshes=[];
  loc.r.forEach(function(rn){
    var o=bk.refs[rn]; if(!o) return;
    o.traverse(function(n){ if(n.isMesh){ n.material=n.material.clone(); hiMeshes.push(n); } });
  });
  var ctl=new THREE.OrbitControls(cam,cv);
  ctl.enableDamping=true; ctl.dampingFactor=0.1;
  ctl.minDistance=2.2; ctl.maxDistance=10;
  ctl.target.set(0,0.9,0);
  var last=performance.now(), dead=false;
  function fr(now){
    if(dead)return;
    requestAnimationFrame(fr);
    var dt=Math.min((now-last)/1000,0.05); if(!isFinite(dt)||dt<0)dt=0; last=now;
    var t=now/1000;
    var k=(Math.sin(t*4)+1)/2;
    mk.scale.setScalar(1+k*0.35);
    ring.scale.setScalar(1+k*0.5); ring.material.opacity=0.9-k*0.5;
    ring.lookAt(cam.position);
    for(var i=0;i<hiMeshes.length;i++){
      hiMeshes[i].material.emissive=new THREE.Color(0xef4444);
      hiMeshes[i].material.emissiveIntensity=0.25+k*0.5;
    }
    ctl.update(); r.render(sc,cam);
  }
  requestAnimationFrame(fr);
  box._mini={kill:function(){dead=true; try{ctl.dispose();}catch(e){} try{r.dispose(); r.forceContextLoss&&r.forceContextLoss();}catch(e){}}};
}
return {mount:mount};
})();
