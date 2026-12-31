import {alignTaiwan,taiwanAt,taiwanNames} from "./maps/taiwan.js";
import {applyRegionalDates, handoverStatus, CHINA} from "./maps/handover.js";
import {polityColorKey,territoryFillOpacity} from "./maps/polity-colors.js";
import * as THREE from "./three.js";
import { years,transitionYears } from "./maps/years.js";
import { applyEarlyChinaOutline,earlyChinaOutline } from "./maps/early-china.js";

import {zhouMacro} from "./maps/eastern-zhou.js";
import {chinaKey,chinaName,chinaColor,chinaLabel,mergeChina} from "./maps/china-stages.js";
const regionalRows=new WeakSet();
const fallbackNames={"Zhou states":"周代诸国","Han Empire":"汉朝",Han:"汉朝",Jin:"晋朝","Toba Wei":"北魏","Sui Empire":"隋朝","Tang Empire":"唐朝","Song Empire":"宋朝","Great Khanate":"大汗国（元朝）","Ming Chinese Empire":"明朝","Ming Empire":"明朝","Qing Empire":"清朝","Manchu Empire":"清朝",China:"中国",Japan:"日本",Korea:"朝鲜半岛",Tibet:"西藏地区"};
const palette=["#d88962","#86b28e","#a996c3","#dfb769","#61aab1","#a8b67a","#cc7b76","#779ec7","#d3a789","#84bca7"];
const map=document.createElement("canvas");
map.width=4096;map.height=2048;
const c=map.getContext("2d");
export const texture=new THREE.CanvasTexture(map);
const previousMap=map.cloneNode();
const previousContext=previousMap.getContext("2d");
export const previousTexture=new THREE.CanvasTexture(previousMap);
let previousYear,transitionStart=-Infinity;
const motion=matchMedia("(prefers-reduced-motion: reduce)");
const transitionDuration=360;
for(const layer of [texture,previousTexture]){
  layer.wrapS=THREE.RepeatWrapping;
  layer.wrapT=THREE.ClampToEdgeWrapping;
  layer.minFilter=THREE.LinearMipmapLinearFilter;
  layer.magFilter=THREE.LinearFilter;
}
export function transitionMix(now){
  if(motion.matches)return 1;
  const t=Math.min(1,Math.max(0,(now-transitionStart)/transitionDuration));
  return t*t*(3-2*t);
}

const cache=new Map();
const detailCache=new Map();
const detailPending=new Set();
const CACHE_LIMIT=32,DETAIL_CACHE_LIMIT=18,COLOR_CACHE_LIMIT=4096;
let generation=0,regions=[],visibleYear;
let visibleHandover, previousHandover;
let visibleOutline, previousOutline;
const activeKeys=extra=>new Set([visibleYear,visibleOutline,previousYear,previousOutline,...(extra||[])]);
function touchCache(store,key){
  if(!store.has(key))return;
  const val=store.get(key);
  store.delete(key);
  store.set(key,val);
}
function putCache(store,key,val,limit,pinned){
  if(store.has(key))store.delete(key);
  store.set(key,val);
  if(store.size<=limit)return;
  for(const k of store.keys()){
    if(store.size<=limit)break;
    if(pinned&&pinned.has(k))continue;
    store.delete(k);
  }
}
const datedRows = new WeakMap();
const earlyRows = new WeakMap();
function rowsFor(lookup, snapshot, state, outline){
  let rows=lookup.get(snapshot);
  if(rows&&outline!==undefined&&outline!==snapshot){
    if(!earlyRows.has(rows))earlyRows.set(rows,new Map());
    const variants=earlyRows.get(rows);
    if(!variants.has(outline))variants.set(outline,typeof outline==="string"?mergeChina(rows,lookup.get(outline),snapshot):applyEarlyChinaOutline(rows,snapshot,lookup.get(outline),outline));
    rows=variants.get(outline);
  }
  if(!rows || !state)return rows;
  const key=state.regionalKey??((state.hongKongOwner===CHINA?1:0)+(state.tibetAfterAgreement?2:0));
  const variant=key+"|"+state.taiwan.start;
  if(!datedRows.has(rows))datedRows.set(rows,new Map());
  const alternatives=datedRows.get(rows);
  if(!alternatives.has(variant)){
    const dated=key?applyRegionalDates(rows,state):rows;
    alternatives.set(variant,alignTaiwan(dated,state.taiwan,lookup===detailCache));
  }
  return alternatives.get(variant);
}

