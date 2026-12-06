/* Full bike auto-assembly: every part of the CC0 "Road motorcycle" model (Innerscene Corp, CC0 1.0, 86 separate meshes, bike3d-data.js)
   flies in and fits one by one until the complete bike stands. Axle nuts thread onto studs with washers (generic, made in this app).
   Ratchet sound: Rudmer_Rotteveel, Freesound 591524, CC0. */
(function(){
  var sec=document.getElementById('sec-parts'); if(!sec||!window.THREE||!window.BIKE3D) return;
  var $=function(i){return document.getElementById(i);};
  var L=function(){ return (typeof LANG!=='undefined'&&LANG==='en')?'en':'te'; };
  var STEPS=[
   {re:/^Frame rail/,off:[0,0.9,0],en:'Frame',te:'ఫ్రేమ్'},
   {re:/^Crankcase/,off:[0,-0.9,0],en:'Engine crankcase',te:'ఇంజిన్ క్రాంక్‌కేస్'},
   {joints:'eng',en:'Engine mount nuts',te:'ఇంజిన్ మౌంట్ నట్లు'},
   {re:/^(Cylinder block|Cooling fin)/,off:[0,0.9,0],en:'Cylinders and cooling fins',te:'సిలిండర్లు, కూలింగ్ ఫిన్లు'},
   {joints:'head',en:'Cylinder head nuts',te:'సిలిండర్ హెడ్ నట్లు'},
   {re:/^Exhaust header/,side:1.0,en:'Exhaust headers',te:'ఎగ్జాస్ట్ హెడర్లు'},
   {re:/^Exhaust pipe/,side:1.0,en:'Exhaust pipes',te:'ఎగ్జాస్ట్ పైపులు'},
   {re:/^Muffler/,off:[0,0,-1.0],en:'Mufflers',te:'సైలెన్సర్లు'},
   {joints:'exh',en:'Exhaust flange and muffler nuts',te:'ఎగ్జాస్ట్, సైలెన్సర్ నట్లు'},
   {re:/^Rear swing arm/,off:[0,-0.4,-1.0],en:'Swing arm',te:'స్వింగ్ ఆర్మ్'},
   {re:/^Rear shock/,off:[0,0.9,0],en:'Rear shock absorbers',te:'వెనుక షాక్ అబ్జార్బర్లు'},
   {joints:'swing',en:'Swing arm and shock nuts',te:'స్వింగ్ ఆర్మ్, షాక్ నట్లు'},
   {re:/^(Rear tire|Rear rim|Rear spoke|Rear hub|Rear brake disc)/,off:[1.3,0,0],en:'Rear wheel, brake disc',te:'వెనుక చక్రం, బ్రేక్ డిస్క్'},
   {nuts:'rear',en:'Rear axle nuts',te:'వెనుక ఆక్సిల్ నట్లు'},
   {re:/^GEN-/,off:[0,0.6,0.3],en:'Steering head tube and triple clamps (generated connectors)',te:'స్టీరింగ్ హెడ్ ట్యూబ్, ట్రిపుల్ క్లాంపులు (యాప్‌లో తయారుచేసిన కనెక్టర్లు)'},
   {re:/^(Fork stanchion|Fork slider)/,off:[0,0.8,0],en:'Front fork',te:'ముందు ఫోర్క్'},
   {joints:'clamp',en:'Triple clamp nuts',te:'ట్రిపుల్ క్లాంప్ నట్లు'},
   {re:/^(Front tire|Front rim|Front spoke|Front hub|Front brake disc)/,off:[1.3,0,0],en:'Front wheel, brake discs',te:'ముందు చక్రం, బ్రేక్ డిస్క్లు'},
   {nuts:'front',en:'Front axle nuts',te:'ముందు ఆక్సిల్ నట్లు'},
   {re:/^Front mudguard/,off:[0,0.9,0.3],en:'Front mudguard',te:'ముందు మడ్‌గార్డ్'},
   {joints:'guard',en:'Front mudguard nuts',te:'ముందు మడ్‌గార్డ్ నట్లు'},
   {re:/^Handlebar/,off:[0,0.9,0],en:'Handlebar',te:'హ్యాండిల్‌బార్'},
   {joints:'bar',en:'Handlebar clamp nuts',te:'హ్యాండిల్‌బార్ క్లాంప్ నట్లు'},
   {re:/^(Grip|Mirror stalk|Mirror)/,side:0.9,en:'Grips and mirrors',te:'గ్రిప్స్, మిర్రర్లు'},
   {re:/^Fuel tank/,off:[0,1.0,0],en:'Fuel tank',te:'ఇంధన ట్యాంక్'},
   {joints:'tank',en:'Fuel tank nuts',te:'ఇంధన ట్యాంక్ నట్లు'},
   {re:/^Seat/,off:[0,1.0,0],en:'Seat',te:'సీటు'},
   {joints:'seat',en:'Seat nuts',te:'సీటు నట్లు'},
   {re:/^Tail fairing/,off:[0,0.8,-0.9],en:'Tail fairing',te:'టెయిల్ ఫెయిరింగ్'},
   {re:/^Rear mudguard/,off:[0,0.8,-0.4],en:'Rear mudguard',te:'వెనుక మడ్‌గార్డ్'},
   {re:/^Rear light/,off:[0,0.3,-1.0],en:'Tail light',te:'టెయిల్ లైట్'},
   {joints:'tail',en:'Tail section nuts',te:'టెయిల్ భాగం నట్లు'},
   {re:/^(Headlight)/,off:[0,0.3,1.0],en:'Headlight',te:'హెడ్‌లైట్'},
   {joints:'headl',en:'Headlight nuts',te:'హెడ్‌లైట్ నట్లు'},
   {re:/^Turn signal/,side:0.9,en:'Turn signals',te:'ఇండికేటర్లు'},
   {re:/^Foot peg/,side:0.9,en:'Foot pegs',te:'ఫుట్ పెగ్స్'},
   {joints:'pegs',en:'Foot peg nuts',te:'ఫుట్ పెగ్ నట్లు'}
  ];
  var TX={te:{tab:'పూర్తి బైక్',title:'పూర్తి బైక్ — అన్ని భాగాలు ఆటోమేటిక్‌గా ఒక్కొక్కటిగా అమరతాయి',assemble:'▶ అసెంబుల్',reset:'⏮ మళ్ళీ',spin:'🔄 తిరగడం',idle:'అసెంబుల్ నొక్కండి. తాకి తిప్పండి, రెండు వేళ్లతో జూమ్ చేయండి.',fit:'బిగిస్తున్నాం',nut:'నట్ దారంపై తిప్పి టైట్ చేస్తున్నాం',done:'బైక్ పూర్తయింది — అన్ని భాగాలు అమరాయి.',
     note:'ఇది ఉచిత (CC0) సాధారణ రోడ్ మోటార్‌సైకిల్ 3D నమూనా: 86 వేర్వేరు భాగాలు. ఏదైనా ప్రత్యేక కంపెనీ బైక్ కాదు, ఫోటో కాదు. అమర్చే క్రమం సాధారణ అసెంబ్లీ క్రమం; ఆక్సిల్ నట్లు, వాషర్లు ఈ యాప్‌లో తయారుచేసిన సాధారణ నమూనాలు. రాట్చెట్ శబ్దం నిజమైన CC0 రికార్డింగ్.'},
   en:{tab:'Full bike',title:'Full bike: every part flies in and fits automatically, one by one',assemble:'▶ Assemble',reset:'⏮ Again',spin:'🔄 Turntable',idle:'Press Assemble. Drag to rotate, pinch to zoom.',fit:'Fitting',nut:'Nut threading on, tightening',done:'Bike complete. Every part is fitted.',
     note:'This is a free (CC0) generic road motorcycle 3D model with 86 separate parts. It is not a specific maker bike and not a photo. The order is a generic assembly order; the axle nuts and washers are simple generic models made in this app. The ratchet sound is a real CC0 recording.'}};
  var css=document.createElement('style'); css.textContent='#sec-fullbike .r3w{position:relative;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#0a1328}#fbcv{display:block;width:100%;height:380px;touch-action:none}#fbcap{position:absolute;left:8px;right:8px;bottom:8px;background:rgba(10,19,40,.82);border:1px solid var(--line);border-radius:10px;padding:7px 10px;font-size:13px;font-weight:700;color:#fff}'; document.head.appendChild(css);
  var s=document.createElement('section'); s.id='sec-fullbike';
  s.innerHTML='<h2 class="sec" id="fbtitle"></h2><div class="r3w"><canvas id="fbcv"></canvas><div id="fbcap"></div></div><div class="r3b"><button class="pri" id="fba"></button><button id="fbr"></button><button id="fbs"></button></div><p class="r3n" id="fbnote"></p><p class="r3n">Credits: bike model "Road motorcycle" by Innerscene Corp (CC0). Ratchet sound by Rudmer_Rotteveel on Freesound (CC0).</p>';
  var r3=$('sec-real3d')||sec; r3.parentNode.insertBefore(s,r3.nextSibling);
  var tabs=document.querySelector('.tab').parentNode, tb=document.createElement('button'); tb.className='tab'; tb.setAttribute('data-tab','fullbike'); tb.id='tabbtn-fullbike'; tabs.insertBefore(tb,$('tabbtn-real3d')||$('tabbtn-parts'));
  var stopAt=0, OFS=0.6, byNameG={}; var cv=$('fbcv'), R=null, scene, cam, ctl, meshes=[], tl=[], total=0, T=0, playing=false, spin=true, ready=false, last=0, nuts=[];
  var ratchet=new Audio('audio/ratchet.mp3'); ratchet.loop=true; ratchet.preload='auto';
  function b64(x,C){ var b=atob(x), u=new Uint8Array(b.length); for(var i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return new C(u.buffer); }
  function ease(x){ x=Math.max(0,Math.min(1,x)); return 1-Math.pow(1-x,3); }
  function init(){
    R=new THREE.WebGLRenderer({canvas:cv,antialias:true}); R.setPixelRatio(Math.min(window.devicePixelRatio||1,2.5));
    if(THREE.sRGBEncoding) R.outputEncoding=THREE.sRGBEncoding; R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap; R.toneMapping=THREE.ACESFilmicToneMapping; R.toneMappingExposure=0.9;
    scene=new THREE.Scene(); scene.background=new THREE.Color(0x0a1328);
    cam=new THREE.PerspectiveCamera(36,1,0.05,30); cam.position.set(2.3,1.5,2.7);
    ctl=new THREE.OrbitControls(cam,cv); ctl.target.set(0,0.62,0); ctl.enableDamping=true; ctl.autoRotate=true; ctl.autoRotateSpeed=2.0; ctl.minDistance=1.2; ctl.maxDistance=7; ctl.maxPolarAngle=Math.PI*0.52; ctl.update();
    var ec=document.createElement('canvas'); ec.width=512; ec.height=256; var g=ec.getContext('2d'); var gr=g.createLinearGradient(0,0,0,256); gr.addColorStop(0,'#cfe3ff'); gr.addColorStop(0.5,'#5d7396'); gr.addColorStop(1,'#1b2438'); g.fillStyle=gr; g.fillRect(0,0,512,256); g.fillStyle='#fff'; g.fillRect(60,40,90,50); g.fillRect(330,30,120,40); g.fillStyle='#ffd9a8'; g.fillRect(220,70,60,30);
    var et=new THREE.CanvasTexture(ec); et.mapping=THREE.EquirectangularReflectionMapping; if(THREE.sRGBEncoding) et.encoding=THREE.sRGBEncoding;
    try{ var pm=new THREE.PMREMGenerator(R); scene.environment=pm.fromEquirectangular(et).texture; }catch(e){}
    scene.add(new THREE.HemisphereLight(0xdfeaff,0x1a2238,0.25)); var dl=new THREE.DirectionalLight(0xffffff,1.2); dl.position.set(2.5,4,3); dl.castShadow=true; dl.shadow.mapSize.set(2048,2048); var c=dl.shadow.camera; c.left=-2;c.right=2;c.top=2;c.bottom=-2;c.near=0.5;c.far=14; dl.shadow.bias=-0.0004; scene.add(dl);
    var rim=new THREE.DirectionalLight(0x7dd3fc,0.6); rim.position.set(-3,2,-3); scene.add(rim);
    var fl=new THREE.Mesh(new THREE.CircleGeometry(1.6,64),new THREE.MeshStandardMaterial({color:0x0c1324,roughness:1,metalness:0,envMapIntensity:0.05})); fl.rotation.x=-Math.PI/2; fl.position.y=-0.003; fl.receiveShadow=true; scene.add(fl);
    var ring=new THREE.Mesh(new THREE.RingGeometry(1.52,1.6,64),new THREE.MeshBasicMaterial({color:0xf97316,side:THREE.DoubleSide})); ring.rotation.x=-Math.PI/2; scene.add(ring);
    var byName={}; byNameG=byName; var GHM=new THREE.MeshBasicMaterial({color:0x7dd3fc,transparent:true,opacity:0.07,depthWrite:false,wireframe:false});
    window.BIKE3D.forEach(function(m){ var geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(b64(m.p,Float32Array),3)); geo.setAttribute('normal',new THREE.BufferAttribute(b64(m.n,Float32Array),3)); geo.setIndex(new THREE.BufferAttribute(b64(m.i,Uint32Array),1));
      var col=new THREE.Color(m.c[0],m.c[1],m.c[2]); var mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:col,metalness:m.m,roughness:m.r,side:THREE.DoubleSide})); mesh.castShadow=true; mesh.receiveShadow=true; mesh.visible=false; mesh.userData.name=m.name; scene.add(mesh); var gh=new THREE.Mesh(geo,GHM); gh.renderOrder=-1; scene.add(gh); byName[m.name]=mesh; });
    (function(){ var sm=new THREE.MeshStandardMaterial({color:0x3a414d,metalness:0.8,roughness:0.4}); var cm=new THREE.MeshStandardMaterial({color:0xaab3c0,metalness:0.9,roughness:0.3});
      function add(n,geo,x,y,z,mat){ var m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); m.castShadow=true; m.receiveShadow=true; m.visible=false; m.userData.gen=1; m.updateMatrix(); m.geometry.applyMatrix4(m.matrix); m.position.set(0,0,0); m.updateMatrix(); scene.add(m); byName[n]=m; }
      add('GEN-head tube',new THREE.CylinderGeometry(0.045,0.045,0.26,18),0,0.93,0.52,sm);
      add('GEN-frame bridge',new THREE.BoxGeometry(0.36,0.07,0.1),0,0.92,0.47,sm);
      add('GEN-clamp lower',new THREE.BoxGeometry(0.26,0.04,0.16),0,0.84,0.56,cm);
      add('GEN-clamp upper',new THREE.BoxGeometry(0.26,0.05,0.26),0,1.03,0.52,cm);
    })();
    var used={}, t=0.4;
    STEPS.forEach(function(st){
      if(st.nuts||st.joints){ var lst=JOINTS[st.nuts||st.joints](); var kk=buildNutList(lst,t,st); t+=kk*NUT_DUR+0.3; return; }
      var ms=[]; Object.keys(byName).forEach(function(n){ if(!used[n]&&st.re.test(n)){ used[n]=1; ms.push(byName[n]); } });
      var cx=0; ms.forEach(function(m){ m.geometry.computeBoundingBox(); var b=m.geometry.boundingBox; cx+= (b.min.x+b.max.x)/2; }); cx=ms.length?cx/ms.length:0;
      var evs=[]; ms.forEach(function(m){ m.geometry.computeBoundingBox(); var b=m.geometry.boundingBox, mx=(b.min.x+b.max.x)/2; var o=st.off||[ (Math.abs(mx)<0.01? (st.side||1): Math.sign(mx)*st.side),0,0 ]; evs.push({m:m,off:[o[0]*OFS,o[1]*OFS,o[2]*OFS]}); });
      tl.push({t0:t,dur:1.0,evs:evs,en:st.en,te:st.te,t1:t+1.0}); t+=1.0+0.35; });
    total=t+0.6; ready=true; onSize(); applyT(); requestAnimationFrame(loop);
    var miss=Object.keys(byName).filter(function(n){return !used[n];}); window.__fbmiss=miss;
    miss.forEach(function(n){ byName[n].visible=true; });  /* safety: never leave a part out */
  }
  var SCN=0.55; function ray(target,o,d){ var dir=new THREE.Vector3(d[0],d[1],d[2]).normalize(); var rc=new THREE.Raycaster(new THREE.Vector3(o[0],o[1],o[2]),dir); var objs=[]; Object.keys(byNameG).forEach(function(n){ if(target.test(n)){ byNameG[n].updateMatrixWorld(true); objs.push(byNameG[n]); } }); var h=rc.intersectObjects(objs,false); if(h.length) return {base:h[0].point.clone(),ax:dir.clone().negate(),sc:SCN};
    var best=null,bd=1e9,ln=new THREE.Line3(rc.ray.origin.clone(),rc.ray.origin.clone().addScaledVector(dir,6)),tmp=new THREE.Vector3(),cp=new THREE.Vector3();
    objs.forEach(function(o){ var P=o.geometry.attributes.position; for(var i=0;i<P.count;i+=2){ tmp.set(P.getX(i),P.getY(i),P.getZ(i)); ln.closestPointToPoint(tmp,true,cp); var d=cp.distanceTo(tmp); if(d<bd){ bd=d; best=tmp.clone(); } } });
    return (best&&bd<0.2)?{base:best,ax:dir.clone().negate(),sc:SCN}:null; }
  function side(target,y,z){ return [ray(target,[1.6,y,z],[-1,0,0]),ray(target,[-1.6,y,z],[1,0,0])]; }
  function down(target,pts){ return pts.map(function(p){ return ray(target,[p[0],2.2,p[1]],[0,-1,0]); }); }
  var JOINTS={
   eng:function(){ return side(/^Crankcase/,0.40,0.10).concat(side(/^Crankcase/,0.50,-0.15)); },
   head:function(){ return down(/^(Cylinder block|Cooling fin)/,[[0.06,0.12],[-0.06,-0.13]]); },
   exh:function(){ return side(/^Exhaust header/,0.45,0.2).concat(side(/^Muffler/,0.375,-0.615)); },
   swing:function(){ return side(/^Rear swing arm/,0.4,-0.3).concat(side(/^Rear shock/,0.6,-0.545)); },
   clamp:function(){ return side(/^GEN-clamp upper/,1.03,0.52).concat(side(/^GEN-clamp lower/,0.84,0.56)); },
   guard:function(){ return side(/^Front mudguard/,0.68,0.6).concat(side(/^Front mudguard/,0.66,0.9)); },
   bar:function(){ return down(/^Handlebar/,[[0.08,0.4],[-0.08,0.4]]); },
   tank:function(){ return down(/^Fuel tank/,[[0,0.4],[0,-0.1]]); },
   seat:function(){ return down(/^Seat/,[[0.07,-0.25],[-0.07,-0.55]]); },
   tail:function(){ return down(/^(Tail fairing|Rear mudguard)/,[[0,-0.75],[0,-0.95]]); },
   headl:function(){ return [0.07,-0.07].map(function(x){ return ray(/^Headlight shell/,[x,0.98,2],[0,0,-1]); }); },
   pegs:function(){ return side(/^Foot peg/,0.41,-0.14) },
   rear:function(){ return [-1,1].map(function(sx){ return {base:new THREE.Vector3(sx*0.10,0.33,-0.71),ax:new THREE.Vector3(sx,0,0),sc:1}; }); },
   front:function(){ return [-1,1].map(function(sx){ return {base:new THREE.Vector3(sx*0.10,0.33,0.74),ax:new THREE.Vector3(sx,0,0),sc:1}; }); }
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
    $('fbcap').textContent=msg||TX[L()].idle;
    if(playing&&active){ if(ratchet.paused){ try{ ratchet.play(); }catch(e){} } } else if(!ratchet.paused) ratchet.pause();
  }
  function onSize(){ var w=cv.clientWidth||340,h=cv.clientHeight||380; if(R){ R.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); } }
  function loop(t){ requestAnimationFrame(loop); if(s.className.indexOf('on')<0) return; var dt=Math.min(0.05,(t-last)/1000||0); last=t;
    if(playing){ T+=dt; if(stopAt&&T>=stopAt){ T=stopAt; playing=false; stopAt=0; } if(T>=total){ T=total; playing=false; } applyT(); } ctl.autoRotate=spin; ctl.update(); R.render(scene,cam); }
  function labels(){ var x=TX[L()]; tb.textContent=x.tab; $('fbtitle').textContent=x.title; $('fba').textContent=x.assemble; $('fbr').textContent=x.reset; $('fbs').textContent=x.spin; $('fbnote').textContent=x.note; if(ready) applyT(); }
  labels(); $('lang-btn').addEventListener('click',function(){ setTimeout(labels,0); });
  var SECS=['live','engine','asm','parts','problems','real3d','fullbike','fullcar'];
  tb.addEventListener('click',function(){ document.querySelectorAll('.tab').forEach(function(x){ x.classList.remove('on'); }); tb.classList.add('on');
    SECS.forEach(function(k){ var e=$('sec-'+k); if(e) e.classList.toggle('on',k==='fullbike'); });
    if(!R){ try{ init(); }catch(e){ $('fbcap').textContent='WebGL unavailable'; } } setTimeout(onSize,30); if(window.__hp) window.__hp(); });
  window.addEventListener('resize',onSize);
  document.querySelectorAll('.tab').forEach(function(b){ if(b!==tb) b.addEventListener('click',function(){ s.classList.remove('on'); if(!ratchet.paused) ratchet.pause(); playing=false; }); });
  $('fba').onclick=function(){ if(T>=total-0.01||T===0) T=0; playing=true; ratchet.currentTime=0; applyT(); };
  $('fbr').onclick=function(){ T=0; playing=false; if(!ratchet.paused) ratchet.pause(); if(ready) applyT(); };
  $('fbs').onclick=function(){ spin=!spin; };
  window.FullBike={stages:function(){ return tl.map(function(x){ return {en:x.en,t0:x.t0,t1:x.t1||(x.t0+x.dur)}; }); },playRange:function(a,b2){ if(!ready) return; T=Math.max(0,a-0.1); stopAt=b2+0.5; playing=true; ratchet.currentTime=0; applyT(); },nuts:function(){ return nuts.map(function(n){ return {l:n.label.en,t:n.t0,p:[n.base.x,n.base.y,n.base.z]}; }); },view:function(px,py,pz,tx,ty,tz){ ctl.autoRotate=false; spin=false; ctl.target.set(tx,ty,tz); cam.position.set(px,py,pz); ctl.update(); },seek:function(t){ if(!ready) return; playing=false; T=t; applyT(); },total:function(){return total;},ready:function(){return ready;},missing:function(){return window.__fbmiss;}};
})();
(function(){ var a=document.getElementById('sec-asm'); if(!a||!document.getElementById('tabbtn-fullbike')) return; var b=document.createElement('button'); b.id='asm-to-3d'; b.style.cssText='display:block;width:100%;margin:10px 0;padding:12px;border-radius:12px;border:1px solid #38bdf8;background:#0b2a45;color:#fff;font-weight:800;font-size:15px;box-shadow:0 0 12px rgba(56,189,248,.4)';
  function lab(){ b.textContent=(typeof LANG!=='undefined'&&LANG==='en')?'▶ See the full bike assemble in 3D (all parts fly in)':'▶ పూర్తి బైక్ 3Dలో అమరడం చూడండి (అన్ని భాగాలు ఎగురుతూ వచ్చి అమరతాయి)'; } lab(); document.getElementById('lang-btn').addEventListener('click',function(){ setTimeout(lab,0); });
  b.onclick=function(){ document.getElementById('tabbtn-fullbike').click(); setTimeout(function(){ var x=document.getElementById('fba'); if(x) x.click(); },700); };
  a.insertBefore(b,a.firstChild.nextSibling||null); })();

