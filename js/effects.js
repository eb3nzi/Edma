// Simulate the foam independently of the porcelain. Coordinates are in cup radii.
// An incompressible velocity field transports crema, coffee and individual bubbles.
function coffeeSurface(ctx){
  const {sin,cos,sqrt,min,max,exp,PI}=Math;
  const N=164,R=N*.5,area=N*N;
  const buf=()=>new Float32Array(area);
  let foam=buf(),scratch=buf(),last=buf();
  const vx=buf(),vy=buf(),r2=buf(),psi=buf(),shade=buf(),edge=buf();
  const clamp=(x,lo=0,hi=1)=>max(lo,min(hi,x));
  const smooth=x=>clamp(x)**2*(3-2*clamp(x));
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=N;
  const pen=sheet.getContext('2d'),frame=pen.createImageData(N,N),rgba=frame.data;
  const bubbles=[];
  let time=0,spin=0,seed=25,dark=false,ramp,stale=true,grit=1;
  let centerX,centerY,radiusX,radiusY;
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  // Colors sampled from the two coffees, with darker tones where the foam parts.
  const palettes={
    espresso:[[116,43,1],[165,62,1],[186,76,1],[207,96,2],[219,112,4],[228,124,9],[236,135,16],[243,149,31],[251,172,65]],
    americano:[[5,1,0],[8,2,0],[12,4,1],[15,6,1],[22,9,2],[38,17,5],[63,31,10],[107,57,20],[175,99,41]],
    drip:[[48,20,8],[78,38,18],[108,58,30],[137,80,45],[163,103,62],[186,125,79],[206,147,98],[223,170,120],[238,197,151]]
  };
  const grain=Float32Array.from({length:area},()=>rand()*.112-.056);
  function tintTable(colors){
    return Array.from({length:256},(_,i)=>{
      const t=i*7.999/255,ix=t|0;
      return colors[ix].map((e,j)=>e+(colors[ix+1][j]-e)*(t-ix));
    });
  }
  function sample(a,x,y){
    x=clamp(x,0,N-1.001);y=clamp(y,0,N-1.001);
    const i=x|0,j=y|0,k=i+j*N;
    const u=x-i,v=y-j;
    return (a[k]+(a[k+1]-a[k])*u)*(1-v)+(a[k+N]+(a[k+N+1]-a[k+N])*u)*v;
  }
  function init(id,x0,y0,rx,ry){
    dark=id==='americano';grit=id==='drip'?1.9:1; // Ground coffee floats in it.
    ramp=tintTable(palettes[id]);
    centerX=x0;centerY=y0;radiusX=rx;radiusY=ry;
    time=0;spin=.48;seed=25;stale=true;
    for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
      const x=(i+.5)/R-1,y=(j+.5)/R-1,d=x*x+y*y;
      r2[k]=d;
      const r=sqrt(d),a=Math.atan2(y,x);
      const wave=sin(a*2+7*r+x+1.26*sin(3.3*y-2.7*x));
      const strand=sin(a*3+12*r+2.5*cos(x*5+1.9*y)+.48*sin(20*y+6*x));
      foam[k]=.49+.235*wave+.108*strand+.046*sin(14*x+12*y+strand*4)+.22*(rand()-.5);
      edge[k]=smooth((.965-r)*6.5)*(dark?.84:grit>1?.96:.78);
      shade[k]=1-.24*smooth((-.78*x-.63*y-.48)*2.8)-.03*y;
      rgba[k*4+3]=Math.round(255*edge[k]);
    }
    bubbles.length=0;
    for(let i=0;i<(dark?370:grit>1?900:1550);i++){
      const a=rand()*PI*2,r=.946*sqrt(dark?.48+.52*rand():rand());
      bubbles.push({x:r*cos(a),y:r*sin(a),size:i<(dark?30:grit>1?0:78)?1.15+rand()**2*2.1:grit*(.31+rand()*.87),
        period:3+rand()*6,age:rand(),phase:rand()*6.28,bright:rand()>.7});
    }
  }
  function advance(dt,tx,ty,ux,uy){
    // The immersed spoon supplies angular momentum to the whole drink. Its
    // direction and velocity drive a pair of short-lived eddies around the bowl.
    const torque=clamp((tx*uy-ty*ux)*2.55,-1.75,1.75);
    spin+=(torque-spin)*(1-exp(-2.1*dt));
    const speed2=ux*ux+uy*uy;
    const inv=1/sqrt(1+speed2*.45);
    ux*=inv;uy*=inv;
    time+=dt;
    const a=time*.92,ca=cos(a),sa=sin(a),c2=cos(time*.63+.8),s2=sin(time*.63+.8);
    const speed=.12+.09*cos(time*.76)+spin*.77;
    const sx=.57*cos(time*1.14),sy=.51*sin(time*1.14),fx=.63*sin(time*.81),fy=-.55*cos(time*.81);
    const gx=.41*sin(time*.65+.4),gy=.37*cos(time*.9-.3);
    // A zero stream function on the rim prevents liquid leaving the cup.
    // Opposing local eddies keep adjacent tendrils from orbiting as a rigid disc.
    for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
      const d=r2[k];
      if(d>1)continue;
      const x=(i+.5)/R-1,y=(j+.5)/R-1;
      const ax=x-.34*ca,ay=y-.39*sa;
      const bx=x+.47*c2,by=y+.43*s2;
      const cx=x+.32*sa,cy=y-.58*ca;
      const f=1-d;
      let flow=speed*(.46+.38*f)+.098/(.18+ax*ax+ay*ay)
        -.052/(.11+bx*bx+by*by)+.032/(.074+cx*cx+cy*cy)
        -.012/(.041+(x+sx)**2+(y+sy)**2)+.014/(.043+(x+fx)**2+(y+fy)**2);
      const u=x-tx,v=y-ty;
      flow+=.235*(ux*v-uy*u)/(.071+u*u+v*v);
      psi[k]=flow*f*.5*min(1,f*2.4);
    }
    for(let j=1;j<N-1;j++)for(let i=1,k=j*N+1;i<N-1;i++,k++){
      if(r2[k]>.975)continue;
      const sx=(psi[k+N]-psi[k-N])*.5*R,sy=(psi[k-1]-psi[k+1])*.5*R;
      vx[k]=sx;vy[k]=sy;
    }
    // Midpoint backtrace followed by a limited MacCormack correction preserves
    // narrow swirls. Excess foam dissolves and fresh bubbles rise from below.
    const h=R*dt;
    for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
      if(r2[k]>.975)continue;
      const u=i-vx[k]*h*.5,v=j-vy[k]*h*.5;
      scratch[k]=sample(foam,i-h*sample(vx,u,v),j-h*sample(vy,u,v));
    }

    for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
      if(r2[k]>.975)continue;
      const x=(i+.5)/R-1,y=(j+.5)/R-1;
      const u=i+vx[k]*h*.5,v=j+vy[k]*h*.5;
      const back=sample(scratch,i+h*sample(vx,u,v),j+h*sample(vy,u,v));
      const ax=x-sx,ay=y-sy,bx=x-fx,by=y-fy;
      const dx=x-gx,dy=y-gy;
      const mottling=.022/(.017+ax*ax+ay*ay)-.026/(.021+bx*bx+by*by)
        +.017/(.012+dx*dx+dy*dy)-.017/(.012+(x+gx)**2+(y+gy)**2)
        +.39*sin(12*x+9*y+time)*sin(13*y+5*x-time*1.4);
      const contrast=(scratch[k]-.5);
      const reaction=contrast*(-.55-3.1*contrast*contrast);
      // Dense liquid wells up behind the spoon. Crema gathers at the sides.
      const wx=x-tx+.13*ux,wy=y-ty+.13*uy;
      const dist2=wx*wx+wy*wy, motion=min(1,speed2*2.9);
      const wake=motion*(.05/(.046+dist2)-.051/(.011+dist2));
      last[k]=clamp(scratch[k]+.47*(foam[k]-back)+dt*(mottling+reaction+wake),.025,.97);
    }
    const tmp=last;last=foam;foam=tmp;
    for(const p of bubbles){
      const i=(p.x+1)*R-.5,j=(p.y+1)*R-.5;
      const x=i+sample(vx,i,j)*h*.5,y=j+sample(vy,i,j)*h*.5;
      p.x+=sample(vx,x,y)*dt;p.y+=sample(vy,x,y)*dt;
      p.age+=dt/p.period;
      if(p.age>=1 || p.x*p.x+p.y*p.y>.93){
        p.age=0;
        const a=rand()*6.283,r=sqrt(rand())*.946;
        p.x=r*cos(a);p.y=r*sin(a);
      }
    }

  }
  function draw(dt,x,y,dx,dy){
    if(dt>0){advance(min(dt,.06),x/radiusX,y/radiusY,dx/radiusX,dy/radiusY);stale=true}
    if(stale)for(let k=0;k<area;k++){
      if(!edge[k])continue;
      const i=k*4,v=foam[k];
      const pigment=ramp[clamp(.016+v*.98)*255|0];
      const slope=clamp((foam[k+1]-foam[k-1])*.24+(foam[k+N]-foam[k-N])*.18,-.12,.16);
      const shine=shade[k]+slope+grain[k];
      rgba[i]=pigment[0]*shine;rgba[i+1]=pigment[1]*shine;rgba[i+2]=pigment[2]*shine;
    }
    if(stale)pen.putImageData(frame,0,0);
    stale=false;
    ctx.save();ctx.translate(centerX,centerY);ctx.scale(radiusX/205,radiusY/205);
    ctx.beginPath();ctx.arc(0,0,205,0,PI*2);ctx.clip();
    ctx.drawImage(sheet,-207,-207,414,414);
    for(const p of bubbles){
      const x=p.x*207,y=p.y*207,r=p.size*(.87+.13*sin(time*2+p.phase));
      const alpha=min(1,p.age*9,(1-p.age)*8)*clamp((.939-p.x*p.x-p.y*p.y)*9);
      if(r<1.16*grit){
        ctx.fillStyle=p.bright?(dark?'#b27539':grit>1?'#e6bd8c':'#ffd57c'):(dark?'#120500':grit>1?'#3f1c0a':'#5e1a01');ctx.globalAlpha=alpha*(dark?.39:grit>1?.46:.58);
        ctx.fillRect(x,y,r*1.6,r*1.48);
      }else{
        ctx.globalAlpha=alpha*.7;
        ctx.beginPath();ctx.arc(x,y,r,0,PI*2);ctx.fillStyle=dark?'#090200':'#501603';ctx.fill();
        ctx.globalAlpha=alpha*.92;
        ctx.beginPath();ctx.arc(x-r*.32,y-r*.32,r*.35,0,PI*2);ctx.fillStyle=dark?'#cc9051':'#ffdf87';ctx.fill();
      }
    }
    ctx.restore();
  }
  return {init,draw};
}
// Top-down table. Points are in the same reference space as the photographic set.
// above: extra room over the picture, in its pixels, for a page where the ice and the water fall from higher up.
function coffeeScene(canvas,reduce,above=0){
  const clamp01=x=>Math.max(0,Math.min(1,x));
  const ctx=canvas.getContext('2d');
  const crema=coffeeSurface(ctx);
  const resolution=Math.round(Math.min(1254, Math.max(720,innerWidth*(devicePixelRatio||1))));
  canvas.width=resolution;canvas.height=Math.round(resolution*(1254+above)/1254);
  ctx.scale(resolution/1254,resolution/1254);ctx.translate(0,above);
  const TAU=Math.PI*2, {cos,sin,exp,sqrt,atan2,hypot}=Math;
  let id,mode,cx,cy,rx,ry,request=0,previous=0,elapsed=0,live=false,paused=false;
  let angle=0,speed=0,boost=0,pressing=false,flakes=[],drops=[],ice=[];
  let x=0,y=0,dx=0,dy=0,targetX,targetY,grabX,grabY,lastX,lastY,moved=false,life=0;
  let baseAngle=2.55, automatic=0, bare=false;
  // Finishing touch for desserts. The grains land, then give way to the real photo.
  const cocoa=['#582104','#753110','#361409','#92481b'],crumbs=['#a8662c','#c98a45','#8a4c1c','#e0ad6b'],cinnamon=['#a4521a','#c06a26','#8a3f12','#d18436'],wafer=['#7a4323','#915932','#5e3118','#a96c40'];
  const toppings={caramelripple:[640,470,250,120,cocoa],raspberry:[640,470,250,120,cocoa],blackforest:[640,450,230,110,cocoa],crunchy:[620,560,230,230,cocoa],
    london:[640,560,230,150,cocoa],scoop:[610,430,230,95,crumbs],pecan:[620,470,230,150,crumbs],magicbar:[628,580,290,140,crumbs],kinder:[608,440,235,120,wafer,true],spanishhot:[640,325,175,72,cinnamon]};
  let topping=null,fade=0,home=null,grains=cocoa,chips=false;
  // Once the first grains have settled, the drink belongs to the guest.
  const handOver=()=>{if(topping&&mode==='cocoa'){topping=null;[cx,cy,rx,ry]=home;flakes=[];rest.clearRect(0,0,1254,1254)}};
  const settled=document.createElement('canvas');
  settled.width=settled.height=1254;
  const rest=settled.getContext('2d');
  // The place where each drink sits comes from the menu, so both engines share one set of measurements.
  // bare: the milk drawing stays clean until the guest adds cocoa.
  const setup=(key,effect,place,clean=false)=>{
    bare=clean;
    cancelAnimationFrame(request); request=0;
    live=false; pressing=false;
    ctx.clearRect(0,-above,1254,1254+above); rest.clearRect(0,0,1254,1254);
    elapsed=0;life=0;boost=0;automatic=0;angle=-.3;speed=0;flakes=[];drops=[];ice=[];dx=dy=0;
    id=key==='italian'?'americano':key;
    mode=effect;
    // Water goes into the filter, not onto the finished coffee below it.
    [cx,cy,rx,ry]=mode==='pour'&&places[key]?.bed||place||[627,610,300,220];
    // Italian coffee keeps its ring of crema, so only the dark center moves.
    if(key==='italian'){rx*=.74;ry*=.74}
    else if(mode==='stir'){rx*=.965;ry*=.965}
    x=0.38*rx;y=-0.12*ry;
    if(mode==='stir')crema.init(id,cx,cy,rx,ry);
    if(mode==='pour'){x=y=0;brew=fresh();bloom??=coffeeSurface(slurry);bloom.init('drip',cx-2,cy+2,rx*1.16,ry*1.36);kettle.src||='img/art/kettle.webp'}
    topping=toppings[key]||null;fade=0;home=[cx,cy,rx,ry];grains=topping?topping[4]:cocoa;chips=!!topping?.[5];
  };
  const gradient=(p0,p1,colors)=>{
    const g=ctx.createLinearGradient(...p0,...p1);
    colors.forEach(([stop,c])=>g.addColorStop(stop,c));return g;
  };
  function ellipse(c,x,y,rx,ry,color,a=0){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);c.fillStyle=color;c.fill();
  }
  function disk(){
    ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,0,0,TAU);ctx.clip();
  }
  function local(mx,my,scale=.94){
    const u=(mx-cx)/rx,v=(my-cy)/ry, r=Math.max(1,hypot(u,v)/scale);
    return [u*rx/r,v*ry/r];
  }
  function metallicBolt(offset){
    const shade=ctx.createRadialGradient(offset-2,-2,0,offset,0,5.5);
    [[0,'#fffbe8'],[.32,'#dbd1bc'],[.7,'#756654'],[.91,'#51402b'],[1,'#efdbb0']].forEach(s=>shade.addColorStop(...s));
    ellipse(ctx,offset,0,5.4,5.9,shade);
  }
  // A partially immersed steel spoon. Height controls the projected handle length,
  // the foreshortening of the fasteners and the displacement of the cast shadow.
  const handle=new Path2D('M98 -15 Q105 -19 118 -18 L338 -25 Q378 -27 378 0 Q378 27 338 25 L118 18 Q105 19 98 15Z');
  const stem=new Path2D('M-9 -16 Q18 -10 48 -11 L120 -16 125 16 48 11 Q18 10 -9 16Q-21 0 -9 -16Z');
  function spoon(theta,lift){
    const dark=id==='americano';
    const reach=x*cos(theta)+y*sin(theta);
    const len=Math.min(sqrt(1-lift*lift)*1.23,(512-reach)/378);
    ctx.save();
    ctx.translate(cx+x,cy+y);
    ctx.rotate(theta);
    ctx.scale(len,1);
    const cast=lift*76, sx=cos(.86-theta)*cast,sy=sin(.86-theta)*cast;
    ctx.save();
    ctx.transform(1+sx/380,sy/380,0,1,6*cos(.86-theta),6*sin(.86-theta));
    ctx.fillStyle='rgba(47,23,6,.215)';
    ctx.shadowColor='#32170691';ctx.shadowBlur=15*resolution/1254;
    ctx.fill(handle);ctx.fill(stem);
    ctx.restore();
    // Silver seen through a thin meniscus at the waterline.
    ellipse(ctx,-12,0,50,31,dark?'#0703008c':'#65290150');
    ctx.save();ctx.beginPath();ctx.ellipse(-7,0,30,24,0,0,TAU);ctx.clip();
    const bowl=ctx.createRadialGradient(-20,-3,9,-20,0,53);
    const reflection=dark?
      [[0,'#1006014a'],[.55,'#23140799'],[.71,'#1c130e'],[.85,'#82755c'],[.91,'#dbc8ac'],[1,'#403528']]:
      [[0,'#81380444'],[.55,'#99510d99'],[.71,'#542909'],[.85,'#cea575'],[.91,'#fff1d0'],[1,'#53402b']];
    reflection.forEach(s=>bowl.addColorStop(...s));
    ellipse(ctx,-29,0,54,32,bowl);
    ctx.restore();
    const metal=gradient([0,-16],[0,16],[[0,'#493522'],[.08,'#fffbef'],[.19,'#3c3028'],[.27,'#453628'],[.5,'#dcbf96'],[.63,'#eee8dd'],[.72,'#fffbef'],[.88,'#645648'],[1,'#c3b495']]);
    ctx.fillStyle=metal;ctx.fill(stem);
    ctx.save();ctx.clip(stem);
    ctx.fillStyle=gradient([0,0],[90,0],[[0,dark?'#0d0400e8':'#6a2900cc'],[.18,dark?'#43250f84':'#9f4c0784'],[.42,'#fff1bb1c'],[.83,'#ffffff17'],[1,'#fffbf29c']]);
    ctx.fillRect(-16,-25,160,50);
    ctx.restore();
    ctx.fillStyle='#4b392a';ctx.strokeStyle='#635342';ctx.lineWidth=2;ctx.stroke(handle);ctx.fill(handle);
    ctx.save();ctx.translate(-1,3);
    ctx.fillStyle=metal;ctx.strokeStyle='#958878';ctx.lineWidth=1;ctx.fill(handle);ctx.stroke(handle);
    ctx.translate(5,3);ctx.scale(.974,.91);
    const enamel=gradient([0,-23],[0,22],[[0,'#8c7353'],[.09,'#b8a589'],[.22,'#d9cab3'],[.52,'#f1e5d1'],[.79,'#fff9ee'],[.89,'#fffef4'],[1,'#dfccac']]);
    ctx.fillStyle=enamel;ctx.strokeStyle='#88705b';ctx.fill(handle);ctx.stroke(handle);
    ctx.save();ctx.clip(handle);
    ctx.fillStyle=gradient([114,0],[379,0],[[0,'#472d1257'],[.03,'#fffeea33'],[.12,'#fffdf200'],[.84,'#fffdf20f'],[.94,'#ffffff41'],[1,'#90745277']]);
    ctx.fillRect(95,-27,300,55);
    ctx.restore();
    metallicBolt(129);metallicBolt(339);
    ctx.restore();
    ctx.restore();
  }
  // After a while without a touch the steam thins out and the spoon comes to rest. The picture stays, the battery rests.
  let restAt=0,calm=1;
  const awake=()=>{restAt=performance.now()+40000};
  document.addEventListener('pointerdown',()=>{if(live){awake();wake()}},{passive:true});
  function coffee(dt){
    if(!pressing){
      const slow=reduce.matches?0:calm*(1.17+.36*cos(elapsed*.92)+.14*cos(elapsed*2.25));
      angle+=(slow+boost*3.15)*dt;
      targetX=rx*(.393+.046*cos(angle*1.6))*cos(angle);
      targetY=ry*(.393+.046*sin(angle*1.2))*sin(angle);
    }
    // Critically damped motion toward the grip, with a circular bowl constraint.
    const k=pressing?21:15;
    for(let j=0;j<4;j++){
      dx+=(k*k*(targetX-x)-2*k*dx)*dt/4;
      dy+=(k*k*(targetY-y)-2*k*dy)*dt/4;
      x+=dx*dt/4;y+=dy*dt/4;
    }
    const v=Math.min(1.65,hypot(dx,dy)/190);
    speed+=(v-speed)*(1-exp(-dt*8));
    crema.draw(dt,x,y,dx,dy);
    const dark=id==='americano';
    baseAngle=2.55-y*.0011+.032*sin(angle);
    ctx.save();disk();ctx.translate(cx+x,cy+y);
    const dip=ctx.createRadialGradient(0,0,3,0,0,68);
    dip.addColorStop(0,dark?'#080200dd':'#642502bd');
    dip.addColorStop(.56,dark?'#11060085':'#99420566');
    dip.addColorStop(1,dark?'#16080000':'#aa490000');
    ctx.fillStyle=dip;ctx.fillRect(-70,-70,140,140);
    // The meniscus catches light at the junction of metal and coffee.
    ctx.save();ctx.rotate(baseAngle);
    ctx.beginPath();ctx.ellipse(-8,0,33,23,0,.51,3.58);
    ctx.strokeStyle=dark?'#c884457a':'#ffd17e96';ctx.lineWidth=2.5;ctx.stroke();
    ctx.restore();
    const heading=atan2(dy,dx);
    for(let i=0;i<4;i++){
      const phase=(elapsed*.85+i/4)%1, radius=26+phase*88;
      ctx.strokeStyle=i%2?(dark?'#b5783d':'#f9b455'):(dark?'#341504':'#8b3701');
      ctx.globalAlpha=(1-phase)*Math.min(dark?.26:.4,speed*.37);
      ctx.lineWidth=3.1-phase*1.8;
      ctx.beginPath();
      ctx.ellipse(-phase*dx*.13,-phase*dy*.13,radius*.82,radius,heading,
        .88+.26*sin(i*4+elapsed*2),2.51+.52*cos(i*4+elapsed));
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(-phase*dx*.13,-phase*dy*.13,radius*.9,radius*.95,heading,
        4.3+.41*sin(i*2+elapsed),5.94+.43*sin(elapsed*2+i));
      ctx.stroke();
    }
    ctx.restore();
    spoon(baseAngle,.54+x*.00076);
  }
  // Cocoa granules fall under gravity and stay where they land.
  function dust(u,v,count,spread){
    for(let i=0;i<count;i++){
      const theta=Math.random()*TAU,r=Math.random()**.72*spread;
      const px=u+cos(theta)*r,py=v+sin(theta)*r*ry/rx;
      if((px/rx)**2+(py/ry)**2>.95)continue;
      flakes.push({x:cx+px,y:cy+py,height:30+Math.random()*150,v:240+Math.random()*350,r:chips?3+Math.random()**2*13:.9+Math.random()**2*4.1,
        color:grains[i%4],turn:Math.random()*TAU});
    }
  }
  // A crisp wafer flake: an uneven chip that tumbles on its way down and shows a lit edge.
  function chip(c,x,y,r,turn,color){
    const at=(k,l)=>[x+cos(turn+k)*r*l,y+sin(turn+k)*r*l*.66],[a,b,d,e]=[at(0,1),at(1.35,.78),at(2.9,.95),at(4.5,.62)];
    c.fillStyle=color;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.lineTo(...e);c.fill();
    c.strokeStyle='#ffdfb84d';c.lineWidth=1.1;c.beginPath();c.moveTo(...d);c.lineTo(...e);c.lineTo(...a);c.stroke();
  }
  function powder(dt){
    // Trace a cocoa heart, then let the guest take over.
    if(automatic && elapsed>.2){
      const border=Math.min(149,Math.ceil(95*(elapsed-.2)));
      for(;automatic<=border;automatic++){
        const a=TAU*automatic/149;
        const u=rx*.67*sin(a)**3;
        const v=ry*(.04-.044*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)));
        dust(u,v,5,16);
      }
      if(automatic>149)automatic=0;
    }
    for(const p of flakes){
      p.v+=2100*dt;p.height-=p.v*dt;
      if(p.height>0){
        ellipse(ctx,p.x+p.height*.4,p.y+p.height*.5,p.r,p.r,'#451c082b');
        if(chips)chip(ctx,p.x-p.height*.12,p.y-p.height,p.r*1.1,p.turn+p.height*.045,p.color);
        else ellipse(ctx,p.x-p.height*.12,p.y-p.height,p.r*1.2,p.r,p.color);
      }else{
        ellipse(rest,p.x+1,p.y+1,p.r*1.1,p.r*(chips?.7:1),'#65300744');
        if(chips)chip(rest,p.x,p.y,p.r,p.turn,p.color);
        else ellipse(rest,p.x,p.y,p.r,p.r*.87,p.color);
      }
    }
    flakes=flakes.filter(p=>p.height>0);
    if(topping){
      if(!flakes.length)fade+=dt;
      const a=1-Math.max(0,fade-.5)/1.3;
      if(a<=0){rest.clearRect(0,0,1254,1254);life=0;handOver();return}
      ctx.globalAlpha=a;ctx.drawImage(settled,0,0);ctx.globalAlpha=1;
    }else ctx.drawImage(settled,0,0);
  }
  // Top plane, refracted lower faces and fractures catch the window light separately.
  const iceTop=new Path2D('M-44 -27 Q-42 -41 -28 -42 L25 -48 Q39 -49 43 -34 L50 13 Q51 28 36 32 L-23 40 Q-37 41 -41 26Z');
  const iceSides=new Path2D('M-44 -27 L-41 26 Q-37 41 -23 40 L36 32 Q51 28 50 13 L46 38 Q45 50 30 53 L-16 61 Q-32 62 -38 49Z');
  function cube(p){
    ctx.save();ctx.translate(p.x,p.y-p.height);ctx.scale(1,.68);ctx.rotate(p.rot);
    ctx.fillStyle=gradient([-41,30],[48,45],[[0,'#53361674'],[.18,'#fffcf0c1'],[.27,'#60534454'],[.81,'#b68e553d'],[.91,'#fffdeaac'],[1,'#815b26a4']]);
    ctx.strokeStyle='#fffcde88';ctx.lineWidth=2;ctx.fill(iceSides);ctx.stroke(iceSides);
    ctx.fillStyle=gradient([-45,-18],[48,25],[[0,'#fffef3d1'],[.15,'#e4fff987'],[.25,'#84684255'],[.43,'#fff4db12'],[.65,'#fcfaee8c'],[.85,'#6a543349'],[1,'#fff9edb7']]);
    ctx.fill(iceTop);ctx.strokeStyle='#fffdf2bf';ctx.lineWidth=3;ctx.stroke(iceTop);
    ctx.clip(iceTop);
    ctx.fillStyle='#fffdf838';
    ctx.fill(new Path2D('M-46 23L-32 -19 23 -39 41 -11 21 -26 -7 -7 -20 37 -22 2Z M36 14L14 26 42 -12Z'));
    ctx.strokeStyle='#fffef5bf';ctx.lineWidth=3;
    ctx.stroke(new Path2D('M-36 14L-30 -19 -19 -26 -9 -27 M-16 33L25 25 32 19 M27 -37L34 -31 36 -12'));
    ctx.strokeStyle='#fffef56e';ctx.lineWidth=1.2;
    ctx.stroke(new Path2D('M-19 -26L-4 1 17 21 M-4 1L16 -10 23 -29 M-1 -17L6 -5'));
    ellipse(ctx,-17,-6,2.4,3,'#fffcefba');ellipse(ctx,9,12,4,3,'#fffbdd7c');
    ctx.restore();
  }
  function dropIce(u,v){
    ice.push({x:cx+u,y:cy+v,height:235+above*.9,v:5,rot:Math.random(),age:0});
    if(ice.length>4)ice.shift();
  }
  function cold(dt){
    for(const p of ice){
      p.v+=3600*dt;p.height-=p.v*dt;
      if(p.height<=0 && !p.hit){p.hit=true;p.age=0;splash(p.x,p.y)}
      if(p.hit){
        p.age+=dt;
        p.height=15*sin(p.age*19)*exp(-p.age*3)-5;
        p.rot+=dt*.25;
      }else p.rot+=dt*2.4;
      ctx.save();ctx.globalAlpha=p.hit?.78*Math.max(0,1-(p.age-1.5)/.9):.95;
      if(p.hit){
        disk();
        for(let n=0;n<3;n++){
          const age=p.age-n*.11;
          if(age<=0||age>=1.2)continue;
          ctx.lineWidth=4-age*2;
          ctx.strokeStyle='rgba(255,248,221,'+(.67-age*.55)+')';
          ctx.beginPath();ctx.ellipse(p.x,p.y,43+age*158,26+age*79,0,0,TAU);ctx.stroke();
        }
      }
      cube(p);ctx.restore();
    }
    ice=ice.filter(p=>p.age<2.4);
  }
  function splash(x,y){
    for(let j=0;j<27;j++){
      let a=Math.random()*TAU,v=Math.random()*225;
      drops.push({x,y,dx:cos(a)*v,dy:sin(a)*v*.4,z:0,v:100+Math.random()*435,r:1.5+Math.random()*6});
    }
  }
  function water(dt){
    drops.forEach(p=>{
      p.x+=p.dx*dt;p.y+=p.dy*dt;p.v-=1900*dt;p.z+=p.v*dt;
      ellipse(ctx,p.x,p.y-p.z,p.r,p.r*1.25,'#f8f2da88');
      ellipse(ctx,p.x-p.r*.27,p.y-p.z-p.r*.46,p.r*.44,p.r*.48,'#fffcea');
    });drops=drops.filter(p=>p.z>=0);
  }
  /* Pour over. The kettle circles above the filter, the ground coffee swells under the water, and the coffee runs out below into the jug.
     Measured on the photo of the drip coffee: the outlet of the cone, the surface in the jug and the mark on its glass. */
  const outlet=[621,607],surface=832,behindMark=new Path2D('M0 0H1254V1254H0ZM587 757H661L624 824Z');
  // One picture: the neck of the kettle, with its tip at [25, 69], and under it the exact outline of the ground coffee, [404, 180] on the photo.
  const kettle=new Image(),neck=[665,182],grounds=[404,180,452,164],dish=document.createElement('canvas');
  [dish.width,dish.height]=grounds.slice(2);
  const slurry=dish.getContext('2d');let bloom=null;
  const HIGH=168,V0=420,G=9800,FALL=(sqrt(V0*V0+2*G*HIGH)-V0)/G; // The water needs FALL seconds from the kettle to the bed.
  const fresh=()=>({start:-1,hand:false,until:0,here:0,tilt:1,on:-1,off:-1,flow:false,level:0,through:0,wait:0,painted:false,next:0,past:[],foam:[],drops:[],rings:[]});
  let brew=fresh();
  // The barista's hand: from the middle outward and back, three calm turns.
  const circle=t=>{const p=clamp01((t-.8)/5),r=.58*sin(p*Math.PI)**.85,a=-1.9+p*TAU*3;return [rx*r*cos(a),ry*r*sin(a)]};
  function pour(dt){
    const b=brew,t=elapsed-b.start;
    if(!kettle.complete&&elapsed<2.5&&!b.hand){b.start+=dt;life=.2;return} // The first pour waits for the kettle.
    const alone=!b.hand&&b.start>=0&&t<5.95,wanted=pressing||elapsed<b.until||alone&&t>.5;
    const near=pressing||elapsed<b.until+.4||!b.hand&&b.start>=0&&t<6.3;
    b.here=clamp01(b.here+(near?dt/(b.hand?.4:.6):-dt/.75));
    if(wanted&&b.here>.8&&!b.flow){b.flow=true;b.on=elapsed}
    if(!wanted&&b.flow){b.flow=false;b.off=elapsed}
    b.tilt+=((b.flow?0:1)-b.tilt)*(1-exp(-dt*7));
    // The hand has some weight, so it never jerks.
    if(!b.hand)[targetX,targetY]=circle(t);
    const k=pressing?15:19;
    for(let j=0;j<4;j++){
      dx+=(k*k*(targetX-x)-2*k*dx)*dt/4;dy+=(k*k*(targetY-y)-2*k*dy)*dt/4;
      x+=dx*dt/4;y+=dy*dt/4;
    }
    b.past.push([elapsed,x,y,dx,dy]);while(b.past.length>2&&b.past[1][0]<elapsed-FALL)b.past.shift();
    // Every drop keeps the place and the speed it had when it left the kettle, which bends the stream the way water bends.
    const was=s=>{let i=b.past.length-1;while(i>0&&b.past[i][0]>s)i--;const p=b.past[i],q=b.past[i+1]||p,m=q===p?0:clamp01((s-p[0])/(q[0]-p[0]));return p.map((v,j)=>v+(q[j]-v)*m)};
    const from=b.flow?0:elapsed-b.off,to=b.on<0?-1:Math.min(FALL,elapsed-b.on),stream=[];
    if(to>from)for(let i=0;i<=20;i++){
      const age=from+(to-from)*i/20,s=elapsed-age,[,u,v,du,dv]=was(s);
      stream.push([cx+u+du*age*.9,cy+v+dv*age*.9-HIGH+V0*age+G*age*age/2,8.4*(V0/(V0+G*age))**.29*(1+.07*sin(s*70)+.05*sin(s*113+2)),s]);
    }
    if(b.flow&&stream.length&&!kettle.naturalWidth)stream.unshift([stream[0][0],-above-9,8.4,elapsed]); // Without its picture the water comes from above.
    const lands=to>=FALL&&from<FALL,end=stream.at(-1);
    b.level=clamp01(b.level+(lands?(1-b.level)*.95:-.27)*dt);
    b.through+=((b.level>.1?b.level:0)-b.through)*(1-exp(-dt*1.15));
    if(b.level>0&&kettle.naturalWidth)bed(dt,lands?end:null);
    ctx.save();ctx.clip(behindMark,'evenodd');runOut(dt);ctx.restore();
    if(stream.length)falling(stream,lands);
    if(b.here>0&&kettle.naturalWidth){
      const away=(1-b.here)**3;
      ctx.save();ctx.globalAlpha=Math.min(1,b.here*6);
      ctx.translate(cx+x+away*280,cy+y-HIGH-away*170-b.tilt*7);ctx.rotate(b.tilt*.075+away*.2);
      ctx.drawImage(kettle,0,0,...neck,-25,-69,...neck);ctx.restore();
    }
    if(b.here||b.level||b.through>.015||b.drops.length||b.rings.length)life=.2;
  }
  // A low wave: the side toward the window is light, the other side is dark.
  function ripple(c,x,y,a,b,seen,light,dark){
    c.globalAlpha=seen;
    c.strokeStyle=dark;c.beginPath();c.ellipse(x+.8,y+1.4,a,b,0,-.5,2.3);c.stroke();
    c.strokeStyle=light;c.beginPath();c.ellipse(x,y,a,b,0,2.5,5.5);c.stroke();
    c.beginPath();c.ellipse(x-.5,y-.9,a,b,0,.1,1.7);c.stroke();
  }
  // The coffee bed. The water lifts the grounds into a turning foam, and the foam sinks again once the water has run through.
  function bed(dt,land){
    brew.wait+=dt;
    if(brew.wait>.03||!brew.painted){swell(brew.wait,land);brew.wait=0;brew.painted=true} // Half as often as the water above it.
    ctx.globalAlpha=Math.min(1,brew.level*2.6);ctx.drawImage(dish,grounds[0],grounds[1]);ctx.globalAlpha=1;
  }
  function swell(dt,land){
    const b=brew,c=slurry,up=b.level,size=.95+.05*up,middle=cy+5-7*up;
    c.clearRect(0,0,dish.width,dish.height);
    c.save();c.translate(-grounds[0],-grounds[1]);
    c.save();c.translate(cx,middle);c.scale(size,size);c.translate(-cx,-cy);
    bloom.draw(dt,land?land[0]-cx:0,land?land[1]-cy:0,land?dx*.5:0,land?dy*.5:0);
    c.restore();
    if(land&&b.foam.length<64&&Math.random()<dt*46){
      const near=Math.random()<.7,u=(near?(land[0]-cx)/rx:0)+(Math.random()-.5)*(near?.36:1.6),v=(near?(land[1]-cy)/ry:0)+(Math.random()-.5)*(near?.5:1.6);
      if(u*u+v*v<.8)b.foam.push({a:atan2(v,u),r:hypot(u,v),size:1.5+Math.random()**3*5,age:0,life:.5+Math.random()*2.4});
    }
    for(const p of b.foam){
      p.age+=dt;p.a+=dt*(land?1.25:.35)*(1.15-p.r);
      const s=p.size*Math.min(1,p.age*5),px=cx+rx*p.r*cos(p.a),py=middle+ry*p.r*sin(p.a);
      c.globalAlpha=Math.min(.9,(p.life-p.age)*9);
      ellipse(c,px+s*.1,py+s*.14,s,s*.84,'#5a2f1580');ellipse(c,px,py,s*.92,s*.78,'#d3a26f');ellipse(c,px+s*.1,py+s*.12,s*.66,s*.52,'#a56c3f');
      ellipse(c,px-s*.3,py-s*.28,s*.24,s*.18,'#fff1d8');
    }
    b.foam=b.foam.filter(p=>p.age<p.life);
    if(land){
      const [lx,ly]=land;
      for(let j=0;j<3;j++){const p=(elapsed*1.25+j/3)%1;c.lineWidth=3.4-2*p;ripple(c,lx,ly,14+p*92,4.5+p*29,(1-p)*Math.min(1,p*6)*.42,'#ffe3b8','#3a1a0a')}
      // The water digs a small dark hollow and whips up fine bubbles around it.
      c.save();c.globalAlpha=1;c.translate(lx,ly);c.scale(1,.36);
      const hollow=c.createRadialGradient(0,0,3,0,0,36);hollow.addColorStop(0,'#2b1005c4');hollow.addColorStop(.45,'#4a221088');hollow.addColorStop(1,'#6b381c00');
      c.fillStyle=hollow;c.fillRect(-36,-36,72,72);c.restore();
      const beat=elapsed*22|0;
      for(let j=0;j<18;j++){
        const a=j*2.399+beat*1.31,q=.5+.5*sin(j*12.9+beat*4.7),s=1.1+1.5*(.5+.5*sin(j*7.3+beat*2.1));
        c.globalAlpha=.85-.4*q;ellipse(c,lx+cos(a)*(9+17*q),ly+1+sin(a)*(3.4+6*q),s,s*.8,j%3?'#f6e0bd':'#c4905c');
      }
    }
    // Only where there is ground coffee in the photo.
    c.globalAlpha=1;c.globalCompositeOperation='destination-in';c.drawImage(kettle,0,neck[1],grounds[2],grounds[3],...grounds);
    c.restore();
  }
  // Below the cone: first single drops, then a thread, and single drops again at the end.
  function runOut(dt){
    const b=brew,[px,py]=outlet,thread=clamp01((b.through-.4)/.25);
    b.next-=dt;
    if(b.through>.05&&b.next<=0){b.next=.12+(1-b.through)**4;b.drops.push({y:py,v:70})}
    if(thread){
      ctx.globalAlpha=thread;ctx.beginPath();ctx.moveTo(px,py);
      for(let y=py+25;y<=surface;y+=25)ctx.lineTo(px+sin(elapsed*11-y*.045)*.7*(y-py)/225,y);
      // The thick rim of the jug and its misted glass stand in front of it.
      ctx.strokeStyle=gradient([0,py],[0,surface],[[0,'#33150ae6'],[.035,'#33150ae6'],[.05,'#33150a50'],[.165,'#33150a50'],[.18,'#5d3018b8'],[.6,'#552a14c8'],[1,'#2a0f06c8']]);
      ctx.lineWidth=1.7+1.3*b.through;ctx.stroke();ctx.globalAlpha=1;
    }
    for(const p of b.drops){
      p.v+=5200*dt;p.y+=p.v*dt;
      if(p.y>=surface){b.rings.push({age:0});continue}
      ctx.globalAlpha=(1-thread)*(p.y>614&&p.y<647?.35:.88);
      ellipse(ctx,px,p.y,2.7,3+p.v*.0032,'#40200f');ellipse(ctx,px-.9,p.y-1,.8,1.5,'#d79a5c');
    }
    b.drops=b.drops.filter(p=>p.y<surface);
    for(const p of b.rings){
      p.age+=dt;const q=p.age/1.15;if(q>=1)continue;
      ctx.lineWidth=2.4-1.4*q;ripple(ctx,px,surface,4+q*88,1.3+q*22,(1-q)**2*.42,'#efcb9a','#160802');
    }
    b.rings=b.rings.filter(p=>p.age<1.15);ctx.globalAlpha=1;
  }
  // Clear water: its edges bend the light and turn darker, the side of the window shines.
  function falling(stream,lands){
    const ribbon=(shift,half,paint,beat=0)=>{
      const h=p=>p[2]*half*(1+beat*sin(p[3]*97));
      ctx.beginPath();stream.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0]+p[2]*shift-h(p),p[1]));
      for(let i=stream.length;i--;){const p=stream[i];ctx.lineTo(p[0]+p[2]*shift+h(p),p[1])}
      ctx.closePath();ctx.fillStyle=paint;ctx.fill();
    };
    const tone=gradient([0,cy-HIGH],[0,cy+ry*.6],[[0,'#c4aa88b8'],[.5,'#c9b092b0'],[.72,'#a3754e9c'],[1,'#8f5d3896']]);
    ribbon(0,1,tone);
    if(!lands){const p=stream.at(-1);ellipse(ctx,p[0],p[1],p[2]*1.12,p[2]*1.7,tone)}
    ribbon(-.88,.12,'#7a55347a');ribbon(.86,.15,'#5f3d2396');
    ribbon(-.34,.25,'#fffdf7f0',.35);ribbon(.36,.10,'#fff6e59c',.5);
  }
  // Diffuse vapor rises above the drink and dissipates at the rim.
  const vapor=document.createElement('canvas');
  vapor.width=vapor.height=64;
  const haze=vapor.getContext('2d'),falloff=haze.createRadialGradient(32,32,0,32,32,32);
  falloff.addColorStop(0,'#fff8e6');falloff.addColorStop(.47,'#fff8e676');falloff.addColorStop(1,'#fff8e600');
  haze.fillStyle=falloff;haze.fillRect(0,0,64,64);
  function steam(){
    if(reduce.matches)return;
    ctx.save();
    for(let i=0;i<4;i++){
      const t=(elapsed*.205+i/4)%1;
      for(let j=0;j<18;j++){
        const z=j/17,phase=(t+z*.36)*8+i*2.3;
        const w=22+z*11+t*29;
        const x=cx+cos(i*17)*rx*.41+sin(phase*1.6)*26+sin(phase*.7)*21;
        const y=cy+ry*.24-t*268-z*154;
        ctx.globalAlpha=sin(t*Math.PI)*sin(z*Math.PI)*.023*calm*(1+brew.level);
        ctx.drawImage(vapor,x-w,y-1.23*w,w*2,w*2.46);
      }
    }
    ctx.restore();
  }
  function frame(ms){
    request=0;
    if(!live||paused||document.hidden)return;
    // Limit the two fluid simulations to 30 Hz, and the pour to 60 Hz, on high-refresh phones.
    if(previous&&ms-previous<({stir:30,pour:12}[mode]||0)){request=requestAnimationFrame(frame);return}
    const dt=previous?Math.min(.045,(ms-previous)/1000):0;
    calm=clamp01((restAt-ms)/3500);
    previous=ms;elapsed+=dt;life=Math.max(0,life-dt);boost*=exp(-dt*2.3);
    ctx.clearRect(0,-above,1254,1254+above);
    if(mode==='stir')coffee(dt);
    if(mode==='cocoa'||mode==='topping')powder(dt);
    if(mode==='ice')cold(dt);
    if(mode==='pour')pour(dt);
    if(drops.length)water(dt);
    const hot=!above&&['cocoa','pour','stir','steam'].includes(mode); // The full-screen pages make their own steam.
    if(hot)steam();
    if((hot&&calm>0&&!reduce.matches)||pressing||life||flakes.length||ice.length||drops.length)request=requestAnimationFrame(frame);
  }
  function wake(){
    if(live&&!paused&&!request){previous=0;request=requestAnimationFrame(frame)}
  }
  function impulse(){
    handOver();awake();
    boost=1;life=2.5;
    if(mode==='ice')dropIce(0,0);
    if(mode==='pour'&&(brew.hand||brew.start<0||elapsed-brew.start>6)){brew.hand=false;brew.start=elapsed}
    if(mode==='cocoa')dust(0,0,220,rx*.81);
    wake();
  }
  function start(){
    live=true;previous=0;awake();
    if(!reduce.matches){
      if(topping){[cx,cy,rx,ry]=topping;life=3;dust(0,0,chips?130:300,rx*.9)}
      if(mode==='cocoa'&&!bare&&!topping)dust(-rx*.49,-ry*.43,160,rx*.35);
      else if(['ice','pour'].includes(mode))impulse();
    }
    wake();
  }
  // Where a finger leads the drink. Water follows it from anywhere on the picture, but always lands inside the filter.
  function aim(mx,my){
    if(mode!=='pour')return local(mx,my,mode==='ice'?.56:.94);
    const v=Math.max(-.42,Math.min(.42,(my-cy)/ry)),w=sqrt(.42-v*v);
    return [Math.max(-w,Math.min(w,(mx-cx)/rx))*rx,v*ry];
  }
  function press(mx,my){
    if(!live)return;
    awake();handOver();automatic=0;pressing=true;moved=false;life=2.5;
    lastX=mx;lastY=my;
    [targetX,targetY]=aim(mx,my);
    if(mode==='pour'){brew.hand=true;brew.until=elapsed+1.2}
    if(mode==='stir'){
      const onGrip=hypot(mx-cx,my-cy)>rx;
      grabX=onGrip?mx-cx-x:0;grabY=onGrip?my-cy-y:0;
      [targetX,targetY]=local(mx-grabX,my-grabY,.71);
    }
    if(mode==='cocoa')dust(targetX,targetY,64,35);
    if(mode==='ice')dropIce(targetX,targetY);
    wake();
  }
  function move(mx,my){
    if(!pressing)return;
    if(hypot(mx-lastX,my-lastY)>2)moved=true;
    lastX=mx;lastY=my;
    if(mode==='stir'){
      [targetX,targetY]=local(mx-grabX,my-grabY,.71);
      angle=atan2(targetY,targetX);
    }else{
      const [u,v]=aim(mx,my);
      if(mode==='cocoa'){
        const count=Math.min(18,Math.ceil(hypot(targetX-u,targetY-v)/7));
        for(let j=1;j<=count;j++)dust(targetX+(u-targetX)*j/count,targetY+(v-targetY)*j/count,11,18);
      }
      targetX=u;targetY=v;
    }
  }
  function release(){
    pressing=false;awake();
    if(mode==='stir'){boost=moved?.5:1.45;angle=atan2(y,x)}
    if(mode==='pour')brew.until=Math.max(brew.until,elapsed+.12);
    wake();
  }
  document.addEventListener('visibilitychange',wake);
  reduce.addEventListener('change',wake);
  function pause(on){
    paused=on;
    if(on){cancelAnimationFrame(request);request=0}
    else wake();
  }
  function clear(){
    automatic=0;flakes=[];rest.clearRect(0,0,1254,1254);wake();
  }
  // Leave the glass to the pour.
  function halt(){
    live=false;pressing=false;cancelAnimationFrame(request);request=0;
    automatic=0;flakes=[];drops=[];ice=[];life=0;brew=fresh();
    rest.clearRect(0,0,1254,1254);ctx.clearRect(0,-above,1254,1254+above);
  }
  return {setup,start,halt,impulse,press,move,release,clear,pause,get effect(){return mode},get middle(){return [cx,cy]}};
}
