import {zhouStages,zhouNote,zhouSources,zhouName,zhouColor,zhouLabel,mergeZhou} from "./eastern-zhou.js";
import {names,stages} from "./qin-tang/index.js";
import {names as mqNames,stages as mqStages} from "./ming-qing/index.js";
import {names as mgNames,stages as mgStages} from "./minguo/index.js";

export const chinaStages=[...zhouStages,...stages,...mqStages,...mgStages];
export const chinaEnd=mgStages.at(-1).end+1;
// Matches the full replacements in build.py. Other world polygons are clipped locally.
const mingReplaced=new Set(["Ming Empire","Yunnan and southwestern transition","Liaodong frontier","Hainan"]);
const mqReplaced=new Set(["Ming Empire","Ming Chinese Empire","Ming transition zone","Qing Empire","Manchu Empire","Southern Ming","Southern Ming and regional forces","Hainan"]);
const mgReplaced=new Set(["Republic of China","Republic of China (warlord era)","Manchukuo","Manchuria (postwar transition)","Xinjiang","Hainan"]);
export function replacesCityRecord(year,name,history){
  if(year< -215||year>=chinaEnd)return false;
  if(year<1368)return !!history;
  if(year>=1912)return mgReplaced.has(name)||!!history?.findLast(([start])=>start<=year)?.[1];
  if(year>=1407)return mqReplaced.has(name)||!!history?.findLast(([start])=>start<=year)?.[1];
  return mingReplaced.has(name)||!!history?.findLast(([start])=>start<=year)?.[1];
}
export const chinaAt=y=>y>=-770&&y<chinaEnd?chinaStages.findLast(s=>s.year<=y):undefined;
export const chinaKey=y=>{
  const s=chinaAt(y);
  return s&&(s.source?(s.year>=1912?"minguo/":s.year>=1407?"ming-qing/":"qin-tang/"):"zhou/")+s.year;
};
export const chinaName=n=>Object.hasOwn(mgNames,n)?mgNames[n]:Object.hasOwn(mqNames,n)?mqNames[n]:Object.hasOwn(names,n)?names[n]:zhouName(n);
export const chinaLabel=(n,lang)=>Object.hasOwn(mgNames,n)?(lang?n:mgNames[n]):Object.hasOwn(mqNames,n)?(lang?n:mqNames[n]):Object.hasOwn(names,n)?(lang?n:names[n]):zhouLabel(n,lang);
const colors={
  "Republic of China":"#d99a5d","Nationalist Government":"#d99a5d",
  "Beiyang Govt (Anhui Clique)":"#89a5c4","Beiyang Govt (Zhili Clique)":"#7ca0c9",
  "Beiyang Govt (Fengtian Clique)":"#b89674","Anguojun Govt (Fengtian Clique)":"#b89674",
  "Fengtian Clique (Zhang Zuolin)":"#b89674","Zhili Clique (Feng Guozhang & Cao Kun)":"#7ca0c9",
  "Zhili Clique (Wu Peifu)":"#7ca0c9","Anhui Clique (Lu Yongxiang)":"#89a5c4",
  "Five-Province Alliance (Sun Chuanfang)":"#a0b57c","Northwest Guominjun (Feng Yuxiang)":"#82a88a",
  "Shanxi Clique (Yan Xishan)":"#c2a46c","Ma Clique (Northwest)":"#b5a07a",
  "Xinjiang (Yang Zengxin)":"#9ab08e","Tibet (Local Authority)":"#95b583",
  "Constitutional Protection Junta & Southwest":"#cf896a","Guangzhou Govt (Sun Yat-sen)":"#cf896a",
  "Nationalist Govt (Guangzhou)":"#cf896a","Southwest Cliques (SC/YN/GZ/GX)":"#b08eb8",
  "Sichuan-Yunnan-Guizhou Warlords":"#b08eb8","Outer Mongolia (Autonomous)":"#77b3ad",
  "Outer Mongolia (Autonomous, Soviet-controlled)":"#77b3ad","Liaoning & Jilin (Japanese occupation)":"#9e7d78",
  "Manchukuo":"#9e7d78","Japanese-occupied China Proper":"#a67f79","Shaan-Gan-Ning Border Region":"#cc7868",
  "Ming Empire":"#da8461","Qing Empire":"#e3aa58","Later Jin":"#c7825a","Southern Ming":"#d47b69",
  "Great Shun":"#8fb877","Great Xi":"#a98cc4","Wu Zhou & Three Feudatories":"#be897c",
  "Taiping Heavenly Kingdom":"#78b68d","Nurgan Command":"#b89672","Jiaozhi Province (Ming)":"#c99974",
  "Hami Guard":"#9db077","Tibet (Qing Amban)":"#95b583","Altishahr (Khojas)":"#a494bc",
  "Yaqub Beg (Kashgaria)":"#a98a6f","Ili (Russian Occupation)":"#7c9ec5",
  "Jiaozhou Bay (German Lease)":"#8f9eb3","Weihaiwei (British Lease)":"#96a8bf",
  "Lushun-Dalian (Russian Lease)":"#7e96b8","New Territories (British Lease)":"#8ba2bc",
  "Northern Yuan":"#75babc","Northern Yuan and Mongol polities":"#75babc","Mongol polities (after 1388)":"#75babc",
  "Ming Xia":"#b5c46d","Yuan Prince of Liang":"#a38bc4",
  "Northern Song":"#e5ae61","Southern Song":"#e5ae61","Southern Song (Fujian-Guangdong Court)":"#e5ae61",
  "Liao (Khitan)":"#79a6cd","Western Xia":"#91bc78","Jin (Jurchen)":"#c88476",
  "Mongol Empire":"#75babc","Yuan":"#75babc","Dali":"#b48dc2","Wu (Zhu Yuanzhang)":"#da8461",
  "Zhou (Zhang Shicheng)":"#b5c46d","Tianwan · Chen Youliang":"#a38bc4",
  "Western Han":"#db8860","Eastern Han":"#db8860","Cao Cao":"#7fa8d0","Cao Wei":"#7fa8d0",
  "Liu Bei":"#dd9365","Shu Han":"#dd9365","Sun Quan":"#88b876","Eastern Wu":"#88b876",
  "Western Jin":"#b592d1","Eastern Jin":"#b592d1","Northern Wei":"#8bb872",
  "Sui":"#9c96df","Tang":"#ecad5e","Wu Zhou":"#d08b9e","Yan (An–Shi)":"#83b5db",
  "Tang & Qi":"#ecad5e","Xuanwu (Zhu Wen)":"#7baed4","Hedong (Li Keyong)":"#d88d81",
  "Xichuan (Wang Jian)":"#c494d7","Huainan (Yang Xingmi)":"#8cc889","Wu'an (Ma Yin)":"#e1bb70",
  "Tibetan Empire":"#94b47e","Nanzhao":"#bd8ed2","Later Liang":"#d89165"
};
export const chinaColor=n=>Object.hasOwn(colors,n)?colors[n]:zhouColor(n);
export function mergeChina(world,regional,snapshot){
  if(!regional.drops)return mergeZhou(world,regional,snapshot);
  const key=Object.hasOwn(regional.drops,snapshot)?snapshot:
    Object.keys(regional.drops).sort((a,b)=>Math.abs(snapshot-a)-Math.abs(snapshot-b))[0];
  const drop=new Set(regional.drops[key]);
  return world.filter(r=>!drop.has(r[0])).concat(regional.edges[key],regional.rows);
}
export const chinaNote=s=>s.year>=1912?[
  "据江山时序政权层绘制（1912–1948 共 12 期，补齐民国军阀割据、北伐、抗战与战后阶段）。历史疆域与战区为示意性近似，非测绘成果；台湾本岛（含日治与 1945-10-25 接收）由独立岛屿层管理。",
  "Adapted from the Jiangshan Atlas polity layer (12 stages, 1912–1948: early Republic, warlord factions, Northern Expedition, War of Resistance, and postwar ROC). Schematic approximations only. Taiwan Island is managed by its dedicated layer."
]:s.year>=1407?[
  "据江山时序政权层绘制（1407–1911 共 30 期，明中后期 9 期、清代 21 期）。历史疆域为示意性近似，非测绘成果；台湾本岛分期由独立岛屿层管理，避免重叠冲突。城市按现代坐标取样，海岸依现代底图参考。",
  "Adapted from the Jiangshan Atlas polity layer (30 stages, 1407–1911: 9 Ming, 21 Qing). Historical borders are schematic approximations, not survey-grade boundaries. Taiwan Island is managed by its dedicated layer. Cities use modern coordinates."
]:s.year>=1368?[
  "明初各图取阶段内的代表格局。1368 年图示徐达进入大都之后。梁王一色概括云南元朝势力，含大理段氏等地方势力。北方草原边界为示意。城市按现代坐标取样，海岸依现代底图绘制。",
  "Each phase shows a representative situation. The 1368 map follows the capture of Dadu. The Prince of Liang layer groups Yuan-era powers in Yunnan, including the Duan of Dali. Steppe boundaries are approximate. Cities and coastlines use modern geography."
]:s.source?[
  "据江山时序政权层分期绘制。每幅图概括一段时期，局部战线和称号可能对应期内不同年份。都护府、羁縻地区和藩镇的控制程度各异。城市归属按现代坐标取样。海岸对齐现代底图，古代河口与岸线有变化。",
  "Adapted from the Jiangshan Atlas polity layer. Fronts and titles may refer to different years within a phase. Control varied across protectorates, indirectly administered areas and military circuits. Cities use modern coordinates. Coasts follow the modern basemap. Historical shorelines and estuaries varied."
]:zhouNote;
export const chinaSources=s=>s.source?[
  ...(s.year>=1368&&s.year<1407?[{title:"《明史》卷二 · History of Ming, vol. 2",url:"https://zh.wikisource.org/wiki/明史/卷2"},
                     {title:"《明史》卷三 · History of Ming, vol. 3",url:"https://zh.wikisource.org/wiki/明史/卷3"}]:[]),
  {title:"江山时序 · Jiangshan Atlas · "+s.source+" · GPL-3.0",url:"https://github.com/DeanChensj/jiangshan-map"},
  {title:"现代海岸参考 · Natural Earth 1:10m",url:"https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-coastline/"},
  {title:(s.year>=1912?"民国":s.year>=1407?"明清":"秦至明初")+"区域图源文件与许可 · Map source & license",url:s.year>=1912?"maps/minguo/source.zip":s.year>=1407?"maps/ming-qing/source.zip":"maps/qin-tang/source.zip"}
]:zhouSources;
export const chinaPeriod=s=>s.source?(s.year>=1912?["民国时期","Republic of China"]:s.year>=1644?["清代","Qing Dynasty"]:s.year>=1407?["明中后期","Middle & Late Ming"]:s.year>=1368?["明初","Early Ming"]:s.year>=1271?["元朝","Yuan"]:s.year>=960?["宋辽夏金与蒙古","Song, Liao, Xia, Jin and Mongols"]:s.year>=907?["五代十国","Five Dynasties"]:["秦汉至隋唐","Qin to Tang"]):["春秋战国","Spring and Autumn · Warring States"];
