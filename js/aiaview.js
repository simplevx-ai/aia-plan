/* 💵 AIA 탭 화면 — 셈은 AIA(js/aia.js), 넣은 숫자는 st.aia, 도우미 함수는 app.js 가 건네준다 */
(function (root) {
  'use strict';
  function make(c) {
    const { $, esc, chips, st, save, S, D, goTab, pickPlan } = c, X = root.AIA, z = () => st.aia;
    const num = (v) => Math.round(v).toLocaleString('ko-KR'), pc = (v, d) => (v * 100).toFixed(d === undefined ? 1 : d) + '%';
    const usd = (v) => '$' + Math.round(v).toLocaleString('en-US');
    // 1억 6,470만 원
    function wk(v) { const s = v < 0 ? '-' : '', m = Math.round(Math.abs(v) / 1e4), e = Math.floor(m / 1e4), r = m % 1e4; return m ? s + (e ? num(e) + '억' + (r ? ' ' + num(r) + '만' : '') : num(r) + '만') + ' 원' : '0원'; }
    const sg = (v) => (Math.round(v / 1e4) > 0 ? '+' : '') + wk(v), ud = (v) => (v >= 5e3 ? 'up' : v <= -5e3 ? 'down' : 'muted');
    const typeOf = () => X.LUMP.types.find((t) => t.k === z().type), caseOf = () => X.MONTHLY.cases.find((t) => t.k === z().b);
    const o = () => ({ won: z().won * 1e4, usd: z().usd, fx0: z().fx0, fx1: z().fx1, fee: z().fee });
    // 한도는 보험사에 낸 달러를 가입할 때 환율로 본 원화로 따진다(환전 수수료는 빼고)
    const premA = () => z().won * 1e4 / (1 + z().fee / 100), others = () => (z().who > 1 ? [st.other * 1e4, st.other2 * 1e4] : [st.other * 1e4]);
    const overA = () => X.over('lump', premA(), z().who), overB = () => X.over('month', z().usd * z().fx0, z().who);

    // ---------- 두 상품 큰 카드 ----------
    function cards() {
      const g = (v) => ((v - 100) / 60 * 100).toFixed(1) + '%'; // 100~160% 눈금
      // 환율 예: 1,300원에 사기 시작한 달러를 비싸게·싸게 받을 때
      const fxs = (f) => '<table class="pfx"><caption>1,300원에 사기 시작해서 10년 뒤 환율이</caption><tbody>' + [[2000, '2,000원이면'], [1000, '1,000원이면']].map((x) => { const r = f(x[0]); return '<tr><td>' + x[1] + '</td><td><b>' + wk(r.total) + '</b></td><td>' + (r.byFx > 0 ? '환차익 ' : '환손실 ') + sg(r.byFx) + '</td></tr>'; }).join('') + '</tbody></table>';
      const paid = X.monthlyWon(1.506, { usd: 1000, fx0: 1300, fx1: 1300, fee: 0 });
      $('aiaCards').innerHTML =
        '<article class="prod pa"><p class="ptag">한 번에 넣기 · 일시납</p><h2>' + X.LUMP.n + '</h2>' +
        '<p class="big">164.7<i>%</i></p><p class="bigsub">10년 뒤 돌려받는 달러 <b class="fix">확정</b></p>' +
        '<div class="pflow"><div><small>넣는 돈</small><b>1억 원</b></div><span aria-hidden="true">→</span><div><small>10년 뒤 (환율 그대로면)</small><b>1억 6,470만 원</b></div></div>' + fxs((v) => X.lumpWon(X.LUMP.types[0], { won: 1e8, fx0: 1300, fx1: v, fee: 0 })) +
        '<ul class="easy"><li>이율 <b>연 6.25%</b>가 10년 동안 안 바뀝니다.</li><li>해마다 <b>5.1%꼴</b>로 불어난 셈입니다(비용을 다 뺀 값).</li><li>10년을 채우면 번 돈에 세금이 없습니다(한 사람 1억 원까지).</li></ul></article>' +
        '<article class="prod pb"><p class="ptag">5년 넣고 5년 두기 · 월납</p><h2>' + X.MONTHLY.n + '</h2>' +
        '<p class="big">150.6<i>%</i></p><p class="bigsub">10년 뒤 돌려받는 달러 <b class="maybe">최대</b></p>' +
        '<div class="pflow"><div><small>달마다 $1,000씩 60번</small><b>' + wk(paid.paid) + '</b></div><span aria-hidden="true">→</span><div><small>10년 뒤 (환율 그대로면)</small><b>' + wk(paid.total) + '</b></div></div>' + fxs((v) => X.monthlyWon(1.506, { usd: 1000, fx0: 1300, fx1: v, fee: 0 })) +
        '<div class="gauge" role="img" aria-label="최저보증 120%, 보너스 없으면 140.6%, 보너스 최대 150.6%"><div class="gbar"><i class="g1" style="width:' + g(120) + '"></i><i class="g2" style="left:' + g(120) + ';width:calc(' + g(150.6) + ' - ' + g(120) + ')"></i></div>' +
        '<p style="left:' + g(120) + '"><b>120%</b>확정</p><p style="left:' + g(140.6) + '"><b>140.6%</b>보너스 0</p><p class="last" style="left:' + g(150.6) + '"><b>150.6%</b>보너스 최대</p></div>' +
        '<ul class="easy"><li>이율은 지금 <b>연 5.31%</b>이고 <b>달마다 바뀝니다</b>.</li><li>금리보너스는 미국 기준금리가 3.5%를 넘고 이 상품 이율이 그보다 높은 해마다 1%씩, 10년이면 10%입니다. 지금 미국 기준금리는 4.25%입니다.</li><li>10년을 채우면 번 돈에 세금이 없습니다(한 사람 월 150만 원까지).</li></ul></article>';
    }

    // ---------- 계산 결과 ----------
    function bar(r, tax) {
      const top = Math.max(r.total, r.paid + r.byRate, r.paid) || 1, w = (v) => Math.max(0, v / top * 100).toFixed(2) + '%', net = r.total - tax;
      const lost = Math.max(0, -r.byFx) + r.fee + tax, plusFx = Math.max(0, r.byFx);
      const seg = []; let left = net;
      [['s0', r.paid, '넣은 돈'], ['s1', r.byRate, '이자'], ['s2', plusFx, '환차익']].forEach((x) => { const v = Math.min(left, Math.max(0, x[1])); if (v > 0) seg.push('<i class="' + x[0] + '" style="width:' + w(v) + '" title="' + x[2] + ' ' + wk(v) + '"></i>'); left -= v; });
      if (lost > 0) seg.push('<i class="s3" style="width:' + w(Math.min(lost, top - net)) + '" title="빠진 돈 ' + wk(lost) + '"></i>');
      return '<div class="gainbar">' + seg.join('') + '</div>';
    }
    function result(cls, title, sub, r, tax, brk, years, usdLine) {
      const net = r.total - tax, gain = net - r.paid, li = (k, v, c2) => '<tr><td>' + k + '</td><td class="' + (c2 || '') + '">' + v + '</td></tr>';
      return '<div class="res ' + cls + '"><h3>' + title + '</h3><p class="small muted">' + sub + '</p><p class="rbig">' + wk(net) + '</p><p class="small"><b class="' + ud(gain) + '">' + sg(gain) + '</b> · 넣은 돈의 <b>' + pc(net / r.paid) + '</b>' + (years ? ' · ' + years : '') + '</p>' + bar(r, tax) +
        '<table class="mix">' + li('<span class="dot s0"></span>넣은 돈', wk(r.paid)) + li('<span class="dot s1"></span>이자로 번 돈', sg(r.byRate), ud(r.byRate)) + li('<span class="dot s2"></span>환율로 ' + (r.byFx < -5e3 ? '잃은 돈' : '번 돈 (환차익)'), sg(r.byFx), ud(r.byFx)) +
        (r.fee > 5e3 ? li('환전 수수료', '-' + wk(r.fee), 'down') : '') + li('번 돈 세금', tax > 5e3 ? '-' + wk(tax) + ' (어림)' : '0원 (비과세)', tax > 5e3 ? 'down' : 'okc') + '</table>' +
        '<p class="small">' + usdLine + '</p><p class="small brk">10년 뒤 환율이 <b>' + num(brk) + '원</b>보다 낮으면 원화로 손해입니다.</p></div>';
    }
    function calc() {
      const q = o(), t = typeOf(), b = caseOf(), who = z().who, oth = others();
      const ra = X.lumpWon(t, q), rb = X.monthlyWon(b.end, q);
      const ta = overA() ? X.taxOver(S, ra.usdGain, q.fx1, oth) : 0, tb = overB() ? X.taxOver(S, rb.usdGain, q.fx1, oth) : 0, taxAt = (r, x) => X.taxOver(S, r.usdGain, x, oth);
      const ya = Math.pow(Math.max(0, (ra.total - ta) / ra.paid), 0.1) - 1;
      $('aiaRes').innerHTML =
        (q.won > 0 ? result('pa', '한 번에 넣기', esc(t.n), ra, ta, X.breakLump(t, q, overA() ? taxAt : null), t.m ? '' : '해마다 ' + pc(ya) + '꼴', '달러로는 ' + usd(ra.usd) + ' → ' + (t.m ? '달마다 ' + usd(ra.usdMonth) + '씩 받고, 10년 뒤 ' : '') + '<b>' + usd(ra.usdEnd) + '</b>') : '') +
        (q.usd > 0 ? result('pb', '5년 나눠 넣기', esc(b.n), rb, tb, X.breakMonthly(b.end, q, overB() ? taxAt : null), '', '달러로는 ' + usd(rb.usd) + ' → <b>' + usd(rb.usdEnd) + '</b>') : '');
      const w = [];
      const f1 = Object.assign({}, q, { fee: 1 });
      if (!q.fee) w.push(['💱', '환전 수수료를 빼지 않은 값입니다. 살 때·팔 때 1%씩만 떼도 한 번에 넣기는 약 <b>' + wk(X.lumpWon(t, f1).fee) + '</b>, 나눠 넣기는 약 <b>' + wk(X.monthlyWon(b.end, f1).fee) + '</b> 줄어듭니다.']);
      if (overA()) w.push(['🧾', '한 번에 넣는 돈이 비과세 한도(' + (who > 1 ? '부부 2억 원' : '한 사람 1억 원') + ')를 <b>넘었습니다</b>. 번 돈이 받는 해에 한꺼번에 이자소득이 되어 세금이 큽니다. 나눠 가입하는 방법은 보험사·세무사에 확인하세요.']);
      if (overB()) w.push(['🧾', '달마다 넣는 돈이 약 ' + wk(z().usd * z().fx0) + '으로 비과세 한도(' + (who > 1 ? '부부 월 300만 원' : '한 사람 월 150만 원') + ')를 <b>넘었습니다</b>.']);
      if (z().b === 'max') w.push(['📌', '나눠 넣기의 150.6%는 <b>보너스를 10년 내내 받고 이율도 지금대로일 때</b>입니다. 약속된 바닥은 120%입니다.']);
      $('aiaWarn').innerHTML = w.map((x) => '<div class="warnrow"><span>' + x[0] + '</span><p>' + x[1] + '</p></div>').join('');
      fxTable(q, t, b);
    }
    function fxTable(q, t, b) {
      const oth = others(), set = [900, 1000, 1100, 1200, 1300, 1400, 1500, 1700, 2000, q.fx0, q.fx1].map(Math.round);
      const list = Array.from(new Set(set)).sort((x, y) => x - y);
      const cell = (r, over) => { const tax = over ? X.taxOver(S, r.usdGain, r.fx, oth) : 0, g = r.total - tax - r.paid; return '<td>' + wk(r.total - tax) + '<br><small class="' + ud(g) + '">' + sg(g) + '</small></td>'; };
      $('aiaFx').innerHTML = '<thead><tr><th>10년 뒤 환율</th><th>한 번에 넣기</th><th>5년 나눠 넣기</th></tr></thead><tbody>' + list.map((x) => {
        const p = Object.assign({}, q, { fx1: x }), a = Object.assign(X.lumpWon(t, p), { fx: x }), m = Object.assign(X.monthlyWon(b.end, p), { fx: x });
        return '<tr' + (x === Math.round(q.fx1) ? ' class="me"' : '') + '><td><b>' + num(x) + '원</b>' + (x === Math.round(q.fx0) ? '<br><small class="muted">살 때 그대로</small>' : '<br><small class="' + (x > q.fx0 ? 'up' : 'down') + '">' + (x > q.fx0 ? '▲' : '▼') + Math.abs((x / q.fx0 - 1) * 100).toFixed(0) + '%</small>') + '</td>' + cell(a, overA()) + cell(m, overB()) + '</tr>';
      }).join('') + '</tbody>';
    }

    // ---------- 다른 곳에 두면 ----------
    let memo = {};
    function places() {
      if (!c.H()) return;
      const mode = z().cmp, q = o(), oth = others();
      const t = typeOf().m ? X.LUMP.types[0] : typeOf(), b = caseOf(), end = mode === 'lump' ? t.end : b.end;
      const at0 = Object.assign({}, q, { fx1: q.fx0 }), r = mode === 'lump' ? X.lumpWon(t, at0) : X.monthlyWon(b.end, at0), isOver = mode === 'lump' ? overA() : overB();
      // 한도를 넘으면 받는 날 환율마다 세금을 다시 셈
      const tax = isOver && r.usd > 0 ? (lv) => X.taxOver(S, r.usdGain, q.fx0 * lv, oth) / (r.usd * q.fx0) : null;
      const key = JSON.stringify([mode, end, q.fee, tax ? [r.usd, q.fx0, oth] : 0]);
      if (Object.keys(memo).length > 40) memo = {};
      const list = memo[key] || (memo[key] = X.ranges(S, c.H(), D.VIEWS.base.t, mode, end, { fee: q.fee, tax }));
      chips($('cmpMode'), [{ k: 'lump', n: '한 번에 넣기' }, { k: 'month', n: '5년 나눠 넣기' }], mode, (k) => { z().cmp = k; save(); places(); });
      const put = r.paid, top = Math.max.apply(null, list.map((x) => x.p90)), at = (v) => (v / top * 100).toFixed(1) + '%';
      $('cmpHow').innerHTML = put > 0 ? '<b>' + wk(put) + '</b>을 ' + (mode === 'lump' ? '똑같이 넣고' : '5년 동안 똑같이 나눠 넣는다고 맞추고') + ' 10년 뒤 원화로 견줍니다. AIA는 ‘' + esc(mode === 'lump' ? t.n : b.n) + '’ 기준입니다.' : '위 칸에 넣을 돈을 넣으면 나옵니다.';
      $('placeBars').innerHTML = put <= 0 ? '' : list.map((x) => '<div class="place' + (x.aia ? ' me' : '') + '"><div class="pl"><b>' + esc(x.n) + '</b><span>' + (x.p90 - x.p10 < 0.02 ? '거의 일정' : '손해 볼 확률 ' + pc(x.loss, 0)) + '</span></div>' +
        '<div class="track"><i class="one" style="left:' + at(1) + '"></i><i class="rng" style="left:' + at(x.p10) + ';width:max(4px,' + ((x.p90 - x.p10) / top * 100).toFixed(1) + '%)"></i><i class="mid" style="left:' + at(x.p50) + '"></i></div>' +
        '<div class="pv"><b>' + wk(put * x.p50) + '</b><small>' + (x.p90 - x.p10 < 0.02 ? '금리가 지금대로 이어질 때' : '나쁠 때 ' + wk(put * x.p10) + ' · 좋을 때 ' + wk(put * x.p90)) + '</small></div></div>').join('');
    }

    // ---------- 비과세 확인 ----------
    function taxFree() {
      const who = z().who, a = premA(), m = z().usd * z().fx0, row = (ok, t, d) => '<div class="rule"><div class="rt"><span class="ck ' + (ok ? 'ok">✔ 맞음' : 'need">✖ 넘음') + '</span> <b>' + t + '</b></div><div class="rd muted">' + d + '</div></div>';
      const lim = X.LIMIT.lump * who, mlim = X.LIMIT.month * who;
      $('freeBox').innerHTML =
        row(!overA(), '한 번에 넣는 돈 ' + wk(a), '한도 ' + wk(lim) + (who > 1 ? '(부부가 각자 1억 원씩)' : '(한 사람, 모든 보험사 합쳐)')) +
        row(!overB(), '달마다 넣는 돈 약 ' + wk(m), '한도 월 ' + wk(mlim) + ' · 달러로 약 ' + usd(Math.floor(mlim / z().fx0)) + '까지 (계약하는 날 환율로 셈)') +
        row(true, '5년 동안 똑같이 넣고, 10년 넘게 두기', '두 상품 모두 10년을 채우기 전에 깨면 비과세가 사라지고 번 돈의 15.4%를 냅니다.');
    }

    // ---------- 안 바뀌는 표들 ----------
    function fixed() {
      const L = X.LUMP, M = X.MONTHLY, f = (t) => (t.m ? '달마다 $' + t.usd + ' + 끝에 ' + (t.end * 100).toFixed(0) + '%' : '<b>' + (t.end * 100).toFixed(1) + '%</b>'), rate = (t, y) => pc(X.lumpRate(t, y));
      $('leafA').innerHTML = '<thead><tr><th>받는 방법</th><th>10년형<br>이율 6.25% 확정</th><th>20년형<br>이율 6.00% 확정</th></tr></thead><tbody>' + L.types.map((t, i) => '<tr' + (i ? '' : ' class="me"') + '><td>' + t.n + '</td><td>' + f(t) + '<br><small class="muted">해마다 ' + rate(t, 10) + '꼴</small></td><td>' + f(L.long.types.find((x) => x.k === t.k)) + '<br><small class="muted">해마다 ' + rate(L.long.types.find((x) => x.k === t.k), 20) + '꼴</small></td></tr>').join('') + '</tbody>';
      $('leafB').innerHTML = '<thead><tr><th>해지하는 때</th><th>보너스 최대</th><th>보너스 없음</th></tr></thead><tbody>' + M.path.map((p) => '<tr' + (p.y === 10 ? ' class="me"' : '') + '><td>' + p.y + '년</td><td>' + (p.y === 10 ? '<b>' + p.max.toFixed(1) + '%</b>' : p.max.toFixed(1) + '%') + '</td><td>' + p.none.toFixed(1) + '%</td></tr>').join('') + '</tbody>';
      const cl = (v) => '<td class="' + (v < 100 ? 'down' : '') + '">' + v.toFixed(1) + '%</td>';
      $('earlyA').innerHTML = '<thead><tr><th>깨는 때</th><th>금리 그대로</th><th>금리 1.5%p 오름</th><th>가장 나쁠 때</th></tr></thead><tbody>' + L.early.map((e) => '<tr><td>' + e.y + '년</td>' + cl(e.same) + cl(e.up) + cl(e.worst) + '</tr>').join('') + '</tbody>';
      $('earlyB').innerHTML = '<thead><tr><th>깨는 때</th><th>약속된 바닥</th></tr></thead><tbody>' + M.guard.map((e) => '<tr><td>' + e.y + '년</td><td class="' + (e.v < 100 ? 'down' : '') + '">' + e.v + '%</td></tr>').join('') + '</tbody>';
    }

    // ---------- 넣는 칸 ----------
    const boxes = () => document.querySelectorAll('[data-z]');
    function sync() { boxes().forEach((el) => { if (document.activeElement !== el) el.value = z()[el.dataset.z]; }); $('usdWon').textContent = '약 ' + wk(z().usd * z().fx0); }
    function pick() {
      const same = z().fx1 === z().fx0, near = (v) => z().fx1 === v && !same;
      chips($('fxChips'), [{ k: 'same', n: '환율 그대로' }, { k: '1000', n: '1,000원' }, { k: '1200', n: '1,200원' }, { k: '1500', n: '1,500원' }, { k: '2000', n: '2,000원' }, { k: 'ex', n: '1,300원에 사서 2,000원' }].map((x) => x), z().fx0 === 1300 && z().fx1 === 2000 ? 'ex' : same ? 'same' : ['1000', '1200', '1500', '2000'].find((k) => near(+k)) || '', (k) => {
        if (k === 'ex') { z().fx0 = 1300; z().fx1 = 2000; } else z().fx1 = k === 'same' ? z().fx0 : +k;
        save(); render();
      });
      chips($('typeChips'), X.LUMP.types, z().type, (k) => { z().type = k; save(); render(); });
      chips($('caseChips'), X.MONTHLY.cases.map((x) => ({ k: x.k, n: x.n + ' ' + (x.end * 100).toFixed(1).replace('.0', '') + '%' })), z().b, (k) => { z().b = k; save(); render(); });
      chips($('whoChips'), [{ k: '1', n: '혼자' }, { k: '2', n: '부부가 반씩' }], String(z().who), (k) => { z().who = +k; save(); render(); });
    }
    let later = 0, bad = '';
    boxes().forEach((el) => {
      const k = el.dataset.z;
      el.addEventListener('input', () => {
        const v = root.State.zlim(k, el.value), same = z().fx1 === z().fx0; bad = v === null ? k : '';
        if (v === null) return; // 쓸 수 없는 값은 셈에 넣지 않고, 칸을 떠날 때 알린다
        z()[k] = v; $('zMsg').textContent = ''; if (k === 'fx0' && same) z().fx1 = z().fx0; save(); clearTimeout(later); later = setTimeout(render, 180);
      });
      el.addEventListener('change', () => { if (bad === k) $('zMsg').textContent = '넣은 값이 너무 작거나 큽니다. 앞 값으로 되돌렸습니다. ' + ({ won: '0~100억 원', usd: '0~10만 달러', fee: '0~10%' }[k] || '100~10,000원') + ' 사이로 넣어 주세요.'; bad = ''; el.value = z()[k]; });
    });
    $('fxNow').addEventListener('click', () => { const same = z().fx1 === z().fx0; z().fx0 = X.FX_NOW; if (same) z().fx1 = X.FX_NOW; save(); render(); });
    $('toBasket').addEventListener('click', () => { pickPlan(z().who > 1 ? 'aiaTwo' : 'aiaOne'); goTab('plan'); });

    let done = false;
    function render() { if (!done) { cards(); fixed(); done = true; } sync(); pick(); calc(); places(); taxFree(); }
    return { render };
  }
  root.AIAView = { V: '0.1.0', make };
})(window);
