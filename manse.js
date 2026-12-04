/* 정밀 만세력: 연주·월주 = 실제 입절 시각(terms.js), 일주·시주 = 진태양시(출생지 경도) 기준.
   한국 표준시의 역사(1908~ +8:30, 1912~ +9, 1954~ +8:30, 1961~ +9)와 서머타임(1948~51, 1955~60, 1987~88)은
   브라우저 내장 시간대(Asia/Seoul)로 처리한다. */
window.MANSE = (() => {
const T = window.TERMS, BASE = Date.UTC(1900, 0, 1);
const TERM_NAME = ["소한","입춘","경칩","청명","입하","망종","소서","입추","백로","한로","입동","대설"];
const TK = [11,0,1,2,3,4,5,6,7,8,9,10];
const mod = (a, n) => ((a % n) + n) % n;
const termAt = i => BASE + (T.v[i] - T.off) * 60000;          // i = (연-1899)*12 + 월-1
const FMT = new Intl.DateTimeFormat("en-US", {timeZone:"Asia/Seoul", hourCycle:"h23", year:"numeric", month:"numeric", day:"numeric", hour:"numeric", minute:"numeric", second:"numeric"});
function offsetAt(utc){
  const p = {}; for (const x of FMT.formatToParts(new Date(utc))) p[x.type] = x.value;
  return Date.UTC(+p.year, +p.month-1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(utc/1000)*1000;
}
function wallToUtc(y, m, d, h, mi){
  const w = Date.UTC(y, m-1, d, h, mi); let u = w - 9*3600e3;
  for (let k = 0; k < 3; k++) u = w - offsetAt(u);
  return u;
}
function termIndex(utc){
  let i = Math.max(0, Math.min(T.v.length - 2, Math.floor((utc - BASE) / (365.2422*864e5/12)) + 12));
  while (i > 0 && termAt(i) > utc) i--;
  while (i < T.v.length - 2 && termAt(i+1) <= utc) i++;
  return i;
}
/* opt: lon(출생지 경도, 기본 서울 126.98) · solar(진태양시 보정, 기본 true) · zi("tong"=23시부터 다음 날, "ya"=야자시) */
function calc(dateStr, timeStr, opt = {}){
  const lon = opt.lon ?? 126.98, solar = opt.solar ?? true, zi = opt.zi || "tong";
  const [y, m, d] = dateStr.split("-").map(Number);
  const hasT = !!timeStr, [hh, mm] = hasT ? timeStr.split(":").map(Number) : [12, 0];
  const utc = wallToUtc(y, m, d, hh, mm), off = offsetAt(utc);
  const i = termIndex(utc), ty = 1899 + Math.floor(i/12), mi = i % 12;
  const sy = mi >= 1 ? ty : ty - 1;
  const ys = mod(sy-4, 10), yb = mod(sy-4, 12), k = TK[mi];
  const month = [mod((ys%5)*2 + 2 + k, 10), (k+2) % 12];
  const lt = hasT ? (solar ? utc + lon*240000 : utc + off) : Date.UTC(y, m-1, d, 12);
  const L = new Date(lt), H = L.getUTCHours(), Mi = L.getUTCMinutes();
  let days = Math.round((Date.UTC(L.getUTCFullYear(), L.getUTCMonth(), L.getUTCDate()) - Date.UTC(2000,0,1)) / 864e5);
  if (hasT && H === 23 && zi === "tong") days += 1;
  const di = mod(54 + days, 60), ds = di % 10, db = di % 12;
  let hour = null;
  if (hasT){
    const hb = Math.floor((H*60 + Mi + 60) / 120) % 12;
    const base = (H === 23 && zi === "ya") ? (ds + 1) % 10 : ds;      // 야자시: 일주는 그날, 시간은 다음 날 子시
    hour = [mod((base%5)*2 + hb, 10), hb];
  }
  return {year:[ys,yb], month, day:[ds,db], hour,
    meta:{utc, off, lmt: hasT ? lt : null, hasT, solar, lon, term:{name:TERM_NAME[mi], at:termAt(i)}, next:{name:TERM_NAME[(mi+1)%12], at:termAt(i+1)}, prevAt:termAt(i), nextAt:termAt(i+1)}};
}
/* 대운수: 순행이면 다음 절기까지, 역행이면 지난 절기부터의 시간 ÷ 3일 = 1년 (1일 = 4개월) */
function daeunStart(meta, fwd){
  const ms = fwd ? meta.nextAt - meta.utc : meta.utc - meta.prevAt;
  const years = ms / 864e5 / 3;
  return {years, y: Math.floor(years), mo: Math.floor((years % 1) * 12), num: Math.max(1, Math.round(years))};
}
const kst = t => { const p = {}; for (const x of FMT.formatToParts(new Date(t))) p[x.type] = x.value; return `${p.year}.${p.month}.${p.day} ${String(p.hour%24).padStart(2,"0")}:${p.minute.padStart(2,"0")}`; };
const hm = t => { const D = new Date(t); return `${String(D.getUTCHours()).padStart(2,"0")}:${String(D.getUTCMinutes()).padStart(2,"0")}`; };
return {calc, daeunStart, kst, hm, offsetAt, TERM_NAME};
})();
