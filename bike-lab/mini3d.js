/* Bike Lab mini mechanisms: one small 3D scene per part/problem, mounted on expand. */
var Mini3D = (function(){
var H = {
  mat:function(c,r,m,o){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.45:r,metalness:m==null?0.5:m,transparent:o!=null,opacity:o==null?1:o});},
  cyl:function(rt,rb,h,mt,sg){return new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,sg||20),mt);},
  box:function(w,h,d,mt){return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mt);},
  sph:function(r,mt,sg){return new THREE.Mesh(new THREE.SphereGeometry(r,sg||12,sg||12),mt);},
  up:new THREE.Vector3(0,1,0), v:new THREE.Vector3(),
  rodTo:function(rod,ax,ay,bx,by){
    var dx=ax-bx, dy=ay-by, len=Math.sqrt(dx*dx+dy*dy);
    rod.position.set((ax+bx)/2,(ay+by)/2,0); rod.scale.set(1,len,1);
    H.v.set(dx,dy,0).normalize(); rod.quaternion.setFromUnitVectors(H.up,H.v);
  },
  flash:function(mesh,t,per){ // pulse emissive red, once per `per` seconds
    var k=(t%per)/per; k = k<0.15 ? 1-(k/0.15) : 0;
    mesh.material.emissive = new THREE.Color(0xef4444);
    mesh.material.emissiveIntensity = k*0.9;
  }
};
var MET=H.mat(0x9aa4ad,.35,.75), DRK=H.mat(0x46536a,.5,.6), ORG=H.mat(0xf97316,.35,.5), REDM=H.mat(0xef4444,.4,.3),
    BLU=H.mat(0x38bdf8,.4,.6), GRN=H.mat(0x22c55e,.4,.3), YEL=new THREE.MeshBasicMaterial({color:0xffe066}),
    GLS=H.mat(0x3b82a0,.3,.3,.22), WHT=H.mat(0xe8e4d8,.6,.1);

/* ---- scene defs: b(group)->state, u(state,dt,t) ---- */
var SC = {};

/* p0 engine: piston + rod + crank + valves */
SC.p0 = {cam:[3.4,2.8,4.4], tg:[0,1.7,0], b:function(g){
  var s={R:.45,L:1.5};
  var blk=H.box(1.8,2.2,1.5,GLS); blk.position.y=1.9; g.add(blk);
  var hd=H.box(1.8,.4,1.5,DRK); hd.position.y=3.2; g.add(hd);
  s.pi=H.cyl(.6,.6,.6,ORG); g.add(s.pi);
  s.rod=H.cyl(.12,.12,1,MET,12); g.add(s.rod);
  s.cr=new THREE.Group(); g.add(s.cr);
  var ax=H.cyl(.2,.2,2.1,DRK); ax.rotation.x=Math.PI/2; s.cr.add(ax);
  var pin=H.cyl(.14,.14,1.1,MET,12); pin.rotation.x=Math.PI/2; pin.position.y=s.R; s.cr.add(pin);
  var fw=H.cyl(.7,.7,.18,BLU,26); fw.rotation.x=Math.PI/2; fw.position.z=1.2; s.cr.add(fw);
  s.vi=H.cyl(.11,.11,.85,MET,10); s.vi.position.set(.38,3.6,0); g.add(s.vi);
  s.ve=s.vi.clone(); s.ve.material=DRK; s.ve.position.x=-.38; g.add(s.ve);
  s.rings=H.cyl(.62,.62,.1,REDM,20);
  s.rings.material=H.mat(0xef4444,.4,.3); s.rings.visible=true; g.add(s.rings);
  return s;
 }, u:function(s,dt,t){
  var th=t*3.2, R=s.R, L=s.L, sn=Math.sin(th), cs=Math.cos(th);
  var py=R*cs+Math.sqrt(L*L-R*R*sn*sn)+0.55;
  s.pi.position.y=py; s.rings.position.y=py+0.36;
  H.rodTo(s.rod, 0, py, R*sn, R*cs+0.0);
  s.cr.rotation.z=-th;
  var cyc=th%(Math.PI*4), idx=Math.floor(cyc/Math.PI), prog=cyc/Math.PI-idx;
  var lift=Math.sin(prog*Math.PI)*0.18;
  s.vi.position.y=3.6-(idx===0?lift:0);
  s.ve.position.y=3.6-(idx===3?lift:0);
  H.flash(s.rings,t,4); // piston rings = common wear point
}};

