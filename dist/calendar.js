export const MIN_YEAR = -3000, MAX_YEAR = 2025;
// Historical numbering skips year zero. UTC arithmetic uses astronomical years.
const pad = n => String(n).padStart(2, "0");
export function encodeDate({year, month, day}) {
  let value = (year < 0 ? "-" : "") + String(Math.abs(year)).padStart(4, "0");
  if (month) value += "-" + pad(month);
  if (day) value += "-" + pad(day);
  return value;
}
function monthLength(year, month) {
  const date = new Date(0);
  date.setUTCFullYear(year > 0 ? year : year + 1, month, 0);
  return date.getUTCDate();
}
export function parseDate(value) {
  const match = /^(-?\d{1,4})(?:-(\d\d)(?:-(\d\d))?)?$/.exec(String(value));
  if (!match) return null;
  const year = Number(match[1]), month = Number(match[2] || 0), day = Number(match[3] || 0);
  if (!year || year < MIN_YEAR || year > MAX_YEAR || month > 12 || match[2] === "00" ||
      match[3] === "00" || day > monthLength(year, month)) return null;
  return {year, month, day};
}
export function stepDate(current, unit, direction) {
  const {year, month, day} = current;
  const time = new Date(0);
  const astronomical = year < 0 ? year + 1 : year;
  const deltaYears = Number(unit) || 0;
  time.setUTCFullYear(astronomical + direction * deltaYears,
    (month || 1) - 1 + (unit === "month" ? direction : 0),
    unit === "day" ? (day || 1) + direction : 1);
  const nextYear = time.getUTCFullYear();
  if (nextYear < MIN_YEAR + 1 || nextYear > MAX_YEAR) return current;
  const result = {year:nextYear <= 0 ? nextYear - 1 : nextYear, month:0, day:0};
  if (month || !deltaYears) result.month = time.getUTCMonth() + 1;
  result.day = unit === "day" ? time.getUTCDate() : Math.min(day, monthLength(result.year, result.month));
  return result;
}
export function displayDate(value, lang) {
  const {year, month, day} = value;
  if (lang) {
    const months = ["","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return [day || "", months[month], Math.abs(year), year < 0 ? "BCE" : "CE"].filter(Boolean).join(" ");
  }
  return (year < 0 ? "公元前 " : "公元 ") + Math.abs(year) + " 年" +
    (month ? month + " 月" : "") + (day ? day + " 日" : "");
}
