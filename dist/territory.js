import * as THREE from "./three.js";
import { years } from "./maps/years.js";

const names={"Zhou states":"周代诸国","Han Empire":"汉朝",Han:"汉朝",Jin:"晋朝","Toba Wei":"北魏","Sui Empire":"隋朝","Tang Empire":"唐朝","Song Empire":"宋朝","Great Khanate":"大汗国","Ming Chinese Empire":"明朝","Ming Empire":"明朝","Qing Empire":"清朝","Manchu Empire":"清朝",China:"中国",Japan:"日本",Korea:"朝鲜半岛",Tibet:"西藏地区","Roman Empire":"罗马帝国","Eastern Roman Empire":"东罗马帝国","Byzantine Empire":"拜占庭帝国","Persian Empire":"波斯帝国","Ottoman Empire":"奥斯曼帝国","Russian Empire":"俄罗斯帝国",Russia:"俄罗斯","Mongol Empire":"蒙古帝国","Abbasid Caliphate":"阿拔斯王朝","Umayyad Caliphate":"倭马亚王朝",Egypt:"埃及",France:"法国",India:"印度",Spain:"西班牙",England:"英格兰",Portugal:"葡萄牙","United Kingdom":"英国","United States":"美国","United States of America":"美国",Germany:"德国",Italy:"意大利",Brazil:"巴西",Canada:"加拿大",Australia:"澳大利亚","Frankish Kingdom":"法兰克王国",Mongolia:"蒙古",Champa:"占城",Silla:"新罗",Goryeo:"高丽"};
const palette=["#cd8260","#84b888","#aa8cce","#d4ad63","#66adb6","#a9af74","#cf7783","#729acb","#c99d85","#85c2a7"];
const map=document.createElement("canvas");
map.width=3072;map.height=1536;
const c=map.getContext("2d");
export const texture=new THREE.CanvasTexture(map);
const cache=new Map();
let generation=0,regions=[],visibleYear;
export function nearest(year){
  return years.reduce((a,b)=>Math.abs(year-b)<=Math.abs(year-a)?b:a);
}
function color(name){
  let hash=73;
  for(const char of name) hash=(hash*31+char.charCodeAt(0))|0;
  return palette[Math.abs(hash)%palette.length];
}
export async function drawTerritories(year){
  const stamp=++generation;
  const snapshot=nearest(year);
  if(visibleYear===snapshot)return snapshot;
  if(!cache.has(snapshot)){
    const response=await fetch("maps/"+snapshot+".json");
    if(!response.ok)throw Error(snapshot);
    cache.set(snapshot,await response.json());
  }
  if(stamp!==generation)return;
  c.clearRect(0,0,map.width,map.height);
  c.lineJoin="round";c.lineWidth=1.35;
  regions=[];
  for(const [name,owner,rings] of cache.get(snapshot)){
    // Two source snapshots misdate the dynasty covering central China.
    if((snapshot===700&&name==="Sui Empire")||(snapshot===1400&&name==="Great Khanate"))continue;
    const shape=new Path2D();
    for(const ring of rings){
      for(let i=0;i<ring.length;i+=2){
        const x=(ring[i]+18000)*map.width/36000,y=(9000-ring[i+1])*map.height/18000;
        if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y);
      }
      shape.closePath();
    }
    c.fillStyle=color(owner);c.globalAlpha=.45;c.fill(shape,"evenodd");
    c.globalAlpha=.93;c.strokeStyle="#ffe8b9";c.stroke(shape);
    regions.push({name,shape});
  }
  c.globalAlpha=1;texture.needsUpdate=true;visibleYear=snapshot;
  return snapshot;
}
export function regionAt(lon,lat,lang){
  const x=(lon+180)*map.width/360,y=(90-lat)*map.height/180;
  const hit=regions.findLast(r=>c.isPointInPath(r.shape,x,y,"evenodd"));
  if(hit)return lang?hit.name:names[hit.name]||hit.name;
}
export function mapPixels(){
  return c.getImageData(0,0,map.width,map.height);
}
