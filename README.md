# 时境 · ChronAtlas

**交互式世界历史地图 · Interactive world history atlas**

一个零构建的中英双语历史地图站点：3D 地球与 2D 疆域图同屏，500 条可溯源事件、484 幅历史疆域快照、86 座带一手史籍引文的都城、21 张时期导览卡，全部数据随时间轴联动。

A zero-build, bilingual world-history atlas: a 3D globe and 2D territory maps side by side, driven by one timeline across 500 sourced events, 484 territory snapshots, 86 capitals with verbatim primary-history citations, and 21 period guide cards.

![时境 3D 地球与丝绸之路](docs/images/globe-silk-road.jpg)

---

## 在线预览 · Live

**https://cjfskyqt.github.io/chronatlas/**

> 该站点由本仓库 `dist/` 目录经 GitHub Pages 发布（`gh-pages` 分支，源为 `main`）。仓库 `main` 分支是数据与脚本的源，`gh-pages` 只是构建产物的发布副本；改动 `dist/` 后需重新发布。线上实测（2026-12-31，Pages 状态 `built`）：首页与数据文件全部可取，500 条事件、86 条都城、115 条引文、21 张导览卡在浏览器端正常加载，console 无报错。

**仓库地址**：https://github.com/cjfskyQT/chronatlas

---

## 项目定位 · What this is