/* p1 carburettor: venturi, air particles speed up, fuel droplets join */
SC.p1 = {cam:[3.8,2.2,4.2], tg:[0,1.2,0], b:function(g){
  var s={air:[],fuel:[]};
  var tube=H.cyl(.85,.85,3.6,GLS,24); tube.rotation.z=Math.PI/2; tube.position.y=1.2; g.add(tube);
  var vent=H.cyl(.5,.5,.7,GLS,20); vent.rotation.z=Math.PI/2; vent.position.set(0,1.2,0); g.add(vent);
  var bowl=H.box(1.1,.7,1.1,DRK); bowl.position.set(0,0.25,0); g.add(bowl);
  s.jet=H.cyl(.05,.05,.55,H.mat(0xef4444,.4,.3),8); s.jet.position.set(0,0.8,0); g.add(s.jet);
  for(var i=0;i<14;i++){var a=H.sph(.09,BLU,8);g.add(a);s.air.push(a);}
  for(var j=0;j<8;j++){var f=H.sph(.06,ORG,8);g.add(f);s.fuel.push(f);}
  return s;
 }, u:function(s,dt,t){
  for(var i=0;i<s.air.length;i++){
    var p=((t*1.1+i/s.air.length)%1), x=-1.8+p*3.6;
    var y=1.2+Math.sin(i*2.3)*0.25*(Math.abs(x)<0.4?0.4:1);
    s.air[i].position.set(x,y,Math.cos(i*2.3)*0.25);
  }
  for(var j=0;j<s.fuel.length;j++){
    var q=((t*1.1+j/s.fuel.length)%1), x2=-0.1+q*1.9;
    s.fuel[j].position.set(x2, x2<0? 0.6+q*1.2 : 1.2+Math.sin(j)*0.1, Math.sin(j*3)*0.12);
  }
  H.flash(s.jet,t,4); // clogged jet = common fault
}};
/* p2 fuel injection: ECU blinks, injector pulses fuel mist */
SC.p2 = {cam:[3.6,2.6,4.4], tg:[0,1.3,0], b:function(g){
  var s={drops:[]};
  var ecu=H.box(.9,.6,.3,DRK); ecu.position.set(-1.4,2.6,0); g.add(ecu);
  s.led=H.sph(.08,GRN.clone(),8); s.led.material=H.mat(0x22c55e,.3,.2); s.led.position.set(-1.4,2.95,0); g.add(s.led);
  var wire=H.cyl(.03,.03,1.6,MET,6); wire.rotation.z=0.6; wire.position.set(-0.8,2.0,0); g.add(wire);
  var pipe=H.cyl(.7,.7,2.6,GLS,22); pipe.rotation.z=Math.PI/2; pipe.position.set(0.5,1.0,0); g.add(pipe);
  s.inj=H.cyl(.12,.2,.7,MET,10); s.inj.position.set(0.2,1.95,0); g.add(s.inj);
  s.tip=H.sph(.1,H.mat(0xef4444,.4,.3),8); s.tip.position.set(0.2,1.62,0); g.add(s.tip);
  for(var i=0;i<16;i++){var d=H.sph(.05,ORG,6);g.add(d);s.drops.push(d);}
  return s;
 }, u:function(s,dt,t){
  var ph=t%1.0, spraying=ph<0.35;
  s.led.material.emissive=new THREE.Color(0x22c55e);
  s.led.material.emissiveIntensity=(t%0.8)<0.15?1:0.15;
  for(var i=0;i<s.drops.length;i++){
    var d=s.drops[i];
    if(!spraying){d.visible=false;continue;}
    d.visible=true;
    var q=((ph/0.35)+i/s.drops.length)%1;
    d.position.set(0.2+q*1.5+(Math.sin(i*5)*0.12*q), 1.55-q*0.5, Math.cos(i*7)*0.12*q);
  }
  H.flash(s.tip,t,4); // clogged injector tip
}};

/* p3 air filter: dust stopped at element, clean air passes */
SC.p3 = {cam:[3.8,2.4,4.2], tg:[0,1.2,0], b:function(g){
  var s={dust:[],clean:[]};
  var box=H.box(3.4,1.6,1.6,GLS); box.position.y=1.2; g.add(box);
  s.el=new THREE.Group();
  for(var i=0;i<5;i++){var f=H.box(.06,1.3,1.3,H.mat(0xfacc15,.7,.05));f.position.x=i*0.12-0.24;s.el.add(f);}
  s.el.position.set(0,1.2,0); g.add(s.el);
  s.frame=H.box(.5,1.45,1.45,H.mat(0xef4444,.4,.3)); s.frame.material.transparent=true; s.frame.material.opacity=.25; s.frame.position.set(0,1.2,0); g.add(s.frame);
  for(var j=0;j<10;j++){var d=H.sph(.08,H.mat(0x8b8b8b,.8,0),6);g.add(d);s.dust.push(d);}
  for(var k=0;k<10;k++){var c=H.sph(.07,BLU,6);g.add(c);s.clean.push(c);}
  return s;
 }, u:function(s,dt,t){
  for(var j=0;j<s.dust.length;j++){
    var p=((t*0.5+j/s.dust.length)%1), x=-2.6+p*3.4;
    if(x>-0.5){ x=-0.5; var sink=(p*3.4-2.1); s.dust[j].position.set(x+Math.sin(j*9)*0.1, 1.2+Math.sin(j*4)*0.5-sink*1.5, Math.cos(j*5)*0.5); }
    else s.dust[j].position.set(x,1.2+Math.sin(j*4)*0.5,Math.cos(j*5)*0.5);
  }
  for(var k=0;k<s.clean.length;k++){
    var q=((t*0.7+k/s.clean.length)%1);
    s.clean[k].position.set(-0.2+q*2.6,1.2+Math.sin(k*3)*0.35,Math.cos(k*6)*0.35);
  }
  H.flash(s.frame,t,4); // dirty element = fault point
}};