export function drawHandoverLabels(ctx,w,h,project,pos,zoom,lang){
  if(!showPolities || !visibleHandover?.showMacao || zoom<2.35)return;
  const labels=[
    [113.545,22.203,visibleHandover.macaoOwner,["澳门","Macao"]],
    [114.17,22.31,visibleHandover.hongKongOwner,["香港","Hong Kong"]]
  ];
  ctx.save();
  ctx.font="600 13px Segoe UI, Microsoft YaHei, sans-serif";
  ctx.textBaseline="middle";
  for(const [lon,lat,owner,name] of labels){
    const p=project(pos([lon,lat]));
    if(p.z<=0 || p.x<0 || p.x>w || p.y<0 || p.y>h)continue;
    const country=owner===CHINA?["中国","China"]:owner==="Portugal"?["葡萄牙","Portugal"]:["英国","UK"];
    const label=name[lang]+" · "+country[lang];
    const isMacao=lon<114;
    const width=ctx.measureText(label).width;
    const x=isMacao?p.x-width-14:p.x+14;
    const y=p.y+(isMacao?16:-16);
    ctx.fillStyle="#0b192df2";
    ctx.fillRect(x-5,y-10,width+10,20);
    ctx.fillStyle=colorFor(name[1],owner);
    ctx.beginPath();ctx.arc(p.x,p.y,3.7,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#fff1da";ctx.fillText(label,x,y);
  }
  ctx.restore();
}
// Capital-city markers. The dataset carries one row per city-and-dynasty,
// so the same place can hold the capital in several periods (Luoyang, for
// instance). The caller passes the rows whose capital period covers the
// year on screen, and the label follows the regime that actually held the
// city in that year.
export function drawCapitalMarkers(ctx,w,h,project,pos,zoom,lang,rows,year,occupied){
  const hits=[];
  if(!rows?.length||year===null||year===undefined)return hits;
  // Capitals belong to the territory map, so they follow the polity layer.
  if(!showPolities||zoom<2.05)return hits;
  const placed=occupied||[];
  ctx.save();
  ctx.font="600 12px \"Songti SC\",\"Noto Serif CJK SC\",Georgia,serif";
  ctx.textBaseline="middle";
  ctx.textAlign="left";
  for(const row of rows){
    const p=project(pos([row.lon,row.lat]));
    // In 2D the projection always reports z=1, so the horizon test only
    // applies in 3D. The screen-bounds test covers both.
    if(p.z<=0||p.x<18||p.x>w-18||p.y<76||p.y>h-96)continue;
    const label=lang?row.cityEn:row.city;
    const width=ctx.measureText(label).width;
    const left=p.x+9,right=left+width;
    if(right>w-6)continue;
    // Keep labels from stacking on top of one another or over polity names.
    if(placed.some(b=>Math.abs(b.y-p.y)<17&&left<b.right+5&&right>b.left-5))continue;
    placed.push({left,right,y:p.y});

    ctx.beginPath();
    ctx.arc(p.x,p.y,4.6,0,Math.PI*2);
    ctx.fillStyle="#0b192df2";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p.x,p.y,2.9,0,Math.PI*2);
    ctx.fillStyle="#ffdf9e";
    ctx.fill();

    ctx.fillStyle="#0b192df0";
    ctx.fillRect(left-4,p.y-9,width+8,18);
    ctx.fillStyle="#fff1da";
    ctx.fillText(label,left,p.y);

    hits.push({x:p.x,y:p.y,city:row});
  }
  ctx.restore();
  return hits;
}

