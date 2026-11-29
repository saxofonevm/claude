// Fatiador: metrônomo em loop para estudar um trecho curto devagar e subir o andamento aos poucos.
// Módulo isolado: tem o próprio som (Web Audio) e não usa o metrônomo, o RIT nem o organizador.
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const app = () => window.NaipeApp;
  const CHAVE = "naipe.fatiador.v1"; // ajustes do Fatiador (volume, compasso…)

  // ---------- Ajustes salvos ----------
  const padrao = { bpm: 60, beats: 4, volume: 0.8 };
  let cfg = { ...padrao };
  try { cfg = { ...padrao, ...JSON.parse(localStorage.getItem(CHAVE) || "{}") }; } catch { /* sem armazenamento */ }
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cfg)); } catch { /* sem armazenamento */ } };
  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- Motor de áudio: agendamento antecipado (lookahead) ----------
  // Um relógio leve (setInterval) acorda a cada 25 ms e agenda no AudioContext as batidas
  // que caem nos próximos 120 ms. O som sai no tempo exato do relógio de áudio, sem atraso.
  const ADIANTE = 0.12, INTERVALO = 25;
  let ctx = null, mestre = null, relogio = null;
  const motor = { tocando: false, proxima: 0, beat: 0, fila: [] };

  function criarAudio() {
    if (ctx) return ctx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    // iOS 17+: toca mesmo com a chave do silencioso ligada
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* sem suporte */ }
    ctx = new Ctx();
    mestre = ctx.createGain();
    mestre.gain.value = cfg.volume;
    mestre.connect(ctx.destination);
    return ctx;
  }

  // Precisa ser chamado dentro de um toque: libera o áudio no iPhone e no Android
  function liberarAudio() {
    const c = criarAudio();
    if (!c) return false;
    if (c.state !== "running") c.resume();
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0);
    return true;
  }

  function clique(t, acento) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "square";
    o.frequency.value = acento ? 1760 : 1100;
    const pico = acento ? 0.9 : 0.5;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(pico, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (acento ? 0.06 : 0.04));
    o.connect(g); g.connect(mestre);
    o.start(t); o.stop(t + 0.08);
  }

  function agendar() {
    while (motor.proxima < ctx.currentTime + ADIANTE) {
      clique(motor.proxima, motor.beat === 0);
      motor.fila.push({ t: motor.proxima, beat: motor.beat });
      motor.proxima += 60 / cfg.bpm;
      motor.beat = (motor.beat + 1) % cfg.beats;
    }
  }

  function tocar() {
    if (!liberarAudio()) { app() && app().avisar("Este navegador não tem suporte a áudio."); return; }
    motor.tocando = true; motor.beat = 0; motor.fila = [];
    motor.proxima = ctx.currentTime + 0.08;
    agendar();
    relogio = setInterval(agendar, INTERVALO);
    manterTelaAcesa(true);
    requestAnimationFrame(desenharPulso);
    pintar();
  }

  function parar() {
    motor.tocando = false;
    clearInterval(relogio); relogio = null;
    motor.fila = [];
    manterTelaAcesa(false);
    pintar();
  }

  // ---------- Tela acesa (Wake Lock) ----------
  let trava = null;
  async function manterTelaAcesa(sim) {
    try {
      if (sim && "wakeLock" in navigator && !trava) { trava = await navigator.wakeLock.request("screen"); trava.addEventListener("release", () => { trava = null; }); }
      if (!sim && trava) { await trava.release(); trava = null; }
    } catch { /* sem suporte ou negado: segue sem travar a tela */ }
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && motor.tocando) manterTelaAcesa(true); });

  // ---------- Pulsação na tela, sincronizada com o relógio de áudio ----------
  let ultimoBeat = -1;
  function desenharPulso() {
    if (!motor.tocando) { marcarPonto(-1); return; }
    const agora = ctx.currentTime;
    let atual = null;
    while (motor.fila.length && motor.fila[0].t <= agora) atual = motor.fila.shift();
    if (atual) marcarPonto(atual.beat);
    requestAnimationFrame(desenharPulso);
  }
  function marcarPonto(beat) {
    if (beat === ultimoBeat) return;
    ultimoBeat = beat;
    document.querySelectorAll(".fat-ponto").forEach((p, i) => {
      p.classList.toggle("ativo", i === beat);
      if (i === beat) { p.classList.remove("bate"); void p.offsetWidth; p.classList.add("bate"); }
    });
  }

  // ---------- Tela ----------
  function render() {
    const el = $("#fatiador-conteudo");
    if (!el) return;
    el.innerHTML = `<div class="fatiador">
      <header class="cabecalho fat-topo">
        <a class="btn-voltar" href="#/inicio">${app() ? app().icone("voltar") : ""}Início</a>
        <p class="sobretitulo">Ferramenta</p><h1>Fatiador</h1>
        <p class="mudo">Comece devagar. Só suba quando a frase sair limpa.</p>
      </header>
      <section class="fat-palco">
        <div class="fat-bpm"><span id="fat-bpm">${cfg.bpm}</span><small>BPM</small></div>
        <div class="fat-pontos" id="fat-pontos">${Array.from({ length: cfg.beats }, (_, i) => `<span class="fat-ponto${i === 0 ? " um" : ""}"></span>`).join("")}</div>
        <div class="fat-ajuste-bpm">
          <button type="button" class="fat-redondo" data-fat="menos" aria-label="Diminuir o andamento">−</button>
          <button type="button" class="fat-play" data-fat="play" id="fat-play" aria-label="Tocar">▶</button>
          <button type="button" class="fat-redondo" data-fat="mais" aria-label="Aumentar o andamento">+</button>
        </div>
      </section>
      <section class="cartao fat-ajustes">
        <label class="fat-linha"><span>Compasso</span>
          <select id="fat-beats">${[2, 3, 4].map(n => `<option value="${n}"${n === cfg.beats ? " selected" : ""}>${n}/4</option>`).join("")}</select></label>
        <label class="fat-linha"><span>Volume</span>
          <input type="range" id="fat-volume" min="0" max="1" step="0.05" value="${cfg.volume}"></label>
      </section>
      <p class="vazio-mini fat-aviso-ios" id="fat-aviso-ios" hidden>No iPhone, se não ouvir o clique, desligue a chave do silencioso.</p>
    </div>`;
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.audioSession;
    $("#fat-aviso-ios").hidden = !ios;
    pintar();
  }

  function pintar() {
    const b = $("#fat-bpm"); if (b) b.textContent = cfg.bpm;
    const p = $("#fat-play");
    if (p) { p.textContent = motor.tocando ? "❚❚" : "▶"; p.setAttribute("aria-label", motor.tocando ? "Pausar" : "Tocar"); p.classList.toggle("tocando", motor.tocando); }
  }

  function mudarBpm(n) {
    cfg.bpm = limitar(Math.round(n), 30, 300); guardar(); pintar();
  }

  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-fat]");
    if (!b) return;
    const acao = b.dataset.fat;
    if (acao === "play") { if (motor.tocando) parar(); else tocar(); }
    if (acao === "mais") mudarBpm(cfg.bpm + 1);
    if (acao === "menos") mudarBpm(cfg.bpm - 1);
  });
  document.addEventListener("change", ev => {
    if (ev.target.id === "fat-beats") {
      cfg.beats = Number(ev.target.value); guardar();
      const tocava = motor.tocando; if (tocava) parar();
      render(); if (tocava) tocar();
    }
  });
  document.addEventListener("input", ev => {
    if (ev.target.id === "fat-volume") {
      cfg.volume = Number(ev.target.value); guardar();
      if (mestre) mestre.gain.setTargetAtTime(cfg.volume, ctx.currentTime, 0.02);
    }
  });

  // Ao sair da tela, o Fatiador para
  window.addEventListener("hashchange", () => { if (!/^#\/fatiador/.test(location.hash) && motor.tocando) parar(); });

  window.NaipeFatiador = { render, parar, estado: () => ({ tocando: motor.tocando, bpm: cfg.bpm, beats: cfg.beats }) };
})();