/* p4 spark plug: spark jumps the gap */
SC.p4 = {cam:[2.6,2.0,3.2], tg:[0,1.2,0], b:function(g){
  var s={};
  var body=H.cyl(.34,.34,.9,WHT,18); body.position.y=2.1; g.add(body);
  var hex=H.cyl(.42,.42,.5,MET,6); hex.position.y=1.55; g.add(hex);
  var thr=H.cyl(.26,.26,.8,MET,14); thr.position.y=0.9; g.add(thr);
  var tip=H.cyl(.06,.06,.5,H.mat(0xd8dee6,.3,.8),8); tip.position.y=0.42; g.add(tip);
  var hook=H.box(.34,.08,.1,MET); hook.position.set(.06,0.28,0); g.add(hook);
  s.spark=H.sph(.12,new THREE.MeshBasicMaterial({color:0xfff36b,transparent:true,opacity:0}),8);
  s.spark.position.set(0,0.35,0); g.add(s.spark);
  s.light=new THREE.PointLight(0xffe066,0,5); s.light.position.set(0,0.4,0); g.add(s.light);
  s.elec=tip; s.tipm=H.sph(.09,H.mat(0xef4444,.4,.3),8); s.tipm.position.set(0,0.18,0); g.add(s.tipm);
  return s;
 }, u:function(s,dt,t){
  var ph=t%1.1, on=ph<0.12;
  s.spark.material.opacity=on?1:0;
  s.spark.scale.setScalar(on?(1+Math.random()*0.4):1);
  s.light.intensity=on?2.5:0;
  H.flash(s.tipm,t,4); // worn/carboned electrode
}};
/* p5 clutch: flywheel, friction+steel plate pack, pressure plate, springs */
SC.p5 = {cam:[3.6,2.2,4.8], tg:[0,1.2,0], b:function(g){
  var s={plates:[]};
  var IN=new THREE.MeshStandardMaterial({color:0xc7ccd4,roughness:.25,metalness:.9});
  var FRI=new THREE.MeshStandardMaterial({color:0xb3541e,roughness:.7,metalness:.15});
  var PR=new THREE.MeshStandardMaterial({color:0x8f98a5,roughness:.35,metalness:.8});
  s.fly=H.cyl(1.0,1.0,.22,new THREE.MeshStandardMaterial({color:0x3a4356,roughness:.4,metalness:.7}),36);
  s.fly.rotation.x=Math.PI/2; s.fly.position.set(0,1.2,-0.75); g.add(s.fly);
  for(var b=0;b<8;b++){var bolt=H.sph(.05,IN,8);var a=b/8*Math.PI*2;bolt.position.set(Math.cos(a)*.72,Math.sin(a)*.72,0);s.fly.add(bolt);}
  s.pack=new THREE.Group(); g.add(s.pack);
  for(var i=0;i<6;i++){
    var mt=(i%2===0)?FRI:IN;
    var pl=H.cyl(.8,.8,.05,mt,32);
    pl.rotation.x=Math.PI/2; pl.position.z=i*0.075;
    s.pack.add(pl); s.plates.push(pl);
  }
  s.pack.position.set(0,1.2,-0.35);
  s.press=H.cyl(.88,.88,.12,PR,32); s.press.rotation.x=Math.PI/2; s.press.position.set(0,1.2,0.2); g.add(s.press);
  s.cover=H.cyl(.95,.95,.3,new THREE.MeshStandardMaterial({color:0x2b3446,roughness:.5,metalness:.6,transparent:true,opacity:.3}),32);
  s.cover.rotation.x=Math.PI/2; s.cover.position.set(0,1.2,0.75); g.add(s.cover);
  s.springs=[];
  for(var j=0;j<6;j++){
    var sp=H.cyl(.055,.055,.28,new THREE.MeshStandardMaterial({color:0xfacc15,roughness:.3,metalness:.7}),8);
    var a2=j/6*Math.PI*2;
    sp.position.set(Math.cos(a2)*.55,1.2+Math.sin(a2)*.55,0.55);
    sp.rotation.x=Math.PI/2;
    g.add(sp); s.springs.push(sp);
  }
  var sh=H.cyl(.09,.09,2.4,IN,12); sh.rotation.x=Math.PI/2; sh.position.set(0,1.2,0.4); g.add(sh);
  return s;
 }, u:function(s,dt,t){
  var cyc=t%3.4, engaged=cyc>1.4;
  s.sp=s.sp||0; s.rot=s.rot||0;
  s.sp+=((engaged?1:0)-s.sp)*Math.min(dt*1.8,1);
  s.fly.rotation.z+=dt*4;
  s.rot+=dt*4*s.sp;
  s.pack.rotation.z=s.rot; s.press.rotation.z=s.rot;
  var pz=-0.35-0.22*s.sp;
  s.pack.position.z=pz;
  s.press.position.z=0.2-0.22*s.sp;
  for(var j=0;j<s.springs.length;j++){s.springs[j].position.z=0.55-0.22*s.sp;}
  H.flash(s.plates[0],t,4); // friction plate wears
}};

/* p6 chain & sprocket: links travel a stadium path */
SC.p6 = {cam:[4.0,2.4,5.0], tg:[0,1.1,0], b:function(g){
  var s={links:[], R:0.7, gap:1.8};
  function spr(x){ var c=H.cyl(s.R,s.R,.18,DRK,24); c.rotation.x=Math.PI/2; c.position.set(x,1.1,0); g.add(c);
    for(var i=0;i<5;i++){var sp=H.box(.12,s.R*1.7,.1,MET);sp.rotation.z=i*Math.PI/5;c.add(sp);} return c; }
  s.s1=spr(-s.gap); s.s2=spr(s.gap);
  for(var i=0;i<26;i++){var l=H.box(.16,.1,.12,ORG);g.add(l);s.links.push(l);}
  s.point=H.sph(.12,H.mat(0xef4444,.4,.3),8); s.point.position.set(s.gap,1.1-s.R,0.15); g.add(s.point);
  return s;
 }, u:function(s,dt,t){
  var R=s.R, g2=s.gap, straight=2*g2*2, arc=Math.PI*R, total=2*(2*g2)+2*arc;
  var w=1.6, ph=(t*w)%1;
  s.s1.rotation.z -= dt*3; s.s2.rotation.z -= dt*3;
  for(var i=0;i<s.links.length;i++){
    var p=(ph+i/s.links.length)%1, d=p*total, x,y;
    if(d<2*g2){x=-g2+d;y=1.1+R;}
    else if(d<2*g2+arc){var a=(d-2*g2)/R;x=g2+Math.sin(a)*R;y=1.1+Math.cos(a)*R;}
    else if(d<4*g2+arc){var d2=d-2*g2-arc;x=g2-d2;y=1.1-R;}
    else{var a2=(d-4*g2-arc)/R;x=-g2-Math.sin(a2)*R;y=1.1-Math.cos(a2)*R;}
    s.links[i].position.set(x,y,0);
  }
  H.flash(s.point,t,4); // sprocket teeth contact = wear point
}};

