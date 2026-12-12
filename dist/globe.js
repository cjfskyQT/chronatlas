import * as THREE from "./three.js";
import { miniatures } from "./miniatures.js";
import { texture,previousTexture,transitionMix,regionAt,mapPixels,configureTexture,drawVectorTerritories,drawPolityLabels,setVisibility } from "./territory.js";
import { createTileLayer } from "./tiles.js";

const rad = Math.PI / 180;
const clamp = THREE.MathUtils.clamp;
const canvas = document.querySelector("#planet");
const overlay = document.querySelector("#overlay");
const ctx = overlay.getContext("2d");
const stage = document.querySelector("#stage");
const places = document.querySelector("#places");
const stars = document.querySelector("#stars");
const renderer = canvas.getContext("webgl2",{alpha:true,antialias:true});
const webgl = renderer && new THREE.WebGLRenderer({canvas,context:renderer,alpha:true,antialias:true});
const scene = new THREE.Scene();
const model = miniatures(scene);
const camera = new THREE.OrthographicCamera(-1,1,1,-1,.01,20);
camera.position.z=5;
const world = new THREE.Group();
scene.add(world);

const textureLoader = new THREE.TextureLoader();
const terrain = textureLoader.load("earth.jpg",()=>{dirty=true});
const relief = textureLoader.load("relief.png",()=>{dirty=true});
if(webgl){
  const maxAniso=webgl.capabilities.getMaxAnisotropy();
  terrain.anisotropy=Math.min(8,maxAniso);
  relief.anisotropy=Math.min(8,maxAniso);
  configureTexture(maxAniso);
}
const tileLayer = webgl?createTileLayer(world,()=>webgl.capabilities.getMaxAnisotropy(),()=>{dirty=true}):null;
const geometry = new THREE.SphereGeometry(1,256,144);
geometry.rotateY(-Math.PI/2);
const material = new THREE.ShaderMaterial({
  uniforms:{earthMap:{value:terrain},heightMap:{value:relief},grid:{value:0},areas:{value:texture},priorAreas:{value:previousTexture},mapMix:{value:1},borders:{value:0}},
  vertexShader:`
    varying vec2 st;
    varying vec3 v;
    void main(){
      st=uv;
      v=normalMatrix*normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec2 st;
    varying vec3 v;
    uniform sampler2D earthMap;
    uniform sampler2D heightMap;
    uniform float grid;
    uniform sampler2D areas;
    uniform sampler2D priorAreas;
    uniform float mapMix;
    uniform float borders;
    void main(){
      vec3 base=texture2D(earthMap,st).rgb;
      vec3 n=normalize(v);
      vec3 sun=normalize(vec3(-.48,.65,.77));
      vec2 stepUV=vec2(.00052,.00103);
      float h=texture2D(heightMap,st).r;
      float dx=texture2D(heightMap,st+vec2(stepUV.x,0.)).r-texture2D(heightMap,st-vec2(stepUV.x,0.)).r;
      float dy=texture2D(heightMap,st+vec2(0.,stepUV.y)).r-texture2D(heightMap,st-vec2(0.,stepUV.y)).r;
      float land=smoothstep(-.045,.035,base.g-base.b+.035);
      float lum=dot(base,vec3(.29,.58,.13));
      vec3 ground=mix(base,vec3(lum*1.14,lum*1.04,lum*.85),.32)*1.18;
      vec3 water=vec3(.017,.083,.155)+base*vec3(.37,.71,.88);
      vec3 color=mix(water,ground,land);
      color*=clamp(1.+(dx-dy)*1.75,.52,1.5);
      float light=max(dot(n,sun),0.);
      color*=.28+.86*light;
      color+=vec3(.005,.024,.046);
      vec4 area=texture2D(areas,st);
      float illumination=.6+.56*light;
      if(mapMix<1.){
        vec4 previous=texture2D(priorAreas,st);
        vec3 oldColor=mix(color,previous.rgb*illumination,previous.a*borders);
        vec3 nextColor=mix(color,area.rgb*illumination,area.a*borders);
        color=mix(oldColor,nextColor,mapMix);
        float changed=length(area.rgb*area.a-previous.rgb*previous.a);
        float edge=smoothstep(.52,.87,area.a)*smoothstep(.12,.65,changed);
        color+=vec3(.27,.14,.04)*edge*borders*sin(3.14159*mapMix);
      }else{
        color=mix(color,area.rgb*illumination,area.a*borders);
      }
      vec2 coords=st*vec2(24.,12.);
      vec2 g=abs(fract(coords-.5)-.5)/max(fwidth(coords),vec2(.0001));
      color+=grid*.13*vec3(.7,.85,1.)*(1.-min(min(g.x,g.y),1.));
      float rim=1.-max(n.z,0.);
      color=mix(color,vec3(.13,.37,.68),.29*pow(rim,2.2));
      color+=vec3(.27,.60,.96)*pow(rim,5.)*(.64+.5*light);
      color+=vec3(.45,.73,.94)*pow(rim,16.)*.62;
      gl_FragColor=vec4(color,1.);
    }`
});
world.add(new THREE.Mesh(geometry,material));

