// Desenho de partitura simples em SVG (clave de sol), a partir dos eventos de NaipeMotor.notas.lerNotas.
// Usado pelo Ouça · Cante · Toque e pelo Notas-alvo. Mesma geometria da pauta da Teoria.
(function () {
  "use strict";
  const CLAVE = "M12.6 47.5c-2.9 0-5-1.7-5-4 0-1.6 1.2-2.8 2.7-2.8 1.4 0 2.5 1 2.5 2.4 0 1.2-.8 2-1.9 2.2.5.5 1.2.7 2 .7 2.6 0 4-2 3.6-5.6l-.5-4.2c-.9.2-1.9.3-2.9.3-5.3 0-9.5-3.9-9.5-9 0-4.2 2.7-7.3 6.2-10.6l2.3-2.2c-.4-2.4-.6-4-.6-5.8 0-3.9 1.9-7.6 4.6-8.9 1.6 2 2.6 5 2.6 7.8 0 4-1.9 7.1-4.8 10l.9 5.3c.3 0 .7-.1 1-.1 4 0 6.9 3 6.9 6.8 0 3.2-2 5.8-5.2 6.9l.5 4.1c.6 4.7-1.7 7.7-5.4 7.7zm3.1-13.3l-1.3-9.4c-2.3.4-3.8 2.2-3.8 4.2 0 1.4.7 2.5 1.9 3.2-.2.3-.4.5-.6.6-2-1-3.2-2.9-3.2-5.1 0-3.1 2.2-5.6 5.3-6.2l-.7-4.6-1.7 1.6c-3 2.9-5 5.4-5 8.7 0 4.1 3.3 7.3 7.5 7.3.6 0 1.1-.1 1.6-.3zm1.2-9.4l1.2 8.8c2.2-.9 3.6-2.8 3.6-4.9 0-2.2-1.8-3.9-4.8-3.9zm-1.6-9.9c2.3-2.3 3.9-4.9 3.9-7.7 0-1.3-.4-2.6-1.1-3.3-1.9 1-3.3 3.7-3.3 7 0 1.3.2 2.7.5 4z";
  const TOPO = 30, ESP = 10;                     // linha de cima (Fá5) e distância entre linhas
  const IDX = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
  const passo = e => e.oitava * 7 + IDX[e.letra];  // posição diatônica
  const yDe = p => TOPO + (38 - p) * (ESP / 2);    // 38 = Fá5 (linha de cima)
  const SIMB = { "#": "♯", b: "♭", n: "♮" };

  // Figura base e ponto: 4 semibreve, 2 mínima, 1 semínima, .5 colcheia, .25 semicolcheia
  function figura(dur) {
    for (const b of [4, 2, 1, 0.5, 0.25]) {
      if (Math.abs(dur - b) < 1e-6) return { base: b, ponto: false };
      if (Math.abs(dur - b * 1.5) < 1e-6) return { base: b, ponto: true };
    }
    return { base: 1, ponto: false };
  }

  function pausa(base, x) {
    const y = TOPO;
    if (base === 4) return `<rect x="${x - 6}" y="${y + 10}" width="12" height="5"/>`;
    if (base === 2) return `<rect x="${x - 6}" y="${y + 15}" width="12" height="5"/>`;
    if (base === 1) return `<path d="M${x - 2} ${y + 8} l6 8 -5 6 6 9 c-5 -3 -9 0 -5 5 c-8 -3 -6 -10 0 -8 l-6 -8 5 -6z"/>`;
    const um = `<circle cx="${x - 3}" cy="${y + 18}" r="2.6"/><path d="M${x - 3} ${y + 20} q4 1 7 -4 l-6 18" fill="none" stroke-width="1.6"/>`;
    return base === 0.5 ? um : um + `<circle cx="${x - 5}" cy="${y + 26}" r="2.6"/><path d="M${x - 5} ${y + 28} q4 1 7 -4" fill="none" stroke-width="1.6"/>`;
  }

  // Desenha uma linha da pauta com alguns compassos. Devolve { svg, largura }.
  function linha(compassos, beats, { formula = true, destaque = -1 } = {}) {
    let x = 58 + (formula ? 20 : 0);
    const partes = [], cabecas = [];
    compassos.forEach((evs, ci) => {
      const estado = {}; // acidentes já mostrados neste compasso
      evs.forEach(e => {
        const larg = 16 + 22 * Math.sqrt(e.dur);
        const f = figura(e.dur);
        if (e.midi === null) { partes.push(`<g class="pt-pausa">${pausa(f.base, x + 6)}</g>`); x += larg; return; }
        const p = passo(e), y = yDe(p), chave = e.letra + e.oitava;
        const atual = estado[chave] ?? "";
        let ac = e.acidente !== atual ? (e.acidente || "n") : "";
        estado[chave] = e.acidente;
        if (ac) x += 9;
        cabecas.push({ e, x, y, p, f, ac, ci });
        x += larg;
      });
      x += 6;
      partes.push(`<line class="pt-barra" x1="${x}" y1="${TOPO}" x2="${x}" y2="${TOPO + 40}"${ci === compassos.length - 1 ? ' stroke-width="2.2"' : ""}/>`);
      x += 12;
    });
    const largura = x;
    const lim = { min: TOPO - 14, max: TOPO + 4 * ESP + 14 }; // a pauta com folga
    const marca = (...ys) => ys.forEach(y => { lim.min = Math.min(lim.min, y); lim.max = Math.max(lim.max, y); });
    // linhas suplementares, acidentes, cabeças e pontos
    cabecas.forEach(c => {
      for (let q = 28; q >= c.p; q -= 2) if (q <= 28) partes.push(`<line class="pt-sup" x1="${c.x - 9}" x2="${c.x + 9}" y1="${yDe(q)}" y2="${yDe(q)}"/>`);
      for (let q = 40; q <= c.p; q += 2) partes.push(`<line class="pt-sup" x1="${c.x - 9}" x2="${c.x + 9}" y1="${yDe(q)}" y2="${yDe(q)}"/>`);
      if (c.ac) partes.push(`<text class="pt-ac" x="${c.x - 15}" y="${c.y + 5}">${SIMB[c.ac]}</text>`);
      marca(c.y - 8, c.y + 8, c.ac ? c.y - 12 : c.y);
      const oca = c.f.base >= 2;
      partes.push(`<ellipse class="pt-cabeca${oca ? " oca" : ""}${c.e.idx === destaque ? " ativa" : ""}" data-i="${c.e.idx}" cx="${c.x}" cy="${c.y}" rx="6.2" ry="4.4" transform="rotate(-20 ${c.x} ${c.y})"/>`);
      if (c.f.ponto) partes.push(`<circle class="pt-ponto" cx="${c.x + 11}" cy="${c.p % 2 === 0 ? c.y - 4 : c.y}" r="1.8"/>`);
    });
    // hastes, colchetes e barras de ligação (agrupadas por tempo)
    const grupos = [];
    cabecas.forEach(c => {
      if (c.f.base >= 4) return;
      const g = grupos[grupos.length - 1];
      const tempo = Math.floor(c.e.inicio + 1e-6);
      if (c.f.base <= 0.5 && g && g.tempo === tempo && g.ci === c.ci && g.ultimoFim === c.e.inicio) { g.itens.push(c); g.ultimoFim = c.e.inicio + c.e.dur; }
      else grupos.push({ tempo, ci: c.ci, itens: [c], ultimoFim: c.e.inicio + c.e.dur, curto: c.f.base <= 0.5 });
    });
    grupos.forEach(g => {
      const sobe = g.itens.reduce((s, c) => s + c.p, 0) / g.itens.length < 34; // abaixo do Si do meio: haste para cima
      const dx = sobe ? 5.8 : -5.8;
      if (g.itens.length === 1 || !g.curto) {
        g.itens.forEach(c => {
          const fim = sobe ? c.y - 34 : c.y + 34;
          marca(fim + (sobe ? -4 : 4));
          partes.push(`<line class="pt-haste" x1="${c.x + dx}" y1="${c.y}" x2="${c.x + dx}" y2="${fim}"/>`);
          if (c.f.base <= 0.5) {
            const n = c.f.base === 0.25 ? 2 : 1;
            for (let k = 0; k < n; k++) { const yy = fim + (sobe ? 1 : -1) * k * 7; partes.push(`<path class="pt-colchete" d="M${c.x + dx} ${yy} q8 ${sobe ? 6 : -6} 7 ${sobe ? 16 : -16}" fill="none"/>`); }
          }
        });
        return;
      }
      const ext = sobe ? Math.min(...g.itens.map(c => c.y)) - 30 : Math.max(...g.itens.map(c => c.y)) + 30;
      marca(ext + (sobe ? -10 : 10));
      g.itens.forEach(c => partes.push(`<line class="pt-haste" x1="${c.x + dx}" y1="${c.y}" x2="${c.x + dx}" y2="${ext}"/>`));
      const x0 = g.itens[0].x + dx, x1 = g.itens[g.itens.length - 1].x + dx;
      partes.push(`<line class="pt-ligacao" x1="${x0}" y1="${ext}" x2="${x1}" y2="${ext}"/>`);
      const y2 = ext + (sobe ? 7 : -7);
      g.itens.forEach((c, i) => {
        if (c.f.base !== 0.25) return;
        const viz = g.itens[i + 1] && g.itens[i + 1].f.base === 0.25 ? g.itens[i + 1] : null;
        if (viz) partes.push(`<line class="pt-ligacao" x1="${c.x + dx}" y1="${y2}" x2="${viz.x + dx}" y2="${y2}"/>`);
        else if (!(g.itens[i - 1] && g.itens[i - 1].f.base === 0.25)) {
          const lado = i === g.itens.length - 1 ? -8 : 8;
          partes.push(`<line class="pt-ligacao" x1="${c.x + dx}" y1="${y2}" x2="${c.x + dx + lado}" y2="${y2}"/>`);
        }
      });
    });
    const linhasPauta = [0, 1, 2, 3, 4].map(i => `<line x1="4" x2="${largura}" y1="${TOPO + i * ESP}" y2="${TOPO + i * ESP}"/>`).join("");
    const form = formula ? `<text class="pt-formula" x="44" y="${TOPO + 17}">${beats}</text><text class="pt-formula" x="44" y="${TOPO + 37}">4</text>` : "";
    const svg = `<g class="pt-linhas">${linhasPauta}</g><path class="pt-clave" transform="translate(10 13.5) scale(1.42)" d="${CLAVE}"/>${form}<g class="pt-notas">${partes.join("")}</g>`;
    return { svg, largura, lim };
  }

  // Partitura inteira: até 2 compassos por linha. eventos = lerNotas(...).eventos
  function partitura(eventos, beats, opcoes = {}) {
    const comp = []; let atual = [], soma = 0;
    eventos.forEach((e, i) => { atual.push({ ...e, idx: i }); soma += e.dur; if (soma >= beats - 1e-6) { comp.push(atual); atual = []; soma = 0; } });
    if (atual.length) comp.push(atual);
    // compassos cheios (muitas notas, como semicolcheias) vão um por linha, para não ficarem miúdos
    const cheio = comp.some(c => c.length > 9);
    const porLinha = cheio ? 1 : comp.length > 2 ? 2 : comp.length;
    const linhas = [];
    for (let i = 0; i < comp.length; i += porLinha) linhas.push(linha(comp.slice(i, i + porLinha), beats, { formula: i === 0 && opcoes.formula !== false, destaque: opcoes.destaque }));
    const larg = Math.max(...linhas.map(l => l.largura));
    // altura de cada linha: do ponto mais alto ao mais baixo desenhado (notas agudas e graves não são cortadas)
    // escala fixa: frases curtas não ficam gigantes (no máximo ~1 px por unidade)
    return linhas.map(l => {
      const y0 = Math.floor(l.lim.min - 4), alt = Math.ceil(l.lim.max - l.lim.min + 8);
      return `<svg class="pt-pauta" viewBox="0 ${y0} ${larg + 4} ${alt}" style="width:${Math.round((larg + 4) * 0.86)}px;max-width:100%" preserveAspectRatio="xMinYMid meet" role="img" aria-label="Partitura">${l.svg}</svg>`;
    }).join("");
  }

  window.NaipePauta = { partitura };
})();
