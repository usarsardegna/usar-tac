/* =====================================================================
   USAR-SIMBOLI v1.0 · simboli operativi USAR per le app USAR M Sardegna
   (USAR-BoO-MAP, USAR-TAC). File unico condiviso: stessa grafica ovunque.
   Disegnati da zero seguendo le marcature INSARAG (Guidelines 2020,
   Annex B26 / B22) e le marcature FEMA US&R. Nessuna immagine copiata.
   Ideata e realizzata da VE Alessio Corvino – Comando VVF Cagliari
   ---------------------------------------------------------------------
   USO:  USAR_SIMBOLI.svg(chiave, campi)  -> stringa <svg> 100x100
         USAR_SIMBOLI.simboli[chiave]      -> {c, n, campi:[...], d}
         USAR_SIMBOLI.categorie            -> elenco categorie
         USAR_SIMBOLI.etichetta(chiave, campi) -> testo breve
   I "campi" sono i dati variabili (numero vittime, ID worksite, triage…)
   ===================================================================== */
(function () {
  'use strict';
  const OR = '#ff6a00', BL = '#1f4e9c', NE = '#1b1f23';
  const e = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const F = 'font-family="Arial Black,Arial,Helvetica,sans-serif" font-weight="900"';
  const T = (x, y, s, fs, col, extra = '') => `<text x="${x}" y="${y}" text-anchor="middle" ${F} font-size="${fs}" fill="${col}" ${extra}>${e(s)}</text>`;
  const fit = (s, base, max) => Math.max(9, Math.min(base, Math.floor(max / (Math.max(1, String(s).length) * 0.78))));
  const box = (txt, fill = BL, sub = '') => `<rect x="4" y="4" width="92" height="92" rx="9" fill="${fill}" stroke="#fff" stroke-width="5"/>${T(50, sub ? 52 : 60, txt, fit(txt, 30, 80), '#fff')}${sub ? T(50, 82, sub, fit(sub, 16, 80), '#fff') : ''}`;
  const tri = (inner, fill = '#ffd000') => `<path d="M50 5 L96 91 L4 91 Z" fill="${fill}" stroke="#000" stroke-width="5" stroke-linejoin="round"/>${inner}`;
  const tritxt = (s, fs) => T(50, 80, s, fs || (String(s).length > 1 ? 26 : 42), '#000');
  const n0 = v => Math.max(0, parseInt(v, 10) || 0);
  const oggi = () => { const d = new Date(); return String(d.getDate()).padStart(2, '0') + '/' + ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'][d.getMonth()]; };

  /* campi riutilizzabili */
  const Q = { k: 'q', n: 'Quantità', t: 'num', min: 1, def: 1 };
  const TRIAGE = [['', '— non valutato'], ['A', 'A · vivi confermati, meno di 12 h'], ['B', 'B · vivi confermati, oltre 12 h'], ['C', 'C · possibili vivi'], ['D', 'D · solo deceduti']];

  const S = {
    /* ---------------- COORDINAMENTO INSARAG ---------------- */
    boo: { c: 'coord', n: 'BoO (base operativa)', d: 'Base of Operations del team', campi: [{ k: 'id', n: 'Nome / team', t: 'txt', def: '' }],
      svg: x => `<rect x="4" y="4" width="92" height="92" rx="9" fill="${BL}" stroke="#fff" stroke-width="5"/><path d="M20 64 L50 20 L80 64 Z" fill="#fff"/><path d="M50 20 L50 64" stroke="${BL}" stroke-width="5"/>${T(50, 88, x.id || 'BoO', fit(x.id || 'BoO', 18, 80), '#fff')}` },
    ucc: { c: 'coord', n: 'UCC', d: 'USAR Coordination Cell', campi: [], svg: () => box('UCC') },
    scc: { c: 'coord', n: 'SCC', d: 'Sector Coordination Cell', campi: [{ k: 'id', n: 'Settore', t: 'txt', def: '' }], svg: x => box('SCC', BL, x.id) },
    rdc: { c: 'coord', n: 'RDC', d: 'Reception / Departure Centre', campi: [], svg: () => box('RDC') },
    osocc: { c: 'coord', n: 'OSOCC', d: 'On-Site Operations Coordination Centre', campi: [], svg: () => box('OSOCC') },
    lema: { c: 'coord', n: 'LEMA', d: 'Autorità locale di gestione emergenza', campi: [], svg: () => box('LEMA') },
    team: { c: 'coord', n: 'Team USAR', d: 'Posizione di un team (ID es. ITA-1)', campi: [{ k: 'id', n: 'ID team', t: 'txt', def: 'ITA-1' }], svg: x => box('TEAM', BL, x.id || '') },
    settore: { c: 'coord', n: 'Settore', d: 'Lettera del settore assegnato', campi: [{ k: 'id', n: 'Lettera', t: 'txt', def: 'A', max: 3 }],
      svg: x => `<circle cx="50" cy="50" r="44" fill="#fff" stroke="${BL}" stroke-width="8"/>${T(50, 68, x.id || 'A', fit(x.id || 'A', 52, 70), BL)}` },
    ccp: { c: 'coord', n: 'Punto raccolta feriti', d: 'Casualty Collection Point', campi: [],
      svg: () => `<rect x="4" y="4" width="92" height="92" rx="9" fill="#fff" stroke="#d32f2f" stroke-width="7"/><path d="M38 18h24v20h20v24H62v20H38V62H18V38h20z" fill="#d32f2f"/>` },
    eli: { c: 'coord', n: 'Area atterraggio elicotteri', d: 'Helipad / HLZ', campi: [],
      svg: () => `<circle cx="50" cy="50" r="44" fill="#fff" stroke="#1b1f23" stroke-width="7"/>${T(50, 70, 'H', 56, '#1b1f23')}` },

    /* ---------------- WORKSITE E TRIAGE ---------------- */
    ws: { c: 'ws', n: 'Worksite (ID + triage)', d: 'ID del worksite (settore-numero, es. C-6) e categoria di triage INSARAG',
      campi: [{ k: 'id', n: 'ID worksite', t: 'txt', def: 'A-1' }, { k: 'tri', n: 'Triage', t: 'sel', opt: TRIAGE, def: '' }],
      svg: x => { const id = x.id || 'A-1', t = x.tri || ''; return `<rect x="4" y="18" width="92" height="64" rx="4" fill="#fff" stroke="${OR}" stroke-width="8"/>` + (t ? `${T(36, 62, id, fit(id, 24, 52), OR)}<rect x="62" y="26" width="28" height="48" fill="${OR}"/>${T(76, 63, t, 32, '#fff')}` : T(50, 62, id, fit(id, 30, 80), OR)); } },
    asr: { c: 'ws', n: 'Livello ASR', d: 'Assessment, Search and Rescue level 1–5', campi: [{ k: 'lv', n: 'Livello', t: 'sel', opt: [['1', 'ASR 1 · valutazione area'], ['2', 'ASR 2 · triage worksite'], ['3', 'ASR 3 · ricerca e soccorso rapidi'], ['4', 'ASR 4 · ricerca e soccorso completi'], ['5', 'ASR 5 · recupero salme']], def: '3' }],
      svg: x => `<rect x="4" y="24" width="92" height="52" rx="26" fill="#2f3b45" stroke="#fff" stroke-width="5"/>${T(50, 60, 'ASR ' + (x.lv || '3'), 25, '#fff')}` },
    lato1: { c: 'ws', n: 'Lato 1 – FRONTE', d: 'Lato dell\'indirizzo stradale (gli altri lati in senso orario). Ruota la freccia verso l\'edificio.', campi: [{ k: 'rot', n: 'Direzione freccia (gradi)', t: 'rot', def: 0 }],
      svg: x => `<g transform="rotate(${+x.rot || 0} 50 50) translate(10 10) scale(.8)"><rect x="12" y="34" width="76" height="56" fill="#fff" stroke="#333" stroke-width="5"/><path d="M50 6 L50 30" stroke="${OR}" stroke-width="8"/><path d="M36 18 L50 2 L64 18 Z" fill="${OR}"/></g>${T(50, 76, '1', 34, OR)}` },
    quad: { c: 'ws', n: 'Quadranti A–E', d: 'Quadranti interni in senso orario dall\'angolo lati 1-2; E = nucleo centrale (scale, ascensori)', campi: [{ k: 'rot', n: 'Rotazione (gradi)', t: 'rot', def: 0 }],
      svg: x => `<g transform="rotate(${+x.rot || 0} 50 50)"><rect x="6" y="6" width="88" height="88" fill="#fff" stroke="#333" stroke-width="5"/><path d="M50 6V94M6 50H94" stroke="#333" stroke-width="3"/><g ${F} font-size="20" fill="#333" text-anchor="middle"><text x="27" y="36">A</text><text x="73" y="36">B</text><text x="73" y="82">C</text><text x="27" y="82">D</text></g></g><circle cx="50" cy="50" r="13" fill="${OR}"/>${T(50, 57, 'E', 18, '#fff')}` },
    vuoto: { c: 'ws', n: 'Spazio vuoto', d: 'Spazio vitale / void individuato', campi: [{ k: 'id', n: 'Nota (es. V1)', t: 'txt', def: '' }],
      svg: x => `<ellipse cx="50" cy="52" rx="44" ry="30" fill="#fff" stroke="${OR}" stroke-width="7" stroke-dasharray="12 7"/>${T(50, 62, x.id || 'SV', fit(x.id || 'SV', 26, 70), OR)}` },
    cinofilo: { c: 'ws', n: 'Segnalazione cinofila', d: 'Indicazione del cane da ricerca', campi: [{ k: 'id', n: 'Unità / nota', t: 'txt', def: '' }],
      svg: x => `<circle cx="50" cy="50" r="44" fill="#8d6e63" stroke="#fff" stroke-width="5"/>${T(50, 63, 'K9', 34, '#fff')}${x.id ? T(50, 88, x.id, fit(x.id, 13, 60), '#fff') : ''}` },

    /* ---------------- VITTIME E RCM ---------------- */
    vitt: { c: 'vitt', n: 'Vittime (V con L / D)', d: 'Marcatura vittime INSARAG: L = vivi confermati, D = deceduti confermati. Barrata quando tutte le vittime sono state rimosse.',
      campi: [{ k: 'L', n: 'Vivi confermati (L)', t: 'num', min: 0, def: 1 }, { k: 'D', n: 'Deceduti confermati (D)', t: 'num', min: 0, def: 0 }, { k: 'Lx', n: 'Vivi estratti', t: 'num', min: 0, def: 0 }, { k: 'Dx', n: 'Deceduti recuperati', t: 'num', min: 0, def: 0 }],
      svg: x => {
        const L = n0(x.L), D = n0(x.D), tutti = !L && !D && (n0(x.Lx) + n0(x.Dx)) > 0;
        const righe = []; if (L || !D) righe.push('L-' + L); if (D) righe.push('D-' + D);
        const y0 = righe.length > 1 ? 74 : 88;
        return `<path d="M12 6 L50 52 L88 6" fill="none" stroke="${OR}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`
          + righe.map((r, i) => T(50, y0 + i * 22, r, righe.length > 1 ? 21 : 26, OR, 'stroke="#fff" stroke-width="1.2"')).join('')
          + (tutti ? `<path d="M10 92 L90 58" stroke="#000" stroke-width="7"/>` : '');
      } },
    rcmC: { c: 'vitt', n: 'RCM · C (Clear)', d: 'Rapid Clearance Marking: nessuna vittima viva o deceduta', campi: [{ k: 'tm', n: 'ID team', t: 'txt', def: 'ITA-1' }, { k: 'dt', n: 'Data', t: 'txt', def: oggi }],
      svg: x => `<path d="M50 3 L95 48 L50 93 L5 48 Z" fill="#fff" stroke="${OR}" stroke-width="7"/>${T(50, 64, 'C', 44, OR)}` },
    rcmD: { c: 'vitt', n: 'RCM · D (solo deceduti)', d: 'Rapid Clearance Marking: solo deceduti', campi: [{ k: 'tm', n: 'ID team', t: 'txt', def: 'ITA-1' }, { k: 'dt', n: 'Data', t: 'txt', def: oggi }],
      svg: x => `<path d="M50 3 L95 48 L50 93 L5 48 Z" fill="#fff" stroke="${OR}" stroke-width="7"/>${T(50, 64, 'D', 44, OR)}` },

    /* ---------------- MARCATURE FEMA US&R ---------------- */
    femaS1: { c: 'fema', n: 'FEMA · struttura rischio basso', d: 'Building marking: riquadro vuoto, rischio basso di ulteriore crollo', campi: [{ k: 'hm', n: 'Materiali pericolosi (HM)', t: 'chk', def: '' }],
      svg: x => `<rect x="10" y="10" width="80" height="80" fill="#fff" stroke="${OR}" stroke-width="8"/>${x.hm ? T(50, 62, 'HM', 26, OR) : ''}` },
    femaS2: { c: 'fema', n: 'FEMA · struttura rischio moderato', d: 'Riquadro con una diagonale: danni significativi, puntellare/monitorare', campi: [{ k: 'hm', n: 'Materiali pericolosi (HM)', t: 'chk', def: '' }],
      svg: x => `<rect x="10" y="10" width="80" height="80" fill="#fff" stroke="${OR}" stroke-width="8"/><path d="M14 86 L86 14" stroke="${OR}" stroke-width="8"/>${x.hm ? T(32, 40, 'HM', 18, OR) : ''}` },
    femaS3: { c: 'fema', n: 'FEMA · struttura rischio alto', d: 'Riquadro con X: possibile crollo improvviso', campi: [{ k: 'hm', n: 'Materiali pericolosi (HM)', t: 'chk', def: '' }],
      svg: x => `<rect x="10" y="10" width="80" height="80" fill="#fff" stroke="${OR}" stroke-width="8"/><path d="M14 86 L86 14 M14 14 L86 86" stroke="${OR}" stroke-width="8"/>${x.hm ? `<rect x="34" y="40" width="32" height="20" fill="#fff"/>` + T(50, 57, 'HM', 16, OR) : ''}` },
    femaX: { c: 'fema', n: 'FEMA · ricerca (X)', d: 'Search marking: una barra = ricerca in corso, X = completata. Sinistra team/ora, sopra fine, destra pericoli, sotto vittime',
      campi: [{ k: 'fatto', n: 'Ricerca completata (X)', t: 'chk', def: '' }, { k: 'tm', n: 'Sinistra: team e ora ingresso', t: 'txt', def: '' }, { k: 'fi', n: 'Sopra: data/ora fine', t: 'txt', def: '' }, { k: 'hz', n: 'Destra: pericoli', t: 'txt', def: '' }, { k: 'vt', n: 'Sotto: vittime (es. 2L 1D)', t: 'txt', def: '' }],
      svg: x => `<path d="M16 84 L84 16" stroke="${OR}" stroke-width="9" stroke-linecap="round"/>${x.fatto ? `<path d="M16 16 L84 84" stroke="${OR}" stroke-width="9" stroke-linecap="round"/>` : ''}`
        + (x.tm ? T(16, 56, String(x.tm).slice(0, 6), 11, '#000') : '') + (x.fi ? T(50, 16, String(x.fi).slice(0, 8), 11, '#000') : '') + (x.hz ? T(84, 56, String(x.hz).slice(0, 6), 11, '#000') : '') + (x.vt ? T(50, 96, String(x.vt).slice(0, 8), 12, '#000') : '') },
    femaV: { c: 'fema', n: 'FEMA · vittima', d: 'V = possibile vittima; cerchiata = viva confermata; barrata = deceduta; X = rimosse', campi: [{ k: 'st', n: 'Stato', t: 'sel', opt: [['', 'Possibile vittima'], ['L', 'Viva confermata (cerchio)'], ['D', 'Deceduta (barra)'], ['X', 'Rimosse (X)']], def: '' }],
      svg: x => `<path d="M22 22 L50 66 L78 22" fill="none" stroke="${OR}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`
        + (x.st === 'L' || x.st === 'X' ? `<circle cx="50" cy="44" r="40" fill="none" stroke="${OR}" stroke-width="6"/>` : '')
        + (x.st === 'D' ? `<path d="M14 44 L86 44" stroke="${OR}" stroke-width="7"/>` : '')
        + (x.st === 'X' ? `<path d="M12 8 L88 84 M88 8 L12 84" stroke="#000" stroke-width="5"/>` : '') },

    /* ---------------- PERICOLI ---------------- */
    hz: { c: 'per', n: 'Pericolo generico', d: '', campi: [{ k: 'id', n: 'Nota', t: 'txt', def: '' }], svg: () => tri(tritxt('!', 44)) },
    hzGas: { c: 'per', n: 'Gas', d: 'Fuga di gas / bombole', campi: [], svg: () => tri(tritxt('GAS', 24)) },
    hzEle: { c: 'per', n: 'Elettricità', d: 'Linee in tensione', campi: [], svg: () => tri(`<path d="M55 34 L38 64 L50 64 L44 84 L64 52 L52 52 L58 34 Z" fill="#000"/>`) },
    hzChim: { c: 'per', n: 'HAZMAT / chimico', d: 'Sostanze pericolose', campi: [], svg: () => tri(tritxt('HM', 26)) },
    hzCrollo: { c: 'per', n: 'Struttura instabile', d: 'Rischio crollo secondario', campi: [], svg: () => tri(`<path d="M30 82 L30 50 L50 38 L70 50 L70 82" fill="none" stroke="#000" stroke-width="6"/><path d="M44 82 L54 58 L48 70 L60 82" fill="none" stroke="#000" stroke-width="4"/>`) },
    hzAcqua: { c: 'per', n: 'Acqua / allagamento', d: '', campi: [], svg: () => tri(`<path d="M24 62 q8 -8 16 0 t16 0 t16 0 M24 78 q8 -8 16 0 t16 0 t16 0" fill="none" stroke="#000" stroke-width="5"/>`) },
    hzFuoco: { c: 'per', n: 'Incendio', d: '', campi: [], svg: () => tri(`<path d="M50 36 C62 50 68 58 64 70 C62 80 54 86 50 86 C40 86 34 78 34 70 C34 62 40 58 42 50 C44 58 48 60 50 58 C52 52 48 44 50 36 Z" fill="#000"/>`) },
    hzAmianto: { c: 'per', n: 'Amianto / polveri', d: '', campi: [], svg: () => tri(tritxt('AS', 26)) },
    hzOk: { c: 'per', n: 'Utenze isolate', d: 'Gas / luce / acqua chiusi e messi in sicurezza', campi: [{ k: 'id', n: 'Quali (es. GAS+EL)', t: 'txt', def: '' }],
      svg: x => tri(T(50, 80, '✓', 40, '#fff'), '#2fb35a') },

    /* ---------------- ACCESSI E VIABILITÀ ---------------- */
    cancello: { c: 'acc', n: 'Cancello (numerato)', d: 'Cancello di accesso / controllo della viabilità', campi: [{ k: 'id', n: 'Numero', t: 'txt', def: '1', max: 4 }],
      svg: x => `<rect x="4" y="14" width="92" height="72" rx="8" fill="#fff" stroke="#c62828" stroke-width="6"/><path d="M14 36 H86 M14 64 H86" stroke="#c62828" stroke-width="9" stroke-dasharray="12 8"/><rect x="30" y="38" width="40" height="24" rx="4" fill="#c62828"/>${T(50, 57, 'C' + (x.id || ''), fit('C' + (x.id || ''), 18, 40), '#fff')}` },
    checkpoint: { c: 'acc', n: 'Posto di controllo', d: 'Check-point / filtro accessi', campi: [{ k: 'id', n: 'Numero / nome', t: 'txt', def: '' }],
      svg: x => `<circle cx="50" cy="50" r="44" fill="#fff" stroke="#f57c00" stroke-width="8"/><path d="M50 18 V82 M18 50 H82" stroke="#f57c00" stroke-width="6"/>${T(50, 60, x.id || 'CP', fit(x.id || 'CP', 24, 40), '#000', 'stroke="#fff" stroke-width="3" paint-order="stroke"')}` },
    blocco: { c: 'acc', n: 'Strada chiusa', d: 'Blocco stradale', campi: [],
      svg: () => `<circle cx="50" cy="50" r="44" fill="#d32f2f" stroke="#fff" stroke-width="5"/><rect x="18" y="42" width="64" height="16" fill="#fff"/>` },
    ammass: { c: 'acc', n: 'Area ammassamento', d: 'Ammassamento mezzi / soccorritori', campi: [{ k: 'id', n: 'Nome', t: 'txt', def: '' }],
      svg: x => box('AM', '#455a64', x.id || '') },
    attesa: { c: 'acc', n: 'Area di attesa popolazione', d: '', campi: [],
      svg: () => `<rect x="4" y="4" width="92" height="92" rx="9" fill="#2e7d32" stroke="#fff" stroke-width="5"/><circle cx="36" cy="34" r="9" fill="#fff"/><circle cx="64" cy="34" r="9" fill="#fff"/><path d="M22 74 Q22 50 36 50 Q50 50 50 74 Z M50 74 Q50 50 64 50 Q78 50 78 74 Z" fill="#fff"/>` },
    nord: { c: 'acc', n: 'Freccia direzione', d: 'Freccia orientabile (es. ingresso consigliato)', campi: [{ k: 'rot', n: 'Direzione (gradi)', t: 'rot', def: 0 }],
      svg: x => `<g transform="rotate(${+x.rot || 0} 50 50)"><path d="M50 4 L82 44 L62 44 L62 94 L38 94 L38 44 L18 44 Z" fill="${OR}" stroke="#fff" stroke-width="4"/></g>` }
  };
  /* quantità per tutti i simboli che non hanno già numeri propri */
  Object.values(S).forEach(s => { if (!s.campi.some(c => c.t === 'num')) s.campi.push(Q); });

  const CAT = [
    { k: 'coord', n: 'Coordinamento INSARAG', e: '🛰️' },
    { k: 'ws', n: 'Worksite e triage', e: '🏚️' },
    { k: 'vitt', n: 'Vittime e RCM', e: '🧍' },
    { k: 'fema', n: 'Marcature FEMA', e: '🇺🇸' },
    { k: 'per', n: 'Pericoli', e: '⚠️' },
    { k: 'acc', n: 'Accessi e viabilità', e: '🚧' }
  ];
  function defaults(k) { const s = S[k], x = {}; if (!s) return x; s.campi.forEach(c => { x[c.k] = typeof c.def === 'function' ? c.def() : c.def; }); return x; }
  function svg(k, x) { const s = S[k]; if (!s) return ''; x = Object.assign(defaults(k), x || {}); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">${s.svg(x)}</svg>`; }
  function etichetta(k, x) {
    const s = S[k]; if (!s) return ''; x = x || {};
    if (k === 'vitt') { const p = []; if (n0(x.L)) p.push('L-' + n0(x.L)); if (n0(x.D)) p.push('D-' + n0(x.D)); if (!p.length) p.push((n0(x.Lx) + n0(x.Dx)) ? 'tutte rimosse' : 'L-0'); return p.join(' · '); }
    if (k === 'ws') return (x.id || '') + (x.tri ? ' · ' + x.tri : '');
    if (k === 'rcmC' || k === 'rcmD') return [x.tm, x.dt].filter(Boolean).join(' ');
    if (k === 'asr') return 'ASR ' + (x.lv || '3');
    if (k === 'cancello') return 'Cancello ' + (x.id || '');
    if (x.id) return String(x.id);
    return '';
  }
  window.USAR_SIMBOLI = { versione: '1.0', simboli: S, categorie: CAT, svg, etichetta, defaults, oggi };
})();
