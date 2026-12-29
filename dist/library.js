import {types, journeys, milestones} from "./events.js";
import {MIN_YEAR,MAX_YEAR,parseDate} from "./calendar.js";

const key = "atlas.library.v1";
const empty = () => ({version:1, types:[], events:[]});
let saved = localStorage.getItem(key);
const {undo:previous, ...initial} = JSON.parse(saved || "null") || empty();
export const library = initial;
let undo = previous;
const catalog = new Map([...journeys, ...milestones].map(event => [event.id, event]));
const builtinTypes = [...types];
export const categories = () => [...builtinTypes, ...library.types];
const idPattern = /^[a-zA-Z0-9_-]{1,90}$/;
const string = value => typeof value === "string" && value.trim() && value.length <= 2000;
function requireText(item, fields) {
  for (const field of fields) if (!string(item[field])) throw Error(field);
}
function checkURL(url) {
  if (!string(url) || !["https:", "http:"].includes(new URL(url).protocol)) throw Error("URL");
}
function validateEvent(item, known, version) {
  requireText(item, ["zh","en","place","location","summary","description"]);
  if (!known.has(item.type)) throw Error("type");
  if (!Number.isInteger(item.year) || !parseDate(item.year)) throw Error("year");
  if (!Number.isFinite(item.lat) || Math.abs(item.lat)>90 || !Number.isFinite(item.lon) || Math.abs(item.lon)>180) throw Error("coordinates");
  if (version === 1 || item.source !== undefined) checkURL(item.source);
  if (version === 1) return;
  if (item.sources !== undefined || !item.source) {
    if (!Array.isArray(item.sources) || !item.sources.length) throw Error("sources");
    for (const source of item.sources) {
      checkURL(source.url);
      if (!string(source.title)) throw Error("title");
    }
  }
  for (const field of ["types","polityIds","causes","effects","relatedIds"]) {
    if (item[field] !== undefined && (!Array.isArray(item[field]) || !item[field].every(string))) throw Error(field);
  }
  if (item.types?.some(id => !known.has(id))) throw Error("types");
  if (item.date !== undefined && typeof item.date !== "string") throw Error("date");
  const date = parseDate(item.date ?? item.year);
  if (!date || date.year !== item.year) throw Error("date");
  if (item.geoPrecision && !["site","city","region","route","approximate"].includes(item.geoPrecision)) throw Error("geoPrecision");
  const precision = date.day ? "day" : date.month ? "month" : "year";
  if (item.datePrecision && item.datePrecision !== precision &&
      !(precision === "year" && ["century","decade"].includes(item.datePrecision))) throw Error("datePrecision");
  if (item.endDate !== undefined) {
    const end = parseDate(item.endDate);
    const ordinal = d => d.year*10000 + d.month*100 + d.day;
    if (!end || ordinal(end) < ordinal(date)) throw Error("endDate");
  }
  if (item.phases !== undefined && !Array.isArray(item.phases)) throw Error("phases");
  for (const phase of item.phases || []) {
    requireText(phase, ["zh","en"]);
    if (!parseDate(phase.date)) throw Error("phase date");
  }
  if (item.animation){
    const {kind,from,model}=item.animation;
    if(!string(kind) || (model!==undefined && !string(model)))throw Error("animation");
    if(from && (!Array.isArray(from) || from.length!==2 || !from.every(Number.isFinite) ||
        Math.abs(from[0])>180 || Math.abs(from[1])>90))throw Error("animation.from");
  }
  if (item.disputes) requireText(item.disputes, ["zh","en"]);
  if (item.detail) {
    for (const part of ["background","process","impact"]) {
      const fields = [part+"Zh", part+"En"];
      if (fields.some(k => k in item.detail)) requireText(item.detail, fields);
    }
  }
}
function point(item, version) {
  return {
    id:item.id, type:item.type, year:item.year, title:[item.zh,item.en],
    description:[item.summary,item.description], source:item.source || item.sources[0].url,
    point:true, center:[item.lon,item.lat,1.08], points:[[item.lon,item.lat,item.place,item.location]],
    record:version === 2 ? item : undefined
  };
}
async function getJSON(path) {
  const response = await fetch("data/"+path);
  if (!response.ok) throw Error(path);
  return response.json();
}
// An indexed upgrade can defer its long-form fields until the reader opens an entry.
const supplements = new Map();
const pendingPacks = new Map();
export async function getDetails(event) {
  const path = supplements.get(event.id);
  if (!path) return event;
  if (!pendingPacks.has(path)) {
    const request = getJSON(path).then(pack=>{
      if (pack.version !== 2 || !Array.isArray(pack.events)) throw Error("pack");
      const known = new Set(builtinTypes.map(type=>type.id));
      const result = new Map();
      for (const item of pack.events) {
        if (result.has(item.id) || supplements.get(item.id)!==path) throw Error("ID");
        validateEvent(item,known,2);
        result.set(item.id,item);
      }
      return result;
    }).catch(error=>{
      pendingPacks.delete(path);
      throw error;
    });
    pendingPacks.set(path,request);
  }
  const record = (await pendingPacks.get(path)).get(event.id);
  if (!record) throw Error("ID");
  return {...event,record};
}
export let packError = false;
const toursPromise = getJSON("tours.json").catch(()=>({animations:{},tours:[]}));
try {
  const index = await getJSON("index.json");
  const packs = await Promise.allSettled(index.packs.map(async path=>{
    const preview = index.summaries?.[path];
    return {path, preview, pack:preview || await getJSON(path)};
  }));
  const loaded = new Set();
  for (const result of packs) {
    try {
      const {path,preview,pack} = result.value;
      if (pack?.version !== 2 || !Array.isArray(pack.events)) throw Error("pack");
      const newTypes = pack.types ?? [];
      const known = new Set(categories().map(c => c.id));
      for (const type of newTypes) {
        requireText(type, ["id","zh","en"]);
        if (known.has(type.id) || catalog.has(type.id) || library.events.some(e=>e.id===type.id)) throw Error("type");
        known.add(type.id);
      }
      const additions = new Map();
      for (const item of pack.events) {
        requireText(item, ["id"]);
        if (known.has(item.id) || loaded.has(item.id) || additions.has(item.id) ||
            library.events.some(e => e.id === item.id) || (catalog.has(item.id) && !catalog.get(item.id).point)) throw Error("duplicate ID");
        validateEvent(item, known, 2);
        additions.set(item.id, point(item, 2));
      }
      builtinTypes.push(...newTypes);
      for (const [id, event] of additions) {
        catalog.set(id, event);
        loaded.add(id);
        if (preview) supplements.set(id,path);
      }
    } catch { packError = true; }
  }
} catch { packError = true; }