let showPolities=true,showCultures=false;
let i18n={},aliasColor=new Map(),ownColor=new Set(),colorCache=new Map(),metaReady=false,metaPromise=null;

export function ensureMeta(){
  if(metaReady)return Promise.resolve();
  if(metaPromise)return metaPromise;
  metaPromise=Promise.all([
    fetch("data/polity_i18n.json").then(r=>r.ok?r.json():{}).catch(()=>({})),
    fetch("data/polities.json").then(r=>r.ok?r.json():{polities:[]}).catch(()=>({polities:[]}))
  ]).then(([dict,reg])=>{
    i18n=dict||{};
    aliasColor=new Map();
    ownColor=new Set();
    for(const p of reg.polities||[]){
      if(!p.color)continue;
      for(const a of p.aliases||[])aliasColor.set(polityColorKey(a),p.color);
      if(p.en)aliasColor.set(polityColorKey(p.en),p.color);
      if(p.ownColor){
        for(const a of p.aliases||[])ownColor.add(polityColorKey(a));
        if(p.en)ownColor.add(polityColorKey(p.en));
      }
    }
    colorCache.clear();
    metaReady=true;
  });
  return metaPromise;
}

export function configureTexture(maxAnisotropy){
  for(const layer of [texture,previousTexture]){
    layer.anisotropy=Math.min(8,Math.max(1,maxAnisotropy||1));
    layer.needsUpdate=true;
  }
}

export function nearest(year){
  const start=transitionYears.findLast(y=>y<=year)??-Infinity;
  const end=transitionYears.find(y=>y>year)??Infinity;
  const candidates=years.filter(y=>y>=start&&y<end);
  return candidates.reduce((a,b)=>Math.abs(year-b)<=Math.abs(year-a)?b:a);
}

function classify(name,owner){
  return i18n[name]?.kind||i18n[owner]?.kind||"polity";
}

function isVisible(name,owner){
  const kind=classify(name,owner);
  return kind==="polity"?showPolities:showCultures;
}

export function translate(name,lang){
  if(!name)return name;
  if(lang)return name;
  return taiwanNames.get(name)||i18n[name]?.zh||chinaName(name)||fallbackNames[name]||name;
}

function colorFor(name,owner){
  const cacheKey=(typeof visibleOutline==="string"?"1|":"0|")+(name||"")+"|"+(owner||"");
  const cached=colorCache.get(cacheKey);
  if(cached)return cached;
  let result;
  if(name==="Taiwan Island")result="#8eaba2";
  else if(name==="Taiwan"||name==="Taiwan (Republic of China administration)")result="#83b3c6";
  else if(typeof visibleOutline==="string"&&chinaColor(name))result=chinaColor(name);
  else{
    const nameKey=polityColorKey(name);
    const own=ownColor.has(nameKey)?aliasColor.get(nameKey):null;
    if(own)result=own;
    else{
      const key=polityColorKey(owner||name);
      const mapped=aliasColor.get(key)||aliasColor.get(nameKey);
      if(mapped)result=mapped;
      else{
        const raw=key;
        const norm=raw.toLowerCase()
          .replace(/\b(empire|kingdom|dynasty|republic|states?|sultanate|khanate|caliphate|duchy|principality|emirate|of|the)\b/g,"")
          .replace(/[^a-z0-9]/g,"")||raw;
        let hash=73;
        for(const char of norm)hash=(hash*31+char.charCodeAt(0))|0;
        result=palette[Math.abs(hash)%palette.length];
      }
    }
  }
  if(colorCache.size>=COLOR_CACHE_LIMIT)colorCache.delete(colorCache.keys().next().value);
  colorCache.set(cacheKey,result);
  return result;
}

