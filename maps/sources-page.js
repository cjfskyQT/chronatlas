// Data sources and licence statement.
//
// Everything the map draws is listed here with its licence, so the reader
// can see which layers are redistributable and which are not.
//
// Licence notes that were verified against the upstream project during the
// 2026-12-29 audit:
//   * CHGIS V6 (Harvard) allows free academic use but forbids commercial
//     use, resale and redistribution. The China prefecture-level boundaries
//     derived from it are therefore NOT part of this build.
//   * The Jiangshan Atlas polity layer and city point data are GPL-3.0 and
//     are redistributed here with attribution.
//   *谭其骧《中国历史地图集》has an unclear licence and is used only for
//     cross-checking, never as a product layer.

export const SOURCE_ROWS = [
  {
    id: "basemap",
    zh: {
      title: "疆域底图",
      source: "A. Ourednik · Historical Basemaps",
      license: "GPL-3.0",
      note: "政权轮廓来自上游开放数据集，按本项目 prepare_maps.py + map_patches/ 管线重建与纠偏，边界为示意性近似，非测绘成果。"
    },
    en: {
      title: "Territory basemap",
      source: "A. Ourednik · Historical Basemaps",
      license: "GPL-3.0",
      note: "Polity outlines come from the upstream open dataset and are rebuilt and corrected through this project's prepare_maps.py and map_patches/ pipeline. Borders are schematic approximations, not survey-grade."
    },
    url: "https://github.com/aourednik/historical-basemaps"
  },
  {
    id: "jiangshan",
    zh: {
      title: "分期图层与都城点位",
      source: "江山时序 · Jiangshan Atlas",
      license: "GPL-3.0",
      note: "中国分期图层（春秋战国 72 期、秦至明初 170 期、明清 30 期、民国 12 期）与都城点位取自上游项目，按本项目管线重建。都城点位属上游可再分发的「古地名」类数据；上游基于 CHGIS/Hartwell 派生的郡州府边界未纳入本项目产物。"
    },
    en: {
      title: "Phase layers and capital points",
      source: "Jiangshan Atlas",
      license: "GPL-3.0",
      note: "The China phase layers (72 Spring-and-Autumn/Warring-States stages, 170 Qin-to-early-Ming, 30 Ming-Qing and 12 Republic stages) and the capital point data come from the upstream project and are rebuilt through this project's pipeline. The capital points fall in the upstream redistributable toponymy class; the CHGIS/Hartwell-derived prefecture boundaries are not included in this build."
    },
    url: "https://github.com/DeanChensj/jiangshan-map"
  },
  {
    id: "geography",
    zh: {
      title: "海岸线、河流与城市坐标",
      source: "Natural Earth",
      license: "公有领域",
      note: "1:10m 海岸线、河流与城市点用于定位。都城标记落在古城遗址点而非今地市中心；相差较大的条目在都城卡片中注明坐标口径。"
    },
    en: {
      title: "Coastlines, rivers and city coordinates",
      source: "Natural Earth",
      license: "Public domain",
      note: "1:10m coastlines, rivers and populated places are used for positioning. Capital markers sit on the ancient city site rather than on the present-day city centre, and entries that differ substantially state their coordinate basis in the capital card."
    },
    url: "https://www.naturalearthdata.com/"
  },
  {
    id: "primary",
    zh: {
      title: "都城史料出处",
      source: "维基文库 · 二十四史及清史稿等",
      license: "公有领域",
      note: "每条都城标注挂一到两条已实测打开并核对标题的卷次链接，并在数据中保留该卷证明都城地位的原文句子。全部引文于 2026-12-29 从卷次正文中逐字抄录；构建脚本对每条引文做逐字校验，不匹配即构建失败（当前 86 条都城、115 条引文）。"
    },
    en: {
      title: "Primary-history citations for the capitals",
      source: "Wikisource · Twenty-Four Histories and the Draft History of Qing",
      license: "Public domain",
      note: "Each capital carries one or two volume links that were opened and title-checked live, and the dataset keeps the sentence from that volume which attests the capital status. Every quote was copied verbatim out of the volume text on 2026-12-29, and the build verifies each quote character by character: a mismatch fails the build (86 capitals, 115 quotes at present)."
    },
    url: "https://zh.wikisource.org/"
  },
  {
    id: "guide",
    zh: {
      title: "时期导览卡与事件条目",
      source: "本项目自有事件库",
      license: "GPL-3.0",
      note: "导览卡的期名、起止、都城与说明为本项目撰写；期内大事取自本项目收录的 488 条事件及其自带出处。事件按中国坐标范围过滤，并以逐条列明的清单排除主题属于日本、朝鲜的条目（日本律令、迁都、武家政权、朝鲜王朝与文字、两国国内灾异等）；中国作为交战方或直接相关的事件保留。"
    },
    en: {
      title: "Period guide cards and event records",
      source: "This project's own event library",
      license: "GPL-3.0",
      note: "Period names, date ranges, capitals and notes on the guide cards are written for this project. The events inside each card come from the 488 event records collected here, with their own sources. Events whose subject is a Japanese or Korean polity, reform, capital, dynasty, script or disaster are left out by an explicit, auditable list; wars and treaties in which China was a party stay in."
    },
    url: ""
  },
  {
    id: "imagery",
    zh: {
      title: "地表影像与地形",
      source: "NASA Blue Marble · Esri World Imagery / Relief",
      license: "各自条款",
      note: "地球贴图仅作现代地理底图参考，不代表历史地表。"
    },
    en: {
      title: "Surface imagery and terrain",
      source: "NASA Blue Marble · Esri World Imagery / Relief",
      license: "Per-source terms",
      note: "The globe texture is a modern reference layer only and does not depict historical ground cover."
    },
    url: "https://science.nasa.gov/resource/blue-marble/"
  },
  {
    id: "engine",
    zh: {
      title: "三维引擎",
      source: "Three.js",
      license: "MIT",
      note: "零构建静态原生 ESM，未引入打包器。"
    },
    en: {
      title: "3D engine",
      source: "Three.js",
      license: "MIT",
      note: "Served as a zero-build static native-ESM site with no bundler."
    },
    url: "https://threejs.org/"
  }
];

