// Testes das notas-alvo: transposição por instrumento e grafia (node test/alvos.test.js)
const A = require('../js/alvos.js');
let falhas = 0, total = 0;
function igual(rotulo, obtido, esperado) {
  total++;
  const ok = JSON.stringify(obtido) === JSON.stringify(esperado);
  if (!ok) { falhas++; console.log('✘ ' + rotulo + '\n   esperado: ' + JSON.stringify(esperado) + '\n   obtido:   ' + JSON.stringify(obtido)); }
}
const notas = (sym, inst) => { const r = A.notasAlvo(sym, inst); return r ? r.notas.map(n => n.nota) : null; };
const cifra = (sym, inst) => A.notasAlvo(sym, inst).cifra;

// ---------- Transposição da cifra (intervalo do instrumento, grafia preservada) ----------
igual('C no alto (6ª maior acima)', cifra('C7M', 'alto'), 'A7M');
igual('F no alto vira D', cifra('F7', 'alto'), 'D7');
igual('Bb7 no alto vira G7', cifra('Bb7', 'alto'), 'G7');
igual('Eb no alto vira C', cifra('Ebmaj7', 'alto'), 'Cmaj7');
igual('Db7 no alto vira Bb7 (não A#7)', cifra('Db7', 'alto'), 'Bb7');
igual('Ab no alto vira F', cifra('Abm7', 'alto'), 'Fm7');
igual('F# no alto vira D#', cifra('F#m7', 'alto'), 'D#m7');
igual('Bb7 no tenor vira C7', cifra('Bb7', 'tenor'), 'C7');
igual('Eb no tenor vira F', cifra('Eb7M', 'tenor'), 'F7M');
igual('Gm7 no tenor vira Am7', cifra('Gm7', 'tenor'), 'Am7');
igual('soprano = tenor (mesmos nomes)', cifra('Dm7', 'soprano'), cifra('Dm7', 'tenor'));
igual('concerto não muda', cifra('Gb7M', 'concerto'), 'Gb7M');
igual('baixo também transpõe', cifra('C7/E', 'alto'), 'A7/C#');
igual('diminuto com bolinha', cifra('C°', 'alto'), 'A°');
igual('diminuto com dim', cifra('Cdim', 'tenor'), 'Ddim');
igual('meio-diminuto', cifra('Bm7b5', 'alto'), 'G#m7b5');

// ---------- Notas do acorde com grafia certa (letras contadas a partir da fundamental) ----------
igual('Bb7 concerto: Bb D F Ab', notas('Bb7', 'concerto'), ['Bb', 'D', 'F', 'Ab']);
igual('Bb7 no alto: G B D F', notas('Bb7', 'alto'), ['G', 'B', 'D', 'F']);
igual('Bb7 no tenor: C E G Bb', notas('Bb7', 'tenor'), ['C', 'E', 'G', 'Bb']);
igual('C7M no alto: A C# E G#', notas('C7M', 'alto'), ['A', 'C#', 'E', 'G#']);
igual('C7M no tenor: D F# A C#', notas('C7M', 'tenor'), ['D', 'F#', 'A', 'C#']);
igual('F#m7: F# A C# E', notas('F#m7', 'concerto'), ['F#', 'A', 'C#', 'E']);
igual('Ebmaj7: Eb G Bb D', notas('Ebmaj7', 'concerto'), ['Eb', 'G', 'Bb', 'D']);
igual('Ebmaj7 no alto: C E G B', notas('Ebmaj7', 'alto'), ['C', 'E', 'G', 'B']);
igual('Db7 no alto: Bb D F Ab (tudo em bemol)', notas('Db7', 'alto'), ['Bb', 'D', 'F', 'Ab']);
igual('Gm7 no tenor: A C E G', notas('Gm7', 'tenor'), ['A', 'C', 'E', 'G']);
igual('Bø (Bm7b5): B D F A', notas('Bm7b5', 'concerto'), ['B', 'D', 'F', 'A']);
igual('Bø com símbolo ø', notas('Bø', 'concerto'), ['B', 'D', 'F', 'A']);
igual('C°: C Eb Gb e Lá (no lugar de Si dobrado bemol)', notas('C°', 'concerto'), ['C', 'Eb', 'Gb', 'A']);
igual('Cdim igual a C°', notas('Cdim', 'concerto'), notas('C°', 'concerto'));
igual('G°7 no alto: E G Bb Db', notas('G°7', 'alto'), ['E', 'G', 'Bb', 'Db']);
igual('C7sus4: C F G Bb (4ª no lugar da 3ª)', notas('C7sus4', 'concerto'), ['C', 'F', 'G', 'Bb']);
igual('C6: C E G A (6ª no lugar da 7ª)', notas('C6', 'concerto'), ['C', 'E', 'G', 'A']);
igual('tríade C: só 3 notas', notas('C', 'concerto'), ['C', 'E', 'G']);
igual('Am: A C E', notas('Am', 'concerto'), ['A', 'C', 'E']);
igual('E7 no alto (tom de sustenido): C# E# G# B', notas('E7', 'alto'), ['C#', 'E#', 'G#', 'B']);
igual('Abm7 no alto: F Ab C Eb', notas('Abm7', 'alto'), ['F', 'Ab', 'C', 'Eb']);
igual('C7(#9) mantém o acorde básico: C E G Bb', notas('C7(#9)', 'concerto'), ['C', 'E', 'G', 'Bb']);

// ---------- Nenhum nome com "#" num contexto de bemóis ----------
const bemois = ['F7', 'Bb7M', 'Eb7', 'Ab7M', 'Db7', 'Gm7', 'Cm7', 'Fm7'];
bemois.forEach(s => ['concerto', 'tenor'].forEach(inst => {
  const r = A.notasAlvo(s, inst);
  total++;
  if ([r.cifra, ...r.notas.map(n => n.nota)].some(n => n.includes('#'))) { falhas++; console.log('✘ sustenido em contexto de bemóis: ' + s + ' ' + inst + ' → ' + r.cifra + ' ' + r.notas.map(n => n.nota)); }
}));

// ---------- 3ª e 7ª marcadas como guia ----------
igual('guide tones de G7', A.notasAlvo('G7', 'concerto').notas.filter(n => n.guia).map(n => n.nota), ['B', 'F']);
igual('nome em português', A.notasAlvo('Bb7', 'concerto').notas.map(n => n.pt), ['Si♭', 'Ré', 'Fá', 'Lá♭']);
igual('acorde que não existe', A.notasAlvo('X9', 'alto'), null);

console.log(falhas ? `\n${falhas} de ${total} testes falharam.` : `notas-alvo: ${total} testes ok`);
process.exit(falhas ? 1 : 0);
