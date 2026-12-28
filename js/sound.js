// Every sound is generated here. Nothing is downloaded and nothing plays until the guest turns it on.
'use strict';
function createSound(){
  let audio=null,out=null,noise=null,on=false,live=[];
  function open(){
    if(audio)return;
    const Kind=window.AudioContext||window.webkitAudioContext;
    if(!Kind)return;
    audio=new Kind();out=audio.createGain();out.gain.value=.55;out.connect(audio.destination);
    noise=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
    const d=noise.getChannelData(0);let b=0;
    for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=.97*b+.03*w;d[i]=w*.35+b*4}
  }
  const keep=(node,stop)=>{live.push(node);node.stop(stop);node.onended=()=>{live=live.filter(n=>n!==node)}};
  function stop(){if(run)pour(0);live.forEach(n=>{try{n.stop()}catch{}});live=[]}
  // Milk falling into coffee: a soft low murmur, closer and quieter while the drawing opens.
  function milk(beats){
    if(!on||!audio||!beats)return;
    stop();
    const now=audio.currentTime,at=s=>now+s,{start,draw,lines,end}=beats;
    const src=audio.createBufferSource();src.buffer=noise;src.loop=true;
    for(const [f0,f1,q,g] of [[430,330,3.2,.30],[1250,900,1.4,.07]]){
      const f=audio.createBiquadFilter(),v=audio.createGain();
      f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,at(start));f.frequency.exponentialRampToValueAtTime(f1,at(draw));f.frequency.setValueAtTime(f1,at(lines));f.frequency.exponentialRampToValueAtTime(f0,at(end));
      v.gain.setValueAtTime(0,at(start));v.gain.linearRampToValueAtTime(g,at(start+.12));v.gain.linearRampToValueAtTime(g*.55,at(draw));v.gain.setValueAtTime(g*.55,at(lines));v.gain.linearRampToValueAtTime(g*.4,at(end-.05));v.gain.linearRampToValueAtTime(0,at(end+.12));
      src.connect(f);f.connect(v);v.connect(out);
    }
    src.start(at(start));keep(src,at(end+.2));
    for(let i=0;i<(end-start)*5;i++)blip(at(start+Math.random()*(end-start)*.95),340+Math.random()*420,.045,.03);
  }
  // The guest's own pour. The murmur follows the milk for as long as it runs.
  let run=null;
  function pour(level){
    if(!on||!audio)return;
    if(!run){
      if(level<=0)return;
      const src=audio.createBufferSource(),v=audio.createGain();src.buffer=noise;src.loop=true;v.gain.value=0;v.connect(out);
      for(const [f0,q,g] of [[360,3,.9],[980,1.4,.2]]){const f=audio.createBiquadFilter(),k=audio.createGain();f.type='bandpass';f.frequency.value=f0;f.Q.value=q;k.gain.value=g;src.connect(f);f.connect(k);k.connect(v)}
      src.start();run={src,v};
    }
    run.v.gain.setTargetAtTime(level*.24,audio.currentTime,.05);
    if(level>.4&&Math.random()<.05)blip(audio.currentTime,340+Math.random()*420,.045,.03);
    if(level<=0){const {src}=run;run=null;src.stop(audio.currentTime+.4)}
  }
  function blip(at,freq,length,level){
    const o=audio.createOscillator(),v=audio.createGain();
    o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(freq*1.6,at+length);
    v.gain.setValueAtTime(0,at);v.gain.linearRampToValueAtTime(level,at+.004);v.gain.exponentialRampToValueAtTime(.0004,at+length);
    o.connect(v);v.connect(out);o.start(at);keep(o,at+length+.02);
  }
  /* The lake. Its water keeps moving quietly for as long as the sound is on. */
  let shoreline=null;
  function lake(wanted){
    if(shoreline&&(!wanted||!on)){const {v,src}=shoreline;shoreline=null;v.gain.setTargetAtTime(0,audio.currentTime,.25);src.forEach(x=>x.stop(audio.currentTime+1.4));return}
    if(!wanted||!on||!audio||shoreline)return;
    const v=audio.createGain(),src=[];v.gain.value=0;v.gain.setTargetAtTime(.9,audio.currentTime,1.2);v.connect(out);
    // Two small swells that never meet in the same way twice.
    for(const [f,q,level,slow] of [[260,.7,.085,.13],[620,1.1,.040,.21]]){
      const s=audio.createBufferSource(),b=audio.createBiquadFilter(),g=audio.createGain(),o=audio.createOscillator(),d=audio.createGain();
      s.buffer=noise;s.loop=true;s.playbackRate.value=.62;b.type='bandpass';b.frequency.value=f;b.Q.value=q;g.gain.value=level;o.frequency.value=slow;d.gain.value=level*.75;
      o.connect(d);d.connect(g.gain);s.connect(b);b.connect(g);g.connect(v);s.start(0,Math.random());o.start();src.push(s,o);
    }
    shoreline={v,src};
  }
  // One drop into still water: a short round note that rises.
  function drop(power=1){
    if(!on||!audio)return;
    const at=audio.currentTime,f=520+Math.random()*420;
    for(const [k,lag,level] of [[1,0,.11],[1.52,.05,.05]]){
      const o=audio.createOscillator(),v=audio.createGain();
      o.frequency.setValueAtTime(f*k*.72,at+lag);o.frequency.exponentialRampToValueAtTime(f*k*1.75,at+lag+.085);
      v.gain.setValueAtTime(0,at+lag);v.gain.linearRampToValueAtTime(level*power,at+lag+.006);v.gain.exponentialRampToValueAtTime(.0003,at+lag+.19);
      o.connect(v);v.connect(out);o.start(at+lag);keep(o,at+lag+.21);
    }
  }
  function splash(){
    if(!on||!audio)return;
    const at=audio.currentTime,src=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain();
    src.buffer=noise;f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(420,at);f.frequency.exponentialRampToValueAtTime(1700,at+.10);f.frequency.exponentialRampToValueAtTime(700,at+.7);
    v.gain.setValueAtTime(0,at);v.gain.linearRampToValueAtTime(.40,at+.02);v.gain.exponentialRampToValueAtTime(.0005,at+.8);
    src.connect(f);f.connect(v);v.connect(out);src.start(at,Math.random());keep(src,at+.85);
    drop(1.3);for(let i=0;i<7;i++)blip(at+.16+Math.random()*.55,520+Math.random()*900,.05,.022);
  }
  // A star on its way down: small bells, each lower than the last.
  function star(){
    if(!on||!audio)return;
    [2637,2349,1976,1760,1568,1319,1175].forEach((f,i)=>{
      const at=audio.currentTime+i*.105,o=audio.createOscillator(),v=audio.createGain();
      o.frequency.value=f;v.gain.setValueAtTime(0,at);v.gain.linearRampToValueAtTime(.030,at+.008);v.gain.exponentialRampToValueAtTime(.0003,at+.62);
      o.connect(v);v.connect(out);o.start(at);keep(o,at+.65);
    });
  }
  // Dye running through paper: a drop, and a soft hiss that sinks as the paper fills.
  function soak(long=1){
    if(!on||!audio)return;
    const at=audio.currentTime,src=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain();
    src.buffer=noise;src.loop=true;f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(2300,at);f.frequency.exponentialRampToValueAtTime(420,at+long);
    v.gain.setValueAtTime(0,at);v.gain.linearRampToValueAtTime(.13,at+long*.18);v.gain.exponentialRampToValueAtTime(.0005,at+long);
    src.connect(f);f.connect(v);v.connect(out);src.start(at,Math.random());keep(src,at+long+.05);
    drop(.7);
  }
  function chime(freqs,length=.3,level=.05){
    if(!on||!audio)return;
    freqs.forEach((f,i)=>{
      const at=audio.currentTime+i*.055,o=audio.createOscillator(),v=audio.createGain();
      o.type='sine';o.frequency.value=f;v.gain.setValueAtTime(level,at);v.gain.exponentialRampToValueAtTime(.0004,at+length);
      o.connect(v);v.connect(out);o.start(at);keep(o,at+length);
    });
  }
  return {
    get on(){return on},
    set(value){on=value;if(on){open();audio?.resume()}else{stop();lake(false)}},
    milk,stop,pour,lake,drop,splash,star,soak,
    spoon:()=>{chime([4150,5230],.13,.028);setTimeout(()=>chime([3900,5600],.12,.02),190)},
    ice:()=>chime([3150+Math.random()*500,4400+Math.random()*700,2700],.16,.045),
    tick:()=>chime([1650+Math.random()*90],.035,.03),
    cup:()=>chime([2100,3170],.42,.035)
  };
}