export const stories = await toursPromise;
export function events() {
  const labels = new Map(categories().map(c => [c.id,[c.zh,c.en]]));
  return [...catalog.values(), ...library.events.map(item => point(item, library.version))]
    .sort((a,b) => a.year-b.year || (a.record?.date || "").localeCompare(b.record?.date || ""))
    .map(event => {
      const groups = [...new Set([event.type,...(event.record?.types || [])])];
      const animation=event.record?.animation || stories.animations[event.id] || {kind:"point"};
      return {...event, animation, groups, tag:event.tag || [0,1].map(i=>groups.map(id=>labels.get(id)[i]).join(" · "))};
    });
}
const equal = (a,b) => {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  return Array.isArray(a) === Array.isArray(b) && Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every(k=>Object.hasOwn(b,k) && equal(a[k],b[k]));
};
function commit(next, rollback) {
  if (saved !== localStorage.getItem(key)) throw Error("Reload / 请刷新");
  const json = JSON.stringify({...next,undo:rollback});
  localStorage.setItem(key,json);
  saved = json;
  undo = rollback;
  Object.assign(library,next);
}
function validate(next) {
  const known = new Set(builtinTypes.map(type=>type.id));
  const ids = new Set([...catalog.keys(), ...known]);
  for (const group of ["types","events"]) {
    for (const item of next[group]) {
      if (typeof item?.id !== "string" || !idPattern.test(item.id) || ids.has(item.id)) throw Error("ID");
      ids.add(item.id);
      if (group === "types") {
        requireText(item, ["zh","en"]);
        known.add(item.id);
      } else validateEvent(item, known, next.version);
    }
  }
}
function store(incoming, edit, batch) {
  if (![1,2].includes(incoming.version) || !Array.isArray(incoming.events) ||
      !(Array.isArray(incoming.types) || (incoming.version === 2 && incoming.types === undefined))) throw Error("format");
  const next = structuredClone(library);
  const change = empty();
  change.version = library.version;
  next.version = Math.max(next.version,incoming.version);
  for (const group of ["types","events"]) {
    for (const item of incoming[group] || []) {
      const idx = next[group].findIndex(row=>row.id === item.id);
      if (idx >= 0 && edit === item.id) next[group][idx] = item;
      else if (idx >= 0 && equal(next[group][idx],item)) continue;
      else {
        next[group].push(item);
        change[group].push(item.id);
      }
    }
  }
  if (incoming.version === 1) {
    const known = new Set([...builtinTypes,...next.types].map(c=>c.id));
    for (const e of incoming.events) validateEvent(e,known,1);
  }
  validate(next);
  const added = batch && (change.types.length || change.events.length);
  commit(next, added ? change : undo);
}
function remove(ids, rollback = false) {
  const next = structuredClone(library);
  for (const group of ["types","events"]) next[group] = next[group].filter(row => !ids[group].includes(row.id));
  if (rollback && !next.events.some(e=>e.sources || e.types || e.date || e.detail)) next.version = ids.version;
  validate(next);
  commit(next,rollback ? undefined : undo);
}
export function editor(host,t,refresh){
  host.innerHTML='<div class="adminBar"></div><div id="adminStatus" role="status"></div><form class="editForm"></form><p class="help"></p>';
  const status=host.querySelector("#adminStatus"),form=host.querySelector("form");
  host.querySelector(".help").textContent=t("新增内容保存在当前浏览器。导出文件包含自建分类和事件，可在其他设备导入。公元前用负数表示。","New entries stay in this browser. Export your custom types and events to move them to another device. Use negative years for BCE.");
  function button(name,action){
    const b=document.createElement("button");b.textContent=name;b.onclick=action;host.querySelector(".adminBar").append(b);
  }
  function apply(data, edit, batch=false){
    try{
      store(data,edit,batch);refresh({types:[],...data});build("types");status.textContent=t("已保存，左侧菜单已更新。","Saved. The sidebar is up to date.");form.reset();
    }catch(e){status.textContent=t("未保存，请检查文件、编号、来源及字段。","Check file, IDs, source and fields. ")+e.message}
  }
  function build(group, existing){
    undoButton.disabled=!undo;
    form.replaceChildren();status.textContent="";
    function field(key,label,kind="text",wide=false){
      const wrap=document.createElement("label");wrap.textContent=label;
      const input=document.createElement(["select","textarea"].includes(kind)?kind:"input");
      if(input.tagName==="INPUT")input.type=kind;
      input.name=key;input.required=true;input.maxLength=2000;
      if(wide)wrap.className="wide";
      if(kind==="select")for(const c of categories())input.add(new Option(t(c.zh,c.en),c.id));
      if(key==="year"){input.min=MIN_YEAR;input.max=MAX_YEAR}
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
    if(existing){
      for(const input of form.elements)input.value=existing[input.name] ?? existing.sources?.[0]?.url ?? "";
      if(group==="events" && library.version===2){
        const extra={...existing};
        for(const input of form.elements)delete extra[input.name];
        delete extra.id;
        field("extra",t("日期、阶段和关联等扩展字段（JSON）","Dates, phases and links (JSON)"),"textarea",true);
        form.elements.extra.maxLength=1000000;
        form.elements.extra.rows=7;
        form.elements.extra.value=JSON.stringify(extra,null,2);
      }
    }
    const save=document.createElement("button");save.textContent=t("保存","Save");form.append(save);
    form.onsubmit=e=>{
      e.preventDefault();const item=Object.fromEntries(new FormData(form));
      item.id=existing?.id || "local-"+crypto.randomUUID();
      if(item.extra){
        try{
          const extra=JSON.parse(item.extra);
          if(!extra || typeof extra!=="object" || Array.isArray(extra) || Object.hasOwn(extra,"__proto__"))throw Error("JSON");
          delete item.extra;
          if(extra.sources?.length && existing.sources?.[0]?.url!==item.source)extra.sources[0].url=item.source;
          Object.assign(item,{...extra,...item});
        }catch{status.textContent=t("扩展字段格式错误","Invalid JSON fields");return}
      }
      if(group==="events")for(const k of ["year","lon","lat"])item[k]=Number(item[k]);
      const data={version:library.version,types:[],events:[]};data[group].push(item);apply(data, existing?.id);
    };
  }
  button(t("新增分类","Add type"),()=>build("types"));
  button(t("新增事件","Add event"),()=>build("events"));
  button(t("导入","Import"),()=>{
    const input=document.createElement("input");input.type="file";input.accept=".json";
    input.onchange=async()=>{
      try{apply(JSON.parse(await input.files[0].text()),undefined,true)}
      catch{status.textContent=t("文件格式错误","Invalid JSON file")}
    };input.click();
  });
  button(t("导出","Export"),()=>{
    const a=document.createElement("a");a.download="atlas-library.json";
    a.href=URL.createObjectURL(new Blob([JSON.stringify(library,null,2)],{type:"application/json"}));a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  });
  function erase(ids,rollback=false){
    try{
      remove(ids,rollback);
      refresh(empty());
      build("types");
      status.textContent=rollback?t("已撤销导入","Import undone"):t("已删除","Deleted");
    }catch(error){
      status.textContent=t("请先修改引用该分类的事件。","Update events using this category first. ")+error.message;
    }
  }
  button(t("我的记录","My entries"),()=>{
    form.replaceChildren();
    status.textContent=t("选择要编辑的分类或事件","Select an entry to edit");
    for(const group of ["types","events"]){
      for(const record of library[group]){
        const row=document.createElement("div");
        row.className="myRecord wide";
        const edit=document.createElement("button"),del=document.createElement("button");
        edit.type=del.type="button";
        edit.textContent=(record.year?record.year+" · ":"")+t(record.zh,record.en);
        edit.onclick=()=>build(group,record);
        del.textContent=t("删除","Delete");
        del.onclick=()=>{
          if(confirm(t("删除这条记录？","Delete this entry?")))erase({...empty(),[group]:[record.id]});
        };
        row.append(edit,del);form.append(row);
      }
    }
    if(!form.childElementCount)status.textContent=t("暂无自建记录","No custom entries");
  });
  button(t("撤销上次导入","Undo import"),()=>{
    if(undo && confirm(t("移除上次导入的记录及对它们的修改？","Remove the last batch including edits to those entries?")))erase(undo,true);
  });
  const undoButton=host.querySelector(".adminBar").lastElementChild;
  build("types");
}