/* p7 disc brake: disc spins, pads squeeze, disc slows */
SC.p7 = {cam:[3.4,2.2,4.4], tg:[0,1.2,0], b:function(g){
  var s={spin:0};
  s.disc=H.cyl(1.05,1.05,.12,MET,30); s.disc.rotation.x=Math.PI/2; s.disc.position.y=1.2; g.add(s.disc);
  for(var i=0;i<6;i++){var h=H.cyl(.09,.09,.16,DRK,8);h.rotation.x=Math.PI/2;h.position.set(Math.cos(i)*.6,Math.sin(i)*.6,0);s.disc.add(h);}
  s.pad1=H.box(.5,.8,.14,H.mat(0xef4444,.6,.2)); s.pad1.position.set(.75,1.2,.35); g.add(s.pad1);
  s.pad2=s.pad1.clone(); s.pad2.material=H.mat(0xef4444,.6,.2); s.pad2.position.z=-.35; g.add(s.pad2);
  var hub=H.cyl(.2,.2,.5,DRK,14); hub.rotation.x=Math.PI/2; hub.position.y=1.2; g.add(hub);
  return s;
 }, u:function(s,dt,t){
  var cyc=t%3.0, braking=cyc>1.0&&cyc<2.2;
  s.vel = s.vel==null?3:s.vel;
  s.vel += ((braking?0.4:3)-s.vel)*Math.min(dt*2,1);
  s.spin+=dt*s.vel; s.disc.rotation.z=s.spin;
  var off=braking?0.16:0.35;
  s.pad1.position.z=off; s.pad2.position.z=-off;
  s.pad1.material.emissive=new THREE.Color(braking?0xef4444:0x000000);
  s.pad1.material.emissiveIntensity=braking?0.6:0;
  s.pad2.material.emissive=s.pad1.material.emissive;
  s.pad2.material.emissiveIntensity=s.pad1.material.emissiveIntensity;
}};
/* p8 battery: current flows to bulb, terminals corrode */
SC.p8 = {cam:[3.6,2.4,4.4], tg:[0,1.2,0], b:function(g){
  var s={dots:[]};
  var bat=H.box(1.6,1.2,1.0,H.mat(0x1f3a5f,.5,.3)); bat.position.set(-1.0,1.0,0); g.add(bat);
  s.t1=H.cyl(.09,.09,.3,H.mat(0xef4444,.4,.3),10); s.t1.position.set(-1.4,1.75,0); g.add(s.t1);
  s.t2=H.cyl(.09,.09,.3,MET,10); s.t2.position.set(-0.6,1.75,0); g.add(s.t2);
  s.bulb=H.sph(.35,WHT,16); s.bulb.position.set(1.5,1.4,0); g.add(s.bulb);
  s.glow=new THREE.PointLight(0xffe9a0,0,6); s.glow.position.set(1.5,1.4,0); g.add(s.glow);
  var w1=H.cyl(.03,.03,2.2,MET,6); w1.rotation.z=Math.PI/2-0.15; w1.position.set(0.1,1.85,0); g.add(w1);
  for(var i=0;i<8;i++){var d=H.sph(.06,YEL,6);g.add(d);s.dots.push(d);}
  return s;
 }, u:function(s,dt,t){
  for(var i=0;i<s.dots.length;i++){
    var p=((t*0.6+i/s.dots.length)%1);
    s.dots[i].position.set(-1.3+p*2.6, 1.9+Math.sin(p*3)*0.06, 0);
  }
  s.glow.intensity=1.4+Math.sin(t*2)*0.2;
  H.flash(s.t1,t,4); // corroded terminal = fault point
}};

/* p9 tyre: rotates, tread blocks, wear indicator flashes */
SC.p9 = {cam:[3.4,2.2,4.2], tg:[0,1.2,0], b:function(g){
  var s={};
  s.tyre=new THREE.Group(); s.tyre.position.y=1.3; g.add(s.tyre);
  var tor=new THREE.Mesh(new THREE.TorusGeometry(0.95,0.32,14,28),H.mat(0x22262e,.85,.1));
  s.tyre.add(tor);
  s.treads=[];
  for(var i=0;i<14;i++){var tb=H.box(.16,.12,.5,H.mat(0x3a4050,.8,.1));var a=i/14*Math.PI*2;
    tb.position.set(Math.cos(a)*1.24,Math.sin(a)*1.24,0);tb.rotation.z=a+Math.PI/2;s.tyre.add(tb);s.treads.push(tb);}
  var rim=H.cyl(.55,.55,.3,MET,22); rim.rotation.x=Math.PI/2; s.tyre.add(rim);
  s.wear=H.sph(.1,H.mat(0xef4444,.4,.3),8); s.wear.position.set(0,-1.24,0); s.tyre.add(s.wear);
  var road=H.box(4,.1,1.6,H.mat(0x2a3245,.9,0)); road.position.set(0,0.0,0); g.add(road);
  return s;
 }, u:function(s,dt,t){
  s.tyre.rotation.z-=dt*2.2;
  var k=(t%4)/4, on=k<0.15;
  s.wear.material.emissive=new THREE.Color(0xef4444);
  s.wear.material.emissiveIntensity=on?0.9:0;
}};

/* q0 won't start: weak flicker at plug, dim battery */
SC.q0 = {cam:[3.8,2.4,4.6], tg:[0,1.2,0], b:function(g){
  var s={};
  var bat=H.box(1.4,1.0,.9,H.mat(0x1f3a5f,.5,.3)); bat.position.set(-1.2,0.9,0); g.add(bat);
  s.plug=new THREE.Group(); s.plug.position.set(1.1,1.4,0); g.add(s.plug);
  var b=H.cyl(.22,.22,.6,WHT,14); b.position.y=.5; s.plug.add(b);
  var hx=H.cyl(.28,.28,.3,MET,6); hx.position.y=.1; s.plug.add(hx);
  var th=H.cyl(.16,.16,.5,MET,12); th.position.y=-.3; s.plug.add(th);
  s.spark=H.sph(.08,new THREE.MeshBasicMaterial({color:0xfff36b,transparent:true,opacity:0}),8);
  s.spark.position.y=-.55; s.plug.add(s.spark);
  var wire=H.cyl(.03,.03,2.0,MET,6); wire.rotation.z=Math.PI/2+0.25; wire.position.set(-0.05,1.7,0); g.add(wire);
  s.t1=H.cyl(.08,.08,.25,H.mat(0xef4444,.4,.3),8); s.t1.position.set(-1.5,1.55,0); g.add(s.t1);
  return s;
 }, u:function(s,dt,t){
  var ph=t%1.4;
  var weak=(ph<0.5)&&(Math.random()<0.25);
  s.spark.material.opacity=weak?0.5:0;
  H.flash(s.t1,t,3.5);
}};

