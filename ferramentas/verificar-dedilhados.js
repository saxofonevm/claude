#!/usr/bin/env node
// Confere conteudo/dedilhados.json. Uso: node ferramentas/verificar-dedilhados.js
const fs = require("fs"), path = require("path");
const raiz = path.resolve(__dirname, "..");
const { CHAVES } = require(path.join(raiz, "dedilhado.js"));
const { midiDe } = require(path.join(raiz, "motor.js"));

let dados;
try { dados = JSON.parse(fs.readFileSync(path.join(raiz, "conteudo/dedilhados.json"), "utf8")); }
catch (e) { console.log("✘ O arquivo não é um JSON válido:", e.message); process.exit(1); }

const problemas = [];
let total = 0, revisados = 0, esperado = midiDe("Bb3");
(dados.notas || []).forEach((n, i) => {
  const midi = midiDe(n.id);
  if (midi === null) problemas.push(`Nota ${i + 1}: "${n.id}" não é um nome de nota válido (ex.: Bb3, F#6).`);
  else if (midi !== esperado) problemas.push(`Nota ${n.id}: fora da ordem cromática (esperava a nota ${esperado - midiDe("Bb3") + 1}ª a partir do Si♭ grave).`);
  esperado = (midi ?? esperado) + 1;
  if (!n.nome) problemas.push(`Nota ${n.id}: falta o "nome".`);
  if (!(n.dedilhados || []).length) problemas.push(`Nota ${n.id}: não tem nenhum dedilhado.`);
  (n.dedilhados || []).forEach((d, k) => {
    total++; if (d.revisado === true) revisados++;
    if (k === 0 && d.nome !== "Padrão") problemas.push(`Nota ${n.id}: o primeiro dedilhado deve se chamar "Padrão".`);
    (d.chaves || []).forEach(c => { if (!CHAVES[c]) problemas.push(`Nota ${n.id}, ${d.nome}: a chave "${c}" não existe. Use: ${Object.keys(CHAVES).join(", ")}.`); });
    if (new Set(d.chaves).size !== (d.chaves || []).length) problemas.push(`Nota ${n.id}, ${d.nome}: chave repetida.`);
  });
});
if (esperado - 1 !== midiDe("F#6")) problemas.push(`As notas devem ir do Bb3 ao F#6 sem faltar nenhuma.`);

console.log(`${(dados.notas || []).length} notas, ${total} dedilhados · revisados: ${revisados} de ${total} · publicado: ${dados.publicado ? "sim" : "não"}`);
if (problemas.length) { problemas.forEach(p => console.log("✘ " + p)); process.exit(1); }
if (dados.publicado && revisados < total) { console.log("✘ Está marcado como publicado, mas ainda há dedilhados sem revisão."); process.exit(1); }
console.log("✔ Arquivo sem erros.");