function renderMacro(snapshot){
  const list=rowsFor(cache,snapshot,visibleHandover,visibleOutline);
  if(!list)return;
  c.clearRect(0,0,map.width,map.height);
  c.lineJoin="round";c.lineWidth=1.6;
  regions=[];
  for(const row of list){
    const [name,owner,rings,style]=row;
    c.lineWidth=regionalRows.has(row)?.55:1.6;
    if(!isVisible(name,owner))continue;
    const kind=classify(name,owner);
    const shape=new Path2D();
    for(const ring of rings){
      for(let i=0;i<ring.length;i+=2){
        const x=(ring[i]+18000)*map.width/36000,y=(9000-ring[i+1])*map.height/18000;
        if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y);
      }
      shape.closePath();
    }
    c.fillStyle=colorFor(name,owner);
    c.globalAlpha=territoryFillOpacity(name,owner,kind,style,regionalRows.has(row));
    c.fill(shape,"evenodd");
    c.globalAlpha=kind==="polity"?.93:kind==="culture"?.80:.68;
    c.strokeStyle=style==="administration"?"#b3d1eb":kind==="culture"?"#f0d399":kind==="peoples"?"#9ec8e8":"#f6dca7";
    c.setLineDash(style?[5,4]:[]);
    c.stroke(shape);
    regions.push({name,owner,shape});
  }
  c.globalAlpha=1;
  texture.needsUpdate=true;
}

export function setVisibility({polities,cultures}){
  const nextP=polities!==undefined?Boolean(polities):showPolities;
  const nextC=cultures!==undefined?Boolean(cultures):showCultures;
  if(nextP===showPolities&&nextC===showCultures)return false;
  showPolities=nextP;showCultures=nextC;
  transitionStart=-Infinity;
  if(visibleYear!==undefined)renderMacro(visibleYear);
  return true;
}

export async function drawTerritories(year, date={year}){
  const status={...handoverStatus(date),taiwan:taiwanAt(date)};
  const outline=chinaKey(year)??earlyChinaOutline(year);
  const stamp=++generation;
  const snapshot=nearest(year);
  await ensureMeta();
  if(stamp!==generation)return;
  const sameYear=visibleYear===snapshot;
  const changed=visibleHandover?.taiwan!==status.taiwan || visibleOutline!==outline || visibleHandover?.hongKongOwner!==status.hongKongOwner ||
    visibleHandover?.macaoOwner!==status.macaoOwner ||
    visibleHandover?.showMacao!==status.showMacao ||
    visibleHandover?.tibetAfterAgreement!==status.tibetAfterAgreement ||
    visibleHandover?.regionalKey!==status.regionalKey;
  if(sameYear && !changed)return snapshot;
  const needed=new Set(outline!=null?[snapshot,outline]:[snapshot]);
  const pinned=activeKeys(needed);
  const missing=[];
  for(const key of needed){
    const hasBoth=cache.has(key)&&(typeof key!=="string"||detailCache.has(key));
    if(hasBoth){
      touchCache(cache,key);
      if(typeof key==="string")touchCache(detailCache,key);
    }else missing.push(key);
  }
  await Promise.all(missing.map(async key=>{
    const response=await fetch("maps/"+key+".json");
    if(!response.ok)throw Error(key);
    const rows=await response.json();
    // A late response carries the old view's pinned keys and could evict the current map.
    if(stamp!==generation)return;
    if(typeof key==="string"){
      const macro={rows:zhouMacro(rows.rows),edges:{},drops:rows.drops};
      for(const [group,items] of Object.entries(rows.edges))macro.edges[group]=zhouMacro(items);
      for(const row of [...rows.rows,...macro.rows])regionalRows.add(row);
      putCache(detailCache,key,rows,DETAIL_CACHE_LIMIT,pinned);
      putCache(cache,key,macro,CACHE_LIMIT,pinned);
    }else putCache(cache,key,rows,CACHE_LIMIT,pinned);
  }));
  if(stamp!==generation)return;
  transitionStart=-Infinity;
  if((!sameYear||visibleOutline!==outline)&&visibleYear!==undefined&&!motion.matches){
    previousHandover=visibleHandover;
    previousYear=visibleYear;
    previousOutline=visibleOutline;
    previousContext.globalCompositeOperation="copy";
    previousContext.drawImage(map,0,0);
    previousTexture.needsUpdate=true;
    transitionStart=performance.now();
  }
  visibleHandover=status;
  visibleOutline=outline;
  renderMacro(snapshot);
  visibleYear=snapshot;
  return snapshot;
}

