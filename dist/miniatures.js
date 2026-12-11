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
  const models=[camel,ship,train,plane].map(create=>{
    const pivot=new T.Group(),body=new T.Group();holder.add(pivot);pivot.add(body);
    return {pivot,animate:create(body)};
  });
  holder.visible=false;
  return (year,t,point,scale,direction,time)=>{
    holder.visible=t!==null;
    if(!holder.visible)return;
    const index=year===1924?3:year===1869?2:[1405,1497,1519].includes(year)||year===399&&t>.41?1:0;
    holder.position.set(point.x,point.y+.019,1.22);
    holder.scale.setScalar(scale);
    models.forEach(({pivot,animate},i)=>{
      pivot.visible=index===i;
      if(pivot.visible){
        pivot.rotation.set(.16,direction>0?-.38:Math.PI+.38,0);
        animate(time);
      }
    });
  };
}
