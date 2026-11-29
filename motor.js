// Motor de áudio comum do Naipe: Fatiador, Ouça · Cante · Toque, Notas-alvo e Dedilhado.
// Web Audio com agendamento antecipado: quem usa agenda os sons no relógio do AudioContext.
// A parte "notas" (leitura das frases em texto) também roda no Node, para o verificador.
(function (raiz) {
  "use strict";

  // ---------- Notas: leitura das frases escritas em texto ----------
  // Uma nota é LETRA + acidente opcional (# ou b) + oitava + "/" + duração, ex.: G4/4, F#5/8, Bb4/2.
  // Durações: /1 semibreve, /2 mínima, /4 semínima, /8 colcheia, /16 semicolcheia; "." no fim = pontuada.
  // Pausa: p/4. Barra "|" separa compassos (só para conferir). As notas são escritas para o sax.
  const BASE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const TRANSPOSE = { alto: -9, tenor: -14, soprano: -2, concerto: 0 }; // escrita → som real
  const EXTENSAO = { min: 58, max: 90 }; // Si♭ grave (Bb3) ao Fá♯ agudo (F#6), nota escrita

  function midiDe(nome) {
    const m = /^([A-G])([#b]?)(\d)$/.exec(nome);
    if (!m) return null;
    return (Number(m[3]) + 1) * 12 + BASE[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  }

  // Devolve { eventos: [{ midi|null, inicio, dur }], tempos, compassos, erros } (tempos em semínimas)
  function lerNotas(texto, beatsPorCompasso = 4) {
    const erros = [], eventos = [], compassos = [];
    let t = 0, inicioCompasso = 0;
    const fecharCompasso = () => { compassos.push(t - inicioCompasso); inicioCompasso = t; };
    String(texto || "").trim().split(/\s+/).filter(Boolean).forEach(tok => {
      if (tok === "|") { fecharCompasso(); return; }
      const m = /^([^/]+)\/(1|2|4|8|16)(\.?)$/.exec(tok);
      if (!m) { erros.push(`"${tok}" não é uma nota válida (ex.: G4/4, F#5/8, p/2).`); return; }
      const dur = (4 / Number(m[2])) * (m[3] ? 1.5 : 1);
      if (m[1] === "p") { eventos.push({ midi: null, inicio: t, dur }); t += dur; return; }
      const midi = midiDe(m[1]);
      if (midi === null) { erros.push(`"${m[1]}" não é um nome de nota válido (use C, D, E, F, G, A, B, com # ou b e a oitava: C5, Bb4).`); return; }
      if (midi < EXTENSAO.min || midi > EXTENSAO.max) erros.push(`${m[1]} está fora da extensão do sax (de Bb3 a F#6, nota escrita).`);
      const nm = /^([A-G])([#b]?)(\d)$/.exec(m[1]);
      eventos.push({ midi, inicio: t, dur, letra: nm[1], acidente: nm[2], oitava: Number(nm[3]) }); t += dur;
    });
    if (t > inicioCompasso) fecharCompasso();
    compassos.forEach((d, i) => { if (Math.abs(d - beatsPorCompasso) > 1e-6) erros.push(`O compasso ${i + 1} tem ${d} tempos; deveria ter ${beatsPorCompasso}.`); });
    return { eventos, tempos: t, compassos: compassos.length, erros };
  }

  const notas = { midiDe, lerNotas, TRANSPOSE, EXTENSAO };
  if (typeof module !== "undefined" && module.exports) { module.exports = notas; return; }

  // ---------- Áudio (só no navegador) ----------
  let ctx = null;
  function contexto() {
    if (ctx) return ctx;
    const Ctx = raiz.AudioContext || raiz.webkitAudioContext;
    if (!Ctx) return null;
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* iOS 17+: toca com o silencioso */ }
    ctx = new Ctx();
    return ctx;
  }
  // Chamar dentro de um toque: libera o áudio no iPhone e no Android
  function liberar() {
    const c = contexto();
    if (!c) return false;
    if (c.state !== "running") c.resume();
    const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0);
    return true;
  }
  // Um canal com volume próprio para cada ferramenta
  function canal(volume = 0.8) {
    const c = contexto(); if (!c) return null;
    const g = c.createGain(); g.gain.value = volume; g.connect(c.destination);
    return g;
  }
  // Clique do metrônomo: "um" (tempo 1, agudo e forte), "conta" (contagem, grave) ou "normal"
  function clique(t, tipo, saida) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "square";
    o.frequency.value = tipo === "um" ? 1760 : tipo === "conta" ? 880 : 1100;
    const pico = tipo === "um" ? 0.9 : 0.5;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(pico, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (tipo === "um" ? 0.06 : 0.04));
    o.connect(g); g.connect(saida);
    o.start(t); o.stop(t + 0.08);
  }

  // ---------- Tela acesa (Wake Lock), compartilhada entre as ferramentas ----------
  const donos = new Set();
  let trava = null;
  async function sincronizarTrava() {
    try {
      if (donos.size && "wakeLock" in navigator && !trava) { trava = await navigator.wakeLock.request("screen"); trava.addEventListener("release", () => { trava = null; }); }
      if (!donos.size && trava) { await trava.release(); trava = null; }
    } catch { /* sem suporte: segue sem travar a tela */ }
  }
  function telaAcesa(dono, sim) { if (sim) donos.add(dono); else donos.delete(dono); sincronizarTrava(); }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && donos.size) sincronizarTrava(); });

  // ---------- Um som por vez ----------
  // Cada ferramenta que toca (metrônomo, Ouça · Cante · Toque, Fatiador, Dedilhado, banda, pulso)
  // avisa aqui ao dar play, com a função que a faz parar. As outras que estavam tocando param sozinhas.
  const sons = new Map();
  function assumirSom(dono, parar) {
    for (const [d, f] of [...sons]) if (d !== dono) { sons.delete(d); try { f(); } catch { /* segue */ } }
    if (parar) sons.set(dono, parar);
  }
  function soltarSom(dono) { sons.delete(dono); }

  // ---------- Sax virtual (gravações FluidR3_GM, em rit/samples) ----------
  const ARQ = { alto: "saxA", tenor: "saxT", soprano: "saxS" };
  const bancos = {}, carregando = {};
  // Os arquivos de samples chamam window.NAIPE_SAMPLES(id, { midi: base64 }); o naipe rit tem o seu próprio.
  const pendentes = {};
  if (!raiz.NAIPE_SAMPLES) raiz.NAIPE_SAMPLES = (id, mapa) => { if (pendentes[id]) pendentes[id](mapa); };
  function carregarSax(tipo) {
    const id = "i-" + ARQ[tipo];
    if (bancos[tipo]) return Promise.resolve(bancos[tipo]);
    if (carregando[tipo]) return carregando[tipo];
    carregando[tipo] = new Promise((ok, falha) => {
      pendentes[id] = async mapa => {
        try {
          const c = contexto(), banco = [];
          for (const [m, b64] of Object.entries(mapa)) {
            const bin = Uint8Array.from(atob(b64), ch => ch.charCodeAt(0)).buffer;
            banco.push({ midi: Number(m), buf: await new Promise((r, x) => c.decodeAudioData(bin, r, x)) });
          }
          bancos[tipo] = banco.sort((a, b) => a.midi - b.midi);
          ok(bancos[tipo]);
        } catch (e) { falha(e); }
      };
      const s = document.createElement("script");
      s.src = `rit/samples/${id}.js`; s.onerror = () => falha(new Error("sem o timbre do sax"));
      document.head.appendChild(s);
    });
    return carregando[tipo];
  }
  // Toca uma nota escrita do sax (midi escrito), no som real do instrumento escolhido
  function notaSax(tipo, midiEscrito, t, dur, saida, vel = 0.8) {
    const banco = bancos[tipo]; if (!banco || !banco.length) return false;
    const real = midiEscrito + TRANSPOSE[tipo];
    let amostra = banco[0];
    for (const b of banco) if (Math.abs(b.midi - real) < Math.abs(amostra.midi - real)) amostra = b;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = amostra.buf;
    s.playbackRate.value = Math.pow(2, (real - amostra.midi) / 12);
    const fim = t + Math.max(0.08, dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vel, t + 0.025);
    g.gain.setValueAtTime(vel, Math.max(t + 0.03, fim - 0.07));
    g.gain.exponentialRampToValueAtTime(0.0001, fim);
    s.connect(g); g.connect(saida);
    s.start(t); s.stop(fim + 0.02);
    return true;
  }

  raiz.NaipeMotor = { contexto, liberar, canal, clique, telaAcesa, assumirSom, soltarSom, carregarSax, notaSax, notas, ADIANTE: 0.12, INTERVALO: 25, agora: () => (ctx ? ctx.currentTime : 0) };
})(typeof window !== "undefined" ? window : globalThis);