export function ensureDetail(snapshot,onLoaded){
  const target=snapshot??visibleYear;
  if(target===undefined)return;
  if(detailCache.has(target)){touchCache(detailCache,target);return;}
  if(detailPending.has(target))return;
  detailPending.add(target);
  fetch("maps/detail/"+target+".json")
    .then(r=>{if(!r.ok)throw Error(r.status);return r.json()})
    .then(data=>{
      putCache(detailCache,target,data,DETAIL_CACHE_LIMIT,activeKeys());
      detailPending.delete(target);
      if((target===visibleYear||target===visibleOutline||target===previousYear||target===previousOutline)&&onLoaded)onLoaded();
    })
    .catch(()=>{detailPending.delete(target)});
}

function bboxOverlaps(bbox,view){
  if(!bbox||!view||view.spansAntimeridian)return true;
  const [minX,minY,maxX,maxY]=bbox;
  if(maxY<view.minLat||minY>view.maxLat)return false;
  if(maxX-minX>300)return true;
  return !(maxX<view.minLon||minX>view.maxLon);
}

const geometrySignatures=new WeakMap();
function ringKey(owner,ring){
  if(!geometrySignatures.has(ring)){
    let hash=2166136261;
    for(const value of ring)hash=Math.imul(hash^value,16777619);
    geometrySignatures.set(ring,`${ring.length}:${hash}`);
  }
  return polityColorKey(owner)+":"+geometrySignatures.get(ring);
}
function ringsFor(item,detail){return detail?item[Array.isArray(item[4])?4:3]:item[2]}

export function drawVectorTerritories(dc,w,h,project,pos,zoom,alpha,viewBox,onDetailReady,mix=1){
  if(visibleYear===undefined||alpha<=0.01)return;
  ensureDetail(visibleYear,onDetailReady);
  if(Number.isInteger(visibleOutline))ensureDetail(visibleOutline,onDetailReady);
  const transition=mix<1&&previousYear!==undefined;
  // Compare equal-resolution rings. Canvas paints both snapshots at their original coordinates.
  const fine=hasDetail(visibleYear,visibleOutline)&&(!transition||hasDetail(previousYear,previousOutline));
  const lookup=fine?detailCache:cache;
  let oldKeys;
  if(transition){
    const previous=rowsFor(lookup,previousYear,previousHandover,previousOutline);
    oldKeys=new Set();
    for(const item of previous){
      for(const ring of ringsFor(item,fine))oldKeys.add(ringKey(item[1],ring));
    }
    renderVectors(previous,fine,dc,w,h,project,pos,zoom,alpha*(1-mix),viewBox);
  }
  renderVectors(rowsFor(lookup,visibleYear,visibleHandover,visibleOutline),fine,dc,w,h,project,pos,zoom,alpha*mix,viewBox,oldKeys,transition?alpha*Math.sin(Math.PI*mix):0);
}

function hasDetail(snapshot,outline){
  return detailCache.has(snapshot)&&(outline==null||detailCache.has(outline));
}

