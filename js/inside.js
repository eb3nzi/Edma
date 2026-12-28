// What is inside a drink. Cups open up as a glass filled layer by layer, and a glass that shows its layers gets their names.
// The glass, its light and the way milk meets coffee all come from Edma's own photo. Only the colours and heights change.
'use strict';
const CUT_FS=`#version 300 es
precision highp float;
in vec2 st;out vec4 o;
uniform sampler2D was,now,glass,maps;
uniform vec4 wasCup,nowCup;  // surface of the drink in its own photo
uniform vec2 kind;           // 1 when that drink is shown as a layered glass
uniform vec2 fold;           // how the table goes on beyond the right edge of that photo
uniform float swap,time,sway,level;
uniform vec3 cam,obj;
uniform int n;
uniform vec4 tone[5];        // colour, and 1 for foam
uniform vec2 rim[5];         // where a layer begins, and how softly
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec2 drift(vec2 p){
  float corner=smoothstep(obj.z,obj.z+.11,length(p-obj.xy))*smoothstep(.72,.28,length(p*vec2(1.,1.05)));
  vec2 w=vec2(noise(p*2.6+vec2(time*.33,time*.14)),noise(p*2.6+vec2(9.-time*.2,time*.29)))-.5;
  vec2 g=vec2(sin(time*.62)+.45*sin(time*1.31+1.),.55*sin(time*.5+2.))*.0065;
  return p+(w*.03+g)*corner*sway;
}
float cloud(vec2 p){return 1.+sway*(noise(p*1.7+vec2(-time*.09,time*.05))-.5)*.05;}
float band(float u,float a,float w){u=(u-a)/w;return exp(-u*u);}
vec3 surface(vec2 e){
  vec3 a=texture(was,wasCup.xy+e*wasCup.zw*.965).rgb,b=texture(now,nowCup.xy+e*nowCup.zw*.965).rgb;
  return mix(kind.x>.5?a:b,kind.y>.5?b:a,swap);
}
// Milk thins coffee the way light passes through it, by way of caramel and not of grey.
vec3 blend(vec3 a,vec3 b,float k){return exp(mix(log(max(a,.01)),log(max(b,.01)),k));}
// The colour of the drink at height v. rgb, and how much of it is foam.
vec4 fill(float u,float v){
  vec3 col=tone[0].rgb;float froth=0.;
  for(int i=1;i<5;i++){
    if(i>=n)break;
    float b=rim[i].x,f=rim[i].y,k;
    if(tone[i].a>.5){
      k=smoothstep(-.006,.006,v-b+(noise(vec2(u*26.,float(i)*9.))-.5)*.008);
      float d=texture(maps,vec2(u*.5+.5,(2.+clamp((v-b)/.19+.17,.02,.97))/3.)).r*2.,near=1.-smoothstep(.03,.17,v-b);
      col=mix(col,tone[i].rgb*mix(vec3(1.),vec3(d,d*d*.94+.06,d*d*d*.9+.1),.95*near),k);
      froth=mix(froth,1.,k);
    }else{
      float x=clamp((v-b)/max(f,.001)+.5+(noise(vec2(u*2.+float(i)*7.,time*.12))-.5)*.10,0.,1.);
      k=texture(maps,vec2(u*.60+.5+float(i)*.37+sin(time*.17+float(i)*2.)*.012,(x*.98+.01)/3.)).r;
      col=blend(col,tone[i].rgb,pow(k,.8));froth*=1.-k;
    }
  }
  return vec4(col,froth);
}
vec3 opened(vec2 p){
  vec3 base=texture(glass,drift(p)).rgb*cloud(p);
  vec2 q=p*1254.-vec2(280.,150.);
  // Height s inside the round, slightly tapered glass, and u across it.
  float s=.5,c=0.,u=0.;
  for(int i=0;i<4;i++){u=(q.x-357.)/(210.+65.*s);c=sqrt(max(0.,1.-u*u));s=(655.+125.*c-q.y)/(480.+28.*c);}
  float L=level*.97,across=smoothstep(1.004,.990,abs(u)),v=s/.97;
  // The colour at this height.
  vec3 col=fill(u,v).rgb;
  float lum=dot(col,vec3(.3,.59,.11)),shade=texture(maps,vec2(u*.5+.5,(1.+clamp(s,.01,.99))/3.)).r*2.;
  // Thin coffee at the wall glows, as it does in the sun.
  col=mix(col,col*vec3(1.95,1.8,1.3)+vec3(.05,.026,.004),smoothstep(.62,1.,abs(u))*.55*(1.-smoothstep(.2,.55,lum)));
  col*=shade;
  col+=vec3(1.,.92,.80)*(.11*band(u,-.80,.075)+.05*band(u,-.60,.022)+.07*band(u,.90,.035))*smoothstep(0.,.12,s)*(1.-.75*smoothstep(.3,.85,lum));
  // Empty glass above the drink while it is being filled.
  vec3 air=texture(glass,p-vec2(.40,.0)).rgb*(.90+.10*shade)+vec3(1.,.95,.86)*(.10*band(u,-.80,.075)+.06*band(u,.90,.035));
  float done=smoothstep(.93,1.,level);
  vec2 mid=mix(vec2(357.,655.-480.*L),vec2(357.,164.),done),size=mix(vec2(210.+65.*L,125.-28.*L),vec2(253.,104.),done);
  vec2 e=(q-mid)/size;float r=length(e);
  float bore=smoothstep(1.,.985,length((q-vec2(357.,160.))/vec2(262.,109.)));      // the mouth of the glass
  float wallZone=across*smoothstep(0.,.004,s)*smoothstep(.975,.967,s);
  float full=wallZone*smoothstep(.003,-.003,s-L);
  vec3 topTone=tone[0].rgb;for(int i=1;i<5;i++)if(i<n)topTone=tone[i].rgb;
  vec3 res=base;
  float mouth=smoothstep(1.01,.99,length((q-vec2(356.5,159.))/vec2(277.,121.)))*step(.967,s);
  res*=mix(vec3(1.),clamp(topTone/vec3(.985,.95,.905),0.,1.),.42*mouth*done);
  res=mix(res,air,max(wallZone,bore)*(1.-done));
  res=mix(res,col,full);
  float lid=smoothstep(1.004,.985,r)*mix(max(wallZone,bore),1.,done)*step(.02,level);
  // While it is being filled the surface has the colour of what is being poured. The drawing comes last.
  vec4 now4=fill(e.x*.6,level);vec3 skin=mix(blend(now4.rgb,vec3(.80,.50,.23),.42),now4.rgb,now4.a);
  skin*=.94+.16*(noise(e*9.+time*.2)-.5)+.09*e.x*-1.-.10*smoothstep(.80,1.,r);
  res=mix(res,mix(skin,surface(e)*(1.-.10*smoothstep(.86,1.,r)),smoothstep(.80,.985,level)),lid);
  // The thick foot of the glass picks up the colour above it.
  float foot=smoothstep(1.03,.99,abs(u))*smoothstep(.004,-.004,s)*smoothstep(-.19,-.15,s);
  res*=mix(vec3(1.),clamp(sqrt(tone[0].rgb/vec3(.90,.74,.46)),.2,1.1),foot*.86*smoothstep(0.,.12,level));
  // Edma's triangle, printed on the glass.
  float ty=(q.y-412.)/75.,tx=abs(q.x-354.)/42.,tri=smoothstep(.02,-.02,tx-(1.-ty))*smoothstep(-.012,.012,ty);
  float ink=.82+.36*(noise(q*.12+vec2(0.,q.x*.05))-.5)+.25*(noise(q*.5)-.5);
  res=mix(res,(lum*step(s,L)+step(L,s)<.30?vec3(.80,.63,.42):vec3(.20,.125,.075))*ink,tri*.94);
  return res;
}
vec3 plain(sampler2D s,vec2 p,float f){vec2 q=drift(p);if(q.x>1.)q.x=1.-(q.x-1.)*f;return texture(s,q).rgb*cloud(p);}
void main(){
  vec2 p=(st-.5)/cam.z+cam.xy;
  vec3 a=vec3(0.),b=vec3(0.);
  bool one=kind.x>.5&&kind.y>.5;
  if(one)a=b=opened(p);
  else{if(swap<1.)a=kind.x>.5?opened(p):plain(was,p,fold.x);if(swap>0.)b=kind.y>.5?opened(p):plain(now,p,fold.y);}
  o=vec4(mix(a,b,swap)+(hash(st*913.+time)-.5)*.018,1.);
}`;
const inside=(()=>{
  const cut=$('#cut'),knob=$('#layers'),names=$('#names'),lines=$('#leads');
  const has=id=>!!(layers[id]||parts[id]);
  const mix=(a,b,k)=>a+(b-a)*k,ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  const rgb=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255));
  const view=[.665,.505,.925];
  let gl,u,tex={},on=false,shown=false,broken=false,raf=0,last=0,clock=3,covered=false,restAt=0;
  let state=null; // {from,to: what each side of the change shows, k, level, look}
  function ready(){
    if(gl||broken)return !broken;
    gl=cut.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power'});
    if(!gl){broken=true;return false}
    const make=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
    try{
      const p=gl.createProgram();gl.attachShader(p,make(gl.VERTEX_SHADER,LATTE_VS));gl.attachShader(p,make(gl.FRAGMENT_SHADER,CUT_FS));gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
      gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      const l=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
      u=new Proxy({},{get:(c,k)=>c[k]??=gl.getUniformLocation(p,k)});
      ['was','now','glass','maps'].forEach((k,i)=>{
        tex[k]=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tex[k]);gl.uniform1i(u[k],i);
        for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT],[gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT]])gl.texParameteri(gl.TEXTURE_2D,a,b);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array([200,160,110]));
      });
    }catch(err){console.warn('inside',err.message);broken=true}
    cut.addEventListener('webglcontextlost',e=>{e.preventDefault();broken=true;if(on)close()});
    return !broken;
  }
  const load=(k,img)=>{gl.activeTexture(gl.TEXTURE0+['was','now','glass','maps'].indexOf(k));gl.bindTexture(gl.TEXTURE_2D,tex[k]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img)};
  // One drink as numbers: five layers, so that any drink can turn into any other.
  function recipe(id){
    const list=layers[id];if(!list)return null;
    let at=0;const out=list.map(([ar,en,c,share,soft])=>{const r={tone:rgb(c),foam:soft===0?1:0,from:at,soft:soft||.02,ar,en};at+=share;return r});
    out.forEach((r,i)=>r.to=out[i+1]?.from??1);
    while(out.length<5)out.push({...out.at(-1),from:1.2,to:1.2,ghost:true});
    return out;
  }
  function side(id,img){const p=placeOf(picture(id));return {id,img,cup:(p.surface||p.top||[627,610,240,240]).map(v=>v/1254),obj:(p.obj||[627,610,520]).map(v=>v/1254),fold:p.fold||1,list:recipe(id)}}
  const blend=()=>{
    const {from,to,k}=state,a=from?.list,b=to.list;
    if(!b)return a;if(!a)return b;
    const e=ease(k);
    return b.map((r,i)=>({tone:r.tone.map((v,j)=>mix(a[i].tone[j],v,e)),foam:e>.5?r.foam:a[i].foam,from:mix(a[i].from,r.from,e),soft:mix(a[i].soft,r.soft,e)}));
  };
  function paint(){
    const s=state,px=Math.max(64,Math.round(Math.min(1254,cut.clientWidth*Math.min(devicePixelRatio||1,2.5))));
    if(cut.width!==px)cut.width=cut.height=px;
    gl.viewport(0,0,px,px);
    const l=ease(s.look),e=ease(s.k),from=s.from||s.to,list=blend();
    gl.uniform1f(u.time,clock);gl.uniform1f(u.sway,reduced.matches?0:1);gl.uniform1f(u.swap,s.from?e:1);gl.uniform1f(u.level,s.level);
    gl.uniform3f(u.cam,mix(.5,view[0],l),mix(.5,view[1],l),mix(1,view[2],l));
    gl.uniform3fv(u.obj,s.to.list?[.508,.50,.42]:s.to.obj);gl.uniform4fv(u.wasCup,from.cup);gl.uniform4fv(u.nowCup,s.to.cup);
    gl.uniform2f(u.kind,from.list&&!from.top?1:0,s.to.list?1:0);gl.uniform2f(u.fold,from.fold,s.to.fold);
    if(list){
      gl.uniform1i(u.n,5);
      gl.uniform4fv(u['tone[0]'],list.flatMap(r=>[...r.tone,r.foam]));gl.uniform2fv(u['rim[0]'],list.flatMap(r=>[r.from,r.soft]));
    }
    gl.drawArrays(gl.TRIANGLES,0,3);
    place(l);
  }
  /* The names stand beside the glass, each with a thin line to its layer. */
  let tags=[];
  function write(){
    const id=state.to.id,list=state.to.list?.filter(r=>!r.ghost)||parts[id].map(([ar,en,y,x])=>({ar,en,y:y/1254,x:x||.700}));
    names.replaceChildren();lines.replaceChildren();
    tags=list.map(r=>{
      const el=document.createElement('span'),line=document.createElementNS('http://www.w3.org/2000/svg','path'),dot=document.createElementNS('http://www.w3.org/2000/svg','circle');
      el.textContent=t(r.ar,r.en);dot.setAttribute('r','3');names.append(el);lines.append(line,dot);return {r,el,line,dot,show:0};
    });
    if(state.to.list){const note=document.createElement('small');note.textContent=t('النِّسب تقريبية','Rough proportions');names.append(note);tags.note=note}else tags.note=null
  }
  function place(l){
    const W=cut.clientWidth,z=mix(1,view[2],l),cx=mix(.5,view[0],l),cy=mix(.5,view[1],l),list=state.to.list,live=list&&blend();
    const win=$('#window').clientWidth,off=(W-win)/2,shift=art.offsetLeft;
    const size=Math.max(11,Math.min(18,win*.043));names.style.fontSize=size+'px';
    const spots=tags.map(({r},i)=>{
      if(!list)return {x:r.x-.018,y:r.y,ok:true};
      const m=live[i],top=i+1<tags.length?live[i+1].from:1,s=(m.from+top)/2*.97,u=.90,c=Math.sqrt(1-u*u);
      return {x:(357+u*(210+65*s)+280)/1254,y:(655-480*s+(125-28*s)*c+150)/1254,ok:state.level>=Math.min(.98,(m.from+top)/2)};
    });
    const gap=size*2.05/W,order=spots.map((p,i)=>i).sort((a,b)=>spots[a].y-spots[b].y),ys=[];
    const toY=y=>(y-cy)*z+.5,toX=x=>(x-cx)*z+.5;
    order.forEach((i,k)=>{ys[i]=Math.max(toY(spots[i].y),k?ys[order[k-1]]+gap:.18)});
    for(let k=order.length-2,i;k>=0;k--){i=order[k];ys[i]=Math.min(ys[i],ys[order[k+1]]-gap)}
    lines.setAttribute('viewBox',`0 0 ${W} ${W}`);
    if(tags.note)tags.note.style.opacity=Math.max(0,l*1.6-.6);
    tags.forEach((g,i)=>{
      const p=spots[i];g.show+=((p.ok&&state.look>.55?1:0)-g.show)*.16;
      const x0=toX(p.x)*W,y0=toY(p.y)*W,x1=.605*W,y1=ys[i]*W;
      g.el.style.transform=`translate(${x1+7}px,${y1}px) translateY(-50%)`;
      // Room up to the edge of the round window at this height.
      const h=Math.abs(y1-off-win/2)/(win/2);g.el.style.maxWidth=Math.max(48,off+win/2+Math.sqrt(Math.max(.1,1-h*h))*win/2-x1-11)+'px';
      g.el.style.opacity=g.line.style.opacity=g.dot.style.opacity=g.show;
      g.line.setAttribute('d',`M${x0} ${y0}L${x1-12} ${y1}H${x1}`);g.dot.setAttribute('cx',x0);g.dot.setAttribute('cy',y0);
    });
  }
  function frame(ms){
    raf=0;if(!shown||covered||document.hidden||broken)return;
    const s=state,still=s.k>=1&&s.level>=1&&s.look===(on?1:0)&&tags.every(g=>g.show>.98);
    if(still&&last&&ms-last<40){raf=requestAnimationFrame(frame);return}
    const dt=last?Math.min(.05,(ms-last)/1000):0;last=ms;clock+=dt;
    s.look=Math.max(0,Math.min(1,s.look+(on?dt/.8:-dt/.6)));s.k=Math.min(1,s.k+dt/.7);
    if(on&&s.look>.45)s.level=Math.min(1,s.level+dt/(1.25+.5*s.level));
    paint();
    if(!on&&s.look<=0){hide();return}
    if(!still||(!reduced.matches&&ms<restAt))raf=requestAnimationFrame(frame);
  }
  const wake=()=>{restAt=performance.now()+40000;if(shown&&!raf&&!covered){last=0;raf=requestAnimationFrame(frame)}};
  const hide=()=>{shown=false;cut.classList.remove('on');names.replaceChildren();lines.replaceChildren();tags=[];cancelAnimationFrame(raf);raf=0};
  let props=null;
  const furniture=()=>props??=Promise.all(['img/inside/glass.webp','img/inside/maps.webp'].map(fetchImage)).then(([g,m])=>{load('glass',g);load('maps',m)}).catch(e=>{props=null;throw e});
  // Shows the drink on the table. The last one turns into it.
  async function show(){
    const id=current.cup,token=revision;
    if(!on||!has(id)){if(shown){stage.classList.remove('opened');fade()}return}
    try{
      const [full]=await Promise.all([fetchImage(photoFor(picture(id))),layers[id]?furniture():null]);
      if(token!==revision||!on||current.cup!==id)return;
      const next=side(id,full),before=shown?state?.to:null;
      load('was',before?.img||full);load('now',full);
      // From the photo of the cup, straight above, to the open glass.
      const from=before||(next.list?{...next,list:null}:null);
      state={from,to:next,k:from?0:1,level:next.list&&!before?.list?0:1,look:shown?state.look:0};
      if(reduced.matches)Object.assign(state,{k:1,level:1,look:1});
      shown=true;cut.classList.add('on');stage.classList.add('opened');write();
      if(reduced.matches)tags.forEach(g=>g.show=1);
      paint();wake();
      if(next.list&&!before?.list)setTimeout(()=>on&&sound.pour(.6),420),setTimeout(()=>sound.pour(0),1900);
    }catch{close()}
  }
  function fade(){cut.animate([{opacity:1},{opacity:0}],{duration:360,easing:'ease-out'}).onfinish=hide;for(const el of [names,lines])el.replaceChildren();tags=[]}
  function open(){
    if(on||!has(current.cup)||!ready())return;
    on=xray=true;tell('leave');finishDrawing();sound.stop();zoom(false);scene.halt();$('#clean').hidden=$('#again').hidden=true;
    face();sound.cup();show();
  }
  function close(){
    if(!on)return;
    on=xray=false;face();sound.pour(0);stage.classList.remove('opened');
    if(state?.to.list&&shown)fade(); // The cup comes back whole.
    else wake();
    latte?.rest();scene.start();idleSince=performance.now();
    // The pitcher was not needed in here, so it is brought to a cup that was opened while browsing.
    const token=revision,id=current.cup,ready=()=>{if(token===revision&&!on)$('#again').hidden=false};
    if(drawn(id)&&latte&&!reduced.matches){
      if(onStage?.[2])ready();
      else toolsFor(id).then(tools=>{if(token!==revision||on)return;onStage[2]=tools;latte.set(...onStage);latte.rest();ready()}).catch(()=>{});
    }
  }
  function face(){
    knob.hidden=broken||!gl&&!window.WebGL2RenderingContext||!has(current.cup);
    knob.setAttribute('aria-pressed',String(on));
    label('#layers',on?'رجوع للصورة':'وش داخلها؟',on?'Back to the picture':'What’s inside?');
  }
  knob.onclick=()=>on?close():open();
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&on&&!$('dialog[open]'))close()});
  document.addEventListener('visibilitychange',wake);
  hooks.words.add(()=>{face();if(shown)write(),wake()});
  hooks.turned.add(()=>{face();if(on&&!has(current.cup)&&shown){stage.classList.remove('opened');fade()}});
  hooks.served.add(show);
  hooks.cover.add(c=>{covered=c;if(!c)wake()});
  face();
  return {get on(){return on},get covers(){return on&&shown&&has(current.cup)},open,close,has,get state(){return state}};
})();
