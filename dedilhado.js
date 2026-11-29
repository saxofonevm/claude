// Desenho do saxofone com todas as chaves (SVG), para o Dedilhado na tela.
// As chaves acesas (em dourado) vêm de conteudo/dedilhados.json. Também roda no Node (verificador).
// Sax visto de frente (como nos diagramas dos métodos): mão esquerda em cima, direita embaixo,
// mesinha, 3 Marias e laterais à direita (laterais ao lado do 4, 5 e 6, como o Tiago pediu, para ficar mais fácil de ver).
// 3 Marias: Ré embaixo, Mi♭ no meio, Fá em cima.
// As coordenadas abaixo são do desenho antes de espelhar; o svg() espelha tudo na hora de desenhar.
(function (raiz) {
  "use strict";
  // Cada chave: forma (c = círculo com pérola, p = espátula), posição, tamanho e o nome para o aluno.
  const CHAVES = {
    oitava:      { f: "c", x: 50,  y: 132, r: 9,  nome: "Chave de oitava (polegar)" },
    palmRe:      { f: "p", x: 60,  y: 92,  w: 24, h: 11, a: -20, nome: "Ré de palma (3 Marias)" },
    palmMib:     { f: "p", x: 66,  y: 70,  w: 24, h: 11, a: -35, nome: "Mi♭ de palma (3 Marias)" },
    palmFa:      { f: "p", x: 82,  y: 52,  w: 20, h: 10, a: -50, nome: "Fá de palma (3 Marias)" },
    frenteFa:    { f: "p", x: 111, y: 100, w: 20, h: 9,  a: 0,   nome: "Fá de frente" },
    k1:          { f: "c", x: 111, y: 126, r: 12, nome: "1 (Si)" },
    bis:         { f: "c", x: 111, y: 147, r: 5,  nome: "Bis (Si♭)" },
    k2:          { f: "c", x: 111, y: 168, r: 12, nome: "2 (Lá)" },
    k3:          { f: "c", x: 111, y: 202, r: 12, nome: "3 (Sol)" },
    solSust:     { f: "p", x: 70,  y: 232, w: 22, h: 11, a: 0,   nome: "Sol♯ (mínimo esquerdo)" },
    doSustGrave: { f: "p", x: 58,  y: 251, w: 18, h: 11, a: 0,   nome: "Dó♯ grave (mínimo esquerdo)" },
    siGrave:     { f: "p", x: 81,  y: 251, w: 18, h: 11, a: 0,   nome: "Si grave (mínimo esquerdo)" },
    sibGrave:    { f: "p", x: 69,  y: 270, w: 22, h: 11, a: 0,   nome: "Si♭ grave (mínimo esquerdo)" },
    miLat:       { f: "p", x: 72,  y: 314, w: 9,  h: 20, a: 0,   nome: "Mi agudo lateral" },
    doLat:       { f: "p", x: 72,  y: 338, w: 9,  h: 20, a: 0,   nome: "Dó lateral" },
    sibLat:      { f: "p", x: 72,  y: 362, w: 9,  h: 20, a: 0,   nome: "Si♭ lateral" },
    fasAgudo:    { f: "p", x: 85,  y: 362, w: 8,  h: 18, a: 0,   nome: "Fá♯ agudo" },
    k4:          { f: "c", x: 111, y: 330, r: 12, nome: "4 (Fá)" },
    k5:          { f: "c", x: 111, y: 364, r: 12, nome: "5 (Mi)" },
    fasAlt:      { f: "c", x: 132, y: 382, r: 5,  nome: "Fá♯ alternativo" },
    k6:          { f: "c", x: 111, y: 398, r: 12, nome: "6 (Ré)" },
    mibGrave:    { f: "p", x: 140, y: 430, w: 22, h: 11, a: -8,  nome: "Mi♭ (mínimo direito)" },
    doGrave:     { f: "p", x: 142, y: 449, w: 22, h: 11, a: -8,  nome: "Dó grave (mínimo direito)" }
  };

  // Partes fixas do instrumento (não mudam com a nota)
  const DEFS = `<defs>
    <linearGradient id="ddLatao" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#5c4319"/><stop offset=".32" stop-color="#c9a052"/>
      <stop offset=".5" stop-color="#f0d590"/><stop offset=".72" stop-color="#a77c35"/><stop offset="1" stop-color="#4a3512"/>
    </linearGradient>
    <linearGradient id="ddLataoV" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#e8c97a"/><stop offset="1" stop-color="#7a5a24"/>
    </linearGradient>
    <radialGradient id="ddCampana" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#2a1d08"/><stop offset=".7" stop-color="#6b4d1c"/><stop offset="1" stop-color="#d8b261"/>
    </radialGradient>
    <radialGradient id="ddPerola" cx=".38" cy=".35" r=".7">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#efe7d4"/><stop offset="1" stop-color="#c9bc9c"/>
    </radialGradient>
    <radialGradient id="ddOuro" cx=".38" cy=".35" r=".7">
      <stop offset="0" stop-color="#fff4c2"/><stop offset=".45" stop-color="#ffcf3f"/><stop offset="1" stop-color="#e09a12"/>
    </radialGradient>
  </defs>`;

  const CORPO = `<g class="dd-corpo">
    <ellipse cx="128" cy="486" rx="66" ry="6" fill="#000" opacity=".25"/>
    <path class="dd-tudel" d="M104 46 C102 30 96 22 84 18 L52 14" fill="none" stroke="url(#ddLataoV)" stroke-width="9" stroke-linecap="round"/>
    <path d="M58 9 L30 7 Q22 9 23 14 Q22 20 30 21 L58 19 Z" fill="#1a1a1a"/>
    <rect x="52" y="8" width="7" height="12" rx="2" fill="#bfc3c7"/>
    <path d="M99 44 L123 44 L124 400 Q124 446 150 448 Q172 448 172 410 L172 340 Q170 318 160 306 L208 306 Q194 322 194 344 L196 412 Q196 474 146 476 Q94 476 94 410 Z" fill="url(#ddLatao)"/>
    <path d="M104 48 L106 400 Q106 452 140 462" fill="none" stroke="#fff6d8" stroke-width="2.5" opacity=".45" stroke-linecap="round"/>
    <ellipse cx="184" cy="306" rx="25" ry="7" fill="url(#ddCampana)" stroke="#e8c77a" stroke-width="2"/>
    <path d="M123 58 L130 60 L130 420" fill="none" stroke="#5c4319" stroke-width="2" opacity=".7"/>
    <path d="M90 226 L86 262 M90 238 L96 238" stroke="#8a6a2e" stroke-width="3" stroke-linecap="round"/>
    <rect x="44" y="222" width="52" height="58" rx="10" fill="#6b5020" opacity=".55"/>
    <path d="M96 304 L64 302 L62 374 L96 374" fill="none" stroke="#8a6a2e" stroke-width="2"/>
    <path d="M122 420 Q160 418 160 458" fill="none" stroke="#8a6a2e" stroke-width="2.5"/>
    <path d="M100 82 Q80 66 76 48 M98 96 Q74 96 66 92" fill="none" stroke="#8a6a2e" stroke-width="2"/>
    <path d="M62 132 L98 132" stroke="#8a6a2e" stroke-width="2"/>
  </g>`;

  function forma(id, k, on) {
    const cls = `dd-chave${on ? " acesa" : ""}`;
    const fill = on ? "url(#ddOuro)" : "url(#ddPerola)";
    if (k.f === "c") {
      return `<g class="dd-tecla${on ? " acesa" : ""}">
        ${on ? `<circle class="dd-halo" cx="${k.x}" cy="${k.y}" r="${k.r + 6}"/>` : ""}
        <circle class="dd-copo" cx="${k.x}" cy="${k.y}" r="${k.r + 2.5}"/>
        <circle class="${cls}" data-chave="${id}" cx="${k.x}" cy="${k.y}" r="${k.r}" fill="${fill}"><title>${k.nome}</title></circle></g>`;
    }
    const x = k.x - k.w / 2, y = k.y - k.h / 2, rx = Math.min(k.w, k.h) / 2;
    return `<g class="dd-tecla${on ? " acesa" : ""}" transform="rotate(${k.a || 0} ${k.x} ${k.y})">
      ${on ? `<rect class="dd-halo" x="${x - 5}" y="${y - 5}" width="${k.w + 10}" height="${k.h + 10}" rx="${rx + 5}"/>` : ""}
      <rect class="dd-copo" x="${x - 2}" y="${y - 2}" width="${k.w + 4}" height="${k.h + 4}" rx="${rx + 2}"/>
      <rect class="${cls}" data-chave="${id}" x="${x}" y="${y}" width="${k.w}" height="${k.h}" rx="${rx}" fill="${fill}"><title>${k.nome}</title></rect></g>`;
  }

  // Desenha o sax. acesas = lista de ids de chaves; opcoes.rotulos = mostra os nomes curtos ao lado
  function svg(acesas, opcoes = {}) {
    const on = new Set(acesas || []);
    const partes = Object.entries(CHAVES).map(([id, k]) => forma(id, k, on.has(id))).join("");
    const rot = opcoes.rotulos ? `<g class="dd-rotulos">
      <text x="188" y="136">8</text>
      <text x="82" y="130" text-anchor="end">1</text><text x="82" y="172" text-anchor="end">2</text><text x="82" y="206" text-anchor="end">3</text>
      <text x="80" y="334" text-anchor="end">4</text><text x="74" y="366" text-anchor="end">5</text><text x="80" y="406" text-anchor="end">6</text>
      <text x="212" y="114" text-anchor="end">3 Marias</text><text x="128" y="392">laterais</text><text x="134" y="296">mesinha</text>
    </g>` : "";
    return `<svg class="dd-sax" viewBox="0 0 216 496" role="img" aria-label="Dedilhado no saxofone">
      ${DEFS}<g transform="translate(216 0) scale(-1 1)">${CORPO}${partes}</g>${rot}</svg>`;
  }

  const api = { CHAVES, svg };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else raiz.NaipeDedilhado = api;
})(typeof window !== "undefined" ? window : globalThis);
