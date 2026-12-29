// Conventional map cutoffs. Archaeological phases and site dates are approximate.
export const earlyChinaStages = [
  {year:-2070, name:["夏纪年与早期聚落","Xia chronology and early settlements"],
    note:["前2070采用断代工程的约年。陶寺、石峁代表同时段可定位的聚落，各自的政体与夏的关系仍有讨论。",
      "The chronology project places the approximate start of Xia around 2070 BCE. Taosi and Shimao are contemporary settlements whose relationship to Xia remains debated."]},
  {year:-1870, name:["龙山晚期至新砦","Late Longshan to Xinzhai"],
    note:["新砦遗存可用来观察豫中从龙山晚期向二里头早期的过渡。",
      "Xinzhai provides evidence for the transition from late Longshan to early Erlitou in central Henan."]},
  {year:-1750, name:["二里头与伊洛河谷","Erlitou and the Yi–Luo valley"],
    note:["二里头显示伊洛河谷聚落中心的发展。晋南东下冯可作区域对照。",
      "Erlitou shows the development of a major Yi–Luo valley centre. Dongxiafeng in southern Shanxi offers a regional comparison."]},
  {year:-1600, name:["夏商过渡","Xia–Shang transition"],
    note:["夏商分界按约前1600年表示，二里头晚期和两座早商城址的考古年代存在重叠。",
      "The conventional transition is placed around 1600 BCE. Late Erlitou and early Shang city phases overlap in archaeological chronologies."]},
  {year:-1500, name:["二里岗与商代据点","Erligang and Shang centres"],
    note:["郑州、偃师与盘龙城呈现商代早期在中原与长江中游的城市和文化联系。",
      "Zhengzhou, Yanshi and Panlongcheng illustrate early Shang urban centres and links between the Central Plains and the middle Yangtze."]},
  {year:-1350, name:["洹北商城","Huanbei Shang City"],
    note:["安阳洹北商城可用于观察从二里岗诸中心到晚商殷墟的变化，定年使用约数。",
      "Huanbei at Anyang helps trace the shift from Erligang centres towards late Shang Yinxu. Dates are approximate."]},
  {year:-1250, name:["晚商与殷墟","Late Shang and Yinxu"],
    note:["殷墟集中展示晚商王室、城市与甲骨记录。前1250年用于区分本图的洹北和殷墟阶段。",
      "Yinxu brings together evidence for late Shang royal life, urbanism and oracle-bone writing. This map uses about 1250 BCE to separate the Huanbei and Yinxu display phases."]},
  {year:-1046, name:["商周交替","Shang–Zhou transition"],
    note:["本图按断代工程常用的前1046年表示克商，周原与丰镐展示关中周人中心。",
      "The display follows the chronology project’s 1046 BCE date for the Zhou conquest of Shang. Zhouyuan and Feng–Hao show Zhou centres in the Wei River valley."]},
  {year:-1000, name:["西周王室与封国","Western Zhou and its regional states"],
    note:["王室中心与燕、晋、鲁的地点采用不同点色。西周范围继续使用已有示意。",
      "Royal centres and sites associated with Yan, Jin and Lu use different marker colours. Western Zhou retains its existing schematic outline."]},
  {year:-841, name:["西周晚期","Late Western Zhou"],
    note:["前841年为传统编年的共和元年。地图保留可定位的王室中心和封国遗址。",
      "841 BCE marks the start of the Gonghe era in the traditional chronology. The map retains documented royal and regional sites."]},
  {year:-771, name:["西周末年","End of the Western Zhou"],
    note:["通行纪年将周幽王遇难列在前771年，并将平王东迁列在下一年。清华简研究对两周更替的过程有不同解释。",
      "The conventional chronology places King You’s death in 771 BCE and King Ping’s move east in the following year. Studies of the Tsinghua manuscripts offer different accounts of the transition."]}
];

export const earlyChinaEnd = -770;
export const earlyChinaStart = earlyChinaStages[0].year;

export function earlyChinaOutline(year){
  if(year>=earlyChinaEnd)return undefined;
  if(year>=-1046)return -1000;
  if(year>=-1600)return -1500;
  if(year>=earlyChinaStart)return -2000;
  return null;
}