/* q1 overheating: block heats red, waves rise, oil can flashes */
SC.q1 = {cam:[3.4,2.6,4.4], tg:[0,1.4,0], b:function(g){
  var s={waves:[]};
  s.blk=H.box(1.8,2.0,1.5,H.mat(0x46536a,.5,.6)); s.blk.position.y=1.5; g.add(s.blk);
  var hd=H.box(1.8,.35,1.5,DRK); hd.position.y=2.7; g.add(hd);
  for(var i=0;i<4;i++){var f=H.box(2.0,.08,1.7,DRK);f.position.y=0.8+i*0.5;g.add(f);}
  for(var j=0;j<5;j++){
    var w=new THREE.Mesh(new THREE.TorusGeometry(.5,.05,8,20),new THREE.MeshBasicMaterial({color:0xff8c5a,transparent:true,opacity:.5}));
    w.rotation.x=Math.PI/2; g.add(w); s.waves.push(w);
  }
  s.oil=H.box(.5,.6,.35,H.mat(0xef4444,.5,.3)); s.oil.position.set(1.5,0.4,0); g.add(s.oil);
  var sp=H.cyl(.06,.06,.4,MET,8); sp.rotation.z=.7; sp.position.set(1.35,0.8,0); g.add(sp);
  return s;
 }, u:function(s,dt,t){
  var heat=(Math.sin(t*0.9)+1)/2;
  s.blk.material.color=new THREE.Color().setHSL(0.62-heat*0.62,0.7,0.35+heat*0.12);
  for(var j=0;j<s.waves.length;j++){
    var p=((t*0.5+j/s.waves.length)%1);
    s.waves[j].position.y=2.9+p*1.2;
    s.waves[j].scale.setScalar(0.6+p*1.4);
    s.waves[j].material.opacity=0.5*(1-p)*heat;
  }
  H.flash(s.oil,t,4); // low/old oil is the first check
}};
/* q2 poor mileage: tank level drops, fuel leaks away, filter flashes */
SC.q2 = {cam:[3.8,2.4,4.6], tg:[0,1.2,0], b:function(g){
  var s={};
  var tank=H.box(1.4,1.6,1.0,GLS); tank.position.set(-1.0,1.3,0); g.add(tank);
  s.fuel=H.box(1.2,1.4,0.8,ORG); s.fuel.position.set(-1.0,1.2,0); g.add(s.fuel);
  var pipe=H.cyl(.06,.06,1.6,MET,8); pipe.rotation.z=Math.PI/2; pipe.position.set(0.4,0.6,0); g.add(pipe);
  s.leak=[];
  for(var i=0;i<6;i++){var d=H.sph(.07,ORG,6);g.add(d);s.leak.push(d);}
  s.filt=H.box(.6,.8,.8,H.mat(0xfacc15,.7,.05)); s.filt.position.set(1.5,0.8,0); g.add(s.filt);
  s.rim=H.box(.75,.95,.95,H.mat(0xef4444,.4,.3)); s.rim.material.transparent=true; s.rim.material.opacity=.25; s.rim.position.set(1.5,0.8,0); g.add(s.rim);
  return s;
 }, u:function(s,dt,t){
  var lvl=0.9-((t*0.06)%0.7); // drains, then refills (loop)
  s.fuel.scale.y=lvl; s.fuel.position.y=0.55+lvl*0.7;
  for(var i=0;i<s.leak.length;i++){
    var p=((t*0.8+i/s.leak.length)%1);
    s.leak[i].position.set(0.4+Math.sin(i*4)*0.05, 0.55-p*0.5, Math.cos(i*6)*0.05);
    s.leak[i].material.opacity=1-p;
  }
  H.flash(s.rim,t,4); // dirty filter wastes fuel
}};

/* q3 chain noise: loose chain slaps, contact point sparks */
SC.q3 = {cam:[4.0,2.4,5.0], tg:[0,1.0,0], b:function(g){
  var s={links:[],R:0.7,gap:1.8};
  function spr(x){var c=H.cyl(s.R,s.R,.18,DRK,24);c.rotation.x=Math.PI/2;c.position.set(x,1.0,0);g.add(c);return c;}
  s.s1=spr(-s.gap); s.s2=spr(s.gap);
  for(var i=0;i<26;i++){var l=H.box(.16,.1,.12,ORG);g.add(l);s.links.push(l);}
  s.pt=H.sph(.12,H.mat(0xef4444,.4,.3),8); s.pt.position.set(-s.gap,1.0+s.R,0.15); g.add(s.pt);
  s.spk=H.sph(.09,new THREE.MeshBasicMaterial({color:0xffe066,transparent:true,opacity:0}),6);
  s.spk.position.set(-s.gap,1.0+s.R,0.2); g.add(s.spk);
  return s;
 }, u:function(s,dt,t){
  var R=s.R,g2=s.gap,arc=Math.PI*R,total=4*g2+2*arc,ph=(t*1.4)%1;
  s.s1.rotation.z-=dt*3; s.s2.rotation.z-=dt*3;
  for(var i=0;i<s.links.length;i++){
    var p=(ph+i/s.links.length)%1,d=p*total,x,y;
    if(d<2*g2){x=-g2+d;y=1.0+R;}
    else if(d<2*g2+arc){var a=(d-2*g2)/R;x=g2+Math.sin(a)*R;y=1.0+Math.cos(a)*R;}
    else if(d<4*g2+arc){var d2=d-2*g2-arc;x=g2-d2;y=1.0-R-Math.sin(d2*4+t*8)*0.12;} // loose lower run slaps
    else{var a2=(d-4*g2-arc)/R;x=-g2-Math.sin(a2)*R;y=1.0-Math.cos(a2)*R;}
    s.links[i].position.set(x,y,0);
  }
  var on=(t%0.7)<0.1; s.spk.material.opacity=on?1:0;
  H.flash(s.pt,t,3.5); // dry chain grinds sprocket
}};

