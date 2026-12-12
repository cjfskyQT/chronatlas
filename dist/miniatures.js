import * as T from "./three.js";

// Small brass travel models are shown at a fixed screen scale above the selected route.
const brass=new T.MeshStandardMaterial({color:0xe4a345,roughness:.44,metalness:.32});
const amber=new T.MeshStandardMaterial({color:0x9e4b1e,roughness:.6});
const ivory=new T.MeshStandardMaterial({color:0xffeac1,side:T.DoubleSide});
const dark=new T.MeshStandardMaterial({color:0x44291c});
const red=new T.MeshStandardMaterial({color:0xa92f1b});
const cube=new T.BoxGeometry();
const ball=new T.SphereGeometry(1,16,12);
const rod=new T.CylinderGeometry(1,1,1,12);
const up=new T.Vector3(0,1,0);
function part(group,geometry,material,x,y,z,w,h,d){
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);group.add(mesh);
  return mesh;
}
function bar(parent,a,b,r,material=brass){
  const start=new T.Vector3(...a),end=new T.Vector3(...b);
  const mid=start.clone().lerp(end,.5);
  const mesh=part(parent,rod,material,mid.x,mid.y,mid.z,r,start.distanceTo(end),r);
  mesh.quaternion.setFromUnitVectors(up,end.sub(start).normalize());
  return mesh;
}
function camel(group){
  part(group,ball,brass,-.12,1.18,0,.85,.4,.36);
  for(const x of [-.53,.17])part(group,ball,brass,x,1.46,0,.29,.39,.28);
  bar(group,[.46,1.13,0],[.87,1.45,0],.18);
  bar(group,[.85,1.38,0],[1.05,2.06,0],.135);
  part(group,ball,brass,1.18,2.07,0,.3,.16,.14);
  for(const z of [-.1,.1]){
    part(group,ball,dark,1.2,2.12,z,.04,.04,.04);
    part(group,ball,brass,1.02,2.22,z,.056,.12,.05).rotation.z=.32;
  }
  bar(group,[-.86,1.25,0],[-1.07,.68,0],.042,amber);
  part(group,cube,red,-.17,1.34,0,.83,.44,.77);
  for(const z of [-.36,.36]){
    part(group,cube,amber,-.17,1.25,z,.63,.5,.23);
    for(const x of [-.37,.03])part(group,cube,ivory,x,1.25,z,.048,.52,.25);
  }
  const legs=[];
  for(const x of [-.66,.42])for(const z of [-.2,.2]){
    const hip=new T.Group();group.add(hip);hip.position.set(x,1.09,z);
    const bend=x<0?-.1:.07;
    bar(hip,[0,0,0],[bend,-.52,0],.095);
    const knee=new T.Group();hip.add(knee);knee.position.set(bend,-.52,0);
    bar(knee,[0,0,0],[0,-.49,0],.061);part(knee,ball,dark,.04,-.5,0,.12,.063,.087);
    legs.push({hip,knee,phase:(z>0?Math.PI:0)+(x<0?0:.7)});
  }
  return time=>{
    for(const {hip,knee,phase} of legs){
      const t=time*5+phase;
      hip.rotation.z=.31*Math.sin(t);knee.rotation.z=-.42*Math.max(0,Math.cos(t));
    }
    group.position.y=.035*Math.sin(time*10);
  };
}
function ship(group){
  const hull=new T.Shape();
  hull.moveTo(-1.35,.55);hull.lineTo(1.48,.62);hull.lineTo(1.01,.1);hull.lineTo(-.94,.1);hull.closePath();
  const geometry=new T.ExtrudeGeometry(hull,{depth:.65,bevelThickness:.05,bevelSize:.04,bevelSegments:2});
  part(group,geometry,amber,0,0,-.325,1,1,1);
  part(group,cube,brass,0,.59,0,2.8,.09,.8);
  for(const [x,height,width] of [[-.8,1.95,.66],[0,2.55,.93],[.86,2.15,.71]]){
    bar(group,[x,.58,0],[x,height,0],.042,dark);
    const sail=new T.PlaneGeometry(width,height-1.03,12,8);
    const vertices=sail.attributes.position;
    for(let i=0;i<vertices.count;i++){
      const ratio=vertices.getY(i)/(height-1.03);
      vertices.setX(i,vertices.getX(i)*(1-.35*ratio));
      vertices.setZ(i,.24*Math.cos(ratio*Math.PI));
    }
    sail.computeVertexNormals();
    part(group,sail,ivory,x,(height+.62)/2,0,1,1,1).rotation.y=.32;
    part(group,cube,red,x-.18,height-.04,0,.38,.15,.045);
    bar(group,[x-width*.45,height-.2,0],[x+width*.45,height-.2,0],.027);
  }
  return time=>{group.rotation.z=.055*Math.sin(time*2);group.rotation.x=.12*Math.cos(time*1.7)};
}
function plane(group){
  part(group,ball,brass,0,.88,0,1.48,.29,.29);
  for(const y of [.7,1.38])part(group,cube,ivory,.24,y,0,.75,.075,3.9);
  for(const z of [-1.58,-.6,.6,1.58])bar(group,[.23,.7,z],[.23,1.38,z],.035,dark);
  part(group,cube,red,-1.11,1.09,0,.5,.55,.085);
  part(group,cube,brass,-1.12,.91,0,.6,.07,1.5);
  const prop=part(group,cube,dark,1.48,.88,0,.08,1.36,.105);
  return time=>{prop.rotation.x=time*22;group.rotation.x=.29*Math.sin(time*1.4);group.position.y=.16*Math.sin(time*2)};
}
function train(group){
  part(group,cube,brass,0,.61,0,2.65,.32,.95);
  part(group,cube,red,-.87,1.14,0,.89,1.08,.96);
  part(group,cube,dark,-.87,1.7,0,1.03,.1,1.12);
  part(group,cube,ivory,-.87,1.28,0,.53,.45,.99);
  bar(group,[-.41,1,0],[1.19,1,0],.38,amber);
  bar(group,[.88,1.23,0],[.88,1.79,0],.14,dark);
  part(group,rod,brass,.88,1.79,0,.23,.14,.23);
  const wheels=[];
  for(const x of [-.89,-.18,.53,1.03])for(const z of [-.49,.49]){
    const wheel=new T.Group();wheel.position.set(x,.33,z);group.add(wheel);
    bar(wheel,[0,0,-.06],[0,0,.06],.299,dark);
    part(wheel,cube,brass,0,0,0,.56,.079,.14);wheels.push(wheel);
  }
  return time=>wheels.forEach(wheel=>wheel.rotation.z=-time*4);
}
export function miniatures(scene){
  const key=new T.DirectionalLight(0xfff2d4,2.8);
  key.position.set(-2,4,3);scene.add(key,new T.HemisphereLight(0xfff8ec,0xc2a27c,1.8));
  const holder=new T.Group();
  scene.add(holder);
  const models=[camel,ship,train,plane,rider,steamer].map(create=>{
    const pivot=new T.Group(),body=new T.Group();holder.add(pivot);pivot.add(body);
    return {name:create.name,pivot,animate:create(body)};
  });
  holder.visible=false;
  return (animation,t,point,scale,direction,time)=>{
    holder.visible=t!==null;
    if(!holder.visible)return;
    const selected=animation.nextModel && t>=animation.switchAt ? animation.nextModel : animation.model;
    holder.position.set(point.x,point.y+.019,1.22);
    holder.scale.setScalar(scale);
    models.forEach(({name,pivot,animate})=>{
      pivot.visible=name===selected;
      if(pivot.visible){
        pivot.rotation.set(.16,direction>0?-.38:Math.PI+.38,0);
        animate(time);
      }
    });
  };
}

