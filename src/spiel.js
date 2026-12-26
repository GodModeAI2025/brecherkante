import * as T from 'three';
import {PI,TAU,sin,cos,abs,min,max,sqrt,pow,floor,round,exp,atan2,hypot,clamp,mix,smooth,damp,wrap,vec,scene,camera,renderer,state,random,run,finish,stats,$,setText,axes,held,flash,impact,moment,view,sound,ambience,load,store,meter} from './engine.js';
import {group,mesh,mat,loft,unlit,instances,grid,paint,noiseMap,clouds,world,motes,glow,shade} from './art.js';
import {race} from './rennen.js';
import {person} from './people.js';

let distance,speed,height,climb,turn,gap,air,flight,spin,bonus,jumps,wiped,wake,foamTimer,best;
const r=random(321);
const board=group(),rider=person(board,{shirt:0xff4720,pants:0x182439,skin:0xae582f,shoes:0xc07450,shorts:true});
const deck=loft(board,mat(0xffdf46),[[-1.16,0],[-1.05,.14,.045,0,-.04],[-.65,.263,.052],[0,.305,.06],[.64,.25,.048,0,-.028],[1.12,.105,.032,0,-.09],[1.33,0,0,0,-.2]],16);
deck.rotation.z=-PI/2;deck.rotation.x=PI/2;
deck.rotation.order='XZY';
const outline=deck.clone();board.add(outline);outline.scale.set(.93,.94,.87);outline.material=mat(0xfffbe6);outline.position.y=.024;

