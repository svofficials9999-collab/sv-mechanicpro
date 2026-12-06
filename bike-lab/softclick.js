/* Soft ratchet click (generated, not a recording). Replaces the old looping 6.5 s clip that caused the repeated "ton ton" thump.
   Quiet short ticks only while a nut is turning, never on page open. Mute button saved on the device. */
(function(){
  var AC=window.AudioContext||window.webkitAudioContext, ac=null, timer=null;
  var muted=false; try{ muted=localStorage.getItem('bl-mute')==='1'; }catch(e){}
  function click(){
    if(muted||!AC) return;
    try{ ac=ac||new AC(); if(ac.state==='suspended') ac.resume();
      var t=ac.currentTime, n=Math.floor(ac.sampleRate*0.03), b=ac.createBuffer(1,n,ac.sampleRate), d=b.getChannelData(0);
      for(var i=0;i<n;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);
      var s=ac.createBufferSource(); s.buffer=b; var f=ac.createBiquadFilter(); f.type='bandpass'; f.frequency.value=2200; f.Q.value=1.2;
      var g=ac.createGain(); g.gain.value=0.16; s.connect(f); f.connect(g); g.connect(ac.destination); s.start(t);
      var o=ac.createOscillator(); o.type='sine'; o.frequency.value=900; var g2=ac.createGain(); g2.gain.setValueAtTime(0.05,t); g2.gain.exponentialRampToValueAtTime(0.0001,t+0.05); o.connect(g2); g2.connect(ac.destination); o.start(t); o.stop(t+0.06);
    }catch(e){}
  }
  window.BLClick=function(){ var o={paused:true,loop:false,preload:'',currentTime:0,
    play:function(){ if(!this.paused) return; this.paused=false; click(); timer=setInterval(click,380); },
    pause:function(){ this.paused=true; if(timer){ clearInterval(timer); timer=null; } } };
    document.addEventListener('visibilitychange',function(){ if(document.hidden) o.pause(); });
    return o; };
  function btn(){
    if(window.top!==window.self||document.getElementById('bl-mute')) return;
    var b=document.createElement('button'); b.id='bl-mute'; b.type='button';
    b.style.cssText='position:fixed;left:10px;bottom:12px;z-index:150;width:46px;height:46px;border-radius:50%;border:2px solid #c4b5fd;background:radial-gradient(circle at 30% 20%,#6d5ae6,#1e1b4b);color:#fff;font-size:20px;box-shadow:0 0 12px #8b5cf6aa,0 4px 0 #1e1b4b';
    function paint(){ b.textContent=muted?'🔇':'🔊'; b.setAttribute('aria-label',muted?'Sound off':'Sound on'); }
    b.onclick=function(){ muted=!muted; try{ localStorage.setItem('bl-mute',muted?'1':'0'); }catch(e){} if(muted&&window.speechSynthesis) speechSynthesis.cancel(); paint(); };
    paint(); document.body.appendChild(b); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',btn); else btn();
  window.BLMuted=function(){ return muted; };
})();
