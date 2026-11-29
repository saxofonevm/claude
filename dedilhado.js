// Desenho do saxofone com todas as chaves (SVG), para o Dedilhado na tela.
// As chaves acesas (em dourado) vêm de conteudo/dedilhados.json. Também roda no Node (verificador).
(function (raiz) {
  "use strict";
  // Cada chave: forma (c = círculo, p = pílula), posição, tamanho e o nome que aparece para o aluno.
  // Posições pensadas como no instrumento: mão esquerda em cima, direita embaixo, mínimos para fora.
  const CHAVES = {
    oitava:      { f: "c", x: 52,  y: 128, r: 9,  nome: "Chave de oitava (polegar)" },
    palmRe:      { f: "p", x: 58,  y: 62,  w: 26, h: 11, a: -30, nome: "Ré de palma (3 Marias)" },
    palmMib:     { f: "p", x: 50,  y: 82,  w: 26, h: 11, a: -20, nome: "Mi♭ de palma (3 Marias)" },
    palmFa:      { f: "p", x: 76,  y: 46,  w: 22, h: 10, a: -45, nome: "Fá de palma (3 Marias)" },
    frenteFa:    { f: "p", x: 110, y: 96,  w: 20, h: 9,  a: 0,   nome: "Fá de frente" },
    k1:          { f: "c", x: 110, y: 124, r: 13, nome: "1 (Si)" },
    bis:         { f: "c", x: 110, y: 146, r: 5,  nome: "Bis (Si♭)" },
    k2:          { f: "c", x: 110, y: 168, r: 13, nome: "2 (Lá)" },
    k3:          { f: "c", x: 110, y: 204, r: 13, nome: "3 (Sol)" },
    solSust:     { f: "p", x: 72,  y: 232, w: 22, h: 11, a: 0,   nome: "Sol♯ (mínimo esquerdo)" },
    doSustGrave: { f: "p", x: 60,  y: 252, w: 18, h: 11, a: 0,   nome: "Dó♯ grave (mínimo esquerdo)" },
    siGrave:     { f: "p", x: 82,  y: 252, w: 18, h: 11, a: 0,   nome: "Si grave (mínimo esquerdo)" },
    sibGrave:    { f: "p", x: 71,  y: 271, w: 22, h: 11, a: 0,   nome: "Si♭ grave (mínimo esquerdo)" },
    miLat:       { f: "p", x: 150, y: 262, w: 9,  h: 20, a: 0,   nome: "Mi agudo lateral" },
    doLat:       { f: "p", x: 150, y: 286, w: 9,  h: 20, a: 0,   nome: "Dó lateral" },
    sibLat:      { f: "p", x: 150, y: 310, w: 9,  h: 20, a: 0,   nome: "Si♭ lateral" },
    fasAgudo:    { f: "p", x: 164, y: 310, w: 9,  h: 18, a: 0,   nome: "Fá♯ agudo" },
    k4:          { f: "c", x: 110, y: 330, r: 13, nome: "4 (Fá)" },
    k5:          { f: "c", x: 110, y: 366, r: 13, nome: "5 (Mi)" },
    fasAlt:      { f: "c", x: 133, y: 385, r: 5,  nome: "Fá♯ alternativo" },
    k6:          { f: "c", x: 110, y: 402, r: 13, nome: "6 (Ré)" },
    mibGrave:    { f: "p", x: 140, y: 434, w: 22, h: 11, a: 0,   nome: "Mi♭ (mínimo direito)" },
    doGrave:     { f: "p", x: 140, y: 454, w: 22, h: 11, a: 0,   nome: "Dó grave (mínimo direito)" }
  };

  // Desenha o sax. acesas = lista de ids de chaves; opcoes.rotulos = mostra o nome curto ao lado
  function svg(acesas, opcoes = {}) {
    const on = new Set(acesas || []);
    const partes = Object.entries(CHAVES).map(([id, k]) => {
      const cls = `dd-chave${on.has(id) ? " acesa" : ""}`;
      const forma = k.f === "c"
        ? `<circle class="${cls}" data-chave="${id}" cx="${k.x}" cy="${k.y}" r="${k.r}"><title>${k.nome}</title></circle>`
        : `<rect class="${cls}" data-chave="${id}" x="${k.x - k.w / 2}" y="${k.y - k.h / 2}" width="${k.w}" height="${k.h}" rx="${Math.min(k.w, k.h) / 2}" transform="rotate(${k.a || 0} ${k.x} ${k.y})"><title>${k.nome}</title></rect>`;
      return forma;
    }).join("");
    const rot = opcoes.rotulos ? `<g class="dd-rotulos">
      <text x="40" y="131" text-anchor="end">8</text>
      <text x="128" y="128">1</text><text x="128" y="172">2</text><text x="128" y="208">3</text>
      <text x="92" y="334" text-anchor="end">4</text><text x="92" y="370" text-anchor="end">5</text><text x="92" y="406" text-anchor="end">6</text>
      <text x="14" y="106">3 Marias</text><text x="138" y="246">laterais</text><text x="36" y="292">mesinha</text>
    </g>` : "";
    return `<svg class="dd-sax" viewBox="0 0 210 490" role="img" aria-label="Dedilhado no saxofone">
      <g class="dd-corpo"><path d="M96 22 Q104 14 116 18 L124 34 L132 410 Q134 472 168 470 Q194 468 192 424 L190 392"/>
      <path class="dd-tudel" d="M96 22 Q78 12 70 22"/></g>
      ${rot}${partes}</svg>`;
  }

  const api = { CHAVES, svg };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.NaipeDedilhado = api;
})(typeof window !== "undefined" ? window : globalThis);
