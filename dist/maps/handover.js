// Hong Kong and Macao follow the joint declarations recorded by the UN Treaty Collection.
export const HANDOVER_SOURCE = "https://treaties.un.org/Pages/HistoricalInfo.aspx?clang=_en";
export const TIBET_SOURCE = "https://www.xizang.gov.cn/xwzx_406/ztzl_416/cxzt/xzzzqrmzffzyjzx/zxdt/gwyfzyjzx/202108/t20210831_257292.html";
export const CHINA = "People's Republic of China";

// Exact [start, end) day-precision regional transitions (YYYYMMDD, start inclusive, end exclusive).
// Preserves all existing HK / Macao / Tibet rules while enabling Phase 2 Europe & global date matching.
export const REGIONAL_TRANSITIONS = [
  {bit: 4, start: 19231029, end: Infinity, from: ["Constantinople & Straits (Allied occupation)", "Ottoman Sultanate"], to: "Republic of Turkey", owner: "Republic of Turkey", stripStyle: true},
  {bit: 8, start: 19630916, end: Infinity, from: ["Malaya"], to: "Malaysia", owner: "Malaysia"},
  {bit: 16, start: 19901003, end: Infinity, from: ["East Germany", "West Germany"], to: "Germany", owner: "Germany"},
  {bit: 32, start: 19970517, end: Infinity, from: ["Zaire"], to: "Democratic Republic of the Congo", owner: "Democratic Republic of the Congo"},
  {bit: 64, start: -Infinity, end: 19970517, from: ["Democratic Republic of the Congo"], to: "Zaire", owner: "Zaire"},
  {bit: 128, start: -Infinity, end: 19920303, from: ["Bosnia and Herzegovina"], to: "Yugoslavia", owner: "Yugoslavia"},
  {bit: 256, start: -Infinity, end: 19920427, from: ["Federal Republic of Yugoslavia"], to: "Yugoslavia", owner: "Yugoslavia"},
  {bit: 512, start: -Infinity, end: 19930524, from: ["Eritrea"], to: "Ethiopia", owner: "Ethiopia"},
  {bit: 1024, start: -Infinity, end: 19930913, from: ["West Bank (partial Palestinian self-rule)"], to: "West Bank (Israeli occupation)", owner: "Israel"},
  {bit: 2048, start: -Infinity, end: 19930913, from: ["Gaza Strip (partial Palestinian self-rule)"], to: "Gaza (Israeli occupation)", owner: "Israel"},
  // WWII exact [start, end) date transitions (only match unique wartime occupation labels)
  {bit: 4096, start: -Infinity, end: 19390315, from: ["Czechoslovakia (German occupation)"], to: "Czechoslovakia", owner: "Czechoslovakia", stripStyle: true},
  {bit: 8192, start: -Infinity, end: 19390407, from: ["Albania (Italian occupation)"], to: "Albania", owner: "Albania", stripStyle: true},
  {bit: 16384, start: -Infinity, end: 19390901, from: ["Poland (German occupation)", "Eastern Poland (Soviet occupation)"], to: "Poland", owner: "Poland", stripStyle: true},
  {bit: 32768, start: -Infinity, end: 19400409, from: ["Denmark (German occupation)"], to: "Denmark", owner: "Denmark", stripStyle: true},
  {bit: 65536, start: -Infinity, end: 19400409, from: ["Norway (German occupation)"], to: "Norway", owner: "Norway", stripStyle: true},
  {bit: 131072, start: -Infinity, end: 19400515, from: ["Netherlands (German occupation)"], to: "Netherlands", owner: "Netherlands", stripStyle: true},
  {bit: 262144, start: -Infinity, end: 19400515, from: ["Belgium (German occupation)"], to: "Belgium", owner: "Belgium", stripStyle: true},
  {bit: 524288, start: -Infinity, end: 19400515, from: ["Luxembourg (German occupation)"], to: "Luxembourg", owner: "Luxembourg", stripStyle: true},
  {bit: 1048576, start: -Infinity, end: 19400622, from: ["Northern France (German occupation)", "Vichy France"], to: "France", owner: "France", stripStyle: true},
  {bit: 2097152, start: -Infinity, end: 19430908, from: ["Northern Italy (German occupation / RSI)", "Southern Italy (Allied-controlled)"], to: "Italy", owner: "Italy", stripStyle: true},
  {bit: 4194304, start: 19440825, end: Infinity, from: ["France (German occupation)"], to: "France", owner: "France", stripStyle: true},
  // Decolonization exact [start, end) date transitions
  {bit: 8388608, start: 19750625, end: Infinity, from: ["Mozambique (Portugal)"], to: "Mozambique", owner: "Mozambique"},
  {bit: 16777216, start: 19751111, end: Infinity, from: ["Angola (Portugal)"], to: "Angola", owner: "Angola"},
];

export function handoverStatus({year, month = 0, day = 0}) {
  const date = year * 10000 + (month || 1) * 100 + (day || 1);
  const hongKongOwner = date >= 19970701 ? CHINA : "United Kingdom";
  const tibetAfterAgreement = date >= 19510523;
  let regionalKey = (hongKongOwner === CHINA ? 1 : 0) + (tibetAfterAgreement ? 2 : 0);
  for (const t of REGIONAL_TRANSITIONS) {
    if (date >= t.start && date < t.end) regionalKey |= t.bit;
  }
  return {
    date,
    regionalKey,
    hongKongOwner,
    macaoOwner: date >= 19991220 ? CHINA : "Portugal",
    showMacao: year >= 1994,
    tibetAfterAgreement
  };
}

export function applyRegionalDates(rows, status) {
  const key = status.regionalKey ?? 0;
  return rows.map(row => {
    if (row[0] === "Hong Kong" && status.hongKongOwner === CHINA)
      return [row[0], CHINA, ...row.slice(2)];
    if (row[0] === "Tibet (de facto local administration)" && status.tibetAfterAgreement) {
      const tail = row.slice(2);
      if (typeof tail.at(-1) === "string") tail.pop();
      return ["Tibet", CHINA, ...tail, "approximate"];
    }
    for (const t of REGIONAL_TRANSITIONS) {
      if ((key & t.bit) && t.from.includes(row[0])) {
        const tail = row.slice(2);
        if (t.stripStyle && typeof tail.at(-1) === "string") tail.pop();
        return [t.to, t.owner, ...tail];
      }
    }
    return row;
  });
}
