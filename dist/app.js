import {ancientWorldSitesAt} from "./maps/ancient-world.js";
import {phases as islandPhases,taiwanAt,taiwanNote,taiwanSources} from "./maps/taiwan.js";
import {HANDOVER_SOURCE,TIBET_SOURCE} from "./maps/handover.js";
import {plate} from "./plates.js";
import {decorate} from "./catalog.js";
import {MIN_YEAR,MAX_YEAR,parseDate,encodeDate,displayDate,stepDate} from "./calendar.js";
import {createInspector} from "./inspector.js";
import {events,categories,editor,packError,stories} from "./library.js";
import {drawTerritories,nearest,regionAt} from "./territory.js";
import {years} from "./maps/years.js";
import {earlyChinaStages,earlyChinaStart,earlyChinaEnd,earlyChinaSitesAt,earlyChinaOutline,earlyChinaSources} from "./maps/early-china.js";
let fullList=events(),routes=fullList;
const active=new Set(JSON.parse(localStorage.getItem("atlas.types")||"null")||categories().map(c=>c.id));
import {chinaAt,chinaEnd,chinaStages,chinaSources,chinaNote,chinaPeriod} from "./maps/china-stages.js";
import {loadCapitals,capitalsForYear} from "./maps/capitals.js";
import {loadPeriods} from "./maps/periods.js";
import {SOURCE_ROWS,EXCLUDED_ROWS,DISCLAIMERS} from "./maps/sources-page.js";
let historyMode=false,historyTimer,mapYear,loading=0,culturesManual=false;
let pendingMap, pickSequence=0;
let observedHash=location.hash;
const small=matchMedia("(max-width:800px),(max-height:560px)");
const shortSidebar=matchMedia("(max-height:800px)");
let filtersExpanded;
document.body.classList.toggle("folded",small.matches);
import { globe, legacyFlatZoom } from "./globe.js";