function traceFlatRing(dc,changed,highlight,unwrapped,shiftX){
  const track=highlight&&changed;
  let prevX=Infinity,prevY=Infinity,started=false;
  for(let i=0;i<unwrapped.length;i++){
    const x=unwrapped[i].x+shiftX,y=unwrapped[i].y;
    if(!started){
      dc.moveTo(x,y);if(track)track.moveTo(x,y);prevX=x;prevY=y;started=true;
    }else if(i===unwrapped.length-1||Math.abs(x-prevX)+Math.abs(y-prevY)>=0.75){
      dc.lineTo(x,y);if(track)track.lineTo(x,y);prevX=x;prevY=y;
    }
  }
  if(started){dc.closePath();if(track)track.closePath()}
}

function renderVectors(features,detail,dc,w,h,project,pos,zoom,alpha,viewBox,oldKeys,accent=0){
  if(!features)return;
  const scale=detail?0.001:0.01;
  const margin=80;
  const is2D=Boolean(viewBox?.is2D);
  const wrapPx=viewBox?.wrapPx||0;
  const halfWrap=wrapPx*0.5;

  dc.save();
  dc.lineJoin="round";
  dc.lineCap="round";

  for(const item of features){
    const name=item[0],owner=item[1];
    if(!isVisible(name,owner))continue;
    const kind=classify(name,owner);
    const bbox=detail?item[2]:null;
    const rings=ringsFor(item,detail);
    const style=typeof item.at(-1)==="string"?item.at(-1):null;
    if(bbox&&!bboxOverlaps(bbox,viewBox))continue;

    dc.beginPath();
    let hasVisible=false;
    const changed=accent?new Path2D():null;
    for(const ring of rings){
      if(ring.length<6)continue;
      if(is2D&&wrapPx>0){
        const unwrapped=[];
        let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
        let prevX=0;
        for(let i=0;i<ring.length;i+=2){
          const p=project(pos([ring[i]*scale,ring[i+1]*scale]));
          let x=p.x;
          if(i>0){
            while(x-prevX>halfWrap)x-=wrapPx;
            while(x-prevX<-halfWrap)x+=wrapPx;
          }
          prevX=x;
          if(x<minX)minX=x;if(x>maxX)maxX=x;
          if(p.y<minY)minY=p.y;if(p.y>maxY)maxY=p.y;
          unwrapped.push({x,y:p.y});
        }
        if(maxY<-margin||minY>h+margin)continue;
        const highlight=oldKeys&&kind==="polity"&&!oldKeys.has(ringKey(owner,ring));
        const shifts=[0];
        if(maxX>viewBox.cx+halfWrap)shifts.push(-wrapPx);
        if(minX<viewBox.cx-halfWrap)shifts.push(wrapPx);
        for(const s of shifts){
          if(minX+s>w+margin||maxX+s<-margin)continue;
          hasVisible=true;
          traceFlatRing(dc,changed,highlight,unwrapped,s);
        }
        continue;
      }

      const projected=[];
      let frontCount=0,minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
      for(let i=0;i<ring.length;i+=2){
        const p=project(pos([ring[i]*scale,ring[i+1]*scale]));
        if(p.z>0)frontCount++;
        if(p.z>0){
          minX=Math.min(minX,p.x);maxX=Math.max(maxX,p.x);
          minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);
        }
        projected.push(p);
      }
      if(!frontCount||minX>w+margin||maxX< -margin||minY>h+margin||maxY< -margin)continue;
      hasVisible=true;
      const track=changed&&oldKeys&&kind==="polity"&&!oldKeys.has(ringKey(owner,ring));
      let prevX=Infinity,prevY=Infinity,started=false;
      for(let i=0;i<projected.length;i++){
        let {x,y,z}=projected[i];
        if(z<0){
          const dx=x-viewBox.cx,dy=y-viewBox.cy;
          const len=Math.hypot(dx,dy)||1;
          x=viewBox.cx+(dx/len)*viewBox.r;
          y=viewBox.cy+(dy/len)*viewBox.r;
        }
        if(!started){
          dc.moveTo(x,y);if(track)changed.moveTo(x,y);prevX=x;prevY=y;started=true;
        }else if(i===projected.length-1||Math.abs(x-prevX)+Math.abs(y-prevY)>=0.75){
          dc.lineTo(x,y);if(track)changed.lineTo(x,y);prevX=x;prevY=y;
        }
      }
      if(started){dc.closePath();if(track)changed.closePath()}
    }
    if(!hasVisible)continue;
    dc.fillStyle=colorFor(name,owner);
    dc.globalAlpha=territoryFillOpacity(name,owner,kind,style,regionalRows.has(item))*alpha;
    dc.fill("evenodd");
    if(regionalRows.has(item)){
      dc.setLineDash([]);
      dc.globalAlpha=.64*alpha;
      dc.strokeStyle="#efd6a2";
      dc.lineWidth=.85;
      dc.stroke();
    }else if(kind==="polity"&&!style){
      dc.setLineDash([]);
      dc.globalAlpha=0.52*alpha;
      dc.strokeStyle="#06111e";
      dc.lineWidth=2.2+Math.min(1,zoom/24);
      dc.stroke();
      dc.globalAlpha=0.92*alpha;
      dc.strokeStyle="#f6dca7";
      dc.lineWidth=1.15+Math.min(.4,zoom/60);
      dc.stroke();
    }else{
      dc.setLineDash([5,4]);
      dc.globalAlpha=(kind==="culture"?0.80:kind==="peoples"?0.68:0.58)*alpha;
      dc.strokeStyle=style==="approximate"?"#f6dca7":kind==="culture"?"#f0d399":"#9ec8e8";
      dc.lineWidth=kind==="culture"||kind==="peoples"?1.25:1.05;
      dc.stroke();
    }
    if(accent&&changed){
      dc.globalAlpha=.62*accent;
      dc.strokeStyle="#ffd586";
      dc.setLineDash(style?[5,4]:[]);
      dc.lineWidth=2.4;
      dc.shadowBlur=6;
      dc.shadowColor="#ffac44";
      dc.stroke(changed);
      dc.shadowBlur=0;
    }
  }
  dc.restore();
}

