/* 명리 분석 엔진: 십신·지장간·12운성·강약(득령/득지/득세)·격국·용신(억부+조후+종격)·합충형파해·운 평가
   천간 0~9 甲乙丙丁戊己庚辛壬癸 / 지지 0~11 子丑寅卯辰巳午未申酉戌亥 / 오행 0~4 목화토금수 */
window.MYEONG = (() => {
const STE = [0,0,1,1,2,2,3,3,4,4], BRE = [4,2,0,0,2,1,1,2,3,3,2,4];
const ST = "甲乙丙丁戊己庚辛壬癸", BR = "子丑寅卯辰巳午未申酉戌亥", STK = "갑을병정무기경신임계", BRK = "자축인묘진사오미신유술해";
const ELN = ["목","화","토","금","수"], ELH = "木火土金水";
/* 지장간 [천간, 일수] — 여기 → 중기 → 정기(마지막) */
const JJG = [[[8,10],[9,20]],[[9,9],[7,3],[5,18]],[[4,7],[2,7],[0,16]],[[0,10],[1,20]],[[1,9],[9,3],[4,18]],[[4,7],[6,7],[2,16]],
             [[2,10],[5,9],[3,11]],[[3,9],[1,3],[5,18]],[[4,7],[8,7],[6,16]],[[6,10],[7,20]],[[7,9],[3,3],[4,18]],[[4,7],[0,7],[8,16]]];
const main = b => JJG[b][JJG[b].length-1][0];
const rel = (a,b) => a===b?"bi":b===(a+1)%5?"sik":a===(b+1)%5?"in":b===(a+2)%5?"jae":"gwan";
const TG = {bi:["비견","겁재"],sik:["식신","상관"],jae:["편재","정재"],gwan:["편관","정관"],in:["편인","정인"]};
const tg = (ds, s) => TG[rel(STE[ds], STE[s])][(ds%2)===(s%2)?0:1];
const tgB = (ds, b) => tg(ds, main(b));
/* 12운성 */
const UN = ["장생","목욕","관대","건록","제왕","쇠","병","사","묘","절","태","양"];
const UN_START = [11,6,2,9,2,9,5,0,8,3];
const unseong = (ds, b) => UN[ds%2===0 ? (b-UN_START[ds]+12)%12 : (UN_START[ds]-b+12)%12];
const POSK = {year:"연", month:"월", day:"일", hour:"시"};
const POSLIFE = {year:"집안·어린 시절", month:"부모·사회생활", day:"나와 배우자", hour:"자녀·말년"};

/* 오행 가중치: 천간 1, 지지는 월지 3·일지 1.5·나머지 1 을 지장간 일수 비율로 나눔 */
function weights(P){
  const w = [0,0,0,0,0];
  for (const p of ["year","month","hour"]) if (P[p]) w[STE[P[p][0]]] += 1;
  const BW = {year:1, month:3, day:1.5, hour:1};
  for (const p of ["year","month","day","hour"]) if (P[p]){
    for (const [s,dd] of JJG[P[p][1]]) w[STE[s]] += BW[p] * dd/30;
  }
  return w;
}

function analyze(P, male){
  const ds = P.day[0], me = STE[ds];
  const E = {bi:me, sik:(me+1)%5, jae:(me+2)%5, gwan:(me+3)%5, in:(me+4)%5};
  const w = weights(P), g = k => w[E[k]];
  const total = w.reduce((a,b)=>a+b,0), help = g("bi") + g("in"), ratio = help/total;
  const helps = e => e === E.bi || e === E.in;
  const deukryeong = helps(STE[main(P.month[1])]), deukji = helps(STE[main(P.day[1])]);
  /* 득세: 월지·일지 말고 나머지 글자(천간 3 + 연지·시지 정기) 중 절반 이상이 나를 도우면 */
  const rest = [...["year","month","hour"].filter(p => P[p]).map(p => STE[P[p][0]]), ...["year","hour"].filter(p => P[p]).map(p => STE[main(P[p][1])])];
  const deukse = rest.filter(helps).length * 2 >= rest.length;
  const level = ratio > .68 ? 4 : ratio > .52 ? 3 : ratio >= .38 ? 2 : ratio >= .25 ? 1 : 0;   // 극신약~극신강
  const LV = ["극신약","신약","중화","신강","극신강"][level];

  /* 용신 */
  let kind, use, hee, gi, gu;
  const out3 = ["sik","jae","gwan"].sort((a,b) => g(b)-g(a));
  if (ratio > .8 && g("jae") + g("gwan") < 1){ kind = "종왕격(따르는 사주)"; use="bi"; hee="in"; gi="gwan"; gu="jae"; }
  else if (ratio < .2 && help < 1.2){ kind = "종격(따르는 사주)"; use = out3[0]; hee = use==="sik"?"jae":use==="jae"?"sik":"jae"; gi="in"; gu="bi"; }
  else if (ratio >= .45){
    kind = "억부(강한 기운 덜어내기)";
    if (g("in") > g("bi")) { use = "jae"; hee = "sik"; }
    else if (g("gwan") >= 1) { use = "gwan"; hee = "jae"; }
    else { use = "sik"; hee = "jae"; }
    gi = g("bi") >= g("in") ? "bi" : "in"; gu = gi === "bi" ? "in" : "bi";
  } else {
    kind = "억부(약한 나 돕기)";
    if (out3[0] === "jae") { use = "bi"; hee = "in"; } else { use = "in"; hee = "bi"; }
    gi = out3[0]; gu = out3[1];
  }
  const roleOf = {}; for (const k of ["bi","sik","jae","gwan","in"]) roleOf[E[k]] = "han";
  roleOf[E[use]] = "use"; roleOf[E[hee]] = "hee"; roleOf[E[gi]] = "gi"; roleOf[E[gu]] = "gu";
  /* 조후: 겨울생은 불, 여름생은 물이 꼭 필요 */
  const mb = P.month[1], season = [11,0,1].includes(mb) ? "winter" : [5,6,7].includes(mb) ? "summer" : [2,3,4].includes(mb) ? "spring" : "autumn";
  let johu = null;
  if (season === "winter" && w[1] < 1.2) johu = 1;
  if (season === "summer" && w[4] < 1.2) johu = 4;

  /* 격국: 월지 지장간 중 천간에 드러난(투출) 것 우선, 없으면 정기 */
  const stems = ["year","month","hour"].filter(p => P[p]).map(p => P[p][0]);
  const jj = [...JJG[mb]].reverse().map(x => x[0]);
  const pick = jj.find(s => stems.includes(s) && s !== ds) ?? main(mb);
  let gyeok = tg(ds, pick);
  if (gyeok === "비견") gyeok = "건록"; else if (gyeok === "겁재") gyeok = ds%2===0 ? "양인" : "월겁";
  gyeok += "격";

  /* 위치별 십신·12운성 */
  const pos = ["hour","day","month","year"].filter(p => P[p]).map(p => ({p, s:P[p][0], b:P[p][1],
    ts: p==="day" ? "일간(나)" : tg(ds, P[p][0]), tb: tgB(ds, P[p][1]), un: unseong(ds, P[p][1]), jj: JJG[P[p][1]].map(x=>x[0])}));
  /* 십신 분포(천간 1, 지지 정기 1 — 일간 제외) */
  const tcount = {}; for (const x of pos){ if (x.p !== "day") tcount[x.ts] = (tcount[x.ts]||0)+1; tcount[x.tb] = (tcount[x.tb]||0)+1; }
  return {E, w, total, ratio, level, LV, deukryeong, deukji, deukse, kind, use, hee, gi, gu, roleOf, johu, season, gyeok, pos, tcount, rels: relations(P)};
}

/* 합·충·형·파·해 */
const HAP_S = {"0,5":"토","1,6":"금","2,7":"수","3,8":"목","4,9":"화"};
const CHUNG_S = ["0,6","1,7","2,8","3,9"];
const YUKHAP = {"0,1":"토","2,11":"목","3,10":"화","4,9":"금","5,8":"수","6,7":"화"};
const SAMHAP = [[[8,0,4],"수"],[[2,6,10],"화"],[[5,9,1],"금"],[[11,3,7],"목"]];
const BANGHAP = [[[2,3,4],"목"],[[5,6,7],"화"],[[8,9,10],"금"],[[11,0,1],"수"]];
const PA = ["0,9","1,4","2,11","3,6","5,8","7,10"], HAE = ["0,7","1,6","2,5","3,4","8,11","9,10"];
const HYEONG3 = [[[2,5,8],"인사신 삼형(무은지형)"],[[1,10,7],"축술미 삼형(지세지형)"]];
const key = (a,b) => [Math.min(a,b),Math.max(a,b)].join(",");
function relations(P){
  const ps = ["year","month","day","hour"].filter(p => P[p]), out = [];
  for (let i=0;i<ps.length;i++) for (let j=i+1;j<ps.length;j++){
    const a = P[ps[i]], b = P[ps[j]], at = [ps[i], ps[j]];
    if (HAP_S[key(a[0],b[0])]) out.push({t:"천간합", at, x:`${ST[a[0]]}${ST[b[0]]}합(${HAP_S[key(a[0],b[0])]})`});
    if (CHUNG_S.includes(key(a[0],b[0]))) out.push({t:"천간충", at, x:`${ST[a[0]]}${ST[b[0]]}충`});
    const kb = key(a[1],b[1]);
    if (YUKHAP[kb]) out.push({t:"육합", at, x:`${BR[a[1]]}${BR[b[1]]}합(${YUKHAP[kb]})`});
    if ((a[1]+6)%12 === b[1]) out.push({t:"충", at, x:`${BR[a[1]]}${BR[b[1]]}충`});
    if (PA.includes(kb)) out.push({t:"파", at, x:`${BR[a[1]]}${BR[b[1]]}파`});
    if (HAE.includes(kb)) out.push({t:"해", at, x:`${BR[a[1]]}${BR[b[1]]}해`});
    if (kb === "0,3") out.push({t:"형", at, x:"자묘형(무례지형)"});
    if (a[1] === b[1] && [4,6,9,11].includes(a[1])) out.push({t:"형", at, x:`${BR[a[1]]}${BR[a[1]]} 자형`});
  }
  const bs = ps.map(p => P[p][1]);
  for (const [g,e] of SAMHAP){
    const have = g.filter(x => bs.includes(x));
    if (have.length === 3) out.push({t:"삼합", at:ps.filter(p=>g.includes(P[p][1])), x:`${g.map(x=>BR[x]).join("")} 삼합(${e})`});
    else if (have.length === 2 && have.includes(g[1])) out.push({t:"반합", at:ps.filter(p=>have.includes(P[p][1])), x:`${have.map(x=>BR[x]).join("")} 반합(${e})`});
  }
  for (const [g,e] of BANGHAP) if (g.every(x => bs.includes(x))) out.push({t:"방합", at:ps.filter(p=>g.includes(P[p][1])), x:`${g.map(x=>BR[x]).join("")} 방합(${e})`});
  for (const [g,n] of HYEONG3){ const have = g.filter(x => bs.includes(x)); if (have.length >= 2) out.push({t:"형", at:ps.filter(p=>have.includes(P[p][1])), x: have.length===3 ? n : `${have.map(x=>BR[x]).join("")}형 (${n.split(" ")[0]} 일부)`}); }
  return out;
}

/* 들어오는 기둥(대운·세운·월운) 평가: 용신 +2 희신 +1 한신 0 구신 -1 기신 -2, 지지 비중 1.5배 */
const SC = {use:2, hee:1, han:0, gu:-1, gi:-2};
function rate(A, P, s, b){
  let v = SC[A.roleOf[STE[s]]] + 1.5*SC[A.roleOf[STE[main(b)]]];
  const hits = [];
  if ((b+6)%12 === P.day[1]) { v -= 1; hits.push("일지충"); }
  if ((b+6)%12 === P.month[1]) { v -= .5; hits.push("월지충"); }
  if (YUKHAP[key(b, P.day[1])]) hits.push("일지합");
  const stars = v >= 3 ? 5 : v >= 1.5 ? 4 : v >= 0 ? 3 : v >= -1.5 ? 2 : 1;
  return {v, stars, hits, ts: tg(P.day[0], s), tb: tgB(P.day[0], b), un: unseong(P.day[0], b)};
}

return {analyze, rate, tg, tgB, unseong, JJG, main, STE, BRE, ST, BR, STK, BRK, ELN, ELH, POSK, POSLIFE, rel};
})();