/* q4 weak brakes: lever pulled, gap stays, disc keeps spinning */
SC.q4 = {cam:[3.6,2.2,4.4], tg:[0,1.2,0], b:function(g){
  var s={};
  s.disc=H.cyl(1.0,1.0,.12,MET,28); s.disc.rotation.x=Math.PI/2; s.disc.position.set(-0.4,1.2,0); g.add(s.disc);
  s.pad=H.box(.45,.7,.12,H.mat(0xef4444,.6,.2)); s.pad.position.set(-0.4,1.2,.4); g.add(s.pad);
  s.lev=H.box(.12,1.0,.12,MET); s.lev.position.set(1.4,1.6,0); g.add(s.lev);
  var cable=H.cyl(.03,.03,1.8,MET,6); cable.rotation.z=Math.PI/2-0.3; cable.position.set(0.5,1.6,0); g.add(cable);
  return s;
 }, u:function(s,dt,t){
  s.disc.rotation.z+=dt*3.4; // never really slows
  var pull=(Math.sin(t*2)+1)/2;
  s.lev.rotation.z=-pull*0.5;
  s.pad.position.z=0.4-pull*0.06; // pads barely move: worn
  H.flash(s.pad,t,4);
}};

/* q5 battery drain: bulb stays on, charge bar empties */
SC.q5 = {cam:[3.6,2.4,4.4], tg:[0,1.2,0], b:function(g){
  var s={};
  var bat=H.box(1.6,1.2,1.0,H.mat(0x1f3a5f,.5,.3)); bat.position.set(-1.0,1.0,0); g.add(bat);
  s.bar=H.box(1.3,0.25,0.7,GRN); s.bar.position.set(-1.0,1.75,0); g.add(s.bar);
  s.bulb=H.sph(.35,WHT,16); s.bulb.position.set(1.4,1.3,0); g.add(s.bulb);
  s.glow=new THREE.PointLight(0xffe9a0,0,6); s.glow.position.set(1.4,1.3,0); g.add(s.glow);
  s.sw=H.box(.4,.12,.12,H.mat(0xef4444,.4,.3)); s.sw.position.set(0.2,1.9,0); g.add(s.sw);
  var w=H.cyl(.03,.03,2.2,MET,6); w.rotation.z=Math.PI/2; w.position.set(0.2,1.6,0); g.add(w);
  return s;
 }, u:function(s,dt,t){
  var lvl=1-((t*0.1)%1); // drains then loop
  s.bar.scale.x=Math.max(lvl,0.03); s.bar.position.x=-1.0-(1-Math.max(lvl,0.03))*0.65;
  s.bar.material.color=new THREE.Color().setHSL(lvl*0.33,0.8,0.45);
  s.glow.intensity=0.3+lvl*1.4;
  H.flash(s.sw,t,4); // light left on
}};
/* q6 white smoke: pale puffs from exhaust, fade fast */
SC.q6 = {cam:[3.6,2.2,4.4], tg:[0,1.0,0], b:function(g){
  var s={puffs:[]};
  var eng=H.box(1.4,1.4,1.2,DRK); eng.position.set(-1.2,1.1,0); g.add(eng);
  var pipe=H.cyl(.16,.16,1.8,MET,12); pipe.rotation.z=Math.PI/2; pipe.position.set(0.4,0.9,0); g.add(pipe);
  for(var i=0;i<10;i++){
    var m=new THREE.MeshBasicMaterial({color:0xf2f2f2,transparent:true,opacity:0});
    var p=H.sph(.22,m,10); g.add(p); s.puffs.push(p);
  }
  return s;
 }, u:function(s,dt,t){
  for(var i=0;i<s.puffs.length;i++){
    var q=((t*0.55+i/s.puffs.length)%1);
    var p=s.puffs[i];
    p.position.set(1.3+q*1.6, 0.9+q*0.9+Math.sin(i*3)*0.08, Math.cos(i*4)*0.15);
    p.scale.setScalar(0.4+q*1.6);
    p.material.opacity=(q<0.15?q/0.15:1-q)*0.55;
  }
}};

/* q7 blue smoke: blue puffs + oil drips into engine, rings flash */
SC.q7 = {cam:[3.6,2.2,4.4], tg:[0,1.0,0], b:function(g){
  var s={puffs:[],drip:[]};
  var eng=H.box(1.4,1.4,1.2,DRK); eng.position.set(-1.2,1.1,0); g.add(eng);
  s.rings=H.cyl(.5,.5,.12,H.mat(0xef4444,.4,.3),20); s.rings.position.set(-1.2,1.3,0.65); g.add(s.rings);
  var pipe=H.cyl(.16,.16,1.8,MET,12); pipe.rotation.z=Math.PI/2; pipe.position.set(0.4,0.9,0); g.add(pipe);
  for(var i=0;i<10;i++){
    var m=new THREE.MeshBasicMaterial({color:0x6aa8ff,transparent:true,opacity:0});
    var p=H.sph(.22,m,10); g.add(p); s.puffs.push(p);
  }
  for(var j=0;j<4;j++){var d=H.sph(.07,ORG,6);g.add(d);s.drip.push(d);}
  return s;
 }, u:function(s,dt,t){
  for(var i=0;i<s.puffs.length;i++){
    var q=((t*0.55+i/s.puffs.length)%1);
    var p=s.puffs[i];
    p.position.set(1.3+q*1.6, 0.9+q*0.9+Math.sin(i*3)*0.08, Math.cos(i*4)*0.15);
    p.scale.setScalar(0.4+q*1.6);
    p.material.opacity=(q<0.15?q/0.15:1-q)*0.6;
  }
  for(var j=0;j<s.drip.length;j++){
    var p2=((t*0.5+j/s.drip.length)%1);
    s.drip[j].position.set(-1.2+Math.sin(j*5)*0.2, 1.9-p2*0.7, 0.65);
  }
  H.flash(s.rings,t,3.5); // worn rings burn oil
}};

