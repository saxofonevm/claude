// Dinâmica: crescendo e diminuendo. O app desenha uma curva de volume (do piano ao forte e de volta)
// e o aluno toca uma nota seguindo a curva. O microfone mede o volume e mostra como ficou.
(() => {
  "use strict";
  const app = () => window.NaipeApp;
  const MT = () => window.NaipeMotor;
  const E = () => window.NaipeEscuta;
  const CHAVE = "naipe.dinamica.v1";
  const $ = id => document.getElementById("din-" + id);
  const ativa = () => /^#\/dinamica/.test(location.hash);
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PR = (k, v) => { if (window.NaipeProgresso) window.NaipeProgresso.registrar(k, v); };

  const CURVAS = {
    cresc: { n: "Crescendo", s: "pp → ff", f: x => x },
    dim: { n: "Diminuendo", s: "ff → pp", f: x => 1 - x },
    messa: { n: "Cresce e volta", s: "pp → ff → pp", f: x => 1 - Math.abs(2 * x - 1) }
  };
  const DUR = [[6, "6 s", "facil"], [10, "10 s", "inter"], [16, "16 s", "avanc"]];
  const CONTAGEM = 3;

  let cfg = { curva: "cresc", dur: 10, melhor: {} };
  try { cfg = { ...cfg, ...JSON.parse(localStorage.getItem(CHAVE) || "{}") }; } catch { /* sem armazenamento */ }
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cfg)); } catch { /* sem armazenamento */ } };

  let mic = null, ligando = false, construido = false, gravando = false;
  let tent = null, ultimo = null, desde = 0, usado = 0, contagem = 0, suave = null, raf = 0;

  function html() {
    return `<div class="frs nl din" data-lv="${(DUR.find(d => d[0] === cfg.dur) || DUR[1])[2]}">
  <div class="frs-top"><a class="frs-voltar" href="#/ferramentas" aria-label="Voltar para Ferramentas">‹ Ferramentas</a><div class="frs-marca"><b>Dinâmica</b></div><button type="button" class="frs-gravar" id="din-grav" aria-label="Modo gravação: tela limpa para gravar vídeo">● Gravar</button></div>
  <p class="nl-intro">Toque uma nota seguindo a curva: comece bem fraco, cresça até o forte e, se a curva pedir, volte. O som tem que continuar afinado e bonito do começo ao fim.</p>
  <div class="frs-chips" id="din-curvas" role="group" aria-label="Curva">${Object.keys(CURVAS).map(k => `<button type="button" class="frs-chip" data-c="${k}">${CURVAS[k].n} <small>${CURVAS[k].s}</small></button>`).join("")}</div>
  <div class="frs-seg" id="din-durs" role="group" aria-label="Duração">${DUR.map(([s, t, l]) => `<button type="button" data-l="${l}" data-s="${s}"><i></i>${t}</button>`).join("")}</div>
  <section class="frs-palco nl-palco din-palco" id="din-palco" aria-live="polite">
    <div class="frs-status" id="din-status">Microfone desligado</div>
    <div class="din-conta" id="din-conta" hidden></div>
    <canvas id="din-grafico" class="nl-grafico din-grafico" height="190" aria-label="Curva de volume pedida e o volume que o app ouviu"></canvas>
    <div class="nl-legenda"><span><i class="alvo"></i>curva pedida</span><span><i class="ok"></i>o seu volume</span></div>
  </section>
  <div class="nl-resultado" id="din-resultado" hidden></div>
  <div id="din-erro"></div>
  <div class="iv-acoes">
    <button type="button" class="frs-btn" id="din-principal">Ligar o microfone</button>
    <button type="button" class="frs-adj" id="din-desligar" hidden>Desligar</button>
  </div>
  <p class="frs-lbl din-dica-fixa">Dica: escolha uma nota confortável, como o Sol do meio. No piano, não deixe o som morrer; no forte, não deixe ele abrir nem desafinar.</p>
  <button type="button" class="frs-sair-grav" id="din-sairgrav" aria-label="Sair do modo gravação">×</button>
  <p class="frs-grav-dica" id="din-gravdica">Toque na tela para começar</p>
</div>`;
  }

  // ---------- gráfico ----------
  function desenhar() {
    const cv = $("grafico"); if (!cv) return;
    const w = cv.clientWidth || 300, h = cv.clientHeight || 190, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const cs = getComputedStyle(cv), muted = cs.getPropertyValue("--muted").trim() || "#999";
    const L = 26, R = 8, T = 10, B = 10, X = x => L + x * (w - L - R), Y = v => T + (1 - v) * (h - T - B);
    g.fillStyle = muted; g.font = "12px Outfit, sans-serif"; g.fillText("ff", 4, Y(.92) + 4); g.fillText("pp", 4, Y(.08) + 4);
    g.strokeStyle = "rgba(255,255,255,.08)"; [.08, .5, .92].forEach(v => { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(w - R, Y(v)); g.stroke(); });
    // curva pedida
    const f = CURVAS[cfg.curva].f, alvo = x => .08 + .84 * f(x);
    g.strokeStyle = "rgba(243,207,106,.9)"; g.lineWidth = 10; g.lineCap = "round"; g.globalAlpha = .28;
    g.beginPath(); for (let i = 0; i <= 60; i++) { const x = i / 60; i ? g.lineTo(X(x), Y(alvo(x))) : g.moveTo(X(x), Y(alvo(x))); } g.stroke();
    g.globalAlpha = 1; g.lineWidth = 2; g.setLineDash([5, 5]);
    g.beginPath(); for (let i = 0; i <= 60; i++) { const x = i / 60; i ? g.lineTo(X(x), Y(alvo(x))) : g.moveTo(X(x), Y(alvo(x))); } g.stroke(); g.setLineDash([]);
    const t = tent || ultimo; if (!t) return;
    // cursor do tempo
    if (tent && tent.agora != null) {
      const x = Math.max(0, Math.min(1, tent.agora / cfg.dur));
      g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 1; g.beginPath(); g.moveTo(X(x), T); g.lineTo(X(x), h - B); g.stroke();
    }
    // volume medido, na escala do próprio aluno
    const p = t.pontos.filter(q => q.db !== null); if (p.length < 2) return;
    const { lo, hi } = faixa(t);
    const nv = db => .08 + .84 * Math.max(-.05, Math.min(1.05, (db - lo) / Math.max(6, hi - lo)));
    g.strokeStyle = "#3dffa8"; g.lineWidth = 3; g.lineJoin = "round";
    g.beginPath(); let ant = null;
    p.forEach(q => { const xx = X(q.x), yy = Y(nv(q.db)); if (ant && q.x - ant.x < .06) g.lineTo(xx, yy); else g.moveTo(xx, yy); ant = q; });
    g.stroke();
  }
  // faixa de volume da tentativa: durante o exercício cresce aos poucos; no fim usa os extremos reais
  function faixa(t) {
    const v = t.pontos.filter(q => q.db !== null).map(q => q.db).sort((a, b) => a - b);
    if (!v.length) return { lo: -50, hi: -20 };
    const lo = v[Math.floor(v.length * .05)], hi = v[Math.min(v.length - 1, Math.floor(v.length * .95))];
    return { lo: Math.min(lo, t.fim ? lo : -42), hi: Math.max(hi, t.fim ? hi : lo + 12) };
  }

  // ---------- escuta ----------
  function aoQuadro(q) {
    if (!tent || tent.fim) return;
    const el = q.t - tent.t0;
    if (el < 0) { const n = Math.ceil(-el); if (n !== tent.n) { tent.n = n; $("conta").hidden = false; $("conta").textContent = n; } return; }
    if (!$("conta").hidden) { $("conta").hidden = true; $("status").innerHTML = `<span>Toque!</span> Siga a curva`; }
    tent.agora = el;
    const som = q.rms > 0.006;
    const db = som ? 20 * Math.log10(q.rms) : null;
    suave = db === null ? null : suave === null ? db : suave * .65 + db * .35;
    tent.pontos.push({ x: el / cfg.dur, db: suave });
    if (el >= cfg.dur) finalizar();
  }

  function finalizar() {
    const t = tent; if (!t) return;
    t.fim = true; tent = null; cancelAnimationFrame(raf); $("conta").hidden = true;
    const p = t.pontos.filter(q => q.x >= .03 && q.x <= 1);
    const com = p.filter(q => q.db !== null);
    ultimo = t; contagem++;
    $("principal").textContent = "Tocar de novo"; $("principal").disabled = false;
    if (com.length < p.length * .4 || com.length < 20) {
      $("status").textContent = "O app quase não ouviu som";
      $("resultado").hidden = false;
      $("resultado").innerHTML = `<p class="nl-dica">Não deu para medir. Toque mais perto do celular e mantenha o som do começo ao fim, mesmo no piano.</p>`;
      desenhar(); return;
    }
    const f = CURVAS[cfg.curva].f, a = com.map(q => f(q.x)), b = com.map(q => q.db);
    const ma = a.reduce((x, y) => x + y, 0) / a.length, mb = b.reduce((x, y) => x + y, 0) / b.length;
    let sab = 0, saa = 0, sbb = 0; a.forEach((v, i) => { sab += (v - ma) * (b[i] - mb); saa += (v - ma) ** 2; sbb += (b[i] - mb) ** 2; });
    const r = saa && sbb ? sab / Math.sqrt(saa * sbb) : 0;
    const forma = Math.round(Math.max(0, r) * 100);
    const { lo, hi } = faixa(t), fx = Math.round(hi - lo);
    const quedas = 1 - com.length / p.length;
    PR("din", forma); PR("dinf", fx);
    const k = cfg.curva + cfg.dur, novo = forma > (cfg.melhor[k] || 0);
    if (novo) cfg.melhor[k] = forma;
    guardar();
    const nota = forma >= 85 ? "Excelente!" : forma >= 65 ? "Muito bom" : forma >= 40 ? "Está no caminho" : "Vamos de novo";
    const dica = quedas > .15 ? "O som sumiu em alguns momentos. No piano, mantenha o ar passando: diminua a força, não o apoio."
      : fx < 8 ? "O volume quase não mudou. Exagere: o piano bem fraquinho e o forte bem cheio."
      : forma < 65 ? "A forma ficou diferente da curva. Distribua o crescendo pelo tempo todo, sem chegar ao forte cedo demais."
      : "Agora tente uma duração maior ou outra curva.";
    $("status").textContent = "Respire e toque de novo";
    $("resultado").hidden = false;
    $("resultado").innerHTML = `
      <div class="nl-res-topo"><strong>${nota}</strong>${novo && contagem > 1 ? `<span class="nl-recorde">Melhor marca!</span>` : ""}</div>
      <ul class="nl-res-lista">
        <li><b>${forma}%</b><span>parecido com a curva</span></li>
        <li><b>${fx} dB</b><span>do mais fraco ao mais forte</span></li>
        <li><b>${quedas < .05 ? "contínuo" : Math.round(quedas * 100) + "% sem som"}</b><span>som</span></li>
      </ul>
      <p class="nl-dica">${esc(dica)}</p>`;
    desenhar();
  }

  function animar() { desenhar(); if (tent) raf = requestAnimationFrame(animar); }

  async function ligar() {
    if (mic || ligando) return false;
    const M = MT(); if (M) { M.liberar(); M.assumirSom("dinamica", () => desligar(false)); }
    ligando = true; $("principal").disabled = true; $("erro").innerHTML = ""; $("status").textContent = "Ligando o microfone…";
    try { mic = await E().ligar(aoQuadro); }
    catch (err) { $("erro").innerHTML = window.NaipeMic ? window.NaipeMic.htmlAviso(err) : ""; $("status").textContent = "Microfone desligado"; if (M) M.soltarSom("dinamica"); }
    ligando = false; $("principal").disabled = false;
    if (!mic) return false;
    if (!ativa()) { desligar(false); return false; }
    desde = Date.now();
    $("desligar").hidden = false;
    if (M) M.telaAcesa("dinamica", true);
    return true;
  }
  function desligar(oferecer = true) {
    if (tent) { tent = null; cancelAnimationFrame(raf); $("conta").hidden = true; }
    if (mic) { mic.desligar(); mic = null; usado += Date.now() - desde; }
    if (MT()) { MT().soltarSom("dinamica"); MT().telaAcesa("dinamica", gravando); }
    if (construido) { $("principal").textContent = "Ligar o microfone"; $("principal").disabled = false; $("desligar").hidden = true; $("status").textContent = "Microfone desligado"; }
    if (oferecer) oferecerDiario();
  }
  async function comecar() {
    if (tent) return;
    if (!mic && !(await ligar())) return;
    suave = null; $("resultado").hidden = true;
    tent = { t0: mic.ctx.currentTime + CONTAGEM, pontos: [], n: 0, agora: null };
    $("principal").disabled = true; $("principal").textContent = "Tocando…";
    $("status").innerHTML = `Prepare-se · <span>${CURVAS[cfg.curva].n}, ${cfg.dur} s</span>`;
    animar();
  }

  async function oferecerDiario() {
    const min = usado / 60000; if (min < 1 || !app()) return;
    usado = 0; const n = contagem; contagem = 0;
    if (app().marcarAquecimento) app().marcarAquecimento();
    const m = Math.max(1, Math.round(min));
    if (gravando) modoGravacao(false);
    const ok = await app().confirmar("Registrar no Diário?", `Você treinou dinâmica por ${m} min (${n} ${n === 1 ? "tentativa" : "tentativas"}). Quer registrar essa prática no Diário?`, `Registrar ${m} min`);
    if (ok) app().registrarPratica(m, `Dinâmica: ${n} ${n === 1 ? "tentativa" : "tentativas"} de crescendo e diminuendo`);
  }

  function modoGravacao(sim) {
    gravando = sim;
    document.body.classList.toggle("fat-gravando", sim);
    document.querySelector(".din").classList.toggle("gravacao", sim);
    if (MT()) MT().telaAcesa("dinamica", sim || !!mic);
    try {
      if (sim && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      if (!sim && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch { /* iPhone: fica só a tela limpa */ }
    if (sim) { const d = $("gravdica"); d.classList.add("visivel"); setTimeout(() => d.classList.remove("visivel"), 2500); }
    requestAnimationFrame(desenhar);
  }

  function pintar() {
    const l = (DUR.find(d => d[0] === cfg.dur) || DUR[1])[2];
    document.querySelector(".din").dataset.lv = l;
    document.querySelectorAll("#din-durs button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.s === cfg.dur));
    document.querySelectorAll("#din-curvas .frs-chip").forEach(b => b.setAttribute("aria-pressed", b.dataset.c === cfg.curva));
    desenhar();
  }
  function ligarEventos() {
    $("durs").addEventListener("click", e => { const b = e.target.closest("button"); if (!b || tent) return; cfg.dur = +b.dataset.s; guardar(); ultimo = null; pintar(); });
    $("curvas").addEventListener("click", e => { const b = e.target.closest("button"); if (!b || tent) return; cfg.curva = b.dataset.c; guardar(); ultimo = null; pintar(); });
    $("principal").addEventListener("click", () => mic ? comecar() : ligar().then(ok => { if (ok) { $("principal").textContent = "Começar"; $("status").textContent = "Pronto: toque em Começar"; } }));
    $("desligar").addEventListener("click", () => desligar());
    $("grav").addEventListener("click", e => { e.stopPropagation(); modoGravacao(true); });
    $("sairgrav").addEventListener("click", e => { e.stopPropagation(); modoGravacao(false); });
    document.querySelector(".din").addEventListener("click", e => { if (!gravando || e.target.closest("#din-sairgrav")) return; comecar(); });
    addEventListener("resize", () => { if (ativa()) desenhar(); });
  }

  function render() {
    const el = document.getElementById("dinamica-conteudo"); if (!el) return;
    if (!construido) { el.innerHTML = html(); construido = true; ligarEventos(); pintar(); }
    requestAnimationFrame(desenhar);
  }
  window.addEventListener("hashchange", () => { if (ativa()) return; if (gravando) modoGravacao(false); if (mic) desligar(); else oferecerDiario(); });
  if (ativa()) render();
  window.NaipeDinamica = { render, parar: () => desligar(false), estado: () => ({ ligado: !!mic, tocando: !!tent, ultimo: ultimo && ultimo.pontos.length }), _quadro: q => aoQuadro(q), _resultado: () => $("resultado") && $("resultado").textContent };
})();
