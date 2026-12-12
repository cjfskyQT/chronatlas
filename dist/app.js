import {parseDate,encodeDate,displayDate,stepDate} from "./calendar.js";
import {createInspector} from "./inspector.js";
import {events,categories,editor,packError,stories} from "./library.js";
import {drawTerritories,nearest,regionAt} from "./territory.js";
import {years} from "./maps/years.js";
let fullList=events(),routes=fullList;
const active=new Set(JSON.parse(localStorage.getItem("atlas.types")||"null")||categories().map(c=>c.id));
let historyMode=false,historyTimer,mapYear,loading=0;
let pendingMap, pickSequence=0;
const small=matchMedia("(max-width:800px),(max-height:560px)");
document.body.classList.toggle("folded",small.matches);
import { globe } from "./globe.js";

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
  older:["上一幅历史地图","Earlier map"],newer:["下一幅历史地图","Later map"],labels:["地名","Place names"],route:["历史路线","Routes"],grid:["经纬网","Graticule"]
};
let language=localStorage.getItem("atlas.language")==="en"?1:0;
let favorites=new Set(JSON.parse(localStorage.getItem("atlas.saved")||"[]"));
let index=routes.findIndex(r=>r.id==="journey-750"),current=routes[index],year=current.year,speed=1;
favorites=new Set([...favorites].map(id=>typeof id==="number"?"journey-"+id:id));
let playing=false,touring=false,fraction=0,auto=false,focused=-1;
let toastTimer,lastTime=0;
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
    button.onclick=()=>{unit=value;toggleSteps(false);dateTools()};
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
  select(routes.findIndex(e=>e.id===id));
  if(showDetails)inspector.show("event",id);
}
const inspector=createInspector({
  t,lang:()=>language,all:()=>fullList,year:()=>year,visit,move:globe.look,
  jump:value=>enterHistory(parseDate(value),false,true),mapSources:openMapSources
});
function inspect(type,id){
  pickSequence++;
  manual();
  stopHistory();
  $("options").hidden=true;
  inspector.show(type,id);
}
function writeHash(){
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

  if(globe.viewMode()==="2d")state.set("view","2d");
  const hash="#"+state;
  if(hash!==location.hash)history.replaceState(null,"",hash);
}
function readHash(){
  const state=new URLSearchParams(location.hash.slice(1));
  if(!state.has("date")&&!state.has("event"))return;
  inspector.close();
  if(state.has("lang"))language=Number(state.get("lang")==="en");
  globe.setViewMode(state.get("view"));
  const id=state.get("event");
  const dateValue=parseDate(state.get("date"));
  if(id && fullList.some(e=>e.id===id)){
    visit(id,false);
  }else if(dateValue)enterHistory(dateValue);
  localize();
  const view=["lon","lat","z"].map(k=>state.has(k)?Number(state.get(k)):NaN);
  if(view.every(Number.isFinite) && Math.abs(view[0])<=180 && Math.abs(view[1])<=90)globe.look(...view);
  if(state.has("detail")){
    const tab=Number(state.get("tab"));
    inspector.show("event",state.get("detail"),[0,1,2,3].includes(tab)?tab:0);
  }else if(state.has("city"))inspector.show("city",state.get("city"));
  else if(state.has("region"))inspector.show("region",state.get("region"));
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
function timeline(){
  const at=(year+3000)/50;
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
  const narrow=innerWidth<=800;
  $("ticks").innerHTML=Array.from({length:126},(_,i)=>'<i style="left:'+i*.8+'%" class="'+(i%25===0?"big":i%5===0?"med":"")+'"></i>').join("");
  $("rail").innerHTML=routes.map(r=>'<i style="left:'+(r.year+3000)/50+'%"></i>').join("");
  $("years").innerHTML=(narrow?[-3000,1,2000]:[-3000,-2000,-1000,1,1000,2000]).map(y=>
    '<span style="left:'+(y+3000)/50+'%">'+(y<0?t("前"+(-y),(-y)+" BCE"):y===1?t("公元 1","1 CE"):y)+'</span>').join("");
  timeline();
}
function playback(){
  $("play").innerHTML=icon(playing?"pause":"play");
  describe("play",playing?t("暂停","Pause"):t("连续播放事件","Play events in sequence"));
  $("tour").innerHTML=icon(playing?"pause":"play")+(playing?t("暂停动画","Pause"):touring?t("继续播放","Resume"):t("播放动画","Play tour"));
  $("progress").hidden=!touring;
  document.body.classList.toggle("storyPlaying",Boolean(story));
  document.body.classList.toggle("touring",touring);
  $("caravan").hidden=historyMode||!routes.length||touring||!["journey--138","journey-750"].includes(current.id);
}
function hero(){
  document.querySelector("article").hidden=historyMode||!routes.length;
  $("mapKey").hidden=historyMode||!routes.length||!globe.layers.route;
  $("era").textContent=current.tag[language]+"  ·  "+displayDate(parseDate(current.record?.date||current.year),language);
  const title=document.querySelector("h1");
  title.textContent=current.title[language];title.classList.toggle("long",title.textContent.length>(language?15:5));
  $("description").textContent=current.description[language];
  $("detail").innerHTML=word("detail");
  $("mapKey").querySelector("span").textContent=current.point?t("事件位置示意","Approximate location"):t("历史路线示意","Approximate historical route");
  saved();playback();timeline();
}
function options(){
  $("options").replaceChildren();
  for(const key of Object.keys(globe.layers)){
    const label=document.createElement("label"),input=document.createElement("input");
    input.type="checkbox";input.checked=globe.layers[key];
    input.onchange=()=>{globe.toggle(key);hero();updateMap()};
    label.append(input,word(key));$("options").append(label);
  }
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
  select(routes.findIndex(e=>e.id===id));
  story={tour,chapter};
  if(small.matches)fold(true);
  start(false);
}
function storyList(){
  for(const tour of stories.tours){
    const sequence=tour.events.map(id=>fullList.find(e=>e.id===id));
    if(sequence.some(e=>!e))continue;
    row(t(sequence.length+" 站",sequence.length+" stops"),t(tour.zh,tour.en),
      sequence.map(e=>e.title[language]).join(" · "),()=>playChapter(tour,0));
  }
}
function endTour(reset=true){
  story=null;
  describe("previous",word("previous"));
  describe("next",word("next"));
  playing=touring=auto=false;fraction=0;globe.end();clearPlace();playback();
  if(reset)globe.reset();
}
function select(i,keepYear=false,near=false){
  if(!routes.length)return;
  inspector.close();stopHistory();historyMode=false;
  endTour(false);index=(i+routes.length)%routes.length;current=routes[index];
  if(!keepYear){
    year=current.year;
    currentDate=parseDate(current.record?.date||year);
  }
  globe.route(current,language,near);hero();$("options").hidden=true;updateMap();highlight();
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
  if(story||small.matches)parts.push(caption);
  const value=parts.join(" · ");
  if(subtitle.textContent!==value)subtitle.textContent=value;
  subtitle.hidden=!subtitle.textContent;
  $("scrub").value=Math.round(fraction*1000);
}
function start(sequence){
  inspector.close();
  if(playing){playing=false;playback();return}
  if(!touring){auto=sequence;year=current.year;timeline()}
  clearPlace();touring=playing=true;lastTime=performance.now();
  if(!globe.layers.route){globe.toggle("route");options();$("mapKey").hidden=false}
  globe.seek(fraction);progressLabel();playback();
}
function tick(now){
  if(playing){
    const duration=current.point?(story?9500:6000):Math.max(15000,current.points.length*1450);
    fraction=Math.min(1,fraction+Math.max(0,Math.min(120,now-lastTime))*speed/duration);
    lastTime=now;globe.seek(fraction);progressLabel();
    if(fraction>=1){
      if(story)playChapter(story.tour,story.chapter+1);
      else if(auto&&index+1<routes.length){select(index+1);start(true)}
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
  if(mapYear!==nearest(year)){
    try{await pendingMap}catch{return}
    if(request!==pickSequence || generation!==loading || mapYear!==nearest(year))return;
  }
  const name=regionAt(lon,lat,1);
  if(name)inspect("region",name);
  else toast(t("该区域暂无标注","No mapped region here"));
},city=>inspect("city",city.slice(0,2).join(",")));
$("tour").onclick=()=>start(false);
$("play").onclick=()=>historyMode?playHistory():start(true);
$("stop").onclick=()=>endTour();
$("scrub").oninput=()=>{fraction=Number($("scrub").value)/1000;globe.seek(fraction);progressLabel()};
$("speed").onclick=()=>{
  speed=({1:1.5,1.5:2,2:4,4:.5,.5:1})[speed];$("speed").textContent=speed+"×";if(historyTimer){stopHistory();playHistory()}
};
$("next").onclick=()=>story?playChapter(story.tour,story.chapter+1):historyMode?stepMap(1):select(index+1);
$("previous").onclick=()=>story?playChapter(story.tour,Math.max(0,story.chapter-1)):historyMode?stepMap(-1):select(index-1);
$("year").oninput=e=>{
  enterHistory(Number(e.target.value)||1);
};

$("year").onkeydown=e=>{
  if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){
    e.preventDefault();const sign=["ArrowLeft","ArrowDown"].includes(e.key)?-1:1;enterHistory(Math.max(-3000,Math.min(2000,year+sign||sign)));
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
$("zh").onclick=()=>{language=0;localize()};$("en").onclick=()=>{language=1;localize()};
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
      select(routes.findIndex(event=>event.id===r.id));if(!general)showPlace(point);
    });
  });
  if(!$("content").childElementCount)$("content").textContent=mode==="favorites"?t("还没有收藏。点击事件旁的书签即可收藏。","Use the bookmark beside an event to save it here."):t("没有找到匹配的事件或地点","No matching event or place.");
}
function link(url,label){return '<a target="_blank" rel="noopener noreferrer" href="'+escapeText(url)+'">'+label+'</a>'}
function open(mode){
  if(mode==="detail")return inspect("event",current.id);
  manual();$("options").hidden=true;
  dialog.querySelector("h2").textContent=word(mode);
  $("query").hidden=!["search","catalog"].includes(mode);$("query").value="";
  const content=$("content");content.replaceChildren();
  if(mode==="stories"){storyList()}else if(mode==="edit"){editor(content,t,refreshLibrary)}else if(mode==="info"){
    content.innerHTML="<p>"+t("拖动地球旋转，滚轮或双指缩放，点击地名定位。左侧可多选分类。拖动时间轴进入疆域模式，地图采用最近的资料年份，底部播放键按资料年代演变。放大后点击圆点查看所选分类的跨年代事件。","Drag to rotate, scroll or pinch to zoom, and select a label to locate a place. Filter events on the left. Scrubbing opens territory mode using the nearest mapped year. Play steps through snapshots. Zoom in for event markers across all dates.")+"</p><p>"+
      t(`疆域层包含 ${years.length} 幅地图。边界为近似范围，虚线表示概略范围或地方治理。点右上角地图年份可查看该图的资料年代与说明。地表采用现代影像。`,`${years.length} snapshots show approximate extents. Dashed lines mark generalized outlines or local administration. Select the map year for its source dates and notes. The globe uses modern imagery.`)+"</p>"+
      link("https://github.com/aourednik/historical-basemaps","A. Ourednik · Historical Basemaps")+link("maps-license.txt","GPL-3.0")+link("maps/sources.json",t("地图版本","Map versions"))+link("https://science.nasa.gov/resource/blue-marble/","NASA Blue Marble")+link("https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9","Esri World Imagery / Relief")+link("https://github.com/vasturiano/three-globe/tree/master/example/img",t("地球纹理","Earth textures"))+link("https://www.naturalearthdata.com/","Natural Earth")+link("three-license.txt","Three.js");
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
  if(e.key==="Escape"){if(inspector.selected)inspector.close();else if(!$("stepMenu").hidden)toggleSteps(false);else if(!$("options").hidden)$("options").hidden=true;else if(focused>=0)clearPlace();else endTour()}
  if(e.key==="/"&&!e.ctrlKey&&e.target.tagName!=="INPUT"){e.preventDefault();open("search")}
});
window.addEventListener("resize",ticks);
function escapeText(value){
  const el=document.createElement("span");el.textContent=value;return el.innerHTML.replaceAll('"',"&quot;");
}
let snapshotSources;
async function openMapSources(){
  manual();
  if(mapYear!==nearest(year))await updateMap();
  const visible=mapYear;
  if(visible!==nearest(year)){toast(t("地图仍在加载","Map is still loading"));return}
  const body=$("content");
  dialog.querySelector("h2").textContent=t("疆域资料","Territory sources")+" · "+date(visible);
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
    const status=document.createElement("p");
    status.textContent=snapshot.kind==="upstream"?t("上游地图 · 边界近似","Upstream snapshot · approximate borders"):
      snapshot.kind==="corrected"?t("已纠偏 · 边界近似","Corrected snapshot · approximate borders"):
      t("关键年份重建 · 局部修订","Reconstructed year · selected regions revised");
    body.append(status);
    if(snapshot.notes){
      const note=document.createElement("p");
      note.textContent=snapshot.notes[language?"en":"zh"];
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
  if(!globe.layers.borders&&!globe.layers.cultures){globe.toggle("borders");options()}
  hero();highlight();updateMap();
  $("play").innerHTML=icon(historyTimer?"pause":"play");
  describe("play",historyTimer?t("暂停演变","Pause changes"):t("播放疆域演变","Play territory changes"));
}
function stepMap(direction,keepPlaying=false){
  const i=years.indexOf(nearest(year));
  enterHistory(years[(i+direction+years.length)%years.length],keepPlaying);
}
function playHistory(){
  if(historyTimer){stopHistory();return}
  historyTimer=setInterval(()=>stepMap(1,true),2300/speed);stepMap(1,true);
}
async function updateMap(){
  const request=++loading;
  $("explore").classList.toggle("active",!historyMode);
  $("history").classList.toggle("active",historyMode);
  $("snapshot").textContent=t("加载疆域…","Loading…");
  try{
    pendingMap=drawTerritories(year);
    const result=await pendingMap;
    if(request!==loading||!result)return;
    mapYear=result;globe.mapped();
    $("snapshot").textContent=(globe.layers.borders||globe.layers.cultures)?t("疆域 · ","Map · ")+date(result):t("显示疆域","Show regions");
    describe("snapshot",t("查看疆域年代与资料","View map dates and sources"));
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
  globe.markers(routes,historyMode?null:current.id,indices=>{
    if(indices.length===1){select(indices[0],false,true);inspect("event",current.id);return}
    manual();$("query").hidden=true;$("content").replaceChildren();
    dialog.querySelector("h2").textContent=t("附近事件","Nearby events");
    for(const i of indices){const event=routes[i];row(date(event.year),event.title[language],event.tag[language],()=>{select(i,false,true);inspect("event",current.id)})}
    dialog.showModal();
  });
}
function renderPanel(){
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
    label.append(input,name,count);$("filters").append(label);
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
    button.onclick=()=>{select(i);if(small.matches)fold(true)};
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
  if(!routes.length)enterHistory(currentDate);
  else if(!historyMode&&retained<0)select(index);
  else if(historyMode&&(routes.length===1||$("results").childElementCount===0))select(index);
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
  if(localStorage.getItem("atlas.viewMode")==="2d")globe.setViewMode("2d");
  $("catalog").onclick=()=>fold(false);$("fold").onclick=()=>fold(true);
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