function rider(group){
  const body=new T.Group();
  body.position.set(0,1.04,0);
  group.add(body);

  // Horse torso & breastplate
  part(body,ball,amber,-.05,0,0,.72,.29,.25);
  part(body,ball,amber,.44,.04,0,.34,.31,.27);
  part(body,ball,amber,-.54,.03,0,.35,.31,.26);
  for(const z of [-1,1])bar(body,[.46,.24,z*.22],[.74,.06,0],.032,brass);
  part(body,ball,brass,.75,.05,0,.055,.055,.055);

  // Articulated neck, mane, head, ears & bridle
  const neck=new T.Group();
  neck.position.set(.48,.14,0);
  body.add(neck);
  bar(neck,[0,-.02,0],[.22,.3,0],.165,amber);
  bar(neck,[.18,.26,0],[.36,.56,0],.125,amber);
  for(const [mx,my,mh] of [[.03,.22,.09],[.12,.38,.095],[.22,.54,.085],[.29,.66,.065]]){
    part(neck,cube,dark,mx,my,0,.14,mh,.06).rotation.z=-.62;
  }
  part(neck,ball,amber,.4,.58,0,.155,.145,.125);
  bar(neck,[.42,.57,0],[.69,.42,0],.085,amber);
  part(neck,ball,dark,.7,.41,0,.078,.072,.075);
  part(neck,cube,brass,.6,.47,0,.04,.17,.18).rotation.z=-.45;
  for(const z of [-1,1]){
    part(neck,ball,dark,.46,.6,z*.105,.026,.026,.026);
    bar(neck,[.32,.67,z*.068],[.37,.84,z*.082],.028,amber);
    bar(neck,[.62,.45,z*.085],[-.14,.36,z*.16],.016,brass);
  }

  // Two-segment streaming tail
  const tail=new T.Group();
  tail.position.set(-.82,.08,0);
  body.add(tail);
  bar(tail,[0,0,0],[-.22,-.1,0],.062,dark);
  const tailTip=new T.Group();
  tailTip.position.set(-.22,-.1,0);
  tail.add(tailTip);
  bar(tailTip,[0,0,0],[-.28,-.32,0],.048,dark);
  part(tailTip,ball,dark,-.29,-.33,0,.045,.045,.045);

  // Saddle, saddlecloth, courier saddlebags & rider legs
  part(body,cube,red,-.09,.19,0,.64,.24,.56);
  part(body,cube,dark,-.09,.29,0,.44,.11,.42);
  part(body,cube,brass,.1,.35,0,.09,.12,.36);
  part(body,cube,brass,-.28,.37,0,.1,.15,.38);
  for(const z of [-1,1]){
    part(body,cube,dark,-.36,.11,z*.28,.26,.24,.13);
    part(body,cube,brass,-.36,.17,z*.34,.1,.06,.03);
    bar(body,[-.08,.26,z*.22],[.06,-.02,z*.27],.068,dark);
    bar(body,[.06,-.02,z*.27],[-.06,-.3,z*.28],.052,dark);
    part(body,cube,brass,-.03,-.34,z*.29,.13,.05,.06);
  }

  // Four articulated galloping legs
  const legs=[];
  for(const x of [-.56,.46])for(const z of [-.165,.165]){
    const front=x>0;
    const hip=new T.Group();
    hip.position.set(x,-.06,z);
    body.add(hip);
    const bend=front?.03:-.1;
    bar(hip,[0,0,0],[bend,-.46,0],front?.074:.088,amber);
    const knee=new T.Group();
    knee.position.set(bend,-.46,0);
    hip.add(knee);
    bar(knee,[0,0,0],[0,-.44,0],.048,amber);
    part(knee,cube,dark,.025,-.46,0,.11,.08,.085);
    legs.push({hip,knee,front,phase:(front?0:Math.PI)+(z>0?.62:0)});
  }

  // Messenger rider, dispatch scroll, relay pennant & billowing cape
  const courier=new T.Group();
  courier.position.set(-.08,.32,0);
  body.add(courier);
  part(courier,cube,brass,0,.26,0,.26,.44,.3);
  part(courier,cube,red,0,.08,0,.28,.09,.32);
  for(const z of [-1,1]){
    part(courier,ball,brass,0,.43,z*.17,.095,.085,.09);
    bar(courier,[.02,.41,z*.17],[.21,.23,z*.155],.048,amber);
    bar(courier,[.21,.23,z*.155],[.38,.26,z*.12],.042,amber);
  }
  part(courier,ball,ivory,.03,.59,0,.115,.125,.115);
  part(courier,new T.ConeGeometry(.24,.17,8),brass,.02,.72,0,1,1,1);
  bar(courier,[.02,.8,0],[-.14,.86,0],.028,red);

  // Diagonal ivory dispatch scroll tube on back
  bar(courier,[-.17,.08,-.15],[-.17,.46,.15],.058,ivory);
  part(courier,ball,brass,-.17,.46,.15,.064,.064,.064);
  part(courier,ball,brass,-.17,.08,-.15,.064,.064,.064);
  bar(courier,[-.17,.24,-.02],[-.17,.3,.02],.064,red);

  // Relay pennant staff
  bar(courier,[-.18,.05,.17],[-.36,1.02,.17],.02,brass);
  const flag=new T.Group();
  flag.position.set(-.36,.94,.17);
  courier.add(flag);
  part(flag,cube,red,-.17,0,0,.34,.13,.026);
  part(flag,cube,ivory,-.07,0,0,.06,.135,.03);

  // Three-segment flowing crimson cape
  const cape1=new T.Group();
  cape1.position.set(-.14,.43,0);
  courier.add(cape1);
  part(cape1,cube,red,-.15,-.05,0,.3,.035,.3);
  const cape2=new T.Group();
  cape2.position.set(-.29,-.09,0);
  cape1.add(cape2);
  part(cape2,cube,red,-.15,-.04,0,.32,.032,.34);
  const cape3=new T.Group();
  cape3.position.set(-.3,-.07,0);
  cape2.add(cape3);
  part(cape3,cube,red,-.13,-.03,0,.28,.028,.36);

  return time=>{
    const g=time*8.4;
    for(const {hip,knee,front,phase} of legs){
      const t=g+phase;
      if(front){
        hip.rotation.z=.54*Math.sin(t)+.08;
        knee.rotation.z=-.74*Math.max(0,Math.cos(t-.25));
      }else{
        hip.rotation.z=.52*Math.sin(t)-.08;
        knee.rotation.z=.44*Math.max(0,-Math.cos(t-.2))-.1;
      }
    }
    body.position.y=1.04+.065*Math.sin(g);
    body.rotation.z=.09*Math.cos(g);
    neck.rotation.z=-.11*Math.cos(g+.4);
    courier.rotation.z=-.24-.06*Math.cos(g-.3);
    tail.rotation.z=.18*Math.sin(g-.7);
    tailTip.rotation.z=.26*Math.sin(g-1.5);
    cape1.rotation.z=.14+.13*Math.sin(g-.6);
    cape2.rotation.z=.06+.2*Math.sin(g-1.4);
    cape3.rotation.z=.04+.24*Math.sin(g-2.2);
    flag.rotation.y=.28*Math.sin(time*11);
  };
}