const baseNames = new Map([[-2000,"Xia"],[-1500,"Shang Dynasty"],[-1000,"Western Zhou"]]);
const chinaNames = new Set([
  ...baseNames.values(),"Zhou states","Zhou (state)","Wu-Yue","Qi","Lu","Jin (state)","Qin",
  "Chu","Yan","Song (state)","Zheng","Wey"
]);

export function applyEarlyChinaOutline(rows, snapshot, regionalRows, outline){
  if(outline===undefined||snapshot===outline)return rows;
  const replacement=regionalRows?.find(row=>row[0]===baseNames.get(outline));
  const filtered=snapshot>=earlyChinaStart&&snapshot<=-700
    ? rows.filter(row=>!chinaNames.has(row[0]))
    : rows;
  return replacement?[...filtered,replacement]:filtered;
}

const c14 = {title:"Qiu et al. · Chronology of early China · CC BY 4.0",url:"https://doi.org/10.5281/zenodo.17107786"};
const chronology = {title:"《夏商周断代工程报告》",url:"https://book.sciencereading.cn/shop/book/Booksimple/show.do?id=BE074EF533E8D2705E053010B0A0A412D000"};
const dating = {title:"Zhang et al. · Chronologies of Xinzhai, Erlitou and Erligang",url:"https://doi.org/10.1515/CHAR.2008.8.1.197"};
const earlyCentres = {title:"Tang et al. · Late Neolithic centres and Erlitou",url:"https://www.cambridge.org/core/journals/antiquity/article/abs/chinas-major-late-neolithic-centres-and-the-rise-of-erlitou/F24DD8C8A86BF6FA5953A9045A0223CD"};
const shang = {title:"中国社会科学网 · 考古所见的殷商文明",url:"https://www.cssn.cn/kgxc/kgxc_kgxl/202211/t20221120_5565364.shtml"};
const royalCentres = {title:"清华大学 · 周原与丰镐",url:"https://www.ctwx.tsinghua.edu.cn/info/1072/3124.htm"};
const luoyiStudy = {title:"曹大志 · 周原与镐京",url:"https://archaeology.pku.edu.cn/zhouyuanyuhaojing_guanyuxizhouwangchaodedoucheng_caodazhi.pdf#page=23"};

