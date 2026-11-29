#!/usr/bin/env node
// Confere o arquivo conteudo/frases.json antes de publicar.
// Uso: node ferramentas/verificar-frases.js
const fs = require("fs"), path = require("path");
const raiz = path.resolve(__dirname, "..");
const ler = f => fs.readFileSync(path.join(raiz, f), "utf8");
const { lerNotas } = require(path.join(raiz, "motor.js"));

let dados;
try { dados = JSON.parse(ler("conteudo/frases.json")); }
catch (e) { console.log("✘ O arquivo não é um JSON válido:", e.message); console.log("  Dica: confira vírgulas entre os itens, aspas duplas e chaves { } fechando."); process.exit(1); }

global.window = {};
eval(ler("conteudo.js"));
const pilares = new Set(window.CMA.raizes.map(r => r.id));
const problemas = [], ids = new Set();

(dados.frases || []).forEach((f, i) => {
  const onde = `Frase ${i + 1}${f.titulo ? ` ("${f.titulo}")` : ""}`;
  if (!f.id) problemas.push(`${onde}: falta o "id".`);
  else if (ids.has(f.id)) problemas.push(`${onde}: o id "${f.id}" está repetido.`);
  ids.add(f.id);
  if (!f.titulo) problemas.push(`${onde}: falta o "titulo".`);
  if (![1, 2, 3].includes(f.nivel)) problemas.push(`${onde}: "nivel" deve ser 1 (básico), 2 (intermediário) ou 3 (avançado).`);
  if (!pilares.has(f.pilar)) problemas.push(`${onde}: o pilar "${f.pilar}" não existe. Use: ${[...pilares].join(", ")}.`);
  const m = /^(2|3|4)\/4$/.exec(f.compasso || "");
  if (!m) problemas.push(`${onde}: "compasso" deve ser 2/4, 3/4 ou 4/4.`);
  if (!(f.bpm >= 40 && f.bpm <= 220)) problemas.push(`${onde}: "bpm" deve ser um número entre 40 e 220.`);
  if (!(f.compassos >= 1 && f.compassos <= 4)) problemas.push(`${onde}: "compassos" deve ser de 1 a 4.`);
  const r = lerNotas(f.notas, m ? Number(m[1]) : 4);
  r.erros.forEach(x => problemas.push(`${onde}: ${x}`));
  if (r.compassos !== f.compassos) problemas.push(`${onde}: as notas têm ${r.compassos} compasso(s), mas "compassos" diz ${f.compassos}.`);
  if (!r.eventos.some(e => e.midi !== null)) problemas.push(`${onde}: não tem nenhuma nota.`);
});

console.log(`${(dados.frases || []).length} frases lidas.`);
if (problemas.length) { problemas.forEach(p => console.log("✘ " + p)); process.exit(1); }
console.log("✔ Tudo certo para publicar.");