let w,h,cx,cy,radius,pixel,mobile,dirty=true;
let lon=72,lat=29,zoom=1,target=[lon,lat,zoom],route,paths=[],labels=[];
let lang=0,selected=-1,tour=null,modelBox=null;
const layers={geography:true,borders:true,cultures:false,hdTiles:true,relief:false,labels:true,route:true,grid:false};
let onPlace=()=>{},onManual=()=>{},onRegion=()=>{},mapData,priorMapData;
let renderedMix=1;
const pos = ([lng,latitude]) => new THREE.Vector3(
  Math.sin(lng*rad)*Math.cos(latitude*rad), Math.sin(latitude*rad), Math.cos(lng*rad)*Math.cos(latitude*rad)
);
function interpolate(a,b,t){
  const theta=a.angleTo(b);
  if(theta<.00001) return a.clone();
  return a.clone().multiplyScalar(Math.sin((1-t)*theta)).addScaledVector(b,Math.sin(t*theta)).divideScalar(Math.sin(theta));
}
function makePath(points){
  const nodes=points.map(pos), samples=[nodes[0]], stations=[0];
  for(let i=1;i<nodes.length;i++){
    const a=nodes[i-1],b=nodes[i],count=Math.max(6,Math.ceil(a.angleTo(b)*110));
    for(let j=1;j<=count;j++){
      const t=j/count;
      samples.push(interpolate(a,b,t).multiplyScalar(1+.022*Math.sin(Math.PI*t)*Math.min(1,a.angleTo(b)*3)));
    }
    stations.push(samples.length-1);
  }
  return {samples,stations};
}
function sky(){
  const c=stars.getContext("2d");
  stars.width=w*pixel;stars.height=h*pixel;c.scale(pixel,pixel);
  let seed=1947;
  const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  for(let i=0;i<w*h/530;i++){
    const x=rand()*w,y=rand()*h,r=.2+Math.pow(rand(),5)*1.02;
    c.fillStyle='rgba(205,225,255,'+(.08+rand()*.56)+')';
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    if(r>1.13){
      c.fillStyle='#a5ddff22';c.fillRect(x-3,y-.38,6,.76);c.fillRect(x-.38,y-3,.76,6);
    }
  }
}
function resize(){
  w=innerWidth;h=innerHeight;pixel=Math.min(devicePixelRatio,2);
  mobile=w<=800 && h>560;
  const short=h<=560&&w>h;
  const sidebar=parseFloat(getComputedStyle(document.body).getPropertyValue("--panel"))||0;
  cx=mobile?w*.5:short?w*.69:sidebar+(w-sidebar)*.651;
  cy=h*(mobile?.322:short?.46:.478);
  radius=mobile?Math.min(w*.444,h*.226):Math.min((w-sidebar)*.298,h*.364);
  overlay.width=w*pixel;overlay.height=h*pixel;ctx.setTransform(pixel,0,0,pixel,0,0);
  if(webgl){webgl.setPixelRatio(pixel);webgl.setSize(w,h,false)}
  sky();dirty=true;
}
window.addEventListener("resize",resize);
resize();