const $=id=>document.getElementById(id);
const icons={
  explore:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.7 5.3L8 16l2.7-5.3Z"/>',
  catalog:'<rect x="3" y="4" width="6" height="16" rx="1"/><path d="M6 8h.1M12 4v16m2-15 5-1 3 15-5 1Z"/>',
  bookmark:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.2"/><path d="m16 16 5 5"/>',
  expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  shrink:'<path d="M4 9h5V4m11 5h-5V4M9 20v-5H4m11 5v-5h5"/>',
  play:'<path fill="currentColor" stroke="none" d="M6 4.2c0-1 1-1.5 1.9-1L21 11a1.2 1.2 0 0 1 0 2L7.9 20.8c-.9.5-1.9 0-1.9-1Z"/>',
  pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  next:'<path fill="currentColor" d="M5 5v14l10-7Z"/><path stroke-width="2.5" d="M18 5v14"/>',
  previous:'<path fill="currentColor" d="M19 5v14L9 12Z"/><path stroke-width="2.5" d="M6 5v14"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  layers:'<path d="m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
  target:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>'
};
const icon=key=>'<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[key]+'</svg>';
document.querySelectorAll("[data-icon]").forEach(el=>el.innerHTML=icon(el.dataset.icon));
const dialog=document.querySelector("dialog");
const text={
  stories:["专题导览","Story tours"],explore:["探索地球","Explore"],catalog:["历史事件","Events"], favorites:["我的收藏","Saved"],
  search:["搜索","Search"],full:["全屏切换","Toggle fullscreen"],layers:["地图图层","Map layers"],
  plus:["放大","Zoom in"],minus:["缩小","Zoom out"],reset:["重置视角","Reset view"],close:["关闭","Close"],
  previous:["上一事件","Previous event"],next:["下一事件","Next event"],speed:["切换播放速度","Change playback speed"],
  info:["使用说明与资料来源","Guide and sources"],year:["历史时间轴","Timeline"],stop:["结束动画","End tour"],
  stage:["三维地球，拖动或用方向键旋转","3D globe. Drag or use arrow keys to rotate."],scrub:["动画进度","Tour progress"],
  brand:["返回丝绸之路","Return to the Silk Road"],detail:["事件详情","Details"],
  geography:["近景现代地理参考","Modern geography at close range"],borders:["政权疆域","Polities & states"],cultures:["文化与族群分布","Cultures & peoples"],hdTiles:["高清卫星底图","HD satellite tiles"],relief:["地形晕渲底图","Shaded relief map"],history:["疆域演变","Territories"],edit:["管理数据","Manage data"],fold:["收起菜单","Collapse menu"],
  older:["上一幅历史地图","Earlier map"],newer:["下一幅历史地图","Later map"],labels:["地名","Place names"],route:["历史路线","Routes"],grid:["经纬网","Graticule"],
  earlyChina:["夏商西周遗址与都邑","Xia, Shang & Western Zhou sites"],
  ancientWorld:["全球考古遗址","World archaeological sites"]
};
let language=localStorage.getItem("atlas.language")==="en"?1:0;
let favorites=new Set(JSON.parse(localStorage.getItem("atlas.saved")||"[]"));
let index=routes.findIndex(r=>r.id==="journey-750"),current=routes[index],year=current.year,speed=1;
favorites=new Set([...favorites].map(id=>typeof id==="number"?"journey-"+id:id));
let playing=false,touring=false,fraction=0,auto=false,focused=-1;
let toastTimer,lastTime=0,detailMode=false,previewTime=null;
const t=(zh,en)=>language?en:zh;
const word=key=>text[key][language];
let currentDate=parseDate(year);
let unit="1";
const units=[["100","100 年","100 yr"],["10","10 年","10 yr"],["1","1 年","1 yr"],["month","1 月","1 mo"],["day","1 日","1 day"]];
function projectionLabel(){
  const flat=globe.viewMode()==="2d";
  $("viewMode").setAttribute("aria-pressed",flat);
  $("viewMode").dataset.mode=globe.viewMode();
  $("viewMode").textContent=flat?"3D":"2D";
  describe("viewMode",flat?t("切换到三维地球","Switch to 3D globe"):t("切换到平面地图","Switch to 2D map"));
  describe("stage",flat?t("二维地图，拖动或用方向键平移","2D map. Drag or use arrow keys to pan."):word("stage"));
}
$("viewMode").onclick=()=>{
  localStorage.setItem("atlas.viewMode",globe.toggleViewMode());
  projectionLabel();
  writeHash();
};
function dateTools(){
  projectionLabel();
  const menu=$("stepMenu");
  menu.replaceChildren();
  for(const [value,zh,en] of units){
    const button=document.createElement("button");
    button.textContent=t(zh,en);
    if(unit===value)$("stepSize").textContent=button.textContent;
    button.setAttribute("aria-pressed",unit===value);
    button.onclick=()=>{unit=value;toggleSteps(false);dateTools();timeline()};
    menu.append(button);
  }
  describe("stepSize",t("选择日期步长","Date interval"));
  describe("dateBack",t("往前推 ","Earlier by ")+$("stepSize").textContent);
  describe("dateNext",t("往后推 ","Later by ")+$("stepSize").textContent);
}
function toggleSteps(open){
  $("stepMenu").hidden=!open;
  $("stepSize").setAttribute("aria-expanded",open);
}
$("stepSize").onclick=()=>toggleSteps($("stepMenu").hidden);
document.addEventListener("click",event=>{
  if(!event.target.closest("#dateTools"))toggleSteps(false);
});
function step(direction){
  toggleSteps(false);
  enterHistory(stepDate(currentDate,unit,direction));
}
$("dateBack").onclick=()=>step(-1);
$("dateNext").onclick=()=>step(1);
function visit(id, showDetails=true){
  const event=fullList.find(e=>e.id===id);
  if(!event)return;
  if(!routes.some(e=>e.id===id)){
    active.add(event.type);
    $("find").value="";
    filter();
    renderPanel();
  }
  const i=routes.findIndex(e=>e.id===id);
  if(showDetails)openEvent(i);else select(i);
}
const inspector=createInspector({
  t,lang:()=>language,all:()=>fullList,year:()=>year,selectedDate:()=>currentDate,visit,move:globe.look,
  jump:value=>enterHistory(parseDate(value),false,true),mapSources:openMapSources
});
function inspect(type,id){
  setCinema(false);
  pickSequence++;
  manual();
  stopHistory();
  $("options").hidden=true;
  inspector.show(type,id);
}
function writeHash(){
  if(location.hash!==observedHash)return;
  const [lon,lat,z]=globe.view();
  const state=new URLSearchParams({
    date:encodeDate(currentDate),lon:lon.toFixed(5),lat:lat.toFixed(5),z:z.toFixed(3),
    lang:language?"en":"zh"
  });
  if(!historyMode)state.set("event",current.id);
  const chosen=inspector.selected;
  if(chosen){
    state.set(chosen.type==="event"?"detail":chosen.type,chosen.id);
    if(chosen.tab)state.set("tab",chosen.tab);
  }

  if(document.body.classList.contains("parchment"))state.set("style","parchment");
  if(globe.viewMode()==="2d"){
    state.set("view","2d");
    state.set("scale","mercator");
  }
  const hash="#"+state;
  if(hash!==location.hash){
    history.replaceState(null,"",hash);
    observedHash=location.hash;
  }
}
function readHash(){
  observedHash=location.hash;
  const state=new URLSearchParams(observedHash.slice(1));
  if(!state.has("date")&&!state.has("event"))return;
  inspector.close();
  if(state.has("lang"))language=Number(state.get("lang")==="en");
  if(state.get("style")==="parchment")parchment(true);
  globe.setViewMode(state.get("view"));
  const id=state.get("event");
  const dateValue=parseDate(state.get("date"));
  if(id && fullList.some(e=>e.id===id)){
    visit(id,false);
    detailMode=state.get("detail")===id;
  }else if(dateValue)enterHistory(dateValue);
  localize();
  const view=["lon","lat","z"].map(k=>state.has(k)?Number(state.get(k)):NaN);
  if(view.every(Number.isFinite) && Math.abs(view[0])<=180 && Math.abs(view[1])<=90){
    const [x,y,z]=view;
    globe.look(x,y,globe.viewMode()==="2d"&&state.get("scale")!=="mercator"?legacyFlatZoom(y,z):z);
  }
  if(state.has("detail")){
    const tab=Number(state.get("tab"));
    inspector.show("event",state.get("detail"),[0,1,2,3].includes(tab)?tab:0);
  }else if(state.has("city"))inspector.show("city",state.get("city"));
  else if(state.has("region"))inspector.show("region",state.get("region"));
  else if(state.has("earlySite"))inspector.show("earlySite",state.get("earlySite"));
}
window.addEventListener("hashchange",readHash);
const date=value=>language?Math.abs(value)+(value<0?" BCE":" CE"):(value<0?"公元前 ":"公元 ")+Math.abs(value)+" 年";
function describe(id,label){
  $(id).title=label;$(id).setAttribute("aria-label",label);
}
function toast(s){
  $("toast").hidden=false;$("toast").textContent=s;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$("toast").hidden=true,1800);
}
function saved(){
  const yes=favorites.has(current.id);
  $("save").classList.toggle("on",yes);
  $("save").setAttribute("aria-pressed",yes);
  describe("save",yes?t("取消收藏","Remove from saved"):t("收藏事件","Save event"));
}
const spans=[MAX_YEAR-MIN_YEAR,2000,1000,500,200,100,50,20,10];
let level=0,rangeStart=MIN_YEAR;
function setScale(value){
  level=Math.max(0,Math.min(spans.length-1,value));
  ticks();
}
$("closer").onclick=()=>setScale(level+1);
$("wider").onclick=()=>setScale(level-1);
$("spanYears").onclick=()=>setScale(0);
let wheelAt=-Infinity;
$("timeline").addEventListener("wheel",e=>{
  if(e.ctrlKey||!e.deltaY)return;
  e.preventDefault();
  if(e.timeStamp-wheelAt<160)return;
  wheelAt=e.timeStamp;
  setScale(level-Math.sign(e.deltaY));
},{passive:false});
function timeline(){
  if(year<rangeStart||year>rangeStart+spans[level])return ticks();
  const at=(year-rangeStart)*100/spans[level];
  $("timeline").style.setProperty("--at",at+"%");
  $("year").value=year;$("year").setAttribute("aria-valuetext",date(year));
  const badge=$("cursor").querySelector("span");
  badge.textContent=displayDate(currentDate,language);
  $("year").setAttribute("aria-valuetext",badge.textContent);
  $("dateBack").disabled=stepDate(currentDate,unit,-1)===currentDate;
  $("dateNext").disabled=stepDate(currentDate,unit,1)===currentDate;
  badge.style.transform="translateX("+(-50+Math.max(0,10-at)*3-Math.max(0,at-90)*3)+"%)";
}
function ticks(){
  const span=spans[level];
  rangeStart=Math.max(MIN_YEAR,Math.min(MAX_YEAR-span,year-span/2));
  $("year").min=rangeStart;
  $("year").max=rangeStart+span;
  $("spanYears").textContent=span+t(" 年"," yr");
  for(const [id,label] of [["closer",t("缩短时间范围","Zoom in on timeline")],["wider",t("延长时间范围","Zoom out on timeline")],["spanYears",t("恢复完整时间轴","Reset timeline")]]){
    $(id).title=label;$(id).setAttribute("aria-label",label);
  }
  $("closer").disabled=level===spans.length-1;
  $("wider").disabled=!level;
  const width=$("timeline").clientWidth;
  const steps=width<330?2:5;
  const divisions=Math.min(span,steps*(width<330?10:20));
  $("ticks").innerHTML=Array.from({length:divisions+1},(_,i)=>'<i style="left:'+100*i/divisions+'%" class="'+(i%(divisions/steps)===0?"big":i%5===0?"med":"")+'"></i>').join("");
  const bins=new Map(), slots=Math.max(1,Math.floor(width/6));
  for(const r of routes){
    if(r.year<rangeStart||r.year>rangeStart+span)continue;
    const k=Math.round((r.year-rangeStart)*slots/span);
    bins.set(k,(bins.get(k)||0)+1);
  }
  $("rail").innerHTML=[...bins].map(([k,n])=>'<i style="left:'+100*k/slots+'%;height:'+Math.min(24,5+5*Math.log2(n))+'px"></i>').join("");
  // Keep the millennial landmarks when the end year changes.
  const marks=level===0
    ? (steps===2?[MIN_YEAR,-500,MAX_YEAR]:[MIN_YEAR,-2000,-1000,1,1000,MAX_YEAR])
    : Array.from({length:steps+1},(_,i)=>Math.round(rangeStart+span*i/steps)||1);
  $("years").innerHTML=marks.map(y=>{
    return '<span style="left:'+100*(y-rangeStart)/span+'%">'+(y<0?t("前"+(-y),(-y)+" BCE"):y===1?t("公元 1","1 CE"):y)+'</span>';
  }).join("");
  timeline();
}
let cinematic=false;
function setCinema(on){
  if(on===cinematic)return;
  cinematic=on;
  document.body.classList.toggle("cinema",on);
  $("options").hidden=true;
  toggleSteps(false);
  globe.resize();
  playback();
  if(touring)progressLabel();
}
$("cinema").onclick=()=>setCinema(!cinematic);
function playback(){
  $("cinema").hidden=!touring;
  $("cinema").textContent=cinematic?t("退出沉浸","Exit cinema"):t("沉浸播放","Cinema mode");
  $("cinema").setAttribute("aria-pressed",cinematic);
  $("play").innerHTML=icon(playing?"pause":"play");
  describe("play",playing?t("暂停","Pause"):t("连续播放事件","Play events in sequence"));
  $("tour").innerHTML=icon(playing?"pause":"play")+(playing?t("暂停动画","Pause"):touring?t("继续播放","Resume"):t("播放动画","Play tour"));
  $("progress").hidden=!touring;
  document.body.classList.toggle("storyPlaying",Boolean(story));
  document.body.classList.toggle("touring",touring);
  $("caravan").hidden=detailMode||historyMode||!routes.length||touring||!["journey--138","journey-750"].includes(current.id);
}
function hero(){
  document.body.classList.toggle("eventDetail",detailMode&&!historyMode);
  document.querySelector("article").hidden=detailMode||historyMode||!routes.length;
  const earlyLegend=historyMode&&globe.layers.earlyChina&&year>=earlyChinaStart&&year<earlyChinaEnd;
  $("mapKey").hidden=earlyLegend?false:historyMode||!routes.length||!globe.layers.route;
  $("mapKey").classList.toggle("earlyChinaKey",earlyLegend);
  $("era").textContent=current.tag[language]+"  ·  "+displayDate(parseDate(current.record?.date||current.year),language);
  const title=document.querySelector("h1");
  title.textContent=current.title[language];title.classList.toggle("long",title.textContent.length>(language?15:5));
  $("description").textContent=current.description[language];
  $("detail").innerHTML=word("detail");
  $("mapKey").querySelector("span").textContent=earlyLegend
    ?t("● 遗址　■ 都邑　◆ 封国地点","● Site　■ Urban centre　◆ Regional state")
    :current.point?t("事件位置示意","Approximate location"):t("历史路线示意","Approximate historical route");
  saved();playback();timeline();
}
function parchment(enabled){
  document.body.classList.toggle("parchment",enabled);
  localStorage.setItem("atlas.parchment",enabled?"1":"0");
}
function options(){
  $("options").replaceChildren();
  const styles=document.createElement("div");
  styles.className="mapStyles";
  for(const [v,title] of [[false,t("自然地表","Natural")],[true,t("古地图","Parchment")]]){
    const b=document.createElement("button");
    b.textContent=title;
    b.setAttribute("aria-pressed",document.body.classList.contains("parchment")===v);
    b.onclick=()=>{parchment(v);options();$("options").querySelector('[aria-pressed=true]').focus()};
    styles.append(b);
  }
  $("options").append(styles);
  for(const key of Object.keys(globe.layers)){
    const label=document.createElement("label"),input=document.createElement("input");
    input.type="checkbox";input.checked=globe.layers[key];
    input.onchange=()=>{if(key==="cultures")culturesManual=true;globe.toggle(key);hero();updateMap()};
    label.append(input,word(key));$("options").append(label);
  }
  const guide=document.createElement("button");
  guide.className="optionGuide";
  guide.textContent=word("info");
  guide.onclick=()=>open("info");
  $("options").append(guide);
}
function localize(){
  document.documentElement.lang=language?"en":"zh-CN";
  document.title=t("时境 · 三维历史地图","Atlas of Time · 3D History");
  localStorage.setItem("atlas.language",language?"en":"zh");
  for(const id of Object.keys(text))if($(id))describe(id,word(id));
  for(const id of ["explore","history","stories","favorites","catalog"]){
    $(id).innerHTML=icon(id==="stories"?"book":id==="favorites"?"bookmark":id==="history"?"layers":id)+"<span>"+word(id)+"</span>";
  }
  for(const id of ["zh","en"]){
    const selected=(id==="en")===Boolean(language);
    $(id).classList.toggle("selected",selected);$(id).setAttribute("aria-pressed",selected);
  }
  $("query").placeholder=t("搜索事件、地点或年份","Search events, places or years");
  $("query").setAttribute("aria-label",$("query").placeholder);
  options();ticks();hero();globe.language(language);renderPanel();updateMap();
  dateTools();inspector.refresh();
  if(touring)progressLabel();
}
function clearPlace(){
  focused=-1;globe.clear();
}
function showPlace(idx){
  if(touring)endTour(false);
  inspect("city",current.points[idx].slice(0,2).join(","));
  focused=idx;
  globe.focus(idx);
}
let story=null;
function playChapter(tour,chapter){
  if(chapter<0)return;
  if(chapter>=tour.events.length){
    endTour();
    toast(t("导览结束","Tour complete"));
    return;
  }
  const id=tour.events[chapter];
  if(!routes.some(e=>e.id===id)){
    const event=fullList.find(e=>e.id===id);
    if(!event)return;
    active.add(event.type);
    $("find").value="";
    filter();
    renderPanel();
  }
  select(routes.findIndex(e=>e.id===id),false,false,true);
  story={tour,chapter};
  if(small.matches)fold(true);
  start(false);
}
function storyList(){
  for(const [number,tour] of stories.tours.entries()){
    const sequence=tour.events.map(id=>fullList.find(e=>e.id===id));
    if(sequence.some(e=>!e))continue;
    row(t(sequence.length+" 站",sequence.length+" stops"),t(tour.zh,tour.en),
      sequence.map(e=>e.title[language]).join(" · "),()=>playChapter(tour,0));
    const item=$("content").lastElementChild;
    item.classList.add("tourCard");
    item.prepend(plate(sequence[0],number));
  }
}
function endTour(reset=true,continuing=false){
  if(!continuing)setCinema(false);
  story=null;
  describe("previous",word("previous"));
  describe("next",word("next"));
  previewTime=null;
  playing=touring=auto=false;fraction=0;globe.end();clearPlace();playback();
  if(reset)globe.reset();
}
function openEvent(i,near=false){
  if(!routes.length)return;
  select(i,false,near,false,true);
  inspector.show("event",current.id);
  if(!globe.layers.route){globe.toggle("route");options()}
  previewTime=0;
  lastTime=performance.now();
  globe.seek(0,false);
  if(small.matches)fold(true);
}
function select(i,keepYear=false,near=false,continuing=false,detail=false){
  if(!routes.length)return;
  inspector.close();stopHistory();historyMode=false;
  endTour(false,continuing);index=(i+routes.length)%routes.length;current=routes[index];
  if(!keepYear){
    year=current.year;
    currentDate=parseDate(current.record?.date||year);
  }
  detailMode=detail;
  globe.route(current,language,near,detail);hero();$("options").hidden=true;updateMap();highlight();
}
function progressLabel(){
  const stations=current.points.map((point,i)=>({name:point[2+language],at:globe.distance(i)})).filter(s=>s.name);
  const i=stations.findLastIndex(s=>s.at<=fraction);
  $("progress").querySelector("strong").textContent=stations[i].name+(stations[i+1]?"  →  "+stations[i+1].name:"");
  const heading=$("progress").querySelector("strong");
  if(story){
    heading.textContent=t(story.tour.zh,story.tour.en)+" · "+(story.chapter+1)+" / "+story.tour.events.length;
    describe("previous",t("上一站","Previous stop"));
    describe("next",t("下一站","Next stop"));
  }
  const notes={
    battle:["交锋示意","Battle diagram"],campaign:["围城示意","Siege diagram"],
    disaster:["冲击波示意","Illustrative shock waves"],diffusion:["传播示意","Diffusion diagram"],
    expansion:["都城与疆域","Capital and territory"],voyage:["航行示意","Illustrative voyage"]
  };
  const explanation=notes[current.animation.kind];
  const subtitle=$("subtitle");
  const sentence=current.description[language].split(/(?<=[。！？])|(?<=[.!?]) +/).filter(Boolean);
  const caption=sentence[Math.min(sentence.length-1,Math.floor(fraction*sentence.length))];
  const parts=[];
  if(explanation)parts.push(t(...explanation));
  if(story||small.matches||cinematic)parts.push(caption);
  const value=parts.join(" · ");
  if(subtitle.textContent!==value)subtitle.textContent=value;
  subtitle.hidden=!subtitle.textContent;
  $("scrub").value=Math.round(fraction*1000);
}
function start(sequence){
  inspector.close();
  if(detailMode){
    previewTime=null;
    detailMode=false;
    hero();
  }
  if(playing){playing=false;playback();return}
  if(!touring){auto=sequence;year=current.year;timeline()}
  clearPlace();touring=playing=true;lastTime=performance.now();
  if(!globe.layers.route){globe.toggle("route");options();$("mapKey").hidden=false}
  globe.seek(fraction);progressLabel();playback();
}
function tick(now){
  const duration=current.point?(story?9500:6000):Math.max(15000,current.points.length*1450);
  if(previewTime!==null){
    previewTime+=Math.max(0,Math.min(120,now-lastTime))*speed;
    lastTime=now;
    if(previewTime>=duration){previewTime=null;globe.end()}
    else globe.seek(previewTime/duration,false);
  }else if(playing){
    fraction=Math.min(1,fraction+Math.max(0,Math.min(120,now-lastTime))*speed/duration);
    lastTime=now;globe.seek(fraction);progressLabel();
    if(fraction>=1){
      if(story)playChapter(story.tour,story.chapter+1);
      else if(auto&&index+1<routes.length){select(index+1,false,false,true);start(true)}
      else endTour();
    }
  }
  requestAnimationFrame(tick);
}
function manual(){if(playing){playing=false;playback()}clearPlace()}
globe.setup(showPlace,manual,async (lon,lat)=>{
  const request=++pickSequence;
  const generation=loading;
  stopHistory();
  try{await pendingMap}catch{return}
  if(request!==pickSequence || generation!==loading || mapYear!==nearest(year))return;
  const name=regionAt(lon,lat,1);
  if(name)inspect("region",name);
  else toast(t("该区域暂无标注","No mapped region here"));
},city=>inspect("city",city.slice(0,2).join(",")),site=>inspect("earlySite",site),capital=>inspect("capital",capital.id));
$("tour").onclick=()=>start(false);
$("play").onclick=()=>historyMode?playHistory():start(true);
$("stop").onclick=()=>endTour();
$("scrub").oninput=()=>{fraction=Number($("scrub").value)/1000;globe.seek(fraction);progressLabel()};
$("speed").onclick=()=>{
  speed=({1:1.5,1.5:2,2:4,4:.5,.5:1})[speed];$("speed").textContent=speed+"×";if(historyTimer){stopHistory();playHistory()}
};
$("next").onclick=()=>story?playChapter(story.tour,story.chapter+1):historyMode?stepMap(1):openEvent(index+1);
$("previous").onclick=()=>story?playChapter(story.tour,Math.max(0,story.chapter-1)):historyMode?stepMap(-1):openEvent(index-1);
$("year").oninput=e=>{
  enterHistory(Number(e.target.value)||1);
};

