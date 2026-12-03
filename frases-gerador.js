// Geradores do Naipe Frases: Escalas e arpejos (todas as tonalidades), Leitura à primeira vista e Ritmo.
// Produzem frases no mesmo formato do Naipe Frases ({ t, g, k, m, f, s, n: "C4e D4e | …" }),
// então ganham de graça o palco com as chaves, a partitura, o som, os modos e o metrônomo.
// Notas escritas para o sax, sempre entre Dó 4 e Fá 6 (a faixa da digitação desenhada).
(() => {
  "use strict";
  const LET = "CDEFGAB", PCL = [0, 2, 4, 5, 7, 9, 11], PTN = ["Dó", "Ré", "Mi", "Fá", "Sol", "Lá", "Si"];
  const MIN = 60, MAX = 89;

  // tônicas escritas (letra, acidente, midi entre 60 e 71)
  const T = (l, a) => { const li = LET.indexOf(l); return { li, a, midi: 60 + PCL[li] + a, nome: PTN[li] + (a > 0 ? "♯" : a < 0 ? "♭" : "") }; };
  const MAIORES = [T("C", 0), T("G", 0), T("D", 0), T("A", 0), T("E", 0), T("B", 0), T("F", 1), T("D", -1), T("A", -1), T("E", -1), T("B", -1), T("F", 0)];
  const MENORES = [T("A", 0), T("E", 0), T("B", 0), T("F", 1), T("C", 1), T("G", 0), T("D", 0), T("C", 0), T("F", 0), T("B", -1), T("E", -1), T("A", -1)];
  const ESCALAS = {
    maior: [0, 2, 4, 5, 7, 9, 11], natural: [0, 2, 3, 5, 7, 8, 10], harmonica: [0, 2, 3, 5, 7, 8, 11], melodica: [0, 2, 3, 5, 7, 9, 11]
  };

  // nota de um grau (0 = tônica; 7 = oitava acima) com a grafia certa da tonalidade
  function grau(ton, iv, d) {
    const oit = Math.floor(d / 7), k = ((d % 7) + 7) % 7;
    const li = (ton.li + k) % 7, oc = 4 + Math.floor((ton.li + k) / 7) + oit;
    const midi = ton.midi + iv[k] + 12 * oit;
    const acc = midi - (12 * (oc + 1) + PCL[li]);
    return { midi, nome: LET[li] + (acc === 1 ? "#" : acc === -1 ? "b" : "") + oc, ok: Math.abs(acc) <= 1 };
  }

  // completa o compasso com pausas (pos e m em tempos)
  function completar(toks, pos, m) {
    const r = (m - (pos % m)) % m; let p = pos, falta = r;
    if (falta > 0 && p % 1 !== 0) { toks.push("Re"); p += .5; falta -= .5; }
    while (falta > 0) { if (falta >= 2 && (p % m) % 2 === 0) { toks.push("Rh"); p += 2; falta -= 2; } else { toks.push("Rq"); p += 1; falta -= 1; } }
  }
  function comBarras(toks, m) {
    const D = { s: .25, e: .5, E: .75, q: 1, Q: 1.5, h: 2, H: 3, w: 4 };
    let p = 0, out = [];
    toks.forEach(tk => { if (p > 0 && Math.abs(p % m) < 1e-9) out.push("|"); out.push(tk); p += D[tk[tk.length - 1]]; });
    return out.join(" ");
  }

  // ---------- Escalas e arpejos ----------
  function sobeDesce(notas) { const a = notas.slice(); for (let i = notas.length - 2; i >= 0; i--) a.push(notas[i]); return a; }
  function frasePorNotas(nomes) {
    const toks = nomes.map((n, i) => n + (i === nomes.length - 1 ? "q" : "e"));
    let pos = (nomes.length - 1) * .5;
    if (pos % 4 === 3.5) { toks[toks.length - 1] = nomes[nomes.length - 1] + "e"; pos += .5; } else pos += 1;
    completar(toks, pos, 4);
    return comBarras(toks, 4);
  }
  function escala(ton, tipo) {
    const iv = ESCALAS[tipo], oit = ton.midi <= 65 ? 2 : 1, ns = [];
    for (let d = 0; d <= 7 * oit; d++) ns.push(grau(ton, iv, d));
    return ns;
  }
  function arpejo(ton, tipo) {
    const iv = tipo === "menor" ? ESCALAS.natural : tipo === "dom7" ? [0, 2, 4, 5, 7, 9, 10] : ESCALAS.maior;
    const graus = tipo === "dom7" ? [0, 2, 4, 6] : [0, 2, 4], oit = ton.midi <= 65 ? 2 : 1, ns = [];
    for (let o = 0; o < oit; o++) for (const g of graus) ns.push(grau(ton, iv, g + 7 * o));
    ns.push(grau(ton, iv, 7 * oit));
    return ns;
  }
  const TIPOS = {
    facil: [["maior", "Escala maior", escala, MAIORES, "maior"]],
    inter: [["natural", "Menor natural", escala, MENORES, "menor"], ["harmonica", "Menor harmônica", escala, MENORES, "menor"], ["melodica", "Menor melódica", escala, MENORES, "menor"]],
    avanc: [["maior", "Arpejo maior", arpejo, MAIORES, "maior"], ["menor", "Arpejo menor", arpejo, MENORES, "menor"], ["dom7", "Arpejo com 7ª (dominante)", arpejo, MAIORES, "maior"]]
  };
  const BPM_ESC = { facil: [100, 66], inter: [96, 63], avanc: [92, 60] };
  function escalas(lvl) {
    const out = [];
    TIPOS[lvl].forEach(([tipo, rot, fn, tons, modo]) => tons.forEach(ton => {
      const ns = fn(ton, tipo); if (ns.some(n => !n.ok || n.midi < MIN || n.midi > MAX)) return;
      out.push({ t: `${ton.nome} ${modo}`, g: rot, grupo: rot, k: `${ton.nome} ${modo}`, m: 4, f: BPM_ESC[lvl][0], s: BPM_ESC[lvl][1], n: frasePorNotas(sobeDesce(ns.map(n => n.nome))) });
    }));
    return out;
  }

  // ---------- sorteio (leitura e ritmo) ----------
  const sorteia = (a, pesos) => { if (!pesos) return a[Math.floor(Math.random() * a.length)]; let s = Math.random() * pesos.reduce((x, y) => x + y, 0); for (let i = 0; i < a.length; i++) { s -= pesos[i]; if (s <= 0) return a[i]; } return a[a.length - 1]; };
  // células rítmicas: [tempos, durações]; "R" no começo = pausa
  const CEL = {
    facil: [[1, ["q"], 6], [1, ["e", "e"], 2], [2, ["h"], 3], [1, ["Rq"], 1], [4, ["w"], .6]],
    inter: [[1, ["q"], 4], [1, ["e", "e"], 5], [2, ["Q", "e"], 2], [2, ["e", "q", "e"], 1.6], [2, ["h"], 1.5], [1, ["Re", "e"], 1.2], [1, ["Rq"], .6], [3, ["H"], .4]],
    avanc: [[1, ["s", "s", "s", "s"], 4], [1, ["e", "s", "s"], 2.5], [1, ["s", "s", "e"], 2.5], [1, ["E", "s"], 2], [1, ["e", "e"], 3], [1, ["q"], 1.5], [2, ["Q", "e"], 1], [2, ["e", "q", "e"], 1.2], [1, ["Re", "e"], 1], [1, ["Rs", "s", "e"], .6]]
  };
  function ritmoDosCompassos(lvl, m, nc) {
    const comp = [];
    for (let c = 0; c < nc; c++) {
      const cel = []; let b = 0;
      while (b < m) {
        const ult = c === nc - 1;
        const ok = CEL[lvl].filter(([t, d]) => t <= m - b && (t < 2 || b % 2 === 0) && !(ult && b + t === m && d[d.length - 1].startsWith("R")) && !(c === 0 && b === 0 && d[0].startsWith("R") && lvl === "facil"));
        let esc = sorteia(ok, ok.map(x => x[2]));
        if (ult && b + 1 >= m && m - b >= 1) esc = [m - b, [m - b === 1 ? "q" : m - b === 2 ? "h" : m - b === 3 ? "H" : "w"]];
        cel.push(...esc[1]); b += esc[0];
      }
      comp.push(cel);
    }
    return comp;
  }
  const NIV = {
    facil: { tons: [MAIORES[0], MAIORES[1], MAIORES[11]], m: [4], faixa: [60, 74], salto: [1, 1, 1, 2, -1, -1, -1, -2, 0], bpm: [80, 60] },
    inter: { tons: [MAIORES[0], MAIORES[1], MAIORES[2], MAIORES[3], MAIORES[11], MAIORES[10], MAIORES[9]], m: [4, 3, 2], faixa: [60, 79], salto: [1, 1, 2, 3, -1, -1, -2, -3, 4, -4], bpm: [90, 66] },
    avanc: { tons: MAIORES, m: [4, 2, 3], faixa: [60, 86], salto: [1, 1, 2, 3, 4, -1, -1, -2, -3, -4, 5, -5], bpm: [100, 72] }
  };
  let nLeitura = 0, nRitmo = 0;
  function leitura(lvl) {
    const cf = NIV[lvl], ton = sorteia(cf.tons), m = sorteia(cf.m), nc = m === 2 ? 6 : 4;
    const iv = ESCALAS.maior, comp = ritmoDosCompassos(lvl, m, nc);
    const dentro = d => { const n = grau(ton, iv, d); return n.midi >= cf.faixa[0] && n.midi <= cf.faixa[1]; };
    let d = sorteia([0, 2, 4].filter(dentro).concat([0]));
    const toks = [];
    const total = comp.reduce((a, c) => a + c.filter(x => !x.startsWith("R")).length, 0); let k = 0;
    comp.forEach(cel => cel.forEach(du => {
      if (du.startsWith("R")) { toks.push(du); return; }
      k++;
      if (k === total) { const fim = [0, 7, -7].filter(dentro).sort((a, b) => Math.abs(a - d) - Math.abs(b - d))[0]; d = fim ?? d; }
      else if (k > 1) { let tent = 0, nd; do { nd = d + sorteia(cf.salto); tent++; } while (!dentro(nd) && tent < 20); if (dentro(nd)) d = nd; }
      toks.push(grau(ton, iv, d).nome + du);
    }));
    nLeitura++;
    return { t: `Leitura nº ${nLeitura}`, g: "Leitura", grupo: "Frases sorteadas", k: `${ton.nome} maior`, m, f: cf.bpm[0], s: cf.bpm[1], n: comBarras(toks, m) };
  }
  function ritmo(lvl) {
    const m = lvl === "facil" ? 4 : sorteia([4, 2, 3], [3, 2, 1]), nc = m === 2 ? 6 : 4;
    const toks = ritmoDosCompassos(lvl, m, nc).flat().map(du => du.startsWith("R") ? du : "B4" + du);
    nRitmo++;
    const b = { facil: [80, 60], inter: [88, 66], avanc: [96, 70] }[lvl];
    return { t: `Ritmo nº ${nRitmo}`, g: "Ritmo", grupo: "Ritmos sorteados", k: "nota Si ou palmas", m, f: b[0], s: b[1], n: comBarras(toks, m), ritmo: 1 };
  }

  window.NaipeFrasesGerador = { escalas, leitura, ritmo, _grau: grau, MAIORES, MENORES };
})();
