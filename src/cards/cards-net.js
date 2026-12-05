/* Giochi di carte — partita in rete locale a turni (puro: niente DOM, testabile in Node con lo stub di HH.mp).
 * Documentazione e protocollo: docs/cards.md ("Rete").
 *
 * Usa il Link del contratto HH.mp v1 (send(msg, { reliable }) · on('message' | 'close') · close()): a turni non serve
 * la sessione a tick fissi, tutti i messaggi viaggiano sul canale affidabile e ordinato.
 * Ospite autoritativo: lo stato vero (match di HH.cards) sta solo da chi ospita. A ogni cambio l'ospite manda al client
 * la VISTA del suo posto (HH.cards.view: la sua mano, le carte in tavola, i conteggi, le carte già uscite) e gli
 * eventi pubblici dell'ultima giocata: nessuna carta coperta degli altri né del mazzo passa sulla rete.
 * Il client manda solo le sue mosse; l'ospite le controlla (turno e legalità) prima di applicarle.
 *
 * Messaggi (campo cd):
 *   client → ospite  { cd: 'hi', v: 1, game }           entra (anche dopo una caduta: riprende il suo posto)
 *                    { cd: 'mv', seq, mv }               mossa (seq = versione della vista su cui l'ha scelta)
 *                    { cd: 'bye' }                       esce
 *   ospite → client  { cd: 'v', view, ev }               vista del suo posto + eventi pubblici dell'ultima giocata
 *                    { cd: 'no', seq }                   mossa rifiutata (vista vecchia o mossa non legale)
 *                    { cd: 'bye' }                       l'ospite chiude la partita
 * HH.cardsNet = { host(link, o), guest(link, o), V, CARD_KEYS, VIEW_KEYS, H_KEYS }
 */
(function (G) {
  const HH = (G.HH = G.HH || {});
  const V = 1;
  // campi che contengono carte nei messaggi (li controlla il test anti-trucco) e campi ammessi nella vista
  const CARD_KEYS = ['hand', 'table', 'trump', 'trick', 'gone', 'lastPlay', 'lastTrick', 'rest', 'c', 'cards', 't', 'known', 'piles'];
  const VIEW_KEYS = ['game', 'seat', 'opts', 'hand', 'dealer', 'scores', 'won', 'phase', 'winner', 'turn', 'seq', 'res', 'h'];
  const H_KEYS = ['n', 'me', 'hand', 'counts', 'table', 'deck', 'caps', 'scope', 'last', 'turn', 'dealer', 'played', 'total', 'gone', 'lastPlay', 'rest',
    'trump', 'tsuit', 'trick', 'lead', 'pts', 'tricks', 'lastTrick', 'sig',
    // tresette (accusi dichiarati, segnali, semi finiti, carte note: accusate o pescate a 2) e rubamazzo (mazzetti scoperti)
    'on', 'acc', 'accPts', 'sigLog', 'voids', 'known', 'lastDraw', 'piles', 'stolen'];
  const safeClose = (link) => { try { link.close(); } catch (e) { /* già chiuso */ } };

  /* ---------- chi ospita ----------
   * o: { seat (posto del client), view(seat) → vista, move(seat, mv, seq) → true se applicata, onJoin(), onDrop(why) }
   * ctl.push(ev) dopo ogni cambio manda al client la vista aggiornata; ctl.close() saluta e chiude. */
  function host(link, o) {
    let joined = false, closed = false;
    const ctl = { link, role: 'host', seat: o.seat, sent: 0 };
    const send = (m) => { if (!closed) { ctl.sent++; link.send(m, { reliable: true }); } };
    function gone(why) {
      if (closed) return;
      closed = true;
      if (o.onDrop) o.onDrop(why);
    }
    link.on('message', (m) => {
      if (!m || typeof m !== 'object' || closed) return;
      if (m.cd === 'hi') {
        if (m.v !== V || (o.game && m.game !== o.game)) { send({ cd: 'bye', why: 'version' }); return; }
        joined = true;
        if (o.onJoin) o.onJoin();
        ctl.push([]);
      } else if (m.cd === 'mv' && joined) {
        const ok = !!(m.mv && typeof m.mv === 'object') && o.move(o.seat, m.mv, m.seq);
        if (!ok) send({ cd: 'no', seq: m.seq });
      } else if (m.cd === 'bye') { gone('quit'); safeClose(link); }
    });
    link.on('close', (why) => gone(why || 'lost'));
    Object.assign(ctl, {
      joined: () => joined,
      closed: () => closed,
      push(ev) { if (joined) send({ cd: 'v', view: o.view(o.seat), ev: ev || [] }); },
      close() { if (closed) return; send({ cd: 'bye' }); closed = true; setTimeout(() => safeClose(link), 150); },
    });
    return ctl;
  }

  /* ---------- client ----------
   * o: { game, onView(view, ev), onReject(seq), onDrop(why), onBye() }; ctl.move(mv) manda una mossa. */
  function guest(link, o) {
    let closed = false, last = null;
    const ctl = { link, role: 'guest' };
    const send = (m) => { if (!closed) link.send(m, { reliable: true }); };
    function gone(why) {
      if (closed) return;
      closed = true;
      if (o.onDrop) o.onDrop(why);
    }
    link.on('message', (m) => {
      if (!m || typeof m !== 'object' || closed) return;
      if (m.cd === 'v' && m.view && m.view.h) { last = m.view; if (o.onView) o.onView(m.view, Array.isArray(m.ev) ? m.ev : []); }
      else if (m.cd === 'no') { if (o.onReject) o.onReject(m.seq); }
      else if (m.cd === 'bye') { if (o.onBye) o.onBye(m.why); gone('quit'); safeClose(link); }
    });
    link.on('close', (why) => gone(why || 'lost'));
    send({ cd: 'hi', v: V, game: o.game });
    Object.assign(ctl, {
      view: () => last,
      closed: () => closed,
      move(mv) { if (!last) return false; send({ cd: 'mv', seq: last.seq, mv }); return true; },
      close() { if (closed) return; send({ cd: 'bye' }); closed = true; setTimeout(() => safeClose(link), 150); },
    });
    return ctl;
  }

  HH.cardsNet = { host, guest, V, CARD_KEYS, VIEW_KEYS, H_KEYS };
})(typeof globalThis !== 'undefined' ? globalThis : window);