对标 [Running Reality](https://runningreality.org/) 的交互式历史地图，并针对它的短板做三件事：

| | Running Reality 网页端 | 时境 ChronAtlas |
| :--- | :--- | :--- |
| **动画** | 无播放/暂停/倍速，只能手动步进 | 网页端原生动画：时间轴播放、1×/2×/4× 倍速、疆域渐进变迁 |
| **语言** | 纯英文界面 | 完整双语，**中英文分别撰写**，不是机翻 |
| **内容广度** | 偏军事政治与欧美史 | 11 类主题、12 个区域，500 条事件 |
| **说明深度** | Factoid 短句 + 维基摘录 | 事件含背景/经过/影响/争议/出处；**都城附一手史籍卷次与逐字校验的原文引文** |
| **可核验性** | 边界无逐图出处说明 | 100 幅世界底图逐图附双语说明与几何出处（`dist/maps/sources.json`，100 条中英齐备），并有可重放的补丁文件；284 期中国分期图层各带双语分期名、史料来源与局限声明 |

---

## 核心能力 · Features

- **双视图联动**：3D 地球（球面投影 + 地形晕渲）与 2D 疆域图共享同一时间轴，可任意切换、缩放、拖动。
- **时间轴与疆域演变**：底栏时间轴覆盖前 3000 年至今，拖动即进入疆域模式，按最近的资料年份取图；播放键按资料年代演变。
- **11 类事件筛选 + 全站检索**：政权与疆域、战争与冲突、科技与发明、变法与改革、制度与法律、革命与起义、外交与条约、贸易与交通、探索与迁徙、文化与宗教、自然灾害。
- **都城标注**：疆域模式下标出当年在用的都城（金色圆点），点击查看朝代、今地、都城时期、说明、坐标口径与一手史籍出处。
- **时期导览卡**：21 张，每张写明起止年代、当期都城、期内大事与本期说明，中英文各自撰写。
- **数据源与声明页**：逐项列出内容、来源、授权与口径说明，并列出"已核对但未纳入产物"的来源及其理由。
- **专题导览与收藏**：丝绸之路等专题导览、事件收藏夹、URL 哈希深链接（日期 + 经纬度 + 缩放）。

![都城标注与都城卡片](docs/images/capital-marker-card.jpg)

*疆域模式公元 100 年：金色圆点是当年在用的都城，右侧卡片给出都城时期、坐标口径与一手史籍引文。*

![时期导览卡](docs/images/period-guide-card.jpg)

*时期导览卡（唐）：起止年代、当期都城（高亮当前年份）、本期说明与期内大事。英文版见 [period-guide-card-en.jpg](docs/images/period-guide-card-en.jpg)。*

---

## 数据规模 · Dataset

以下数字为实测统计（2026-12-31）：

| 项目 | 数量 | 说明 |
| :--- | ---: | :--- |
| 事件条目 | 500 | 12 条内置事件 + 39 个事件包文件共 488 条，id 全局唯一 |
| 事件类型 | 11 | 政权与疆域、战争与冲突、科技与发明、变法与改革、制度与法律、革命与起义、外交与条约、贸易与交通、探索与迁徙、文化与宗教、自然灾害 |
| 覆盖区域 | 12 | 东亚、欧洲、南亚、东南亚、中亚、西亚、北非、撒哈拉以南非洲、北美、南美、中美洲加勒比、大洋洲 |
| 疆域快照 | 484 | 世界宏观图 100 幅 + 近景特写 100 幅 + 中国分期图层 284 期（春秋战国 72 / 秦唐 170 / 明清 30 / 民国 12）；世界图的逐图双语说明与几何出处见 `dist/maps/sources.json`（100 条），分期层的双语分期名、来源与说明在 `dist/maps/china-stages.js`（284 期逐期可取来源行） |
| 疆域补丁 | 100 | `map_patches/{year}.patch.json`，逐图双语说明 + 史料链接 + 有序操作 |
| 都城 | 86 | 每条附一手史籍卷次 |
| 一手引文 | 115 | 逐字取自卷次正文，构建时校验 |
| 时期导览卡 | 21 | 收录期内大事 77 处引用（68 条不重复事件） |
| 城市坐标 | 7 342 | Natural Earth 1:10m 居民点 + 海岸线 + 河流 |
| 站点体积 | 87.2 MB / 585 文件 | `dist/` 全量 |

---

## 史籍引文核验 · Citation verification

这是本项目最硬的一条规则：**都城标注不允许出现"地名出现在某卷"却"该地是不是都城"含糊其辞的情况。**

- 每条都城数据记录 **卷次 + 该卷证明都城地位的原文句子**。
- 引文全部于 2026-12-29 从 zh.wikisource.org 的卷次正文（繁体原文）中**逐字抄录**，不使用记忆重写的句子。
- 构建脚本 `rebuild_capitals.py` 对每条引文做**逐字比对**，不匹配即构建失败（exit 1），杜绝错误引文进入产物。
- 卷次缓存 145 条（含《史记》《汉书》《后汉书》《三国志》《晋书》《魏书》《隋书》《旧唐书》《新唐书》《宋史》《金史》《辽史》《元史》《明史》《清史稿》《资治通鉴》《梁书》，以及《临时政府公报》《国民政府还都宣言》《迁都南京宣言书》《中华人民共和国宪法》《中国人民政治协商会议第一届全体会议宣言》《太平天国革命战争史》）。

例：

> 《汉书》卷一下 · 高帝纪 —— 「自櫟陽徙都長安。」
> 《清史稿》卷一 —— 「三月庚午，遷都瀋陽，凡五遷乃定都焉，是曰盛京。」
> 《中华人民共和国宪法》第一百四十三条 —— 「中华人民共和国首都是北京。」

现代条目不借古代史籍；后金（赫图阿拉 / 沈阳 / 辽阳）从"明"拆出为独立朝代，太平天国天京从"清"拆出，彭城改标"西楚"。

极少数条目（春秋越国都城**琅琊**、**吴**）在可用卷次中没有直接记载迁都的句子，其引文只证明该地望与相关事迹，都城归属在卡片与声明页中另行写明。

---

## 数据来源与授权 · Sources and licences

| 内容 | 来源 | 授权 |
| :--- | :--- | :--- |
| 疆域底图 | [A. Ourednik · Historical Basemaps](https://github.com/aourednik/historical-basemaps) | GPL-3.0 |
| 分期图层与都城点位 | [江山时序 · Jiangshan Atlas](https://github.com/DeanChensj/jiangshan-map) | GPL-3.0 |
| 海岸线、河流与城市坐标 | [Natural Earth](https://www.naturalearthdata.com/) | 公有领域 |
| 都城史料出处 | [维基文库](https://zh.wikisource.org/) · 二十四史及清史稿等 | 公有领域 |
| 地表影像与地形 | NASA Blue Marble · Esri World Imagery / Relief | 各自条款 |
| 三维引擎 | [Three.js](https://threejs.org/) | MIT |
| 事件条目 | 本项目自有事件库 | GPL-3.0 |

**已核对但未纳入产物的来源**

- **CHGIS V6（哈佛）**：仅供学术研究免费使用，禁止商业使用、转售与再分发 → 其派生的郡州府边界**不进入**本项目产物。
- **谭其骧《中国历史地图集》**：衍生包授权不清 → 仅作核对参考，**不作为图层来源**。

完整声明见站内"使用说明与资料来源"页：

![数据来源与授权](docs/images/sources-and-licences.jpg)

---

## 目录结构 · Layout

```
chronatlas/
├── dist/                  # 零构建静态站点（原生 ESM，无打包器）
│   ├── index.html
│   ├── app.js globe.js territory.js inspector.js …   # 运行时
│   ├── maps/              # 疆域快照、政权配色、分期图层、都城/导览/声明页模块
│   └── data/              # 事件包、都城、导览卡、档案、城市与地名数据
├── map_patches/           # 100 份疆域补丁（双语说明 + 史料链接 + 有序操作）
│   └── README.md          # 补丁格式与重建流程
├── prepare_maps.py        # 疆域管线：校验上游 GeoJSON → 应用补丁 → 生成宏观/近景
├── prepare_profiles.py    # 政权档案管线
└── *.md                   # 开发计划与专项规划
```

**地图改动必须走 `prepare_maps.py` + `map_patches/` 管线**，禁止手改 `dist/maps/*.json`；边界为近似范围，不插值控制点。

---

## 本地运行 · Running locally

`dist/` 是纯静态站点，任意静态服务器即可：

```powershell
python -m http.server 8432 --directory chronatlas\dist
# 打开 http://127.0.0.1:8432/
```

### 回归门禁

改前端后必须三项全绿（工具脚本在**同级目录** `atlas-tools/`，未纳入本仓库版本控制）：

```powershell
$env:NODE_PATH = 'E:\DeepSeekH\3DHISTORY\atlas-tools\node_modules'
node atlas-tools\check.cjs    # 交互全流程 + 编辑器往返 + console errors
node atlas-tools\deep.cjs     # 深度档案与地图一致性
node atlas-tools\preview.cjs  # 桌面/移动端渲染截图
```

三者退出码均为 0，且浏览器 console `errors` 为空，才算通过。

---

## 已知限制 · Known limits

- 历史疆域为**示意性近似**，不是测绘成果，也不用于任何领土主张；虚线面表示概略范围或地方治理。
- 都城坐标落在古城遗址点或今地城市索引上，条目之间口径不完全一致，卡片内逐条注明。
- 484 幅疆域快照的关键年之间保留图源精度，视觉上只改变透明度，**不插值控制边界**。
- 事件库仍在扩充，部分时期（如东晋十六国、西晋）导览卡的大事条目偏少。
- 中英文分别撰写，详略不逐句对应。

---

## 许可 · Licence

本项目代码与地图数据以 **GPL-3.0** 发布（见 [`dist/maps-license.txt`](dist/maps-license.txt)）。Three.js 以 MIT 许可内置（见 [`dist/three-license.txt`](dist/three-license.txt)）。公有领域史料引用部分不另设授权。

## English overview

**ChronAtlas** is a zero-build, bilingual interactive atlas of world history. A 3D globe and 2D territory maps share a single timeline spanning 3000 BCE to the present, with 500 sourced events across 12 regions and 11 themes, 484 territory snapshots, 86 capitals, and 21 period guide cards.

What makes it different from comparable sites:

- **Full Chinese and English, written independently** — the English is not a machine translation of the Chinese.
- **Playable time axis** with speed control, and territory transitions that follow the mapped snapshots rather than interpolated borders.
- **Verifiable citations** — every capital carries the volume of a primary history and the sentence from that volume attesting its capital status, copied verbatim and checked character by character at build time.
- **Licence-clean layers** — CHGIS-derived prefectural boundaries and the Tan Qixiang atlas are deliberately excluded because their redistribution terms do not allow it; both exclusions are stated in the in-app sources page.

The map is a teaching and research aid. Its borders are schematic approximations and carry no territorial claim.

Licence: GPL-3.0 for the code and map data; Three.js is bundled under MIT; primary-history quotations are public domain.