// A software projection keeps the map usable on devices without WebGL2.
let pixels;
let markers=[],chooseMarker,visibleMarkers=[];
const maxZoom=64;
const detail=document.querySelector("#detailMap"),dc=detail.getContext("2d");
let geography;
async function loadDetail(){
  geography={loading:true};
  try{
    const data=await (await fetch("geography.json")).json();
    for(const lines of [data.coasts,data.rivers])for(const item of lines)item.push(pos(item));
    for(const city of data.cities)city.push(pos(city));
    geography=data;dirty=true;
  }catch{geography={loading:true}}
}
function computeViewBox(invQuat){
  let minLon=180,maxLon=-180,minLat=90,maxLat=-90,spansAntimeridian=false;
  const v=new THREE.Vector3();
  for(let iy=0;iy<=6;iy++){
    const sy=(iy/6)*h;
    for(let ix=0;ix<=6;ix++){
      const sx=(ix/6)*w;
      const u=(sx-cx)/(radius*zoom),vv=(cy-sy)/(radius*zoom);
      const r2=u*u+vv*vv;
      if(r2>=0.999){spansAntimeridian=true;continue}
      v.set(u,vv,Math.sqrt(1-r2)).applyQuaternion(invQuat);
      const sLon=Math.atan2(v.x,v.z)/rad,sLat=Math.asin(clamp(v.y,-1,1))/rad;
      if(sLon<minLon)minLon=sLon;if(sLon>maxLon)maxLon=sLon;
      if(sLat<minLat)minLat=sLat;if(sLat>maxLat)maxLat=sLat;
    }
  }
  if(Math.abs(lat)>68||maxLon-minLon>180)spansAntimeridian=true;
  const pad=12/Math.max(1,zoom);
  return {
    minLon:Math.max(-180,minLon-pad),maxLon:Math.min(180,maxLon+pad),
    minLat:Math.max(-90,minLat-pad),maxLat:Math.min(90,maxLat+pad),
    spansAntimeridian,cx,cy,r:radius*zoom
  };
}
function updateScaleBar(){
  const el=document.getElementById("scaleBar");
  if(!el)return;
  const metersPerPx=6371000/Math.max(1,radius*zoom);
  const targetMeters=metersPerPx*105;
  const pow10=Math.pow(10,Math.floor(Math.log10(targetMeters)));
  let nice=pow10;
  for(const m of [1,2,5,10])if(m*pow10>=targetMeters*0.65){nice=m*pow10;break}
  const px=Math.round(nice/metersPerPx);
  el.querySelector("span").textContent=nice>=1000?(nice/1000)+" km":nice+" m";
  el.querySelector("i").style.width=px+"px";
}
function drawDetail(vecBlend,mix){
  if(detail.width!==overlay.width||detail.height!==overlay.height){
    detail.width=overlay.width;detail.height=overlay.height;dc.setTransform(pixel,0,0,pixel,0,0);
  }
  dc.clearRect(0,0,w,h);
  const showRegions=layers.borders||layers.cultures;
  const needGeo=zoom>=3&&layers.geography;
  if(!showRegions&&!needGeo)return;
  const viewBox=showRegions?computeViewBox(world.quaternion.clone().invert()):null;
  if(showRegions&&vecBlend>0.01){
    drawVectorTerritories(dc,w,h,project,pos,zoom,vecBlend,viewBox,()=>{dirty=true},mix);
  }
  if(needGeo){
    if(!geography){loadDetail();return}
    if(!geography.loading){
      const margin=radius*zoom*.19;
      for(const lines of [geography.coasts,geography.rivers]){
        dc.beginPath();
        for(const [,,coords,mid] of lines){
          const center=project(mid);
          if(center.z<0||center.x< -margin||center.x>w+margin||center.y< -margin||center.y>h+margin)continue;
          for(let i=0;i<coords.length;i+=2){
            const p=project(pos([coords[i]/1000,coords[i+1]/1000]));
            if(i===0)dc.moveTo(p.x,p.y);else dc.lineTo(p.x,p.y);
          }
        }
        dc.strokeStyle=lines===geography.coasts?"#d6f0fdc9":"#76cdf0b0";dc.lineWidth=zoom>14?1.5:1;dc.stroke();
      }
    }
  }
  let polityBoxes=[];
  if(showRegions&&layers.labels&&vecBlend>0.15){
    const eventBoxes=[];
    for(const l of labels){
      const q=project(l.node);
      if(q.z>0)eventBoxes.push({x:q.x,y:q.y,halfW:42,halfH:24});
    }
    polityBoxes=drawPolityLabels(dc,w,h,project,pos,zoom,lang,vecBlend*mix,viewBox,eventBoxes);
  }
  if(!needGeo||!geography||geography.loading)return;
  const occupied=[];
  dc.font="13px Segoe UI, Microsoft Yahei, sans-serif";
  for(const item of geography.cities){
    const p=project(item.at(-1));
    if(p.z<=0||p.x<0||p.x>w||p.y<70||p.y>h-90)continue;
    if(occupied.some(q=>Math.abs(q.x-p.x)<110&&Math.abs(q.y-p.y)<42))continue;
    if(labels.some(l=>{const q=project(l.node);return q.z>0&&Math.hypot(q.x-p.x,q.y-p.y)<48}))continue;
    if(polityBoxes.some(b=>Math.abs(p.x+28-b.x)<b.halfW+28&&Math.abs(p.y-b.y)<b.halfH+10))continue;
    occupied.push(p);
    const name=lang?item[2]:item[4]||item[2];
    dc.fillStyle="#ecf6ff";dc.lineWidth=3;dc.strokeStyle="#0e2236b0";dc.lineJoin="round";
    dc.fillRect(p.x-1.5,p.y-1.5,3,3);dc.strokeText(name,p.x+6,p.y+4);dc.fillText(name,p.x+6,p.y+4);
  }
  dc.fillStyle="#071423ca";dc.fillRect(cx-92,h*.79-15,184,24);dc.textAlign="center";
  dc.fillStyle="#d0e5f5";dc.fillText(lang?"Modern geography":"现代地理参考",cx,h*.79+2);dc.textAlign="start";
}
function drawMarkers(){
  visibleMarkers=[];
  if(zoom<1.85||tour!==null)return;
  for(const item of markers){
    const p=project(item.node);
    if(p.z<=0||p.x<0||p.y<65||p.x>w||p.y>h-90)continue;
    if(labels.some(l=>{const q=project(l.node);return q.z>0&&Math.hypot(p.x-q.x,p.y-q.y)<15}))p.x+=24;
    const group=visibleMarkers.find(g=>Math.hypot(p.x-g.x,p.y-g.y)<24);
    if(group)group.items.push(item);else visibleMarkers.push({...p,items:[item]});
  }
  for(const {x,y,items} of visibleMarkers){
    const grouped=items.length>1;
    circle(x,y,grouped?12:6,"#ffe3ab");circle(x,y,grouped?10.5:4.6,"#0f3045");
    ctx.fillStyle="#fff3d5";ctx.font="bold 12px sans-serif";ctx.textAlign="center";
    if(grouped)ctx.fillText(items.length,x,y+4);
    else if(zoom>5){
      ctx.font="14px sans-serif";ctx.shadowColor="#000";ctx.shadowBlur=5;
      ctx.fillText(items[0].title[lang],x,y-12);ctx.shadowBlur=0;
    }
  }
}
function softwareGlobe(r,blend,mix){
  if(!terrain.image) return;
  if(!pixels){
    const source=document.createElement("canvas");
    source.width=2048;source.height=1024;
    const c=source.getContext("2d");
    c.drawImage(terrain.image,0,0,2048,1024);
    pixels=c.getImageData(0,0,2048,1024).data;
  }
  const size=Math.min(1100,Math.round(r*2));
  const extent=Math.min(r,Math.max(w,h));
  canvas.width=canvas.height=size;
  Object.assign(canvas.style,{left:(cx-extent)+"px",top:(cy-extent)+"px",width:extent*2+"px",height:extent*2+"px"});
  const c=canvas.getContext("2d"),img=c.createImageData(size,size);
  const a=Math.sin(lat*rad),b=Math.cos(lat*rad);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const u=(2*x/size-1)*extent/r,v=(1-2*y/size)*extent/r,z=Math.sqrt(1-u*u-v*v);
    if(!Number.isFinite(z))continue;
    const lng=Math.atan2(u,z*b-v*a)/rad+lon,theta=Math.asin(v*b+z*a)/rad;
    const i=4*(clamp(Math.floor((90-theta)*1024/180),0,1023)*2048+((Math.floor((lng+180)*2048/360)%2048+2048)%2048));
    const j=4*(y*size+x),light=.32+.85*Math.max(0,-.48*u+.55*v+.72*z);
    const grid=layers.grid&&(Math.abs(lng/15-Math.round(lng/15))<.006||Math.abs(theta/15-Math.round(theta/15))<.006)?28:0;
    for(let k=0;k<3;k++)img.data[j+k]=pixels[i+k]*light+[3,11,20][k]+[70,145,230][k]*Math.pow(1-z,5)+grid;
    if(mapData&&blend>0){
      const p=(Math.floor((i/4)%2048*2)+Math.floor(Math.floor(i/8192)*2)*4096)*4;
      const alpha=mapData[p+3]/255*blend*mix;
      const oldAlpha=priorMapData?priorMapData[p+3]/255*blend*(1-mix):0;
      for(let k=0;k<3;k++){
        img.data[j+k]=img.data[j+k]*(1-alpha-oldAlpha)+mapData[p+k]*alpha+(priorMapData?.[p+k]||0)*oldAlpha;
      }
    }
    img.data[j+3]=255;
  }
  c.putImageData(img,0,0);
}
function renderWorld(mix){
  material.uniforms.mapMix.value=mix;
  const r=radius*zoom;
  world.rotation.set(lat*rad,-lon*rad,0);
  camera.left=-cx/r;camera.right=(w-cx)/r;camera.top=cy/r;camera.bottom=(cy-h)/r;camera.updateProjectionMatrix();
  modelBox=null;
  const showRegions=layers.borders||layers.cultures;
  const vecBlend=showRegions?clamp((zoom-2.0)/0.6,0,1):0;
  material.uniforms.borders.value=showRegions?(1-vecBlend):0;
  if(webgl){
    if(tileLayer){
      tileLayer.update({
        zoom,lon,lat,radius,cx,cy,w,h,
        invQuat:world.quaternion.clone().invert(),
        enabled:layers.hdTiles,
        relief:layers.relief,
        grid:Number(layers.grid)
      });
    }
    if(tour!==null&&route&&!route.point){
      const samples=paths[0].samples;
      const at=tour*(samples.length-1),i=Math.min(Math.floor(at),samples.length-2);
      const p=samples[i].clone().lerp(samples[i+1],at-i).applyQuaternion(world.quaternion);
      const dx=project(samples[i+1]).x-project(samples[i]).x;
      const size=mobile?15:22;
      model(route.year,p.z>.05?tour:null,p,size/r,dx,tour*samples.length*.16);
      if(p.z>.05)modelBox={x:cx+p.x*r,y:cy-p.y*r-size*1.45,width:size*3.4};
    }else model(null,null);
    webgl.render(scene,camera);
  }else softwareGlobe(r,material.uniforms.borders.value,mix);
  canvas.style.filter="drop-shadow(0 0 5px #499aff99) drop-shadow(0 0 26px #1869bf5c)";
  drawDetail(vecBlend,mix);
  updateScaleBar();
  dirty=false;
}
function project(p){
  const v=p.clone().applyQuaternion(world.quaternion);
  return {x:cx+v.x*radius*zoom,y:cy-v.y*radius*zoom,z:v.z};
}
function circle(x,y,r,fill){
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
}
function glow(x,y,r,strength){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,"rgba(255,198,72,"+strength+")");g.addColorStop(1,"rgba(255,137,20,0)");
  circle(x,y,r,g);
}
function line(data,color,width,first=0,last=data.length-1){
  ctx.beginPath();let pen=false;
  for(let i=first;i<=last;i++){
    const p=data[i];
    if(p.z<0){pen=false;continue}
    if(pen)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y);
    pen=true;
  }
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
}
function drawRoutes(time){
  ctx.clearRect(0,0,w,h);
  ctx.lineCap="round";ctx.lineJoin="round";
  if(route.point&&tour!==null){
    const p=project(labels[0].node);
    if(p.z>0){
      const phase=(tour*4)%1;
      ctx.strokeStyle="rgba(255,212,131,"+(1-phase)+")";ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(p.x,p.y,10+phase*64,0,Math.PI*2);ctx.stroke();
    }
  }
  if(layers.route&&!route.point)paths.forEach(({samples},index)=>{
    const data=samples.map(project);
    line(data,"#fc811a45",index?4:7);
    ctx.shadowBlur=8;ctx.shadowColor="#ff861b";
    line(data,index?"#ffca72be":"#ffba48",index?1.4:3);
    ctx.shadowBlur=0;
    if(index===0)line(data,"#fff1ac",1.3);
    const t=tour===null?(time*.000054+index*.22)%1:tour;
    const head=Math.floor(t*(samples.length-1));
    if(!index && tour!==null)line(data,"#fff4cb",3,0,head);
    const p=data[head];
    if(p.z>0&&(!index||tour===null)){
      glow(p.x,p.y,index?9:18,.75);circle(p.x,p.y,index?1.8:3.5,"#fffde1");
    }
  });
  const occupied=[];
  if(modelBox)occupied.push(modelBox);
  for(const label of labels){
    const {el,node,idx,major}=label;
    const {x,y,z}=project(node);
    el.hidden=true;
    if(z<.025||x<0||x>w||y<0||y>h)continue;
    const focus=idx===selected;
    if(layers.route||layers.labels){
      const r=major||focus?5:3.1;
      glow(x,y,r*3.8,.8);circle(x,y,r+1.5,"#99541c");circle(x,y,r,"#ffe3a0");circle(x,y,r*.55,"#fffbee");
      if(major||focus){
        ctx.strokeStyle="#ffda89";ctx.lineWidth=1.3;
        ctx.beginPath();ctx.arc(x,y,r+4,0,Math.PI*2);ctx.stroke();
      }
    }
    if(!layers.labels)continue;
    const width=label.width;
    const sign=label.order%2===0?-1:1;
    const base=mobile?31:major?48:38;
    for(const offset of [sign*base,-sign*base,sign*(base+29),-sign*(base+29)]){
      const ly=y+offset;
      if(x-width/2<4||x+width/2>w-4||ly<62||ly>h-95)continue;
      if(occupied.some(a=>Math.abs(a.x-x)<(a.width+width)/2+8&&Math.abs(a.y-ly)<(a===modelBox?modelBox.width/2:25)))continue;
      if(labels.some(other=>{
        const q=project(other.node);
        return q.z>0 && Math.abs(q.x-x)<width/2+4 && Math.abs(q.y-ly)<16;
      }))continue;
      occupied.push({x,y:ly,width});
      ctx.strokeStyle="#fce3a5ba";ctx.lineWidth=.9;
      ctx.beginPath();ctx.moveTo(x,y+Math.sign(offset)*(major?10:5));ctx.lineTo(x,ly-Math.sign(offset)*12);ctx.stroke();
      el.hidden=false;el.style.left=x+"px";el.style.top=ly+"px";break;
    }
  }
}
function buildLabels(){
  places.replaceChildren();
  labels=[];
  route.points.forEach((point,idx)=>{
    if(!point[2])return;
    const el=document.createElement("button"),major=idx===0||idx===route.points.length-1;
    el.className="place"+(major?" major":"");el.textContent=point[2+lang];
    el.onclick=()=>onPlace(idx);
    places.append(el);
    labels.push({idx,major,el,node:pos(point),order:labels.length,width:el.offsetWidth});
  });
  labels.sort((a,b)=>Number(b.major)-Number(a.major));
}
function seek(t){
  tour=t;
  if(route.point){
    const [x,y]=route.points[0];
    target=[x+9*Math.sin(2*Math.PI*t),y,1+1.28*Math.sin(Math.PI*t)];
    return;
  }
  const {samples}=paths[0];
  const amount=t*(samples.length-1),i=Math.floor(amount);
  const p=samples[i].clone().lerp(samples[Math.min(i+1,samples.length-1)],amount-i).normalize();
  target=[Math.atan2(p.x,p.z)/rad,Math.asin(p.y)/rad,Math.max(1.35,route.center[2])* (mobile?1:1.22)];
}
function frame(time){
  if(target){
    const dx=((target[0]-lon)%360+540)%360-180,dy=target[1]-lat,dz=target[2]-zoom;
    const rate=matchMedia("(prefers-reduced-motion: reduce)").matches?1:.095;
    lon+=dx*rate;lat+=dy*rate;zoom+=dz*rate;dirty=true;
    if(Math.abs(dx)+Math.abs(dy)+Math.abs(dz)<.002)target=null;
  }
  const mix=(layers.borders||layers.cultures)?transitionMix(time):1;
  if(dirty||mix!==renderedMix){
    renderWorld(mix);
    renderedMix=mix;
    if(mix===1)priorMapData=null;
  }
  if(route)drawRoutes(time);else ctx.clearRect(0,0,w,h);
  drawMarkers();
  document.body.classList.toggle('closeup',zoom>1.36&&!!route);
  const readout=document.getElementById("zoomValue");
  if(readout)readout.textContent=zoom.toFixed(1)+"×";
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
const pointers=new Map();
let before=0,dragged=false;
function distance(){
  const [a,b]=[...pointers.values()];
  return Math.hypot(a.x-b.x,a.y-b.y);
}
function manual(){target=null;onManual()}
stage.addEventListener("pointerdown",e=>{
  if(e.target.closest("button"))return;
  stage.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});dragged=false;
  if(pointers.size===2)before=distance();
});
stage.addEventListener("pointermove",e=>{
  const point=pointers.get(e.pointerId);
  if(!point)return;
  const dx=e.clientX-point.x,dy=e.clientY-point.y;
  if(!dragged&&Math.abs(dx)+Math.abs(dy)<3)return;
  dragged=true;manual();point.x=e.clientX;point.y=e.clientY;
  if(pointers.size===2){
    const d=distance();zoom=clamp(zoom*d/Math.max(1,before),.62,maxZoom);before=d;
  }else{
    lon-=dx*60/(radius*zoom);lat=clamp(lat+dy*60/(radius*zoom),-88,88);
  }
  dirty=true;
});
stage.addEventListener("pointerup",e=>{
  pointers.delete(e.pointerId);
  if(!dragged){
    const group=visibleMarkers.find(p=>Math.hypot(p.x-e.clientX,p.y-e.clientY)<15);
    if(group){chooseMarker(group.items.map(m=>m.index));return}
    const hit=labels.find(l=>{
      const p=project(l.node);return p.z>0&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<15;
    });
    if(hit&&(layers.labels||layers.route))return onPlace(hit.idx);
    const x=(e.clientX-cx)/(radius*zoom),y=(cy-e.clientY)/(radius*zoom);
    if((layers.borders||layers.cultures)&&x*x+y*y<=1){
      const p=new THREE.Vector3(x,y,Math.sqrt(1-x*x-y*y)).applyQuaternion(world.quaternion.clone().invert());
      onRegion(regionAt(Math.atan2(p.x,p.z)/rad,Math.asin(clamp(p.y,-1,1))/rad,lang));
    }
  }
});
stage.addEventListener("pointercancel",e=>pointers.delete(e.pointerId));
stage.addEventListener("wheel",e=>{
  e.preventDefault();manual();
  const x=(e.clientX-cx)/(radius*zoom),y=(cy-e.clientY)/(radius*zoom);
  const next=clamp(zoom*Math.exp(-e.deltaY*.002),.62,maxZoom);
  if(x*x+y*y<1){
    const p=new THREE.Vector3(x,y,Math.sqrt(1-x*x-y*y)).applyQuaternion(world.quaternion.clone().invert());
    const u=x*zoom/next,v=y*zoom/next;
    if(u*u+v*v<1){
      const z=Math.sqrt(1-u*u-v*v);
      lat=clamp((Math.asin(clamp(p.y/Math.hypot(v,z),-1,1))-Math.atan2(v,z))/rad,-89.9,89.9);
      lon=(Math.atan2(p.x,p.z)-Math.atan2(u,z*Math.cos(lat*rad)-v*Math.sin(lat*rad)))/rad;
    }
  }
  zoom=next;dirty=true;
},{passive:false});
stage.onkeydown=e=>{
  const controls={ArrowUp:[0,6],ArrowDown:[0,-6],ArrowLeft:[-6,0],ArrowRight:[6,0]};
  if(controls[e.key]){
    e.preventDefault();manual();const [a,b]=controls[e.key];lon+=a;lat=clamp(lat+b,-88,88);dirty=true;
  }
};
export const globe={
  setup(place,move,region){onPlace=place;onManual=move;onRegion=region},
  resize,
  empty(){route=null;labels=[];paths=[];places.replaceChildren();tour=null;target=null;dirty=true},
  mapped(){
    if(!webgl){
      mapData=mapPixels().data;
      priorMapData=transitionMix(performance.now())<1?mapPixels(true).data:null;
    }
    const showRegions=layers.borders||layers.cultures;
    const vecBlend=showRegions?clamp((zoom-2.0)/0.6,0,1):0;
    material.uniforms.borders.value=showRegions?(1-vecBlend):0;dirty=true;
  },
  markers(events,selectedId,choose){
    markers=events.map((r,index)=>({index,title:r.title,node:pos(r.points[0]),id:r.id})).filter(m=>m.id!==selectedId);
    chooseMarker=choose;
  },
  route(data,language,near=false){
    route=data;lang=language;tour=null;selected=-1;
    paths=[data.points,...(data.branches||[])].map(makePath);
    buildLabels();target=near?[...route.points[0].slice(0,2),zoom]:route.center;
  },
  language(value){dirty=true;lang=value;if(route)buildLabels()},
  focus(idx){selected=idx;const [x,y]=route.points[idx];target=[x,y,Math.max(zoom,1.45)]},
  distance(idx){return route.point?0:paths[0].stations[idx]/(paths[0].samples.length-1)},
  clear(){selected=-1},
  reset(){selected=-1;tour=null;target=route?.center||[72,29,1]},
  zoom(factor){onManual();target=[lon,lat,clamp((target?.[2]??zoom)*factor,.62,maxZoom)]},
  layers,
  toggle(key){
    layers[key]=!layers[key];
    if(key==="borders"||key==="cultures"){
      setVisibility({polities:layers.borders,cultures:layers.cultures});
      if(!webgl)mapData=mapPixels().data;
    }
    const showRegions=layers.borders||layers.cultures;
    const vecBlend=showRegions?clamp((zoom-2.0)/0.6,0,1):0;
    material.uniforms.grid.value=Number(layers.grid);
    material.uniforms.borders.value=showRegions?(1-vecBlend):0;
    dirty=true;
  },
  seek,
  end(){tour=null;dirty=true}
};
