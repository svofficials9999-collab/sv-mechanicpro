/* Real 3D engine: separate parts fly in, bolts are tightened with a wrench, turntable, digital meter.
   Geometry: "Motorcycle parallel-twin engine" by Innerscene Corp, CC0 1.0 (engine3d.js).
   Bolts, wrench, meter and animation are made by this app (generic, not a specific real engine).
   Ratchet sound: Rudmer_Rotteveel, Freesound 591524, CC0. */
(function(){
  var sec=document.getElementById('sec-parts'); if(!sec||!window.THREE||!window.ENG3D) return;
  var L=function(){ return (typeof LANG!=='undefined'&&LANG==='en')?'en':'te'; };
  var TX={
    te:{tab:'రియల్ 3D',title:'రియల్ 3D ఇంజిన్ — భాగాలు కలిసి, బోల్టులు టైట్ అవుతాయి',assemble:'▶ అసెంబుల్',reset:'⏮ మళ్ళీ',spin:'🔄 తిరగడం',run:'🔑 ఇంజిన్ స్టార్ట్',stop:'⏹ ఆపు',rev:'⚡ రేస్',
      note:'ఇది ఉచిత (CC0) 3D ఇంజిన్ నమూనా: 8 వేర్వేరు భాగాలు. బోల్టులు, స్పానర్, మీటర్ ఈ యాప్‌లో నేను తయారుచేసిన సాధారణ నమూనాలు; ఏదైనా ప్రత్యేక కంపెనీ ఇంజిన్ కాదు. రాట్చెట్ శబ్దం నిజమైన CC0 రికార్డింగ్. ఇంజిన్ శబ్దం కంప్యూటర్ సృష్టించినది (నిజమైన రికార్డింగ్ కాదు). మీటర్ విలువలు డెమో మాత్రమే.',
      idle:'అసెంబుల్ నొక్కండి. తాకి తిప్పండి, రెండు వేళ్లతో జూమ్ చేయండి.',done:'ఇంజిన్ పూర్తయింది. ప్రతి బోల్టు టైట్ అయింది.',
      parts:{'Crankcase and gearbox':'క్రాంక్‌కేస్, గేర్‌బాక్స్','Sprocket':'స్ప్రాకెట్','Finned cylinders and head':'సిలిండర్లు, హెడ్','Cam cover':'క్యామ్ కవర్','Throttle body 1':'థ్రాటిల్ బాడీ 1','Throttle body -1':'థ్రాటిల్ బాడీ 2','Header 1':'ఎగ్జాస్ట్ హెడర్ 1','Header -1':'ఎగ్జాస్ట్ హెడర్ 2'},
      fit:'బిగిస్తున్నాం',tight:'బోల్టు టైట్',spd:'వేగం',rpm:'RPM',fuel:'ఇంధనం',gear:'గేర్',temp:'ఉష్ణోగ్రత',meter:'డిజిటల్ మీటర్ (డెమో)'},
    en:{tab:'Real 3D',title:'Real 3D engine: parts fly in, bolts get tightened',assemble:'▶ Assemble',reset:'⏮ Again',spin:'🔄 Turntable',run:'🔑 Start engine',stop:'⏹ Stop',rev:'⚡ Rev',
      note:'This is a free (CC0) 3D engine model with 8 separate parts. The bolts, spanner and meter are simple generic models I made in this app, not a specific maker engine. The ratchet sound is a real CC0 recording. The engine sound is computer generated (not a real recording). Meter values are a demo.',
      idle:'Press Assemble. Drag to rotate, pinch to zoom.',done:'Engine complete. Every bolt is tightened.',
      parts:{'Crankcase and gearbox':'Crankcase and gearbox','Sprocket':'Sprocket','Finned cylinders and head':'Cylinders and head','Cam cover':'Cam cover','Throttle body 1':'Throttle body 1','Throttle body -1':'Throttle body 2','Header 1':'Exhaust header 1','Header -1':'Exhaust header 2'},
      fit:'Fitting',tight:'Bolt tightened',spd:'Speed',rpm:'RPM',fuel:'Fuel',gear:'Gear',temp:'Temp',meter:'Digital meter (demo)'}
  };
  var css=document.createElement('style'); css.textContent=
   '#sec-real3d .r3w{position:relative;border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#0a1328}'+
   '#r3cv{display:block;width:100%;height:340px;touch-action:none}'+
   '#r3cap{position:absolute;left:8px;right:8px;bottom:8px;background:rgba(10,19,40,.82);border:1px solid var(--line);border-radius:10px;padding:7px 10px;font-size:13px;font-weight:700;color:#fff}'+
   '.r3b{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.r3b button{flex:1 1 40%;padding:11px 8px;border-radius:12px;border:1px solid var(--line);background:var(--card2);color:var(--txt);font-weight:800;font-size:14px}.r3b button.pri{background:var(--acc);border-color:var(--acc);color:#fff}'+
   '.r3m{background:#050a14;border:2px solid #243251;border-radius:16px;padding:10px;margin:10px 0;font-family:ui-monospace,Menlo,Consolas,monospace}'+
   '.r3m h4{margin:0 0 6px;font:700 11px system-ui;color:var(--mut)}.r3g{display:grid;grid-template-columns:1.2fr 1fr;gap:8px}'+
   '.r3big{font-size:44px;font-weight:800;color:#7dd3fc;line-height:1;text-shadow:0 0 8px #0ea5e9}.r3big small{font-size:13px;color:#9fb0d0;margin-left:4px}'+
   '.r3bar{height:10px;background:#16213a;border-radius:6px;overflow:hidden;margin:3px 0 7px}.r3bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#22c55e,#facc15,#ef4444)}'+
   '.r3l{font-size:11px;color:#9fb0d0;display:flex;justify-content:space-between}.r3v{font-size:15px;color:#e6fffa;font-weight:800}'+
   '.r3n{font-size:12px;color:var(--mut);line-height:1.5;margin:6px 2px}';
  document.head.appendChild(css);
  var s2=document.createElement('section'); s2.id='sec-real3d';
  s2.innerHTML='<h2 class="sec" id="r3title"></h2><div class="r3w"><canvas id="r3cv"></canvas><div id="r3cap"></div></div>'+
   '<div class="r3b"><button class="pri" id="r3a"></button><button id="r3r"></button><button id="r3s"></button><button id="r3run"></button><button id="r3rev"></button></div>'+
   '<div class="r3m"><h4 id="r3mt"></h4><div class="r3g"><div><div class="r3big"><span id="r3spd">0</span><small>km/h</small></div><div class="r3l"><span id="r3lr"></span><span class="r3v" id="r3rpm">0</span></div><div class="r3bar"><i id="r3rb"></i></div></div>'+
   '<div><div class="r3l"><span id="r3lg"></span><span class="r3v" id="r3gear">N</span></div><div class="r3l"><span id="r3lf"></span><span class="r3v" id="r3fv">72%</span></div><div class="r3bar"><i id="r3fb" style="width:72%"></i></div><div class="r3l"><span id="r3lt"></span><span class="r3v" id="r3tv">32°C</span></div></div></div></div>'+
   '<p class="r3n" id="r3note"></p>'+
   '<p class="r3n">Credits: engine model "Motorcycle parallel-twin engine" by Innerscene Corp (CC0). Ratchet sound by Rudmer_Rotteveel on Freesound (CC0).</p>';
  sec.parentNode.insertBefore(s2,sec.nextSibling);
  var tabs=document.querySelector('.tab').parentNode, tb=document.createElement('button'); tb.className='tab'; tb.setAttribute('data-tab','real3d'); tb.id='tabbtn-real3d'; tabs.insertBefore(tb,document.getElementById('tabbtn-parts'));
  var $=function(i){return document.getElementById(i);};

  var cv=$('r3cv'), R=null, scene, cam, ctl, grp, parts={}, bolts=[], wrench, T=0, playing=false, spin=true, running=false, rev=0, rpm=0, ready=false, last=0, lastStep=-1;
  var ratchet=new Audio('audio/ratchet.mp3'); ratchet.loop=true; ratchet.preload='auto';
  function b64(s,C){ var b=atob(s), u=new Uint8Array(b.length); for(var i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return new C(u.buffer); }
  var MAT={black:{c:0x23262d,m:0.2,r:0.55},alu:{c:0xaab3c0,m:0.85,r:0.38},iron:{c:0x4a4f58,m:0.75,r:0.5},steel:{c:0xc9d1dc,m:0.95,r:0.25}};
  function init(){
    R=new THREE.WebGLRenderer({canvas:cv,antialias:true}); R.setPixelRatio(Math.min(window.devicePixelRatio||1,2.5));
    if(THREE.sRGBEncoding) R.outputEncoding=THREE.sRGBEncoding; R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap; R.toneMapping=THREE.ACESFilmicToneMapping; R.toneMappingExposure=0.85;
    scene=new THREE.Scene(); scene.background=new THREE.Color(0x0a1328);
    cam=new THREE.PerspectiveCamera(38,1,0.01,10); cam.position.set(0.55,0.5,0.8);
    ctl=new THREE.OrbitControls(cam,cv); ctl.target.set(0,0.25,0); ctl.enableDamping=true; ctl.autoRotate=true; ctl.autoRotateSpeed=2.2; ctl.minDistance=0.35; ctl.maxDistance=2.2; ctl.update();
    // studio environment (generated gradient) for metal reflections
    var ec=document.createElement('canvas'); ec.width=512; ec.height=256; var g=ec.getContext('2d'); var gr=g.createLinearGradient(0,0,0,256); gr.addColorStop(0,'#cfe3ff'); gr.addColorStop(0.5,'#5d7396'); gr.addColorStop(1,'#1b2438'); g.fillStyle=gr; g.fillRect(0,0,512,256);
    g.fillStyle='#fff'; g.fillRect(60,40,90,50); g.fillRect(330,30,120,40); g.fillStyle='#ffd9a8'; g.fillRect(220,70,60,30);
    var et=new THREE.CanvasTexture(ec); et.mapping=THREE.EquirectangularReflectionMapping; if(THREE.sRGBEncoding) et.encoding=THREE.sRGBEncoding;
    try{ var pm=new THREE.PMREMGenerator(R); scene.environment=pm.fromEquirectangular(et).texture; }catch(e){}
    scene.add(new THREE.HemisphereLight(0xdfeaff,0x1a2238,0.15)); var dl=new THREE.DirectionalLight(0xffffff,1.1); dl.position.set(1,2,1.5); dl.castShadow=true; dl.shadow.mapSize.set(2048,2048); var sc=dl.shadow.camera; sc.left=-0.7;sc.right=0.7;sc.top=0.7;sc.bottom=-0.7;sc.near=0.1;sc.far=6; dl.shadow.bias=-0.0004; scene.add(dl); var rim=new THREE.DirectionalLight(0x7dd3fc,0.5); rim.position.set(-1.5,1,-1.2); scene.add(rim);
    var floor=new THREE.Mesh(new THREE.CircleGeometry(0.55,64),new THREE.MeshStandardMaterial({color:0x0c1324,roughness:1,metalness:0,envMapIntensity:0.05})); floor.receiveShadow=true; floor.rotation.x=-Math.PI/2; floor.position.y=-0.002; scene.add(floor);
    var ring=new THREE.Mesh(new THREE.RingGeometry(0.52,0.55,64),new THREE.MeshBasicMaterial({color:0xf97316,side:THREE.DoubleSide})); ring.rotation.x=-Math.PI/2; scene.add(ring);
    grp=new THREE.Group(); scene.add(grp);
    window.ENG3D.forEach(function(m){
      var geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(b64(m.p,Float32Array),3)); geo.setAttribute('normal',new THREE.BufferAttribute(b64(m.n,Float32Array),3)); geo.setIndex(new THREE.BufferAttribute(b64(m.i,Uint16Array),1));
      var d=MAT[m.mat]||MAT.iron; var mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:d.c,metalness:d.m,roughness:d.r,side:THREE.DoubleSide}));
      mesh.castShadow=true; mesh.receiveShadow=true; mesh.userData.name=m.name; parts[m.name]=mesh; grp.add(mesh); });
    buildSeq(); onSize(); ready=true; applyT(); requestAnimationFrame(loop);
  }
  /* sequence: part, fly-in offset, bolts [pos(x,y,z), axis(x,y,z)] */
  var SEQ=[
    {n:'Crankcase and gearbox',off:[0,-0.25,0],bolts:[]},
    {n:'Sprocket',off:[0,0,0.3],bolts:[[[-0.187,0.103,0.122],[0,0,1]]]},
    {n:'Finned cylinders and head',off:[0,0.35,0],bolts:[[[-0.128,0.251,-0.095],[0,1,0]],[[0.052,0.251,-0.095],[0,1,0]],[[-0.128,0.251,0.088],[0,1,0]],[[0.052,0.251,0.088],[0,1,0]]]},
    {n:'Cam cover',off:[0,0.35,0],bolts:[[[-0.12,0.506,-0.075],[0,1,0]],[[-0.02,0.506,-0.075],[0,1,0]],[[-0.12,0.506,0.065],[0,1,0]],[[-0.02,0.506,0.065],[0,1,0]]]},
    {n:'Throttle body 1',off:[-0.25,0,0],bolts:[[[-0.19,0.45,-0.05],[1,0,0]]]},
    {n:'Throttle body -1',off:[-0.25,0,0],bolts:[[[-0.19,0.45,0.04],[1,0,0]]]},
    {n:'Header 1',off:[0.3,-0.1,-0.1],bolts:[[[0.075,0.435,-0.05],[1,0,0]]]},
    {n:'Header -1',off:[0.3,-0.1,0.1],bolts:[[[0.075,0.435,0.04],[1,0,0]]]}
  ];
  var FLY=1.1, BT=1.6, GAP=0.25, tl=[], total=0, boltTotal=0;
  function buildSeq(){
    var hexG=new THREE.CylinderGeometry(0.0105,0.0105,0.008,6), shG=new THREE.CylinderGeometry(0.0042,0.0042,0.018,12);
    var bm=new THREE.MeshStandardMaterial({color:0xd7dde6,metalness:0.95,roughness:0.28}); var dk=new THREE.MeshStandardMaterial({color:0x1b1f27,metalness:0.8,roughness:0.5}); var gm=new THREE.MeshStandardMaterial({color:0x2a2420,metalness:0,roughness:0.95}); var thG=new THREE.TorusGeometry(0.0045,0.0007,6,16), waG=new THREE.CylinderGeometry(0.0125,0.0125,0.0012,24), gkG=new THREE.CylinderGeometry(0.0135,0.0135,0.0007,24);
    var wm=new THREE.MeshStandardMaterial({color:0xf97316,metalness:0.6,roughness:0.35});
    wrench=new THREE.Group(); var hd=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.009,0.016),wm); hd.position.x=0.065; wrench.add(hd);
    var ringM=new THREE.Mesh(new THREE.CylinderGeometry(0.017,0.017,0.009,6),wm); wrench.add(ringM); wrench.visible=false; scene.add(wrench);
    var t=0; SEQ.forEach(function(s){
      s.t0=t; t+=FLY; s.base=parts[s.n].position.clone(); s.bs=[];
      s.bolts.forEach(function(b){
        var g=new THREE.Group(); var hx=new THREE.Mesh(hexG,bm); hx.position.y=0.004; hx.castShadow=true; g.add(hx); g.visible=false;
        var nutHole=new THREE.Mesh(new THREE.CylinderGeometry(0.0046,0.0046,0.0085,16),dk); nutHole.position.y=0.004; g.add(nutHole);
        var ax=new THREE.Vector3(b[1][0],b[1][1],b[1][2]); g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),ax);
        var st=new THREE.Group(); st.visible=false; var q0=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),ax); st.quaternion.copy(q0);
        var stud=new THREE.Mesh(shG,bm); stud.position.y=0.008; stud.castShadow=true; st.add(stud);
        for(var r=0;r<9;r++){ var th=new THREE.Mesh(thG,bm); th.rotation.x=Math.PI/2; th.position.y=-0.0005+r*0.0017; st.add(th); }
        var wa=new THREE.Mesh(waG,bm); wa.position.y=0.0006; wa.castShadow=true; wa.receiveShadow=true; st.add(wa);
        var gk=new THREE.Mesh(gkG,gm); gk.position.y=-0.0004; st.add(gk);
        var by=b[0][1]; if(b[1][1]===1){ try{ var pm=parts[s.n]; pm.updateMatrixWorld(true); var rc=new THREE.Raycaster(new THREE.Vector3(b[0][0],1.5,b[0][2]),new THREE.Vector3(0,-1,0)); var hit=rc.intersectObject(pm,false); if(hit.length) by=hit[0].point.y; }catch(e){} b[0][1]=by; }
        st.position.set(b[0][0],b[0][1],b[0][2]); scene.add(st); scene.add(g);
        var o={g:g,st:st,pos:new THREE.Vector3(b[0][0],b[0][1],b[0][2]),ax:ax,t0:t,sidx:SEQ.indexOf(s),k:++boltTotal}; bolts.push(o); s.bs.push(o); t+=BT+GAP; });
      t+=0.2; });
    total=t+0.8;
  }
  function ease(x){ x=Math.max(0,Math.min(1,x)); return 1-Math.pow(1-x,3); }
  var stepName='';
  function applyT(){
    var msg=null, active=false;
    SEQ.forEach(function(s,si){ var p=parts[s.n]; var k=ease((T-s.t0)/FLY); p.visible=T>=s.t0;
      p.position.set(s.base.x+s.off[0]*(1-k),s.base.y+s.off[1]*(1-k),s.base.z+s.off[2]*(1-k));
      if(T>=s.t0&&T<s.t0+FLY+0.3) msg=TX[L()].fit+': '+TX[L()].parts[s.n]; });
    var done=0; wrench.visible=false;
    bolts.forEach(function(b){ var u=(T-b.t0)/BT; b.g.visible=u>=0; b.st.visible=u>=-0.15;
      if(u<0) return; var p=Math.max(0,Math.min(1,u)); if(p>=1) done++;
      // nut: slides to the thread (first 25%), then screws down turning, seats on washer
      var a1=Math.min(1,p/0.25), a2=Math.max(0,(p-0.25)/0.75); var h=0.045*(1-ease(a1))+0.0085*(1-a2)+0.0016+0.0006;
      b.g.position.copy(b.pos).addScaledVector(b.ax,h);
      var q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),b.ax); var sp=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),a2*Math.PI*2*5); b.g.quaternion.copy(q).multiply(sp);
      if(p>0.05&&p<1){ active=true; wrench.visible=true; wrench.position.copy(b.g.position).addScaledVector(b.ax,0.004); var sw=Math.sin(T*18)*0.45; var qs=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),sw); wrench.quaternion.copy(q).multiply(qs); msg=TX[L()].parts[SEQ[b.sidx].n]+' - '+(L()==='te'?'నట్ దారంపై తిప్పి టైట్ చేస్తున్నాం':'Nut threading on, tightening')+' '+b.k+'/'+boltTotal; } });
    if(T>=total-0.5) msg=TX[L()].done+' ('+boltTotal+'/'+boltTotal+')';
    $('r3cap').textContent=msg||TX[L()].idle;
    if(playing&&active){ if(ratchet.paused){ try{ ratchet.play(); }catch(e){} } } else if(!ratchet.paused) ratchet.pause();
  }
  function onSize(){ var w=cv.clientWidth||340,h=cv.clientHeight||340; if(R){ R.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); } }
  function meter(t){
    var target=running?(1250+rev*5200):0; rpm+=(target-rpm)*0.08; var r=Math.round(rpm+(running?Math.sin(t/60)*22:0)); if(r<0)r=0;
    var spd=Math.round(Math.max(0,(rpm-1500)/5200*110)), gear=!running?'N':(spd<5?'N':spd<25?1:spd<45?2:spd<65?3:spd<85?4:5);
    $('r3spd').textContent=spd; $('r3rpm').textContent=r; $('r3rb').style.width=Math.min(100,r/8500*100)+'%'; $('r3gear').textContent=gear; $('r3tv').textContent=(32+Math.round(Math.min(60,(running?t/1000:0)*0.4)))+'°C';
    if(running&&grp){ grp.position.x=Math.sin(t/25)*0.0006*(rpm/3000); grp.position.y=Math.cos(t/21)*0.0005*(rpm/3000); } else if(grp){ grp.position.set(0,0,0); }
    if(rev>0) rev=Math.max(0,rev-0.012);
  }
  function loop(t){ requestAnimationFrame(loop); if(s2.className.indexOf('on')<0) return; var dt=Math.min(0.05,(t-last)/1000||0); last=t;
    if(playing){ T+=dt; if(T>=total){ T=total; playing=false; } applyT(); }
    ctl.autoRotate=spin; ctl.update(); meter(t); R.render(scene,cam); }
  function labels(){ var x=TX[L()]; tb.textContent=x.tab; $('r3title').textContent=x.title; $('r3a').textContent=x.assemble; $('r3r').textContent=x.reset; $('r3s').textContent=x.spin; $('r3run').textContent=running?x.stop:x.run; $('r3rev').textContent=x.rev; $('r3note').textContent=x.note; $('r3mt').textContent=x.meter; $('r3lr').textContent=x.rpm; $('r3lg').textContent=x.gear; $('r3lf').textContent=x.fuel; $('r3lt').textContent=x.temp; if(ready) applyT(); }
  labels();
  document.getElementById('lang-btn').addEventListener('click',function(){ setTimeout(labels,0); });
  tb.addEventListener('click',function(){ document.querySelectorAll('.tab').forEach(function(x){ x.classList.remove('on'); }); tb.classList.add('on');
    ['live','engine','asm','parts','problems','real3d','fullbike','fullcar'].forEach(function(k){ var e=$('sec-'+k); if(e) e.classList.toggle('on',k==='real3d'); });
    if(!R){ try{ init(); }catch(e){ $('r3cap').textContent='WebGL unavailable'; } } setTimeout(onSize,30); if(window.__hp) window.__hp(); });
  window.addEventListener('resize',onSize);
  // existing tabs must hide this section
  document.querySelectorAll('.tab').forEach(function(b){ if(b!==tb) b.addEventListener('click',function(){ s2.classList.remove('on'); if(!ratchet.paused) ratchet.pause(); playing=false; }); });
  $('r3a').onclick=function(){ if(T>=total-0.01||T===0){ T=0; } playing=true; ratchet.currentTime=0; applyT(); };
  $('r3r').onclick=function(){ T=0; playing=false; if(!ratchet.paused) ratchet.pause(); if(ready) applyT(); };
  $('r3s').onclick=function(){ spin=!spin; };
  $('r3run').onclick=function(){ running=!running; labels(); if(running&&window.Snd) window.Snd.play('engine','r3cap'); };
  $('r3rev').onclick=function(){ if(!running){ running=true; labels(); } rev=1; if(window.Snd) window.Snd.play('engine','r3cap'); };
  window.Real3D={focus:function(x,y,z,d){ ctl.autoRotate=false; ctl.target.set(x,y,z); cam.position.set(x+d*0.7,y+d*0.5,z+d*0.8); ctl.update(); },seek:function(t){ if(!ready) return; playing=false; T=t; applyT(); },total:function(){return total;},ready:function(){return ready;}};
})();
