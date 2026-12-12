/* Hari Calcio Manager — testi di riserva (inglese), icone SVG, maglie, musetti degli animali, card e tutorial.
 * Tutti i colori sono token CSS --fm-* (fm.css): maglie --fm-k0..k11, animali --fm-sp-<specie> e --fm-sp-<specie>-2.
 * Le maglie hanno sempre anche un motivo (tinta unita, strisce, cerchi, metà, fascia, quadri) e il numero: due
 * squadre non si distinguono mai solo per il colore. Legge solo HH.i18n.
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const label = (k, en) => { const v = HH.i18n && HH.i18n.t ? HH.i18n.t(k) : k; return v && v !== k ? v : en; };
  const EN = {
    fm_board: 'Football pitch: stick to run, buttons to pass and shoot',
    fm_pick: 'Choose your team', fm_newworld: 'Other teams', fm_d1: 'First division', fm_d2: 'Second division', fm_strength: 'Strength',
    fm_t_match: 'Match', fm_t_squad: 'Squad', fm_t_tactic: 'Tactics', fm_t_market: 'Market', fm_t_table: 'Table', fm_t_club: 'Club',
    fm_season: 'Season', fm_day: 'Matchday', fm_cup: 'Cup', fm_cup_r0: 'Round of 16', fm_cup_r1: 'Quarter-final', fm_cup_r2: 'Semi-final', fm_cup_r3: 'Final',
    fm_home: 'Home', fm_away: 'Away', fm_quick: 'Instant result', fm_watch: 'Watch', fm_playm: 'Play', fm_mode: 'How do you want to play it?',
    fm_nomatch: 'We are out of the cup: the others play today', fm_advance: 'Next day', fm_obj: 'Objective', fm_obj_title: 'Win the league',
    fm_obj_top: 'Top four', fm_obj_safe: 'Avoid relegation', fm_obj_promo: 'Promotion', fm_obj_mid: 'Not last', fm_last: 'Last matchday', fm_news: 'News',
    fm_r_0: 'GK', fm_r_1: 'DF', fm_r_2: 'MF', fm_r_3: 'FW',
    fm_s_pac: 'Speed', fm_s_sho: 'Shooting', fm_s_pas: 'Passing', fm_s_tck: 'Tackling', fm_s_kee: 'Saves', fm_ovr: 'Rating', fm_age: 'Age', fm_pot: 'Potential', fm_skills: 'Skills',
    fm_fit: 'Fitness', fm_mor: 'Morale', fm_wage: 'Wage', fm_cold: 'Has a cold', fm_ankle: 'Twisted ankle', fm_sus: 'Suspended', fm_loan: 'On loan',
    fm_xi: 'Starting eleven', fm_bench: 'Bench', fm_others: 'Reserves', fm_auto: 'Hari picks', fm_tapswap: 'Tap a player, then another one to swap them',
    fm_form: 'Formation', fm_ment: 'Mentality', fm_m_def: 'Defensive', fm_m_bal: 'Balanced', fm_m_att: 'Attacking', fm_press: 'Pressing', fm_p_0: 'Low', fm_p_1: 'Medium', fm_p_2: 'High',
    fm_train: 'Weekly training', fm_tr_bal: 'Balanced', fm_tr_att: 'Attack', fm_tr_def: 'Defence', fm_tr_fit: 'Fitness', fm_tr_yth: 'Young players', fm_tr_rest: 'Rest',
    fm_buy: 'Buy', fm_sell: 'Sell', fm_loanin: 'Loan', fm_loanout: 'Loan out', fm_youthm: 'Academy', fm_promote: 'Promote', fm_release: 'Let go', fm_free: 'Free agent',
    fm_nocash: 'Not enough acorns', fm_full: 'The squad is full', fm_few: 'The squad is too small',
    fm_pts: 'Pts', fm_pl: 'P', fm_gd: 'GD', fm_up: 'Promotion', fm_down: 'Relegation', fm_winner: 'Winner', fm_pens: 'pens',
    fm_cash: 'Acorns', fm_income: 'Income', fm_spend: 'Expenses', fm_k_gate: 'Tickets', fm_k_wage: 'Wages', fm_k_sponsor: 'Sponsor', fm_k_prize: 'Prizes',
    fm_k_buy: 'Purchases', fm_k_sell: 'Sales', fm_k_loan: 'Loans', fm_hist: 'History', fm_trophies: 'Trophies', fm_fans: 'Fans',
    fm_tr_league: 'League title', fm_tr_league2: 'Second division title', fm_tr_cup: 'Cup',
    fm_half: 'Half time', fm_fulltime: 'Full time', fm_goal: 'GOAL!', fm_subs: 'Substitutions', fm_tactic: 'Tactics', fm_speed: 'Speed', fm_pass: 'Pass', fm_shoot: 'Shoot',
    fm_shots: 'Shots', fm_poss: 'Possession', fm_continue: 'Continue', fm_sub_pick: 'Tap who comes off, then who comes on', fm_nosubs: 'No substitutions left',
    fm_ctrl: 'Stick to run · Pass · hold Shoot for a stronger shot, then steer for spin. Or swipe to shoot!',
    fm_end: 'Season over!', fm_pos: 'Final position', fm_promoted: 'Promoted!', fm_relegated: 'Relegated', fm_champ: 'Champions!', fm_cupwin: 'Cup winners!',
    fm_newcareer: 'New career', fm_confirm_new: 'Start a new career? Your club will be lost.', fm_yes: 'Yes', fm_no: 'No',
    fm_n_season: 'Season {n} begins!', fm_n_over: 'Season over: you finished {pos}°', fm_n_buy: '{name} joins the team', fm_n_sell: '{name} leaves the team',
    fm_n_retire: '{name} retires: thank you!', fm_n_cold: '{name} has a cold', fm_n_ankle: '{name} twisted an ankle',
    fm_h_win1: 'What a team! Cake for everyone!', fm_h_win2: 'Great win, keep it up!', fm_h_draw: 'A draw: one point in the pocket.',
    fm_h_loss1: 'Never mind, we will train harder!', fm_h_loss2: 'Chin up: the next one is ours!', fm_h_goal: 'Goooal!', fm_h_goalthem: 'Oops, they scored…',
    fm_h_save: 'What a save!', fm_h_post: 'The post! So close!', fm_h_halft: 'Half time: drink some water!', fm_h_card: 'Yellow card: calm down, friends!',
    fm_h_inj: '{name} is not well: maybe a substitution?', fm_h_sub: 'Fresh legs!', fm_h_start: 'Let’s play!', fm_h_tired: 'Some players are tired: try a substitution',
    fm_obj_ok: 'Objective reached!', fm_squad_n: 'Players', fm_value: 'Squad value', fm_week: 'Week',
    fm_offside: 'Offside', fm_pen: 'Penalty', fm_h_offside: 'Offside! The flag is up.', fm_h_pen: 'Penalty! Fingers crossed…',
    fm_h_so: 'Penalty shoot-out: good luck, everyone!', fm_pk_aim: 'Aim with the stick, hold Shoot for power. Or swipe!',
    fm_pk_dive: 'Where does the keeper dive? Choose before the kick!', fm_dive: 'Dive', fm_pk_stay: 'Stay in the middle', fm_h_pkmiss: 'Missed!',
    // già tradotte
    pa_paused: 'Paused', pa_tap: 'Tap to continue', pa_pause: 'Pause', play: 'Play', next: 'Next', level: 'Level', er_close: 'Close',
  };
  const L = (k) => label(k, EN[k] || k);
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const F = (k, a) => L(k).replace(/\{(\w+)\}/g, (_, x) => (a && a[x] != null ? a[x] : ''));

  /* ---------- animali: come sono fatti (uguale per SVG e canvas) ---------- */
  // ear: tipo di orecchie · mark: segni sul muso (mask procione, patch panda, stripe tigre, face pinguino, beak gufo)
  const SP = {
    hedgehog: { ear: 'spike' }, bunny: { ear: 'long' }, fox: { ear: 'tri', mark: 'cheek' }, panda: { ear: 'round', mark: 'patch' }, cat: { ear: 'tri' },
    bear: { ear: 'round' }, raccoon: { ear: 'tri', mark: 'mask' }, frog: { ear: 'bump' }, penguin: { ear: 'none', mark: 'face' }, koala: { ear: 'fluff' },
    hamster: { ear: 'round', mark: 'cheek' }, dog: { ear: 'flop' }, tiger: { ear: 'round', mark: 'stripe' }, sheep: { ear: 'wool' }, owl: { ear: 'tuft', mark: 'beak' },
    mouse: { ear: 'big' },
  };
  // musetto in SVG (viewBox 0 0 24 24) per le liste
  function face(sp) {
    const d = SP[sp] || SP.bear, c = `var(--fm-sp-${sp})`, c2 = `var(--fm-sp-${sp}-2)`, k = 'var(--fm-ink)';
    const ears = {
      spike: '<path d="M3 13l1-6 3 2 2-5 3 3 3-3 2 5 3-2 1 6z" fill="C2" stroke="K" stroke-width="1"/>',
      long: '<ellipse cx="8" cy="5" rx="2.2" ry="5" fill="C" stroke="K"/><ellipse cx="16" cy="5" rx="2.2" ry="5" fill="C" stroke="K"/><ellipse cx="8" cy="5.5" rx="1" ry="3.4" fill="C2"/><ellipse cx="16" cy="5.5" rx="1" ry="3.4" fill="C2"/>',
      tri: '<path d="M4 11l2-8 5 5zM20 11l-2-8-5 5z" fill="C" stroke="K" stroke-linejoin="round"/>',
      round: '<circle cx="5.5" cy="7" r="3" fill="C2" stroke="K"/><circle cx="18.5" cy="7" r="3" fill="C2" stroke="K"/>',
      bump: '<circle cx="8" cy="7.5" r="3.2" fill="C" stroke="K"/><circle cx="16" cy="7.5" r="3.2" fill="C" stroke="K"/>',
      none: '', fluff: '<circle cx="4.5" cy="9" r="4" fill="C2" stroke="K"/><circle cx="19.5" cy="9" r="4" fill="C2" stroke="K"/>',
      flop: '<ellipse cx="4.5" cy="13" rx="2.6" ry="5" fill="C2" stroke="K"/><ellipse cx="19.5" cy="13" rx="2.6" ry="5" fill="C2" stroke="K"/>',
      wool: '<circle cx="7" cy="6.5" r="3" fill="C2" stroke="K"/><circle cx="12" cy="5" r="3" fill="C2" stroke="K"/><circle cx="17" cy="6.5" r="3" fill="C2" stroke="K"/>',
      tuft: '<path d="M5 10l1-7 4 5zM19 10l-1-7-4 5z" fill="C2" stroke="K" stroke-linejoin="round"/>',
      big: '<circle cx="5" cy="7" r="4.2" fill="C" stroke="K"/><circle cx="19" cy="7" r="4.2" fill="C" stroke="K"/><circle cx="5" cy="7" r="2.4" fill="C2"/><circle cx="19" cy="7" r="2.4" fill="C2"/>',
    }[d.ear];
    const marks = {
      patch: '<ellipse cx="8.6" cy="13.5" rx="2.4" ry="2.8" fill="C2"/><ellipse cx="15.4" cy="13.5" rx="2.4" ry="2.8" fill="C2"/>',
      mask: '<path d="M4.5 12.5q7.5-3 15 0l-1 3q-6.5-2-13 0z" fill="C2"/>',
      stripe: '<path d="M12 7v3M9 7.5l1 2.5M15 7.5l-1 2.5" stroke="C2" stroke-width="1.4" stroke-linecap="round"/>',
      face: '<ellipse cx="12" cy="15" rx="6" ry="5" fill="C2"/>', cheek: '<ellipse cx="12" cy="17.5" rx="5" ry="3" fill="C2"/>',
      beak: '<path d="M10.5 15.5h3l-1.5 2.5z" fill="var(--fm-beak)"/>',
    }[d.mark] || '';
    const eyes = d.ear === 'bump' ? '<circle cx="8" cy="7.5" r="1.4" fill="K"/><circle cx="16" cy="7.5" r="1.4" fill="K"/>'
      : '<circle cx="8.6" cy="13.6" r="1.3" fill="K"/><circle cx="15.4" cy="13.6" r="1.3" fill="K"/><circle cx="9" cy="13.1" r=".45" fill="var(--fm-hi)"/><circle cx="15.8" cy="13.1" r=".45" fill="var(--fm-hi)"/>';
    const svg = `<svg class="fm-face" viewBox="0 0 24 24" aria-hidden="true"><g stroke-width=".9">${ears}<circle cx="12" cy="14" r="8" fill="C" stroke="K"/>${marks}${eyes}
      <ellipse cx="6.5" cy="17" rx="1.6" ry="1" fill="var(--fm-blush)"/><ellipse cx="17.5" cy="17" rx="1.6" ry="1" fill="var(--fm-blush)"/>${d.mark === 'beak' ? '' : '<path d="M11 17.6q1 .9 2 0" stroke="K" fill="none" stroke-linecap="round"/>'}</g></svg>`;
    return svg.replace(/="C2"/g, `="${c2}"`).replace(/="C"/g, `="${c}"`).replace(/="K"/g, `="${k}"`);
  }

  /* ---------- maglie ---------- */
  let kitN = 0;
  // maglia in SVG (viewBox 0 0 32 32): colore, motivo, numero facoltativo
  function kitSvg(kit, num, cls) {
    const c1 = `var(--fm-k${kit.c1})`, c2 = `var(--fm-k${kit.c2})`, id = 'fmk' + (++kitN);
    const shirt = 'M9 4l-6 5 3 5 3-2v16h14V12l3 2 3-5-6-5q-3 3-7 3t-7-3z';
    const pat = [
      '',
      `<rect x="11" y="0" width="3" height="32" fill="${c2}"/><rect x="18" y="0" width="3" height="32" fill="${c2}"/><rect x="4" y="0" width="3" height="32" fill="${c2}"/><rect x="25" y="0" width="3" height="32" fill="${c2}"/>`,
      `<rect x="0" y="11" width="32" height="4" fill="${c2}"/><rect x="0" y="19" width="32" height="4" fill="${c2}"/>`,
      `<rect x="16" y="0" width="16" height="32" fill="${c2}"/>`,
      `<path d="M2 4L28 30 34 30 8 4z" fill="${c2}"/>`,
      `<rect x="9" y="12" width="5" height="5" fill="${c2}"/><rect x="19" y="12" width="5" height="5" fill="${c2}"/><rect x="14" y="17" width="5" height="5" fill="${c2}"/><rect x="9" y="22" width="5" height="5" fill="${c2}"/><rect x="19" y="22" width="5" height="5" fill="${c2}"/><rect x="14" y="7" width="5" height="5" fill="${c2}"/>`,
    ][kit.pat] || '';
    return `<svg class="${cls || 'fm-kit'}" viewBox="0 0 32 32" aria-hidden="true"><clipPath id="${id}"><path d="${shirt}"/></clipPath>
      <g clip-path="url(#${id})"><rect width="32" height="32" fill="${c1}"/>${pat}</g><path d="${shirt}" fill="none" stroke="var(--fm-ink)" stroke-width="1.4" stroke-linejoin="round"/>
      ${num != null ? `<text x="16" y="23" text-anchor="middle" class="fm-kitn">${num}</text>` : ''}</svg>`;
  }

  /* ---------- icone ---------- */
  const I = (d, extra) => `<svg viewBox="0 0 24 24" aria-hidden="true" ${extra || ''}>${d}</svg>`;
  const IC = {
    ball: I('<circle cx="12" cy="12" r="9" fill="var(--fm-ball)" stroke="var(--fm-ink)" stroke-width="1.6"/><path d="M12 7.5l3.6 2.6-1.4 4.3h-4.4l-1.4-4.3z" fill="var(--fm-ball-2)"/>'),
    acorn: I('<path d="M6 10q6-6 12 0v1H6z" fill="var(--fm-acorn-2)" stroke="var(--fm-ink)" stroke-width="1.4"/><path d="M7 11h10q0 9-5 10-5-1-5-10z" fill="var(--fm-acorn)" stroke="var(--fm-ink)" stroke-width="1.4"/><path d="M12 5v-2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'),
    whistle: I('<circle cx="10" cy="14" r="6" fill="var(--fm-gold)" stroke="var(--fm-ink)" stroke-width="1.5"/><path d="M14 9h7v4h-5" fill="var(--fm-gold)" stroke="var(--fm-ink)" stroke-width="1.5" stroke-linejoin="round"/>'),
    shirt: I('<path d="M8 3L3 7l2.5 4L8 9.5V21h8V9.5l2.5 1.5L21 7l-5-4q-1.5 2-4 2T8 3z" fill="var(--accent)" stroke="var(--fm-ink)" stroke-width="1.5" stroke-linejoin="round"/>'),
    board: I('<rect x="3" y="4" width="18" height="16" rx="2" fill="var(--fm-grass)" stroke="var(--fm-ink)" stroke-width="1.5"/><path d="M12 4v16M3 12h3M18 12h3" stroke="var(--fm-line)" stroke-width="1.4"/><circle cx="12" cy="12" r="2.6" fill="none" stroke="var(--fm-line)" stroke-width="1.3"/>'),
    cart: I('<path d="M3 4h3l2 11h10l2-8H7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9" cy="19" r="1.8" fill="currentColor"/><circle cx="17" cy="19" r="1.8" fill="currentColor"/>'),
    cup: I('<path d="M7 4h10v4a5 5 0 0 1-10 0z" fill="var(--fm-gold)" stroke="var(--fm-ink)" stroke-width="1.5"/><path d="M7 6H4q0 4 4 4M17 6h3q0 4-4 4M12 13v4M8 20h8l-1-3H9z" fill="none" stroke="var(--fm-ink)" stroke-width="1.5" stroke-linejoin="round"/>'),
    list: I('<path d="M5 6h14M5 12h14M5 18h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
    house: I('<path d="M4 11l8-7 8 7v9H4z" fill="var(--fm-acorn-2)" stroke="var(--fm-ink)" stroke-width="1.5" stroke-linejoin="round"/><rect x="10" y="14" width="4" height="6" fill="var(--fm-ink)"/>'),
    play: I('<path d="M8 5l11 7-11 7z" fill="currentColor"/>'), pause: I('<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/>'),
    fast: I('<path d="M4 5l8 7-8 7zM12 5l8 7-8 7z" fill="currentColor"/>'), swap: I('<path d="M5 8h12l-3-3M19 16H7l3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
    cold: I('<circle cx="12" cy="12" r="8" fill="var(--fm-cold)" stroke="var(--fm-ink)" stroke-width="1.4"/><path d="M8 11h2M14 11h2M9 16q3-2 6 0" stroke="var(--fm-ink)" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M15.5 13q1 2 0 3" stroke="var(--fm-tear)" stroke-width="1.6" fill="none"/>'),
    ankle: I('<path d="M9 3v10l-4 5h11l2-3-3-2V3z" fill="var(--fm-bandage)" stroke="var(--fm-ink)" stroke-width="1.4" stroke-linejoin="round"/><path d="M9 8h5M9 11h5" stroke="var(--fm-ink)" stroke-width="1.2"/>'),
    card: I('<rect x="7" y="3" width="10" height="16" rx="2" fill="var(--fm-card-y)" stroke="var(--fm-ink)" stroke-width="1.4" transform="rotate(12 12 11)"/>'),
    red: I('<rect x="7" y="3" width="10" height="16" rx="2" fill="var(--fm-card-r)" stroke="var(--fm-ink)" stroke-width="1.4" transform="rotate(12 12 11)"/><path d="M10 9l4 4M14 9l-4 4" stroke="var(--fm-hi)" stroke-width="1.6"/>'),
    up: I('<path d="M12 5l7 9H5z" fill="var(--fm-good)" stroke="var(--fm-ink)" stroke-width="1.3" stroke-linejoin="round"/>'),
    down: I('<path d="M12 19l7-9H5z" fill="var(--fm-bad)" stroke="var(--fm-ink)" stroke-width="1.3" stroke-linejoin="round"/>'),
    loan: I('<path d="M4 12a8 8 0 0 1 14-5M20 12a8 8 0 0 1-14 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M18 3v4h-4M6 21v-4h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'),
    sprout: I('<path d="M12 21v-9" stroke="var(--fm-ink)" stroke-width="1.8" stroke-linecap="round"/><path d="M12 13q-7 0-7-7 7 0 7 7zM12 11q5-6 9-4-1 6-9 4z" fill="var(--fm-good)" stroke="var(--fm-ink)" stroke-width="1.3"/>'),
    berry: I('<path d="M12 7q7-1 7 5t-7 9q-7-3-7-9t7-5z" fill="var(--fm-k0)" stroke="var(--fm-ink)" stroke-width="1.4"/><path d="M8 6q4 3 8 0l-2-2-2 2-2-2z" fill="var(--fm-good)" stroke="var(--fm-ink)" stroke-width="1.1" stroke-linejoin="round"/><circle cx="10" cy="12" r=".8" fill="var(--fm-hi)"/><circle cx="14" cy="14" r=".8" fill="var(--fm-hi)"/><circle cx="11" cy="17" r=".8" fill="var(--fm-hi)"/>'),
    star: I('<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z" fill="var(--fm-gold)" stroke="var(--fm-ink)" stroke-width="1.3" stroke-linejoin="round"/>'),
  };
  // morale: faccina felice, tranquilla o triste (la bocca cambia, non solo il colore)
  const mood = (v) => I(`<circle cx="12" cy="12" r="9" fill="${v >= 75 ? 'var(--fm-good)' : v >= 50 ? 'var(--fm-gold)' : 'var(--fm-bad)'}" stroke="var(--fm-ink)" stroke-width="1.4"/><circle cx="9" cy="10" r="1.2" fill="var(--fm-ink)"/><circle cx="15" cy="10" r="1.2" fill="var(--fm-ink)"/><path d="${v >= 75 ? 'M8 14q4 4 8 0' : v >= 50 ? 'M8.5 15h7' : 'M8 16q4-3 8 0'}" stroke="var(--fm-ink)" stroke-width="1.5" fill="none" stroke-linecap="round"/>`, 'class="fm-mood"');
  const berries = (n) => `<span class="fm-berries" role="img" aria-label="${n}/3">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}">${IC.berry}</i>`).join('')}</span>`;
  // forza in 1..5 stelline (piene/vuote: la differenza non è solo di colore)
  const stars = (v) => { const n = Math.max(1, Math.min(5, Math.round((v - 50) / 6.5))); return `<span class="fm-stars" role="img" aria-label="${L('fm_strength')} ${n}/5">${'★'.repeat(n)}<i>${'☆'.repeat(5 - n)}</i></span>`; };

  /* ---------- card e tutorial ---------- */
  const scene = (inner) => `<svg viewBox="0 0 120 90" class="fm-card-art" aria-hidden="true">
    <rect width="120" height="90" rx="14" fill="var(--fm-stand)"/>
    <g fill="var(--fm-crowd-1)">${[10, 26, 42, 58, 74, 90, 106].map((x, i) => `<circle cx="${x}" cy="${8 + (i % 2) * 2}" r="5"/>`).join('')}</g>
    <g fill="var(--fm-crowd-2)">${[18, 34, 50, 66, 82, 98].map((x) => `<circle cx="${x}" cy="15" r="4.5"/>`).join('')}</g>
    <rect x="4" y="20" width="112" height="66" rx="8" fill="var(--fm-grass)"/>
    ${[0, 2, 4, 6].map((i) => `<rect x="${4 + i * 16}" y="20" width="16" height="66" fill="var(--fm-grass-2)"/>`).join('')}
    <g fill="none" stroke="var(--fm-line)" stroke-width="1.6"><rect x="8" y="24" width="104" height="58" rx="2"/><path d="M60 24v58"/><circle cx="60" cy="53" r="9"/><rect x="8" y="41" width="12" height="24"/><rect x="100" y="41" width="12" height="24"/></g>
    ${inner}</svg>`;
  const kid = (x, y, c, sp, flip) => `<g transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}">
    <ellipse cx="0" cy="13" rx="6" ry="2" fill="var(--fm-shadow)"/><path d="M-3 7l-2 6M3 7l3 5" stroke="var(--fm-ink)" stroke-width="2" stroke-linecap="round"/>
    <rect x="-5" y="-2" width="10" height="10" rx="4" fill="var(--fm-k${c})" stroke="var(--fm-ink)" stroke-width="1.2"/>
    <g transform="translate(-7 -15) scale(.58)">${face(sp).replace(/<svg[^>]*>|<\/svg>/g, '')}</g></g>`;
  const art = () => scene(`${kid(40, 50, 0, 'hedgehog')}${kid(82, 56, 1, 'bunny', true)}
    <ellipse cx="62" cy="70" rx="4" ry="1.6" fill="var(--fm-shadow)"/><g class="fm-bounce"><circle cx="60" cy="61" r="4" fill="var(--fm-ball)" stroke="var(--fm-ink)" stroke-width="1.2"/><path d="M60 58.6l1.8 1.3-.7 2h-2.2l-.7-2z" fill="var(--fm-ball-2)"/></g>
    <rect x="92" y="25" width="22" height="12" rx="3" fill="var(--fm-led-bg)"/><text x="103" y="34" text-anchor="middle" class="fm-led-t">2-1</text>`);
  const TUT = [
    { key: 'tu_fm_1', en: 'Choose a team and guide it season after season: league, cup, promotions. Hari is your assistant coach!', art: scene(kid(60, 52, 7, 'fox')) },
    { key: 'tu_fm_2', en: 'Pick the eleven, the formation and the tactics. Train the team every week and use the market to buy, sell and loan players.', art: scene(`${kid(30, 40, 3, 'panda')}${kid(60, 60, 3, 'cat')}${kid(90, 40, 3, 'bear')}`) },
    { key: 'tu_fm_3', en: 'Every match, choose: instant result, watch it from above (substitutions and tactics in the pause) or play it yourself!', art: art() },
    { key: 'tu_fm_4', en: 'Playing: stick to run, Pass, hold Shoot for a stronger shot and steer right after the kick to curl it. You can also swipe to shoot.', art: scene(`${kid(48, 54, 8, 'mouse')}<path d="M58 56q20-14 40-4" stroke="var(--fm-ball)" stroke-width="2" fill="none" stroke-dasharray="3 3"/>`) },
  ];

  HH.fmArt = { L, F, EN, esc, SP, face, kitSvg, IC, stars, mood, berries, art, TUT };
})(typeof globalThis !== 'undefined' ? globalThis : window);