/* q8 gear slip: toothed gear pair on shafts, slip at mesh */
SC.q8 = {cam:[3.2,2.0,4.4], tg:[0,1.2,0], b:function(g){
  var s={};
  var STL=new THREE.MeshStandardMaterial({color:0xb9c1cc,roughness:.25,metalness:.9});
  var STL2=new THREE.MeshStandardMaterial({color:0x8f98a5,roughness:.3,metalness:.85});
  function gear(r,nt,mt){
    var gr=new THREE.Group();
    var body=H.cyl(r,r,.24,mt,40); body.rotation.x=Math.PI/2; gr.add(body);
    var hubc=H.cyl(r*.32,r*.32,.34,mt,20); hubc.rotation.x=Math.PI/2; gr.add(hubc);
    for(var i=0;i<nt;i++){
      var a=i/nt*Math.PI*2;
      var th=H.box(.13,.15,.24,mt);
      th.position.set(Math.cos(a)*(r+0.05),Math.sin(a)*(r+0.05),0);
      th.rotation.z=a; th.rotation.y=0.35; // helical-style slant
      gr.add(th);
    }
    return gr;
  }
  s.g1=gear(.7,18,STL); s.g1.position.set(-.78,1.2,0); g.add(s.g1);
  s.g2=gear(.7,18,STL2); s.g2.position.set(.78,1.2,0); g.add(s.g2);
  var sh1=H.cyl(.08,.08,1.7,STL,10); sh1.rotation.x=Math.PI/2; sh1.position.set(-.78,1.2,0); g.add(sh1);
  var sh2=H.cyl(.08,.08,1.7,STL2,10); sh2.rotation.x=Math.PI/2; sh2.position.set(.78,1.2,0); g.add(sh2);
  var fork=H.box(.46,.07,.5,STL2); fork.position.set(.78,.52,0); g.add(fork);
  var fstem=H.cyl(.04,.04,.5,STL2,8); fstem.position.set(.78,.28,0); g.add(fstem);
  s.mesh=H.sph(.11,H.mat(0xef4444,.4,.3),8); s.mesh.position.set(0,1.2,.26); g.add(s.mesh);
  return s;
 }, u:function(s,dt,t){
  s.a1=(s.a1||0)+dt*2.2;
  var slip=(t%3.0)>2.2;
  if(!slip) s.a2=-s.a1+0.19; else s.a2=-s.a1+0.19+Math.sin(t*30)*0.1+0.3;
  s.g1.rotation.z=s.a1; s.g2.rotation.z=s.a2;
  s.mesh.material.emissive=new THREE.Color(0xef4444);
  s.mesh.material.emissiveIntensity=slip?1:0.05;
}};

