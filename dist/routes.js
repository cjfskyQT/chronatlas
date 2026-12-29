// Named waypoints carry a bilingual label. Unnamed points shape the approximate route.
const changan = [109,34.3,"长安","Chang’an"];
const dunhuang = [94.66,40.14,"敦煌","Dunhuang"];
const kashgar = [76,39.47,"喀什","Kashgar"];
const samarkand = [66.97,39.65,"撒马尔罕","Samarkand"];
const calicut = [75.78,11.25,"古里","Calicut"];
const seattle = [-122.33,47.61,"西雅图","Seattle"];
const silk = "https://whc.unesco.org/en/list/1442/";
const pilgrims = "https://whc.unesco.org/en/tentativelists/5492/";

export const routes = [
  {
    year:-500, title:["波斯御道","The Persian Royal Road"], tag:["古代波斯","Ancient Persia"],
    description:["从苏萨到萨第斯，波斯帝国沿途设置驿站。信使在驿站换马，把王令送往遥远的行省。","From Susa to Sardis, relays of mounted couriers carried royal messages between the distant provinces of the Persian Empire."],
    note:["约公元前 500 年，御道已成为帝国交通网的一部分。希罗多德的记述让后人得以追溯沿路的河流与驿站。","By about 500 BCE the road formed part of an imperial network. Herodotus described its river crossings and staging posts."],
    center:[39,37,1.45], points:[[48.26,32.19,"苏萨","Susa"],[44.4,33.1],[43.15,36.36,"尼尼微","Nineveh"],[40,37.8],[35.5,38.7,"卡帕多西亚","Cappadocia"],[30.5,38.5],[28.04,38.49,"萨第斯","Sardis"]],
    source:"https://www.iranicaonline.org/articles/achaemenid-dynasty/achaemenid-dynasty-ii-the-empire/",
    record:{
      date:"-500", datePrecision:"century", calendar:"julian", region:"west-asia", geoPrecision:"route",
      detail:{
        backgroundZh:"阿契美尼德王朝建立横跨美索不达米亚、伊朗高原与小亚细亚的庞大帝国后，亟需稳定全天候道路体系以维系中央政令、军情传递与长途商贸。",
        backgroundEn:"Having built an empire spanning Mesopotamia, the Iranian plateau, and Asia Minor, the Achaemenid monarchy relied on engineered all-weather highways for imperial administration, intelligence, and long-distance commerce.",
        processZh:"据《伊朗百科全书》与希罗多德《历史》（卷五第 52–54 节）记载，“御道”主体自埃兰故都苏萨起，经亚述、亚美尼亚、奇里乞亚、卡帕多西亚与弗里吉亚直达吕底亚都城萨第斯（后延伸至以弗所），跨越底格里斯河、幼发拉底河与哈里斯河，全长 450 波斯里（13,500 斯塔德，约 2,600 公里），沿途设 111 座设施完备的王室驿站（stathmoí）。",
        processEn:"According to Encyclopaedia Iranica and Herodotus (Histories 5.52–54), the Royal Road ran from Susa to Sardis (later extended to Ephesus) across Assyria, Armenia, Cilicia, Cappadocia, and Phrygia, crossing the Tigris, Euphrates, and Halys rivers. Herodotus records a length of 450 parasangs or 13,500 stades (roughly 2,600 km), furnished with 111 royal post-stations (stathmoí).",
        impactZh:"御道与苏萨至波斯波利斯、巴比伦等干道共同构成波斯帝国多语政区（如阿拉米语通行文书）间的交通动脉，成为古代欧亚早期长途驿传网络的典范。",
        impactEn:"Alongside roads linking Babylon, Susa, and Persepolis, the Royal Road integrated the Achaemenid Empire’s diverse provinces and administrative network, standing as an archetype of ancient imperial relay infrastructure."
      },
      phases:[{date:"-500", zh:"约公元前 500 年代表切片：波斯帝国驿传干线贯通苏萨至萨第斯", en:"Representative slice circa 500 BCE: imperial relay network linking Susa and Sardis"}],
      disputes:{
        zh:"约公元前 500 年系观测波斯驿道的时间切片。珀尔修斯数字图书馆引 How 与 Wells 注释指出，萨第斯至苏萨一线实早于阿契美尼德王朝便存在早期商路基础；地图所绘 7 个节点（苏萨、尼尼微、卡帕多西亚、萨第斯及中间过渡点）系依古典文献与历史地理推演的概略走向。",
        en:"Ca. 500 BCE represents a structural slice rather than a single construction year. Classical commentators (How and Wells, Perseus Digital Library) note that segments between Sardis and Susa pre-dated the Achaemenid Empire, and the seven plotted waypoints trace an approximate reconstructed corridor."
      },
      sources:[
        {title:"Encyclopaedia Iranica · ACHAEMENID DYNASTY ii. The Empire", url:"https://www.iranicaonline.org/articles/achaemenid-dynasty/achaemenid-dynasty-ii-the-empire/", retrieved:"2026-12-13"},
        {title:"Perseus Digital Library (Tufts University) · Herodotus, Histories 5.52 (tr. A. D. Godley, Harvard University Press, 1920)", url:"https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.01.0126:book=5:chapter=52", retrieved:"2026-12-13"}
      ],
      reviewStatus:"sourced"
    }
  },
  {
    year:-138, title:["张骞出使西域","Zhang Qian Goes West"], tag:["西汉","Western Han"],
    description:["张骞从长安出发，奉命寻找大月氏。十三年后，他带回了有关中亚各地的见闻。","Zhang Qian left Chang’an to seek an alliance with the Yuezhi. Thirteen years later he returned with accounts of Central Asia."],
    note:["这次出使使汉廷对大宛、大夏等地有了更直接的认识。沿线标出代表性地区，部分途经地点和顺序仍有争议。","His report introduced the Han court to Ferghana and Bactria. The highlighted regions are representative. Parts of his itinerary remain uncertain."],
    center:[86,37,1.2],points:[changan,[103.8,36.06,"金城一带","Lanzhou area"],[98,40],[88,43],[80,43],[71.5,40.4,"大宛","Ferghana"],[67,39],[66.89,36.75,"大夏","Bactria"]],source:silk,
    record:{
      date:"-138", endDate:"-126", datePrecision:"year", calendar:"julian", region:"east-asia", geoPrecision:"route",
      detail:{
        backgroundZh:"西汉初年北疆受匈奴压力，汉武帝欲联络曾居河西、后西迁中亚阿姆河一带的大月氏（Yuezhi）共击匈奴，遂募使者出使西域。",
        backgroundEn:"Seeking allies against the Xiongnu on its northern frontier, the Western Han court dispatched an embassy to locate the Yuezhi, who had migrated westward toward Central Asia.",
        processZh:"约前 138 年张骞率使团自长安西行（中途遭匈奴扣留逾十年），脱身继续西进抵达费尔干纳盆地大宛、锡尔河中游康居及阿姆河流域大夏，于约前 126 年返回长安复命。",
        processEn:"Departing Chang’an around 138 BCE, Zhang Qian endured over a decade of Xiongnu captivity before reaching Ferghana, Kangju, and Bactria and returning to Chang’an around 126 BCE.",
        impactZh:"张骞通西域使中原政权获得关于中亚诸国的首手地理与物产认识，为后续丝绸之路沿线长安-天山廊道的官商往来奠定了历史开端。",
        impactEn:"Zhang Qian’s mission gave the Han court direct intelligence on Central Asian polities and helped inaugurate diplomatic and commercial links along the Chang’an–Tianshan corridor."
      },
      phases:[
        {date:"-138", zh:"约前 138 年：自长安奉命西行出使大月氏", en:"Ca. 138 BCE: Departs Chang’an westward to seek the Yuezhi"},
        {date:"-126", zh:"约前 126 年：历大宛、大夏等国返回长安献报西域见闻", en:"Ca. 126 BCE: Returns to Chang’an via Ferghana and Bactria"}
      ],
      disputes:{
        zh:"古典史籍对出发确年（前 139 vs 前 138 年）与具体经过路线存在文献差异；所绘路径为代表性地区推演，底图匹配 -100 年（差 38 年）。",
        en:"Sources differ slightly on departure year (139 vs. 138 BCE) and exact itinerary; the line traces key regions paired with the -100 map snapshot."
      },
      sources:[
        {title:"ChinaKnowledge.de (Ulrich Theobald) · Persons in Chinese History: Zhang Qian 張騫", url:"http://www.chinaknowledge.de/History/Han/personszhangqian.html", retrieved:"2026-12-13"},
        {title:"UNESCO World Heritage Centre · Silk Roads: Chang'an-Tianshan Corridor", url:"https://whc.unesco.org/en/list/1442/", retrieved:"2026-12-13"}
      ],
      reviewStatus:"sourced"
    }
  },
  {
    year:399,title:["法显求法","Faxian’s Pilgrimage"],tag:["东晋","Eastern Jin"],
    description:["法显西行求取佛教戒律，穿越沙漠与高山，抵达印度。归程中，他又从海上回到中国。","In search of Buddhist monastic texts, Faxian crossed deserts and mountains to India, then returned to China by sea."],
    note:["法显沿陆路进入南亚，在印度多地抄录经典，又在斯里兰卡停留。这里展示其旅行中的主要区域。","Faxian copied manuscripts across India and stayed in Sri Lanka before sailing east. The map follows major regions of his journey."],
    center:[97,20,1], points:[changan,dunhuang,[79.9,37.1,"于阗","Khotan"],[75,36],[72.8,33.7,"塔克西拉","Taxila"],[85.14,25.6,"华氏城","Pataliputra"],[87.9,22.3],[82,7],[80,7,"斯里兰卡","Sri Lanka"],[95,4],[104,-6,"爪哇一带","Java region"],[109,1],[118,16],[123,28],[120.5,36.2,"崂山","Laoshan"]],source:pilgrims,
    record:{
      date:"399", endDate:"414", datePrecision:"year", calendar:"julian", region:"east-asia", geoPrecision:"route",
      detail:{
        backgroundZh:"东晋时期佛教汉译经典尤其是戒律部分尚多残缺，高僧法显决意亲赴天竺访求完整律藏原典。",
        backgroundEn:"Seeking complete Buddhist monastic rules (Vinaya) unavailable in China, the Eastern Jin monk Faxian resolved to journey to India.",
        processZh:"公元 399 年法显自长安出发，经河西、于阗与山地进入天竺，在巴连弗邑等圣迹抄经研习后南下斯里兰卡，再改走海路经东南亚于 412–414 年间安抵山东崂山。",
        processEn:"Beginning in 399 CE, Faxian walked west from Chang’an through Dunhuang and Khotan into India, copied Vinaya manuscripts in Pataliputra and Sri Lanka, and sailed home via Java to Laoshan (412–414 CE).",
        impactZh:"法显所著《佛国记》是研究 5 世纪初西域、笈多印度社会及早期印度洋—南海航海的一手实录。",
        impactEn:"Faxian’s Record of Buddhist Kingdoms provides vital fifth-century eyewitness testimony on Central Asia, Gupta India, and early Indian Ocean maritime routes."
      },
      phases:[
        {date:"399", zh:"自长安西行出发，经西域陆路前往天竺", en:"Departs Chang’an overland toward India"},
        {date:"414", zh:"经斯里兰卡与东南亚海路归国完毕", en:"Completes sea return via Sri Lanka and Southeast Asia"}
      ],
      disputes:{
        zh:"史籍记返抵崂山在 412 年、全旅程周期常记 399–414 年；图中 16 节点呈陆去海归之主要地理区段示意。",
        en:"Landfall at Laoshan occurred in 412 CE within the broader 399–414 CE travel window; plotted corridor illustrates his overland outbound and maritime return regions."
      },
      sources:[
        {title:"Silk Road Seattle (University of Washington) · The Journey of Faxian to India", url:"https://depts.washington.edu/silkroad/texts/faxian.html", retrieved:"2026-12-13"},
        {title:"UNESCO World Heritage Tentative Lists · Silk Roads Sites in India (#5492)", url:"https://whc.unesco.org/en/tentativelists/5492/", retrieved:"2026-12-13"}
      ],
      reviewStatus:"sourced"
    }
  },
  {
    year:629,title:["玄奘西行","Xuanzang’s Journey"],tag:["唐朝","Tang dynasty"],
    description:["玄奘从长安西行，翻越天山，经中亚进入印度，在那烂陀寺研习佛学。","Xuanzang left Chang’an, crossed the Tian Shan and traveled through Central Asia to study at Nalanda in India."],
    note:["他在公元 645 年返回长安。后来编成的《大唐西域记》记录了沿途诸国的风土与见闻。","He returned to Chang’an in 645. His account, the Great Tang Records on the Western Regions, preserves observations about the lands he visited."],
    center:[86,35,1.3],points:[changan,[98,40],[89.5,42.8,"高昌","Gaochang"],[83,41.7],[75.2,42.8,"碎叶","Suyab"],samarkand,[66.9,36.75],[69.2,34.5,"喀布尔","Kabul"],[74,32],[79,27],[85.45,25.14,"那烂陀","Nalanda"]],source:pilgrims,
    record:{
      date:"629", endDate:"645", datePrecision:"year", calendar:"julian", region:"east-asia", geoPrecision:"route",
      detail:{
        backgroundZh:"唐初佛教汉译经典歧义甚多，高僧玄奘立志赴印度那烂陀寺求取梵文原经正本。",
        backgroundEn:"Seeking authoritative Sanskrit manuscripts to clarify doctrinal questions in Tang China, monk Xuanzang resolved to study at Nalanda in India.",
        processZh:"玄奘于 629 年自长安出发，经高昌、碎叶、撒马尔罕与喀布尔赴那烂陀寺研习讲论数年，645 年经南路携大批梵本经典还都长安译经。",
        processEn:"Setting out from Chang’an in 629 CE via Gaochang, Suyab, Samarkand, and Kabul, Xuanzang studied at Nalanda before returning via the southern route in 645 with Sanskrit manuscripts.",
        impactZh:"其口述《大唐西域记》成为研究 7 世纪中亚与南亚历史地理的基石文献。",
        impactEn:"His Great Tang Records on the Western Regions remains a foundational geographical and historical source for seventh-century Central and South Asia."
      },
      phases:[
        {date:"629", zh:"自长安西行经西域赴那烂陀求法", en:"Departs Chang’an across Central Asia toward Nalanda"},
        {date:"645", zh:"携大量梵文佛经返抵长安从事译经事业", en:"Returns to Chang’an with Sanskrit manuscripts"}
      ],
      disputes:{
        zh:"唐代文献关于出关年份分存 629 年（贞观三年，通用口径）与 627 年两说，645 年还都长安无争议。",
        en:"Tang accounts vary between 629 CE (prevailing) and 627 CE for departure; return to Chang’an in 645 CE is firmly attested."
      },
      sources:[
        {title:"Silk Road Seattle (University of Washington) · Xuanzang's Record of the Western Regions", url:"https://depts.washington.edu/silkroad/texts/xuanzang.html", retrieved:"2026-12-13"},
        {title:"UNESCO World Heritage Centre · Archaeological Site of Nalanda Mahavihara", url:"https://whc.unesco.org/en/list/1502/", retrieved:"2026-12-13"}
      ],
      reviewStatus:"sourced"
    }
  },
  {
    year:750,title:["丝绸之路","The Silk Road"],tag:["唐朝","Tang dynasty"],
    description:["从长安到地中海，商队穿越沙漠与山脉。丝绸、香料与思想沿着这张商路网，在东西方之间流动。","Caravans crossed deserts and mountain passes from Chang’an to the Mediterranean. Silk, spices and ideas traveled in both directions."],
    note:["公元 750 年是观察唐代商路的一个时间切片。货物通常在绿洲和集市多次转手。地图串联了不同路段，沿线的商人往往只走其中一程。","The year 750 offers a snapshot of trade in the Tang era. Goods changed hands many times in oasis markets. This map joins several corridors, most merchants traveled only part of the way."],
    center:[72,29,1],points:[changan,[106,34.7],[103.8,36],[100.4,38.9],dunhuang,[89,42.6],[83,41.7],kashgar,[72,40.4],samarkand,[64.42,39.77],[62.18,37.66,"木鹿","Merv"],[58.8,36.2],[51.45,35.6,"雷伊","Rayy"],[48.5,34.8],[44.58,33.1,"泰西封","Ctesiphon"],[40.1,35.3],[36.16,36.2,"安条克","Antioch"]],
    branches:[ [dunhuang,[90,38.8],[85,37],[79.9,37.1],kashgar],[[44.58,33.1],[38,34.6],[36.3,33.5],[35.5,33.9]],[[66.97,39.65],[66.9,36.75],[69.2,34.5],[72.8,33.7],[77.2,28.6]] ],source:"https://whc.unesco.org/en/documents/179475",
    record:{
      date:"750", datePrecision:"decade", calendar:"julian", region:"east-asia", geoPrecision:"route",
      detail:{
        backgroundZh:"据联合国教科文组织《丝绸之路：长安-天山廊道的路网》档案记载，连接汉唐都城长安、洛阳与中亚七河（Zhetysu）地区的交通体系成形于公元前 2 世纪至公元 1 世纪之间，并持续沿用至 16 世纪。",
        backgroundEn:"As documented by UNESCO’s Chang’an–Tianshan Corridor dossier, the Silk Roads network linking the Han and Tang capitals of Chang’an and Luoyang with Central Asia’s Zhetysu region took shape between the second century BCE and first century CE and remained in use until the sixteenth century.",
        processZh:"750 年切片串联长安、敦煌、喀什、撒马尔罕、木鹿、雷伊、泰西封至安条克的主干廊道，并兼顾塔克拉玛干南缘（于阗支线）、黎凡特与阿姆河至印度河流域等重要分支，反映盛唐时期东西交通的枢纽节点格局。",
        processEn:"The 750 CE slice links major hubs along the trans-Eurasian corridor—Chang’an, Dunhuang, Kashgar, Samarkand, Merv, Rayy, Ctesiphon, and Antioch—together with southern Tarim, Levantine, and Oxus–Indus branches.",
        impactZh:"横贯欧亚大陆的丝绸之路路网长期促进沿线各文明在贸易、宗教信仰、科学知识、技术革新、文化习俗与艺术领域的深远交流（其中“长安-天山廊道”段长达 5,000 公里、包含 33 处代表性遗产点）。",
        impactEn:"Linking multiple civilizations over centuries, the Silk Roads facilitated far-reaching exchanges in commerce, religious beliefs, scientific knowledge, technological innovation, cultural practices, and the arts across corridors such as the 5,000 km Chang’an–Tianshan network."
      },
      phases:[{date:"750", zh:"盛唐商路网络代表切片：长安至地中海多节点接力流通", en:"Tang-era network snapshot: multi-hub relay exchange from Chang’an toward the Mediterranean"}],
      disputes:{
        zh:"公元 750 年为路网结构切片而非单一商队直达航程，实际贸易多在各绿洲集市分段转手。另须注意底图年代匹配：750 年与 700、800 年两幅底图等距，按系统规则取较晚的 800 年底图（安史之乱之后），与 750 年安史之乱前夕的西域态势存在年代差。",
        en:"750 CE represents a composite network snapshot rather than a single through-caravan journey, as merchants typically traded in stages between oasis markets. On the timeline, 750 is equidistant between the 700 and 800 map snapshots and defaults to 800 (post–An Lushan Rebellion), creating a chronological gap with pre-755 Tang Central Asia."
      },
      sources:[
        {title:"UNESCO World Heritage Centre · Silk Roads: the Routes Network of Chang'an-Tianshan Corridor", url:"https://whc.unesco.org/en/list/1442/", retrieved:"2026-12-13"},
        {title:"UNESCO World Heritage Centre · The Silk Roads (Document 179475)", url:"https://whc.unesco.org/en/documents/179475", retrieved:"2026-12-13"}
      ],
      reviewStatus:"sourced"
    }
  },
  {
    year:1325,title:["伊本·白图泰启程","Ibn Battuta Sets Out"],tag:["中世纪","Middle Ages"],
    description:["年轻的伊本·白图泰从丹吉尔前往麦加。这次朝圣开启了他横跨非洲与亚洲的漫长旅行。","A young Ibn Battuta left Tangier for Mecca. The pilgrimage opened a lifetime of journeys across Africa and Asia."],
    note:["他沿北非海岸东行，经开罗、耶路撒冷和大马士革，加入南下的朝圣队伍，于 1326 年抵达麦加。","Following the North African coast, he passed through Cairo, Jerusalem and Damascus, then joined a southbound caravan and arrived in Mecca in 1326."],
    center:[18,31,1.2],points:[[-5.8,35.76,"丹吉尔","Tangier"],[3,36.7],[10.18,36.8,"突尼斯","Tunis"],[13.2,32.9],[19.9,31],[29.9,31.2],[31.23,30.04,"开罗","Cairo"],[35.22,31.77],[36.3,33.5,"大马士革","Damascus"],[39.6,24.47],[39.83,21.42,"麦加","Mecca"]],source:"https://orias.berkeley.edu/node/164",
    record:{
      date:"1325", endDate:"1326", datePrecision:"year", calendar:"julian", region:"north-africa", geoPrecision:"route",
      detail:{
        backgroundZh:"14 世纪伊斯兰法学学者常跨北非与阿拉伯半岛驿站商路游学、朝觐（Hajj）。",
        backgroundEn:"Fourteenth-century Islamic scholars frequently traveled interconnected caravan networks for study and the Hajj pilgrimage.",
        processZh:"1325 年摩洛哥学者伊本·白图泰自丹吉尔启程东行，经突尼斯、开罗与大马士革加入朝觐商队，于 1326 年抵达麦加。",
        processEn:"In 1325 Ibn Battuta left Tangier across North Africa via Tunis, Cairo, and Damascus, joining a pilgrimage caravan to reach Mecca in 1326.",
        impactZh:"朝圣后他继续游历欧亚非三洲约 29 年（至东非、印度、中国与西非马里），所留游记《异域奇游》为 14 世纪世界史珍贵档案。",
        impactEn:"Continuing onward for roughly 29 years across East Africa, Asia, and Mali, he left one of the richest travel chronicles of the fourteenth-century world."
      },
      phases:[
        {date:"1325", zh:"自丹吉尔启程东行", en:"Departs Tangier on pilgrimage"},
        {date:"1326", zh:"经开罗与大马士革抵达麦加（此后开启约 29 年远游）", en:"Reaches Mecca via Cairo and Damascus"}
      ],
      disputes:{
        zh:"地图仅绘制 1325–1326 年首段朝圣路，未囊括后续约 29 年亚非欧远游全迹。",
        en:"Map traces the initial 1325–1326 pilgrimage leg to Mecca rather than his subsequent 29 years of travel."
      },
      sources:[
        {title:"ORIAS (UC Berkeley) · The Travels of Ibn Battuta", url:"https://orias.berkeley.edu/node/164", retrieved:"2026-12-13"},
        {title:"ORIAS (UC Berkeley) · Teaching the Travels of Ibn Battuta", url:"https://orias.berkeley.edu/resources-teachers/travels-ibn-battuta", retrieved:"2026-12-13"}
      ],
      reviewStatus:"sourced"
    }
  },
  {
    year:1405,title:["郑和下西洋","Zheng He Sets Sail"],tag:["明朝","Ming dynasty"],
    description:["郑和率船队沿季风航线南下，穿过马六甲海峡，横渡印度洋，抵达印度西南海岸的古里。","Zheng He led a fleet south through the Strait of Malacca, following the monsoon winds across the Indian Ocean to Calicut."],
    note:["这是七次远航中的第一次。船队在沿线港口开展外交与贸易活动，于 1407 年返航。","The first of seven expeditions brought diplomatic missions and trade to ports along the route. The fleet returned to China in 1407."],
    center:[99,14,1.16],points:[[121.1,31.5,"太仓","Taicang"],[123,30],[119.6,26,"长乐","Changle"],[117,22],[109.3,13.8,"占城","Champa"],[109,4],[105,-1],[104,1],[102.25,2.2,"马六甲","Malacca"],[95.5,6.5],[83,6],[80.2,5.9,"锡兰","Ceylon"],[77,7],calicut],source:"https://afe.easia.columbia.edu/special/china_1000ce_mingvoyages.htm",
    record:{
      date:"1405-07", endDate:"1407", datePrecision:"month", calendar:"julian", region:"east-asia", geoPrecision:"route",
      detail:{
        backgroundZh:"1405 至 1433 年间，明朝宦官郑和奉命率领船队开展七次大规模远洋航行，以宣扬明廷声威、建立朝贡外交联系并开展官方与互市贸易。",
        backgroundEn:"Between 1405 and 1433 the Ming court dispatched imperial eunuch Zheng He on seven massive ocean expeditions to project Ming prestige, build diplomatic ties, and conduct state-sponsored trade.",
        processZh:"1405 年 7 月，首次远航船队自江苏太仓刘家港起航，沿季风航线经福建长乐、占城、马六甲海峡与锡兰（今斯里兰卡），横渡印度洋抵达印度西南海岸重镇古里（Calicut），于 1407 年返抵中国。",
        processEn:"In July 1405 the first expedition departed Liujiagan in Taicang (Jiangsu), sailing via Changle, Champa, the Strait of Malacca, and Ceylon (Sri Lanka) to Calicut on India’s Malabar Coast, returning to China in 1407.",
        impactZh:"首次航行后至 1433 年的后续六次远航将明朝海上外交贸易网络进一步延伸至波斯湾霍尔木兹、红海亚丁以及东非沿岸，在香料（胡椒、豆蔻等）与宝石交流史上留下浓重一笔。",
        impactEn:"Between 1405 and 1433 six further expeditions extended Ming maritime diplomacy and commerce onward to Hormuz in the Persian Gulf, Aden on the Red Sea, and the East African coast."
      },
      phases:[
        {date:"1405-07", zh:"首次下西洋船队自太仓刘家港起航南下", en:"First expedition departs from Liujiagan in Taicang"},
        {date:"1405", zh:"经占城、马六甲与锡兰抵达印度古里开展外交与贸易，1407 年返航", en:"Reaches Calicut via Champa, Malacca, and Ceylon for diplomacy and trade; returns in 1407"},
        {date:"1433", zh:"七次远航整体落幕（后六次航程延伸至霍尔木兹、亚丁及东非）", en:"Seventh and final voyage concludes era of Ming expeditions (later voyages reached Hormuz, Aden, and East Africa)"}
      ],
      disputes:{
        zh:"地图航线仅展示 1405–1407 年第一次下西洋至古里一段，并未绘制后续航程中抵达霍尔木兹、亚丁及东非沿岸的航线。此外，现代文献常见首航“约 208 艘船、含 62 艘宝船、逾 2.78 万人”等规模数字，但学界对宝船具体木构尺度与实际船数考证仍有持续讨论。",
        en:"The map path depicts only the first expedition (1405–1407) to Calicut, omitting later Ming extensions to Hormuz, Aden, and East Africa. Secondary summaries commonly cite ~208 ships, 62 treasure ships, and over 27,800 crewmen for the first voyage, though scholars continue to debate exact treasure-ship dimensions."
      },
      sources:[
        {title:"Asia for Educators (Columbia University) · The Ming Voyages (1405–1433)", url:"https://afe.easia.columbia.edu/special/china_1000ce_mingvoyages.htm", retrieved:"2026-12-13"},
        {title:"The Mariners' Museum and Park · Ages of Exploration: Zheng He", url:"https://exploration.marinersmuseum.org/subject/zheng-he/", retrieved:"2026-12-13"}
      ],
      reviewStatus:"sourced"
    }
  },
  {
    year:1497,title:["绕过好望角","Around the Cape"],tag:["大航海时代","Age of Exploration"],
    description:["达·伽马的船队驶离里斯本，绕过非洲南端，再从东非横渡印度洋，于次年抵达古里。","Vasco da Gama’s ships left Lisbon, rounded southern Africa and crossed the Indian Ocean from East Africa to Calicut the following year."],
    note:["在马林迪，当地领航员帮助船队利用季风驶向印度。这条航线把葡萄牙带入已有数百年历史的印度洋贸易网络。","At Malindi a pilot helped the fleet take advantage of monsoon winds. Portugal entered an Indian Ocean trading network already centuries old."],
    center:[28,0,1],points:[[-9.14,38.72,"里斯本","Lisbon"],[-18,27],[-23.5,15,"佛得角","Cape Verde"],[-32,-12],[-16,-30],[18.47,-34.36,"好望角","Cape of Good Hope"],[22,-36],[32,-32],[36,-23],[41,-15],[39.1,-3.2,"马林迪","Malindi"],[58,4],calicut],source:"https://www.worldhistory.org/Vasco_da_Gama/",
    record:{
      date:"1497-07-08", endDate:"1498-05-20", datePrecision:"day", calendar:"julian", region:"europe", geoPrecision:"route",
      detail:{
        backgroundZh:"葡萄牙王室在发现好望角后谋求绕开中东中间环节、由大西洋海路直通印度洋香料市场。",
        backgroundEn:"After rounding the Cape, the Portuguese Crown dispatched Vasco da Gama to open a direct ocean route to Indian Ocean spice markets.",
        processZh:"1497 年 7 月 8 日达·伽马率四船 170 人自里斯本起航，迂回南大西洋绕好望角至东非马林迪，借助当地领航员历时 23 天顺季风于 1498 年 5 月 20 日抵达印度古里附近。",
        processEn:"Departing Lisbon on 8 July 1497 with four ships and 170 men, da Gama rounded the Cape of Good Hope to Malindi and, guided 23 days across the Indian Ocean by a local pilot, reached Calicut on 20 May 1498.",
        impactZh:"首次打通西欧绕非直达南亚的商业海路，开启了葡萄牙印度洋贸易网络扩张与跨洋地缘变局。",
        impactEn:"The expedition opened the direct sea link between Atlantic Europe and South Asia, reshaping Indian Ocean commerce."
      },
      phases:[
        {date:"1497-07-08", zh:"率四船约 170 人自里斯本起航", en:"Sails from Lisbon with four ships and 170 crewmen"},
        {date:"1498-05-20", zh:"横渡印度洋抵印度古里附近", en:"Reaches near Calicut, India"}
      ],
      disputes:{
        zh:"采用儒略历（1497-07-08 出发、1498-05-20 抵印）；返抵里斯本在 1499 年，航线为绕借南大西洋风带概略示意。",
        en:"Dates follow the Julian calendar; the return voyage reached Lisbon in 1499."
      },
      sources:[
        {title:"The Mariners' Museum and Park · Ages of Exploration: Vasco da Gama", url:"https://exploration.marinersmuseum.org/subject/vasco-da-gama/", retrieved:"2026-12-13"}
      ],
      reviewStatus:"sourced"
    }
  },
  {
    year:1519,title:["首次环球航行","The First Circumnavigation"],tag:["大航海时代","Age of Exploration"],
    description:["麦哲伦率船队西行，穿过南美洲南端的海峡。1522 年，埃尔卡诺带领维多利亚号返回西班牙。","Magellan led a fleet west through the strait at the tip of South America. In 1522 Elcano brought the Victoria back to Spain."],
    note:["麦哲伦在菲律宾去世，船队继续驶向香料群岛。最初出发的五艘船中，只有维多利亚号完成环球航行。","Magellan died in the Philippines. The expedition continued to the Spice Islands. Of the five ships that set out, only the Victoria completed the circuit."],
    center:[-65,-9,0.96],points:[[-6.35,36.78,"桑卢卡尔","Sanlúcar"],[-17,28],[-26,1],[-43.17,-22.9,"里约热内卢","Rio de Janeiro"],[-58,-41],[-68,-52.4,"麦哲伦海峡","Strait of Magellan"],[-74,-53],[-85,-34],[-123,-12],[-168,5],[144.8,13.5,"关岛","Guam"],[124,10.3,"宿务","Cebu"],[127,0.6,"香料群岛","Spice Islands"],[125,-10],[95,-28],[57,-36],[20,-36,"非洲南端","Southern Africa"],[1,-24],[-24,15],[-17,31],[-6.35,36.78]],source:"https://www.loc.gov/resource/gdcwdl.wdl_03972/",
    record:{
      date:"1519-09-20", endDate:"1522-09-06", datePrecision:"day", calendar:"julian", region:"europe", geoPrecision:"route",
      detail:{
        backgroundZh:"16 世纪初西班牙与葡萄牙竞逐通往亚洲香料群岛的航线，麦哲伦获西班牙王室资助筹建向西跨越美洲与大洋的五艘船队。",
        backgroundEn:"Seeking a western route to the Spice Islands for Spain, Ferdinand Magellan assembled a five-ship expedition.",
        processZh:"1519 年 9 月 20 日船队由约 200 名船员乘五艘船自桑卢卡尔启航，经麦哲伦海峡横渡太平洋抵关岛与宿务；麦哲伦遇难后，余部抵香料群岛并于 1522 年 9 月 6 日仅余 18 人驾“维多利亚”号返抵西班牙。",
        processEn:"Leaving Sanlúcar on 20 September 1519 with five ships and roughly 200 men, the fleet crossed the Strait of Magellan and the Pacific; after Magellan died in the Philippines, the Victoria returned on 6 September 1522 with 18 survivors.",
        impactZh:"航行首次实证三大洋彼此贯通并促成跨太平洋航路开辟，成为近代全球海洋史与制图学的重要分水岭。",
        impactEn:"The voyage demonstrated the navigable interconnection of Earth’s oceans and reshaped global cartography and maritime history."
      },
      phases:[
        {date:"1519-09-20", zh:"五艘船队自西班牙桑卢卡尔起航西行", en:"Five-ship fleet departs Sanlúcar de Barrameda"},
        {date:"1522-09-06", zh:"“维多利亚”号与 18 名幸存者返抵西班牙完成环球", en:"Victoria returns to Sanlúcar with 18 survivors"}
      ],
      disputes:{
        zh:"采用儒略历（1519-09-20 至 1522-09-06）。关于出发准确总人数各史料略有出入；因向西绕地球一周，船员返抵时发现日志日期与西班牙当地相差一日。",
        en:"Dates follow the Julian calendar; accounts vary slightly on initial crew totals, and westward circumnavigation produced a one-day logbook offset upon return."
      },
      sources:[
        {title:"The Mariners' Museum and Park · Ages of Exploration: Ferdinand Magellan", url:"https://exploration.marinersmuseum.org/subject/ferdinand-magellan/", retrieved:"2026-12-13"},
        {title:"Library of Congress (World Digital Library) · Magellan’s First Circumnavigation", url:"https://www.loc.gov/resource/gdcwdl.wdl_03972/", retrieved:"2026-12-13"}
      ],
      reviewStatus:"sourced"
    }
  },
  {
    year:1804,title:["穿越北美大陆","Across North America"],tag:["北美探险","North America"],
    description:["刘易斯和克拉克率队沿密苏里河逆流而上，在原住民向导和社群的帮助下翻越落基山脉，抵达太平洋。","Lewis and Clark traveled up the Missouri River. Indigenous guides and communities helped the expedition cross the Rockies and reach the Pacific."],
    note:["考察队在曼丹人和希达察人村落附近过冬。1805 年，他们循哥伦比亚河水系西行，在海岸附近修建了克拉特索普堡。","The party wintered near Mandan and Hidatsa villages. In 1805 it followed the Columbia River system west and built Fort Clatsop near the coast."],
    center:[-107,44,1.45],points:[[-90.1,38.8,"杜波依斯营地","Camp Dubois"],[-94.6,39.1],[-96,41.3],[-100.6,46.8],[-101.4,47.3,"曼丹堡","Fort Mandan"],[-106,48],[-111.3,47.5,"大瀑布","Great Falls"],[-112.9,44.97],[-115.6,46.5],[-119,46.2],[-122.7,45.6],[-123.88,46.13,"克拉特索普堡","Fort Clatsop"]],source:"https://www.nps.gov/lecl/index.htm",
    record:{
      date:"1804", endDate:"1806", datePrecision:"year", calendar:"gregorian", region:"north-america", geoPrecision:"route",
      detail:{
        backgroundZh:"1803 年“路易斯安那购地”后，美国政府派遣刘易斯与克拉克探险队测绘密苏里河至太平洋岸的西部地形与原住民政情。",
        backgroundEn:"After the 1803 Louisiana Purchase, the U.S. dispatched Meriwether Lewis and William Clark to survey the Missouri and Columbia basins.",
        processZh:"1804 年探险队自杜波依斯营地溯密苏里河至曼丹堡越冬，1805 年在萨卡加维亚等原住民协助下越过落基山脉抵太平洋建克拉特索普堡，并于 1806 年返抵东部。",
        processEn:"Departing Camp Dubois in 1804 to winter at Fort Mandan, the party crossed the Rockies with Indigenous aid to reach the Pacific at Fort Clatsop in 1805 and returned in 1806.",
        impactZh:"探险队留下了系统地理博物记录，同时揭开了美利坚合众国大规模向西部原住民领地扩张的序幕。",
        impactEn:"The survey mapped western North America while foreshadowing rapid U.S. expansion across Indigenous homelands."
      },
      phases:[
        {date:"1804", zh:"沿密苏里河西行至曼丹堡越冬", en:"Ascends the Missouri River to Fort Mandan"},
        {date:"1806", zh:"历 1805 抵太平洋后于 1806 年往返归来", en:"Returns east in 1806 after reaching the Pacific"}
      ],
      disputes:{
        zh:"地图仅绘制西行至太平洋岸主线，未重绘 1806 年东返路线；“路易斯安那购地”属 1803 年，匹配近邻底图背景。",
        en:"Map traces the westbound route to Fort Clatsop rather than split 1806 return tracks."
      },
      sources:[
        {title:"National Park Service · Lewis and Clark National Historic Trail", url:"https://www.nps.gov/lecl/index.htm", retrieved:"2026-12-13"},
        {title:"National Park Service · Lewis and Clark History & Culture", url:"https://www.nps.gov/lecl/learn/historyculture/index.htm", retrieved:"2026-12-13"}
      ],
      reviewStatus:"sourced"
    }
  },
  {
    year:1869,title:["横贯大陆铁路","Rails Across America"],tag:["工业时代","Industrial Age"],
    description:["两支铁路建设队在犹他州普罗蒙特里峰会合。来自中国、爱尔兰等地的工人铺设了跨越山脉和荒漠的铁轨。","Rail crews met at Promontory Summit in Utah. Workers from China, Ireland and elsewhere laid tracks across mountains and deserts."],
    note:["1869 年 5 月 10 日，中央太平洋铁路和联合太平洋铁路在这里接轨。图中展示从萨克拉门托到奥马哈的主要区段。","On May 10, 1869, the Central Pacific and Union Pacific lines joined here. The map traces the main sections from Sacramento to Omaha."],
    center:[-109,41,1.7],points:[[-121.49,38.58,"萨克拉门托","Sacramento"],[-119.8,39.5],[-116,40.9],[-112.55,41.62,"普罗蒙特里峰","Promontory"],[-109.5,41.5],[-104.82,41.14,"夏延","Cheyenne"],[-100.8,41.1],[-95.94,41.26,"奥马哈","Omaha"]],source:"https://www.nps.gov/gosp/index.htm",
    record:{
      date:"1869-05-10", datePrecision:"day", calendar:"gregorian", region:"north-america", geoPrecision:"route",
      detail:{
        backgroundZh:"美国政府资助中央太平洋（东向）与联合太平洋（西向）两家公司双向并进，修筑连接太平洋岸与中东部铁路网的横贯大陆铁路。",
        backgroundEn:"Backed by federal charters, the Central Pacific and Union Pacific companies built east and west to connect California with the Missouri River railhead.",
        processZh:"1869 年 5 月 10 日两支筑路大军在犹他州普罗蒙特里峰举行接轨仪式（Last Spike）；中国、爱尔兰等各地铁路工人承担了极其艰巨的穿山凿道工段。",
        processEn:"On 10 May 1869 the lines joined at Promontory Summit, Utah, capping years of arduous mountain and desert construction powered largely by Chinese, Irish, and other laborers.",
        impactZh:"干线贯通把横贯北美行程压缩至数日，加速美国西部开发整合，同时也深刻冲击了平原原住民的土地与生计。",
        impactEn:"Completing the line cut cross-continental travel to days, reshaping U.S. settlement, commerce, and Plains Indigenous lands."
      },
      phases:[
        {date:"1869-05-10", zh:"两家公司铁路在犹他州普罗蒙特里峰会师接轨", en:"Central Pacific and Union Pacific meet at Promontory Summit"}
      ],
      disputes:{
        zh:"1869 年 5 月 10 日为普罗蒙特里接轨仪式日；全线部分枢纽桥梁稍晚方完全直通。",
        en:"10 May 1869 marks the Last Spike ceremony between Sacramento and Omaha."
      },
      sources:[
        {title:"National Park Service · Golden Spike National Historical Park: History & Culture", url:"https://www.nps.gov/gosp/learn/historyculture/index.htm", retrieved:"2026-12-13"},
        {title:"National Park Service · Golden Spike National Historical Park", url:"https://www.nps.gov/gosp/index.htm", retrieved:"2026-12-13"}
      ],
      reviewStatus:"sourced"
    }
  },
  {
    year:1924,title:["首次环球飞行","Around the World by Air"],tag:["航空时代","Age of Aviation"],
    description:["四架双翼飞机从西雅图出发，向西飞越太平洋。历时 175 天，两架飞机完成了首次环球飞行。","Four biplanes left Seattle heading west across the Pacific. After 175 days, two had completed the first flight around the world."],
    note:["飞行员沿途在浮筒与机轮之间切换，以适应海面和陆地起降。地图选取了这次多段飞行的部分停靠点。","Crews exchanged pontoons for wheels as they moved between water and land. The map shows a selection of stops from the many legs of the flight."],
    center:[145,38,0.95],points:[seattle,[-135,57],[-166.5,53.9,"荷兰港","Dutch Harbor"],[174,52],[156,50],[139.7,35.7,"东京","Tokyo"],[121.5,31.2,"上海","Shanghai"],[105.8,21],[96.1,16.8],[88.36,22.57,"加尔各答","Calcutta"],[67,25],[44.4,33.3,"巴格达","Baghdad"],[29,41],[2.35,48.86,"巴黎","Paris"],[-3,58],[-21.94,64.14,"雷克雅未克","Reykjavík"],[-45.4,60],[-60,53],[-71.1,42.36,"波士顿","Boston"],[-95,32],[-118.25,34],[-122.33,47.61]],source:"https://airandspace.si.edu/stories/editorial/story-first-flight-around-world",
    record:{
      date:"1924-04-06", endDate:"1924-09-28", datePrecision:"day", calendar:"gregorian", region:"north-america", geoPrecision:"route",
      detail:{
        backgroundZh:"一战后远程航空探险兴起，美国陆军航空勤务队经一年多筹备，调集四架道格拉斯双翼机尝试人类首次环球飞行。",
        backgroundEn:"After more than a year of global logistical planning, the U.S. Army Air Service dispatched four Douglas World Cruiser biplanes on the first aerial circumnavigation attempt.",
        processZh:"1924 年 4 月 6 日八名机组人员自西雅图向西起飞，经荷兰港、东京、上海、加尔各答、巴格达、巴黎、雷克雅未克与波士顿，沿途换装浮筒与机轮，于 9 月 28 日历时 175 天、净飞 371 小时 11 分、航程 27,550 英里返抵西雅图。",
        processEn:"Leaving Seattle on 6 April 1924, eight aviators flew westward via Dutch Harbor, Tokyo, Shanghai, Calcutta, Baghdad, Paris, Reykjavík, and Boston, returning on 28 September after 175 days (371 hours 11 minutes flown over 27,550 miles).",
        impactZh:"虽有两架飞机中途失事受损（无人员遇难），其余两架仍顺利飞完全程，确立了跨洋洲际航行的重要里程碑。",
        impactEn:"Despite two aircraft losses en route with no fatalities, the completion proved the viability of intercontinental aviation."
      },
      phases:[
        {date:"1924-04-06", zh:"四架道格拉斯双翼机自西雅图起飞向西航行", en:"Four biplanes depart Seattle heading west"},
        {date:"1924-09-28", zh:"历时 175 天返抵西雅图，完成首次环球飞行", en:"Returns to Seattle after 175 days"}
      ],
      disputes:{
        zh:"仅“芝加哥号”与“新奥尔良号”完整飞完全程；路线选取 22 个航点中的代表性城市港口示意。",
        en:"Two of the four original aircraft completed the full circuit; the plotted line displays representative waypoints."
      },
      sources:[
        {title:"Smithsonian National Air and Space Museum · The Story of the First Flight Around the World", url:"https://airandspace.si.edu/stories/editorial/story-first-flight-around-world", retrieved:"2026-12-13"}
      ],
      reviewStatus:"sourced"
    }
  }
];
