import {translate, nearest, ensureMeta} from "./territory.js";
import {getDetails} from "./library.js";
import {parseDate, displayDate} from "./calendar.js";

const panel = document.getElementById("inspector");
const body = document.getElementById("profileBody");
const tabs = document.getElementById("profileTabs");
let atlas, profiles, comparisons, request, selection, renderId = 0;
async function loadProfiles(){
  if (!request) {
    request = Promise.all([
      ...["cities","profiles"].map(async file=>{
        const response = await fetch("data/"+file+".json");
        if (!response.ok) throw Error(file);
        return response.json();
      }),
      fetch("data/comparisons.json").then(r=>r.ok?r.json():{comparisons:[]}).catch(()=>({comparisons:[]}))
    ]);
  }
  [atlas,profiles,comparisons] = await request;
}
function add(tag, label, parent=body) {
  const element = document.createElement(tag);
  element.textContent = label;
  parent.append(element);
  return element;
}
function action(label, click, parent=body) {
  const button = add("button",label,parent);
  button.onclick = click;
  return button;
}
function sources(entries){
  for (const entry of entries){
    const link = add("a",entry.title);
    link.href = entry.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
}
function atYear(changes, yearIndex){
  return atlas.names[changes.findLast(([i])=>i<=yearIndex)?.[1]];
}
const coordinates = ([x,y])=>x+","+y;
const nearby = ([x,y],[a,b])=>Math.hypot((x-a)*Math.cos(y*Math.PI/180),y-b)<.16;
export function createInspector({t,lang,all,year,visit,move,jump,mapSources}){
  const title = document.getElementById("profileName");
  const kind = document.getElementById("profileKind");
  const fold = document.getElementById("collapseProfile");
  function close(){
    selection = null;
    renderId++;
    panel.hidden = true;
    document.body.classList.remove("inspecting");
  }
  document.getElementById("closeProfile").onclick = close;
  fold.onclick = ()=>{
    const collapsed = panel.classList.toggle("compact");
    fold.setAttribute("aria-expanded",!collapsed);
    fold.title = collapsed ? t("展开","Expand") : t("收起","Collapse");
  };
  const when = value=>displayDate(parseDate(value),lang());
  function events(list){
    for (const event of list){
      action(when(event.record?.date || event.year)+" · "+event.title[lang()],()=>visit(event.id));
    }
  }
  function eventView(event, tab){
    const r = event.record || {};
    const detail = r.detail || {};
    kind.textContent = event.tag[lang()]+" · "+when(r.date || event.year)+(r.endDate?" – "+when(r.endDate):"");
    title.textContent = event.title[lang()];
    const sections = [
      [t("概览","Overview"),()=>{
        add("p",(event.note || event.description)[lang()]);
        for(const [key,label] of [["background",t("背景","Background")],["process",t("经过","Course")],["impact",t("影响","Impact")]]){
          const copy = detail[key+(lang()?"En":"Zh")];
          if(copy){add("h3",label);add("p",copy)}
        }
        add("h3",t("地点","Places"));
        for(const p of event.points)if(p[2]){
          action(p[2+lang()],()=>show("city",coordinates(p),0,true));
        }
        const cmpList = (comparisons?.comparisons || []).filter(c => c.eventIds?.includes(event.id));
        for(const cmp of cmpList){
          const box = document.createElement("section");
          box.className = "compareBox";
          const head = document.createElement("h3");
          head.textContent = t("查看疆域变化","Territory Change") + " · " + t(cmp.title.zh, cmp.title.en);
          const desc = document.createElement("p");
          desc.textContent = t(cmp.summary.zh, cmp.summary.en);
          const actions = document.createElement("div");
          actions.className = "compareActions";
          const curSnap = nearest(year());
          const makeBtn = (targetYear, prefixZh, prefixEn, labelObj) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.dataset.compareYear = String(targetYear);
            btn.setAttribute("aria-pressed", String(curSnap === targetYear));
            btn.textContent = t(prefixZh + labelObj.zh, prefixEn + labelObj.en);
            btn.onclick = () => {
              jump(targetYear);
              move(...cmp.view);
            };
            return btn;
          };
          actions.append(
            makeBtn(cmp.beforeYear, "变化前 · ", "Before · ", cmp.beforeLabel),
            makeBtn(cmp.afterYear, "变化后 · ", "After · ", cmp.afterLabel)
          );
          const srcBtn = action(t("查看当前地图来源","View current map sources"), mapSources, box);
          box.prepend(head, desc, actions);
          srcBtn.className = "compareSources";
          body.append(box);
        }
      }],
      [t("阶段","Dates"),()=>{
        const phases = r.phases?.length ? r.phases : [{date:r.date||event.year,zh:event.title[0],en:event.title[1]}];
        for(const phase of phases){
          action(when(phase.date)+" · "+t(phase.zh,phase.en),()=>jump(phase.date));
        }
      }],
      [t("关联","Links"),()=>{
        for(const [key,label] of [["causes",t("前因","Causes")],["effects",t("后果","Effects")],["relatedIds",t("相关事件","Related events")]]){
          if(!r[key]?.length)continue;
          add("h3",label);
          for(const id of r[key]){
            const linked = all().find(e=>e.id===id);
            const polity = Object.keys(profiles.polities).find(name=>profiles.polities[name].id===id);
            if(linked)events([linked]);
            else if(polity)showRegionLink(polity);
            else add("p",t("尚未收录 · ","Not yet indexed · ")+id);
          }
        }
        for(const [name,profile] of Object.entries(profiles.polities)){
          if(r.polityIds?.includes(profile.id))showRegionLink(name);
        }
        if(!body.childElementCount){
          add("h3",t("同类事件 · 按时间邻近","Same category · closest in time"));
          events(all().filter(e=>e.id!==event.id && e.groups.includes(event.type))
            .sort((a,b)=>Math.abs(a.year-event.year)-Math.abs(b.year-event.year)).slice(0,5));
          if(body.childElementCount===1)add("p",t("暂无关联事件","No linked events"));
        }
      }],
      [t("史料","Sources"),()=>{
        if(r.disputes){
          add("h3",t("争议与说明","Notes and debates"));
          add("p",t(r.disputes.zh,r.disputes.en));
        }
        sources(r.sources || [{url:event.source,title:new URL(event.source).hostname}]);
        const url=event.animation?.source;
        if(typeof url==="string" && /^https?:\/\//i.test(url))sources([{url,title:t("动画参考资料","Animation reference")}]);
      }]
    ];
    sections.forEach(([label,render],i)=>{
      const button=action(label,()=>show("event",event.id,i),tabs);
      button.setAttribute("aria-pressed",tab===i);
      if(tab===i)render();
    });
  }
  function showRegionLink(name){
    action(translate(name,lang()),()=>show("region",name));
  }
  function cityView(id, focus){
    const point = id.split(",").map(Number);
    if(point.length!==2 || !point.every(Number.isFinite) || Math.abs(point[0])>180 || Math.abs(point[1])>90)return close();
    const matching = all().flatMap(e=>e.points).find(p=>p[2] && coordinates(p)===id);
    const distance = ([x,y])=>Math.hypot((x-point[0])*Math.cos(point[1]*Math.PI/180),y-point[1]);
    const city = atlas.cities.find(c=>coordinates(c)===id) ||
      atlas.cities.filter(c=>nearby(c,point)).sort((a,b)=>distance(a)-distance(b))[0];
    if(!city && !matching)return close();
    const profile = city && Object.hasOwn(profiles.cities,city[2]) ? profiles.cities[city[2]] : null;
    if(focus)move(...point,6);
    kind.textContent = t("地点档案","Place")+" · "+point.map(n=>n.toFixed(2)+"°").join(", ");
    title.textContent = matching?.[2+lang()] || (lang()?city[2]:city[3]||city[2]);
    const names = new Set([matching?.[3-lang()],profile?.aliases[lang()]]);
    if(!matching || coordinates(city||[])===id || matching[3]===city?.[2]){
      names.add(city?.[2]);names.add(city?.[3]);
    }
    names.delete(title.textContent);
    const aliases = [...names].filter(Boolean);
    if(aliases.length)add("p",aliases.join(" · "));
    const list=all().filter(e=>e.points.some(p=>p[2] && nearby(p,point)));
    if(list.length){add("h3",t("附近事件","Nearby events"));events(list)}
    if(city){
      add("h3",t("历年地图中的归属","Territory by snapshot"));
      add("small",t("按现代城市坐标取样，年份为地图资料年。","Sampled at modern coordinates. Dates refer to maps."));
      for (const [i,n] of [...city[4]].reverse()){
        if(!n)continue;
        const name=atlas.names[n];
        action(when(atlas.years[i])+" · "+translate(name,lang()),()=>{
          jump(atlas.years[i]);move(city[0],city[1],5);
          show("region",name);
        });
      }
    }
    sources(profile?.sources || []);
    action(t("当前地图来源","Current map sources"),mapSources);
  }
  function regionView(name){
    if(!Object.hasOwn(atlas.snapshots,name))return close();
    const key=Object.keys(profiles.polities).find(k=>k===name||profiles.polities[k].aliases.includes(name));
    const profile=profiles.polities[key];
    const matches=value=>value===name || Boolean(profile && (value===key || profile.aliases.includes(value)));
    const snapshot=nearest(year());
    kind.textContent=t("疆域档案","Territory")+" · "+when(snapshot);
    title.textContent=translate(key||name,lang());
    const alternate=translate(key||name,1-lang());
    if(alternate!==title.textContent)add("p",alternate);
    if(profile){
      add("h3",profile.span.map(when).join(" – "));
      add("p",profile.note[lang()]);
    }
    const mappedYears=new Set([name,key,...(profile?.aliases || [])].flatMap(label=>atlas.snapshots[label] || []));
    const indices=atlas.years.map((_,i)=>i).filter(i=>mappedYears.has(atlas.years[i]));
    const idx=atlas.years.indexOf(snapshot);
    const sample=indices.includes(idx)?idx:indices.at(-1);
    const cities=sample===undefined?[]:atlas.cities.filter(c=>matches(atYear(c[4],sample)));
    const related=all().filter(e=>{
      if(profile && e.record?.polityIds?.includes(profile.id))return true;
      const time=atlas.years.indexOf(nearest(e.year));
      return indices.includes(time) && atlas.cities.some(c=>nearby(c,e.points[0]) && matches(atYear(c[4],time)));
    });
    if(related.length){add("h3",t("相关事件","Related events"));events(related)}
    if(cities.length){
      add("h3",t("城市位置 · ","City locations · ")+when(atlas.years[sample]));
      for (const c of cities.slice(0,8))action(lang()?c[2]:c[3]||c[2],()=>show("city",coordinates(c),0,true));
    }
    if(indices.length){
      add("h3",t("地图记录","Map snapshots"));
      const dates=add("div","");
      dates.className="samples";
      for(const i of indices)action(when(atlas.years[i]),()=>jump(atlas.years[i]),dates);
    }
    sources(profile?.sources || []);
    action(t("当前地图来源","Current map sources"),mapSources);
  }
  async function show(type,id,tab=0,focus=false){
    const stamp=++renderId;
    selection={type,id,tab};
    panel.hidden=false;
    panel.classList.remove("compact");
    document.body.classList.add("inspecting");
    fold.setAttribute("aria-expanded","true");
    fold.title=t("收起","Collapse");
    document.getElementById("closeProfile").title=t("关闭","Close");
    body.replaceChildren();
    tabs.replaceChildren();
    title.textContent=t("读取档案…","Loading…");
    kind.textContent="";
    try{
      await Promise.all([loadProfiles(),ensureMeta()]);
    }catch{
      request=null;
      if(stamp===renderId)action(t("重新读取","Retry"),()=>show(type,id,tab,focus));
      return;
    }
    if(stamp!==renderId)return;
    if(type==="event"){
      const event=all().find(e=>e.id===id);
      if(!event)return close();
      try{
        const expanded=await getDetails(event);
        if(stamp===renderId)eventView(expanded,tab);
      }catch{
        if(stamp!==renderId)return;
        eventView(event,tab);
        action(t("重试加载详细档案","Retry loading full entry"),()=>show(type,id,tab));
      }
    }else if(type==="city")cityView(id,focus);
    else if(type==="region")regionView(id);
    body.scrollTop=0;
  }
  return {show,close,get selected(){return selection},refresh(){
    if(selection)show(selection.type,selection.id,selection.tab);
  }};
}