/* ---- captions (bilingual) ---- */
var CAP={
te:{p0:'పిస్టన్, రాడ్, క్రాంక్, వాల్వులు కలిసి 4 స్ట్రోక్ చక్రం తిరుగుతాయి. ఎరుపు మెరుపు = త్వరగా తరిగే పిస్టన్ రింగ్స్.',p1:'గాలి వెంచురీలో వేగవంతమై, పెట్రోల్‌తో కలుస్తుంది. ఎరుపు = మురికి పట్టిన జెట్.',p2:'ECU సిగ్నల్‌తో ఇంజెక్టర్ పల్స్‌లో ఇంధనం పిచికారీ. ఎరుపు = మురికి పట్టిన నాజిల్.',p3:'దుమ్ము ఫిల్టర్ వద్ద ఆగుతుంది, శుభ్రమైన గాలి లోపలికి. ఎరుపు = మురికి పట్టిన ఫిల్టర్.',p4:'ఎలక్ట్రోడ్ గ్యాప్‌లో స్పార్క్. ఎరుపు = తరిగిన/కార్బన్ పట్టిన ఎలక్ట్రోడ్.',p5:'క్లచ్ పట్టినప్పుడు రెండు ప్లేట్లు కలిసి తిరుగుతాయి. ఎరుపు = తరిగే ఫ్రిక్షన్ ప్లేట్.',p6:'చైన్ లింక్స్ స్ప్రాకెట్ల చుట్టూ తిరుగుతాయి. ఎరుపు = పళ్లు తగిలే చోటు — ఇక్కడే తరుగుదల.',p7:'బ్రేక్ పట్టినప్పుడు ప్యాడ్లు డిస్క్‌ను పట్టుకుని వేగం తగ్గుతుంది. ఎరుపు = తరిగే ప్యాడ్లు.',p8:'బ్యాటరీ నుండి బల్బ్‌కు కరెంట్. ఎరుపు = తుప్పు పట్టే టెర్మినల్.',p9:'టైరు తిరుగుతూ రోడ్డును పట్టుకుంటుంది. ఎరుపు = తరిగిపోయే ట్రెడ్.',q0:'స్టార్ట్ చేసినా స్పార్క్ బలహీనంగా/రాకపోవడం — ప్లగ్ లేదా బ్యాటరీ టెర్మినల్ (ఎరుపు) చూడండి.',q1:'నూనె తక్కువగా ఉంటే ఇంజిన్ ఎర్రగా వేడెక్కుతుంది. ముందు నూనె (ఎరుపు) చూడండి.',q2:'ఫిల్టర్ మురికిగా ఉంటే ఇంధనం వృథా — మైలేజీ తగ్గుతుంది. ఎరుపు = ఫిల్టర్.',q3:'చైన్ వదులుగా/పొడిగా ఉంటే కింది వైపు కొట్టుకుంటూ శబ్దం. ఎరుపు = పళ్లు తగిలే చోటు.',q4:'లీవర్ లాగినా ప్యాడ్లు సరిగా పట్టవు — డిస్క్ తిరుగుతూనే ఉంటుంది. ఎరుపు = తరిగిన ప్యాడ్లు.',q5:'లైట్ ఆన్‌లో ఉంచితే బ్యాటరీ ఛార్జ్ కారిపోతుంది. ఎరుపు = ఆన్‌లో ఉన్న స్విచ్.',q6:'చల్లారినప్పుడు తేమ కాలి తెల్ల పొగ — వేడెక్కాక ఆగాలి.',q7:'నూనె లోపలికి వచ్చి కాలుతుంటే నీలి పొగ. ఎరుపు = తరిగిన పిస్టన్ రింగ్స్.',q8:'క్లచ్/గేర్ లోపంతో గేరు జారుతుంది — ద్విచక్రం సరిగా పట్టదు. ఎరుపు = పళ్లు తగిలే చోటు.'},
en:{p0:'Piston, rod, crank and valves run the 4-stroke cycle. Red flash = piston rings, the fast-wearing part.',p1:'Air speeds up in the venturi and mixes with petrol. Red = clogged jet.',p2:'On the ECU signal the injector sprays fuel in pulses. Red = clogged nozzle.',p3:'Dust stops at the element, clean air goes in. Red = dirty filter.',p4:'The spark jumps the electrode gap. Red = worn or carboned electrode.',p5:'When the clutch engages, both plates spin together. Red = the friction plate that wears.',p6:'Chain links travel around the sprockets. Red = tooth contact point, where wear happens.',p7:'When you brake, the pads grip the disc and it slows. Red = the wearing pads.',p8:'Current flows from battery to bulb. Red = the terminal that corrodes.',p9:'The tyre rolls and grips the road. Red = the tread that wears out.',q0:'You try to start but the spark is weak or missing - check the plug and the battery terminal (red).',q1:'With low oil the engine heats red-hot. Check the oil (red) first.',q2:'A dirty filter wastes fuel and mileage drops. Red = the filter.',q3:'A loose or dry chain slaps on the lower run and makes noise. Red = tooth contact point.',q4:'The lever is pulled but the pads barely grip - the disc keeps spinning. Red = worn pads.',q5:'A light left on drains the battery. Red = the switch left ON.',q6:'Moisture burning off as white smoke on a cold start - it must stop after warm-up.',q7:'Oil sneaking in and burning gives blue smoke. Red = worn piston rings.',q8:'With a clutch or gear fault the gear slips - the pair does not hold. Red = the mesh point.'}};

/* ---- mount / unmount / caption refresh ---- */
function setCap(box,key){var cap=box.querySelector('.minicap');if(cap)cap.textContent=(CAP[LANG]&&CAP[LANG][key])||'';}
function mount(box,key){
  unmount(box);
  box.dataset.scene=key;
  var cv=document.createElement('canvas'); cv.className='minigl'; box.appendChild(cv);
  var cap=document.createElement('div'); cap.className='minicap'; box.appendChild(cap);
  setCap(box,key);
  var r;
  try{ r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true}); }
  catch(e){ box.removeChild(cv); return; }
  r.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  var w=box.clientWidth||300, h=210; r.setSize(w,h,false);
  if('outputColorSpace' in r && THREE.SRGBColorSpace) r.outputColorSpace=THREE.SRGBColorSpace;
  r.toneMapping=THREE.ACESFilmicToneMapping;
  var sc=new THREE.Scene();
  var cam=new THREE.PerspectiveCamera(42,w/h,0.1,60);
  var def=SC[key]; if(!def)return;
  cam.position.set.apply(cam.position,def.cam||[3.4,2.4,4.4]);
  sc.add(new THREE.HemisphereLight(0xdfeaff,0x2a2118,0.75));
  var d=new THREE.DirectionalLight(0xffffff,0.85); d.position.set(4,7,5); sc.add(d);
  var g=new THREE.Group(); sc.add(g);
  var st=def.b(g)||{};
  var ctl=new THREE.OrbitControls(cam,cv);
  ctl.enableDamping=true; ctl.dampingFactor=0.1;
  ctl.minDistance=2; ctl.maxDistance=12;
  ctl.target.set.apply(ctl.target,def.tg||[0,1.2,0]);
  var last=performance.now(), dead=false;
  function fr(now){
    if(dead)return;
    requestAnimationFrame(fr);
    var dt=Math.min((now-last)/1000,0.05); if(!isFinite(dt)||dt<0) dt=0; last=now;
    def.u(st,dt,now/1000);
    ctl.update(); r.render(sc,cam);
  }
  requestAnimationFrame(fr);
  box._mini={kill:function(){dead=true; try{ctl.dispose();}catch(e){} try{r.dispose(); r.forceContextLoss&&r.forceContextLoss();}catch(e){}}};
}
function unmount(box){
  if(box._mini){box._mini.kill(); box._mini=null;}
  box.innerHTML=''; delete box.dataset.scene;
}
function caps(){
  var list=document.querySelectorAll('.mini[data-scene]');
  for(var i=0;i<list.length;i++) setCap(list[i],list[i].dataset.scene);
}
return {mount:mount, unmount:unmount, caps:caps};
})();