function steamer(group){
  // Lower waterline hull (red) & upper iron hull (dark) facing +X
  const keel=new T.Shape();
  keel.moveTo(-1.18,.08);keel.lineTo(1.2,.08);keel.lineTo(1.38,.3);keel.lineTo(-1.32,.3);keel.closePath();
  part(group,new T.ExtrudeGeometry(keel,{depth:.64,bevelThickness:.03,bevelSize:.02,bevelSegments:1}),red,0,0,-.32,1,1,1);

  const hull=new T.Shape();
  hull.moveTo(-1.32,.28);hull.lineTo(1.36,.28);hull.lineTo(1.54,.65);hull.lineTo(1.12,.63);hull.lineTo(-1.05,.63);hull.lineTo(-1.42,.59);hull.closePath();
  part(group,new T.ExtrudeGeometry(hull,{depth:.72,bevelThickness:.04,bevelSize:.03,bevelSegments:2}),dark,0,0,-.36,1,1,1);

  // Brass deck, bowsprit & hull portholes
  part(group,cube,brass,.02,.65,0,2.74,.07,.78);
  part(group,cube,brass,1.18,.7,0,.5,.06,.7);
  bar(group,[1.44,.68,0],[1.66,.8,0],.024,brass);
  for(const x of [-.96,-.68,.56,.84,1.08])for(const z of [-.4,.4]){
    part(group,ball,brass,x,.48,z,.036,.036,.024);
  }

  // Tiered ivory deckhouse, pilot house & lifeboats
  part(group,cube,ivory,-.06,.88,0,1.58,.4,.6);
  part(group,cube,dark,-.06,.92,0,1.46,.12,.62);
  part(group,cube,brass,-.06,1.1,0,1.66,.06,.66);
  part(group,cube,ivory,.48,1.26,0,.44,.28,.48);
  part(group,cube,dark,.51,1.3,0,.4,.11,.5);
  part(group,cube,brass,.48,1.42,0,.52,.05,.54);
  for(const z of [-.34,.34])part(group,ball,ivory,-.76,1.18,z,.2,.065,.075);

  // Twin raked smokestacks & whistle pipe
  const stacks=[.06,-.46];
  for(const fx of stacks){
    bar(group,[fx,1.08,0],[fx-.09,1.98,0],.135,dark);
    bar(group,[fx-.048,1.56,0],[fx-.068,1.76,0],.143,red);
    bar(group,[fx-.08,1.9,0],[fx-.092,2,0],.15,brass);
  }
  bar(group,[.22,1.1,0],[.15,1.84,0],.022,brass);

  // Side paddle wheels & solid arched paddle guards
  const arch=new T.Shape();
  arch.moveTo(.45,0);
  arch.absarc(0,0,.45,0,Math.PI,false);
  arch.absarc(0,0,.39,Math.PI,0,true);
  arch.closePath();
  const guardGeo=new T.ExtrudeGeometry(arch,{depth:.22,bevelThickness:.02,bevelSize:.015,bevelSegments:1});
  const wheels=[];
  for(const z of [-.5,.5]){
    part(group,guardGeo,amber,-.1,.46,z-.11,1,1,1);
    const wheel=new T.Group();
    wheel.position.set(-.1,.46,z);
    group.add(wheel);
    bar(wheel,[0,0,-.12],[0,0,.12],.09,red);
    part(wheel,ball,brass,0,0,z>0?.11:-.11,.065,.065,.04);
    for(let i=0;i<4;i++){
      part(wheel,cube,brass,0,0,0,.64,.042,.06).rotation.z=i*Math.PI/4;
    }
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      part(wheel,cube,amber,.3*Math.cos(a),.3*Math.sin(a),0,.11,.036,.18).rotation.z=a;
    }
    wheels.push(wheel);
  }

  // Foremast, stern mast & fluttering pennants
  bar(group,[.98,.68,0],[.94,1.96,0],.034,dark);
  bar(group,[.95,1.56,-.26],[.95,1.56,.26],.02,brass);
  bar(group,[.94,1.9,0],[1.5,.68,0],.012,dark);
  const bowFlag=new T.Group();
  bowFlag.position.set(.94,1.9,0);
  group.add(bowFlag);
  part(bowFlag,cube,red,-.16,0,0,.32,.11,.028);

  bar(group,[-1.06,.64,0],[-1.14,1.62,0],.03,dark);
  const sternFlag=new T.Group();
  sternFlag.position.set(-1.14,1.54,0);
  group.add(sternFlag);
  part(sternFlag,cube,red,-.14,0,0,.28,.12,.028);
  part(sternFlag,cube,ivory,-.14,0,0,.08,.125,.032);

  // Faceted low-poly steam puffs cycling from both funnels
  const puffGeo=new T.IcosahedronGeometry(1,0);
  const puffs=[];
  stacks.forEach((fx,si)=>{
    for(let i=0;i<3;i++){
      puffs.push({mesh:part(group,puffGeo,ivory,fx-.09,2.04,0,.01,.01,.01),fx,phase:i/3+si*.17});
    }
  });

  return time=>{
    for(const w of wheels)w.rotation.z=-time*5.4;
    for(const {mesh,fx,phase} of puffs){
      const p=(time*.72+phase)%1;
      mesh.position.set(fx-.09-p*.92,2.04+p*.78,.05*Math.sin(time*2.6+phase*6.28));
      const s=Math.max(.001,.165*Math.sin(p*Math.PI));
      mesh.scale.set(s*1.2,s,s);
      mesh.rotation.set(time*.8+phase*3,time*1.1,0);
    }
    bowFlag.rotation.y=.26*Math.sin(time*7.5);
    sternFlag.rotation.y=.24*Math.sin(time*7.5+1.2);
    group.position.y=.04*Math.sin(time*2.4);
    group.rotation.z=.042*Math.sin(time*2.1);
    group.rotation.x=.085*Math.cos(time*1.6);
  };
}