// Each span is a rounded display interval, with an inclusive end.
// Coordinates from the radiocarbon workbook are rounded to hundredths of a degree.
const archaeology="archaeology", centre="centre", regional="regional";
export const earlyChinaSites = [
  {id:"taosi",kind:archaeology,coords:[111.51,35.88],span:[-2300,-1900],name:["陶寺","Taosi"],
    note:["晋南晚期新石器时代的大型聚落。遗址分期可用于比较早期政治中心，和夏王朝的关系仍有讨论。",
      "A major late Neolithic settlement in southern Shanxi. Its phases help compare early centres of power. Its relationship to the Xia remains debated."],
    sources:[c14,earlyCentres]},
  {id:"shimao",kind:archaeology,coords:[110.31,38.56],span:[-2300,-1800],name:["石峁","Shimao"],
    note:["陕北黄土高原的大型石筑城址，与中原若干晚期新石器聚落并存。这里展示的是石峁遗址及其自身的考古年代。",
      "A large stone-built centre on the northern Shaanxi loess plateau, contemporary with several late Neolithic settlements in the Central Plains."],
    sources:[c14,earlyCentres]},
  {id:"xinzhai",kind:archaeology,coords:[113.57,34.44],span:[-1870,-1720],name:["新砦","Xinzhai"],
    note:["郑州新密一带的遗址，新砦期与龙山文化末段、二里头早期的先后关系有测年资料可对照。",
      "A site near Xinmi with radiocarbon evidence for the transition from late Longshan to early Erlitou."],
    sources:[c14,dating]},
  {id:"erlitou",kind:archaeology,coords:[112.70,34.70],span:[-1750,-1530],name:["二里头","Erlitou"],
    note:["伊洛河谷中心聚落，发现宫殿区、道路和手工业作坊。采用约前1750至前1530年的测年展示区间，二里头各期与夏、商王朝的对应仍有不同解释。",
      "A major Yi–Luo valley settlement with palatial, road and workshop remains. The display uses a rounded 1750–1530 BCE range. How its phases correspond to Xia and Shang remains debated."],
    sources:[c14,dating,earlyCentres]},
  {id:"dongxiafeng",kind:archaeology,coords:[111.31,35.25],span:[-1750,-1500],name:["东下冯","Dongxiafeng"],
    note:["晋南夏县聚落，可与伊洛河谷二里头及二里岗阶段遗存对照。展示年代覆盖多个考古分期。",
      "A settlement in Xia County, southern Shanxi, with material comparable to Erlitou and Erligang phases. The displayed range spans multiple phases."],
    sources:[c14,dating]},
  {id:"yanshi-shang",kind:centre,coords:[112.77,34.73],span:[-1600,-1400],name:["偃师商城","Yanshi Shang City"],
    note:["二里头附近的早商城址。城墙和宫城遗存为早商政治中心的重要证据，城址初建与夏商分界的关系仍需按不同分期理解。",
      "An early Shang walled site close to Erlitou. Its walls and palatial enclosure mark an important centre. Its founding and the dynastic transition depend on the chronology used."],
    sources:[c14,shang]},
  {id:"zhengzhou-shang",kind:centre,coords:[113.67,34.75],span:[-1600,-1400],name:["郑州商城","Zhengzhou Shang City"],
    note:["早商大型城址，城墙、宫殿与手工业遗存是理解二里岗文化的重要材料。遗址的不同阶段应分别定年。",
      "A large early Shang city with walls, palatial remains and workshops. Its remains are central to Erligang archaeology and date to multiple phases."],
    sources:[c14,shang]},
  {id:"panlongcheng",kind:archaeology,coords:[114.26,30.70],span:[-1500,-1300],name:["盘龙城","Panlongcheng"],
    note:["长江中游早商时期的重要城址，与郑州二里岗遗存有多方面联系。约前1500至前1300年，反映这一处据点的考古年代及文化联系。",
      "An important early Shang site on the middle Yangtze, linked in material culture to Zhengzhou Erligang. The approximate 1500–1300 BCE range applies to this site."],
    sources:[c14,{title:"Zhang et al. · Mapping Panlongcheng",url:"https://doi.org/10.3390/land10101033"}]},
  {id:"huanbei",kind:centre,coords:[114.34,36.13],span:[-1350,-1251],name:["洹北商城一带","Huanbei Shang City area"],
    note:["安阳洹河北岸城址，为殷墟兴起之前的商代城市之一。点位表示城址一带，起止年采用约数。",
      "A walled Shang centre north of the Huan River in Anyang, preceding the rise of Yinxu. The marker shows the general area and the dates are approximate."],
    sources:[{title:"Early urbanization at Anyang",url:"https://doi.org/10.1002/9781118325698.ch17"},{title:"UNESCO · Yin Xu nomination maps",url:"https://whc.unesco.org/uploads/nominations/1114.pdf#page=144"}]},
  {id:"yinxu",kind:centre,coords:[114.32,36.12],span:[-1250,-1046],name:["殷墟","Yinxu"],
    note:["安阳晚商城址，出土王陵、宫殿宗庙和甲骨。本图按约前1250年显示晚商城址，UNESCO 的说明采用较宽的晚商年代。",
      "The late Shang capital at Anyang, with royal tombs, palatial and ancestral precincts, and oracle bones. The site is shown from about 1250 BCE. UNESCO uses a broader late Shang range."],
    sources:[c14,{title:"UNESCO · Yin Xu",url:"https://whc.unesco.org/en/list/1114/"}]},
  {id:"zhouyuan",kind:centre,coords:[107.16,34.38],span:[-1100,-771],name:["周原","Zhouyuan"],
    note:["岐山、扶风交界一带的先周和西周中心。城址与青铜器铭文有助于理解西周王室活动，周原与丰镐的政治地位存在不同解释。",
      "A pre-Zhou and Western Zhou centre between Qishan and Fufeng. Its walls and bronze inscriptions document royal activity. Scholars differ on the roles of Zhouyuan and Feng–Hao."],
    sources:[c14,royalCentres,luoyiStudy]},
  {id:"fenghao",kind:centre,coords:[108.71,34.19],span:[-1050,-771],name:["丰镐","Feng–Hao"],
    note:["今西安西南沣河两岸的丰邑和镐京遗址群。这里以一个点定位两岸遗址，供对读周原、丰镐与洛邑的王室活动。",
      "The sites of Feng and Hao on either side of the Feng River near Xi’an. This single marker represents the general area of the two sites."],
    sources:[c14,royalCentres,luoyiStudy]},
  {id:"luoyi",kind:centre,coords:[112.48,34.68],span:[-1030,-771],name:["洛邑（地望示意）","Luoyi (approximate area)"],
    note:["河洛地区的西周东部政治中心。瀍河两岸的西周遗存与汉魏故城一带在成周地望讨论中均有涉及。点位只定位洛阳盆地内的参考区域。",
      "An eastern centre of Western Zhou power. Research on Chengzhou considers both Zhou remains near the Chan River and the later Han–Wei city area. The pin shows only the general locality."],
    sources:[luoyiStudy,{title:"洛邑位置與西周材料",url:"https://cl.site.nthu.edu.tw/var/file/401/1401/img/1473/215660996.pdf#page=20"}]},
  {id:"liulihe",kind:regional,coords:[116.05,39.62],span:[-1040,-771],name:["燕 · 琉璃河","Yan · Liulihe"],
    note:["北京房山琉璃河的西周城址与墓地，铭文和考古发现支持其为燕国早期中心。点位表示都邑遗址。",
      "A Western Zhou city and cemetery in Fangshan. Inscriptions and excavations identify an early centre of Yan. The marker locates the archaeological site."],
    sources:[c14,{title:"北京大学 · 琉璃河遗址与西周燕文化",url:"https://csca.pku.edu.cn/info/1010/1133.htm"}]},
  {id:"tianma-qucun",kind:regional,coords:[111.56,35.74],span:[-1000,-800],name:["晋 · 天马—曲村","Jin · Tianma–Qucun"],
    note:["山西曲沃、翼城一带的聚落与晋侯墓地，是西周晋国早期活动的考古锚点。标注范围限于遗址群一带。",
      "A settlement and cemetery of Jin rulers near Quwo and Yicheng, documenting early Jin in the Western Zhou. The plotted point locates the site area."],
    sources:[{title:"中国社科网 · 中国古代都城的规划模式",url:"https://www.cssn.cn/lsx/lsx_kgx/202210/t20221024_5552720.shtml"},{title:"Wikidata · Tianma-Qucun site coordinate",url:"https://www.wikidata.org/wiki/Q1436244"}]},
  {id:"lu-qufu",kind:regional,coords:[116.99,35.60],span:[-1040,-771],name:["鲁 · 曲阜","Lu · Qufu"],
    note:["曲阜鲁国故城一带。文保资料将其作为鲁国长期都城，现存城垣及地下遗存分属不同时期。点位以故城内的曲阜城区近似定位。",
      "The general location of Lu’s capital at Qufu. Walls and buried remains span several periods. The marker uses a rounded location within historic Qufu."],
    sources:[{title:"济宁市文旅局 · 曲阜鲁国故城",url:"https://whlyj.jining.gov.cn/art/2025/6/12/art_70690_2705991.html"}]}
];

export function earlyChinaSitesAt(year){
  return year>=earlyChinaStart&&year<earlyChinaEnd
    ? earlyChinaSites.filter(site=>site.span[0]<=year&&year<=site.span[1])
    : [];
}

export const earlyChinaSources = [chronology,dating,royalCentres,
  {title:"《史记·周本纪》",url:"https://zh.wikisource.org/wiki/史記/卷004"},
  {title:"Chen & Pines · The fall of the Western Zhou",url:"https://www11.ihp.sinica.edu.tw/storage/w2_file/2735JZXBHUf.pdf"}];