/* Assemble tab -> 3D: each flat-photo step gets a button that plays that stage of the real 3D assembly */
(function(){ var ctl=document.querySelector('#sec-asm .asmctl'); if(!ctl||!window.Asm||!document.getElementById('tabbtn-fullbike')) return;
  var MAPB=[['Frame','Swing arm and shock nuts'],['Engine crankcase','Exhaust flange and muffler nuts'],['Rear wheel, brake disc','Rear axle nuts'],['Steering head tube and triple clamps (generated connectors)','Front axle nuts'],['Rear wheel, brake disc','Rear axle nuts'],['Front wheel, brake discs','Front axle nuts'],['Fuel tank','Seat nuts'],['Tail light','Headlight nuts'],['Frame','Foot peg nuts']];
  var MAPC=[['Underbody and chassis floor','Lower body shell'],['Underbody and chassis floor','Lower body shell'],['Rear wheels and brake discs','Front wheel lug nuts'],['Rear wheels and brake discs','Front wheel lug nuts'],['Cabin and roof','Mirror nuts'],['Grille and number plates','Tail lamp nuts']];
  var b=document.createElement('button'); b.id='asm-step3d'; b.style.cssText='display:block;width:100%;margin:8px 0;padding:11px;border-radius:12px;border:1px solid #4ade80;background:linear-gradient(180deg,#4ade80,#15803d);color:#fff;font-weight:900;font-size:15px;text-shadow:0 1px 0 #14532d;box-shadow:0 4px 0 #14532d,0 8px 12px rgba(0,0,0,.4);font-family:inherit';
  ctl.parentNode.insertBefore(b,ctl.nextSibling);
  function st(){ return window.Asm.st(); }
  function lab(){ var s=st(), en=(typeof LANG!=='undefined'&&LANG==='en'); b.textContent=(en?'▶ Play this step in 3D (parts and nuts fit)':'▶ ఈ దశను 3Dలో చూడండి (భాగాలు, నట్లు అమరతాయి)')+' · '+(s.s+1); }
  setInterval(lab,500); lab();
  b.onclick=function(){ var s=st(), car=s.m==='car', api=car?window.FullCar:window.FullBike, tab=car?'tabbtn-fullcar':'tabbtn-fullbike', map=(car?MAPC:MAPB)[Math.min(s.s,(car?MAPC:MAPB).length-1)];
    document.getElementById(tab).click(); setTimeout(function(){ if(!api||!api.stages) return; var sg=api.stages(), a=null, z=null; sg.forEach(function(x){ if(x.en===map[0]&&a===null) a=x.t0; if(x.en===map[1]) z=x.t1; }); if(a===null) a=0; if(z===null) z=a+8; api.playRange(a,z); },900); };
})();
