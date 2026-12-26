/* AIA 달러연금 두 상품 — 안내장에 적힌 숫자와 셈(화면 없이 숫자만. 시험 tools/test.cjs 에서도 그대로 씀)
 * 숫자 출처: 고객용 안내장(일시납 10년형)과 AIA생명 GA 채널 글(2026년 12월 하반월, 이율 기준 12.16~31)
 *            보증 비율·보너스 조건·중간 해지 예시 = AIA생명 홈페이지 상품요약서(2026-01-01)
 * 안내장 조건: 40세 남자. 나이·성별·보험료가 다르면 숫자가 달라진다. */
(function (root) {
  'use strict';
  const FX_NOW = 1335, FX_DAY = '2026-12-24';

  // 한 번에 넣기. m = 달마다 받는 생활비 ÷ 넣은 돈(안내장: $70,000 기준), end = 끝에 해지하면 돌려받는 비율
  const LUMP = {
    n: 'AIA 달러로 받는 연금보험 Ⅲ', rate: 6.25, years: 10, prem: 70000,
    types: [
      { k: 'keepE', n: '모아 두기 (연금강화형)', m: 0, end: 1.647 },
      { k: 'keepB', n: '모아 두기 (기본형)', m: 0, end: 1.589 },
      { k: 'payB', n: '달마다 받기 (기본형)', usd: 250, m: 250 / 70000, end: 1 },
      { k: 'payE', n: '달마다 받기 (연금강화형)', usd: 211, m: 211 / 70000, end: 1.15 },
    ],
    long: { rate: 6.0, years: 20, types: [{ k: 'keepE', m: 0, end: 2.904 }, { k: 'keepB', m: 0, end: 2.814 }, { k: 'payB', usd: 280, m: 280 / 70000, end: 1 }, { k: 'payE', usd: 255, m: 255 / 70000, end: 1.25 }] },
    // 중간에 깨면(%): 이전 판(Ⅱ) 상품요약서 예시, 모아 두기 연금강화형·이율 4.94%. same = 금리 그대로, up = 1.5%p 오름, worst = 가장 많이 깎일 때
    early: [{ y: 1, same: 94.97, up: 83.38, worst: 78.95 }, { y: 2, same: 98.62, up: 87.91, worst: 81.69 }, { y: 3, same: 102.43, up: 92.69, worst: 84.54 }, { y: 5, same: 110.57, up: 103.03, worst: 90.58 }, { y: 7, same: 120.43, up: 115.44, worst: 97.73 }, { y: 9, same: 131.38, up: 129.53, worst: 105.60 }],
  };
  // 5년(60번) 넣고 5년 더 두기. 이율은 달마다 바뀌므로 여러 갈래로 본다
  const MONTHLY = {
    n: 'AIA 글로벌파워 미국달러 연금보험', rate: 5.31, pays: 60, years: 10,
    cases: [
      { k: 'max', n: '보너스 10년 다 받음', end: 1.506 },
      { k: 'half', n: '보너스 5년만 받음', end: 1.456 },
      { k: 'none', n: '보너스 없음', end: 1.406 },
      { k: 'min', n: '최저보증만', end: 1.2 },
    ],
    // 해지하는 때마다 돌려받는 비율(안내장: 월 $700, 70세 연금개시)
    path: [{ y: 5, max: 50.0, none: 50.0 }, { y: 7, max: 103.2, none: 103.2 }, { y: 10, max: 150.6, none: 140.6 }, { y: 20, max: 231.2, none: 214.4 }, { y: 30, max: 366.3, none: 338.2 }],
    // 이율이 아무리 떨어져도 지켜 주는 비율(5년납, 상품요약서)
    guard: [{ y: 2, v: 20 }, { y: 3, v: 30 }, { y: 4, v: 40 }, { y: 5, v: 50 }, { y: 6, v: 75 }, { y: 7, v: 100 }, { y: 8, v: 106 }, { y: 9, v: 113 }, { y: 10, v: 120 }],
  };

  // ---------- 해마다 몇 %꼴인지 ----------
  function solve(f, lo, hi) { for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; } return (lo + hi) / 2; }
  const year = (r) => Math.pow(1 + r, 12) - 1;
  // 한 번 넣고 달마다 m 만큼 받다가 끝에 end 를 받음
  function lumpRate(t, years) {
    const n = years * 12; if (!t.m) return Math.pow(t.end, 1 / years) - 1;
    return year(solve((r) => { let v = 1; for (let i = 0; i < n; i++) v = v * (1 + r) - t.m; return v - t.end; }, -0.05, 0.05));
  }
  // 달마다 1씩 pays 번(달 첫날) 넣고 years 뒤에 넣은 돈 × end 를 받음
  function monthlyRate(end, years, pays) {
    const n = (years || 10) * 12, p = pays || 60;
    return year(solve((r) => { let v = 0; for (let i = 0; i < n; i++) v = (v + (i < p ? 1 : 0)) * (1 + r); return v - p * end; }, -0.05, 0.05));
  }

  // ---------- 원화로 얼마 ----------
  /* o: won(넣는 원), fx0(살 때 환율), fx1(10년 뒤 환율), fee(환전 수수료 %, 살 때·팔 때 한 번씩)
   * 환율은 fx0 → fx1 로 10년 동안 고르게 움직인다고 보고, 달마다 주고받는 돈은 그달 환율로 바꾼다
   * 돌려주는 값: paid + byRate + byFx - fee = total (byRate 는 살 때 환율로 본 이자) */
  function lumpWon(t, o) {
    const n = LUMP.years * 12;
    const run = (f) => { const u = o.won / (o.fx0 * (1 + f)); let pay = 0; for (let i = 1; i <= n && t.m; i++) pay += u * t.m * (o.fx0 + (o.fx1 - o.fx0) * i / n) * (1 - f); return { u, pay, back: u * t.end * o.fx1 * (1 - f) }; };
    const a = run((o.fee || 0) / 100), z = run(0), total = a.pay + a.back, byRate = z.u * (t.end + t.m * n - 1) * o.fx0, free = z.pay + z.back;
    return { usd: a.u, usdEnd: a.u * t.end, usdMonth: a.u * t.m, usdGain: a.u * (t.end + t.m * n - 1), paid: o.won, pay: a.pay, back: a.back, total, gain: total - o.won, byRate, byFx: free - o.won - byRate, fee: free - total };
  }
  // o: usd(달마다 넣는 달러). 5년 동안 달마다 그달 환율로 산다
  function monthlyWon(end, o) {
    const n = MONTHLY.years * 12, p = MONTHLY.pays;
    const run = (f) => { let paid = 0; for (let i = 0; i < p; i++) paid += o.usd * (o.fx0 + (o.fx1 - o.fx0) * i / n) * (1 + f); return { paid, total: o.usd * p * end * o.fx1 * (1 - f) }; };
    const a = run((o.fee || 0) / 100), z = run(0), byRate = z.paid * (end - 1), g0 = z.total - z.paid, gain = a.total - a.paid;
    return { usd: o.usd * p, usdEnd: o.usd * p * end, usdGain: o.usd * p * (end - 1), paid: a.paid, avgFx: z.paid / (o.usd * p), total: a.total, gain, byRate, byFx: g0 - byRate, fee: g0 - gain };
  }
  // 10년 뒤 환율이 이 아래면 원화로 손해. tax(r, 환율) 을 주면 세금까지 뺀 본전
  const none = () => 0;
  const breakLump = (t, o, tax) => solve((x) => { const r = lumpWon(t, Object.assign({}, o, { fx1: x })); return r.gain - (tax || none)(r, x); }, 0.01, o.fx0 * 4);
  const breakMonthly = (end, o, tax) => solve((x) => { const r = monthlyWon(end, Object.assign({}, o, { fx1: x })); return r.gain - (tax || none)(r, x); }, 0.01, o.fx0 * 4);

  // ---------- 세금 ----------
  // 비과세 한도: 10년 넘게 두고, 1인당 한 번에 넣은 돈 합계 1억 원 / 다달이 5년 넘게 넣고 월 150만 원(소득세법 시행령 제25조). 외화보험은 계약하는 날 환율로 원화를 셈
  const LIMIT = { lump: 1e8, month: 1.5e6 };
  const over = (kind, won, who) => won > LIMIT[kind] * who + 0.5;
  // 한도를 넘었을 때: 달러로 번 돈 × 받는 날 환율이 그해 이자소득이 된다(기획재정부 금융세제과-84). others = 사람마다 다른 소득 [나] 또는 [나, 배우자]
  function taxOver(S, usdGain, fx1, others) { const w = Math.max(0, usdGain) * fx1 / others.length; return others.reduce((s, x) => s + S.finTax(w, x || 0).total, 0); }

  // ---------- 바구니 계산에 넣기 ----------
  // 다달이 넣는 쪽은 목돈을 예금에 두고 5년 동안 나눠 넣는다고 보고, 10년 전체를 한 해 몇 %꼴인지로 바꾼다(어림)
  function monthlyInBasket(end, dep) {
    const n = 120, p = 60, g = Math.pow(1 + dep, 1 / 12); let wait = 1;
    for (let i = 0; i < n; i++) { if (i < p) wait = Math.max(0, wait - 1 / p); wait *= g; }
    return Math.pow(end + wait, 1 / 10) - 1;
  }
  const FXPART = 0.75; // 그 목돈 가운데 달러로 있는 몫(처음 5년 평균 절반, 나중 5년 전부)
  const RATES = { aia1: lumpRate(LUMP.types[0], 10), aia2: monthlyInBasket(1.406, 0.03) };
  // 과거 기록에 두 줄을 더한다: 지금 이율을 그때 원/달러 움직임에 넣어 본 값(실제 상품 성적이 아님)
  function extend(h) {
    const fi = h.cols.indexOf('fx'), a = Math.pow(1 + RATES.aia1, 1 / 12), b = Math.pow(1 + RATES.aia2, 1 / 12); let prev = null;
    const data = h.data.map((row) => { const c = prev ? row[fi] / prev : 1; prev = row[fi]; return row.concat([a * c - 1, b * (1 + (c - 1) * FXPART) - 1]); });
    return { start: h.start, cols: h.cols.concat(['aia1', 'aia2']), data,
      notes: Object.assign({}, h.notes, { aia1: 'AIA 일시납: 실제 상품 성적이 아님. 지금 안내장 숫자(10년 164.7%, 한 해 5.12%꼴)를 그때 원/달러 움직임에 넣어 본 값', aia2: 'AIA 월납: 실제 상품 성적이 아님. 보너스 없는 140.6%와, 넣기 전 기다리는 돈의 예금 이자를 합쳐 한 해 비율로 바꾸고 원/달러 움직임의 4분의 3을 넣은 어림값' }) };
  }

  // ---------- 다른 곳에 두면(10년, 과거 해를 섞어 폭을 봄) ----------
  /* 같은 해를 뽑아 모든 곳에 똑같이 적용한다. 환율은 오르내림만 쓰고 평균 방향은 0으로 둔다.
   * usd = 달러로 정해진 이율(한 해), won = 원화 이율, col = 과거 기록 줄. tax = 번 돈에서 떼는 세금 비율(이자는 해마다 뗌)
   * 미국 국채는 산 때와 상관없이 같은 이율로 불어나고 팔 때 값이 그대로라고 본다(어림) */
  const PLACES = [
    { k: 'aia', n: 'AIA 달러연금', aia: true },
    { k: 'ust', n: '미국 국채 10년', usd: 0.05, tax: 0.154 },
    { k: 'dep', n: '정기예금', won: 0.036, tax: 0.154 },
    { k: 'sp500', n: 'S&P500 ETF', col: 'sp500', tax: 0.154 },
    { k: 'kospi', n: '코스피200 ETF', col: 'kospi', tax: 0 },
    { k: 'gold', n: '금 (KRX)', col: 'gold', tax: 0 },
  ];
  /* mode: lump(한 번에) / month(5년 나눠). end = AIA가 달러로 돌려주는 배수. 결과는 넣은 원화의 몇 배인지
   * opt.fee = 환전 수수료 %(AIA·미국 국채에 똑같이), opt.tax(환율 배수) = 한도를 넘었을 때 세금(넣은 달러를 살 때 환율로 본 원화 1에 대해) */
  function ranges(S, H, targets, mode, end, opt) {
    const T = S.yearTable(H, 'base', targets), sims = (opt && opt.sims) || 4000, N = 10, f = ((opt && opt.fee) || 0) / 100, keep = (1 - f) / (1 + f), tx = (opt && opt.tax) || (() => 0), rnd = S.rng(20261226);
    const fx = T.yrs.map((y) => { const a = H.ann[y].fx, p = H.ann[y - 1] ? H.ann[y - 1].fx : null; return p ? Math.log(a / p) : 0; });
    const mf = fx.reduce((s, v) => s + v, 0) / fx.length; fx.forEach((v, i) => { fx[i] = v - mf; });
    const out = PLACES.map(() => []);
    for (let s = 0; s < sims; s++) {
      const pick = []; for (let t = 0; t < N; t++) pick.push(Math.floor(rnd() * T.rows.length));
      const lv = [1]; pick.forEach((i) => lv.push(lv[lv.length - 1] * Math.exp(fx[i]))); // 해마다 환율(지금 = 1)
      const mid = (t) => Math.sqrt(lv[t] * lv[t + 1]);
      PLACES.forEach((p, j) => {
        if (p.aia) {
          if (mode === 'lump') { out[j].push((end * lv[N] * (1 - f) - tx(lv[N])) / (1 + f)); return; }
          let paid = 0; for (let t = 0; t < 5; t++) paid += mid(t) / 5;
          out[j].push((end * lv[N] * (1 - f) - tx(lv[N])) / (paid * (1 + f))); return;
        }
        // 넣는 원화는 AIA와 똑같이: 나눠 넣기면 달마다 정한 달러만큼(그해 환율)
        let v = mode === 'lump' ? 1 : 0, put = v;
        for (let t = 0; t < N; t++) {
          const g = p.col ? T.rows[pick[t]][p.col] : p.usd !== undefined ? (1 + p.usd * (1 - p.tax)) * lv[t + 1] / lv[t] - 1 : p.won * (1 - p.tax);
          const add = mode === 'month' && t < 5 ? mid(t) / 5 : 0;
          v = v * (1 + g) + add * Math.sqrt(1 + g); put += add;
        }
        if (p.col && p.tax && v > put) v -= (v - put) * p.tax;
        out[j].push(v / put * (p.usd !== undefined ? keep : 1));
      });
    }
    return PLACES.map((p, j) => { const a = out[j].sort((x, y) => x - y); return { k: p.k, n: p.n, aia: !!p.aia, p10: S.quantile(a, 0.1), p50: S.quantile(a, 0.5), p90: S.quantile(a, 0.9), loss: a.filter((x) => x < 1).length / sims }; });
  }

  root.AIA = { V: '0.1.0', FX_NOW, FX_DAY, LUMP, MONTHLY, LIMIT, RATES, PLACES, lumpRate, monthlyRate, lumpWon, monthlyWon, breakLump, breakMonthly, over, taxOver, monthlyInBasket, extend, ranges };
  if (typeof module !== 'undefined') module.exports = root.AIA;
})(typeof window !== 'undefined' ? window : globalThis);
