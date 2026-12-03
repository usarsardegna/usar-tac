/* =====================================================================
   USAR-GEO v1.0 · conversioni di coordinate per le app USAR M Sardegna
   WGS84 gradi decimali · GMS · gradi e minuti decimali · UTM · MGRS/USNG
   Gauss-Boaga (Roma40 / Monte Mario, indicativo) · Plus Code · locatore QTH
   Parametri Monte Mario -> WGS84 da EPSG (1660 penisola, 1662 Sardegna,
   1664 Sicilia, metodo Position Vector).
   Ideata e realizzata da VE Alessio Corvino – Comando VVF Cagliari
   ===================================================================== */
(function () {
  'use strict';
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const WGS = { a: 6378137, f: 1 / 298.257223563 }, HAY = { a: 6378388, f: 1 / 297 };

  /* ---------- Trasversa di Mercatore (Snyder) ---------- */
  function mArc(phi, a, e2) {
    const e4 = e2 * e2, e6 = e4 * e2;
    return a * ((1 - e2 / 4 - 3 * e4 / 64 - 5 * e6 / 256) * phi - (3 * e2 / 8 + 3 * e4 / 32 + 45 * e6 / 1024) * Math.sin(2 * phi)
      + (15 * e4 / 256 + 45 * e6 / 1024) * Math.sin(4 * phi) - (35 * e6 / 3072) * Math.sin(6 * phi));
  }
  function tmFwd(lat, lon, el, p) {
    const a = el.a, e2 = el.f * (2 - el.f), ep2 = e2 / (1 - e2), phi = lat * D2R;
    const N = a / Math.sqrt(1 - e2 * Math.sin(phi) ** 2), T = Math.tan(phi) ** 2, C = ep2 * Math.cos(phi) ** 2;
    const A = Math.cos(phi) * (lon - p.lon0) * D2R, M = mArc(phi, a, e2), M0 = mArc((p.lat0 || 0) * D2R, a, e2);
    const x = p.k0 * N * (A + (1 - T + C) * A ** 3 / 6 + (5 - 18 * T + T * T + 72 * C - 58 * ep2) * A ** 5 / 120);
    const y = p.k0 * (M - M0 + N * Math.tan(phi) * (A * A / 2 + (5 - T + 9 * C + 4 * C * C) * A ** 4 / 24 + (61 - 58 * T + T * T + 600 * C - 330 * ep2) * A ** 6 / 720));
    return { E: p.FE + x, N: (p.FN || 0) + y };
  }
  function tmInv(E, Nn, el, p) {
    const a = el.a, e2 = el.f * (2 - el.f), ep2 = e2 / (1 - e2), e4 = e2 * e2, e6 = e4 * e2;
    const M = mArc((p.lat0 || 0) * D2R, a, e2) + (Nn - (p.FN || 0)) / p.k0;
    const mu = M / (a * (1 - e2 / 4 - 3 * e4 / 64 - 5 * e6 / 256)), e1 = (1 - Math.sqrt(1 - e2)) / (1 + Math.sqrt(1 - e2));
    const p1 = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 * e1 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) + (151 * e1 ** 3 / 96) * Math.sin(6 * mu) + (1097 * e1 ** 4 / 512) * Math.sin(8 * mu);
    const C1 = ep2 * Math.cos(p1) ** 2, T1 = Math.tan(p1) ** 2, N1 = a / Math.sqrt(1 - e2 * Math.sin(p1) ** 2), R1 = a * (1 - e2) / Math.pow(1 - e2 * Math.sin(p1) ** 2, 1.5), D = (E - p.FE) / (N1 * p.k0);
    const lat = p1 - (N1 * Math.tan(p1) / R1) * (D * D / 2 - (5 + 3 * T1 + 10 * C1 - 4 * C1 * C1 - 9 * ep2) * D ** 4 / 24 + (61 + 90 * T1 + 298 * C1 + 45 * T1 * T1 - 252 * ep2 - 3 * C1 * C1) * D ** 6 / 720);
    const lon = p.lon0 * D2R + (D - (1 + 2 * T1 + C1) * D ** 3 / 6 + (5 - 2 * C1 + 28 * T1 - 3 * C1 * C1 + 8 * ep2 + 24 * T1 * T1) * D ** 5 / 120) / Math.cos(p1);
    return { lat: lat * R2D, lon: lon * R2D };
  }

  /* ---------- UTM ---------- */
  const BANDE = 'CDEFGHJKLMNPQRSTUVWXX';
  function utmZona(lat, lon) {
    let z = Math.floor((lon + 180) / 6) + 1;
    if (lat >= 56 && lat < 64 && lon >= 3 && lon < 12) z = 32;
    if (lat >= 72 && lat < 84) { if (lon >= 0 && lon < 9) z = 31; else if (lon >= 9 && lon < 21) z = 33; else if (lon >= 21 && lon < 33) z = 35; else if (lon >= 33 && lon < 42) z = 37; }
    return z;
  }
  const utmPar = (z, sud) => ({ lon0: (z - 1) * 6 - 180 + 3, k0: 0.9996, FE: 500000, FN: sud ? 10000000 : 0 });
  function toUTM(lat, lon, zf) {
    const z = zf || utmZona(lat, lon), r = tmFwd(lat, lon, WGS, utmPar(z, lat < 0));
    return { zona: z, banda: BANDE[Math.max(0, Math.min(20, Math.floor((lat + 80) / 8)))], E: r.E, N: r.N };
  }
  function fromUTM(z, sud, E, N) { return tmInv(E, N, WGS, utmPar(z, sud)); }

  /* ---------- MGRS / USNG ---------- */
  const COL = ['ABCDEFGH', 'JKLMNPQR', 'STUVWXYZ'], RIG = 'ABCDEFGHJKLMNPQRSTUV';
  function toMGRS(lat, lon, cifre = 5) {
    if (lat < -80 || lat > 84) return '';
    const u = toUTM(lat, lon), set = ((u.zona - 1) % 6) + 1;
    const col = COL[(set - 1) % 3][Math.floor(u.E / 100000) - 1];
    const rig = RIG[(Math.floor(u.N / 100000) + (set % 2 === 0 ? 5 : 0)) % 20];
    const div = Math.pow(10, 5 - cifre), e = String(Math.floor((u.E % 100000) / div)).padStart(cifre, '0'), n = String(Math.floor((u.N % 100000) / div)).padStart(cifre, '0');
    return u.zona + u.banda + ' ' + col + rig + ' ' + e + ' ' + n;
  }
  function fromMGRS(s) {
    const m = String(s).toUpperCase().replace(/\s+/g, '').match(/^(\d{1,2})([C-HJ-NP-X])([A-HJ-NP-Z])([A-HJ-NP-V])(\d*)$/);
    if (!m || m[5].length % 2) return null;
    const z = +m[1], banda = m[2], set = ((z - 1) % 6) + 1, h = m[5].length / 2;
    const ci = COL[(set - 1) % 3].indexOf(m[3]); if (ci < 0) return null;
    let ri = RIG.indexOf(m[4]); if (ri < 0) return null;
    ri = (ri - (set % 2 === 0 ? 5 : 0) + 20) % 20;
    const mul = Math.pow(10, 5 - h), E = (ci + 1) * 100000 + (h ? +m[5].slice(0, h) * mul : 0) + mul / 2, n0 = ri * 100000 + (h ? +m[5].slice(h) * mul : 0) + mul / 2;
    const sud = banda < 'N', latMin = -80 + BANDE.indexOf(banda) * 8;
    const minN = Math.floor(tmFwd(latMin, (z - 1) * 6 - 180 + 3, WGS, utmPar(z, sud)).N / 100000) * 100000;
    let N = n0; while (N < minN) N += 2000000;
    return fromUTM(z, sud, E, N);
  }

  /* ---------- Gauss-Boaga (Roma40 / Monte Mario) ---------- */
  function areaIT(lat, lon) {
    if (lat >= 38.82 && lat <= 41.31 && lon >= 8.08 && lon <= 9.89) return { n: 'Sardegna', p: [-168.6, -34.0, 38.6, -0.374, -0.679, -1.379, -9.48] };
    if (lat >= 36.5 && lat <= 38.45 && lon >= 12.3 && lon <= 15.75) return { n: 'Sicilia', p: [-50.2, -50.4, 84.8, -0.69, -2.012, 0.459, -28.08] };
    return { n: 'penisola', p: [-104.1, -49.1, -9.9, 0.971, -2.917, 0.714, -11.68] };
  }
  function geo2ecef(lat, lon, h, el) {
    const a = el.a, e2 = el.f * (2 - el.f), p = lat * D2R, l = lon * D2R, N = a / Math.sqrt(1 - e2 * Math.sin(p) ** 2);
    return [(N + h) * Math.cos(p) * Math.cos(l), (N + h) * Math.cos(p) * Math.sin(l), (N * (1 - e2) + h) * Math.sin(p)];
  }
  function ecef2geo(x, y, z, el) {
    const a = el.a, e2 = el.f * (2 - el.f), lon = Math.atan2(y, x), pr = Math.hypot(x, y);
    let lat = Math.atan2(z, pr * (1 - e2)), h = 0;
    for (let i = 0; i < 8; i++) { const N = a / Math.sqrt(1 - e2 * Math.sin(lat) ** 2); h = pr / Math.cos(lat) - N; lat = Math.atan2(z, pr * (1 - e2 * N / (N + h))); }
    return { lat: lat * R2D, lon: lon * R2D, h };
  }
  function helmert(X, p, inv) {   // Position Vector; inverso approssimato con parametri di segno opposto
    const k = inv ? -1 : 1, s = 1 + k * p[6] * 1e-6, rx = k * p[3] / 3600 * D2R, ry = k * p[4] / 3600 * D2R, rz = k * p[5] / 3600 * D2R;
    return [k * p[0] + s * (X[0] - rz * X[1] + ry * X[2]), k * p[1] + s * (rz * X[0] + X[1] - rx * X[2]), k * p[2] + s * (-ry * X[0] + rx * X[1] + X[2])];
  }
  const gbPar = ovest => ({ lon0: ovest ? 9 : 15, k0: 0.9996, FE: ovest ? 1500000 : 2520000, FN: 0 });
  function toGB(lat, lon) {
    const ar = areaIT(lat, lon), mm = ecef2geo(...helmert(geo2ecef(lat, lon, 0, WGS), ar.p, true), HAY), ovest = lon < 12;
    const r = tmFwd(mm.lat, mm.lon, HAY, gbPar(ovest));
    return { fuso: ovest ? 'Ovest' : 'Est', E: r.E, N: r.N, area: ar.n };
  }
  function fromGB(E, N) {
    const ovest = E < 2000000, mm = tmInv(E, N, HAY, gbPar(ovest)), ar = areaIT(mm.lat, mm.lon);
    const w = ecef2geo(...helmert(geo2ecef(mm.lat, mm.lon, 0, HAY), ar.p, false), WGS);
    return { lat: w.lat, lon: w.lon };
  }

  /* ---------- Plus Code (Open Location Code) ---------- */
  const OLC = '23456789CFGHJMPQRVWX';
  function toPlus(lat, lon) {
    // aritmetica intera (unità di 1/8000 di grado) per evitare errori di arrotondamento
    let la = Math.floor((Math.min(89.9999999, Math.max(-90, lat)) + 90) * 8000 + 1e-6), lo = Math.floor((((lon + 180) % 360 + 360) % 360) * 8000 + 1e-6), c = '';
    const d = [];
    for (let i = 0; i < 5; i++) { d.unshift([la % 20, lo % 20]); la = Math.floor(la / 20); lo = Math.floor(lo / 20); }
    d.forEach((x, i) => { c += OLC[x[0]] + OLC[x[1]]; if (i === 3) c += '+'; });
    return c;
  }
  function fromPlus(code) {
    const s = String(code).toUpperCase().replace('+', ''); if (!/^[23456789CFGHJMPQRVWX]{10}$/.test(s)) return null;
    let la = 0, lo = 0, r = 20;
    for (let i = 0; i < 5; i++) { la += OLC.indexOf(s[2 * i]) * r; lo += OLC.indexOf(s[2 * i + 1]) * r; r /= 20; }
    return { lat: la - 90 + r * 10, lon: lo - 180 + r * 10 };
  }

  /* ---------- Locatore QTH (Maidenhead) ---------- */
  function toQTH(lat, lon) {
    let lo = lon + 180, la = lat + 90;
    const A = 'ABCDEFGHIJKLMNOPQR', a = 'abcdefghijklmnopqrstuvwx';
    const f1 = A[Math.floor(lo / 20)] + A[Math.floor(la / 10)]; lo %= 20; la %= 10;
    const f2 = Math.floor(lo / 2) + '' + Math.floor(la); lo %= 2; la %= 1;
    return f1 + f2 + a[Math.floor(lo * 12)] + a[Math.floor(la * 24)];
  }
  function fromQTH(s) {
    const m = String(s).match(/^([A-R])([A-R])(\d)(\d)([a-x])?([a-x])?$/i); if (!m) return null;
    let lon = (m[1].toUpperCase().charCodeAt(0) - 65) * 20 + (+m[3]) * 2 - 180, lat = (m[2].toUpperCase().charCodeAt(0) - 65) * 10 + (+m[4]) - 90;
    if (m[5] && m[6]) { lon += (m[5].toLowerCase().charCodeAt(0) - 97) / 12 + 1 / 24; lat += (m[6].toLowerCase().charCodeAt(0) - 97) / 24 + 1 / 48; } else { lon += 1; lat += 0.5; }
    return { lat, lon };
  }

  /* ---------- formati ---------- */
  function gms(v, pos, neg) { const s = v < 0 ? neg : pos; v = Math.abs(v); let d = Math.floor(v), m = Math.floor((v - d) * 60), sec = (v - d - m / 60) * 3600; if (sec >= 59.995) { sec = 0; m++; } if (m >= 60) { m = 0; d++; } return d + '°' + String(m).padStart(2, '0') + '′' + sec.toFixed(2).padStart(5, '0') + '″' + s; }
  function gmd(v, pos, neg) { const s = v < 0 ? neg : pos; v = Math.abs(v); const d = Math.floor(v), m = (v - d) * 60; return s + ' ' + d + '° ' + m.toFixed(4).padStart(7, '0') + '′'; }
  function tutti(lat, lon) {
    const u = toUTM(lat, lon), gb = (lat > 35 && lat < 48 && lon > 6 && lon < 19) ? toGB(lat, lon) : null;
    return [
      { k: 'dd', n: 'WGS84 · gradi decimali', v: lat.toFixed(6) + ', ' + lon.toFixed(6) },
      { k: 'gms', n: 'WGS84 · gradi primi secondi', v: gms(lat, 'N', 'S') + '  ' + gms(lon, 'E', 'W') },
      { k: 'gmd', n: 'WGS84 · gradi e minuti decimali', v: gmd(lat, 'N', 'S') + '  ' + gmd(lon, 'E', 'W') },
      { k: 'utm', n: 'UTM WGS84 / ETRS89', v: u.zona + u.banda + '  E ' + Math.round(u.E) + '  N ' + Math.round(u.N) },
      { k: 'mgrs', n: 'MGRS / USNG (1 m)', v: toMGRS(lat, lon, 5) },
      gb ? { k: 'gb', n: 'Gauss-Boaga Roma40 · fuso ' + gb.fuso + ' (indicativo ±5 m)', v: 'E ' + Math.round(gb.E) + '  N ' + Math.round(gb.N) } : null,
      { k: 'plus', n: 'Plus Code (Google Maps)', v: toPlus(lat, lon) },
      { k: 'qth', n: 'Locatore QTH (radioamatori)', v: toQTH(lat, lon) }
    ].filter(Boolean);
  }

  /* ---------- lettura di qualsiasi formato ---------- */
  function num(s) { return parseFloat(String(s).replace(',', '.')); }
  function parteGMS(s) {   // "39°12'30.5\"N" | "N 39 12.508" | "39 12 30 N" | "39.2083N"
    s = s.trim().toUpperCase().replace(/[’′']/g, "'").replace(/[″"]|''/g, '"');
    const em = s.match(/[NSEWO]/); const em2 = em ? em[0] : '';
    const n = (s.replace(/[NSEWO]/g, ' ').match(/-?\d+(?:[.,]\d+)?/g) || []).map(num);
    if (!n.length || n.length > 3) return null;
    let v = Math.abs(n[0]) + (n[1] || 0) / 60 + (n[2] || 0) / 3600; if (n[0] < 0 || em2 === 'S' || em2 === 'W' || em2 === 'O') v = -v;
    return { v, h: em2 };
  }
  function leggi(txt) {
    let s = String(txt || '').trim(); if (!s) return null;
    let m;
    // link di Google Maps / Apple / OSM
    if ((m = s.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/))) return { lat: +m[1], lon: +m[2], f: 'link mappa' };
    if ((m = s.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/))) return { lat: +m[1], lon: +m[2], f: 'link mappa' };
    if ((m = s.match(/[?&](?:q|query|ll|destination|daddr|center)=(-?\d+\.\d+)(?:,|%2C)\s*(-?\d+\.\d+)/i))) return { lat: +m[1], lon: +m[2], f: 'link mappa' };
    if ((m = s.match(/#map=\d+\/(-?\d+\.\d+)\/(-?\d+\.\d+)/))) return { lat: +m[1], lon: +m[2], f: 'link OpenStreetMap' };
    const u = s.toUpperCase().replace(/\s+/g, ' ').trim();
    // MGRS
    if (/^\d{1,2}[C-HJ-NP-X] ?[A-HJ-NP-Z][A-HJ-NP-V] ?\d*( ?\d*)?$/.test(u) && (m = fromMGRS(u))) return { lat: m.lat, lon: m.lon, f: 'MGRS' };
    // UTM: "32S 512345 4345678" o "32 512345 4345678"
    if ((m = u.match(/^(\d{1,2}) ?([C-HJ-NP-X])?[ ,;]+E? ?(\d{6}(?:[.,]\d+)?)[ ,;]+N? ?(\d{7}(?:[.,]\d+)?)$/))) {
      const sud = m[2] ? m[2] < 'N' : false, r = fromUTM(+m[1], sud, num(m[3]), num(m[4])); return { lat: r.lat, lon: r.lon, f: 'UTM' };
    }
    // Gauss-Boaga: "1512345 4345678" (E 7 cifre che inizia per 1 o 2)
    if ((m = u.match(/^(?:GB|GAUSS[- ]?BOAGA)?[ :]*E? ?([12]\d{6}(?:[.,]\d+)?)[ ,;]+N? ?(\d{7}(?:[.,]\d+)?)$/))) { const r = fromGB(num(m[1]), num(m[2])); return { lat: r.lat, lon: r.lon, f: 'Gauss-Boaga' }; }
    // Plus Code completo
    if (/^[23456789CFGHJMPQRVWX]{8}\+[23456789CFGHJMPQRVWX]{2}$/.test(u.replace(/ /g, '')) && (m = fromPlus(u.replace(/ /g, '')))) return { lat: m.lat, lon: m.lon, f: 'Plus Code' };
    // QTH
    if (/^[A-R]{2}\d{2}([A-X]{2})?$/i.test(s.replace(/ /g, '')) && (m = fromQTH(s.replace(/ /g, '')))) return { lat: m.lat, lon: m.lon, f: 'locatore QTH' };
    // gradi decimali "39.2150, 9.1100"
    if ((m = s.match(/^\s*(-?\d{1,3}(?:\.\d+)?)\s*[,; ]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/))) {
      let a = +m[1], b = +m[2]; if (Math.abs(a) > 90 && Math.abs(b) <= 90) [a, b] = [b, a];
      if (Math.abs(a) <= 90 && Math.abs(b) <= 180) return { lat: a, lon: b, f: 'gradi decimali' };
    }
    // gradi decimali con virgola italiana "39,2150 9,1100"
    if ((m = s.match(/^\s*(-?\d{1,3},\d+)\s+(-?\d{1,3},\d+)\s*$/))) return { lat: num(m[1]), lon: num(m[2]), f: 'gradi decimali' };
    // GMS / gradi e minuti: due parti con lettere o simboli
    const up = s.toUpperCase();
    if (/[°'′"″NSEWO]/.test(up)) {
      let parti = null;
      const k = up.search(/[NS]/);
      if ((m = up.match(/^\s*([NS]?[^NSEWO]*[NS]?)\s*[, ;]?\s*([EWO]?[^NSEWO]*[EWO]?)\s*$/))) parti = [m[1], m[2]];
      if (parti) {
        const p1 = parteGMS(parti[0]), p2 = parteGMS(parti[1]);
        if (p1 && p2) { let lat = p1.v, lon = p2.v; if (/[EWO]/.test(p1.h) || /[NS]/.test(p2.h)) [lat, lon] = [lon, lat]; if (Math.abs(lat) <= 90 && Math.abs(lon) <= 180) return { lat, lon, f: 'gradi primi secondi' }; }
      }
    }
    return null;
  }

  window.USAR_GEO = { toUTM, fromUTM, toMGRS, fromMGRS, toGB, fromGB, toPlus, fromPlus, toQTH, fromQTH, tutti, leggi, gms, gmd, tmFwd, tmInv };
})();
