/* Full bike auto-assembly: every part of the CC0 "Road motorcycle" model (Innerscene Corp, CC0 1.0, 86 separate meshes, bike3d-data.js)
   flies in and fits one by one until the complete bike stands. Axle nuts thread onto studs with washers (generic, made in this app).
   Ratchet sound: Rudmer_Rotteveel, Freesound 591524, CC0. */
(function(){
  var sec=document.getElementById('sec-parts'); if(!sec||!window.THREE||!window.CAR3D) return;
  var $=function(i){return document.getElementById(i);};
  var L=function(){ return (typeof LANG!=='undefined'&&LANG==='en')?'en':'te'; };
  var STEPS=[
   {re:/^Underbody/,off:[0,-1.2,0],en:'Underbody and chassis floor',te:'అండర్‌బాడీ, చాసిస్ ఫ్లోర్'},
   {re:/^Coachwork lower body/,off:[0,1.6,0],en:'Lower body shell',te:'కింది బాడీ షెల్'},
   {re:/^(Rear_tire|Rear_rim|Rear_spoke|Rear_hub|Rear_brake)/,side:2.2,en:'Rear wheels and brake discs',te:'వెనుక చక్రాలు, బ్రేక్ డిస్కులు'},
   {nuts:'rear',en:'Rear wheel lug nuts',te:'వెనుక చక్రం లగ్ నట్లు'},
   {re:/^(Front_tire|Front_rim|Front_spoke|Front_hub|Front_brake)/,side:2.2,en:'Front wheels and brake discs',te:'ముందు చక్రాలు, బ్రేక్ డిస్కులు'},
   {nuts:'front',en:'Front wheel lug nuts',te:'ముందు చక్రం లగ్ నట్లు'},
   {re:/^Bumper/,off:[0,0,0],en:'Bumpers',te:'బంపర్లు',zs:2.0},
   {joints:'bump',en:'Bumper nuts',te:'బంపర్ నట్లు'},
   {re:/^Cab and roof/,off:[0,1.8,0],en:'Cabin and roof',te:'క్యాబిన్, రూఫ్'},
   {re:/^(Front windscreen|Rear windscreen)/,off:[0,1.6,0],en:'Windscreens',te:'విండ్‌స్క్రీన్లు'},
   {re:/^(Front side glass|Rear side glass)/,side:1.8,en:'Door glass',te:'డోర్ అద్దాలు'},
   {re:/^(Front door seam|Door handle)/,side:1.5,en:'Door seams and handles',te:'డోర్ సీమ్లు, హ్యాండిల్స్'},
   {re:/^(Mirror arm|Mirror shell)/,side:1.5,en:'Side mirrors',te:'సైడ్ మిర్రర్లు'},
   {joints:'mir',en:'Mirror nuts',te:'మిర్రర్ నట్లు'},
   {re:/^(Grille bar|Blank registration)/,off:[0,0.4,2.2],en:'Grille and number plates',te:'గ్రిల్, నంబర్ ప్లేట్లు',zs:1},
   {re:/^Headlamp/,off:[0,0.4,2.2],en:'Headlamps',te:'హెడ్‌ల్యాంప్లు'},
   {joints:'hl',en:'Headlamp nuts',te:'హెడ్‌ల్యాంప్ నట్లు'},
   {re:/^Tail lamp/,off:[0,0.4,-2.2],en:'Tail lamps',te:'టెయిల్ ల్యాంప్లు'},
   {joints:'tl',en:'Tail lamp nuts',te:'టెయిల్ ల్యాంప్ నట్లు'},
   {re:/^Wiper/,off:[0,1.2,0],en:'Wipers',te:'వైపర్లు'}
  ];
  var TX={te:{tab:'పూర్తి కారు',title:'పూర్తి కారు — అన్ని భాగాలు ఆటోమేటిక్‌గా ఒక్కొక్కటిగా అమరతాయి',assemble:'▶ అసెంబుల్',reset:'⏮ మళ్ళీ',spin:'🔄 తిరగడం',idle:'అసెంబుల్ నొక్కండి. తాకి తిప్పండి, రెండు వేళ్లతో జూమ్ చేయండి.',fit:'బిగిస్తున్నాం',nut:'నట్ దారంపై తిప్పి టైట్ చేస్తున్నాం',done:'కారు పూర్తయింది — అన్ని భాగాలు అమరాయి.',
     note:'ఇది ఉచిత (CC0) సాధారణ సెడాన్ కారు 3D నమూనా: 72 వేర్వేరు భాగాలు. ఇందులో ఇంజిన్, లోపలి భాగాలు లేవు, బయటి భాగాలే. ఏదైనా ప్రత్యేక కంపెనీ కారు కాదు, ఫోటో కాదు. అమర్చే క్రమం సాధారణ అసెంబ్లీ క్రమం; ఆక్సిల్ నట్లు, వాషర్లు ఈ యాప్‌లో తయారుచేసిన సాధారణ నమూనాలు. రాట్చెట్ శబ్దం నిజమైన CC0 రికార్డింగ్.'},
   en:{tab:'Full car',title:'Full car: every part flies in and fits automatically, one by one',assemble:'▶ Assemble',reset:'⏮ Again',spin:'🔄 Turntable',idle:'Press Assemble. Drag to rotate, pinch to zoom.',fit:'Fitting',nut:'Nut threading on, tightening',done:'Car complete. Every part is fitted.',
     note:'This is a free (CC0) generic sedan car 3D model with 72 separate parts. It has the outer parts only (no engine or interior). It is not a specific maker car and not a photo. The order is a generic assembly order; the axle nuts and washers are simple generic models made in this app. The ratchet sound is a real CC0 recording.'}};
  var css=document.createElement('style'); css.textContent='#sec-fullcar .r3w{position:relative;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#0a1328}#fccv{display:block;width:100%;height:380px;touch-action:none}#fccap{position:absolute;left:8px;right:8px;bottom:8px;background:rgba(10,19,40,.82);border:1px solid var(--line);border-radius:10px;padding:7px 10px;font-size:13px;font-weight:700;color:#fff}'; document.head.appendChild(css);
  var s=document.createElement('section'); s.id='sec-fullcar';
  s.innerHTML='<h2 class="sec" id="fctitle"></h2><div class="r3w"><canvas id="fccv"></canvas><div id="fccap"></div></div><div class="r3b"><button class="pri" id="fca"></button><button id="fcr"></button><button id="fcs"></button></div><p class="r3n" id="fcnote"></p><p class="r3n">Credits: car model "Sedan car" by Innerscene Corp (CC0). Ratchet sound by Rudmer_Rotteveel on Freesound (CC0).</p>';
  var r3=$('sec-fullbike')||$('sec-real3d')||sec; r3.parentNode.insertBefore(s,r3.nextSibling);
  var tabs=document.querySelector('.tab').parentNode, tb=document.createElement('button'); tb.className='tab'; tb.setAttribute('data-tab','fullcar'); tb.id='tabbtn-fullcar'; tabs.insertBefore(tb,$('tabbtn-real3d')||$('tabbtn-parts'));
  var stopAt=0, OFS=0.55, byNameG={}; var cv=$('fccv'), R=null, scene, cam, ctl, meshes=[], tl=[], total=0, T=0, playing=false, spin=true, ready=false, last=0, nuts=[];
  var ratchet=new Audio('audio/ratchet.mp3'); ratchet.loop=true; ratchet.preload='auto';
  function b64(x,C){ var b=atob(x), u=new Uint8Array(b.length); for(var i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return new C(u.buffer); }
  function ease(x){ x=Math.max(0,Math.min(1,x)); return 1-Math.pow(1-x,3); }
  function init(){
    R=new THREE.WebGLRenderer({canvas:cv,antialias:true}); R.setPixelRatio(Math.min(window.devicePixelRatio||1,2.5));
    if(THREE.sRGBEncoding) R.outputEncoding=THREE.sRGBEncoding; R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap; R.toneMapping=THREE.ACESFilmicToneMapping; R.toneMappingExposure=0.9;
    scene=new THREE.Scene(); scene.background=new THREE.Color(0x0a1328);
    cam=new THREE.PerspectiveCamera(36,1,0.05,30); cam.position.set(6.2,3.4,7.0);
    ctl=new THREE.OrbitControls(cam,cv); ctl.target.set(0,0.7,0); ctl.enableDamping=true; ctl.autoRotate=true; ctl.autoRotateSpeed=2.0; ctl.minDistance=3; ctl.maxDistance=16; ctl.maxPolarAngle=Math.PI*0.52; ctl.update();
    var ec=document.createElement('canvas'); ec.width=512; ec.height=256; var g=ec.getContext('2d'); var gr=g.createLinearGradient(0,0,0,256); gr.addColorStop(0,'#cfe3ff'); gr.addColorStop(0.5,'#5d7396'); gr.addColorStop(1,'#1b2438'); g.fillStyle=gr; g.fillRect(0,0,512,256); g.fillStyle='#fff'; g.fillRect(60,40,90,50); g.fillRect(330,30,120,40); g.fillStyle='#ffd9a8'; g.fillRect(220,70,60,30);
    var et=new THREE.CanvasTexture(ec); et.mapping=THREE.EquirectangularReflectionMapping; if(THREE.sRGBEncoding) et.encoding=THREE.sRGBEncoding;
    try{ var pm=new THREE.PMREMGenerator(R); scene.environment=pm.fromEquirectangular(et).texture; }catch(e){}
    scene.add(new THREE.HemisphereLight(0xdfeaff,0x1a2238,0.25)); var dl=new THREE.DirectionalLight(0xffffff,1.2); dl.position.set(5,8,6); dl.castShadow=true; dl.shadow.mapSize.set(2048,2048); var c=dl.shadow.camera; c.left=-4.5;c.right=4.5;c.top=4.5;c.bottom=-4.5;c.near=1;c.far=30; dl.shadow.bias=-0.0004; scene.add(dl);
    var rim=new THREE.DirectionalLight(0x7dd3fc,0.6); rim.position.set(-6,4,-6); scene.add(rim);
    var fl=new THREE.Mesh(new THREE.CircleGeometry(3.6,64),new THREE.MeshStandardMaterial({color:0x0c1324,roughness:1,metalness:0,envMapIntensity:0.05})); fl.rotation.x=-Math.PI/2; fl.position.y=-0.003; fl.receiveShadow=true; scene.add(fl);
    var ring=new THREE.Mesh(new THREE.RingGeometry(3.45,3.6,64),new THREE.MeshBasicMaterial({color:0xf97316,side:THREE.DoubleSide})); ring.rotation.x=-Math.PI/2; scene.add(ring);
    var byName={}; byNameG=byName; var GHM=new THREE.MeshBasicMaterial({color:0x7dd3fc,transparent:true,opacity:0.07,depthWrite:false,wireframe:false});
    window.CAR3D.forEach(function(m){ var geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(b64(m.p,Float32Array),3)); geo.setAttribute('normal',new THREE.BufferAttribute(b64(m.n,Float32Array),3)); geo.setIndex(new THREE.BufferAttribute(b64(m.i,Uint32Array),1));
      var col=new THREE.Color(m.c[0],m.c[1],m.c[2]); var mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,metalness:m.m,roughness:m.r,side:THREE.DoubleSide})); mesh.castShadow=true; mesh.receiveShadow=true; mesh.visible=false; mesh.userData.name=m.name; scene.add(mesh); var gh=new THREE.Mesh(geo,GHM); gh.renderOrder=-1; scene.add(gh); byName[m.name]=mesh; });
    var used={}, t=0.4;
    STEPS.forEach(function(st){
      if(st.nuts||st.joints){ var lst=JOINTS[st.nuts||st.joints](); var kk=buildNutList(lst,t,st); t+=kk*NUT_DUR+0.3; return; }
      var ms=[]; Object.keys(byName).forEach(function(n){ if(!used[n]&&st.re.test(n)){ used[n]=1; ms.push(byName[n]); } });
      var cx=0; ms.forEach(function(m){ m.geometry.computeBoundingBox(); var b=m.geometry.boundingBox; cx+= (b.min.x+b.max.x)/2; }); cx=ms.length?cx/ms.length:0;
      var evs=[]; ms.forEach(function(m){ m.geometry.computeBoundingBox(); var b=m.geometry.boundingBox, mx=(b.min.x+b.max.x)/2; var o=st.off||[ (Math.abs(mx)<0.01? (st.side||1): Math.sign(mx)*st.side),0,0 ]; if(st.zs){ var mz=(b.min.z+b.max.z)/2; o=[0,0.3,Math.sign(mz)*st.zs]; } evs.push({m:m,off:[o[0]*OFS,o[1]*OFS,o[2]*OFS]}); });
      tl.push({t0:t,dur:1.0,evs:evs,en:st.en,te:st.te,t1:t+1.0}); t+=1.0+0.35; });
    total=t+0.6; ready=true; onSize(); applyT(); requestAnimationFrame(loop);
    var miss=Object.keys(byName).filter(function(n){return !used[n];}); window.__fcmiss=miss;
    miss.forEach(function(n){ byName[n].visible=true; });  /* safety: never leave a part out */
  }
  var SCN=0.9; function ray(target,o,d){ var dir=new THREE.Vector3(d[0],d[1],d[2]).normalize(); var rc=new THREE.Raycaster(new THREE.Vector3(o[0],o[1],o[2]),dir); var objs=[]; Object.keys(byNameG).forEach(function(n){ if(target.test(n)){ byNameG[n].updateMatrixWorld(true); objs.push(byNameG[n]); } }); var h=rc.intersectObjects(objs,false); if(h.length) return {base:h[0].point.clone(),ax:dir.clone().negate(),sc:SCN};
    var best=null,bd=1e9,ln=new THREE.Line3(rc.ray.origin.clone(),rc.ray.origin.clone().addScaledVector(dir,6)),tmp=new THREE.Vector3(),cp=new THREE.Vector3();
    objs.forEach(function(o){ var P=o.geometry.attributes.position; for(var i=0;i<P.count;i+=2){ tmp.set(P.getX(i),P.getY(i),P.getZ(i)); ln.closestPointToPoint(tmp,true,cp); var d=cp.distanceTo(tmp); if(d<bd){ bd=d; best=tmp.clone(); } } });
    return (best&&bd<0.2)?{base:best,ax:dir.clone().negate(),sc:SCN}:null; }
  function side(target,y,z){ return [ray(target,[1.6,y,z],[-1,0,0]),ray(target,[-1.6,y,z],[1,0,0])]; }
  function down(target,pts){ return pts.map(function(p){ return ray(target,[p[0],2.2,p[1]],[0,-1,0]); }); }
  var JOINTS={
   rear:function(){ var L=[]; [-1,1].forEach(function(sx){ for(var k=0;k<4;k++){ var an=k*Math.PI/2+0.4; L.push(ray(/^Rear_(rim|hub|spoke)/,[sx*3,0.33+0.07*Math.cos(an),-1.36+0.07*Math.sin(an)],[-sx,0,0])); } }); return L; },
   front:function(){ var L=[]; [-1,1].forEach(function(sx){ for(var k=0;k<4;k++){ var an=k*Math.PI/2+0.4; L.push(ray(/^Front_(rim|hub|spoke)/,[sx*3,0.33+0.07*Math.cos(an),1.36+0.07*Math.sin(an)],[-sx,0,0])); } }); return L; },
   bump:function(){ var L=[]; [0.55,-0.55].forEach(function(x){ L.push(ray(/^Bumper/,[x,0.5,4],[0,0,-1])); L.push(ray(/^Bumper/,[x,0.5,-4],[0,0,1])); }); return L; },
   hl:function(){ return [0.6,-0.6].map(function(x){ return ray(/^Headlamp/,[x,0.77,4],[0,0,-1]); }); },
   tl:function(){ return [0.6,-0.6].map(function(x){ return ray(/^Tail lamp/,[x,0.77,-4],[0,0,1]); }); },
   mir:function(){ return [1.08,-1.08].map(function(x){ return ray(/^Mirror shell/,[x,3,0.93],[0,-1,0]); }); }
  };
  var NUT_DUR=1.1;
  function buildNutList(list,t0,st){
    var bm=new THREE.MeshStandardMaterial({color:0xd7dde6,metalness:0.95,roughness:0.28}), dk=new THREE.MeshStandardMaterial({color:0x1b1f27,metalness:0.8,roughness:0.5});
    var k=0; list.forEach(function(it){ if(!it) return;
      var q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),it.ax);
      var stg=new THREE.Group(); stg.quaternion.copy(q); stg.position.copy(it.base); stg.scale.setScalar(it.sc); stg.visible=false;
      var stud=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,0.07,14),bm); stud.position.y=0.03; stud.castShadow=true; stg.add(stud);
      for(var r=0;r<12;r++){ var th=new THREE.Mesh(new THREE.TorusGeometry(0.012,0.002,6,16),bm); th.rotation.x=Math.PI/2; th.position.y=0.005+r*0.0045; stg.add(th); }
      var wa=new THREE.Mesh(new THREE.CylinderGeometry(0.032,0.032,0.004,24),bm); wa.position.y=0.002; wa.castShadow=true; stg.add(wa);
      var ng=new THREE.Group(); ng.visible=false; var hx=new THREE.Mesh(new THREE.CylinderGeometry(0.027,0.027,0.022,6),bm); hx.position.y=0.011; hx.castShadow=true; ng.add(hx);
      var hole=new THREE.Mesh(new THREE.CylinderGeometry(0.0118,0.0118,0.0225,16),dk); hole.position.y=0.011; ng.add(hole); ng.scale.setScalar(it.sc); scene.add(stg); scene.add(ng);
      nuts.push({stg:stg,ng:ng,base:it.base,ax:it.ax,q:q,sc:it.sc,t0:t0+k*NUT_DUR,dur:NUT_DUR-0.1,label:st}); k++; });
    tl.push({t0:t0,dur:0,evs:[],en:st.en,te:st.te,nuts:1,t1:t0+k*NUT_DUR}); return k;
  }
  function applyT(){
    var msg=null, active=false;
    tl.forEach(function(s){ s.evs.forEach(function(e){ var k=ease((T-s.t0)/s.dur); e.m.visible=T>=s.t0; e.m.position.set(e.off[0]*(1-k),e.off[1]*(1-k),e.off[2]*(1-k)); });
      if(!s.nuts&&T>=s.t0&&T<s.t0+s.dur+0.3) msg=TX[L()].fit+': '+s[L()]; });
    nuts.forEach(function(n,i){ var u=(T-n.t0)/n.dur; n.stg.visible=u>=-0.1; n.ng.visible=u>=0; if(u<0) return; var p=Math.max(0,Math.min(1,u));
      var a1=Math.min(1,p/0.25), a2=Math.max(0,(p-0.25)/0.75); var h=(0.12*(1-ease(a1))+0.05*(1-a2)+0.004)*n.sc;
      n.ng.position.copy(n.base).addScaledVector(n.ax,h); var sp=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),a2*Math.PI*2*5); n.ng.quaternion.copy(n.q).multiply(sp);
      if(p>0.02&&p<1){ active=true; msg=n.label[L()]+' — '+TX[L()].nut+' '+(i+1)+'/'+nuts.length; } });
    if(T>=total-0.6) msg=TX[L()].done;
    $('fccap').textContent=msg||TX[L()].idle;
    if(playing&&active){ if(ratchet.paused){ try{ ratchet.play(); }catch(e){} } } else if(!ratchet.paused) ratchet.pause();
  }
  function onSize(){ var w=cv.clientWidth||340,h=cv.clientHeight||380; if(R){ R.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); } }
  function loop(t){ requestAnimationFrame(loop); if(s.className.indexOf('on')<0) return; var dt=Math.min(0.05,(t-last)/1000||0); last=t;
    if(playing){ T+=dt; if(stopAt&&T>=stopAt){ T=stopAt; playing=false; stopAt=0; } if(T>=total){ T=total; playing=false; } applyT(); } ctl.autoRotate=spin; ctl.update(); R.render(scene,cam); }
  function labels(){ var x=TX[L()]; tb.textContent=x.tab; $('fctitle').textContent=x.title; $('fca').textContent=x.assemble; $('fcr').textContent=x.reset; $('fcs').textContent=x.spin; $('fcnote').textContent=x.note; if(ready) applyT(); }
  labels(); $('lang-btn').addEventListener('click',function(){ setTimeout(labels,0); });
  var SECS=['live','engine','asm','parts','problems','real3d','fullbike','fullcar'];
  tb.addEventListener('click',function(){ document.querySelectorAll('.tab').forEach(function(x){ x.classList.remove('on'); }); tb.classList.add('on');
    SECS.forEach(function(k){ var e=$('sec-'+k); if(e) e.classList.toggle('on',k==='fullcar'); });
    if(!R){ try{ init(); }catch(e){ $('fccap').textContent='WebGL unavailable'; } } setTimeout(onSize,30); if(window.__hp) window.__hp(); });
  window.addEventListener('resize',onSize);
  document.querySelectorAll('.tab').forEach(function(b){ if(b!==tb) b.addEventListener('click',function(){ s.classList.remove('on'); if(!ratchet.paused) ratchet.pause(); playing=false; }); });
  $('fca').onclick=function(){ if(T>=total-0.01||T===0) T=0; playing=true; ratchet.currentTime=0; applyT(); };
  $('fcr').onclick=function(){ T=0; playing=false; if(!ratchet.paused) ratchet.pause(); if(ready) applyT(); };
  $('fcs').onclick=function(){ spin=!spin; };
  window.FullCar={nuts:function(){ return nuts.map(function(n){ return {l:n.label.en,t:n.t0,p:[n.base.x,n.base.y,n.base.z]}; }); },stages:function(){ return tl.map(function(x){ return {en:x.en,t0:x.t0,t1:x.t1||(x.t0+x.dur)}; }); },playRange:function(a,b2){ if(!ready) return; T=Math.max(0,a-0.1); stopAt=b2+0.5; playing=true; ratchet.currentTime=0; applyT(); },view:function(px,py,pz,tx,ty,tz){ ctl.autoRotate=false; spin=false; ctl.target.set(tx,ty,tz); cam.position.set(px,py,pz); ctl.update(); },seek:function(t){ if(!ready) return; playing=false; T=t; applyT(); },total:function(){return total;},ready:function(){return ready;},missing:function(){return window.__fcmiss;}};
})();

(function(){ var a=document.getElementById('sec-asm'); if(!a||!document.getElementById('tabbtn-fullcar')) return; var b=document.createElement('button'); b.style.cssText='display:block;width:100%;margin:10px 0;padding:12px;border-radius:12px;border:1px solid #38bdf8;background:#0b2a45;color:#fff;font-weight:800;font-size:15px';
 function lab(){ b.textContent=(typeof LANG!=='undefined'&&LANG==='en')?'▶ See the full car assemble in 3D':'▶ పూర్తి కారు 3Dలో అమరడం చూడండి'; } lab(); document.getElementById('lang-btn').addEventListener('click',function(){ setTimeout(lab,0); }); b.onclick=function(){ document.getElementById('tabbtn-fullcar').click(); setTimeout(function(){ var x=document.getElementById('fca'); if(x) x.click(); },700); }; var ref=document.getElementById('asm-to-3d'); a.insertBefore(b,ref?ref.nextSibling:a.firstChild.nextSibling); })();
