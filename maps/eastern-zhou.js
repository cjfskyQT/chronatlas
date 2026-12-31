import {names,stages} from "./zhou/index.js";
export {stages as zhouStages};
export const zhouName=name=>Object.hasOwn(names,name)?names[name]:undefined;
export const zhouAt=year=>year>=-770&&year<=-221?stages.findLast(s=>s.year<=year):undefined;
export const zhouKey=year=>{
  const stage=zhouAt(year);
  return stage&&"zhou/"+stage.year;
};
const replaced=new Set(["Zhou states","Wu-Yue",...Object.keys(names)]);
export function mergeZhou(world,regional,snapshot){
  const group=({[-500]:500,[-400]:500,[-323]:323,[-300]:323,[-221]:221})[snapshot];
  const edges=regional.edges[group]||[];
  const clipped=new Set(edges.map(row=>row[0]));
  return world.filter(r=>!replaced.has(r[0])&&!clipped.has(r[0])).concat(edges,regional.rows);
}
export const zhouMacro=rows=>rows.map(([name,owner,,,rings,style])=>
  [name,owner,rings.map(ring=>ring.map(v=>v/10)),style]);
export function zhouLabel(name,lang){
  const label=zhouName(name);
  if(!label)return;
  if(lang)return name.replace(/ \((state|Warring States)\)$/,"");
  return ({"Zhou (state)":"周","Old Wei":"古魏","Dai (Zhao)":"代","Dai (early)":"代"})[name]||label.replace(/国$/,"");
}
const colors={
  秦国:"#d97d60",秦朝:"#d97d60",晋国:"#c89b6a",齐国:"#ebc551",楚国:"#88bb69",燕国:"#80afce",
  周王畿:"#f2b84d",郑国:"#d87687",宋国:"#e6a564",鲁国:"#a19aca",卫国:"#78bdb8",吴国:"#64b6be",越国:"#df926b",
  蜀国:"#d8a04b",巴国:"#78b4aa",韩国:"#a9c86c",魏国:"#9b91cf",赵国:"#5cadd4",中山:"#cd8baa",
  陈国:"#8cbbe2",蔡国:"#b68fae",曹国:"#78ac8f",莒国:"#79bd97",莱国:"#df9277",杞国:"#90ac7e",
  弦国:"#d78977",江国:"#80bba4",蓼国:"#ce9679",六国:"#8caa73",肥国:"#dbbb6d",鼓国:"#8caecc",
  义渠:"#8fac8b",关中诸戎:"#709698",汾北诸狄:"#b88477",鲜虞:"#cfb787",代国:"#aa92b9",
  虢国:"#9c9ad1",虞国:"#98bb68",许国:"#8fb566",邾国:"#cf817e",邢国:"#d18bac",纪国:"#7aa2bc"
};
export function zhouColor(name){
  const zh=zhouName(name);
  return zh&&colors[zh.replace(/氏$/,"国")];
}
export const zhouNote=[
  "色块表示各国活动范围的近似重建。小国边缘和国间过渡地带经过推估，未着色地区表示本图未覆盖。年份按上一幅分期图延续。前256年周王室终结，此后继续展示战国至秦统一。岭南百越诸部可通过文化图层查看。",
  "Shading approximates spheres of control. Margins of small states and intervening lands are inferred. Unshaded areas are outside this reconstruction. Each map holds until the next change. The Zhou kingship ended in 256 BCE, before Qin unified the states. The cultural layer shows the distribution of the Baiyue peoples in Lingnan."
];
export const baiyueNote=[
  "百越是战国至秦汉文献对南方多个越人群体的统称。图上只示意岭南及周边的活动分布，海岸采用现代地理参考。前221年秦统一六国，前214年秦在岭南设南海、桂林和象郡。",
  "Baiyue was a collective name for several southern Yue peoples. The cultural overlay sketches their distribution in Lingnan and nearby areas using the modern coastline. Qin unified the six states in 221 BCE and established three commanderies in Lingnan in 214 BCE."
];
export const baiyueSources=[
  {title:"先秦民族史 · 百越诸部 / Pre-Qin ethnic history",url:"https://djvu.online/file/s58Yg6xag35gv"},
  {title:"广东历史沿革 · 秦置岭南三郡 / Guangdong administrative history",url:"https://www.gdhmo.gov.cn/gaikuang/content/mpost_68514.html"}
];
export const zhouSources=[
  ...baiyueSources,
  {title:"春秋列国 · Historical atlas",url:"https://icc.swu.edu.cn/__local/D/A4/EA/A6EFF6C7DDF8165F65724232E1F_DC1B13A0_1D74646.pdf#page=20"},
  {title:"清华大学 · 晋国霸权与春秋时期国家体系稳定",url:"https://www.tuiir.tsinghua.edu.cn/__local/C/AC/45/DFA335D6C920DC2812ECD3D661B_3C74F82B_15656B.pdf?e=.pdf#page=33"},
  {title:"南京博物院 · 晋国历史",url:"https://www.njmuseum.com/zh/newsDetails?id=357252"},
  {title:"《史记·秦始皇本纪》",url:"https://zh.wikisource.org/wiki/史記/卷006"},
  {title:"江山时序 · Jiangshan Atlas · GPL-3.0",url:"https://github.com/DeanChensj/jiangshan-map"},
  {title:"区域图源文件与许可 · Regional map source & license",url:"maps/zhou/source.zip"}
];
