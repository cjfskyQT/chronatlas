const heritage = (id, title="UNESCO World Heritage Centre") => ({title, url:`https://whc.unesco.org/en/list/${id}/`});
const location = id => ({title:"UNESCO · Site coordinates", url:`https://whc.unesco.org/en/list/${id}/maps/`});

function site(id, name, coords, span, note, sources, kind = "archaeology") {
  return {id:`world-${id}`, name, coords, span, note, sources, kind};
}

// Dates are inclusive display windows for the feature discussed in each record.
export const ancientWorldSites = [
  site("caral", ["卡拉尔—苏佩", "Caral-Supe"], [-77.5214, -10.8917], [-2000, -1800], [
    "苏佩河谷的台基、下沉式广场和居住建筑，记录了安第斯沿海早期都市的发展。这里只显示其年代与本地图时段重叠的部分。",
    "Platforms, sunken plazas and dwellings in the Supe Valley document early urban development. The dates shown are the part of the site's early occupation that overlaps this map."
  ], [heritage(1269), location(1269)], "centre"),
  site("dholavira", ["多拉维拉", "Dholavira"], [70.2133, 23.8884], [-2000, -1500], [
    "哈拉帕遗址。蓄水设施、城市布局和工艺遗存可以用来追踪印度河文明后期的城市变化。显示区间仅覆盖本图所选时期。",
    "This Harappan city preserves reservoirs, a planned layout and craft remains. The display window covers only the later part of its occupation relevant to this map."
  ], [heritage(1645), location(1645)], "centre"),
  site("poverty-point", ["波弗蒂波因特", "Poverty Point"], [-91.4064, 32.6369], [-1700, -1100], [
    "密西西比河下游的采集、捕捞和狩猎社群营建了土台、弧形土垄和广场。档案对应这座土方建筑群。",
    "Hunter-gatherer and fishing communities of the Lower Mississippi built the mounds, curved ridges and plaza. The dates refer to the earthworks."
  ], [{title:"U.S. National Park Service · Dates and earthworks",url:"https://www.nps.gov/articles/000/monumental-earthworks-of-poverty-point-world-heritage-site.htm"},heritage(1435)]),
  site("hattusha", ["哈图沙", "Hattusha"], [34.6206, 40.0139], [-1650, -1200], [
    "赫梯都城，有城墙、城门、神庙遗迹及楔形文字泥板。显示的是都城阶段，早期及后续居住另有年代。",
    "The Hittite capital preserves fortifications, temples and cuneiform tablets. The window covers its phase as a capital."
  ], [heritage(377),location(377),{title:"Çorum Directorate of Culture and Tourism · Capital chronology",url:"https://corum.ktb.gov.tr/Eklenti/62252%2Cingilizcebaskikkkpdf.pdf?0=#page=7"}], "centre"),
  site("mycenae", ["迈锡尼", "Mycenae"], [22.75, 37.7333], [-1600, -1100], [
    "伯罗奔尼撒东北部的晚青铜时代中心。用来源给出的迈锡尼文明约年作为地图窗口。",
    "A Late Bronze Age centre in the northeastern Peloponnese. The map uses the source's approximate window for Mycenaean civilization."
  ], [heritage(941),location(941)], "centre"),
  site("tiryns", ["梯林斯", "Tiryns"], [22.8, 37.6], [-1600, -1100], [
    "阿尔戈利斯的晚青铜时代城堡遗址，与迈锡尼分开标点。显示区间采用迈锡尼文明约年。",
    "A Late Bronze Age fortified site in the Argolid, shown independently of Mycenae. The dates are the broad Mycenaean period."
  ], [heritage(941),location(941)]),
  site("chavin", ["查文德万塔尔", "Chavín de Huántar"], [-77.1785, -9.5928], [-1500, -300], [
    "秘鲁高地的查文文化代表遗址，保存仪式建筑与石雕。显示区间取世遗资料对查文文化的广义断代。",
    "A representative highland site with ceremonial architecture and stone sculpture. The map uses UNESCO's broad chronology for Chavín culture."
  ], [heritage(330),location(330)]),
  site("la-venta", ["拉文塔", "La Venta"], [-94.0409, 18.1032], [-1200, -400], [
    "墨西哥湾低地的奥尔梅克中心。年代取遗址主要使用期。其他地点出土的奥尔梅克风格器物可以反映交流。",
    "An Olmec centre in the Gulf lowlands, shown during its main occupation. Olmec-style finds elsewhere can reflect exchange."
  ], [{title:"INAH · La Venta",url:"https://difusion.inah.gob.mx/images/guias/308/la_venta_en.pdf#page=1"},{title:"University of Arizona · Site location",url:"https://capla.arizona.edu/sites/default/files/DESIGNING%20THE%20%E2%80%9COLMEC%20FRAME%E2%80%9D-%20sacred%20surveying%20of%20Mesoamerican%20volcanos%2C%20pyramid%20shaped%20landscape%20domains%2C%20major%20site%20locations%2C%20hearth%20maps%20and%20positioning%20of%20site%20features%20and%20their%20orientations.pdf#page=41"}], "centre"),
  site("monte-alban", ["阿尔班山", "Monte Albán"], [-96.7681, 17.0463], [-500, -1], [
    "瓦哈卡谷地的萨波特克政治中心，约前500年兴建，沿用至公元后。这里展示公元前阶段。",
    "A Zapotec political centre in the Valley of Oaxaca, founded about 500 BCE and occupied beyond this map's endpoint."
  ], [{title:"INAH · Monte Albán chronology",url:"https://lugares.inah.gob.mx/en/node/5597"},location(415)],"centre"),
  site("djenne-djeno", ["杰内杰诺", "Djenné-Djeno"], [-4.5404, 13.8903], [-250, -1], [
    "尼日尔河内陆三角洲的早期聚落。约前250年已有居住活动，此记录是古杰内遗址而非现代城市。",
    "An early settlement in the Inland Niger Delta, occupied by about 250 BCE. The marker locates the ancient site."
  ], [heritage(116),location(116)]),
  site("meroe", ["麦罗埃", "Meroe"], [33.7167, 16.9333], [-600, -1], [
    "尼罗河沿岸的库施城市。显示区间从考古研究所述主要发展阶段开始，成为王国都城约在前300年。",
    "A Kushite city on the Nile. The display begins with its principal period of development. It became the capital by around 300 BCE."
  ], [{title:"Oxford Handbook of Ancient Nubia · The City of Meroe",url:"https://academic.oup.com/edited-volume/35472/chapter-abstract/303802710"},{title:"Antiquity · Meroe's royal city",url:"https://www.cambridge.org/core/journals/antiquity/article/abs/ironworking-remains-in-the-royal-city-of-meroe-new-insights-on-the-nile-corridor-and-the-kingdom-of-kush/B44821E549BB735D365EBFFB974F7F58"},location(1336)], "centre"),
  site("teouma", ["特乌马", "Teouma"], [168.3834, -17.8089], [-1120, -800], [
    "瓦努阿图埃法特岛的拉皮塔墓地，出土带纹饰陶器。地图取若干校正碳十四样本约年合并后的宽区间，样本间空白仍有不确定性。",
    "A Lapita cemetery on Efate, Vanuatu, with decorated pottery. The map shows a rounded envelope of several calibrated dates. Activity between dated samples remains uncertain."
  ], [{title:"Academia Sinica · Teouma coordinates and archaeological dates",url:"https://lapita.ihp.sinica.edu.tw/info.php?id=8"}]),
  site("budj-bim", ["布吉比姆文化景观", "Budj Bim Cultural Landscape"], [141.8853, -38.0811], [-2000, -1], [
    "澳大利亚东南部的冈迪吉马拉（Gunditjmara）文化景观。石砌水道和堰用于鳗鱼养殖。标记定位北部遗产组成部分，显示窗口只取本专题区间。",
    "A Gunditjmara cultural landscape with stone channels and weirs for eel aquaculture. The marker locates the northern heritage component. The display is clipped to this project’s date range."
  ], [heritage(1577),location(1577),{title:"DCCEEW · Aquaculture evidence",url:"https://www.dcceew.gov.au/parks-heritage/heritage/places/national/budj-bim-mt-eccles-lake-condah-area"}])
];

export function ancientWorldSitesAt(year) {
  return ancientWorldSites.filter(({span}) => span[0] <= year && year <= span[1]);
}
