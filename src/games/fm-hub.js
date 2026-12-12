/* Hari Calcio Manager — schermate del gestionale (HTML): scelta della squadra, testata, schede (Partita, Squadra,
 * Tattica, Mercato, Classifica, Club) e riepilogo di fine stagione. Solo stringhe HTML con data-act per la delega
 * degli eventi in fm-ui.js; nessuno stato proprio (ui = { tab, sel, mk, tb } arriva da fuori). Testi da HH.fmArt.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const A = HH.fmArt, Gn = HH.fmGen;
  const { L, F, esc, IC, kitSvg, face, stars, mood, berries } = A;
  const nf = (n) => { try { return new Intl.NumberFormat((HH.i18n && HH.i18n.lang) || undefined).format(n); } catch (e) { return String(n); } };
  const ac = (n) => `<span class="fm-ac">${IC.acorn}${nf(Math.round(n))}</span>`;
  const FL = () => HH.fm;
  const TABS = [['match', 'fm_t_match', IC.ball], ['squad', 'fm_t_squad', IC.shirt], ['tactic', 'fm_t_tactic', IC.board], ['market', 'fm_t_market', IC.cart],
    ['table', 'fm_t_table', IC.list], ['club', 'fm_t_club', IC.house]];
  const MENTK = { '-1': 'fm_m_def', 0: 'fm_m_bal', 1: 'fm_m_att' };
  const cupName = (n) => L('fm_cup_r' + n);
  const hari = (txt) => `<div class="fm-hari">${HH.mascot && HH.mascot.mini ? HH.mascot.mini() : ''}<div class="fm-bubble">${esc(txt)}</div></div>`;

  /* ---------- scelta della squadra ---------- */
  function setup(w) {
    const row = (t) => {
      const sq = Object.values(w.pl).filter((p) => p.tm === t.id);
      const st = sq.map((p) => Gn.ovr(p)).sort((a, b) => b - a).slice(0, 11);
      const v = st.reduce((a, b) => a + b, 0) / Math.max(1, st.length);
      return `<button class="fm-pl" data-act="pick" data-id="${t.id}" style="grid-template-columns:46px 1fr auto">${kitSvg(t.kit, null, 'fm-kit big')}
        <span class="fm-nm"><b>${esc(t.name)}</b><small>${esc(t.city)}</small></span><span>${stars(v)}</span></button>`;
    };
    return `<div class="fm-top"><span class="fm-ico">${IC.cup}</span><div class="fm-tt"><h3>${esc(L('fm_pick'))}</h3></div>
      <button class="fm-btn sm" data-act="reroll">${IC.swap}<span>${esc(L('fm_newworld'))}</span></button></div>
      <div class="fm-body">${[0, 1].map((d) => `<div class="fm-card"><h4>${esc(L(d ? 'fm_d2' : 'fm_d1'))}</h4>${w.teams.filter((t) => t.div === d).map(row).join('')}</div>`).join('')}</div>`;
  }

  /* ---------- testata e schede ---------- */
  function top(s) {
    const t = s.teams[s.me], f = FL().fixture(s);
    const when = !f ? L('fm_end') : f.kind === 'L' ? `${L('fm_day')} ${f.n + 1}/${FL().DAYS}` : `${L('fm_cup')} · ${cupName(f.n)}`;
    return `<div class="fm-top">${kitSvg(t.kit, null, 'fm-kit big')}<div class="fm-tt"><h3>${esc(t.name)}</h3>
      <small>${esc(L(t.div ? 'fm_d2' : 'fm_d1'))} · ${esc(L('fm_season'))} ${s.season} · ${esc(when)}</small></div><span class="fm-cash">${ac(s.cash)}</span></div>`;
  }
  const tabs = (tab) => `<nav class="fm-tabs" role="tablist">${TABS.map(([k, key, ic]) => `<button role="tab" aria-selected="${k === tab}" class="${k === tab ? 'on' : ''}" data-act="tab" data-id="${k}">${ic}<span>${esc(L(key))}</span></button>`).join('')}</nav>`;

  function plRow(s, p, o) {
    o = o || {};
    const st = [];
    if (p.inj) st.push(`<span class="fm-st" title="${esc(L('fm_' + p.ik))}">${p.ik === 'cold' ? IC.cold : IC.ankle}</span>`);
    if (p.sus) st.push(`<span class="fm-st" title="${esc(L('fm_sus'))}">${IC.red}</span>`);
    else if (p.yc) st.push(`<span class="fm-st" title="${p.yc}">${IC.card}</span>`);
    if (p.loan >= 0) st.push(`<span class="fm-st" title="${esc(L('fm_loan'))}">${IC.loan}</span>`);
    const fit = `<span class="fm-bar${p.fit < 70 ? ' low' : ''}" role="img" aria-label="${esc(L('fm_fit'))} ${p.fit}%"><i style="width:${p.fit}%"></i></span>`;
    const extra = o.extra != null ? o.extra : `<span class="fm-ovr" title="${esc(L('fm_ovr'))}">${Gn.ovr(p)}</span>`;
    return `<${o.btn === false ? 'div' : 'button'} class="fm-pl${o.sel ? ' sel' : ''}" ${o.act ? `data-act="${o.act}" data-id="${o.id}"` : ''}>
      <span class="fm-role r${p.r}">${esc(L('fm_r_' + p.r))}</span>${face(p.sp)}
      <span class="fm-nm"><b>${p.num ? p.num + ' · ' : ''}${esc(p.n)}</b><small>${esc(L('fm_age'))} ${p.age} · ${fit} <span class="fm-st" role="img" aria-label="${esc(L('fm_mor'))} ${p.mor}">${mood(p.mor)}</span> ${st.join('')}${o.sub ? ' · ' + o.sub : ''}</small></span>${extra}</${o.btn === false ? 'div' : 'button'}>`;
  }

  /* ---------- Partita ---------- */
  function tabMatch(s, ui) {
    const fm = FL(), f = fm.fixture(s), mm = fm.myMatch(s), out = [];
    if (s.phase === 'over') return seasonEnd(s);
    const T = (id) => s.teams[id];
    if (mm) {
      const [h, a] = mm, home = h === s.me, opp = T(home ? a : h);
      out.push(`<div class="fm-card"><h4>${esc(f.kind === 'L' ? `${L('fm_day')} ${f.n + 1}/${fm.DAYS}` : `${L('fm_cup')} · ${cupName(f.n)}`)} · ${esc(L(home ? 'fm_home' : 'fm_away'))}</h4>
        <div class="fm-vs"><div class="fm-team">${kitSvg(T(h).kit, null, 'fm-kit big')}<span>${esc(T(h).name)}</span>${stars(fm.strength(s, h))}</div><b>–</b>
        <div class="fm-team">${kitSvg(T(a).kit, null, 'fm-kit big')}<span>${esc(T(a).name)}</span>${stars(fm.strength(s, a))}</div></div>
        <p class="fm-sub" style="text-align:center;margin:6px 0">${esc(L('fm_mode'))}</p>
        <div class="fm-big"><button class="fm-btn main" data-act="go" data-id="play">${IC.ball}<span>${esc(L('fm_playm'))}</span></button>
        <div class="fm-row"><button class="fm-btn mint" style="flex:1" data-act="go" data-id="watch">${IC.play}<span>${esc(L('fm_watch'))}</span></button>
        <button class="fm-btn" style="flex:1" data-act="go" data-id="quick">${IC.fast}<span>${esc(L('fm_quick'))}</span></button></div></div>
        <p class="fm-sub" style="margin:4px 0 0">${esc(opp.name)} · ${esc(opp.city)}</p></div>`);
    } else {
      out.push(`<div class="fm-card"><h4>${esc(L('fm_cup'))} · ${cupName(f.n)}</h4><p>${esc(L('fm_nomatch'))}</p>
        <button class="fm-btn main" data-act="go" data-id="skip">${IC.fast}<span>${esc(L('fm_advance'))}</span></button></div>`);
    }
    // obiettivo e fragoline se finisse adesso
    const pos = fm.position(s, s.me), st = fm.rate(s);
    out.push(`<div class="fm-card fm-row sp"><span><b>${esc(L('fm_obj'))}:</b> ${esc(L('fm_obj_' + s.obj.k))}</span><span class="fm-row">${s.res[0].length ? pos + '°' : '–'} ${berries(st)}</span></div>`);
    if (s.last) out.push(lastDay(s));
    if (s.news.length) out.push(`<div class="fm-card"><h4>${esc(L('fm_news'))}</h4>${s.news.slice(-4).reverse().map((n) => `<div class="fm-sub">• ${esc(F(n.k, n.a))}</div>`).join('')}</div>`);
    return out.join('');
  }
  function lastDay(s) {
    const lt = s.last, T = (id) => s.teams[id];
    const mine = lt.rows.find((r) => r.ours);
    let say = '';
    if (mine) {
      const gf = mine.h === s.me ? mine.hg : mine.ag, ga = mine.h === s.me ? mine.ag : mine.hg;
      const won = gf > ga || (mine.w === s.me);
      say = won ? L(gf - ga >= 2 ? 'fm_h_win1' : 'fm_h_win2') : gf === ga ? L('fm_h_draw') : L((s.slot % 2) ? 'fm_h_loss1' : 'fm_h_loss2');
    }
    const rows = lt.rows.slice().sort((a, b) => (b.ours || 0) - (a.ours || 0)).map((r) => `<span class="r${r.ours ? ' me' : ''}">${esc(T(r.h).short)}</span>
      <span class="c">${r.hg}–${r.ag}${r.pen ? ` <small>(${r.pen[0]}–${r.pen[1]} ${esc(L('fm_pens'))})</small>` : ''}</span><span class="${r.ours ? 'me' : ''}">${esc(T(r.a).short)}</span>`).join('');
    return `<div class="fm-card"><h4>${esc(L('fm_last'))} · ${esc(lt.kind === 'L' ? `${L('fm_day')} ${lt.n + 1}` : cupName(lt.n))}</h4>
      ${say ? hari(say) : ''}<div class="fm-res" style="margin-top:6px">${rows}</div></div>`;
  }

  /* ---------- Squadra ---------- */
  function tabSquad(s, ui) {
    const fm = FL(), t = s.teams[s.me], P = (id) => s.pl[id], form = HH.fmMatch.FORM[t.form];
    const slots = t.xi.map((id, k) => {
      const p = P(id), pos = k ? form[k - 1] : [0.02, 0];
      const top = 90 - pos[0] * 105, left = 50 + pos[1] * 40;
      return `<button class="fm-slot${ui.sel === k ? ' sel' : ''}${p && !fm.available(p) ? ' bad' : ''}" style="top:${top}%;left:${left}%" data-act="slot" data-id="${k}">
        ${p ? kitSvg(t.kit, p.num) : ''}<small>${p ? esc(p.n.split(' ')[0]) : '?'}</small></button>`;
    }).join('');
    const listed = new Set([...t.xi, ...t.bench]);
    const res = fm.squadOf(s, s.me).filter((p) => !listed.has(p.id));
    const seg = `<div class="fm-seg">${['xi', 'skills'].map((k) => `<button class="${(ui.sq || 'xi') === k ? 'on' : ''}" data-act="sq" data-id="${k}">${esc(L(k === 'xi' ? 'fm_xi' : 'fm_skills'))}</button>`).join('')}</div>`;
    if (ui.sq === 'skills') return seg + skills(s);
    return `${seg}<div class="fm-card"><div class="fm-row sp"><h4>${esc(L('fm_xi'))} · ${esc(t.form)}</h4><button class="fm-btn sm" data-act="auto">${IC.sprout}<span>${esc(L('fm_auto'))}</span></button></div>
      <p class="fm-sub" style="margin:0 0 6px">${esc(L('fm_tapswap'))}</p><div class="fm-lav" dir="ltr">${slots}</div></div>
      <div class="fm-card"><h4>${esc(L('fm_xi'))}</h4>${t.xi.map((id, k) => (P(id) ? plRow(s, P(id), { act: 'slot', id: k, sel: ui.sel === k }) : '')).join('')}</div>
      <div class="fm-card"><h4>${esc(L('fm_bench'))}</h4>${t.bench.map((id, k) => (P(id) ? plRow(s, P(id), { act: 'slot', id: 11 + k, sel: ui.sel === 11 + k }) : '')).join('')}</div>
      ${res.length ? `<div class="fm-card"><h4>${esc(L('fm_others'))}</h4>${res.map((p) => plRow(s, p, { act: 'res', id: p.id, sel: ui.sel === 1000 + p.id })).join('')}</div>` : ''}`;
  }

  // abilità principali di tutta la rosa: velocità, tiro, passaggio, contrasto (parata per i portieri), potenziale
  function skills(s) {
    const cols = ['pac', 'sho', 'pas', 'tck'];
    const head = `<tr><th></th><th></th>${cols.map((k) => `<th>${esc(L('fm_s_' + k))}</th>`).join('')}<th>${esc(L('fm_pot'))}</th></tr>`;
    const rows = FL().squadOf(s, s.me).sort((a, b) => a.r - b.r || Gn.ovr(b) - Gn.ovr(a)).map((p) => `<tr><td><span class="fm-role r${p.r}">${esc(L('fm_r_' + p.r))}</span></td>
      <td class="nm"><span class="nmw"><span>${p.num} · ${esc(p.n)}</span></span></td>${(p.r === 0 ? ['pac', 'kee', 'pas', 'tck'] : cols).map((k) => `<td${k === 'kee' ? ` class="fm-kee" title="${esc(L('fm_s_kee'))}"` : ''}>${p[k]}</td>`).join('')}<td><b>${p.pot}</b></td></tr>`).join('');
    return `<div class="fm-card"><table class="fm-tbl fm-sk">${head}${rows}</table><p class="fm-sub"><span class="fm-kee">${esc(L('fm_r_0'))}</span>: ${esc(L('fm_s_kee'))}</p></div>`;
  }

  /* ---------- Tattica ---------- */
  function tabTactic(s) {
    const t = s.teams[s.me];
    const chips = (act, list, cur, lab) => `<div class="fm-chips" role="radiogroup">${list.map((v) => `<button class="fm-chip${v === cur ? ' on' : ''}" role="radio" aria-checked="${v === cur}" data-act="${act}" data-id="${v}">${esc(lab(v))}</button>`).join('')}</div>`;
    return `<div class="fm-card"><h4>${esc(L('fm_form'))}</h4>${chips('form', HH.fmMatch.FORMS, t.form, (v) => v)}</div>
      <div class="fm-card"><h4>${esc(L('fm_ment'))}</h4>${chips('ment', [-1, 0, 1], t.ment, (v) => L(MENTK[v]))}</div>
      <div class="fm-card"><h4>${esc(L('fm_press'))}</h4>${chips('press', [0, 1, 2], t.press, (v) => L('fm_p_' + v))}</div>
      <div class="fm-card"><h4>${esc(L('fm_train'))}</h4>${chips('train', FL().TRAIN, s.train, (v) => L('fm_tr_' + v))}</div>`;
  }

  /* ---------- Mercato ---------- */
  function tabMarket(s, ui) {
    const fm = FL(), seg = `<div class="fm-seg">${['buy', 'sell', 'youth'].map((k) => `<button class="${ui.mk === k ? 'on' : ''}" data-act="mk" data-id="${k}">${esc(L(k === 'buy' ? 'fm_buy' : k === 'sell' ? 'fm_sell' : 'fm_youthm'))}</button>`).join('')}</div>`;
    const full = fm.squadOf(s, s.me).length >= fm.SQUAD_MAX;
    let body = '';
    if (ui.mk === 'buy') {
      body = s.market.map((id) => s.pl[id]).filter(Boolean).map((p) => {
        const pr = fm.price(s, p), fee = fm.loanFee(p), from = p.tm >= 0 ? s.teams[p.tm].short : L('fm_free');
        const btns = `<span class="fm-act"><button class="fm-btn sm main" data-act="buy" data-id="${p.id}" ${s.cash < pr || full ? 'disabled' : ''}>${esc(L('fm_buy'))} ${ac(pr)}</button>
          ${p.tm >= 0 ? `<button class="fm-btn sm" data-act="loanin" data-id="${p.id}" ${s.cash < fee || full ? 'disabled' : ''}>${esc(L('fm_loanin'))} ${ac(fee)}</button>` : ''}</span>`;
        return `<div class="fm-card" style="padding:6px">${plRow(s, p, { btn: false, sub: esc(from) })}${btns}</div>`;
      }).join('') || `<p class="fm-sub">—</p>`;
      if (full) body = `<p class="fm-sub">${esc(L('fm_full'))}</p>` + body;
    } else if (ui.mk === 'sell') {
      body = fm.squadOf(s, s.me).map((p) => `<div class="fm-card" style="padding:6px">${plRow(s, p, { btn: false, extra: `<span class="fm-ovr">${Gn.ovr(p)}</span>` })}
        <span class="fm-act">${p.loan < 0 ? `<button class="fm-btn sm" data-act="sell" data-id="${p.id}">${esc(L('fm_sell'))} ${ac(p.val * 0.9)}</button>` : ''}
        ${p.loan < 0 && p.age <= 23 ? `<button class="fm-btn sm" data-act="loanout" data-id="${p.id}">${esc(L('fm_loanout'))}</button>` : ''}</span></div>`).join('');
    } else {
      body = s.youth.map((id) => s.pl[id]).filter(Boolean).map((p) => `<div class="fm-card" style="padding:6px">${plRow(s, p, { btn: false, sub: `${esc(L('fm_pot'))} ${p.pot}` })}
        <span class="fm-act"><button class="fm-btn sm mint" data-act="promote" data-id="${p.id}" ${full ? 'disabled' : ''}>${IC.sprout}${esc(L('fm_promote'))}</button>
        <button class="fm-btn sm" data-act="release" data-id="${p.id}">${esc(L('fm_release'))}</button></span></div>`).join('') || '<p class="fm-sub">—</p>';
    }
    return `${seg}<div class="fm-row sp fm-sub"><span>${esc(L('fm_squad_n'))}: ${fm.squadOf(s, s.me).length}/${fm.SQUAD_MAX}</span><span>${ac(s.cash)}</span></div>${body}`;
  }

  /* ---------- Classifica e coppa ---------- */
  function tabTable(s, ui) {
    const fm = FL(), seg = `<div class="fm-seg">${[0, 1, 2].map((k) => `<button class="${ui.tb === k ? 'on' : ''}" data-act="tb" data-id="${k}">${esc(k === 2 ? L('fm_cup') : L(k ? 'fm_d2' : 'fm_d1'))}</button>`).join('')}</div>`;
    if (ui.tb === 2) {
      const rounds = s.cup.rounds.map((r, n) => `<div class="fm-card"><h4>${esc(cupName(n))}</h4><div class="fm-res">${r.map(([h, a], k) => {
        const res = s.cup.res[n] && s.cup.res[n][k];
        const me = h === s.me || a === s.me;
        const wn = (id) => (res && res.w === id ? ' style="font-weight:800"' : '');
        return `<span class="r${me ? ' me' : ''}"${wn(h)}>${esc(s.teams[h].short)}</span><span class="c">${res ? `${res.hg}–${res.ag}${res.pen ? ` <small>(${res.pen[0]}–${res.pen[1]})</small>` : ''}` : '–'}</span><span${wn(a)} class="${me ? 'me' : ''}">${esc(s.teams[a].short)}</span>`;
      }).join('')}</div></div>`).join('');
      const w = s.cup.winner != null ? `<div class="fm-card fm-row">${IC.cup}<b>${esc(L('fm_winner'))}: ${esc(s.teams[s.cup.winner].name)}</b></div>` : '';
      return seg + w + rounds;
    }
    const rows = fm.table(s, ui.tb).map((r, i, all) => {
      const t = s.teams[r.id], up = ui.tb === 1 && i < 2, down = ui.tb === 0 && i >= all.length - 2;
      return `<tr class="${up ? 'up' : ''}${down ? 'down' : ''}${r.id === s.me ? ' me' : ''}"><td>${i + 1}${up ? IC.up.replace('<svg', '<svg class="z"') : down ? IC.down.replace('<svg', '<svg class="z"') : ''}</td>
        <td class="nm"><span class="nmw">${kitSvg(t.kit)}<span>${esc(t.name)}</span></span></td><td>${r.pl}</td><td>${r.gf - r.ga > 0 ? '+' : ''}${r.gf - r.ga}</td><td><b>${r.pts}</b></td></tr>`;
    }).join('');
    return `${seg}<div class="fm-card"><table class="fm-tbl"><thead><tr><th>#</th><th></th><th>${esc(L('fm_pl'))}</th><th>${esc(L('fm_gd'))}</th><th>${esc(L('fm_pts'))}</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="fm-sub" style="margin:6px 0 0">${ui.tb === 0 ? `${IC.down.replace('<svg', '<svg class="z" style="width:14px;height:14px"')} ${esc(L('fm_down'))}` : `${IC.up.replace('<svg', '<svg class="z" style="width:14px;height:14px"')} ${esc(L('fm_up'))}`}</p></div>`;
  }

  /* ---------- Club ---------- */
  function tabClub(s) {
    const fm = FL(), t = s.teams[s.me], by = {};
    s.ledger.forEach(([, k, v]) => { by[k] = (by[k] || 0) + v; });
    const inc = Object.entries(by).filter(([, v]) => v > 0), sp = Object.entries(by).filter(([, v]) => v < 0);
    const li = (arr) => arr.map(([k, v]) => `<div class="fm-row sp"><span>${esc(L('fm_k_' + k))}</span>${ac(v)}</div>`).join('') || '<p class="fm-sub">—</p>';
    const sq = fm.squadOf(s, s.me);
    const hist = s.hist.slice().reverse().map((h) => `<div class="fm-row sp"><span>${esc(L('fm_season'))} ${h.season} · ${esc(L(h.div ? 'fm_d2' : 'fm_d1'))}</span><span class="fm-row">${h.pos}° ${berries(h.stars)}${h.cup === s.me ? IC.cup : ''}</span></div>`).join('');
    const tro = s.trophies.map((x) => `<span class="fm-chip">${IC.cup.replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px"')} ${esc(L('fm_tr_' + x.k))} ${x.season}</span>`).join('');
    return `<div class="fm-card"><div class="fm-row">${kitSvg(t.kit, null, 'fm-kit big')}<div><b>${esc(t.name)}</b><div class="fm-sub">${esc(t.city)} · ${esc(L('fm_fans'))} ${nf(t.fans)}</div></div></div></div>
      <div class="fm-card"><div class="fm-row sp"><h4>${esc(L('fm_cash'))}</h4><b>${ac(s.cash)}</b></div>
        <div class="fm-row sp fm-sub"><span>${esc(L('fm_value'))}</span>${ac(sq.reduce((a, p) => a + p.val, 0))}</div>
        <div class="fm-row sp fm-sub"><span>${esc(L('fm_wage'))} / ${esc(L('fm_week'))}</span>${ac(-sq.reduce((a, p) => a + p.wage, 0))}</div></div>
      <div class="fm-card"><h4>${esc(L('fm_income'))}</h4>${li(inc)}</div><div class="fm-card"><h4>${esc(L('fm_spend'))}</h4>${li(sp)}</div>
      ${tro ? `<div class="fm-card"><h4>${esc(L('fm_trophies'))}</h4><div class="fm-chips">${tro}</div></div>` : ''}
      ${hist ? `<div class="fm-card"><h4>${esc(L('fm_hist'))}</h4>${hist}</div>` : ''}
      <button class="fm-btn" data-act="newcareer">${esc(L('fm_newcareer'))}</button>`;
  }

  /* ---------- fine stagione ---------- */
  function seasonEnd(s) {
    const h = s.hist[s.hist.length - 1], T = (id) => s.teams[id];
    if (!h) return '';
    const me = s.me, lines = [];
    if (h.champ === me || h.champ2 === me) lines.push(`<p class="fm-row">${IC.cup}<b>${esc(L('fm_champ'))}</b></p>`);
    if (h.cup === me) lines.push(`<p class="fm-row">${IC.cup}<b>${esc(L('fm_cupwin'))}</b></p>`);
    if (h.up.includes(me)) lines.push(`<p class="fm-row">${IC.up}<b>${esc(L('fm_promoted'))}</b></p>`);
    if (h.down.includes(me)) lines.push(`<p class="fm-row">${IC.down}<b>${esc(L('fm_relegated'))}</b></p>`);
    const say = h.stars >= 3 ? L('fm_h_win1') : h.stars === 2 ? L('fm_obj_ok') : L('fm_h_loss2');
    return `<div class="fm-card"><h4>${esc(L('fm_end'))}</h4>${hari(say)}
      <p class="fm-row sp"><span>${esc(L('fm_pos'))}</span><b>${h.pos}° · ${esc(L(h.div ? 'fm_d2' : 'fm_d1'))}</b></p>
      <p class="fm-row sp"><span>${esc(L('fm_obj'))}: ${esc(L('fm_obj_' + h.obj.k))}</span>${berries(h.stars)}</p>${lines.join('')}
      <div class="fm-sub">${IC.up.replace('<svg', '<svg class="z" style="width:14px;height:14px"')} ${h.up.map((id) => esc(T(id).name)).join(', ')}</div>
      <div class="fm-sub">${IC.down.replace('<svg', '<svg class="z" style="width:14px;height:14px"')} ${h.down.map((id) => esc(T(id).name)).join(', ')}</div>
      <div class="fm-sub">${IC.cup.replace('<svg', '<svg class="z" style="width:14px;height:14px"')} ${esc(T(h.cup).name)}</div>
      <button class="fm-btn main" data-act="nextseason" style="margin-top:8px">${esc(L('next'))}</button></div>`;
  }

  function hub(s, ui) {
    const body = { match: tabMatch, squad: tabSquad, tactic: tabTactic, market: tabMarket, table: tabTable, club: tabClub }[ui.tab] || tabMatch;
    return `${top(s)}<div class="fm-body" role="tabpanel">${body(s, ui)}</div>${tabs(ui.tab)}`;
  }
  HH.fmHub = { setup, hub, plRow, ac, hari, cupName };
})(typeof globalThis !== 'undefined' ? globalThis : window);
