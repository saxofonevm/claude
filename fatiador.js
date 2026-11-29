// Fatiador: metrônomo em loop para estudar um trecho curto devagar e subir o andamento aos poucos.
// Módulo isolado: tem o próprio som (Web Audio) e não usa o metrônomo, o RIT nem o organizador.
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const app = () => window.NaipeApp;
  const CHAVE = "naipe.fatiador.v1"; // ajustes do Fatiador
  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

  // ---------- Ajustes salvos ----------
  const padrao = { alvo: 100, inicial: 80, passo: 2, voltas: 2, beats: 4, compassos: 2, volume: 0.8 };
  let cfg = { ...padrao };
  try { cfg = { ...padrao, ...JSON.parse(localStorage.getItem(CHAVE) || "{}") }; } catch { /* sem armazenamento */ }
  delete cfg.bpm; // versão anterior guardava "bpm"
  // Aberto por um exercício, bloco do plano ou método: o alvo vem dele e não muda os ajustes do Fatiador avulso
  let contexto = null, avulso = null, maxAlcancado = 0;
  const guardar = () => {
    const g = { ...cfg }; if (contexto && avulso) { g.alvo = avulso.alvo; g.inicial = avulso.inicial; }
    try { localStorage.setItem(CHAVE, JSON.stringify(g)); } catch { /* sem armazenamento */ }
  };
  const chaveProgresso = () => (contexto ? contexto.chave : "avulso");
  const registros = () => { const e = app() && app().estado(); if (!e) return {}; e.fatiador = e.fatiador || {}; return e.fatiador; };
  const ultimaVez = () => registros()[chaveProgresso()] || null;
  // Guarda o maior andamento alcançado nesta sessão (no mesmo armazenamento do app, que entra no backup)
  function registrarProgresso() {
    if (!maxAlcancado || !app()) return;
    registros()[chaveProgresso()] = { bpm: maxAlcancado, alvo: cfg.alvo, d: app().hojeISO() };
    app().salvar();
  }

  // ---------- Estado da sessão ----------
  // "agendado" é o que o motor já mandou para o relógio de áudio; "tela" é o que está soando agora.
  const sessao = { bpm: cfg.inicial, segurar: false };
  let agendado = null;
  let tela = { fase: "parado", beat: -1, compasso: 0, volta: 0, bpm: cfg.inicial, chegou: false };

  // ---------- Motor de áudio: agendamento antecipado (lookahead) ----------
  // Um relógio leve acorda a cada 25 ms e agenda as batidas dos próximos 120 ms no AudioContext.
  const ADIANTE = 0.12, INTERVALO = 25;
  let ctx = null, mestre = null, relogio = null, tocando = false, proxima = 0, fila = [];

  function criarAudio() {
    if (ctx) return ctx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch { /* iOS 17+: toca com o silencioso */ }
    ctx = new Ctx();
    mestre = ctx.createGain();
    mestre.gain.value = cfg.volume;
    mestre.connect(ctx.destination);
    return ctx;
  }
  // Chamado dentro de um toque: libera o áudio no iPhone e no Android
  function liberarAudio() {
    const c = criarAudio();
    if (!c) return false;
    if (c.state !== "running") c.resume();
    const s = c.createBufferSource(); s.buffer = c.createBuffer(1, 1, 22050); s.connect(c.destination); s.start(0);
    return true;
  }

  function clique(t, tipo) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "square";
    o.frequency.value = tipo === "um" ? 1760 : tipo === "conta" ? 880 : 1100;
    const pico = tipo === "um" ? 0.9 : 0.5;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(pico, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (tipo === "um" ? 0.06 : 0.04));
    o.connect(g); g.connect(mestre);
    o.start(t); o.stop(t + 0.08);
  }

  // Avança a posição agendada uma batida e aplica a regra dos degraus no fim de cada volta
  function proximaPosicao(p) {
    const n = { ...p, beat: p.beat + 1 };
    if (n.beat < cfg.beats) return n;
    n.beat = 0;
    if (p.fase === "contagem") return { ...n, fase: "loop", compasso: 0, volta: 0 };
    n.compasso = p.compasso + 1;
    if (n.compasso < cfg.compassos) return n;
    n.compasso = 0; n.volta = p.volta + 1;
    if (n.volta >= cfg.voltas && !sessao.segurar && sessao.bpm < cfg.alvo) {
      sessao.bpm = Math.min(cfg.alvo, sessao.bpm + cfg.passo);
      n.volta = 0; n.subiu = true;
    } else n.subiu = false;
    return n;
  }

  function agendar() {
    while (proxima < ctx.currentTime + ADIANTE) {
      const p = agendado;
      clique(proxima, p.fase === "contagem" ? (p.beat === 0 ? "um" : "conta") : p.beat === 0 ? "um" : "normal");
      fila.push({ t: proxima, ...p, bpm: sessao.bpm, chegou: sessao.bpm >= cfg.alvo });
      proxima += 60 / sessao.bpm;
      agendado = proximaPosicao(p);
      if (agendado.subiu) agendado.bpmNovo = sessao.bpm;
    }
  }

  function tocar() {
    if (!liberarAudio()) { app() && app().avisar("Este navegador não tem suporte a áudio."); return; }
    tocando = true; fila = [];
    agendado = { fase: "contagem", beat: 0, compasso: 0, volta: 0 };
    proxima = ctx.currentTime + 0.08;
    agendar();
    relogio = setInterval(agendar, INTERVALO);
    manterTelaAcesa(true);
    requestAnimationFrame(acompanhar);
    pintar();
  }
  function pausar() {
    if (tocando) registrarProgresso();
    tocando = false;
    clearInterval(relogio); relogio = null; fila = [];
    tela = { ...tela, fase: "parado", beat: -1 };
    manterTelaAcesa(false);
    pintar();
  }
  function reiniciar() {
    if (tocando) pausar();
    sessao.bpm = cfg.inicial; sessao.segurar = false;
    tela = { fase: "parado", beat: -1, compasso: 0, volta: 0, bpm: cfg.inicial, chegou: false };
    pintar();
  }
  function voltarDegrau() {
    sessao.bpm = Math.max(cfg.inicial, sessao.bpm - cfg.passo);
    if (agendado) agendado = { ...agendado, volta: 0 };
    tela = { ...tela, bpm: sessao.bpm, chegou: false };
    pintar();
  }

  // ---------- Tela acesa (Wake Lock) ----------
  let trava = null;
  async function manterTelaAcesa(sim) {
    try {
      if (sim && "wakeLock" in navigator && !trava) { trava = await navigator.wakeLock.request("screen"); trava.addEventListener("release", () => { trava = null; }); }
      if (!sim && trava) { await trava.release(); trava = null; }
    } catch { /* sem suporte: segue sem travar a tela */ }
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && tocando) manterTelaAcesa(true); });

  // ---------- A tela acompanha o relógio de áudio ----------
  function acompanhar() {
    if (!tocando) return;
    const agora = ctx.currentTime;
    let atual = null;
    while (fila.length && fila[0].t <= agora) atual = fila.shift();
    if (atual) {
      const chegouAgora = atual.chegou && !tela.chegou;
      tela = { fase: atual.fase, beat: atual.beat, compasso: atual.compasso, volta: atual.volta, bpm: atual.bpm, chegou: atual.chegou };
      if (atual.fase === "loop") maxAlcancado = Math.max(maxAlcancado, atual.bpm);
      pintar();
      if (chegouAgora) { try { navigator.vibrate && navigator.vibrate(120); } catch { /* sem vibração */ } }
    }
    requestAnimationFrame(acompanhar);
  }

  // ---------- Tela ----------
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const passador = (id, rotulo, valor, sufixo = "") => `<div class="fat-passo"><span class="fat-passo-rot">${rotulo}</span>
    <span class="fat-passo-ctl"><button type="button" class="fat-mini" data-fat-menos="${id}" aria-label="Menos">−</button><output id="fat-${id}">${valor}${sufixo}</output><button type="button" class="fat-mini" data-fat-mais="${id}" aria-label="Mais">+</button></span></div>`;

  function render() {
    const el = contexto ? $("#fatiador-dlg") : $("#fatiador-conteudo");
    if (!el) return;
    if (contexto) { const r = $("#fatiador-conteudo"); if (r) r.innerHTML = ""; }
    const uv = ultimaVez();
    if (!tocando) { sessao.bpm = cfg.inicial; tela = { fase: "parado", beat: -1, compasso: 0, volta: 0, bpm: cfg.inicial, chegou: false }; }
    el.innerHTML = `<div class="fatiador">
      <header class="cabecalho fat-topo">
        ${contexto ? `<button type="button" class="btn-voltar" data-fat="fechar">${app() ? app().icone("voltar") : ""}Fechar</button>` : `<a class="btn-voltar" href="#/inicio">${app() ? app().icone("voltar") : ""}Início</a>`}
        <p class="sobretitulo">${contexto ? esc(contexto.titulo) : "Ferramenta"}</p><h1>Fatiador</h1>
        <p class="mudo">Comece devagar. Só suba quando a frase sair limpa.</p>
        ${contexto && contexto.semAlvo && !uv ? `<p class="fat-dica-alvo">Ajuste o andamento alvo da música nos ajustes, mais abaixo.</p>` : ""}
        ${uv ? `<div class="fat-ultima"><span>Última vez: <strong>${uv.bpm} BPM</strong>${uv.alvo ? ` <small>(alvo ${uv.alvo})</small>` : ""}</span>${uv.bpm > cfg.inicial && uv.bpm < cfg.alvo ? `<button type="button" class="btn" data-fat="retomar">Retomar de ${uv.bpm}</button>` : ""}</div>` : ""}
      </header>
      <section class="fat-palco">
        <p class="fat-status" id="fat-status"></p>
        <div class="fat-bpm"><span id="fat-bpm"></span><small>BPM</small></div>
        <div class="fat-progresso"><div class="fat-barra"><span id="fat-barra"></span></div>
          <div class="fat-limites"><span id="fat-ini"></span><span id="fat-alv"></span></div></div>
        <div class="fat-pontos" id="fat-pontos"></div>
        <p class="fat-contador" id="fat-contador"></p>
        <button type="button" class="fat-play" data-fat="play" id="fat-play" aria-label="Tocar">▶</button>
        <div class="fat-controles">
          <button type="button" class="fat-ctl" data-fat="segurar" id="fat-segurar">Segurar aqui</button>
          <button type="button" class="fat-ctl" data-fat="voltar">Voltar um degrau</button>
          <button type="button" class="fat-ctl" data-fat="reiniciar">Reiniciar</button>
        </div>
        <button type="button" class="fat-banda-btn" data-fat="banda">🎷 Usar a banda no lugar do clique <small>escolha o ritmo e a cifra no naipe rit</small></button>
        <button type="button" class="fat-gravar-btn" data-fat="gravacao">● Modo gravação <small>tela limpa para gravar vídeo</small></button>
        <button type="button" class="fat-sair-grav" data-fat="sair-gravacao" aria-label="Sair do modo gravação">×</button>
        <p class="fat-grav-dica" id="fat-grav-dica">Toque na tela para tocar ou pausar</p>
      </section>
      <section class="cartao fat-ajustes">
        <h2 class="fat-ajustes-tit">Ajustes</h2>
        ${passador("alvo", "Andamento alvo (o da música)", cfg.alvo)}
        ${passador("inicial", "Começar em", cfg.inicial)}
        ${passador("passo", "Subir a cada degrau", "+" + cfg.passo)}
        ${passador("voltas", "Voltas em cada degrau", cfg.voltas)}
        ${passador("compassos", "Tamanho do trecho (compassos)", cfg.compassos)}
        <label class="fat-linha"><span>Compasso</span>
          <select id="fat-beats">${[2, 3, 4].map(n => `<option value="${n}"${n === cfg.beats ? " selected" : ""}>${n}/4</option>`).join("")}</select></label>
        <label class="fat-linha"><span>Volume</span>
          <input type="range" id="fat-volume" min="0" max="1" step="0.05" value="${cfg.volume}"></label>
        <p class="vazio-mini">Antes de começar, toca 1 compasso de contagem.</p>
      </section>
      <p class="vazio-mini fat-aviso-ios" id="fat-aviso-ios" hidden>No iPhone, se não ouvir o clique, desligue a chave do silencioso.</p>
    </div>`;
    if (gravando) el.querySelector(".fatiador").classList.add("gravacao");
    $("#fat-aviso-ios").hidden = !(/iPhone|iPad|iPod/.test(navigator.userAgent) && !navigator.audioSession);
    pintar();
  }

  function pintar() {
    if (!$("#fat-bpm")) return;
    const bpm = tocando ? tela.bpm : sessao.bpm;
    $("#fat-bpm").textContent = bpm;
    const faixa = Math.max(1, cfg.alvo - cfg.inicial);
    $("#fat-barra").style.width = `${limitar((bpm - cfg.inicial) / faixa * 100, 0, 100)}%`;
    $("#fat-ini").textContent = `Início ${cfg.inicial}`;
    $("#fat-alv").textContent = `Alvo ${cfg.alvo}`;
    // pontos: recria quando muda o compasso
    const pts = $("#fat-pontos");
    if (pts.children.length !== cfg.beats) pts.innerHTML = Array.from({ length: cfg.beats }, (_, i) => `<span class="fat-ponto${i === 0 ? " um" : ""}"></span>`).join("");
    [...pts.children].forEach((p, i) => {
      const ativo = tocando && i === tela.beat;
      if (ativo && !p.classList.contains("ativo")) { p.classList.remove("bate"); void p.offsetWidth; p.classList.add("bate"); }
      p.classList.toggle("ativo", ativo);
    });
    pts.classList.toggle("contagem", tocando && tela.fase === "contagem");
    // status e contador
    const st = $("#fat-status");
    const chegou = tela.chegou || (!tocando && sessao.bpm >= cfg.alvo);
    st.className = "fat-status" + (chegou ? " chegou" : "");
    st.textContent = chegou ? "Chegou no andamento!" : tocando && tela.fase === "contagem" ? "Contagem…" : sessao.segurar ? "Segurando neste andamento" : tocando ? "Tocando o trecho" : "Pronto para começar";
    $("#fat-contador").textContent = tocando && tela.fase === "loop"
      ? (tela.chegou || sessao.segurar ? `Volta ${tela.volta + 1}` : `Volta ${tela.volta + 1} de ${cfg.voltas}`) + ` · Compasso ${tela.compasso + 1} de ${cfg.compassos}`
      : tocando ? (tela.beat < 0 ? "Contagem…" : `Contagem: ${tela.beat + 1} de ${cfg.beats}`) : `${cfg.compassos} ${cfg.compassos === 1 ? "compasso" : "compassos"} · ${cfg.voltas} ${cfg.voltas === 1 ? "volta" : "voltas"} por degrau · +${cfg.passo} BPM`;
    const p = $("#fat-play");
    p.textContent = tocando ? "❚❚" : "▶"; p.setAttribute("aria-label", tocando ? "Pausar" : "Tocar"); p.classList.toggle("tocando", tocando);
    const sg = $("#fat-segurar"); sg.classList.toggle("ativo", sessao.segurar); sg.setAttribute("aria-pressed", sessao.segurar); sg.textContent = sessao.segurar ? "Soltar e seguir subindo" : "Segurar aqui";
    // valores dos ajustes
    const out = { alvo: cfg.alvo, inicial: cfg.inicial, passo: "+" + cfg.passo, voltas: cfg.voltas, compassos: cfg.compassos };
    for (const [k, v] of Object.entries(out)) { const o = $(`#fat-${k}`); if (o) o.textContent = v; }
  }

  // ---------- Ajustes ----------
  const LIMITES = { alvo: [40, 300], inicial: [30, 300], passo: [1, 5], voltas: [1, 8], compassos: [1, 8] };
  function ajustar(chave, delta) {
    const [a, b] = LIMITES[chave];
    if (chave === "alvo") {
      cfg.alvo = limitar(cfg.alvo + delta, a, b);
      cfg.inicial = limitar(cfg.alvo - 20, 30, cfg.alvo); // padrão: alvo menos 20
    } else if (chave === "inicial") {
      cfg.inicial = limitar(cfg.inicial + delta, a, cfg.alvo);
    } else cfg[chave] = limitar(cfg[chave] + delta, a, b);
    guardar();
    // mudar o alvo, o início ou o trecho recomeça do zero; passo e voltas valem na hora
    if (["alvo", "inicial", "compassos"].includes(chave)) reiniciar(); else pintar();
  }

  // Segurar o botão + ou − repete o ajuste
  let repetidor = null;
  function pararRepetir() { clearTimeout(repetidor); clearInterval(repetidor); repetidor = null; }
  document.addEventListener("pointerdown", ev => {
    const b = ev.target.closest("[data-fat-mais], [data-fat-menos]");
    if (!b) return;
    const chave = b.dataset.fatMais || b.dataset.fatMenos, d = b.dataset.fatMais ? 1 : -1;
    ajustar(chave, d);
    pararRepetir();
    repetidor = setTimeout(() => { repetidor = setInterval(() => ajustar(chave, d), 90); }, 450);
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach(t => document.addEventListener(t, pararRepetir));

  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-fat]");
    if (!b) return;
    const acao = b.dataset.fat;
    if (acao === "play") { if (tocando) pausar(); else tocar(); }
    if (acao === "segurar") { sessao.segurar = !sessao.segurar; if (!sessao.segurar && agendado) agendado = { ...agendado, volta: 0 }; pintar(); }
    if (acao === "voltar") voltarDegrau();
    if (acao === "reiniciar") reiniciar();
    if (acao === "retomar") { const uv = ultimaVez(); if (uv) { cfg.inicial = Math.min(uv.bpm, cfg.alvo); guardar(); reiniciar(); render(); } }
    if (acao === "fechar") fechar();
    if (acao === "gravacao") modoGravacao(true);
    if (acao === "banda") usarBanda();
    if (acao === "sair-gravacao") modoGravacao(false);
  });

  // ---------- Modo gravação: só BPM, pulsação e progresso, para gravar a tela ----------
  let gravando = false;
  function modoGravacao(sim) {
    gravando = sim;
    document.body.classList.toggle("fat-gravando", sim);
    const f = document.querySelector(".fatiador"); if (f) f.classList.toggle("gravacao", sim);
    try {
      if (sim && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      if (!sim && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch { /* tela cheia não suportada (iPhone): segue só com a tela limpa */ }
    const dica = $("#fat-grav-dica");
    if (dica) { dica.classList.add("visivel"); clearTimeout(modoGravacao.t); modoGravacao.t = setTimeout(() => dica.classList.remove("visivel"), 2500); }
  }
  // No modo gravação, um toque em qualquer lugar toca ou pausa
  document.addEventListener("click", ev => {
    if (!gravando || ev.target.closest("[data-fat]")) return;
    if (!ev.target.closest(".fatiador.gravacao")) return;
    if (tocando) pausar(); else tocar();
  });
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && gravando && /Android/.test(navigator.userAgent)) modoGravacao(false); });

  // ---------- Janela por cima (aberta pelo botão "Fatiar") ----------
  function dialogo() {
    let d = $("#dlg-fatiador");
    if (!d) {
      d = document.createElement("dialog");
      d.id = "dlg-fatiador"; d.className = "dlg-fatiador"; d.setAttribute("aria-label", "Fatiador");
      d.innerHTML = '<div id="fatiador-dlg"></div>';
      document.body.appendChild(d);
      d.addEventListener("cancel", ev => { ev.preventDefault(); fechar(); }); // botão voltar do Android / Esc
    }
    return d;
  }
  function abrir(ctx) {
    if (tocando) pausar();
    avulso = { alvo: cfg.alvo, inicial: cfg.inicial };
    contexto = ctx; maxAlcancado = 0;
    const uv = ultimaVez();
    cfg.alvo = limitar(Math.round(ctx.alvo || (uv && uv.alvo) || cfg.alvo), 40, 300);
    cfg.inicial = limitar(cfg.alvo - 20, 30, cfg.alvo);
    contexto.semAlvo = !ctx.alvo;
    reiniciar();
    const d = dialogo();
    render();
    if (!d.open) d.showModal();
  }
  async function fechar() {
    if (gravando) modoGravacao(false);
    if (tocando) pausar();
    const ctx = contexto, alcancado = maxAlcancado;
    const d = $("#dlg-fatiador"); if (d && d.open) d.close();
    const dl = $("#fatiador-dlg"); if (dl) dl.innerHTML = "";
    if (avulso) { cfg.alvo = avulso.alvo; cfg.inicial = avulso.inicial; }
    contexto = null; avulso = null; maxAlcancado = 0;
    reiniciar();
    if (ctx) { await oferecerAtualizar(ctx.chave, alcancado); atualizarBotoes(ctx.chave); }
  }

  // Exercício dos pilares: oferece atualizar o "Meu andamento atual" (nada muda sem o aluno querer)
  async function oferecerAtualizar(chave, alcancado, comBanda = false) {
    const m = /^ex:(.+)$/.exec(chave || "");
    if (!m || !alcancado || !app() || !app().andamentoAtual) return;
    const atual = app().andamentoAtual(m[1]);
    if (alcancado > atual && await app().confirmar("Atualizar o seu andamento?", `${comBanda ? "Com a banda" : "No Fatiador"} você chegou a ${alcancado} BPM. O seu andamento atual neste exercício é ${atual} BPM.`, `Atualizar para ${alcancado}`)) {
      app().salvarAndamento(m[1], alcancado);
    }
  }
  // Atualiza só o "Última vez" dos botões, sem redesenhar a tela (não interrompe uma sessão do plano)
  function atualizarBotoes(chave) {
    const uv = registros()[chave];
    if (!uv) return;
    document.querySelectorAll(`[data-fatiar="${CSS.escape(chave)}"], .rb-fatiar[data-chave="${CSS.escape(chave)}"]`).forEach(b => {
      let sm = b.querySelector("small"); if (!sm) { sm = document.createElement("small"); b.appendChild(sm); }
      sm.textContent = `Última vez: ${uv.bpm} BPM`;
    });
    if ($("#fat-bpm")) render(); // o Fatiador aberto mostra o novo "Última vez"
  }

  // ---------- Banda do naipe rit no lugar do clique ----------
  // Ajustes que o Fatiador passa para o naipe rit (o alvo vem de quem abriu; passo e voltas são os do Fatiador)
  function parametros(alvo, chave) {
    const a = limitar(Math.round(alvo || cfg.alvo), 40, 260);
    const uv = chave ? registros()[chave] : null;
    const ini = uv && uv.bpm < a ? uv.bpm : Math.max(40, a - 20); // retoma de onde parou
    return { alvo: a, inicial: Math.min(ini, a), passo: cfg.passo, voltas: cfg.voltas };
  }
  // A banda fechou: guarda o andamento alcançado como "Última vez"
  async function registrarBanda(chave, bpm, alvo) {
    if (!chave || !bpm || !app()) return;
    registros()[chave] = { bpm, alvo, d: app().hojeISO(), banda: true };
    app().salvar();
    await oferecerAtualizar(chave, bpm, true);
    atualizarBotoes(chave);
  }
  function usarBanda() {
    if (!window.NaipeBanda) { app() && app().avisar("A banda não está disponível agora."); return; }
    if (tocando) pausar();
    const chave = chaveProgresso();
    const f = { alvo: cfg.alvo, inicial: sessao.bpm < cfg.alvo ? sessao.bpm : cfg.inicial, passo: cfg.passo, voltas: cfg.voltas };
    const q = new URLSearchParams({ fatiar: "1", alvo: f.alvo, inicial: f.inicial, passo: f.passo, voltas: f.voltas, sax: (app() && app().estado().sax) || "" });
    window.NaipeBanda.abrir(contexto ? contexto.titulo : "Fatiador", q, { chave, alvo: f.alvo });
  }
  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-fatiar]");
    if (!b) return;
    ev.preventDefault();
    abrir({ chave: b.dataset.fatiar, titulo: b.dataset.fatiarTitulo || "Trecho", alvo: Number(b.dataset.fatiarAlvo) || 0 });
  });
  document.addEventListener("change", ev => {
    if (ev.target.id === "fat-beats") { cfg.beats = Number(ev.target.value); guardar(); reiniciar(); }
  });
  document.addEventListener("input", ev => {
    if (ev.target.id === "fat-volume") {
      cfg.volume = Number(ev.target.value); guardar();
      if (mestre) mestre.gain.setTargetAtTime(cfg.volume, ctx.currentTime, 0.02);
    }
  });

  // Ao sair da tela, o Fatiador para
  window.addEventListener("hashchange", () => {
    if (gravando) modoGravacao(false);
    if (contexto) { fechar(); return; }
    if (!/^#\/fatiador/.test(location.hash) && tocando) pausar();
  });

  // Se o app abriu direto em #/fatiador, a tela foi montada antes deste arquivo: desenha agora
  if (/^#\/fatiador/.test(location.hash)) render();

  window.NaipeFatiador = { render, parar: pausar, abrir, fechar, parametros, registrarBanda,
    ultima: chave => (registros()[chave] || null), estado: () => ({ tocando, bpm: tocando ? tela.bpm : sessao.bpm, fase: tela.fase, volta: tela.volta, compasso: tela.compasso, chegou: tela.chegou, segurar: sessao.segurar, cfg: { ...cfg } }) };
})();