export function drawPolityLabels(dc,w,h,project,pos,zoom,lang,alpha,viewBox,occupiedLabels){
  const placed=[];
  const ancient=visibleYear<=-1500;
  if(visibleYear===undefined||zoom<(ancient?1.45:2.2)||alpha<=0.1)return placed;
  const detail=hasDetail(visibleYear,visibleOutline)?rowsFor(detailCache,visibleYear,visibleHandover,visibleOutline):null;
  if(!detail)return placed;
  const pxPerDeg=(viewBox.r*Math.PI)/180;
  const pxPerDeg2=pxPerDeg*pxPerDeg;

  const candidates=[];
  for(const item of detail){
    if(item.length<5 || (item[0]==="Hong Kong" && visibleHandover?.showMacao))continue;
    const [name,owner,bbox,anchor]=item;
    if(!isVisible(name,owner))continue;
    if(!bboxOverlaps(bbox,viewBox))continue;
    const [lx,ly,areaDeg2]=anchor;
    const kind=classify(name,owner);
    const areaPx=areaDeg2*pxPerDeg2;
    const regional=regionalRows.has(item);
    if(areaPx<(regional?(lang?740:250):kind==="polity"?1500:(ancient?1600:3200)))continue;
    const p=project(pos([lx,ly]));
    if(p.z<0.08||p.x<42||p.x>w-42||p.y<82||p.y>h-104)continue;
    candidates.push({
      regional,label:regional?chinaLabel(name,lang):translate(name,lang),
      kind,
      areaPx,
      x:p.x,
      y:p.y
    });
  }

  candidates.sort((a,b)=>{
    const ak=a.kind==="polity"?0:1,bk=b.kind==="polity"?0:1;
    if(ak!==bk)return ak-bk;
    return b.areaPx-a.areaPx;
  });

  dc.save();
  dc.textAlign="center";
  dc.textBaseline="middle";
  dc.lineJoin="round";

  const seenText=[];
  for(const item of candidates){
    if(seenText.some(s=>s.label===item.label&&Math.hypot(s.x-item.x,s.y-item.y)<220))continue;
    const isPolity=item.kind==="polity";
    const size=item.regional?Math.round(Math.min(20,Math.max(13,13+Math.log10(item.areaPx/500)*3.1))):isPolity?Math.round(Math.min(16,Math.max(12,10.5+Math.log10(item.areaPx/800)*2.2))):12;
    dc.font=isPolity
      ?`600 ${size}px "Songti SC","Noto Serif CJK SC",Georgia,serif`
      :`italic 12px "Segoe UI","Microsoft Yahei",sans-serif`;
    const halfW=dc.measureText(item.label).width*0.5+8;
    const halfH=size*0.65+4;
    if(item.x-halfW<8||item.x+halfW>w-8)continue;
    if(occupiedLabels.some(o=>Math.abs(o.x-item.x)<o.halfW+halfW&&Math.abs(o.y-item.y)<o.halfH+halfH))continue;
    if(placed.some(o=>Math.abs(o.x-item.x)<o.halfW+halfW&&Math.abs(o.y-item.y)<o.halfH+halfH))continue;

    dc.globalAlpha=(isPolity?0.94:0.78)*alpha;
    dc.lineWidth=3.6;
    dc.strokeStyle="rgba(6,16,28,0.88)";
    dc.strokeText(item.label,item.x,item.y);
    dc.fillStyle=isPolity?"#fff0c7":"#b8d7f0";
    dc.fillText(item.label,item.x,item.y);

    const box={x:item.x,y:item.y,halfW,halfH};
    placed.push(box);
    seenText.push({label:item.label,x:item.x,y:item.y});
  }

  dc.restore();
  return placed;
}

