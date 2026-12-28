// Latte art. A milk pitcher draws on the coffee the way a barista does, and the drawing ends as the real photo.
// Each bit of milk pushes away what is already in the cup. The shader runs that motion backwards from the photo,
// so every leaf travels to its true place. The same small scene keeps the table light alive on every picture.
// Guests can also hold the pitcher themselves. Their milk is simulated forwards, one small push per frame.
// The full-screen designs draw the table themselves. There the engine adds only the cup's surface and the pitcher on top (OVER).
'use strict';
const LATTE_VS=`#version 300 es
in vec2 p;out vec2 st;void main(){st=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const LATTE_FS=`#version 300 es
precision highp float;
in vec2 st;out vec4 o;
vec2 uv;                     // place in the photo. The camera can move in.
#ifdef OVER
uniform vec2 size;uniform vec3 place;uniform float fade; // the page, and where the photo lies on it
//LIGHT
#endif
uniform sampler2D photo,crema,jug,shade,guest;
uniform vec3 cam;            // centre of the view and how close it is
uniform float own,turn;      // 1 while the cup holds the guest's drawing. Slow turn of a plain drink.
uniform vec4 cup;            // coffee surface: centre and radii, as fractions of the photo
uniform vec3 obj,milk;
uniform vec3 drop[24];       // each bit of milk: where it lands and how far it spreads, in cup radii
uniform float count,step_,part,art,pull,sway,time,grain;
uniform vec3 tine;
uniform vec2 land;           // where the milk meets the coffee, in cup radii
uniform vec4 stream;         // lip of the pitcher in the photo, half width at the lip and at the coffee
uniform float flow,pool,ring;
uniform vec4 pitcher,shadow; // place in the photo, size, frame number
uniform vec4 anchor;         // where the lip and its shadow sit inside a frame
uniform float dark;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec3 living(vec2 p){
  // Leaf shadows drift on the table. The product itself stays sharp and still.
  float still=smoothstep(obj.z,obj.z+.11,length((p-obj.xy)));
  float corner=still*smoothstep(.72,.28,length(p*vec2(1.,1.05)));
  vec2 w=vec2(noise(p*2.6+vec2(time*.33,time*.14)),noise(p*2.6+vec2(9.-time*.2,time*.29)))-.5;
  vec2 g=vec2(sin(time*.62)+.45*sin(time*1.31+1.),.55*sin(time*.5+2.))*.0065;
  vec3 c=texture(photo,p+(w*.03+g)*corner*sway).rgb;
  // Thin cloud of moving light across the whole table.
  float l=noise(p*1.7+vec2(-time*.09,time*.05));
  return c*(1.+sway*(l-.5)*.05);
}
float wall(vec2 p){return pow(clamp(1.-dot(p,p),0.,1.),.55);}
// Where the liquid now at p will be once the remaining milk has been poured.
vec2 later(vec2 p){
  int n=int(count),k=int(step_);
  for(int i=0;i<24;i++){
    if(i<k)continue;if(i>=n)break;
    vec2 d=p-drop[i].xy;float r2=drop[i].z*drop[i].z,d2=dot(d,d)+1e-7;
    float s=i==k?sqrt(1.+(r2-r2*part)/max(d2,r2*part)):sqrt(1.+r2/d2);
    p+=d*(s-1.)*wall(p);
  }
  return p;
}
// Where the coffee now at p was before any milk.
vec2 before(vec2 p){
  int k=int(step_);
  for(int i=23;i>=0;i--){
    if(i>k||i>=int(count))continue;
    vec2 d=p-drop[i].xy;float r2=drop[i].z*drop[i].z*(i==k?part:1.),d2=dot(d,d)+1e-7;
    p+=d*(sqrt(max(.02,1.-r2/d2))-1.)*wall(p);
  }
  return p;
}
vec3 plain(vec2 q){vec2 t=clamp(q/2.2+.5,.002,.998);return texture(crema,vec2(t.x/3.,t.y)).rgb;}
// The same file also holds the order of the drawing and the outline of its milk.
float note(vec2 q,float i){vec2 t=clamp(q/2.2+.5,.004,.996);return texture(crema,vec2((i+t.x)/3.,t.y)).r;}
// The guest's cup. The simulation remembers where each bit of crema came from and where the milk is.
float light(vec2 q){return 1.-.26*smoothstep(0.,1.,(-.78*q.x-.63*q.y-.50)*2.6);}
vec4 milkAt(vec2 q){return texture(guest,q/2.2+.5);}
vec3 ours(vec2 q){
  q+=(vec2(noise(q*7.+3.),noise(q*7.+19.))-.5)*.020+(vec2(noise(q*19.),noise(q*19.+7.))-.5)*.0035; // A hand never pours a perfect edge.
  vec4 g=milkAt(q);float b=0.,wide=0.,e=.013;
  for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 o=vec2(cos(a),sin(a));b+=milkAt(q+o*.05).z;wide+=milkAt(q+o*.17).z;}
  b*=.125;wide*=.125;
  vec4 l=milkAt(q-vec2(e,0.)),r=milkAt(q+vec2(e,0.)),u=milkAt(q-vec2(0.,e)),d=milkAt(q+vec2(0.,e));
  vec2 from=q+g.xy;from*=min(1.,1./max(length(from),.0001));
  float m=smoothstep(.31,.69,g.z);
  vec3 coffee=plain(from)*light(q)/light(from);
  coffee*=1.-.15*smoothstep(0.,.6,b);
  coffee=mix(coffee,milk*.86,.16*smoothstep(.12,.36,g.z));
  // Two leaves meet: the crema caught between them shows as a thin line.
  float slope=length(vec2(r.w-l.w,d.w-u.w))/(2.*e),away=abs(g.w)/max(slope,.001);
  float thick=.009+.008*noise(q*5.+40.)+.040*smoothstep(.93,.45,wide); // wider towards the tips, where the crema comes in
  float line=smoothstep(thick*1.25,thick*.55,away)*smoothstep(6.,22.,slope);
  vec3 white=milk*light(q)*(.962+.045*b+.020*(noise(q*34.)-.5)+.016*(noise(q*9.)-.5));
  white*=1.+.035*clamp(dot(vec2(r.z-l.z,d.z-u.z),vec2(.78,.63)),-1.,1.);
  white=mix(white,coffee*1.12,.20*smoothstep(1.,.5,b));
  vec3 caught=coffee*mix(1.02,.9,smoothstep(.2,.9,b));
  white=mix(white,mix(caught,milk,.10),line*.92);
  return mix(coffee,white,m);
}
vec4 frameOf(sampler2D s,vec2 q,float n){
  if(q.x<.004||q.y<.004||q.x>.996||q.y>.996)return vec4(0.);
  float a=floor(n),f=smoothstep(.25,.75,n-a),b=min(15.,a+1.);
  vec4 x=texture(s,(vec2(mod(a,4.),floor(a/4.))+q)*.25),y=texture(s,(vec2(mod(b,4.),floor(b/4.))+q)*.25);
  return mix(x,y,f);
}
void main(){
  float hole=1.;               // how much of the table still shows
#ifdef OVER
  vec2 px=st*size;uv=(px-place.xy)/place.z+.5;
  vec3 col=vec3(0.);
  if(own<=0.&&art>=1.&&flow<=0.&&pitcher.w<0.){
    o=vec4(0.);vec2 q=(uv-cup.xy)/cup.zw;float d=dot(q,q);
    if(d<1.&&turn!=0.){float a=turn*(1.-d)*(1.-d);vec2 k=mat2(cos(a),sin(a),-sin(a),cos(a))*q;float w=smoothstep(1.,.86,d);o=vec4(texture(photo,cup.xy+k*cup.zw).rgb*glow(px)*w,w);}
    return;
  }
#else
  uv=(st-.5)/cam.z+cam.xy;
  vec3 base=living(uv);
  if(own<=0.&&art>=1.&&flow<=0.&&pitcher.w<0.){
    if(turn!=0.){
      // The drink turns slowly in its cup, fastest in the middle and still at the rim.
      vec2 q=(uv-cup.xy)/cup.zw;float d=dot(q,q);
      if(d<1.){float a=turn*(1.-d)*(1.-d);vec2 k=mat2(cos(a),sin(a),-sin(a),cos(a))*q;base=mix(base,texture(photo,cup.xy+k*cup.zw).rgb,smoothstep(1.,.86,d));}
    }
    o=vec4(base+(hash(st*913.+time)-.5)*grain,1.);return;
  }
  vec3 col=base;
#endif
  vec2 q=(uv-cup.xy)/cup.zw;float r=length(q);
  if(r<1.03){
    // Small waves leave the place where the milk goes in.
    vec2 h=q-land;float d=length(h);vec2 dir=h/max(d,.001);
    float wave=(sin(d*30.-time*19.)*exp(-d*4.2)+.5*sin(d*17.-time*12.+1.7)*exp(-d*2.6))*ring*smoothstep(.02,.14,d);
    vec2 p=q+dir*wave*.012*wall(q);
    float n=max(count,1.),a=step_+part;
    vec3 c;
    if(own>0.)c=ours(p);
    else if(art>=1.)c=texture(photo,cup.xy+p*cup.zw).rgb;
    else{
      vec2 m=later(p);
      // The last thin line pulls every leaf to the middle.
      float tip=1.9*pull-.95,edge=sqrt(max(0.,.9312-m.x*m.x));
      float drag=tine.x*exp(-(sqrt(m.x*m.x+.0036)-.06)/tine.y)*(.30+.70*clamp((m.y+.72)/.62,0.,1.))*(1.-.80*clamp((m.y-.08)/.68,0.,1.))
        *clamp((m.y-tip+.18)/.3,0.,1.)*clamp((.98-length(m))/.3,0.,1.);
      vec2 f=vec2(m.x,min(m.y+drag,max(edge,m.y)));
      float at=max(note(f,1.)*n,.5);
      float seen=smoothstep(at-.5,at+.5,a);
      vec3 drawn=texture(photo,cup.xy+f*cup.zw).rgb,quiet=plain(mix(before(p),p,smoothstep(.55,.86,length(p))));
      // Only milk follows the long way from the middle. Coffee that is still being pushed keeps its own grain.
      float far=smoothstep(.015,.10,length(f-p)-drag),white=note(f,2.);
      // The thin tail at the bottom belongs to the last line.
      float tail=smoothstep(.10,.05,abs(f.x))*smoothstep(tine.z,tine.z+.10,f.y)*(1.-smoothstep(-.10,.10,tip-m.y));
      c=mix(quiet,drawn,seen*mix(1.-far,1.,white)*(1.-tail));
    }
    c*=1.+clamp(dot(dir,vec2(-.8,-.6))*wave*.30,-.22,.30);
    // Fresh milk opening on the surface.
    vec2 b=(q-land)/vec2(1.,.86);b+=(noise(q*9.+time*2.)-.5)*.03;
    float white=smoothstep(pool,pool*.55,length(b))*step(.001,pool);
    float hollow=ring*exp(-pow((length(b)-pool*1.15-.02)/.035,2.));
    c*=1.-.16*hollow;
    c=mix(c,milk*(.97+.05*noise(q*14.-time*3.)),white);
    float k=smoothstep(1.02,.965,r);col=mix(col,c,k);hole*=1.-k;
  }
  if(pitcher.w>=0.){
    vec4 s=frameOf(shade,(uv-shadow.xy)/shadow.z+anchor.zw,shadow.w);
    col*=1.-s.r*dark*vec3(.86,.94,1.);hole*=1.-s.r*dark*.93;
  }
  if(pitcher.w>=0.){
    vec4 j=frameOf(jug,(uv-pitcher.xy)/pitcher.z+anchor.xy,pitcher.w);
    col=col*(1.-j.a)+j.rgb;hole*=1.-j.a;
  }
  if(flow>0.){
    // The stream leaves the lip wide and flat, and tightens as it falls.
    vec2 A=stream.xy,B=cup.xy+land*cup.zw,ab=B-A;float L=max(length(ab),.0001);vec2 u=ab/L,v=vec2(-u.y,u.x);
    float s=dot(uv-A,u)/L,x=dot(uv-A,v);
    vec2 sd=vec2(.83,.56);float sh=dot(uv-B,sd),sx=abs(dot(uv-B,vec2(-sd.y,sd.x)));
    float under=1.-.22*flow*smoothstep(stream.w*2.4,0.,sx)*smoothstep(-.004,.02,sh)*smoothstep(.13,.02,sh);col*=under;hole*=under;
    float t=clamp(s,0.,1.);
    float wd=mix(stream.z,stream.w,smoothstep(0.,.55,t))*(1.+.10*(noise(vec2(t*7.-time*15.,2.))-.5));
    wd*=1.+.30*smoothstep(.70,1.,t)*smoothstep(.02,.09,pool);
    float k=x/max(wd,.0001),z=sqrt(max(0.,1.-k*k));
    float head=min(1.,flow*1.02)+.75*z*wd/L; // The end is round.
    float body=smoothstep(1.08,.84,abs(k))*smoothstep(-.02,.0,s)*smoothstep(head+.03,head-.03,s);
    float side=dot(v*k,vec2(-.75,-.66));
    vec3 lit=milk*(.80+.22*z+.13*side);lit+=.10*exp(-pow((side-.45)/.18,2.));
    lit=mix(lit,milk*1.0,smoothstep(.78,1.,t)*.8);
    float b=body*smoothstep(0.,.10,s);col=mix(col,lit,b);hole*=1.-b;
  }
#ifdef OVER
  o=vec4(col*glow(px),1.-hole)*fade;
#else
  col+=(hash(st*913.+time)-.5)*grain;
  o=vec4(col,1.);
#endif
}`;
/* One push of milk. The picture holds, for each place in the cup, how far its crema has travelled (xy) and the milk (z). */
const POUR_FS=`#version 300 es
precision highp float;
out vec4 o;
uniform sampler2D prev;
uniform float size,keep;
uniform vec4 spot;           // where the stream lands, its spread squared, and which leaf it belongs to. No spread means a stick that only drags.
uniform vec4 move;           // how the stream drags the surface, how far that reaches, and 1 for milk or 0 for crema carried in from the side
float wall(vec2 p){return pow(clamp(1.-dot(p,p),0.,1.),.55);}
// A sharper reading than the graphics card's own, so that thin lines survive hundreds of pushes.
vec4 read(vec2 t){
  vec2 p=t*size-.5,f=fract(p),b=floor(p)+.5;
  vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2;
  vec2 a=(b-1.)/size,m=(b+w2/w)/size,z=(b+2.)/size;
  return texture(prev,vec2(m.x,a.y))*w.x*w0.y+texture(prev,vec2(a.x,m.y))*w0.x*w.y+texture(prev,m)*w.x*w.y
    +texture(prev,vec2(z.x,m.y))*w3.x*w.y+texture(prev,vec2(m.x,z.y))*w.x*w3.y
    +texture(prev,a)*w0.x*w0.y+texture(prev,vec2(z.x,a.y))*w3.x*w0.y+texture(prev,vec2(a.x,z.y))*w0.x*w3.y+texture(prev,z)*w3.x*w3.y;
}
void main(){
  vec2 q=(gl_FragCoord.xy/size-.5)*2.2;
  if(dot(q,q)>1.1){o=vec4(0.);return;}
  vec2 h=q-spot.xy,s=q-move.xy*exp(-dot(h,h)/(move.z*move.z))*pow(wall(q),.4);
  vec2 d=s-spot.xy;float d2=dot(d,d)+1e-8;
  vec2 f=s+d*(sqrt(max(0.,1.-spot.z/d2))-1.)*wall(s);
  vec4 g=read(f/2.2+.5);
  float z=clamp(g.z,0.,1.);z+=keep*z*(1.-z)*(z-.44)*4.;
  // Leaves that are squeezed too thin melt into their neighbours, as they do in the cup.
  float leaf=clamp(g.w,-1.,1.);vec2 e=vec2(2./size,0.),c=f/2.2+.5;
  float near=(texture(prev,c+e.xy).w+texture(prev,c-e.xy).w+texture(prev,c+e.yx).w+texture(prev,c-e.yx).w)*.25;
  leaf+=.26*(near-leaf)+.13*leaf*(1.-leaf*leaf);
  if(spot.z>0.){
    float fresh=smoothstep(.006,-.006,sqrt(d2)-sqrt(spot.z));
    z=mix(z,move.w,fresh);leaf=mix(leaf,spot.w,fresh*abs(spot.w));
  }
  o=vec4(g.xy+f-q,z,leaf);
}`;

/* The order in which a barista pours each drawing: [x, y, spread] in cup radii, y pointing down. */
const latteDrops={
  rosetta(){
    const d=[],n=19;
    for(let i=0;i<n;i++){const k=i/(n-1);d.push([k>.05?(.13*(1-k)+.05)*(i%2?1:-1):0,.20-.86*Math.max(0,(k-.22)/.78)**1.15,i<4?.29:.235-.105*k])}
    d.push([0,-.62,.14],[0,-.64,.12]);return d;
  },
  tulip(){
    const d=[];
    for(let i=0;i<8;i++)d.push([i?(i%2?.11:-.11):0,.13-.012*i,.255]);
    for(let i=0;i<4;i++)d.push([0,-.17-.02*i,.175]);
    for(let i=0;i<3;i++)d.push([0,-.60-.01*i,.15]);
    return d;
  },
  heart(){const d=[];for(let i=0;i<11;i++)d.push([(i%2?.07:-.07)*(1-i/12),-.06-.012*i,.235-.004*i]);return d},
  dot(){return [[.03,0,.245],[.03,0,.245],[.03,0,.245]]}
};
// tine: strength and width of the last line. beats: seconds, share of the drawing done by then.
const latteStyles={
  rosetta:{tine:[.46,.12,.83],beats:[[0,0],[1.0,.24],[3.0,.90],[3.45,1]],line:.62},
  tulip:{tine:[.32,.10,.73],beats:[[0,0],[1.15,8/15],[1.55,8/15],[2.1,12/15],[2.5,12/15],[2.95,1]],line:.58},
  heart:{tine:[.34,.17,.58],beats:[[0,0],[2.1,1]],line:.52},
  dot:{tine:[0,1,2],beats:[[0,0],[.95,1]],line:0}
};
// Two cameras: straight above a cup, and the angle of the glass photo.
const pitcherViews={
  top:{lip:[.1282,.8538],foot:[.2286,.5857],size:3.9,shade:7,rise:0,flat:1,low:1},
  side:{lip:[.2065,.7505],foot:[.2286,.5857],size:4.6,shade:7,rise:.829,flat:.559,low:3}
};

// over: a page that draws the table itself. {gl, light: its light in GLSL, wake: asks for a frame, begin(u): sets the view and the place of the photo, still(px): the finished cup as a picture}
function createLatte(canvas,reduce,over=null){
  const gl=over?over.gl:canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'low-power'});
  if(!gl)return null;
  const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
  const prog=gl.createProgram();
  try{
    gl.attachShader(prog,compile(gl.VERTEX_SHADER,LATTE_VS));gl.attachShader(prog,compile(gl.FRAGMENT_SHADER,over?LATTE_FS.replace('precision highp float;','#define OVER\nprecision highp float;').replace('//LIGHT',over.light):LATTE_FS));
    gl.bindAttribLocation(prog,0,'p');gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));
  }catch(err){console.warn('latte',err.message);return null}
  gl.useProgram(prog);
  const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const u=new Proxy({},{get:(c,k)=>c[k]??=gl.getUniformLocation(prog,k)});
  const names=['photo','crema','jug','shade','guest'],held={};
  const tex=names.map((name,unit)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);
    for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
    gl.uniform1i(u[name],unit);return t});
  function load(unit,img){
    if(held[unit]===img)return;
    held[unit]=img;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex[unit]);
    const clear=unit===2,kind=clear?gl.RGBA:gl.RGB;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,clear);
    gl.texImage2D(gl.TEXTURE_2D,0,kind,kind,gl.UNSIGNED_BYTE,img);
  }
  const {min,max,sin,cos,PI}=Math,clamp=x=>max(0,min(1,x)),smooth=x=>{x=clamp(x);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
  const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  const unit=1254;
  let spec=null,clock=0,t=0,last=0,raf=0,drawing=false,paused=false,alive=false,idle=false,lost=false,ready=false,onDone=null,rested=0;
  let quality=1,slow=0,twist=0,twistSpeed=0;

  /* The guest's own drawing. Built only when somebody wants to draw. */
  const grid=512,plenty=.80;      // plenty: how much of the cup one pitcher can cover
  let sim=null,own=null;
  function workshop(){
    if(sim!==null)return sim;
    sim=false;
    if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return sim;
    try{
      const p=gl.createProgram();
      gl.attachShader(p,compile(gl.VERTEX_SHADER,LATTE_VS));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,POUR_FS));
      gl.bindAttribLocation(p,loc,'p');gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
      const sheet=()=>{
        const tex=gl.createTexture(),fb=gl.createFramebuffer();
        gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,tex);
        for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,grid,grid,0,gl.RGBA,gl.HALF_FLOAT,null);
        gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('no float target');
        return {tex,fb};
      };
      sim={p,u:new Proxy({},{get:(c,k)=>c[k]??=gl.getUniformLocation(p,k)}),now:sheet(),next:sheet()};
      gl.useProgram(p);gl.uniform1i(sim.u.prev,4);gl.uniform1f(sim.u.size,grid);
    }catch(err){console.warn('latte guest',err.message);sim=false}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(prog);
    return sim;
  }
  function wipe(){
    for(const s of [sim.now,sim.next]){gl.bindFramebuffer(gl.FRAMEBUFFER,s.fb);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  // spread: size of the fresh milk. leaf: 1 or -1 in turn, 0 leaves the drawing's own leaves alone.
  // dx, dy: how far the surface is dragged along, within reach.
  function push(x,y,spread,leaf,dx,dy,reach,kind=1){
    gl.useProgram(sim.p);gl.bindFramebuffer(gl.FRAMEBUFFER,sim.next.fb);gl.viewport(0,0,grid,grid);
    gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,sim.now.tex);
    gl.uniform1f(sim.u.keep,.16);gl.uniform4f(sim.u.spot,x,y,spread,leaf);gl.uniform4f(sim.u.move,dx,dy,reach,kind);
    gl.drawArrays(gl.TRIANGLES,0,3);
    [sim.now,sim.next]=[sim.next,sim.now];
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(prog);
  }
  // One moment of pouring. The milk follows the hand with a little weight, spreads, and carries the surface forward.
  function pourOn(dt){
    const g=own,x0=g.x,y0=g.y,k=1-Math.exp(-dt*24);
    g.x+=(g.tx-g.x)*k;g.y+=(g.ty-g.y)*k;
    const mx=g.x-x0,my=g.y-y0,far=Math.hypot(mx,my),milky=g.tool==='milk';
    g.held=g.down?g.held+dt:0;
    // A second press waits a moment: a hand that moves off at once wants a line, not another drop.
    const want=g.down&&milky&&g.milk>0&&(g.held>(g.poured>.1?.26:.09)||g.line>.4)?1:0;
    if(want&&g.flow<.05)g.thin=g.poured>.1&&g.line>.4; // It started as a line, so it stays a thread until the hand settles.
    if(g.thin&&g.line<.2)g.thin=false;
    g.flow+=(want-g.flow)*(1-Math.exp(-dt*(want?11:18)));if(!want&&g.flow<.02)g.flow=0;
    g.near+=((g.down?1:0)-g.near)*(1-Math.exp(-dt*12));
    g.seen=clamp(g.seen+(g.shown&&(milky||g.flow>0)?dt/.22:-dt/.35));
    // Is the hand swinging, or running straight through the drawing?
    const fade=Math.exp(-dt/.28);g.vx=g.vx*fade+mx;g.vy=g.vy*fade+my;g.path=g.path*fade+far;
    const speed=far/dt,straight=g.path>.012?Math.hypot(g.vx,g.vy)/g.path:0,line=clamp((straight-.62)/.22)*clamp((speed-.55)/.55);
    g.line+=(line-g.line)*(1-Math.exp(-dt*(line>g.line?55:2.6)));
    if(far>.0008){
      // Every swing back carries a tongue of crema in from the side. That is what parts the leaves.
      const ux=mx/far,uy=my/far;
      if(ux*g.dx+uy*g.dy<-.15){
        g.tongue=g.swing>.16?g.swing:0;g.since=0;
        if(g.tongue&&g.flow>.3&&g.line<.5)push(x0+g.dx*.055,y0+g.dy*.055,.0016,0,0,0,.1,0);
        g.swing=0;g.dx=ux;g.dy=uy;
      }else{g.dx=mix(g.dx,ux,.3);g.dy=mix(g.dy,uy,.3);g.swing+=far}
    }
    const steps=max(1,min(8,Math.ceil(far/.022)));
    if(g.flow>.3){
      // A straight quick run is a thin thread that pulls the drawing along. Everything else is fresh milk.
      const slow=g.line>.5?clamp(speed/.6):1;
      const amount=g.thin?0:min(g.milk*plenty,.098*g.flow*(1-g.line)*slow*dt),drag=mix(.10,.79,g.line),reach=mix(.30,.145,g.line),forward=.12*g.flow*(1-g.line)*dt/steps;
      g.since+=dt;
      const inward=g.tongue?1-g.swing/(g.tongue*.55):0,crema=g.line<.5&&inward>0&&g.since<.2;
      g.press+=amount;
      if(g.press>.010&&!g.turned&&g.line<.5){g.leaf=-g.leaf;g.turned=true} // A new pour is a new layer.
      for(let i=1;i<=steps;i++){
        const x=x0+mx*i/steps,y=y0+my*i/steps;
        push(x,y,amount/steps*(crema?.30+.55*inward:1),g.line>.5||crema?0:g.leaf,mx/steps*drag,my/steps*drag+forward,reach,crema?0:1);
      }
      if(!crema){g.milk=max(0,g.milk-amount/plenty);g.poured+=amount}
      if(g.milk<.004)g.milk=0;
      g.settle=24;
    }else if(g.down&&!milky&&far>.0004){
      for(let i=1;i<=steps;i++)push(x0+mx*i/steps,y0+my*i/steps,0,0,mx/steps*.94,my/steps*.94,.05);
      g.settle=24;
    }else if(g.settle>0){g.settle--;push(0,0,0,0,0,0,1)} // The foam comes to rest.
    g.cam=clamp(g.cam+(g.close?dt/.75:-dt/.95));
  }
  // The pitcher in the guest's hand, in the same words the barista's pose uses.
  function handOf(g){
    const w=spec.view;
    return {own:1,k:g.size,step:0,part:0,art:1,pull:1,x:g.x,y:g.y,enter:smooth(g.seen),leave:0,height:mix(.62,.12,g.near),
      flow:g.flow,wide:.092,pool:g.flow>.6?.082:0,frame:mix(w.low,6.2+7.6*(1-g.milk),smooth(g.near)),ring:g.flow*.5,gone:g.seen<=0};
  }
  function measure(p){
    const s={obj:(p.obj||[627,610,560]).map(v=>v/unit),cup:p.top&&p.top.map(v=>v/unit)};
    if(!p.art)return s;
    const style=latteStyles[p.art],drops=latteDrops[p.art](),view=pitcherViews[p.view||'top'];
    const mixing=p.art==='dot'?.55:1.05,begin=.42+mixing,drawn=begin+style.beats.at(-1)[0],line=drawn+(style.line?.34+style.line:.05);
    return {...s,tine:[style.tine[0],style.tine[1],p.tail||style.tine[2]],cup:p.surface.map(v=>v/unit),style,drops,view,unit:(p.scale||172)/unit,milk:hex(p.milk||'#f6eee1'),mixing,begin,drawn,line,end:line+.75};
  }
  function size(){
    if(over)return;
    const full=max(64,Math.round(min(1254,canvas.clientWidth*min(devicePixelRatio||1,2.5)))),w=drawing||own?.close?max(min(full,360),Math.round(full*quality)):full;
    if(canvas.width!==w||canvas.height!==w){canvas.width=canvas.height=w}
    gl.viewport(0,0,w,w);
  }
  function along(beats,s){
    for(let i=1;i<beats.length;i++)if(s<beats[i][0]){const [a,x]=beats[i-1],[b,y]=beats[i];return mix(x,y,(s-a)/(b-a))}
    return 1;
  }
  // Everything that moves, as a function of the seconds since the start.
  function pose(s){
    const {style,drops,begin,drawn,line,end,mixing}=spec,n=drops.length,dot=!style.line;
    const share=s<begin?0:along(style.beats,s-begin),a=share*n,step=min(n-1,Math.floor(a+1e-6)),part=s>=drawn?1:clamp(a-step);
    // The hand swings from one bit of milk to the next.
    const at=clamp((a-.5)/(n-1)),pos=at*(n-1),i=min(n-2,Math.floor(pos)),k=smooth(pos-i);
    let x=mix(drops[i][0],drops[i+1][0],k),y=mix(drops[i][1],drops[i+1][1],k);
    const first=[drops[0][0],drops[0][1]];
    // First a thin stream from higher up mixes into the coffee.
    const blend=1-smooth((s-begin+.42)/.40),round=(s-.3)*5.2;
    x=mix(x,first[0]+.24*cos(round),blend);y=mix(y,first[1]-.08+.17*sin(round),blend);
    // While the milk pauses between the hearts the pitcher lifts a little.
    let busy=1;
    if(s>begin&&s<drawn){const b=style.beats,l=s-begin;for(let j=1;j<b.length;j++)if(b[j][1]===b[j-1][1]&&l>b[j-1][0]-.06&&l<b[j][0]+.06)busy=smooth(Math.abs((l-(b[j][0]+b[j-1][0])/2)/((b[j][0]-b[j-1][0])/2+.06))**3)}
    // Then the lift and the line through the middle.
    const lift=dot?0:smooth((s-drawn)/.26),run=dot?1:clamp((s-drawn-.30)/style.line),pull=dot?1:(s<drawn+.30?0:smooth(run)*.62+run*.38);
    if(!dot&&s>drawn-.02){const tip=min(.84,-.95+1.9*pull+.06),up=drops[n-1][1];x*=1-lift;y=run>0?max(up-.16,tip):mix(y,up-.16,lift)}
    const enter=smooth(s/.42),leave=smooth((s-line)/.62);
    const height=mix(mix(.10+.34*lift+.16*(1-busy),.92,blend),1.7,max(1-enter,leave));
    const flow=clamp((s-.34)/.16)*(1-clamp((s-line)/.12))*(busy>.35?1:clamp(busy/.35));
    const wide=mix(mix(mix(.12,.05,min(1,1-busy)),.034,lift),.042,blend);
    const pool=flow>.6?mix(mix(mix(.115,.02,1-busy),.022,lift),.030,blend)*clamp((s-.5)/.12):0;
    const frame=mix(mix(6.2+7.2*share+.9*lift,6.0,blend),spec.view.low,max(1-enter,leave));
    return {step,part,art:s>=line?1:0,pull,x,y,enter,leave,height,flow,wide,pool,frame:clamp(frame/15)*15,ring:flow*mix(.5,1,blend),gone:s>=end};
  }
  function camera(k){
    if(!own||!k){gl.uniform3f(u.cam,.5,.5,1);return}
    const e=smooth(k),[cx,cy]=spec.cup;
    gl.uniform3f(u.cam,mix(.5,cx,e),mix(.5,cy,e),mix(1,own.zoom,e));
  }
  function paint(v){
    if(over){
      if(!over.painting)return;
      gl.useProgram(prog);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1f(u.fade,1);over.begin(u);
    }
    gl.uniform1f(u.time,clock);gl.uniform1f(u.grain,.018);gl.uniform3fv(u.obj,spec.obj);
    if(own&&!v)v=handOf(own);
    if(!over)camera(own?own.cam:0);
    gl.uniform1f(u.own,own?1:0);gl.uniform1f(u.turn,own?0:twist);
    if(own){gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,sim.now.tex)}
    if(!v||!spec.style){
      gl.uniform1f(u.sway,reduce.matches?0:1);gl.uniform1f(u.art,1);gl.uniform1f(u.flow,0);gl.uniform4f(u.pitcher,0,0,1,-1);
      if(twist&&spec.cup)gl.uniform4fv(u.cup,spec.cup);else gl.uniform4f(u.cup,.5,.5,.001,.001);
      gl.drawArrays(gl.TRIANGLES,0,3);return;
    }
    const s=spec,[cx,cy,rx,ry]=s.cup,w=s.view,K=s.unit*(v.k||1);
    gl.uniform1f(u.sway,reduce.matches?0:1);gl.uniform4fv(u.cup,s.cup);gl.uniform3fv(u.milk,s.milk);
    gl.uniform3fv(u.drop,s.drops.flat());gl.uniform1f(u.count,s.drops.length);gl.uniform1f(u.step_,v.step);gl.uniform1f(u.part,v.part);
    gl.uniform1f(u.art,v.art);gl.uniform1f(u.pull,v.pull);gl.uniform3fv(u.tine,s.tine);gl.uniform2f(u.land,v.x,v.y);
    // The pitcher leans in from the upper right. Its lip hangs above and behind the place where the milk lands.
    const H=.32+v.height,reach=.26+.20*v.height,away=max(1-v.enter,v.leave),hx=-.574,hy=.819;
    const gx=cx+v.x*rx,gy=cy+v.y*ry;
    const px=gx-hx*reach*K+away*1.5*K,py=gy-hy*reach*K*w.flat-away*1.35*K; // Point under the lip.
    const zoom=1+.09*(v.height-.1),lx=px,ly=py-H*w.rise*K;
    gl.uniform4f(u.stream,lx-hx*.10*K,ly-hy*.10*K*mix(1,.5,w.rise),.115*K*mix(.5,1,clamp(v.wide/.12)),v.wide*K);
    gl.uniform1f(u.flow,v.flow);gl.uniform1f(u.pool,v.pool);gl.uniform1f(u.ring,v.ring);
    const up=H-.42;
    gl.uniform4f(u.pitcher,lx,ly,w.size*K*zoom,v.gone?-1:v.frame);
    gl.uniform4f(u.shadow,px+up*.99*K,py+up*.666*K*w.flat,w.shade*K*zoom,v.frame);
    gl.uniform4f(u.anchor,w.lip[0],w.lip[1],w.foot[0],w.foot[1]);gl.uniform1f(u.dark,.50*(1-.45*clamp((v.height-.3)/1.4)));
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  function frame(ms){
    raf=0;
    if(!alive||paused||document.hidden||lost)return false;
    const lively=drawing||twist||(own&&(own.shown||own.seen||own.flow||(own.cam>0&&own.cam<1)||own.cam===1));
    if(!over&&!lively&&last&&ms-last<40){raf=requestAnimationFrame(frame);return} // The idle light runs at 24 fps.
    const dt=last?min(.05,(ms-last)/1000):0;last=ms;clock+=dt;
    if((drawing||own?.close)&&dt){
      slow=dt>.03?slow+1:max(0,slow-1);
      if(slow>8&&quality>.45){quality*=.75;slow=0} // A slower phone draws the motion at a lower resolution.
    }
    if(twist||twistSpeed){
      twistSpeed+=(-twist*7-twistSpeed*1.9)*dt;twist+=twistSpeed*dt;
      if(Math.abs(twist)<.002&&Math.abs(twistSpeed)<.01)twist=twistSpeed=0;
    }
    if(own&&dt){pourOn(dt);own.watch?.(own)}
    if(over){
      if(drawing){t+=dt;if(t>=spec.end){drawing=false;const f=onDone;onDone=null;f?.()}}
      return !!lively;
    }
    size();
    if(drawing){
      t+=dt;
      if(t>=spec.end){drawing=false;size();paint();const f=onDone;onDone=null;f?.()}
      else paint(pose(t));
    }else paint();
    if(lively||(idle&&!reduce.matches&&ms<rested))raf=requestAnimationFrame(frame);
  }
  const wake=()=>{if(over){if(alive&&!paused)over.wake();return}if(alive&&!paused&&!raf&&!lost){last=0;raf=requestAnimationFrame(frame)}};
  document.addEventListener('visibilitychange',wake);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;canvas.hidden=true;const f=onDone;onDone=null;drawing=false;f?.()});
  return {
    get drawing(){return drawing},get time(){return t},get spec(){return spec},
    get beats(){return spec?.style?{start:.34,draw:spec.begin,lines:spec.drawn,end:spec.line}:null},
    // img is the finished picture. tools holds the plain coffee and the pitcher when the drink has a drawing.
    set(s,img,tools){
      cancelAnimationFrame(raf);raf=0;spec=measure(s);drawing=false;t=0;own=null;twist=twistSpeed=0;load(0,img);ready=!!(tools&&spec.style);
      if(ready){load(1,tools[0]);load(2,tools[1]);load(3,tools[2])}
      alive=true;size();
      if(over){last=0;over.wake();return}
      paint(ready&&!reduce.matches?pose(0):null);
    },
    // The full-screen page calls these two in its own frames.
    tick:ms=>frame(ms),
    paintOver(s=t){if(!alive||!spec||!(drawing||own||twist))return;over.painting=true;paint(drawing?pose(s):null);over.painting=false;gl.disable(gl.BLEND)},
    draw(done){if(!ready){done?.();return}t=0;own=null;drawing=true;onDone=done;last=0;wake()},
    rest(live=true){drawing=false;rested=performance.now()+45000; // The light then stays still and saves battery.
      onDone=null;idle=live;if(alive&&!lost){size();paint()}wake()},
    pause(on){paused=on;if(on){cancelAnimationFrame(raf);raf=0}else wake()},
    stop(){alive=false;drawing=false;onDone=null;cancelAnimationFrame(raf);raf=0},
    // A nudge to a drink without a drawing. It turns in the cup and comes back to rest.
    swirl(force){if(!spec?.cup||own||drawing)return;twistSpeed=max(-7,min(7,twistSpeed+force));rested=performance.now()+45000;wake()},
    // The guest takes the pitcher. Positions are in cup radii, y pointing down.
    get guest(){return own},
    get canGuest(){return !lost&&!!workshop()},
    take({zoom=1.9,size:big=.6,watch}={}){
      if(!ready||!workshop())return false;
      wipe();drawing=false;onDone=null;
      own={x:0,y:0,tx:0,ty:0,down:false,shown:false,seen:0,near:0,flow:0,milk:1,poured:0,tool:'milk',cam:own?.cam||0,close:true,zoom,size:big,watch,
        held:0,thin:false,tongue:0,since:0,press:0,turned:true,settle:0,leaf:1,swing:0,dx:0,dy:0,vx:0,vy:0,path:0,line:0};
      idle=true;rested=performance.now()+45000;wake();return own;
    },
    hand(x,y,down){
      if(!own)return;
      const r=Math.hypot(x,y),k=r>.9?.9/r:1,fresh=!own.shown||(down&&!own.down);
      own.tx=x*k;own.ty=y*k;own.shown=true;own.down=down;
      if(fresh){own.x=own.tx;own.y=own.ty;own.vx=own.vy=own.path=own.swing=own.dx=own.dy=own.line=own.tongue=own.press=0;own.turned=!own.poured}
      rested=performance.now()+45000;wake();
    },
    letGo(hide=true){if(own){own.down=false;if(hide)own.shown=false;wake()}},
    // The camera moves back and shows the whole cup with the guest's drawing.
    finish(){if(own){own.down=own.shown=false;own.close=false;wake()}},
    // How much milk lies at each place, as a small square picture, for the score.
    milkMap(){
      if(!own)return null;
      const read=new Float32Array(grid*grid*4);
      gl.bindFramebuffer(gl.FRAMEBUFFER,sim.now.fb);gl.readPixels(0,0,grid,grid,gl.RGBA,gl.FLOAT,read);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      return {grid,at:(i,j)=>read[(j*grid+i)*4+2]};
    },
    // A still for the share picture. It must be copied at once.
    still(px=1254){
      if(over)return over.still(px,own);
      const w=canvas.width,h=canvas.height;canvas.width=canvas.height=px;gl.viewport(0,0,px,px);
      const seen=own?.seen,cam=own?.cam;if(own){own.seen=0;own.cam=0}
      paint();const c=document.createElement('canvas');c.width=c.height=px;c.getContext('2d').drawImage(canvas,0,0);
      if(own){own.seen=seen;own.cam=cam}canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);paint();return c;
    },
    // For checks and stills.
    pourFor(dt,show=true){clock+=dt;pourOn(dt);if(show){size();paint()}},
    at(s,c=1.7){clock=c+s;size();paint(s>=spec.end||!ready?null:pose(s))}
  };
}
