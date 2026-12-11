// Naipe Escuta: o app ouve o aluno pelo microfone (Notas longas, Intervalos, Escuta e repete, Ritmo).
// Abre o microfone com o NaipeMic e entrega, a cada quadro, a altura (em MIDI de som real),
// o volume (rms) e o momento no relógio do áudio. Também detecta ataques (início de cada nota ou palma).
(() => {
  "use strict";
  const MT = () => window.NaipeMotor;

  // Altura por autocorrelação normalizada, só na faixa do sax (≈ 90 Hz a 1500 Hz): leve e estável no celular.
  function altura(buf0, sr0) {
    // metade da taxa (média de pares): 4 vezes menos conta, e o sax cabe folgado abaixo de 1500 Hz
    const dec = sr0 > 30000 ? 2 : 1, n = Math.floor(buf0.length / dec), sr = sr0 / dec;
    const buf = dec === 1 ? buf0 : new Float32Array(n);
    if (dec === 2) for (let i = 0; i < n; i++) buf[i] = (buf0[2 * i] + buf0[2 * i + 1]) / 2;
    let rms = 0;
    for (let i = 0; i < n; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / n);
    if (rms < 0.01) return { f: -1, rms, clareza: 0 };
    const minLag = Math.floor(sr / 1500), maxLag = Math.min(Math.floor(sr / 90), Math.floor(n / 2));
    const m = n - maxLag;
    let e0 = 0; for (let i = 0; i < m; i++) e0 += buf[i] * buf[i];
    const nsdf = new Float32Array(maxLag + 2);
    for (let lag = minLag; lag <= maxLag + 1; lag++) {
      let ac = 0, e1 = 0;
      for (let i = 0; i < m; i++) { const b = buf[i + lag]; ac += buf[i] * b; e1 += b * b; }
      nsdf[lag] = (2 * ac) / (e0 + e1 || 1);
    }
    // primeiro pico forte (evita escolher a oitava de baixo)
    let max = 0; for (let l = minLag; l <= maxLag; l++) if (nsdf[l] > max) max = nsdf[l];
    if (max < 0.5) return { f: -1, rms, clareza: max };
    let pos = -1;
    for (let l = minLag + 1; l <= maxLag; l++) {
      if (nsdf[l] >= 0.88 * max && nsdf[l] >= nsdf[l - 1] && nsdf[l] >= nsdf[l + 1]) { pos = l; break; }
    }
    if (pos < 0) return { f: -1, rms, clareza: max };
    const a = nsdf[pos - 1], b = nsdf[pos], c = nsdf[pos + 1];
    const d = (a - 2 * b + c), t = d ? pos + (a - c) / (2 * d) : pos;
    return { f: sr / t, rms, clareza: b };
  }

  // Liga o microfone. "aoQuadro(q)" recebe { t, midi|null, cents, rms, f } cerca de 40 vezes por segundo.
  // Use o contexto do motor sempre que possível, para o tempo dos quadros bater com o tempo do que toca.
  async function ligar(aoQuadro, opcoes = {}) {
    if (!window.NaipeMic) throw Object.assign(new Error("sem microfone"), { name: "SemSuporte" });
    const ctxMotor = MT() && MT().contexto();
    const stream = await window.NaipeMic.abrir();
    let r;
    try { r = await window.NaipeMic.analisador(stream, opcoes.proprio ? null : ctxMotor, 2048); }
    catch (e) { stream.getTracks().forEach(t => t.stop()); throw e; }
    const { ctx, an, fonte } = r;
    let ajustes = {};
    try { const tr = stream.getAudioTracks()[0]; ajustes = (tr && tr.getSettings && tr.getSettings()) || {}; } catch { /* sem suporte */ }
    const buf = new Float32Array(an.fftSize);
    let vivo = true, timer = 0;
    const passo = () => {
      if (!vivo) return;
      an.getFloatTimeDomainData(buf);
      const h = altura(buf, ctx.sampleRate);
      const q = { t: ctx.currentTime, rms: h.rms, f: h.f, midi: null, cents: 0 };
      if (h.f > 60 && h.f < 1600) { const mm = 69 + 12 * Math.log2(h.f / 440); q.midi = Math.round(mm); q.cents = Math.round((mm - q.midi) * 100); q.exato = mm; }
      try { aoQuadro(q); } catch { /* quem usa trata */ }
      timer = setTimeout(passo, 25);
    };
    passo();
    return {
      ctx,
      ajustes,
      desligar() {
        vivo = false; clearTimeout(timer);
        try { fonte.disconnect(); } catch { /* já solto */ }
        stream.getTracks().forEach(t => t.stop());
        if (r.proprio) ctx.close().catch(() => {});
        if (window.NaipeMic.sessao) window.NaipeMic.sessao("playback");
      }
    };
  }

  // Detector de ataques: devolve uma função que recebe os quadros e chama aoAtaque(t) no início de cada som.
  function detectorDeAtaques(aoAtaque) {
    let piso = 0.01, anterior = 0, ultimo = -1;
    return q => {
      piso = Math.min(Math.max(0.004, piso * 0.995 + q.rms * 0.005), 0.05);
      const limiar = Math.max(0.03, piso * 4);
      if (q.rms > limiar && q.rms > anterior * 1.8 && q.t - ultimo > 0.12) { ultimo = q.t; aoAtaque(q.t); }
      anterior = q.rms;
    };
  }

  // Transposição do sax escolhido: som real → nota escrita
  const DESLOC = { alto: 9, tenor: 14, soprano: 2, concerto: 0 };
  const escrita = (midiReal, sax) => midiReal + (DESLOC[sax] ?? 9);
  const NOMES = ["Dó", "Dó♯", "Ré", "Mi♭", "Mi", "Fá", "Fá♯", "Sol", "Sol♯", "Lá", "Si♭", "Si"];
  const nome = midi => NOMES[((midi % 12) + 12) % 12];
  // Latência aproximada entre o que o aparelho toca e o que o microfone ouve (segundos)
  const latencia = ctx => Math.min(0.35, (ctx.outputLatency || 0) + (ctx.baseLatency || 0) + 0.05);

  window.NaipeEscuta = { ligar, altura, detectorDeAtaques, escrita, nome, NOMES, DESLOC, latencia };
})();