const nx=202,ny=96;
const ocean=grid(nx,ny,(u,v)=>[u,0,-v]);
const waveColor=new T.BufferAttribute(new Float32Array((nx+1)*(ny+1)*3),3);
ocean.setAttribute('surf',waveColor);
const texture=noiseMap();texture.colorSpace=T.NoColorSpace;
const water=new T.ShaderMaterial({
  uniforms:{clock:{value:0},travel:{value:0},noise:{value:texture}},side:T.DoubleSide,
  vertexShader:`
    attribute vec3 surf;
    varying vec3 vS,vP,vN;
    void main(){
      vP=position;vS=surf;vN=normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    uniform sampler2D noise;
    uniform float clock, travel;
    varying vec3 vS,vP,vN;
    float n(vec2 p){return texture2D(noise,p).r;}
    void main(){
      float f=vS.x, broken=vS.y, hill=vS.z;
      vec2 uv=vec2(vP.x+travel,f*24.-vP.z*.7);
      float a=n(uv*vec2(.024,.043)+vec2(-.18,.21)*clock);
      float b=n(uv*vec2(.08,.14)+a*.14-vec2(clock*.05,clock*.13));
      float rip=n(uv*vec2(.028,.22)+b*.15+clock*.12);
      float salt=n(uv*.3+a*.35+clock*.1);
      vec3 normal=normalize(vN)*(gl_FrontFacing?1.:-1.);
      vec3 eye=normalize(cameraPosition-vP);
      vec3 N=normalize(normal+vec3(b-.5,rip-.5,a-.5)*.24);
      float spec=pow(max(0.,dot(reflect(-eye,N),normalize(vec3(.12,.38,-1.)))),78.);
      float fr=pow(1.-clamp(dot(N,eye),0.,1.),3.);
      float fil=n(vec2(uv.x*.34+.13*uv.y+sin(uv.y*.37+clock)*.28+b*.24,uv.y*.035-.09*clock));
      float wall=smoothstep(.04,.77,f+(.55-a)*.16)*hill;
      vec3 sea=mix(vec3(.004,.033,.115),vec3(.006,.164,.283),smoothstep(.2,.87,a*.65+rip*.35));
      vec3 color=mix(sea,vec3(.005,.365,.424),wall);
      float light=smoothstep(.41,1.,f+.17*(a-.5)+.055*(b-.5))*hill;
      color+=vec3(.09,.69,.34)*pow(light,1.8)*(.57+.87*fil);
      float caustic=1.-smoothstep(.0,.104,abs(fil+.28*rip-.74));
      color*=.35+.55*a+.46*b+.23*fil;
      color+=vec3(.01,.13,.11)*wall*caustic;
      color*=1.-.7*broken*smoothstep(0.,.4,f);
      color=mix(color,vec3(.19,.57,.84),fr*.55)+spec*.92;
      float crest=hill*smoothstep(.865,1.004,f+(b-.5)*.24+(salt-.5)*.17);
      float bank=broken*smoothstep(-.39,.31,f+(b-.5)*.64);
      float foam=smoothstep(.72,.93,salt*.42+rip*.58);
      float white=clamp(crest+bank*(.22+1.1*smoothstep(.24,.86,a*.35+b*.29+salt*.17+fil*.19+f*.14))+foam,0.,1.);
      color=mix(color,vec3(.77,.94,1.)*(.07+a*.43+b*.34+salt*.61+.6*max(0.,N.y)),white);
      color+=vec3(.34,.88,.71)*pow(light,4.)*max(0.,1.-abs(vP.x)*.052)*(.68+b*.61);
      color=mix(color,vec3(.45,.71,.96),smoothstep(68.,171.,length(cameraPosition-vP)));
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
});
const oceanMesh=mesh(scene,ocean,water,0,0,0,false);oceanMesh.frustumCulled=false;
const curtain=motes(scene,3300,0xeaffff,2.1,{opacity:.51});
const flecks=motes(scene,3050,0xffffff,.29,{opacity:.91});
const beads=Float32Array.from({length:6*3300},()=>r());
const wakeBody=grid(2,175,()=>[0,0,0]);
const ribbon=mesh(scene,wakeBody,unlit(0xfaffff,{side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.91,map:paint(128,512,(c,w,h)=>{
  for(let i=0;i<1900;i++){
    c.fillStyle='rgba(255,255,255,'+r(.1,.77)+')';
    c.beginPath();c.ellipse(r(0,w),r(0,h),r(1,8),r(1,33),0,0,TAU);c.fill();
  }
  c.globalCompositeOperation='destination-in';
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff0');g.addColorStop(1,'#fff');
  c.fillStyle=g;c.fillRect(0,0,w,h);
})}),0,0,0,false);
ribbon.frustumCulled=false;

function profile(x,t){
  const q=x+distance;
  const hill=(1-smooth(11,84,x+sin(t*.72)*5))*(.953+.047*cos(.082*q));
  const lip=(23.8+.51*sin(q*.22+t))*hill+sin(.39*q-t*1.1)*.5+sin(q*.79+t*2)*.24;
  const fall=smooth(-4,14,-gap-x+1.7*sin(x*.63+t*2)+.81*sin(t*3+x*1.23));
  return {hill,lip,fall,q};
}
function sample(s,f,t){
  const {hill,lip,fall,q}=s;
  const u=clamp(f),gate=smooth(.41,1,u);
  const a=1.47*u+gate*fall*1.25;
  const y=lip*sin(a)*((.985-.51*fall)*smooth(-.02,.185,u))+(.36*sin(.23*q+f*10-t*2)+.18*sin(q*.42-f*23+t*3)+.069*sin(.87*q+42*f+6*t))*(.8+fall)+fall*(.8*sin(q+8*f-t*3)+.34*sin(q*2.7-f*15+t*2));
  const z=hill*(12.5*(1-u)**3-4*sin(PI*u)+gate**1.95*(4+14*fall))+max(0,-f)*46-(1-hill)*f*93;
  return [y,z];
}
function surface(t){
  const p=ocean.attributes.position;
  for(let i=0;i<=nx;i++){
    const u=i/nx*2-1;
    const x=u*(35+146*u*u);
    const s=profile(x,t);
    for(let j=0;j<=ny;j++){
      const n=j*(nx+1)+i,f=j<22?(j-22)*.055:1-(1-(j-22)/(ny-22))**1.25;
      const [y,z]=sample(s,f,t);
      p.setXYZ(n,x+13*s.fall*(1-s.fall)*clamp(f)**2,y,z);waveColor.setXYZ(n,f,s.fall,s.hill);
    }
  }
  p.needsUpdate=waveColor.needsUpdate=true;ocean.computeVertexNormals();
  water.uniforms.clock.value=t;water.uniforms.travel.value=distance;
  curtain.update((p,i)=>{
    const a=6*i,age=wrap(beads[a]+t*(.82+beads[a+5]*.38),1);
    const left=i<2600;
    const x=left?-gap-32*beads[a+1]**1.25+age*1.6:-gap+beads[a+1]*37;
    const s=profile(x,t),[y,z]=sample(s,1,t);
    const d=beads[a+2],h=beads[a+3],lip=smooth(0,.35,s.hill);
    const front=i<1100;
    const rx=front?x+age*2:x+3*s.fall;
    p.setXYZ(i,rx,front?1+h*(1-age)*9:y+(age*4*(1-age)*(left?5:1.9)*h-age*(left?6:1)+beads[a+4]*1.3)*lip,
      front?10+10*d+age*6:z+(d-.5)*(left?9:2)+age*3);
  });
  const surfer=profile(0,t),[y,z]=sample(surfer,height,t);
  flecks.update((p,i)=>{
    const a=6*i,l=wrap(beads[a]*4+t*(.81+beads[a+1]),1);
    if(i>2299){
      const x=-gap+beads[a+2]*32-4,s=profile(x,t),[y,z]=sample(s,1,t);
      p.setXYZ(i,x-l*1.1,y+.14+l*(1-l)*2.6*beads[a+3],z+l*beads[a+5]*2);
    }else if(i<1100){
      const x=-gap+(beads[a+2]-.5)*27,s=profile(x,t),[y,z]=sample(s,1,t);
      p.setXYZ(i,x,y+l*(1-l)*14*beads[a+3],z+l*beads[a+5]*6);
    }else{
      const k=1+abs(turn)*1.5,old=wake[min(floor(l*43),wake.length-1)];
      if(!old||old.air){p.setXYZ(i,0,-55,0);return}
      const [aY,aZ]=sample(profile(old.x-distance,t),old.f,t);
      p.setXYZ(i,old.x-distance-.72-l*beads[a+2]*2,aY+.15+k*4*l*(1-l)*beads[a+3],aZ+.26+k*l*beads[a+4]*2);
    }
  });
  const w=wakeBody.attributes.position;
  for(let j=0;j<=175;j++){
    const entry=wake[min(j,wake.length-1)];
    const x=entry.x-distance-.34;
    let line=entry.f;
    if(j>2&&j+2<wake.length)line=(line+wake[j-2].f+wake[j-1].f+wake[j+1].f+wake[j+2].f)/5;
    const s=profile(x,t),width=(.003+.019*j/175)*(.79+.29*sin(j*.7+t*4)+.17*cos(j*.31+t*3));
    for(let i=0;i<=2;i++){
      const [y,z]=sample(s,line+(i-1)*width*(entry.air?0:1),t);
      w.setXYZ(3*j+i,x,y+.13,z+.17);
    }
  }
  w.needsUpdate=true;
  return [y,z];
}

let dark;const islands=group();
function setup(){
  stats(['points','Punkte'],['speed','km/h'],['meters','Strecke']);
  const bar=document.createElement('div');bar.id='leadBar';
  bar.innerHTML='<span class="label">Vorsprung</span><div class="meter"><i></i></div><b></b>';
  $('#hud').append(bar);
  world({top:'#165bc5',horizon:'#cbeeff',ground:'#457aa4',sun:[9,27,-71],hemi:1.65,power:4.2,density:.00427,shadow:13,glow:.94});
  const sea=mesh(scene,new T.PlaneGeometry(900,900),mat(0x12639b,{roughness:.36}),0,-3.6,0,false);sea.rotation.x=-PI/2;
  for(let i=0;i<7;i++)clouds(scene,-195+i*89,r(20,54),-180-r(0,42),r(139,214),r(88,154),50+i);
  for(let i=0;i<3;i++){
    const g=grid(208,39,(u,v)=>{
      const x=u*360-136;
      const z=-176+i*14+sin(x*.081)*6+45*v;
      const y=1.62+(1-v)**1.35*(25+10*sin(x*.081+i)+7*cos(x*.183+i*9)+4*sin(v*11+x*.095)+r(-2.2,2.2))*(1-i*.3);
      const c=new T.Color(v>.81?0xfff2d5:0x2d682b).multiplyScalar(r(.53,1.4));
      return [x,y,z,c];
    },true,true);
    mesh(islands,g,mat(0xffffff,{vertexColors:true,side:T.DoubleSide}),0,0,0,false);
  }
  dark=shade(scene,3.8,1.3,0,0,0,.68);
}
function reset(){
  distance=air=spin=turn=climb=jumps=bonus=flight=wiped=foamTimer=0;
  gap=6.9;speed=11.2;height=.38;
  best=Number(load('best'))||0;
  wake=Array.from({length:176},(_,i)=>({x:-i*speed/60,f:height-.064*sin(i*.033)}));
  board.visible=true;
}
const score=()=>floor(distance+bonus);
function tick(dt,t){
  if(wiped>0){
    wiped+=dt;
    if(wiped>1.17){
      const record=score()>best;
      if(record){best=score();store('best',best)}
      finish(false,score().toLocaleString('de-DE')+' Punkte',floor(distance)+' Meter   ·   '+jumps+' Sprünge   ·   '+t.toFixed(1).replace('.',',')+' Sekunden',
        (record?'Neuer Rekord':'Bestleistung')+'   ·   '+best+' Punkte');
    }
    return;
  }
  let {x,y}=axes();if(held('Space'))y=1;
  turn=damp(turn,x,5,dt);
  const target=8.05+turn*3.4+max(0,-y)*7.5-max(0,y)*.84;
  speed=clamp(speed+(target-speed)*dt*(air?.34:.86),3.7,19.5);
  distance+=speed*dt;
  const chase=10.4+min(t/64,3.5)+sin(t*1.14)*1.48;
  gap=min(14.5,gap+(speed-chase)*dt);
  if(air>0){
    air+=dt;spin+=x*dt*5.2;
    if(air>=flight){
      const stunt=floor((abs(spin)+.36)/PI)*55;
      bonus+=135+stunt;jumps++;
      flash('+'+(135+stunt)+'   '+(stunt?'Drehung':'Sprung'),1);
      sound(4100,270,.57,.79);sound(103,46,.3,.22,'sine');impact(.18);
      air=spin=0;climb=-.56;speed+=1.2;
    }
  }else{
    const goal=y>.1?y*.69:y<-.1?y*.45:(.38-height)*1.5;
    climb=damp(climb,goal-turn*.05,6.6,dt);
    height=clamp(height+climb*dt,.035,.965);
    if(height>=.965&&climb>0){
      flight=1.07+speed*.04;air=.001;
      sound(1580,5870,.37,.31);
    }
    if(height>.14&&height<.79&&gap>1&&gap<7.5)moment('brecher',.12);
  }
  if(gap<=0){
    gap=0;wiped=.001;
    sound(7000,100,.9,1);sound(178,35,.71,.37,'sine');impact(.56,.05);
  }
  wake.unshift({x:distance,f:height,air:air>0});wake.pop();
  if((foamTimer-=dt)<0){
    foamTimer=.69+.17*sin(t*3);
    sound(398,192,1.33,.81-gap*.025);
  }
  ambience(550+speed*78+abs(climb)*1080,air?.19:.45+speed*.02,39+speed,.035);
}
function draw(dt,t){
  islands.position.x=-sin(distance*.0023)*44;
  const [y,z]=surface(t);
  const h=air?sin(PI*air/flight):0,roll=-turn*.14,angle=atan2(climb*21*smooth(.034,.12,height),speed);
  const sink=wiped*15;
  board.position.set(-5*wiped,y+.2+h*6.2-sink,z+.39+h*2);
  board.rotation.set(roll-.24,spin-.38*turn,air?.61*cos(PI*air/flight):angle*.78,'YZX');
  board.visible=wiped<.45;
  dark.position.set(0,y+.04,z+.26);dark.visible=!air&&!wiped;
  dark.rotation.x=-PI*.5+min(1.48,height*2.7+.3);
  const crouch=.11*abs(climb)+h*.17;
  rider.pose(vec(-.07,.695-crouch,.03),.36,-.28,turn*.16,s=>[
    vec(.31*s+.095,.435-crouch,.24),vec(.42*s,.1,0),vec(.12+.46*s,1.04-crouch+s*roll,.23),vec(.13+.72*s,1.015-crouch+s*roll,.38),s*.39
  ],.95);
  const cover=state.phase==='intro',small=camera.aspect<1;
  const zoom=small?1.08:.84;
  const aim=vec(cover&&!small?-8:1,6.7+y*.4+h*4.4,1);
  view(vec(6+turn*1.9,11.5+y*.21+h*4,49*zoom),aim,46+speed*.28,dt,3.8,roll*.22);
  setText('#points',score().toLocaleString('de-DE'));setText('#meters',floor(distance)+' m');setText('#speed',round(speed*3.6));
  meter('#leadBar i',gap/14.5);setText('#leadBar b',gap.toFixed(1).replace('.',',')+' m');
  $('#leadBar').classList.toggle('danger',gap<3);
}
const duo=race({
  rule:'Die höhere Punktzahl aus Strecke, Sprüngen und Drehungen gewinnt.',
  read:()=>[score(),distance,height,turn,air?sin(PI*air/flight):0,spin,climb],
  show:v=>v[0]+' P. · '+floor(v[1])+' m',source:()=>board,range:49,size:2.16,
  locate(o,[points,d,f,tilt,fly,spin,rise],t){
    const dx=d-distance;
    const [y,z]=sample(profile(clamp(dx,-60,60),t),clamp(f),t);
    o.position.set(dx,y+.21+fly*6.2,z+.42+fly*2);
    o.rotation.set(-tilt*.14-.24,spin-.38*tilt,rise*.52,'YZX');return dx;
  }
});
run({duo,id:'brecherkante',title:'Brecher\nkante',over:'Südpazifik   /   Freies Surfen',text:'Bleib vor der weißen Gischt. Hol in der Tiefe Tempo und dreh dich über dem Wellenkamm.',
  start:'Anpaddeln',aside:'Jeder Meter zählt. Eine Landung bringt 135 Punkte.',
  controls:[['← →','Lenken und drehen'],['↓','Tempo holen'],['↑ / Leertaste','Zur Kante hochziehen'],['Maus ziehen','Fahrtrichtung wählen']],
  phone:'Links nach unten ziehen für Tempo. Für den Sprung „Sprung“ bis zum Wellenkamm halten.',
  actions:[['Space','Sprung','␣']],mouseAxis:true,loss:'Die Welle hat dich eingeholt',setup,reset,tick,draw,idle:(dt,t)=>draw(dt,t*.38)
});