$("year").onkeydown=e=>{
  if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){
    e.preventDefault();const sign=["ArrowLeft","ArrowDown"].includes(e.key)?-1:1;enterHistory(Math.max(MIN_YEAR,Math.min(MAX_YEAR,year+sign||sign)));
  }
};
$("save").onclick=()=>{
  if(favorites.has(current.id))favorites.delete(current.id);else favorites.add(current.id);
  localStorage.setItem("atlas.saved",JSON.stringify([...favorites]));saved();
  toast(favorites.has(current.id)?t("已加入我的收藏","Event saved"):t("已取消收藏","Event removed"));
};
$("layers").onclick=()=>{clearPlace();$("options").hidden=!$("options").hidden};
$("plus").onclick=()=>globe.zoom(1.65);
$("minus").onclick=()=>globe.zoom(1/1.65);
$("reset").onclick=()=>{endTour();$("options").hidden=true};
$("explore").onclick=()=>{if(!routes.length)enableAll();select(index)};
$("brand").onclick=()=>{enableAll();select(routes.findIndex(r=>r.id==="journey-750"))};
$("full").onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
  catch{toast(t("此窗口不支持全屏","Fullscreen is unavailable in this window"))}
};
document.onfullscreenchange=()=>$("full").innerHTML=icon(document.fullscreenElement?"shrink":"expand");
$("zh").onclick=()=>{language=0;localize();writeHash()};$("en").onclick=()=>{language=1;localize();writeHash()};
function row(first,second,sub,click){
  const button=document.createElement("button");button.className="row";
  button.innerHTML="<span>"+escapeText(first)+"</span><div><b>"+escapeText(second)+"</b><small>"+escapeText(sub)+"</small></div>";
  button.onclick=()=>{dialog.close();click()};$("content").append(button);
}
function list(mode){
  const query=$("query").value.trim().toLowerCase().replaceAll("’","'");
  $("content").replaceChildren();
  fullList.forEach((r,i)=>{
    if(mode==="favorites"&&!favorites.has(r.id))return;
    const point=r.points.findIndex(p=>p[2]&&p.slice(2).join(" ").toLowerCase().replaceAll("’","'").includes(query));
    const general=[...r.title,...r.tag,date(r.year),r.year].join(" ").toLowerCase().replaceAll("’","'").includes(query);
    if(!general&&point<0)return;
    const sub=general?r.tag[language]:r.points[point][2+language];
    row(date(r.year),r.title[language],sub,()=>{
      if(!routes.some(event=>event.id===r.id)){
        active.add(r.type);$("find").value="";filter();renderPanel();
      }
      if(general)visit(r.id);
      else{visit(r.id,false);showPlace(point)}
    });
  });
  if(!$("content").childElementCount)$("content").textContent=mode==="favorites"?t("还没有收藏。点击事件旁的书签即可收藏。","Use the bookmark beside an event to save it here."):t("没有找到匹配的事件或地点","No matching event or place.");
}
function link(url,label){return '<a target="_blank" rel="noopener noreferrer" href="'+escapeText(url)+'">'+label+'</a>'}
function sourcesPage(content){
  const L=language?"en":"zh";
  const heading=document.createElement("h3");
  heading.textContent=t("使用说明","How to use");
  content.append(heading);
  const guide=document.createElement("p");
  guide.textContent=t(
    "3D 地球可拖动旋转，滚轮或双指捏合缩放。2D 地图可拖动或用手指滑动平移，使用滚轮、双指捏合或加减按钮缩放。点击地名定位。左侧可多选分类。拖动时间轴进入疆域模式，地图采用最近的资料年份，底部播放键按资料年代演变。放大后，地图显示所选年份前后各 100 年的事件点。左侧列表不限年代。",
    "In 3D, drag to rotate and scroll or pinch to zoom. In 2D, drag or swipe to pan. Scroll, pinch, or use the zoom buttons to zoom. Select a label to locate a place. Filter events on the left. Scrubbing opens territory mode using the nearest mapped year. Play steps through snapshots. Zoom in for events within 100 years of the selected year. The sidebar includes all dates."
  );
  content.append(guide);
  const mapNote=document.createElement("p");
  mapNote.textContent=t(
    `疆域层包含 ${years.length} 幅世界底图，另叠加 ${chinaStages.length} 期中国分期图层（春秋战国、秦唐、明清、民国），放大后另有 ${years.length} 幅近景特写。边界为近似范围，虚线表示概略范围或地方治理。点右上角地图年份可查看该图的资料年代与说明。地表采用现代影像。`,
    `${years.length} world snapshots, plus ${chinaStages.length} Chinese period stages (Spring and Autumn to Warring States, Qin to Tang, Ming and Qing, Republic of China) and ${years.length} close-range views. Boundaries are approximate; dashed lines mark generalized outlines or local administration. Select the map year for its source dates and notes. The globe uses modern imagery.`
  );
  content.append(mapNote);

  const capitalNote=document.createElement("p");
  capitalNote.textContent=t(
    "疆域模式下地图会标出当年在用的都城（金色圆点）。点击圆点可查看该城的都城时期、说明、坐标口径与一手史籍出处。",
    "In territory mode the map marks the capitals in use that year (gold dots). Select one to see its capital period, note, coordinate basis and primary-history sources."
  );
  content.append(capitalNote);

  const guideHeading=document.createElement("h3");
  guideHeading.textContent=t("时期导览","Period guides");
  content.append(guideHeading);
  const guideNote=document.createElement("p");
  guideNote.textContent=t(
    "每个历史时期都有一张导览卡，写明起止年代、当期都城、期内事件与数据声明。",
    "Every period has a guide card with its date range, the capitals of the time, the events inside it, and a statement of what the data does and does not claim."
  );
  content.append(guideNote);
  const guideList=document.createElement("div");
  guideList.className="samples";
  content.append(guideList);
  loadPeriods().then(periods=>{
    guideList.replaceChildren();
    for(const period of periods){
      const button=document.createElement("button");
      button.textContent=(language?period.titleEn:period.titleZh);
      button.title=date(period.fromYear)+" – "+date(period.toYear);
      button.onclick=()=>{dialog.close();inspect("period",period.key);};
      guideList.append(button);
    }
  });

  const sourceHeading=document.createElement("h3");
  sourceHeading.textContent=t("数据来源与授权","Sources and licences");
  content.append(sourceHeading);
  const table=document.createElement("div");
  table.className="sourceList";
  for(const row of SOURCE_ROWS){
    const box=document.createElement("div");
    box.className="sourceRow";
    const title=document.createElement("b");
    title.textContent=row[L].title;
    box.append(title);
    const fields=document.createElement("div");
    fields.className="sourceFields";
    const sourceLabel=document.createElement("span");
    sourceLabel.className="sourceLabel";
    sourceLabel.textContent=t("来源","Source");
    const sourceValue=document.createElement("span");
    if(row.url){
      const anchor=document.createElement("a");
      anchor.href=row.url;
      anchor.target="_blank";
      anchor.rel="noopener noreferrer";
      anchor.textContent=row[L].source;
      sourceValue.append(anchor);
    }else{
      sourceValue.textContent=row[L].source;
    }
    const licenseLabel=document.createElement("span");
    licenseLabel.className="sourceLabel";
    licenseLabel.textContent=t("授权","Licence");
    const licenseValue=document.createElement("span");
    licenseValue.textContent=row[L].license;
    fields.append(sourceLabel,sourceValue,licenseLabel,licenseValue);
    box.append(fields);
    const note=document.createElement("p");
    note.className="sourceNote";
    note.textContent=row[L].note;
    box.append(note);
    table.append(box);
  }
  content.append(table);

  const excludedHeading=document.createElement("h3");
  excludedHeading.textContent=t("已核对但未纳入产物的来源","Consulted but not included");
  content.append(excludedHeading);
  for(const row of EXCLUDED_ROWS){
    const box=document.createElement("div");
    box.className="excludedRow";
    const title=document.createElement("b");
    title.textContent=row[L].title;
    const reason=document.createElement("p");
    reason.textContent=row[L].reason;
    box.append(title,reason);
    if(row.url){
      const anchor=document.createElement("a");
      anchor.href=row.url;
      anchor.target="_blank";
      anchor.rel="noopener noreferrer";
      anchor.textContent=row.url;
      box.append(anchor);
    }
    content.append(box);
  }

  const disclaimerHeading=document.createElement("h3");
  disclaimerHeading.textContent=t("声明","Disclaimer");
  content.append(disclaimerHeading);
  for(const line of DISCLAIMERS[L]){
    const p=document.createElement("p");
    p.textContent=line;
    content.append(p);
  }

  const links=document.createElement("p");
  links.innerHTML=link("maps/sources.json",t("地图版本","Map versions"))+link("maps-license.txt","GPL-3.0")+link("three-license.txt","Three.js");
  content.append(links);
}
function open(mode){
  setCinema(false);
  if(mode==="detail")return inspect("event",current.id);
  manual();$("options").hidden=true;
  dialog.querySelector("h2").textContent=word(mode);
  $("query").hidden=!["search","catalog"].includes(mode);$("query").value="";
  const content=$("content");content.replaceChildren();
  if(mode==="stories"){storyList()}else if(mode==="edit"){editor(content,t,refreshLibrary)}else if(mode==="info"){
    sourcesPage(content);
  }else{
    $("query").oninput=()=>list(mode);list(mode);
  }
  dialog.showModal();content.scrollTop=0;
  if(!$("query").hidden)$("query").focus();
}
for(const id of ["edit","favorites","search","detail","info","stories"])$(id).onclick=()=>open(id);
$("close").onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left||e.target===dialog&&e.clientX>dialog.getBoundingClientRect().right)dialog.close()};
document.addEventListener("keydown",e=>{
  if(dialog.open)return;
  if(cinematic&&e.key==="Escape"){setCinema(false);return}
  if(cinematic&&e.code==="Space"&&e.target===document.body){e.preventDefault();start(false);return}
  if(e.key==="Escape"){if(inspector.selected)inspector.close();else if(!$("stepMenu").hidden)toggleSteps(false);else if(!$("options").hidden)$("options").hidden=true;else if(focused>=0)clearPlace();else endTour()}
  if(e.key==="/"&&!e.ctrlKey&&e.target.tagName!=="INPUT"){e.preventDefault();open("search")}
});
window.addEventListener("resize",ticks);
function escapeText(value){
  const el=document.createElement("span");el.textContent=value;return el.innerHTML.replaceAll('"',"&quot;");
}
let snapshotSources;
function appendEarlyChinaSources(body){
  if(year<earlyChinaStart||year>=earlyChinaEnd)return;
  const heading=document.createElement("h3");
  heading.textContent=t("夏商西周","Xia, Shang & Western Zhou");
  const note=document.createElement("p");
  note.textContent=t(
    "中国区域按前2070、前1600、前1046和前770年的通行纪年切换。虚线面采用旧有概略轮廓（"+date(earlyChinaOutline(year))+"）。考古遗址、都邑和封国点按各自年代显示，换色年份与遗址年代可能不同。",
    "The China overlay follows conventional chronology at 2070, 1600, 1046 and 770 BCE. Dashed areas reuse the earlier schematic outlines ("+date(earlyChinaOutline(year))+"). Archaeological, urban and regional-state sites appear in their own date ranges."
  );
  body.append(heading,note);
  const stage=earlyChinaStages.findLast(item=>item.year<=year);
  const active=document.createElement("p");
  active.textContent=t("当前分期 · ","Current phase · ")+stage.name[language];
  const explanation=document.createElement("p");
  explanation.textContent=stage.note[language];
  body.append(active,explanation);
  for(const {year:stop,name} of earlyChinaStages){
    row(date(stop),name[language],t("查看分期","View phase"),()=>{
      enterHistory(stop);
      globe.look(113,35,7);
    });
  }
  const sites=earlyChinaSitesAt(year);
  const label=document.createElement("h3");
  label.textContent=t("该时段的地点","Sites in this period");
  body.append(label);
  for(const site of sites){
    row(t("地点","Site"),site.name[language],site.span.map(date).join(" – "),()=>{
      inspect("earlySite",site.id);
      globe.look(...site.coords,9);
    });
  }
  for(const source of earlyChinaSources)body.insertAdjacentHTML("beforeend",link(source.url,escapeText(source.title)));
}
function appendChinaSources(body,stage){
  const heading=document.createElement("h3");
  heading.textContent=chinaPeriod(stage)[language]+" · "+date(stage.year);
  const active=document.createElement("p");
  active.textContent=stage.name[language]+" · "+stage.states.length+t(" 个区域"," territories");
  const note=document.createElement("p");
  note.textContent=chinaNote(stage)[language];
  body.append(heading,active,note);
  for(const source of chinaSources(stage))body.insertAdjacentHTML("beforeend",link(source.url,escapeText(source.title)));
  const groups=[[-770,-635],[-635,-453],[-453,-330],[-330,-230],[-230,-215],[-215,8],[8,189],[189,220],[220,304],[304,376],[376,420],[420,534],[534,581],[581,618],[618,690],[690,755],[755,907],[907,960],[960,1038],[1038,1127],[1127,1206],[1206,1271],[1271,1351],[1351,1368],[1368,1407],[1407,1644],[1644,1912],[1912,chinaEnd]];
  for(const [from,to] of groups){
    const items=chinaStages.filter(s=>s.year>=from&&s.year<to);
    const group=document.createElement("details");
    group.open=items.includes(stage);
    const label=document.createElement("summary");
    label.textContent=date(from)+" – "+date(items.at(-1).end??items.at(-1).year);
    group.append(label);
    body.append(group);
    for(const s of items){
      row(date(s.year),s.name[language],s.states.length+t(" 个区域"," territories"),()=>{
        enterHistory(s.year);
        if(s.source)globe.look(108,34,5.8);
        else globe.look(116.7,34.4,8.3);
      });
      const entry=body.lastElementChild;
      if(s===stage)entry.setAttribute("aria-current","true");
      group.append(entry);
    }
  }
}
function appendAncientWorldSources(body){
  const sites=ancientWorldSitesAt(year);
  if(!sites.length)return;
  const section=document.createElement("details");
  const label=document.createElement("summary");
  label.textContent=t("这一时期的全球考古遗址","World archaeological sites in this period")+" · "+sites.length;
  const note=document.createElement("p");
  note.textContent=t("选择遗址查看证据、位置和年代。遗址标记随时间切换。","Select a site to see evidence, location and dates. Markers follow the timeline.");
  section.append(label,note);
  body.append(section);
  for(const site of sites){
    row(site.name[language],t("考古遗址","Archaeological site"),site.span.map(date).join(" – "),()=>{
      globe.look(...site.coords,7);
      inspect("earlySite",site.id);
    });
    section.append(body.lastElementChild);
  }
}
async function openMapSources(){
  manual();
  if(mapYear!==nearest(year))await updateMap();
  const visible=mapYear;
  if(visible!==nearest(year)){toast(t("地图仍在加载","Map is still loading"));return}
  const archaeology=year>=earlyChinaStart&&year<earlyChinaEnd;
  const body=$("content");
  dialog.querySelector("h2").textContent=t("疆域资料","Territory sources")+" · "+date(archaeology||chinaAt(year)?year:visible);
  $("query").hidden=true;
  body.textContent=t("正在读取资料…","Loading sources…");
  stopHistory();
  dialog.showModal();
  try{
    snapshotSources??=await fetch("maps/sources.json").then(response=>{
      if(!response.ok)throw Error(response.status);
      return response.json();
    });
    if(!dialog.open||body.textContent!==t("正在读取资料…","Loading sources…"))return;
    const snapshot=snapshotSources.find(entry=>entry.year===visible);
    body.replaceChildren();
    const island=taiwanAt(currentDate);
    const section=document.createElement("details");
    const label=document.createElement("summary");
    label.textContent=t("台湾本岛","Taiwan Island")+" · "+displayDate(island.date,language)+" · "+island.title[language];
    section.append(label);
    for(const text of [island.note[language],taiwanNote[language]]){
      const entry=document.createElement("p");entry.textContent=text;section.append(entry);
    }
    for(const source of taiwanSources(island))section.insertAdjacentHTML("beforeend",link(source.url,escapeText(source.title)));
    body.append(section);
    appendAncientWorldSources(body);
    const local=chinaAt(year);
    if(archaeology||local){
      if(local)appendChinaSources(body,local);
      else appendEarlyChinaSources(body);
      const heading=document.createElement("h3");
      heading.textContent=t("全球底图 · ","Global basemap · ")+date(visible);
      body.append(heading);
    }
    const status=document.createElement("p");
    status.textContent=snapshot.kind==="upstream"?t("上游地图 · 边界近似","Upstream snapshot · approximate borders"):
      snapshot.kind==="corrected"?t("已纠偏 · 边界近似","Corrected snapshot · approximate borders"):
      t("关键年份重建 · 局部修订","Reconstructed year · selected regions revised");
    if(year>years.at(-1)){
      const note=document.createElement("p");
      note.textContent=t("当前浏览 "+year+" 年。最新疆域底图为 "+visible+" 年，此后的边界变化尚未收录。","Viewing "+year+". The latest territory map is from "+visible+". Later border changes are not shown.");
      body.append(note);
    }
    body.append(status);
    if(year>=1949 && year<=1960){
      const note=document.createElement("p");
      note.textContent=t("西藏区域配色以 1951 年 5 月 23 日《十七条协议》签订为切换节点。10 月 26 日进驻拉萨单独列在时间线。","The map changes Tibet’s color on 23 May 1951, the date of the Seventeen-Point Agreement. Entry of PLA troops into Lhasa on 26 October is a separate timeline event.");
      body.append(note);
      body.insertAdjacentHTML("beforeend",link(TIBET_SOURCE,t("西藏自治区政府史料","Tibet Autonomous Region chronology")));
    }
    if(year>=1994){
      const note=document.createElement("p");
      note.textContent=t("香港按 1997 年 7 月 1 日切换归属。澳门按 1999 年 12 月 20 日切换地点标注。澳门地点标注不表示边界。","Hong Kong’s ownership changes on 1 July 1997. Macao’s location label changes on 20 December 1999. The Macao marker does not depict a boundary.");
      body.append(note);
      body.insertAdjacentHTML("beforeend",link(HANDOVER_SOURCE,t("联合国条约库 · 中英及中葡联合声明","UN Treaty Collection · Joint Declarations")));
    }
    if(snapshot.notes){
      const note=document.createElement("p");
      note.textContent=snapshot.notes[language?"en":"zh"];
      body.append(note);
    }
    if(snapshot.errata){
      const note=document.createElement("p");
      note.textContent=snapshot.errata[language?"en":"zh"];
      body.append(note);
    }
    const sources=document.createElement("section");
    for(const entry of snapshot.geometrySources){
      sources.insertAdjacentHTML("beforeend",link(entry.url,t("底图几何","Base geometry")+" · "+date(entry.year)));
    }
    snapshot.references?.forEach((url,i)=>sources.insertAdjacentHTML("beforeend",link(url,t("参考资料 ","Reference ")+(i+1))));
    body.append(sources);
  }catch{
    if(dialog.open&&body.textContent===t("正在读取资料…","Loading sources…"))body.textContent=t("资料加载失败，请重试。","Sources could not load. Try again.");
  }
}
function stopHistory(){
  clearInterval(historyTimer);historyTimer=null;
  $("play").innerHTML=icon("play");
}
function enterHistory(value,keepPlaying=false,keepProfile=false){
  if(!keepProfile)inspector.close();
  if(!keepPlaying)stopHistory();
  if(!historyMode){
    const view=globe.view();
    endTour(false);globe.empty();globe.look(...view);
  }
  historyMode=true;
  currentDate=typeof value==="number"?parseDate(value):value;
  year=currentDate.year;
  if(keepProfile)inspector.refresh();
  if(!culturesManual){
    const wantCultures=year<=-1500;
    if(wantCultures!==globe.layers.cultures){globe.toggle("cultures");options()}
  }
  if(!globe.layers.borders&&!globe.layers.cultures){globe.toggle("borders");options()}
  hero();highlight();updateMap();
  $("play").innerHTML=icon(historyTimer?"pause":"play");
  describe("play",historyTimer?t("暂停演变","Pause changes"):t("播放疆域演变","Play territory changes"));
}
const mapStops=[...new Set([...years,...islandPhases.map(p=>p.date.year),...chinaStages.map(stage=>stage.year),chinaEnd,...earlyChinaStages.map(stage=>stage.year),earlyChinaEnd,MAX_YEAR])].sort((a,b)=>a-b);
function stepMap(direction,keepPlaying=false){
  const next=direction>0
    ? mapStops.find(y=>y>year)??mapStops[0]
    : mapStops.findLast(y=>y<year)??mapStops.at(-1);
  const phase=islandPhases.find(p=>p.date.year===next);
  enterHistory(phase?.date??next,keepPlaying&&next!==MAX_YEAR);
}
function playHistory(){
  if(historyTimer){stopHistory();return}
  historyTimer=setInterval(()=>stepMap(1,true),2300/speed);stepMap(1,true);
}
// Capital markers follow the timeline year. The dataset is fetched once and
// reused, so scrubbing the timeline only filters in memory.
async function updateCapitals(){
  const rows=await loadCapitals();
  if(!rows.length){globe.setCapitals([],null);return}
  globe.setCapitals(capitalsForYear(year,rows),year);
}
async function updateMap(){
  const request=++loading;
  $("explore").classList.toggle("active",!historyMode);
  $("history").classList.toggle("active",historyMode);
  $("snapshot").textContent=t("加载疆域…","Loading…");
  try{
    pendingMap=drawTerritories(year,currentDate);
    const result=await pendingMap;
    if(request!==loading||!result)return;
    mapYear=result;
    globe.setArchaeologicalSites(earlyChinaSitesAt(year),historyMode?ancientWorldSitesAt(year):[]);
    globe.mapped();
    await updateCapitals();
    const archaeology=year>=earlyChinaStart&&year<earlyChinaEnd;
    const mapLabel=archaeology||year!==result?t("底图 · ","Basemap · "):t("疆域 · ","Map · ");
    $("snapshot").textContent=(globe.layers.borders||globe.layers.cultures)?(chinaAt(year)?(chinaAt(year).source?t("分期 · ","Map · "):t("列国 · ","States · "))+date(year):mapLabel+date(result)):t("显示疆域","Show regions");
    describe("snapshot",chinaAt(year)?t("中国分期图 · ","China map · ")+date(chinaAt(year).year)+" · "+chinaAt(year).name[language]:archaeology
      ?t("查看夏商西周分期、地点与资料","View Xia, Shang and Western Zhou phases, sites and sources")
      :t("查看疆域年代与资料","View map dates and sources"));
  }catch{
    if(request===loading)$("snapshot").textContent=t("加载失败，重试","Retry loading map");
  }
}
function fold(value){
  document.body.classList.toggle("folded",value);globe.resize();
}
function highlight(){
  const buttons=$("results").querySelectorAll(".eventLink");
  buttons.forEach(b=>b.classList.toggle("on",!historyMode&&b.dataset.id===current.id));
  const item=$("results").querySelector(".on");
  if(item)item.scrollIntoView({block:"nearest"});
  // Historical years skip year zero. Keep sidebar indices for marker clicks.
  const ordinal=y=>y<0?y+1:y;
  const nearby=routes.map((event,index)=>({event,index}))
    .filter(({event})=>Math.abs(ordinal(event.year)-ordinal(year))<=100);
  globe.markers(nearby,historyMode?null:current.id,indices=>{
    if(indices.length===1){openEvent(indices[0],true);return}
    manual();$("query").hidden=true;$("content").replaceChildren();
    dialog.querySelector("h2").textContent=t("附近事件","Nearby events");
    for(const i of indices){const event=routes[i];row(date(event.year),event.title[language],event.tag[language],()=>openEvent(i,true))}
    dialog.showModal();
  });
}
function updateFilterDisclosure(){
  const expanded=filtersExpanded??!shortSidebar.matches;
  const toggle=$("toggleFilters");
  if(!expanded&&$("filterControls").contains(document.activeElement))toggle.focus();
  toggle.setAttribute("aria-expanded",String(expanded));
  toggle.firstElementChild.textContent=t("事件筛选","Event filters");
  $("filterControls").hidden=!expanded;
}
function renderPanel(){
  updateFilterDisclosure();
  $("panelLabel").textContent=word("catalog");$("fold").innerHTML=icon("close");
  $("all").textContent=t("全选","All");$("none").textContent=t("清空","None");
  $("edit").textContent=word("edit");$("find").placeholder=t("搜索事件、地点或年份","Event, place or year");
  $("find").setAttribute("aria-label",$("find").placeholder);
  $("filters").replaceChildren();
  for(const c of categories()){
    const label=document.createElement("label"),input=document.createElement("input");
    const name=document.createElement("span"),count=document.createElement("small");
    label.className="filterRow";input.type="checkbox";input.checked=active.has(c.id);input.value=c.id;
    name.textContent=t(c.zh,c.en);label.title=name.textContent;
    count.textContent=fullList.filter(r=>r.groups.includes(c.id)).length;
    input.onchange=()=>{if(input.checked)active.add(c.id);else active.delete(c.id);filter()};
    decorate(label,c.id);label.append(name,count,input);$("filters").append(label);
  }
  results();
}
function results(){
  $("count").textContent=t(routes.length+" 个事件",""+routes.length+" events");
  $("results").replaceChildren();
  routes.forEach((r,i)=>{
    const button=document.createElement("button"),label=document.createElement("small");
    button.className="eventLink";button.dataset.id=r.id;
    label.textContent=displayDate(parseDate(r.record?.date||r.year),language);button.append(label,r.title[language]);
    button.title=r.title[language];
    button.onclick=()=>openEvent(i);
    $("results").append(button);
  });
  highlight();
}
function filter(){
  localStorage.setItem("atlas.types",JSON.stringify([...active]));
  const q=$("find").value.trim().toLowerCase().replaceAll("’","'");
  routes=fullList.filter(r=>r.groups.some(id=>active.has(id))&&[r.year,date(r.year),...r.title,...r.tag,...r.points.flatMap(p=>p.slice(2))].join(" ").toLowerCase().replaceAll("’","'").includes(q));
  const retained=routes.findIndex(r=>r.id===current.id);
  index=retained>=0?retained:routes.reduce((best,r,i)=>Math.abs(r.year-year)<Math.abs(routes[best].year-year)?i:best,0);
  if(!historyMode&&retained<0)enterHistory(currentDate);
  ticks();results();
}
function enableAll(){
  $("find").value="";categories().forEach(c=>active.add(c.id));filter();renderPanel();
}
function refreshLibrary(data){
  inspector.close();fullList=events();
  for(const id of active)if(!categories().some(c=>c.id===id))active.delete(id);
  data.types.forEach(c=>active.add(c.id));data.events.forEach(e=>active.add(e.type));
  $("find").value="";filter();renderPanel();
  const added=data.events.at(-1);
  if(added)select(routes.findIndex(r=>r.id===added.id));
  else if(!historyMode && routes.length)select(index);
}
function init(){
  parchment(localStorage.getItem("atlas.parchment")==="1");
  if(localStorage.getItem("atlas.viewMode")==="2d")globe.setViewMode("2d");
  $("catalog").onclick=()=>fold(false);$("fold").onclick=()=>fold(true);
  $("toggleFilters").onclick=()=>{
    filtersExpanded=$("filterControls").hidden;
    updateFilterDisclosure();
  };
  shortSidebar.addEventListener("change",updateFilterDisclosure);
  updateFilterDisclosure();
  $("find").oninput=filter;$("all").onclick=enableAll;
  $("none").onclick=()=>{active.clear();filter();renderPanel()};
  $("history").onclick=()=>enterHistory(currentDate);
  $("older").onclick=()=>stepMap(-1);$("newer").onclick=()=>stepMap(1);
  $("snapshot").onclick=()=>{
    if(!globe.layers.borders&&!globe.layers.cultures){globe.toggle("borders");options();updateMap();return}
    if(mapYear!==nearest(year)){updateMap();return}
    openMapSources();
  };
  small.onchange=()=>fold(small.matches);
  select(index);filter();localize();globe.resize();readHash();requestAnimationFrame(tick);
  setInterval(writeHash,300);
  if(packError)toast(t("部分数据包未加载，请刷新","Some packs could not load. Reload to retry."));
}
init();
