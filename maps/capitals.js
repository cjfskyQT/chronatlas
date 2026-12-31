// Capital cities with verified primary-history sources.
//
// Coordinate policy (measured, see build_capitals.py):
//   * The marker sits on the ancient capital site, not on today's city centre.
//     Nine entries differ from this project's own city index by more than
//     0.35 degrees because the modern name points at the nearest present-day
//     city (Tongwan at Jingbian 0.74 deg from Yulin; Qufu 0.41 deg from
//     Jining). Those site points are attributed to the Jiangshan Atlas.
//   * Every entry carries the primary-history volumes that were opened and
//     title-checked live against zh.wikisource.org, plus the sentence that
//     attests the capital status, copied verbatim from that volume.
//
// Licences: the point data follows the Jiangshan Atlas (GPL-3.0); the
// historical citations are public-domain classical texts.

export const capitalDynasties = {
  zhanguo: {zh: "战国", en: "Warring States"},
  qin: {zh: "秦", en: "Qin"},
  xihan: {zh: "西汉", en: "Western Han"},
  donghan: {zh: "东汉", en: "Eastern Han"},
  sanguo: {zh: "三国", en: "Three Kingdoms"},
  xijin: {zh: "西晋", en: "Western Jin"},
  dongjin: {zh: "东晋十六国", en: "Eastern Jin and Sixteen Kingdoms"},
  nanbei: {zh: "南北朝", en: "Northern and Southern Dynasties"},
  sui: {zh: "隋", en: "Sui"},
  tang: {zh: "唐", en: "Tang"},
  wudai: {zh: "五代十国", en: "Five Dynasties and Ten Kingdoms"},
  beisong: {zh: "北宋", en: "Northern Song"},
  nansong: {zh: "南宋", en: "Southern Song"},
  yuan: {zh: "元", en: "Yuan"},
  ming: {zh: "明", en: "Ming"},
  laterjin: {zh: "后金", en: "Later Jin"},
  qing: {zh: "清", en: "Qing"},
  taiping: {zh: "太平天国", en: "Taiping Heavenly Kingdom"},
  roc: {zh: "中华民国", en: "Republic of China"},
  prc: {zh: "中华人民共和国", en: "People's Republic of China"}
};

export const capitalSources = {
  "Jiangshan Atlas": {
    title: "江山时序 · Jiangshan Atlas · city point data (GPL-3.0)",
    url: "https://github.com/DeanChensj/jiangshan-map"
  },
  "Natural Earth": {
    title: "Natural Earth · Populated Places (public domain)",
    url: "https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/"
  }
};

// ---------------------------------------------------------------- data
// dist/data/capitals.json is loaded on demand and cached. The map only needs
// the entries whose capital period covers the year being drawn.
let capitalData=null, capitalPromise=null;

export function loadCapitals(){
  if(capitalData)return Promise.resolve(capitalData);
  if(!capitalPromise){
    capitalPromise=fetch("data/capitals.json")
      .then(r=>{if(!r.ok)throw Error(r.status);return r.json()})
      .then(doc=>{
        capitalData=doc.capitals||[];
        return capitalData;
      })
      .catch(()=>{capitalData=[];return capitalData});
  }
  return capitalPromise;
}

// Capitals whose capital period covers the given year.
export function capitalsAt(year,list){
  const rows=list||capitalData||[];
  if(!year&&year!==0)return [];
  return rows.filter(c=>c.spans?.some(([from,to])=>year>=from&&year<=to));
}

// A capital may hold the same city in several dynasties. When several rows
// cover the same year (for instance Luoyang as the capital of both the
// Eastern Han and Cao Wei), keep the row whose period starts latest so the
// label reflects the regime that actually held the city in that year.
export function capitalsForYear(year,list){
  const rows=capitalsAt(year,list);
  const best=new Map();
  for(const c of rows){
    const start=Math.max(...c.spans.filter(([from,to])=>year>=from&&year<=to).map(([from])=>from));
    const prior=best.get(c.city);
    if(!prior||start>prior.start){
      best.set(c.city,{...c,start});
    }
  }
  return [...best.values()];
}
