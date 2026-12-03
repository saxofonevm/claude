// Naipe Progresso: guarda, dia a dia, os números das ferramentas de prática
// (notas longas, intervalos, escalas, escuta e repete, leitura, ritmo, dinâmica, tirar de ouvido)
// e mostra a evolução no Diário e no relatório para o professor.
(() => {
  "use strict";
  const CHAVE = "naipe.progresso.v1", MAX = 2000;
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const iso = d => { const x = d || new Date(); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };

  function ler() { try { const d = JSON.parse(localStorage.getItem(CHAVE) || "{}"); return Array.isArray(d.r) ? d.r : []; } catch { return []; } }
  function registrar(k, v) {
    if (!isFinite(v)) return;
    const r = ler(); r.push([iso(), k, Math.round(v * 10) / 10]);
    try { localStorage.setItem(CHAVE, JSON.stringify({ r: r.slice(-MAX) })); } catch { /* sem armazenamento */ }
  }

  // como cada número vira um valor do dia: maior (recorde) ou média
  const M = {
    nl: { t: "Notas longas", rota: "#/notas-longas", ag: "max", fmt: v => `${String(v).replace(".", ",")} s`, rot: "nota mais longa do dia" },
    nla: { t: "Afinação nas notas longas", rota: "#/notas-longas", ag: "med", fmt: v => `${Math.round(v)}%`, rot: "do tempo afinado", pct: 1 },
    iv: { t: "Intervalos", rota: "#/intervalos", ag: "med", fmt: v => `${Math.round(v)}%`, rot: "de acertos", pct: 1, cont: 1 },
    ouv: { t: "Tirar de ouvido", rota: "#/tirar-de-ouvido", ag: "med", fmt: v => `${Math.round(v)}%`, rot: "das notas de primeira", pct: 1, cont: 1 },
    esc: { t: "Escalas e arpejos", rota: "#/frases/escalas", ag: "max", fmt: v => `${Math.round(v)} BPM`, rot: "andamento mais rápido" },
    rep: { t: "Escuta e repete", rota: "#/frases", ag: "med", fmt: v => `${Math.round(v)}%`, rot: "das notas certas", pct: 1 },
    lei: { t: "Leitura à primeira vista", rota: "#/frases/leitura", ag: "med", fmt: v => `${Math.round(v)}%`, rot: "das notas certas", pct: 1 },
    rit: { t: "Ritmo", rota: "#/frases/ritmo", ag: "med", fmt: v => `${Math.round(v)}%`, rot: "das notas no tempo", pct: 1 },
    din: { t: "Dinâmica", rota: "#/dinamica", ag: "med", fmt: v => `${Math.round(v)}%`, rot: "de semelhança com a curva", pct: 1 },
    dinf: { t: "Faixa dinâmica", rota: "#/dinamica", ag: "max", fmt: v => `${Math.round(v)} dB`, rot: "entre o mais fraco e o mais forte" }
  };
  const ORDEM = ["nl", "nla", "din", "dinf", "esc", "iv", "ouv", "rep", "lei", "rit"];

  // valores por dia de uma métrica: [{d, v, n}]
  function porDia(k, desde) {
    const m = M[k], dias = {};
    ler().forEach(([d, kk, v]) => { if (kk !== k || (desde && d < desde)) return; (dias[d] = dias[d] || []).push(v); });
    return Object.keys(dias).sort().map(d => {
      const a = dias[d];
      return { d, n: a.length, v: m.ag === "max" ? Math.max(...a) : a.reduce((x, y) => x + y, 0) / a.length };
    });
  }

  function sparkline(pts, pct) {
    const W = 120, H = 34;
    const vs = pts.map(p => p.v), lo = pct ? 0 : Math.min(...vs), hi = pct ? 100 : Math.max(...vs);
    const y = v => H - ((v - lo) / Math.max(1, hi - lo)) * H;
    const xy = pts.map((p, i) => `${pts.length > 1 ? (i / (pts.length - 1)) * W : W},${y(p.v)}`).join(" ");
    return `<svg class="evol-graf" viewBox="-3 -3 ${W + 6} ${H + 6}" aria-hidden="true"><polyline points="${xy}" class="evol-linha"/><circle cx="${W}" cy="${y(vs[vs.length - 1])}" r="3.5" class="evol-ponto"/></svg>`;
  }

  // Cartão do Diário: uma linha por métrica com dados
  function html() {
    const linhas = ORDEM.map(k => {
      const dias = porDia(k); if (!dias.length) return "";
      const m = M[k], ult = dias.slice(-14), atual = ult[ult.length - 1], prim = dias[0];
      const total = dias.reduce((a, x) => a + x.n, 0);
      const comp = dias.length > 1 ? ` · no começo: ${m.fmt(prim.v)}` : "";
      return `<a class="evol" href="${m.rota}">
        <span class="evol-texto"><strong>${esc(m.t)}</strong><small><b>${m.fmt(atual.v)}</b> ${esc(m.rot)}${comp}${m.cont ? ` · ${total} ${total === 1 ? "tentativa" : "tentativas"}` : ""}</small></span>
        ${sparkline(ult, m.pct)}
      </a>`;
    }).join("");
    const feitos = improvisoFeitos();
    if (!linhas && !feitos) return `<section class="cartao graficos prog-ferr"><h2>Evolução nas ferramentas</h2><p class="vazio-mini">Use Notas longas, Dinâmica, Intervalos, Tirar de ouvido, Escalas, Leitura ou Ritmo e os seus números aparecem aqui, dia a dia.</p></section>`;
    return `<section class="cartao graficos prog-ferr"><h2>Evolução nas ferramentas</h2>
      <p class="g-leg">Cada ponto é um dia de prática. Toque para abrir a ferramenta.</p>
      <div class="evol-lista">${linhas}${feitos ? `<a class="evol" href="#/improviso"><span class="evol-texto"><strong>Improviso guiado</strong><small><b>${feitos} de 9</b> desafios feitos</small></span></a>` : ""}</div>
    </section>`;
  }
  function improvisoFeitos() {
    try { const f = JSON.parse(localStorage.getItem("naipe.improviso.v1") || "{}").feitos || {}; return Object.values(f).filter(Boolean).length; } catch { return 0; }
  }

  // Linhas do relatório semanal (últimos 7 dias)
  function linhasRelatorio() {
    const d = new Date(); d.setDate(d.getDate() - 6);
    const desde = iso(d), L = [];
    const res = k => { const dias = porDia(k, desde); if (!dias.length) return null; const m = M[k]; const n = dias.reduce((a, x) => a + x.n, 0); const v = m.ag === "max" ? Math.max(...dias.map(x => x.v)) : dias.reduce((a, x) => a + x.v * x.n, 0) / n; return { v, n, f: m.fmt(v) }; };
    const nl = res("nl"), nla = res("nla"); if (nl) L.push(`• Notas longas: até ${nl.f}${nla ? `, ${nla.f} do tempo afinado` : ""}`);
    const di = res("din"), df = res("dinf"); if (di) L.push(`• Dinâmica: ${di.f} parecido com a curva${df ? `, faixa de ${df.f}` : ""}`);
    const es = res("esc"); if (es) L.push(`• Escalas e arpejos: até ${es.f}`);
    const iv = res("iv"); if (iv) L.push(`• Intervalos: ${Math.round(iv.v * iv.n / 100)} de ${iv.n} (${iv.f})`);
    const ou = res("ouv"); if (ou) L.push(`• Tirar de ouvido: ${ou.n} ${ou.n === 1 ? "frase" : "frases"}, ${ou.f} das notas de primeira`);
    const rp = res("rep"); if (rp) L.push(`• Escuta e repete: ${rp.f} das notas certas`);
    const le = res("lei"); if (le) L.push(`• Leitura à primeira vista: ${le.f} das notas certas`);
    const ri = res("rit"); if (ri) L.push(`• Ritmo: ${ri.f} das notas no tempo`);
    const f = improvisoFeitos(); if (f) L.push(`• Improviso guiado: ${f} de 9 desafios feitos`);
    return L;
  }

  window.NaipeProgresso = { registrar, html, linhasRelatorio, porDia, CHAVE };
})();