// Sources that were consulted but deliberately kept out of the build.
export const EXCLUDED_ROWS = [
  {
    zh: {
      title: "CHGIS V6（哈佛）",
      reason: "仅供学术研究免费使用，禁止商业使用、转售与再分发，因此其派生的郡州府边界不进入本项目产物。"
    },
    en: {
      title: "CHGIS V6 (Harvard)",
      reason: "Free for academic research with no commercial use, resale or redistribution, so the prefecture-level boundaries derived from it are not part of this build."
    },
    url: "https://sites.fas.harvard.edu/~chgis/"
  },
  {
    zh: {
      title: "谭其骧《中国历史地图集》",
      reason: "衍生包授权不清，仅作核对参考，不作为图层来源。"
    },
    en: {
      title: "Tan Qixiang, Historical Atlas of China",
      reason: "Licence of the derived sheets is unclear, so it is used for cross-checking only and never as a layer source."
    },
    url: ""
  }
];

export const DISCLAIMERS = {
  zh: [
    "本图为教学与研究用途的历史示意，不是测绘成果，也不用于任何领土主张。",
    "历史疆域为近似范围：虚线面表示概略范围或地方治理，都护、羁縻与藩镇的控制程度各异。",
    "都城标记表示该城在所标注年代被用作都城或陪都；同一地点在不同朝代可能先后被不同政权用作都城，因此标记随时间切换。",
    "都城坐标落在古城遗址点而非今地市中心，读者应据此理解与现代城市的对应关系。",
    "都城出处的引文逐字取自所列卷次正文；极少数条目（春秋越国都城琅琊、吴）在可用卷次中没有直接记载迁都的句子，其引文只证明该地望与相关事迹，都城归属在卡片说明中另行注明。",
    "分期、年代与边界沿用通行史学纪年，可能与具体研究的断代存在差异。",
    "英文为独立撰写，非中文机译；两者在表述详略上不完全对应。",
    "各政权名称的中英文写法均采用本项目自有译名，未逐字对应原始史料。"
  ],
  en: [
    "This map is a teaching and research aid. It is not a survey product and carries no territorial claim.",
    "Historical borders are approximate: dashed areas mark generalized extents or local administration, and control varied across protectorates, indirectly administered lands and military circuits.",
    "A capital marker means the place served as a capital or an auxiliary capital in the years shown. The same place may have been used by different regimes in turn, so markers change with the timeline.",
    "Capital coordinates sit on the ancient site rather than on the present-day city centre; the capital card states the coordinate basis for each entry.",
    "Quotes in the capital citations are copied verbatim from the cited volumes. For a very few entries (Langya and Wu, capitals of the state of Yue in the Spring and Autumn period) no available volume states a move of the capital; the quote there establishes the place and its recorded doings only, and the capital claim is stated separately in the card.",
    "Phases, dates and borders follow conventional historical chronology and may differ from the periodisation of particular studies.",
    "The English text is written independently and is not a machine translation of the Chinese; the two do not correspond word for word in level of detail.",
    "Polity names in both languages are this project's own renderings and are not literal translations of the original sources."
  ]
};
