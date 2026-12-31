import {parseDate} from "../calendar.js";
import {outlines} from "./taiwan-coast.js";

const refs=[
 ["考古与部落 · Archaeology and communities","https://icloud.nmp.gov.tw/Museum/PermanentContent?a=219"],
 ["安平、鸡笼与淡水 · Early ports","https://ship.nmmst.gov.tw/ship/content/136"],
 ["台湾历史沿革 · Historical chronology","https://www.njtb.gov.cn/twjj/lsyg/"],
 ["1683–1684 · 郑氏与台湾府 / Zheng and Qing","https://www.chcg.gov.tw/ch2/abouts-build-city-story.aspx"],
 ["清代行政边界 · Qing frontiers","https://www.cy.gov.tw/public/Attachment/6102015412372.pdf#page=93"],
 ["建省沿革 · Provincial administration","https://www.mfa.gov.cn/wjdt_674879/zwbd_674895/202605/t20260513_11909589.shtml"],
 ["马关条约换约 · Exchange of ratifications","https://www.th.gov.tw/Epaper_Content/236/9196/"],
 ["受降档案 · Surrender records","https://art.archives.gov.tw/tw/art/1788-15244.html"],
 ["1949 · 迁台 / Relocation to Taipei","https://www.president.gov.tw/qrcode/16c"],
 ["现代海岸 · Natural Earth","https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-coastline/"]
];
const early="Taiwan Island",japan="Taiwan under Japanese rule",post="Taiwan (Republic of China administration)";
export const taiwanNames=new Map([[early,"台湾本岛"],[japan,"台湾（日治时期）"],[post,"中国台湾地区（中华民国当局治理）"],["Taiwan","中国台湾地区"],["Dutch Formosa","荷兰在台势力范围"],["Western Taiwan (Qing)","清代台湾西部"],["Middag Kingdom","大肚王国"]]);
const key=d=>d.year*10000+(d.month||1)*100+(d.day||1);
function phase(start,zh,en,detail,english,refs,shape="island",name=early,owner=name){
 const date=parseDate(start);
 return {start,date,key:key(date),title:[zh,en],note:[detail,english],refs,shape,name,owner};
}
export const phases=[
 phase(-3000,"史前文化与地方社群","Prehistoric cultures and local communities","本岛有不同时期的考古遗存与聚落。缺少足以按年划分各社群边界的资料，底色只标示岛屿。","Archaeology documents settlements from different periods. The outline locates the island. Evidence is insufficient for annual community boundaries.",[0]),
 phase(1368,"明代早期的岛内社群","Island communities in the early Ming period","江山时序明初图称此地为“小琉球”。这里沿用现代岛名，地名记录不能确定各地行政隶属。","The early Ming source maps use Xiaoliuqiu. This label alone cannot establish local administration.",[0]),
 phase(1624,"荷兰在大员建立据点","Dutch foothold at Tayouan","荷兰人在今台南安平一带建立据点。岛内各社群仍有各自的活动范围。","The Dutch established a base near present-day Anping, Tainan. Local communities retained distinct territories.",[1,0]),
 phase(1626,"西班牙进入鸡笼","Spanish base at Keelung","西班牙在北部鸡笼设防。荷兰据点位于西南，两地据点无法界定全岛控制范围。","Spain fortified Keelung. The Dutch base lay in the southwest. These forts do not establish island-wide control.",[1]),
 phase(1628,"西班牙在淡水筑城","Spanish fort at Tamsui","西班牙在淡水建立据点。图中底色仅定位岛屿，未将据点延伸为全岛控制区。","Spain established a fort at Tamsui. Island shading is geographic and does not extend the fort’s reach to the whole island.",[1]),
 phase(1642,"西班牙撤出北部","Spanish withdrawal from the north","荷兰逐出西班牙势力。局部色块取自 1650 年底图，示意荷兰在西南部和大肚王国在中部的活动范围。","The Dutch expelled the Spanish. The 1650 sketch shows Dutch influence in the southwest and Middag in the central west.",[1,0],"dutch"),
 phase(1662,"郑氏在台治理","Zheng administration","郑成功迫使荷兰在大员的守军投降。郑氏政权以今台南为中心，缺乏逐年划定山区控制线的依据。","The Dutch garrison at Tayouan surrendered to Zheng Chenggong. The Zheng administration was based in present-day Tainan. Its annual mountain frontier is uncertain.",[5,1,3]),
 phase(1683,"郑氏降清","The Zheng surrender","澎湖战事后郑氏降清。次年清廷设置台湾府。","The Zheng surrendered after the Penghu campaign. Qing prefectural administration followed the next year.",[3]),
 phase(1684,"清设台湾府","Qing establishes Taiwan Prefecture","清廷设一府三县，行政据点集中在西部。采用 1700 年示意图，山地和各社群边界多有不确定。","Qing established a prefecture and three counties, concentrated in the west. The 1700 sketch approximates local frontiers.",[3,4],"qing"),
 phase(1715,"清代西部行政区","Western Qing administration","采用 1715 年西部行政区示意。此后治理范围逐渐变化，缺少逐年可核实的边界。","The western outline follows the 1715 sketch. Administration changed over time and annual boundaries remain uncertain.",[4],"west"),
 phase(1885,"清廷决定建省","Qing provincial reorganization","清廷决定在台湾建省。底色按行政建制区分，各地实际管辖程度仍有差异。","Qing approved provincial status. Shading represents the administrative designation. Local control varied.",[5,4],"island","Taiwan under Qing administration","Qing Empire"),
 phase("1895-05-08","《马关条约》生效","Treaty of Shimonoseki takes effect","4 月 17 日签约，5 月 8 日换约生效。按条约日期切换，日军接收与各地抵抗另有过程。","Signed on 17 April, the treaty entered into force on 8 May. Military occupation and local resistance followed their own timelines.",[6,2],"island",japan,"Empire of Japan"),
 phase("1945-10-25","台北受降与行政接收","Surrender and administrative handover","台北举行受降仪式，中华民国政府接收台湾。此处采用行政接收日期。","A surrender ceremony was held in Taipei. This layer marks the Republic of China administration taking over Taiwan.",[7],"island",post,"Republic of China"),
 phase("1949-12","战后治理延续","Postwar administration","中华民国政府于 1949 年 12 月迁至台北。沿用“中国台湾地区”名称，本层展示台湾本岛。","The Republic of China government relocated to Taipei in December 1949. This layer covers the main island of Taiwan.",[8,7],"island","Taiwan",post)
];
taiwanNames.set("Taiwan under Qing administration","台湾（清代建省）");
export const taiwanAt=date=>phases.findLast(p=>p.key<=key(date));
export const taiwanSources=p=>{
 const links=[...p.refs,9].map(i=>({title:refs[i][0],url:refs[i][1]}));
 if(p.start===1368)links.push({title:"江山时序 · Jiangshan Atlas",url:"https://github.com/DeanChensj/jiangshan-map"});
 if(p.shape!=="island")links.push({title:"局部图形来源 · Snapshot sources",url:"maps/sources.json"});
 return links;
};
export const taiwanSelection=(p,n)=>outlines[p.shape].some(row=>row[0]===n)?n:p.name;
export const taiwanNote=["岸线取自现代地理资料。早期灰绿色表示本岛地理范围。局部历史色块按资料年示意，未覆盖澎湖、金门或马祖。","The modern coast locates the main island. Early grey-green shading is geographic. Local overlays are schematic. Penghu, Kinmen and Matsu are excluded."];
const ring=outlines.island[0][3][0];
export function onTaiwan([x,y]){
 if(x<120||x>122.1||y<21.9||y>25.3)return false;
 x*=1000;y*=1000;
 let inside=false;
 for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
   if((ring[i+1]>y)!==(ring[j+1]>y)&&x<(ring[j]-ring[i])*(y-ring[i+1])/(ring[j+1]-ring[i+1])+ring[i])inside=!inside;
 }
 return inside;
}
function islandRing(r,scale){
 if(r[0]<119.9*scale||r[0]>122.1*scale||r[1]<21.8*scale||r[1]>25.4*scale)return false;
 let south=Infinity,north=-Infinity;
 for(let i=0;i<r.length;i+=2){
   if(r[i]<119.9*scale||r[i]>122.1*scale)return false;
   south=Math.min(south,r[i+1]);north=Math.max(north,r[i+1]);
 }
 return south>21.8*scale&&north<25.4*scale&&north-south>3*scale;
}
const cultures=new Set(["Dapenkeng culture","Dakapeng culture","Taiwanese Tribes"]);
export function alignTaiwan(rows,p,fine){
 const result=[],index=fine?4:2;
 function append(n,owner,bounds,anchor,rings,style=""){
   result.push(fine?[n,owner,bounds,anchor,rings,style]:[n,owner,rings.map(r=>r.map(v=>v/10)),style]);
 }
 let culture;
 for(const row of rows){
   const n=row[0];
   if(cultures.has(n)){culture=row;continue}
   if(taiwanNames.has(n))continue;
   if(n!=="Empire of Japan"){result.push(row);continue}
   const keep=row[index].filter(r=>!islandRing(r,fine?1000:100));
   if(keep.length){const copy=row.slice();copy[index]=keep;result.push(copy)}
 }
 for(const [part,b,a,r] of outlines[p.shape]){
   const owner=part==="Dutch Formosa"?"Netherlands":part==="Western Taiwan (Qing)"?"Qing Empire":part||p.owner;
   append(part||p.name,owner,b,a,r,part||p.name===early?"approximate":"");
 }
 if(culture)append(culture[0],culture[1],...outlines.island[0].slice(1));
 return result;
}
