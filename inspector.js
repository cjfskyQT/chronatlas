import {ancientWorldSites} from "./maps/ancient-world.js";
import {phases,taiwanSelection,taiwanNames,onTaiwan,taiwanNote,taiwanAt,taiwanSources} from "./maps/taiwan.js";
import {chinaAt,replacesCityRecord,chinaName,chinaStages,chinaNote} from "./maps/china-stages.js";
import {baiyueNote,baiyueSources} from "./maps/eastern-zhou.js";
import {plate} from "./plates.js";
import {translate, nearest, ensureMeta} from "./territory.js";
import {getDetails} from "./library.js";
import {parseDate, displayDate} from "./calendar.js";
import {earlyChinaSites,earlyChinaOutline} from "./maps/early-china.js";
import {loadCapitals} from "./maps/capitals.js";
import {loadPeriods} from "./maps/periods.js";

const panel = document.getElementById("inspector");
const body = document.getElementById("profileBody");
const tabs = document.getElementById("profileTabs");
let zhouCities,imperialCities,mqCities,mgCities,chinaRegional={};
let atlas, profiles, comparisons, sourcesByYear = new Map(), request, selection, renderId = 0;
let capitals=[];
let periods=[];
async function loadProfiles(){
  if (!request) {
    request = Promise.all([
      ...["cities","profiles"].map(async file=>{
        const response = await fetch("data/"+file+".json");
        if (!response.ok) throw Error(file);
        return response.json();
      }),
      fetch("data/comparisons.json").then(r=>r.ok?r.json():{comparisons:[]}).catch(()=>({comparisons:[]})),
      fetch("maps/sources.json").then(r=>r.ok?r.json():[]).catch(()=>[]),
      fetch("data/china_regional_profiles.json").then(r=>r.ok?r.json():{}).catch(()=>({}))
    ]);
  }
  let mapSourcesList;
  [atlas,profiles,comparisons,mapSourcesList,chinaRegional] = await request;
  sourcesByYear = new Map((Array.isArray(mapSourcesList)?mapSourcesList:[]).map(s=>[s.year,s]));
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
// Capital citations carry the sentence that attests the capital status, so
// the reader can check the claim against the volume itself.
function quotedSources(entries,label){
  const box = document.createElement("div");
  box.className = "capitalSources";
  for (const entry of entries){
    const line = document.createElement("p");
    const link = document.createElement("a");
    link.href = entry.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = entry.title;
    line.append(link);
    if (entry.retrieved){
      const stamp = document.createElement("span");
      stamp.className = "retrieved";
      stamp.textContent = " · " + entry.retrieved;
      line.append(stamp);
    }
    box.append(line);
    if (entry.quote){
      const quote = document.createElement("blockquote");
      quote.className = "sourceQuote";
      quote.textContent = entry.quote;
      box.append(quote);
    }
  }
  if (label) add("h3",label);
  body.append(box);
}
function atYear(changes, yearIndex){
  return atlas.names[changes.findLast(([i])=>i<=yearIndex)?.[1]];
}
const coordinates = ([x,y])=>x+","+y;
const nearby = ([x,y],[a,b])=>Math.hypot((x-a)*Math.cos(y*Math.PI/180),y-b)<.16;
export function createInspector({t,lang,all,year,selectedDate,visit,move,jump,mapSources}){
  const title = document.getElementById("profileName");
  const kind = document.getElementById("profileKind");
  const fold = document.getElementById("collapseProfile");
  function close(){
    selection = null;
    renderId++;
    panel.hidden = true;
    document.querySelector("article .actions").append(document.getElementById("save"));
    document.body.classList.remove("inspecting");
  }
  document.getElementById("closeProfile").onclick = close;
  fold.onclick = ()=>{
    const collapsed = panel.classList.toggle("compact");
    fold.setAttribute("aria-expanded",!collapsed);
    fold.title = collapsed ? t("展开","Expand") : t("收起","Collapse");
  };
  const when = value=>displayDate(parseDate(value),lang());
  const whenSpan = value=>{
    const parsed=parseDate(value);
    if(parsed)return displayDate(parsed,lang());
    const y=Number(value);
    return Number.isInteger(y)&&y!==0?displayDate({year:y,month:0,day:0},lang()):String(value);
  };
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
        body.append(plate(event));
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
    if(city&&onTaiwan(city)){
      add("h3",t("台湾本岛历史分期","Taiwan Island timeline"));
      add("small",t("按现代坐标定位，岛内分期不代表该城市当时的归属。","Modern location. Island phases do not establish who governed this city."));
      islandTimeline();
    }else if(city){
      add("h3",t("历年地图中的归属","Territory by snapshot"));
      add("small",t("按现代城市坐标取样，年份为地图资料年。","Sampled at modern coordinates. Dates refer to maps."));
      const key=coordinates(city);
      const early=zhouCities?.[key],imperial=imperialCities?.[key],mq=mqCities?.[key],mg=mgCities?.[key];
      const records=city[4].map(([i,n])=>[atlas.years[i],atlas.names[n]])
        .filter(([y,name])=>name&&name!=="Baiyue"&&!(early&&y>=-770&&y<-215)&&!replacesCityRecord(y,name,y>=1912?mg:y>=1407?mq:imperial));
      records.push(...early||[],...imperial||[],...mq||[],...mg||[]);
      for(const [y,name] of records.sort((a,b)=>b[0]-a[0])){
        if(!name)continue;
        action(when(y)+" · "+translate(name,lang()),()=>{
          jump(y);move(city[0],city[1],chinaAt(y)?10:5);
          show("region",name);
        });
      }
    }
    sources(profile?.sources || []);
    action(t("当前地图来源","Current map sources"),mapSources);
  }
  function islandTimeline(){
    const active=taiwanAt(selectedDate());
    for(const p of phases){
      const button=action(when(p.start)+" · "+p.title[lang()],()=>{
        jump(p.start);
        show("region",p.name);
      });
      if(p===active)button.setAttribute("aria-current","true");
    }
  }
  function regionView(name){
    if(taiwanNames.has(name)){
      const p=taiwanAt(selectedDate());
      name=taiwanSelection(p,name);
      kind.textContent=t("台湾本岛","Taiwan Island")+" · "+displayDate(selectedDate(),lang());
      title.textContent=lang()?name:taiwanNames.get(name);
      add("h3",when(p.start)+" · "+p.title[lang()]);
      add("p",p.note[lang()]);
      add("small",taiwanNote[lang()]);
      sources(taiwanSources(p));
      add("h3",t("本岛分期","Island timeline"));
      islandTimeline();
      return;
    }
    if(name==="Baiyue"){
      kind.textContent=t("族群分布","Peoples and cultures");
      title.textContent=t("百越诸部","Baiyue peoples");
      add("p",baiyueNote[lang()]);
      sources(baiyueSources);
      action(t("当前地图来源","Current map sources"),mapSources);
      return;
    }
    const local=chinaAt(year());
    const hasCuratedMq=local?.year>=1407&&(Object.hasOwn(profiles.polities,name)||Object.keys(profiles.polities).some(k=>profiles.polities[k].aliases?.includes(name)));
    if(local?.states.includes(name)&&!hasCuratedMq){
      kind.textContent=(local.source?t("区域分期","Regional phase"):t("列国疆域","Regional map"))+" · "+when(local.year);
      title.textContent=lang()?name:chinaName(name);
      add("p",lang()?chinaName(name):name);
      add("h3",t("本期变化","This phase"));
      add("p",local.name[lang()]);
      if(local.source){
        const role=local.roles[name];
        add("small",when(local.year)+" – "+when(local.end)+" · "+({
          protectorate:t("都护与间接管辖","Protectorate or indirect rule"),
          neighbor:t("周边地区","Neighboring region"),
          rival:t("地方势力或并立政权","Regional or rival power")
        }[role]||t("主要政权或势力","Principal power")));
      }
      const reg=chinaRegional?.[name];
      if(reg){
        add("h3",reg.span.map(whenSpan).join(" – "));
        add("p",reg.note[lang()]);
        if(reg.sources?.length)sources(reg.sources);
      }
      add("small",chinaNote(local)[lang()]);
      action(t("全部分期与资料","All phases and sources"),mapSources);
      add("h3",t("该区域出现的分期","Maps showing this territory"));
      const sample=add("div","");
      sample.className="samples";
      for(const s of chinaStages.filter(s=>s.states.includes(name))){
        const btn=action(when(s.year),()=>jump(s.year),sample);
        btn.title=s.name[lang()];
      }
      return;
    }
    if(!Object.hasOwn(atlas.snapshots,name))return close();
    const key=Object.hasOwn(profiles.polities,name)
      ?name
      :Object.keys(profiles.polities).find(k=>profiles.polities[k].aliases?.includes(name));
    const profile=key?profiles.polities[key]:null;
    const matches=value=>value===name || Boolean(profile && (value===key || profile.aliases?.includes(value)));
    const earlyOutline=earlyChinaOutline(year());
    const snapshot=["Xia","Shang Dynasty","Western Zhou"].includes(name)&&Number.isInteger(earlyOutline)
      ? earlyOutline : nearest(year());
    kind.textContent=t("疆域档案","Territory")+" · "+when(snapshot);
    title.textContent=translate(name,lang());
    const alternate=translate(name,1-lang());
    if(alternate!==title.textContent)add("p",alternate);
    if(profile && key!==name){
      const lineage=translate(key,lang());
      if(lineage!==title.textContent){
        const line=add("p",t("所属谱系 · ","Lineage · ")+lineage);
        line.className="lineageNote";
      }
    }
    const selfYears=atlas.snapshots[name] || [];
    const metaYear=selfYears.includes(snapshot)?snapshot:selfYears.at(-1);
    const [owner,style]=(metaYear!==undefined && atlas.meta?.[name]?.[String(metaYear)]) || [name,""];
    const scopeText=style==="approximate"
      ?t("概略范围（手绘/示意）","Generalized area (schematic)")
      :style==="administration"
        ?t("行政管辖示意","Administrative scope (schematic)")
        :style==="culture"
          ?t("考古文化分布示意（非政权疆界）","Archaeological culture extent (non-polity)")
          :style==="peoples"
            ?t("人类活动／族群分布示意（非政权疆界）","Human activity / peoples extent (non-polity)")
            :t("实控范围","De facto control");
    const spanText=selfYears.length>1
      ?t(`${when(selfYears[0])} – ${when(selfYears.at(-1))}（共 ${selfYears.length} 幅快照）`,`${when(selfYears[0])} – ${when(selfYears.at(-1))} (${selfYears.length} snapshots)`)
      :selfYears.length===1
        ?when(selfYears[0])
        :t("未记录","Unrecorded");
    if(profile){
      add("h3",profile.span.map(whenSpan).join(" – "));
      add("p",profile.note[lang()]);
    }
    if(local?.states.includes(name)&&hasCuratedMq){
      add("h3",t("本期分期 · ","Phase · ")+when(local.year));
      add("p",local.name[lang()]);
    }
    const metaBox=document.createElement("div");
    metaBox.className="metaList";
    add("p",t("归属：","Attribution: ")+translate(owner,lang()),metaBox);
    add("small",t("“归属”表示地图分类或管辖/宗主关系，不等同于现代主权认定。","Attribution reflects map grouping or administrative/suzerain ties, not modern sovereignty."),metaBox);
    add("p",t("范围性质：","Scope: ")+scopeText,metaBox);
    add("p",t("出现年份：","Map appearances: ")+spanText,metaBox);
    body.append(metaBox);
    if(!profile){
      add("p",t("暂无人工政权详档；以上归属、范围性质与出现年份均来自当前快照可核验元数据。","No curated polity profile yet; attribution, scope, and map records above come directly from verified snapshot metadata."));
    }
    const mappedYears=new Set([name,key,...(profile?.aliases || [])].filter(Boolean).flatMap(label=>atlas.snapshots[label] || []));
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
    const snapSource=sourcesByYear.get(snapshot);
    const langKey=lang()?"en":"zh";
    const noteCopy=snapSource?.notes?.[langKey] || "";
    const errataCopy=snapSource?.errata?.[langKey] || "";
    if(noteCopy || errataCopy){
      add("h3",t("本图说明","Snapshot notes"));
      if(noteCopy){const p=add("p",noteCopy);p.className="errataNote"}
      if(errataCopy && errataCopy!==noteCopy){const p=add("p",errataCopy);p.className="errataNote"}
    }
    sources(profile?.sources || []);
    action(t("当前地图来源","Current map sources"),mapSources);
  }
  function earlySiteView(id,focus){
    const site=earlyChinaSites.find(item=>item.id===id)??ancientWorldSites.find(item=>item.id===id);
    if(!site)return close();
    const kinds={
      archaeology:t("考古遗址","Archaeological site"),
      centre:t("重要都邑或政治中心","Urban or political centre"),
      regional:t("封国都邑或遗址","Regional state centre or site")
    };
    kind.textContent=kinds[site.kind];
    title.textContent=site.name[lang()];
    add("h3",t("约 ","Approx. ")+site.span.map(when).join(" – "));
    add("p",site.note[lang()]);
    add("small",t("点位和显示年代均为近似值。遗址点用于定位考古活动。","The point and display dates are approximate. The marker locates archaeological activity."));
    sources(site.sources);
    if(focus)move(...site.coords,9);
  }
  function capitalView(id){
    const capital=capitals.find(c=>c.id===id);
    if(!capital)return close();
    const active=capital.spans?.some(([from,to])=>year()>=from&&year()<=to);
    kind.textContent=t("都城","Capital city")+" · "+capital.dynastyZh;
    title.textContent=lang()?capital.cityEn:capital.city;
    const alternate=lang()?capital.city:capital.cityEn;
    if(alternate!==title.textContent)add("p",alternate);
    if(capital.modern&&capital.modern!==capital.city){
      add("h3",t("今地","Modern location"));
      add("p",lang()?(capital.modernEn||capital.modern):capital.modern);
    }
    if(capital.spans?.length){
      add("h3",t("都城时期","Capital period"));
      add("p",capital.spans.map(([from,to])=>when(from)+" – "+when(to)).join(" · "));
    }
    if(active){
      const note=add("small",t("当前年份处于该都城时期。","This capital was in use in the year shown."));
      note.className="activeNote";
    }
    const remark=lang()?capital.remarkEn:capital.remark;
    if(remark){
      add("h3",t("说明","Note"));
      add("p",remark);
    }
    const coordNote=lang()?capital.coordNote:capital.coordNoteZh;
    if(coordNote){
      add("h3",t("坐标口径","Coordinate basis"));
      add("p",coordNote);
    }
    action(t("在地图上定位","Show on the map"),()=>move(capital.lon,capital.lat,7));
    const related=all().filter(e=>e.points?.some(p=>p[2]&&Math.hypot(p[0]-capital.lon,p[1]-capital.lat)<1.1));
    if(related.length){
      add("h3",t("相关事件","Related events"));
      events(related.slice(0,8));
    }
    quotedSources(capital.sources||[],t("出处","Sources"));
    action(t("当前地图来源","Current map sources"),mapSources);
  }
  function periodView(id){
    const period=periods.find(p=>p.key===id);
    if(!period)return close();
    kind.textContent=t("时期导览","Period guide");
    title.textContent=lang()?period.titleEn:period.titleZh;
    add("h3",when(period.fromYear)+" – "+when(period.toYear));
    const caps=period.capitals||[];
    const capitalNote=lang()?period.capitalNoteEn:period.capitalNoteZh;
    if(caps.length||capitalNote){
      add("h3",t("都城","Capitals"));
      for(const cap of caps){
        const spans=cap.spans?.length?" · "+cap.spans.map(([from,to])=>when(from)+"–"+when(to)).join(", "):"";
        const live=cap.spans?.some(([from,to])=>year()>=from&&year()<=to);
        const label=(lang()?cap.cityEn:cap.cityZh)+spans+(live?" · "+t("当前年份","current year"):"");
        const button=action(label,()=>show("capital",cap.id));
        if(live)button.className="liveCapital";
      }
      if(capitalNote)add("p",capitalNote);
    }
    const note=lang()?period.noteEn:period.noteZh;
    if(note){
      add("h3",t("本期说明","About this period"));
      add("p",note);
    }
    if(period.events?.length){
      add("h3",t("期内大事","Events in this period"));
      for(const event of period.events){
        action(when(event.year)+" · "+(lang()?event.en:event.zh),()=>visit(event.id));
      }
    }else{
      add("p",t("本项目尚未收录该时期的事件条目。","This project has no event records for this period yet."));
    }
  }
  async function show(type,id,tab=0,focus=false){
    const stamp=++renderId;
    selection={type,id,tab};
    panel.hidden=false;
    const save=document.getElementById("save");
    if(type==="event"&&id===document.querySelector(".eventLink.on")?.dataset.id)
      fold.before(save);
    else document.querySelector("article .actions").append(save);
    panel.classList.remove("compact");
    document.body.classList.add("inspecting");
    fold.setAttribute("aria-expanded","true");
    fold.title=t("收起","Collapse");
    document.getElementById("closeProfile").title=t("关闭","Close");
    body.replaceChildren();
    tabs.replaceChildren();
    if(type==="earlySite"){
      earlySiteView(id,focus);
      body.scrollTop=0;
      return;
    }
    if(type==="capital"){
      try{
        capitals=await loadCapitals();
      }catch{
        capitals=[];
      }
      capitalView(id);
      body.scrollTop=0;
      return;
    }
    if(type==="period"){
      try{
        periods=await loadPeriods();
      }catch{
        periods=[];
      }
      periodView(id);
      body.scrollTop=0;
      return;
    }
    title.textContent=t("读取档案…","Loading…");
    kind.textContent="";
    try{
      const [lon,lat]=type==="city"?id.split(",").map(Number):[];
      const local=lon>=99&&lon<=127&&lat>=22&&lat<=44;
      await Promise.all([loadProfiles(),ensureMeta(),local&&!zhouCities&&
        fetch("maps/zhou/cities.json").then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(data=>zhouCities=data),
        lon>=58&&lon<=143&&lat>=10&&lat<=58&&!imperialCities&&
        fetch("maps/qin-tang/cities.json").then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(data=>imperialCities=data),
        lon>=58&&lon<=146&&lat>=10&&lat<=58&&!mqCities&&
        fetch("maps/ming-qing/cities.json").then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(data=>mqCities=data),
        lon>=58&&lon<=146&&lat>=10&&lat<=58&&!mgCities&&
        fetch("maps/minguo/cities.json").then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).then(data=>mgCities=data)
      ]);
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
