/* Notas-alvo: as notas do acorde (fundamental, 3ª, 5ª, 7ª) com a grafia certa,
   transpostas para o instrumento. Puro, sem tela: roda no navegador e no Node (testes).

   Transposição pelo INTERVALO do instrumento, preservando a grafia da cifra:
     alto     = sexta maior acima  (+9 semitons, letra +5)
     tenor    = nona maior acima   (+14 semitons, letra +1; mesmos nomes do soprano)
     soprano  = segunda maior acima (+2 semitons, letra +1)
     concerto = som real
   As notas do acorde são escritas contando as letras a partir da fundamental
   (3ª = 2 letras acima, 5ª = 4, 7ª = 6), então Bb7 dá Bb–D–F–Ab, nunca G#. */
(function (root) {
  'use strict';
  var M = (typeof module !== 'undefined' && module.exports) ? require('./music.js') : root.Music;

  var LETRAS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
  var NAT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  var PT = { C: 'Dó', D: 'Ré', E: 'Mi', F: 'Fá', G: 'Sol', A: 'Lá', B: 'Si' };
  var INSTRUMENTOS = {
    alto: { nome: 'Sax alto', semitons: 9, letras: 5 },
    tenor: { nome: 'Sax tenor', semitons: 14, letras: 1 },
    soprano: { nome: 'Sax soprano', semitons: 2, letras: 1 },
    concerto: { nome: 'Tom de concerto', semitons: 0, letras: 0 }
  };

  // Nota escrita a partir de uma letra e de uma altura (0–11). Dobrados viram a nota mais simples.
  function soletrar(letra, pc) {
    var dif = ((pc - NAT[letra]) % 12 + 18) % 12 - 6; // -6..5
    if (dif >= -1 && dif <= 1) return letra + (dif === 1 ? '#' : dif === -1 ? 'b' : '');
    // dobrado sustenido/bemol (ex.: Bbb no diminuto): usa a nota mais simples com o mesmo som
    for (var i = 0; i < 7; i++) {
      var d = ((pc - NAT[LETRAS[i]]) % 12 + 18) % 12 - 6;
      if (d === 0) return LETRAS[i];
    }
    for (var j = 0; j < 7; j++) {
      var e = ((pc - NAT[LETRAS[j]]) % 12 + 18) % 12 - 6;
      if (e === (dif > 0 ? 1 : -1)) return LETRAS[j] + (e === 1 ? '#' : 'b');
    }
    return letra;
  }
  function pcDe(nome) { return (NAT[nome[0]] + (nome[1] === '#' ? 1 : nome[1] === 'b' ? -1 : 0) + 12) % 12; }

  // Transpõe o nome de uma nota pelo intervalo do instrumento, preservando a grafia
  function transporNota(nome, inst) {
    var t = INSTRUMENTOS[inst] || INSTRUMENTOS.concerto;
    if (!t.semitons) return nome;
    var letra = LETRAS[(LETRAS.indexOf(nome[0]) + t.letras) % 7];
    return soletrar(letra, (pcDe(nome) + t.semitons) % 12);
  }

  // Transpõe a cifra inteira (fundamental e baixo), mantendo o resto do símbolo (m7, 7M, °, dim…)
  function transporCifra(sym, inst) {
    return String(sym)
      .replace(/^([A-G][#b]?)/, function (_, r) { return transporNota(r, inst); })
      .replace(/\/([A-G][#b]?)$/, function (_, b) { return '/' + transporNota(b, inst); });
  }

  // As notas-alvo do acorde já no instrumento: [{ grau, nota, pt, guia }]
  function notasAlvo(sym, inst) {
    var ch = M.parseChord(sym);
    if (!ch) return null;
    var raiz = transporNota(/^([A-G][#b]?)/.exec(String(sym).trim())[1], inst);
    var li = LETRAS.indexOf(raiz[0]), rpc = pcDe(raiz);
    var nota = function (passoLetra, semitons) { return soletrar(LETRAS[(li + passoLetra) % 7], (rpc + semitons) % 12); };
    var out = [{ grau: 'F', nome: 'Fundamental', nota: raiz, guia: false }];
    var terca = ch.third === 5 ? { grau: '4', nome: '4ª', passo: 3 } : ch.third === 2 ? { grau: '2', nome: '2ª', passo: 1 } : { grau: '3', nome: '3ª', passo: 2 };
    out.push({ grau: terca.grau, nome: terca.nome, nota: nota(terca.passo, ch.third), guia: true });
    out.push({ grau: '5', nome: '5ª', nota: nota(4, ch.fifth), guia: false });
    if (ch.seventh !== null) out.push({ grau: '7', nome: '7ª', nota: nota(6, ch.seventh), guia: true });
    else if (ch.sixth) out.push({ grau: '6', nome: '6ª', nota: nota(5, 9), guia: true });
    out.forEach(function (n) { n.pt = PT[n.nota[0]] + (n.nota[1] === '#' ? '♯' : n.nota[1] === 'b' ? '♭' : ''); n.letra = n.nota.replace('#', '♯').replace(/^([A-G])b/, '$1♭'); });
    return { cifra: transporCifra(sym, inst), notas: out };
  }

  var api = { notasAlvo: notasAlvo, transporNota: transporNota, transporCifra: transporCifra, INSTRUMENTOS: INSTRUMENTOS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NotasAlvo = api;
})(typeof window !== 'undefined' ? window : this);