function pointInRing(lon,lat,ring,scale){
  let inside=false;
  for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
    const xi=ring[i]*scale,yi=ring[i+1]*scale;
    const xj=ring[j]*scale,yj=ring[j+1]*scale;
    if(((yi>lat)!==(yj>lat))&&(lon<(xj-xi)*(lat-yi)/((yj-yi)||1e-12)+xi))inside=!inside;
  }
  return inside;
}

export function regionAt(lon,lat,lang){
  const detail=hasDetail(visibleYear,visibleOutline)?rowsFor(detailCache,visibleYear,visibleHandover,visibleOutline):null;
  if(detail){
    for(let idx=detail.length-1;idx>=0;idx--){
      const item=detail[idx];
      const name=item[0],owner=item[1],bbox=item[2],rings=ringsFor(item,true);
      if(!isVisible(name,owner))continue;
      if(lat<bbox[1]||lat>bbox[3])continue;
      if(bbox[2]-bbox[0]<=300&&(lon<bbox[0]||lon>bbox[2]))continue;
      let inside=false;
      for(const ring of rings)if(pointInRing(lon,lat,ring,0.001))inside=!inside;
      if(inside)return translate(name,lang);
    }
  }
  const x=(lon+180)*map.width/360,y=(90-lat)*map.height/180;
  const hit=regions.findLast(r=>c.isPointInPath(r.shape,x,y,"evenodd"));
  if(hit)return translate(hit.name,lang);
}

export function mapPixels(previous=false){
  return (previous?previousContext:c).getImageData(0,0,map.width,map.height);
}

export function highlightCapital(ctx,w,h,project,pos,viewBox,center,t){
  if(!showPolities || visibleYear===undefined)return;
  const name=regionAt(center[0],center[1],1);
  if(!name)return;
  const features=rowsFor(cache,visibleYear,visibleHandover,visibleOutline)?.filter(row=>row[0]===name);
  if(!features?.length)return;
  const pulse=Math.sin(Math.PI*t)**2;
  renderVectors(features,false,ctx,w,h,project,pos,1,.24*pulse,viewBox,new Set(),pulse);
}
