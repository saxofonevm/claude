/* Naipe Rit — interface e sequenciador. */
(function () {
  'use strict';
  var M = window.Music, E = window.Engine;
  var $ = function (id) { return document.getElementById(id); };
  var KEY = 'naiperit.v1';
  // Par de cores de cada ritmo e cor de cada família de instrumentos.
  var CORES = {
    samba: ['#ffd23f', '#3ddc97'], bossa: ['#2ec4f1', '#a78bfa'], choro: ['#ff9a3c', '#ffd23f'],
    baiao: ['#ff9a3c', '#ff5c8a'], xote: ['#3ddc97', '#ffd23f'], frevo: ['#ff5c8a', '#ffd23f'],
    maracatu: ['#ff5c8a', '#a78bfa'], ijexa: ['#ffd23f', '#ff9a3c'], afro: ['#3ddc97', '#2ec4f1'],
    swing: ['#a78bfa', '#2ec4f1'], valsa: ['#a78bfa', '#ff5c8a'], funk: ['#ff5c8a', '#ff9a3c'],
    pop: ['#2ec4f1', '#3ddc97'], reggae: ['#3ddc97', '#ffd23f'], balada: ['#2ec4f1', '#ff5c8a'],
    partido: ['#ffd23f', '#ff5c8a'], maxixe: ['#ff9a3c', '#3ddc97'], shuffle: ['#2ec4f1', '#ff9a3c'],
    ballad: ['#a78bfa', '#3ddc97'], bolero: ['#ff5c8a', '#ffd23f'], latin: ['#ff9a3c', '#a78bfa'],
    salsa: ['#ff5c8a', '#3ddc97'], cumbia: ['#3ddc97', '#ff9a3c'], gospel: ['#ffd23f', '#a78bfa'],
    metro: ['#a78bfa', '#2ec4f1']
  };
  // Timbres gravados disponíveis para cada função da harmonia: [arquivo, nome].
  var TIMBRES = {
    bass: [['bassA', 'Baixo acústico'], ['bassE', 'Baixo elétrico'], ['bassP', 'Baixo com palheta'], ['bassF', 'Baixo fretless']],
    gtr: [['nylon', 'Violão de nylon'], ['steel', 'Violão de aço'], ['clean', 'Guitarra limpa'], ['jazzg', 'Guitarra de jazz']],
    keys: [['piano', 'Piano de cauda'], ['ep', 'Piano elétrico'], ['ep2', 'Piano elétrico digital'], ['organ', 'Órgão']],
    acc: [['acc', 'Sanfona'], ['band', 'Bandoneon'], ['harm', 'Harmônio']]
  };
  var PAPEL = { bass: 'Baixo', gtr: 'Violão / Guitarra', keys: 'Teclado', acc: 'Sanfona' };
  // Timbre inicial por família de ritmo.
  var KITS = {
    br: { bass: 'bassA', keys: 'piano', gtr: 'nylon', acc: 'acc' },
    jazz: { bass: 'bassA', keys: 'piano', gtr: 'jazzg' },
    pop: { bass: 'bassE', keys: 'ep', gtr: 'clean' },
    gospel: { bass: 'bassE', keys: 'organ', gtr: 'clean' }
  };
  var KIT_DE = { swing: 'jazz', valsa: 'jazz', metro: 'jazz', funk: 'pop', pop: 'pop', reggae: 'pop', balada: 'pop',
    ballad: 'jazz', latin: 'jazz', salsa: 'jazz', shuffle: 'pop', gospel: 'gospel' };
  var COM_SANFONA = { baiao: 1, xote: 1, frevo: 1, cumbia: 1 };
  var GRUPO = { 'Percussão': '#ff5c8a', 'Bateria': '#2ec4f1', 'Harmonia': '#ffd23f', 'Metrônomo': '#a78bfa' };

  /* ---------- Estado ---------- */
  var S = {
    rhythmId: 'samba', songId: 'p-samba', bpm: 96, transpose: 0, countIn: true, ramp: 0, fill: 4, sax: null, tons: 0,
    timbre: {}, // timbre[família][função] = timbre escolhido
    mix: {},    // mix[ritmo][canal] = { v: volume, m: mudo }
    edits: {},  // edits[ritmo][canal] = padrão alterado
    songs: [],  // progressões criadas ou alteradas: { id, title, text }
    fat: { on: false, alvo: 100, inicial: 80, passo: 2, voltas: 2 }, // Fatiar: sobe o andamento aos poucos até o alvo
    alvos: { inst: null, guia: false } // Notas-alvo: instrumento e "só guide tones"
  };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && typeof saved === 'object') Object.keys(S).forEach(function (k) { if (k in saved) S[k] = saved[k]; });
    S.fat = Object.assign({ on: false, alvo: 100, inicial: 80, passo: 2, voltas: 2 }, S.fat || {});
    S.alvos = Object.assign({ inst: null, guia: false }, S.alvos || {});
  } catch (e) { /* sem armazenamento: segue com o padrão */ }
  /* O Rit é independente: não lê nada de outro app. Quem o abre informa tudo pelo
     endereço (veja "Abrir já configurado" no README): sax, ritmo, cifra, acesso etc. */
  var Q = {};
  try { new URLSearchParams(location.search).forEach(function (v, k) { Q[k] = v; }); } catch (e) { /* navegador antigo */ }
  var ACESSO = { completo: Q.acesso !== 'gratis' };
  if (S.sax === null) S.sax = '';
  var GRATIS = { samba: 1, bossa: 1, swing: 1, metro: 1 };
  function liberado(ritmoId) { return ACESSO.completo || !!GRATIS[ritmoId]; }
  function musicaLiberada(id) { return ACESSO.completo || id.indexOf('m-') !== 0; }
  if (!liberado(S.rhythmId)) S.rhythmId = 'samba';
  if (!musicaLiberada(S.songId)) S.songId = 'p-samba';
  var SAX = { '': 0, Mib: 9, Sib: 2 }; // semitons acima do som real em que o sax lê

  /* Abertura já configurada pelo endereço (usada pelos exercícios do Naipe; veja o README):
     index.html?ritmo=bossa&bpm=120&sax=Mib&prog=p-251
     index.html?ritmo=swing&cifra=|%20Dm7%20|%20G7%20|&titulo=II-V-I  (cifra em som real) */
  var LINK = !!(Q.ritmo || Q.cifra || Q.prog);
  if (Q.ritmo && M.RHYTHMS.some(function (r) { return r.id === Q.ritmo; })) S.rhythmId = Q.ritmo;
  if (Q.bpm && +Q.bpm > 0) S.bpm = Math.max(40, Math.min(260, Math.round(+Q.bpm)));
  if ('sax' in Q && Q.sax in SAX) S.sax = Q.sax;
  if (Q.prog && M.PRESETS.some(function (p) { return p.id === Q.prog; })) S.songId = Q.prog;
  if (Q.cifra) {
    var doLink = { id: 'x-exercicio', title: Q.titulo || 'Exercício do Naipe', text: Q.cifra };
    S.songs = S.songs.filter(function (s) { return s.id !== doLink.id; }).concat([doLink]);
    S.songId = doLink.id;
  }
  if (LINK) S.transpose = 0;
  // Fatiar pelo endereço: ?fatiar=1&alvo=120&inicial=100&passo=2&voltas=2 (começa no andamento inicial)
  if (Q.fatiar === '1') {
    var num = function (v, a, b, d) { var n = Math.round(+v); return n >= a && n <= b ? n : d; };
    S.fat.on = true;
    S.fat.alvo = num(Q.alvo, 40, 260, S.fat.alvo);
    S.fat.inicial = Math.min(num(Q.inicial, 40, 260, S.fat.alvo - 20), S.fat.alvo);
    S.fat.passo = num(Q.passo, 1, 5, S.fat.passo);
    S.fat.voltas = num(Q.voltas, 1, 8, S.fat.voltas);
    S.bpm = S.fat.inicial;
  }
  // a versão grátis vale também para o que veio pelo endereço
  if (!liberado(S.rhythmId)) S.rhythmId = 'samba';
  if (!musicaLiberada(S.songId)) S.songId = 'p-samba';

  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* idem */ } }

  function rhythm() {
    return M.RHYTHMS.filter(function (r) { return r.id === S.rhythmId; })[0] || M.RHYTHMS[0];
  }
  function allSongs() {
    var over = {};
    S.songs.forEach(function (s) { over[s.id] = s; });
    var list = M.PRESETS.map(function (p) { return over[p.id] || p; });
    S.songs.forEach(function (s) { if (!/^[pm]-/.test(s.id)) list.push(s); });
    return list;
  }
  function song() {
    var l = allSongs();
    return l.filter(function (s) { return s.id === S.songId; })[0] || l[0];
  }

  /* Canais do ritmo atual: instrumentos + baixo + acordes. */
  function channels() {
    var r = rhythm(), ed = S.edits[r.id] || {};
    var list = r.tracks.map(function (t, i) {
      return { id: 't' + i, name: t.name, group: t.group, voice: t.voice, pat: ed['t' + i] || t.pat,
        base: t.pat, v: t.v || 0.8, off: !!t.off, cycle: '-xXo' };
    });
    var tipo = KIT_DE[r.id] || 'br', kit = KITS[tipo], esc = S.timbre[tipo] || {};
    var harm = function (papel, extra) {
      var inst = esc[papel] || kit[papel];
      var achado = TIMBRES[papel].filter(function (t) { return t[0] === inst; })[0] || TIMBRES[papel][0];
      var c = { id: papel, papel: papel, tipo: tipo, inst: achado[0], name: PAPEL[papel], group: 'Harmonia', h: true };
      Object.keys(extra).forEach(function (k) { c[k] = extra[k]; });
      E.load(c.inst);
      list.push(c);
    };
    harm('bass', { pat: ed.bass || r.bass, base: r.bass, v: 0.8, cycle: '-r58N37aw' });
    // A linha "Acordes" guarda a rítmica; quem toca são os instrumentos abaixo dela.
    list.push({ id: 'comp', name: 'Acordes', group: 'Harmonia', pat: ed.comp || r.comp, base: r.comp, v: 0.7, cycle: '-xXn', h: true, semMixer: true });
    harm('gtr', { v: 0.7, off: tipo === 'jazz', semGrade: true });
    harm('keys', { v: 0.7, off: tipo === 'br', semGrade: true });
    if (tipo === 'br') harm('acc', { v: 0.6, off: !COM_SANFONA[r.id], semGrade: true, longo: true });
    return list;
  }
  function mixOf(c) {
    var m = (S.mix[S.rhythmId] || {})[c.id];
    return m || { v: c.v, m: !!c.off };
  }
  function setMix(c, patch) {
    var cur = mixOf(c), m = S.mix[S.rhythmId] || (S.mix[S.rhythmId] = {});
    m[c.id] = { v: 'v' in patch ? patch.v : cur.v, m: 'm' in patch ? patch.m : cur.m };
    applyVolumes();
    save();
  }
  function applyVolumes() {
    CH.forEach(function (c) { var m = mixOf(c); E.setVol(c.id, m.m ? 0 : m.v); });
  }

  var CH = [], CHART = { rows: [], bars: [] }, TL = [], ORDER = [];
  var startBar = 0;
  var loopOn = false, loopSel = [];  // trecho em repetição: índices de compasso da cifra
  function loopPos() {
    if (!loopOn || !loopSel.length) return null;
    var a = ORDER.indexOf(loopSel[0]), b = ORDER.indexOf(loopSel[loopSel.length - 1]);
    if (a < 0 || b < 0) return null;
    return { lo: Math.min(a, b), hi: Math.max(a, b) };
  }

  function rebuild() {
    CH = channels();
    CHART = M.parseChart(song().text);
    ORDER = M.playOrder(CHART.bars);
    TL = M.buildTimeline(ORDER.map(function (i) { return CHART.bars[i]; }), rhythm().beats, S.transpose);
    if (startBar >= CHART.bars.length) startBar = 0;
    loopSel = loopSel.filter(function (i) { return i < CHART.bars.length; });
  }

  /* ---------- Sequenciador ---------- */
  var P = null, timer = null, queue = [], raf = 0, wake = null;

  function stepDur() { return 60 / S.bpm / rhythm().spb; }

  function play(fromBar, noCount) {
    if (window.RitLevadas) window.RitLevadas.parar(); // a gravação para quando a banda sintetizada toca
    try { if (window.parent !== window) window.parent.postMessage({ naipeRit: 'tocar' }, location.origin); } catch (e) { /* fora do Naipe */ }
    E.init();
    E.resume();
    applyVolumes();
    stop(true);
    var r = rhythm();
    var lp = loopPos();
    FT.volta = 0;
    P = { bar: lp ? lp.lo : Math.max(0, ORDER.indexOf(fromBar || 0)), step: 0, count: (S.countIn && !noCount) ? r.beats * r.spb : 0, t: E.now() + 0.08 };
    timer = setInterval(tick, 25);
    tick();
    raf = requestAnimationFrame(draw);
    renderFat();
    $('play').classList.add('on');
    $('play').setAttribute('aria-label', 'Parar');
    $('play-icon').setAttribute('d', 'M6 5h12v14H6z');
    if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (w) { wake = w; }, function () {});
  }

  function stop(silent) {
    clearInterval(timer);
    timer = null;
    cancelAnimationFrame(raf);
    queue = [];
    P = null;
    if (wake) { wake.release().catch(function () {}); wake = null; }
    if (silent) return;
    renderFat();
    $('play').classList.remove('on');
    $('play').setAttribute('aria-label', 'Tocar');
    $('play-icon').setAttribute('d', 'M7 4l14 8-14 8z');
    mark(-1, -1, -1);
  }

  function tick() {
    while (P && P.t < E.now() + 0.12) {
      schedule(P.t);
      P.t += stepDur();
    }
  }

  function nextHit(pat, idx, max) {
    for (var d = 1; d < max; d++) if (pat[(idx + d) % pat.length] !== '-') return d;
    return max;
  }

  function schedule(t) {
    var r = rhythm(), spbar = r.beats * r.spb, sd = stepDur();
    if (P.count > 0) {
      var done = spbar - P.count;
      if (done % r.spb === 0) {
        E.hit(done === 0 ? 'clickH' : 'clickL', 'click', t, 1);
        queue.push({ t: t, bar: -1, step: -1, beat: done / r.spb });
      }
      P.count--;
      return;
    }
    var n = TL.length;
    if (!n) return;
    var bar = P.bar % n, step = P.step, beat = Math.floor(step / r.spb);
    var idx = (bar % r.bars) * spbar + step;
    var cur = TL[bar][beat];
    var nxt = beat + 1 < r.beats ? TL[bar][beat + 1] : TL[(bar + 1) % n][0];

    // Virada: no último tempo do último compasso de cada grupo, a percussão dá lugar a um rufo.
    var fill = r.fill && S.fill > 0 && (bar + 1) % S.fill === 0 && beat === r.beats - 1 &&
      CH.some(function (c) { return !c.h && !mixOf(c).m; });
    if (fill) E.hit(r.fill, 'fill', t, 0.45 + 0.55 * ((step % r.spb) + 1) / r.spb);

    CH.forEach(function (c) {
      var ch = c.pat && c.pat[idx];
      if (!ch || ch === '-' || mixOf(c).m) return;
      if (!c.h) {
        if (fill) return;
        E.hit(c.voice, c.id, t, ch === 'X' ? 1 : ch === 'o' ? 0.3 : 0.7);
      } else if (c.id === 'bass') {
        var midi = bassNote(ch, cur, nxt, beat, bar);
        if (midi !== null) {
          var bd = nextHit(c.pat, idx, spbar) * sd * 0.92;
          if (!E.note(c.inst, midi, t, bd, 'bass', 0.85)) E.bass(midi, t, bd);
        }
      } else {
        var chord = ch === 'n' ? nxt.ch : cur.ch;
        if (!chord) return;
        var notas = M.voicing(chord), ate = nextHit(c.pat, idx, spbar) * sd, sint = false;
        CH.forEach(function (k) {
          if (!k.semGrade || mixOf(k).m) return;
          var dur = ch === 'X' ? Math.min(2.5, ate) : k.longo ? Math.min(0.6, ate * 0.85) : 0.3;
          notas.forEach(function (n) { if (!E.note(k.inst, n, t, dur, k.id, 0.32)) sint = true; });
        });
        if (sint) E.chord(notas, t, ch === 'X' ? Math.min(2.5, ate) : 0.24);
      }
    });
    queue.push({ t: t, bar: ORDER[bar], step: idx, beat: beat, tl: bar });

    P.step++;
    if (P.step >= spbar) {
      P.step = 0;
      P.bar++;
      var lp = loopPos();
      if (P.bar >= n || (lp && P.bar > lp.hi)) {
        P.bar = lp ? lp.lo : 0;
        if (S.fat.on) fatiarVolta();
        else if (S.ramp > 0) setBpm(S.bpm + S.ramp);
        if (S.tons) {
          // Nova volta em outro tom; a cifra é redesenhada quando o som chegar lá.
          S.transpose = ((S.transpose + S.tons + 17) % 12) - 5;
          TL = M.buildTimeline(ORDER.map(function (i) { return CHART.bars[i]; }), r.beats, S.transpose);
          queue.push({ t: t + sd, redraw: true });
          save();
        }
      }
    }
  }

  function bassNote(ch, cur, nxt, beat, bar) {
    var c = cur.ch;
    if (ch === 'N' || ch === 'a') {
      if (!nxt.ch) return null;
      return M.bassMidi(nxt.ch.bassPc) - (ch === 'a' ? 1 : 0);
    }
    if (!c) return null;
    var low = M.bassMidi(c.rootPc);
    var fit = function (m) { return m > 46 ? m - 12 : m; };
    if (ch === 'w') {
      if (cur.start || beat === 0) return M.bassMidi(c.bassPc);
      if (nxt.start && nxt.ch) return M.bassMidi(nxt.ch.bassPc) + (bar % 2 ? 1 : -1);
      var tones = [c.third, c.fifth, c.seventh !== null ? c.seventh : (c.sixth ? 9 : 12)];
      return fit(low + tones[(beat + bar) % 3]);
    }
    switch (ch) {
      case 'r': return M.bassMidi(c.bassPc);
      case '3': return fit(low + c.third);
      case '5': return fit(low + c.fifth);
      case '7': return fit(low + (c.seventh !== null ? c.seventh : c.sixth ? 9 : 12));
      case '8': return low + 12;
    }
    return null;
  }

  /* ---------- Indicadores visuais em sincronia com o áudio ---------- */
  var barEls = [], cellCols = [], beatEls = [], shown = { bar: -2, step: -2, beat: -2 };

  function draw() {
    var now = E.now(), ev = null;
    while (queue.length && queue[0].t <= now) {
      var e = queue.shift();
      if (e.redraw) { renderChart(); renderTranspose(); } else ev = e;
    }
    if (ev) { mark(ev.bar, ev.step, ev.beat); if (ev.tl !== undefined) { AL.tl = ev.tl; AL.beat = ev.beat; renderAlvos(ev.tl, ev.beat); } }
    raf = requestAnimationFrame(draw);
  }

  function mark(bar, step, beat) {
    if (bar !== shown.bar) {
      if (barEls[shown.bar]) barEls[shown.bar].classList.remove('now');
      if (barEls[bar]) {
        barEls[bar].classList.add('now');
      }
    }
    if (step !== shown.step) {
      (cellCols[shown.step] || []).forEach(function (el) { el.classList.remove('now'); });
      (cellCols[step] || []).forEach(function (el) { el.classList.add('now'); });
    }
    if (beat !== shown.beat) beatEls.forEach(function (el, i) { el.classList.toggle('on', i === beat); });
    shown = { bar: bar, step: step, beat: beat };
  }

  /* ---------- Desenho ---------- */
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function chordEl(tok) {
    if (tok === '%') return el('span', 'ch rep', '%');
    var n = S.transpose + SAX[S.sax || ''];
    var sym = M.transposeSymKey(tok, n, M.prefersSharps(song().text, n));
    var span = el('span', 'ch' + (M.parseChord(sym) ? '' : ' bad'));
    var m = /^([A-G][#b]?)(.*)$/.exec(sym);
    if (!m) { span.textContent = sym; return span; }
    var pretty = function (s) { return s.replace(/b/g, '♭').replace(/#/g, '♯'); };
    span.appendChild(document.createTextNode(pretty(m[1])));
    if (m[2]) span.appendChild(el('small', '', m[2].replace(/([b#])(?=\d)/g, pretty).replace(/\/([A-G])([b#]?)/, function (_, n, a) { return '/' + n + pretty(a); })));
    return span;
  }

  function renderChart() {
    var s = song(), r = rhythm(), box = $('chart'), lp = loopPos(), noLoop = {};
    if (lp) for (var k = lp.lo; k <= lp.hi; k++) noLoop[ORDER[k]] = true;
    box.textContent = '';
    barEls = [];
    CHART.rows.forEach(function (row) {
      for (var i = 0; i < row.bars.length; i += 4) {
        var line = el('div', 'row');
        line.appendChild(i === 0 && row.label ? el('span', 'row-label', row.label) : el('span'));
        row.bars.slice(i, i + 4).forEach(function (bar) {
          var b = el('button', 'bar' + (bar.index === startBar && startBar > 0 ? ' start' : '') + (bar.chords.length > 1 ? ' multi' : ''));
          b.type = 'button';
          b.setAttribute('aria-label', 'Compasso ' + (bar.index + 1));
          if (bar.repStart) b.classList.add('rs');
          if (bar.repEnd) b.classList.add('re');
          if (bar.ending) b.appendChild(el('span', 'house', bar.ending + '.'));
          bar.chords.slice(0, r.beats).forEach(function (t) { b.appendChild(chordEl(t)); });
          if (noLoop[bar.index]) b.classList.add('loop');
          b.addEventListener('click', function () {
            if (loopOn) {
              loopSel = loopSel.length === 1 && loopSel[0] !== bar.index ? [loopSel[0], bar.index] : [bar.index];
              renderLoop();
              if (P) play(0, true); else renderChart();
              return;
            }
            startBar = bar.index;
            if (P) play(startBar, true);
            else renderChart();
          });
          barEls[bar.index] = b;
          line.appendChild(b);
        });
        box.appendChild(line);
      }
    });
    if (!CHART.bars.length) box.appendChild(el('p', 'hint', 'Progressão vazia. Toque em Editar para escrever os acordes.'));
    shown.bar = -2;
  }

  function renderMixer() {
    var box = $('mixer'), group = null;
    box.textContent = '';
    CH.forEach(function (c) {
      if (c.semMixer) return;
      if (c.group !== group) { group = c.group; var h = el('h3', 'group', group); h.style.setProperty('--g', GRUPO[group]); box.appendChild(h); }
      var m = mixOf(c), strip = el('div', 'strip');
      strip.style.setProperty('--g', GRUPO[c.group]);
      var btn = el('button', 'mute');
      btn.type = 'button';
      btn.setAttribute('aria-pressed', String(!m.m));
      btn.title = 'Ligar ou silenciar ' + c.name;
      btn.appendChild(el('span', '', c.name));
      btn.addEventListener('click', function () {
        var on = btn.getAttribute('aria-pressed') === 'true';
        btn.setAttribute('aria-pressed', String(!on));
        setMix(c, { m: on });
      });
      var vol = el('input');
      vol.type = 'range'; vol.min = 0; vol.max = 1; vol.step = 0.05; vol.value = m.v;
      vol.id = 'vol-' + S.rhythmId + '-' + c.id;
      vol.setAttribute('aria-label', 'Volume de ' + c.name);
      vol.addEventListener('input', function () { setMix(c, { v: +vol.value }); });
      strip.appendChild(btn);
      strip.appendChild(vol);
      if (c.papel) {
        var sel = el('select', 'timbre');
        sel.id = 'timbre-' + c.tipo + '-' + c.papel;
        sel.setAttribute('aria-label', 'Timbre de ' + c.name);
        TIMBRES[c.papel].forEach(function (t) { var o = el('option', '', t[1]); o.value = t[0]; sel.appendChild(o); });
        sel.value = c.inst;
        sel.addEventListener('change', function () {
          (S.timbre[c.tipo] || (S.timbre[c.tipo] = {}))[c.papel] = sel.value;
          rebuild();
          renderMixer();
          renderGrid();
          save();
        });
        strip.classList.add('com-timbre');
        strip.appendChild(sel);
      }
      box.appendChild(strip);
    });
  }

  function renderGrid() {
    var r = rhythm(), len = r.beats * r.spb * r.bars, spbar = r.beats * r.spb, box = $('grid');
    box.textContent = '';
    box.style.gridTemplateColumns = 'auto repeat(' + len + ', 22px)';
    cellCols = [];
    CH.forEach(function (c) {
      if (c.semGrade) return;
      box.appendChild(el('span', 'g-name', c.name));
      for (var i = 0; i < len; i++) (function (i) {
        var cell = el('button', 'cell' + (c.h ? ' h' : '') + (i % spbar === 0 ? ' bar1' : i % r.spb === 0 ? ' beat' : ''));
        cell.type = 'button';
        cell.style.setProperty('--g', GRUPO[c.group]);
        var paint = function () {
          var v = c.pat[i];
          cell.dataset.v = v;
          cell.textContent = c.h && v !== '-' ? v : '';
          cell.setAttribute('aria-label', c.name + ', casa ' + (i + 1) + ': ' + (v === '-' ? 'pausa' : v));
        };
        paint();
        cell.addEventListener('click', function () {
          var next = c.cycle[(c.cycle.indexOf(c.pat[i]) + 1) % c.cycle.length];
          c.pat = c.pat.slice(0, i) + next + c.pat.slice(i + 1);
          (S.edits[r.id] || (S.edits[r.id] = {}))[c.id] = c.pat;
          save();
          paint();
        });
        (cellCols[i] || (cellCols[i] = [])).push(cell);
        box.appendChild(cell);
      })(i);
    });
    shown.step = -2;
  }

  function renderBeats() {
    var box = $('beats');
    box.textContent = '';
    beatEls = [];
    for (var i = 0; i < rhythm().beats; i++) { var d = el('i'); beatEls.push(d); box.appendChild(d); }
    shown.beat = -2;
  }

  function renderRhythms() {
    var box = $('rhythms'), r = rhythm(), cor = CORES[r.id] || CORES.metro;
    document.documentElement.style.setProperty('--c1', cor[0]);
    document.documentElement.style.setProperty('--c2', cor[1]);
    box.textContent = '';
    M.RHYTHMS.forEach(function (x) {
      var b = el('button', 'chip');
      b.appendChild(el('span', '', x.name));
      b.appendChild(el('small', '', x.sig));
      b.type = 'button';
      b.dataset.id = x.id;
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(x.id === r.id));
      b.style.setProperty('--c1', (CORES[x.id] || CORES.metro)[0]);
      b.style.setProperty('--c2', (CORES[x.id] || CORES.metro)[1]);
      if (!liberado(x.id)) b.classList.add('trancado');
      b.addEventListener('click', function () {
        if (!liberado(x.id)) { $('aviso').hidden = false; return; }
        if (S.rhythmId === x.id) return;
        S.rhythmId = x.id;
        setBpm(x.bpm);
        renderRhythms();
        refresh(true);
      });
      box.appendChild(b);
    });
  }

  function renderSelects() {
    var ss = $('song');
    renderRhythms();
    ss.textContent = '';
    var grupos = {};
    allSongs().forEach(function (s) {
      var g = s.id.indexOf('m-') === 0 ? 'Músicas' : s.id.indexOf('p-') === 0 ? 'Estudos' : 'Minhas progressões';
      if (!grupos[g]) { grupos[g] = el('optgroup'); grupos[g].label = g; ss.appendChild(grupos[g]); }
      var o = el('option', '', s.title);
      o.value = s.id;
      if (!musicaLiberada(s.id)) { o.disabled = true; o.textContent = s.title + ' (Naipe completo)'; }
      grupos[g].appendChild(o);
    });
    ss.value = song().id;
  }

  function renderLoop() {
    var lp = loopPos();
    $('loop').setAttribute('aria-pressed', String(loopOn));
    $('chart-hint').textContent = !loopOn ? 'Toque em um compasso para começar a partir dele.'
      : !lp ? 'Toque no primeiro compasso do trecho que quer repetir.'
      : loopSel.length === 1 ? 'Agora toque no último compasso do trecho. Um só compasso também vale.'
      : 'Repetindo ' + (lp.hi - lp.lo + 1) + ' compassos. Toque em outro compasso para marcar um novo trecho.';
  }

  function renderTranspose() {
    [].forEach.call(document.querySelectorAll('#sax button'), function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.sax === (S.sax || '')));
    });
    $('sax-nota').textContent = S.sax ? 'Cifra escrita para o sax em ' + S.sax + '. O acompanhamento soa no tom real.' : '';
    $('sax-nota').hidden = !S.sax;
    var n = S.transpose;
    $('tr-val').textContent = n === 0 ? 'Original' : (n > 0 ? '+' + n : '−' + (-n)) + ' st';
  }

  function setBpm(v) {
    S.bpm = Math.max(40, Math.min(260, Math.round(v)));
    $('bpm').value = S.bpm;
    $('bpm-val').textContent = S.bpm;
    save();
    renderFat();
  }

  /* ---------- Notas-alvo: o acorde atual, o próximo e as notas em que mirar (js/alvos.js) ---------- */
  var NA = window.NotasAlvo, AL = { tl: -1, beat: -1, sym: null };
  var INST_ROT = { alto: 'Alto', tenor: 'Tenor', soprano: 'Soprano', concerto: 'Concerto' };
  // Cifra com ♯ e ♭ de verdade (na fundamental e no baixo)
  function bonita(sym) { return String(sym).replace(/^([A-G])#/, '$1♯').replace(/^([A-G])b/, '$1♭').replace(/\/([A-G])#/, '/$1♯').replace(/\/([A-G])b/, '/$1♭'); }
  function instAlvos() { return S.alvos.inst || ({ Mib: 'alto', Sib: 'tenor' }[S.sax] || 'concerto'); }
  // O próximo acorde diferente a partir de (tl, beat), respeitando o trecho em repetição
  function proximoAcorde(tl, beat, atual) {
    var n = TL.length, lp = loopPos(), lo = lp ? lp.lo : 0, hi = lp ? lp.hi : n - 1, beats = rhythm().beats;
    var i = tl, b = beat, conta = 0;
    for (var g = 0; g < n * beats + beats; g++) {
      b++; conta++;
      if (b >= beats) { b = 0; i++; if (i > hi || i >= n) i = lo; }
      var c = TL[i] && TL[i][b];
      if (c && c.start && c.ch && (!atual || c.ch.sym !== atual.sym)) return { ch: c.ch, em: conta };
    }
    return null;
  }
  function renderAlvos(tl, beat, forcar) {
    var box = $('alvos');
    if (!box || box.hidden || !NA || !TL.length) return;
    if (tl === undefined || tl < 0) { var s0 = Math.max(0, ORDER.indexOf(startBar)); tl = s0; beat = 0; }
    var cel = TL[tl] && TL[tl][beat], ch = cel && cel.ch;
    var inst = instAlvos(), prox = proximoAcorde(tl, beat, ch);
    // próximo acorde: atualiza a contagem a cada tempo
    if (prox) { $('alv-prox').textContent = bonita(NA.transporCifra(prox.ch.sym, inst)); $('alv-em').textContent = prox.em === 1 ? 'no próximo tempo' : 'em ' + prox.em + ' tempos'; }
    else { $('alv-prox').textContent = '—'; $('alv-em').textContent = ''; }
    var chave = (ch ? ch.sym : '') + '|' + inst + '|' + S.alvos.guia;
    if (!forcar && chave === AL.sym) return;
    var trocou = AL.sym !== null && AL.sym.split('|')[0] !== (ch ? ch.sym : '');
    AL.sym = chave;
    var r = ch ? NA.notasAlvo(ch.sym, inst) : null;
    $('alv-cifra').textContent = r ? bonita(r.cifra) : '—';
    $('alv-cartoes').innerHTML = r ? r.notas.filter(function (n) { return !S.alvos.guia || n.guia; }).map(function (n) {
      return '<div class="alv-card' + (n.guia ? ' guia' : '') + '"><small>' + n.nome + '</small><strong>' + n.pt + '</strong><em>' + n.letra + '</em></div>';
    }).join('') : '';
    if (trocou) [$('alv-cifra'), $('alv-cartoes')].forEach(function (e) { e.classList.remove('troca'); void e.offsetWidth; e.classList.add('troca'); });
  }
  function renderAlvosControles() {
    var inst = instAlvos();
    [].forEach.call(document.querySelectorAll('#alvos [data-inst]'), function (b) { b.setAttribute('aria-pressed', String(b.dataset.inst === inst)); b.classList.toggle('on', b.dataset.inst === inst); });
    $('alv-guia').checked = S.alvos.guia;
    $('alv-abrir').classList.toggle('on', !$('alvos').hidden);
  }
  function abrirAlvos(sim) {
    $('alvos').hidden = !sim;
    document.body.classList.toggle('alvos-aberto', sim);
    $('alvos').style.bottom = (document.querySelector('.transport').offsetHeight) + 'px';
    renderAlvosControles();
    AL.sym = null;
    if (sim) renderAlvos(P ? AL.tl : -1, P ? AL.beat : 0, true);
  }

  /* ---------- Fatiar: a banda sobe o andamento por degraus até o alvo ----------
     O trecho é o de "Repetir trecho"; sem trecho marcado, cada volta é a música inteira. */
  var FT = { volta: 0, segurar: false };
  function fatiarVolta() {
    FT.volta++;
    avisarFatiar(); // completou uma volta neste andamento
    if (FT.volta >= S.fat.voltas && !FT.segurar && S.bpm < S.fat.alvo) {
      setBpm(Math.min(S.fat.alvo, S.bpm + S.fat.passo));
      FT.volta = 0;
    }
    renderFat();
  }
  function avisarFatiar() {
    try { if (window.parent !== window) window.parent.postMessage({ naipeRit: 'fatiou', bpm: S.bpm, alvo: S.fat.alvo }, location.origin); } catch (e) { /* fora do Naipe */ }
  }
  function fatiarReiniciar() { FT.volta = 0; FT.segurar = false; setBpm(S.fat.inicial); }
  function renderFat() {
    var box = $('fatiar');
    if (!box) return;
    $('fat-abrir').setAttribute('aria-pressed', String(S.fat.on));
    $('fat-abrir').classList.toggle('on', S.fat.on);
    $('fat-on').checked = S.fat.on;
    ['alvo', 'inicial', 'passo', 'voltas'].forEach(function (k) { var i = $('fat-' + k); if (document.activeElement !== i) i.value = S.fat[k]; });
    $('ramp').disabled = S.fat.on;
    var chegou = S.fat.on && S.bpm >= S.fat.alvo;
    // Faixa acima da barra de baixo: progresso do início ao alvo e os controles
    $('fat-faixa').hidden = !S.fat.on;
    document.body.classList.toggle('fat-ligado', S.fat.on);
    if (S.fat.on) {
      var faixa = Math.max(1, S.fat.alvo - S.fat.inicial);
      $('fat-barra').style.width = Math.max(0, Math.min(100, (S.bpm - S.fat.inicial) / faixa * 100)) + '%';
      $('fat-ini-txt').textContent = 'Início ' + S.fat.inicial;
      $('fat-alv-txt').textContent = 'Alvo ' + S.fat.alvo;
      var fs = $('fat-st');
      fs.classList.toggle('chegou', chegou);
      fs.textContent = chegou ? 'Chegou no andamento!' : FT.segurar ? 'Segurando em ' + S.bpm + ' BPM' : 'Subindo até ' + S.fat.alvo + ' BPM';
      $('fat-voltas-txt').textContent = P ? 'Volta ' + (FT.volta + 1) + (chegou || FT.segurar ? '' : ' de ' + S.fat.voltas) : '';
      $('fat-segurar').setAttribute('aria-pressed', String(FT.segurar));
      $('fat-segurar').textContent = FT.segurar ? 'Soltar' : 'Segurar aqui';
      $('fat-segurar').classList.toggle('on', FT.segurar);
    }
    var st = $('fat-status');
    st.classList.toggle('chegou', chegou);
    st.textContent = !S.fat.on ? 'Desligado: a banda toca no andamento escolhido.'
      : chegou ? 'Chegou no andamento! (' + S.bpm + ' BPM)'
      : S.bpm + ' BPM → alvo ' + S.fat.alvo + ' · volta ' + (FT.volta + 1) + ' de ' + S.fat.voltas + (FT.segurar ? ' · segurando' : '');
  }

  function refresh(restart) {
    setTimeout(function () { if ($('alvos') && !$('alvos').hidden && !P) { AL.sym = null; renderAlvos(-1, 0, true); } }, 0);
    rebuild();
    renderChart();
    renderMixer();
    renderGrid();
    renderBeats();
    renderTranspose();
    if (E.now()) applyVolumes();
    if (restart && P) play(0, true);
    save();
  }

  /* ---------- Eventos ---------- */
  $('play').addEventListener('click', function () { if (P) stop(); else play(startBar); });
  document.addEventListener('keydown', function (e) {
    if (e.code !== 'Space' || /INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName) || $('editor').open) return;
    e.preventDefault();
    $('play').click();
  });

  $('song').addEventListener('change', function () {
    S.songId = this.value;
    startBar = 0;
    loopSel = [];
    renderLoop();
    refresh(true);
  });
  function transposeBy(d) {
    S.transpose = Math.max(-11, Math.min(11, S.transpose + d));
    rebuild();
    renderChart();
    renderTranspose();
    save();
  }
  $('tr-down').addEventListener('click', function () { transposeBy(-1); });
  $('tr-up').addEventListener('click', function () { transposeBy(1); });

  $('bpm').addEventListener('input', function () { setBpm(+this.value); });
  $('bpm-down').addEventListener('click', function () { setBpm(S.bpm - 1); });
  $('bpm-up').addEventListener('click', function () { setBpm(S.bpm + 1); });
  var taps = [];
  $('tap').addEventListener('click', function () {
    var now = performance.now();
    if (taps.length && now - taps[taps.length - 1] > 2000) taps = [];
    taps.push(now);
    if (taps.length > 5) taps.shift();
    if (taps.length >= 2) setBpm(60000 / ((taps[taps.length - 1] - taps[0]) / (taps.length - 1)));
  });
  $('sax').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    S.sax = b.dataset.sax;
    renderChart();
    renderTranspose();
    save();
    if (window.RitLevadas) window.RitLevadas.redesenhar();
  });
  $('tons').addEventListener('change', function () { S.tons = +this.value; save(); });
  $('loop').addEventListener('click', function () {
    loopOn = !loopOn;
    loopSel = [];
    renderLoop();
    renderChart();
  });
  $('countin').addEventListener('change', function () { S.countIn = this.checked; save(); });
  $('alv-abrir').addEventListener('click', function () { abrirAlvos($('alvos').hidden); });
  $('alv-fechar').addEventListener('click', function () { gravarAlvos(false); abrirAlvos(false); });
  [].forEach.call(document.querySelectorAll('#alvos [data-inst]'), function (b) {
    b.addEventListener('click', function () { S.alvos.inst = b.dataset.inst; save(); renderAlvosControles(); renderAlvos(P ? AL.tl : -1, P ? AL.beat : 0, true); });
  });
  // Modo gravação: só o acorde, os cartões e o próximo; toque na tela toca ou pausa
  function gravarAlvos(sim) {
    document.body.classList.toggle('alv-gravando', sim);
    try {
      if (sim && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
      if (!sim && document.fullscreenElement) document.exitFullscreen().catch(function () {});
    } catch (e) { /* iPhone: fica só a tela limpa */ }
    var d = $('alv-grav-dica'); d.classList.add('visivel'); clearTimeout(gravarAlvos.t); gravarAlvos.t = setTimeout(function () { d.classList.remove('visivel'); }, 2500);
  }
  $('alv-gravar').addEventListener('click', function (ev) { ev.stopPropagation(); gravarAlvos(true); });
  $('alv-sair-grav').addEventListener('click', function (ev) { ev.stopPropagation(); gravarAlvos(false); });
  $('alvos').addEventListener('click', function (ev) {
    if (!document.body.classList.contains('alv-gravando') || ev.target.closest('#alv-sair-grav')) return;
    if (P) stop(); else play(startBar);
  });
  $('alv-guia').addEventListener('change', function () { S.alvos.guia = this.checked; save(); renderAlvos(P ? AL.tl : -1, P ? AL.beat : 0, true); });
  $('fat-abrir').addEventListener('click', function () {
    var b = $('fatiar'); b.hidden = !b.hidden;
    b.style.bottom = (document.querySelector('.transport').offsetHeight + 10) + 'px'; // logo acima da barra de baixo
    renderFat();
  });
  $('fat-fechar').addEventListener('click', function () { $('fatiar').hidden = true; });
  $('fat-segurar').addEventListener('click', function () { FT.segurar = !FT.segurar; if (!FT.segurar) FT.volta = 0; renderFat(); });
  $('fat-voltar').addEventListener('click', function () { FT.volta = 0; setBpm(Math.max(S.fat.inicial, S.bpm - S.fat.passo)); });
  $('fat-reiniciar').addEventListener('click', function () { if (P) stop(); fatiarReiniciar(); });
  $('fat-on').addEventListener('change', function () {
    S.fat.on = this.checked; save();
    if (S.fat.on) fatiarReiniciar(); else renderFat();
  });
  [['alvo', 40, 260], ['inicial', 40, 260], ['passo', 1, 5], ['voltas', 1, 8]].forEach(function (d) {
    $('fat-' + d[0]).addEventListener('change', function () {
      var v = Math.max(d[1], Math.min(d[2], Math.round(+this.value) || d[1]));
      S.fat[d[0]] = v;
      if (d[0] === 'alvo') S.fat.inicial = Math.max(40, Math.min(S.fat.inicial, v)); // o início nunca passa do alvo
      if (d[0] === 'inicial') S.fat.inicial = Math.min(v, S.fat.alvo);
      save();
      if (S.fat.on && (d[0] === 'alvo' || d[0] === 'inicial') && !P) fatiarReiniciar(); else renderFat();
    });
  });
  $('fill').addEventListener('change', function () { S.fill = +this.value; save(); });
  $('ramp').addEventListener('change', function () {
    S.ramp = Math.max(0, Math.min(20, Math.round(+this.value) || 0));
    this.value = S.ramp;
    save();
  });

  function showTab(grid) {
    $('tab-mixer').setAttribute('aria-selected', String(!grid));
    $('tab-grid').setAttribute('aria-selected', String(grid));
    $('mixer').hidden = grid;
    $('grid-pane').hidden = !grid;
  }
  $('tab-mixer').addEventListener('click', function () { showTab(false); });
  $('tab-grid').addEventListener('click', function () { showTab(true); });
  $('grid-reset').addEventListener('click', function () {
    delete S.edits[S.rhythmId];
    refresh(false);
  });

  /* Editor de progressão */
  var editing = null;
  function openEditor(s) {
    editing = s;
    var isPreset = /^[pm]-/.test(s.id);
    var changed = S.songs.some(function (x) { return x.id === s.id; });
    $('ed-title').value = s.title;
    $('ed-text').value = s.text;
    $('ed-error').hidden = true;
    $('ed-delete').hidden = !changed;
    $('ed-delete').textContent = isPreset ? 'Restaurar original' : 'Excluir';
    $('editor').showModal();
  }
  $('edit').addEventListener('click', function () { openEditor(song()); });
  $('new').addEventListener('click', function () {
    openEditor({ id: 'c-' + Date.now(), title: 'Minha progressão', text: '[A] | Dm7 | G7 | C7M | % |' });
  });
  $('ed-cancel').addEventListener('click', function () { $('editor').close(); });
  $('ed-delete').addEventListener('click', function () {
    S.songs = S.songs.filter(function (x) { return x.id !== editing.id; });
    $('editor').close();
    renderSelects();
    refresh(true);
  });
  $('editor-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var text = $('ed-text').value, parsed = M.parseChart(text), bad = [];
    parsed.bars.forEach(function (b) {
      b.chords.forEach(function (t) { if (t !== '%' && !M.parseChord(t) && bad.indexOf(t) < 0) bad.push(t); });
    });
    var err = !parsed.bars.length ? 'Escreva ao menos um compasso entre barras, por exemplo | C7M |.'
      : bad.length ? 'Não reconheci: ' + bad.join(', ') + '. Confira a escrita desses acordes.' : '';
    $('ed-error').textContent = err;
    $('ed-error').hidden = !err;
    if (err) return;
    var item = { id: editing.id, title: $('ed-title').value.trim() || 'Sem título', text: text };
    S.songs = S.songs.filter(function (x) { return x.id !== item.id; }).concat([item]);
    S.songId = item.id;
    startBar = 0;
    $('editor').close();
    renderSelects();
    refresh(true);
  });

  /* ---------- Início ---------- */
  try { E.init(); } catch (e) { /* o áudio começa no primeiro toque */ }
  $('countin').checked = S.countIn;
  $('tons').value = String(S.tons);
  // "Voltar": só aparece quando quem abriu o Rit pede (?voltar=endereço&voltarRotulo=texto)
  if (Q.voltar && /^(https?:\/\/|\.\.?\/|\/|#)/.test(Q.voltar)) {
    $('voltar').href = Q.voltar;
    $('voltar').textContent = '‹ ' + (Q.voltarRotulo || 'Voltar');
    $('voltar').hidden = false;
  }
  // Versão grátis: link opcional para assinar (?acesso=gratis&assinar=endereço)
  var assinar = $('aviso-assinar');
  if (assinar) { if (Q.assinar && /^(https?:\/\/|\.\.?\/|\/|#)/.test(Q.assinar)) assinar.href = Q.assinar; else assinar.hidden = true; }
  // Mensagem de quem abriu o Rit num quadro (mesmo site): { naipe: 'parar' } para o som
  window.addEventListener('message', function (ev) {
    if (ev.origin !== location.origin || !ev.data || ev.data.naipe !== 'parar') return;
    if (P) stop();
    if (window.RitLevadas) window.RitLevadas.parar();
  });
  renderLoop();
  renderFat();
  if (Q.notas === '1') setTimeout(function () { abrirAlvos(true); }, 0); // aberto pelo app já no painel
  $('ramp').value = S.ramp;
  $('fill').value = String(S.fill);
  renderSelects();
  setBpm(S.bpm);
  refresh(false);

  /* Ponte com o módulo de levadas gravadas (js/levadas.js). */
  window.RitApp = {
    stop: function () { if (P) stop(); },
    sax: function () { return S.sax || ''; }
  };
})();
