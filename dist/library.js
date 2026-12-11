import {types,journeys,milestones} from "./events.js";

const key="atlas.library.v1";
export const library=JSON.parse(localStorage.getItem(key)||'{"version":1,"types":[],"events":[]}');
export const categories=()=>[...types,...library.types];
export function events(){
  const extra=library.events.map(item=>({
    id:item.id,type:item.type,year:item.year,title:[item.zh,item.en],
    description:[item.summary,item.description],source:item.source,point:true,
    center:[item.lon,item.lat,1.08],points:[[item.lon,item.lat,item.place,item.location]]
  }));
  return [...journeys,...milestones,...extra].sort((a,b)=>a.year-b.year).map(event=>{
    const type=categories().find(c=>c.id===event.type);
    return {...event,tag:event.tag||[type.zh,type.en]};
  });
}
function store(incoming){
  if(incoming.version!==1||!Array.isArray(incoming.types)||!Array.isArray(incoming.events))throw Error("format");
  const copy=structuredClone(library);
  const known=new Map([...categories(),...events()].map(e=>[e.id,e]));
  const same=(a,b)=>Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k]);
  for(const group of ["types","events"]){
    for(const item of incoming[group]){
      if(!item||typeof item.id!=="string"||!/^[a-zA-Z0-9_-]{1,90}$/.test(item.id))throw Error("id");
      if(known.has(item.id)){
        if(copy[group].some(a=>a.id===item.id&&same(a,item)))continue;
        throw Error("duplicate ID");
      }
      const fields=group==="types"?["zh","en"]:["zh","en","place","location","summary","description","source"];
      if(fields.some(k=>typeof item[k]!=="string"||!item[k].trim()||item[k].length>2000))throw Error("text");
      if(group==="events"){
        if(![...types,...copy.types].some(c=>c.id===item.type))throw Error("type");
        if(!Number.isInteger(item.year)||item.year===0||item.year< -3000||item.year>2000)throw Error("year");
        if(!Number.isFinite(item.lat)||Math.abs(item.lat)>90||!Number.isFinite(item.lon)||Math.abs(item.lon)>180)throw Error("coordinates");
        if(!["http:","https:"].includes(new URL(item.source).protocol))throw Error("source");
      }
      copy[group].push(item);known.set(item.id,item);
    }
  }
  localStorage.setItem(key,JSON.stringify(copy));Object.assign(library,copy);
}
export function editor(host,t,refresh){
  host.innerHTML='<div class="adminBar"></div><div id="adminStatus" role="status"></div><form class="editForm"></form><p class="help"></p>';
  const status=host.querySelector("#adminStatus"),form=host.querySelector("form");
  host.querySelector(".help").textContent=t("新增内容保存在当前浏览器。导出文件包含自建分类和事件，可在其他设备导入。公元前用负数表示。","New entries stay in this browser. Export your custom types and events to move them to another device. Use negative years for BCE.");
  function button(name,action){
    const b=document.createElement("button");b.textContent=name;b.onclick=action;host.querySelector(".adminBar").append(b);
  }
  function apply(data){
    try{
      store(data);refresh(data);status.textContent=t("已保存，左侧菜单已更新。","Saved. The sidebar is up to date.");form.reset();
    }catch(e){status.textContent=t("未保存，请检查文件、编号、来源及字段。","Check file, IDs, source and fields. ")+e.message}
  }
  function build(group){
    form.replaceChildren();status.textContent="";
    function field(key,label,kind="text",wide=false){
      const wrap=document.createElement("label");wrap.textContent=label;
      const input=document.createElement(["select","textarea"].includes(kind)?kind:"input");
      if(input.tagName==="INPUT")input.type=kind;
      input.name=key;input.required=true;input.maxLength=2000;
      if(wide)wrap.className="wide";
      if(kind==="select")for(const c of categories())input.add(new Option(t(c.zh,c.en),c.id));
      if(kind==="number")input.step=key==="year"?1:"any";
      wrap.append(input);form.append(wrap);
    }
    if(group==="events"){
      field("type",t("分类","Category"),"select");field("year",t("年份","Year"),"number");
    }
    field("zh",t("中文名称","Chinese name"));field("en",t("英文名称","English name"));
    if(group==="events"){
      field("place",t("中文地名","Place in Chinese"));field("location",t("英文地名","Place in English"));
      field("lon",t("经度","Longitude"),"number");field("lat",t("纬度","Latitude"),"number");
      field("summary",t("中文简介","Chinese summary"),"textarea",true);
      field("description",t("英文简介","English summary"),"textarea",true);
      field("source",t("资料网址","Source URL"),"url",true);
    }
    const save=document.createElement("button");save.textContent=t("保存","Save");form.append(save);
    form.onsubmit=e=>{
      e.preventDefault();const item=Object.fromEntries(new FormData(form));
      item.id="local-"+crypto.randomUUID();
      if(group==="events")for(const k of ["year","lon","lat"])item[k]=Number(item[k]);
      const data={version:1,types:[],events:[]};data[group].push(item);apply(data);
    };
  }
  button(t("新增分类","Add type"),()=>build("types"));
  button(t("新增事件","Add event"),()=>build("events"));
  button(t("导入","Import"),()=>{
    const input=document.createElement("input");input.type="file";input.accept=".json";
    input.onchange=async()=>{
      try{apply(JSON.parse(await input.files[0].text()))}
      catch{status.textContent=t("文件格式错误","Invalid JSON file")}
    };input.click();
  });
  button(t("导出","Export"),()=>{
    const a=document.createElement("a");a.download="atlas-library.json";
    a.href=URL.createObjectURL(new Blob([JSON.stringify(library,null,2)],{type:"application/json"}));a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  });
  build("types");
}
