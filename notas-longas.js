// Notas longas: o aluno sustenta uma nota e o app mostra, ao vivo, a afinação ao longo do tempo,
// quantos segundos ele segurou e se o volume ficou constante. Guarda o recorde de cada nota.
(() => {
  "use strict";
  const app = () => window.NaipeApp;
  const MT = () => window.NaipeMotor;
  const E = () => window.NaipeEscuta;
  const CHAVE = "naipe.notaslongas.v1";
  const $ = id => document.getElementById("nl-" + id);
  const ativa = () => /^#\/notas-longas/.test(location.hash);
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let cfg = { meta: 15, nota: "", rec: {}, total: 0 };
  try { cfg = { ...cfg, ...JSON.parse(localStorage.getItem(CHAVE) || "{}") }; } catch { /* sem armazenamento */ }
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cfg)); } catch { /* sem armazenamento */ } };
  const sax = () => (app() && app().estado().sax === "Sib") ? "tenor" : "alto";
  const PR = (k, v) => { if (window.NaipeProgresso) window.NaipeProgresso.registrar(k, v); };
  const METAS = [[8, "8 s", "facil"], [15, "15 s", "inter"], [30, "30 s", "avanc"]];

  let canalSom = null, mic = null, ligando = false, construido = false, gravando = false;
  let tent = null, ultimo = null, desde = 0, usado = 0, contagem = 0;

  function html() {
    return `<div class="frs nl" data-lv="${(METAS.find(m => m[0] === cfg.meta) || METAS[1])[2]}">
  <div class="frs-top"><a class="frs-voltar" href="#/ferramentas" aria-label="Voltar para Ferramentas">‹ Ferramentas</a><div class="frs-marca"><b>Notas</b> longas</div><button type="button" class="frs-gravar" id="nl-grav" aria-label="Modo gravação: tela limpa para gravar vídeo">● Gravar</button></div>
  <p class="nl-intro">Segure uma nota o máximo que conseguir, com som cheio e afinado. O app ouve pelo microfone.</p>
  <div class="frs-seg" id="nl-metas" role="group" aria-label="Meta de tempo">${METAS.map(([s, t, l]) => `<button type="button" data-l="${l}" data-s="${s}"><i></i>Meta ${t}</button>`).join("")}</div>
  <div class="nl-linha">
    <select id="nl-nota" aria-label="Nota que você vai tocar"><option value="">Qualquer nota</option>${E().NOMES.map((n, i) => `<option value="${i}">${n}</option>`).join("")}</select>
    <button type="button" class="frs-chip" id="nl-ouvir">Ouvir a nota</button>
  </div>
  <section class="frs-palco nl-palco" id="nl-palco" aria-live="polite">
    <div class="frs-status" id="nl-status">Microfone desligado</div>
    <div class="nl-centro">
      <div><div class="frs-nota" id="nl-nota-grande">–</div><div class="frs-oct" id="nl-cents">afinação</div></div>
      <div class="nl-tempo"><strong id="nl-tempo">0,0</strong><span id="nl-meta">de ${cfg.meta} s</span></div>
    </div>
    <div class="nl-barra"><span id="nl-barra"></span></div>
    <canvas id="nl-grafico" class="nl-grafico" height="150" aria-label="Gráfico da afinação ao longo da nota"></canvas>
    <div class="nl-legenda"><span><i class="ok"></i>afinado (±10)</span><span><i class="alto"></i>alto</span><span><i class="baixo"></i>baixo</span><span><i class="vol"></i>volume</span></div>
  </section>
  <div class="nl-resultado" id="nl-resultado" hidden></div>
  <div id="nl-erro"></div>
  <button type="button" class="frs-btn nl-ligar" id="nl-ligar">Ligar o microfone</button>
  <div class="nl-recordes" id="nl-recordes"></div>
  <button type="button" class="frs-sair-grav" id="nl-sairgrav" aria-label="Sair do modo gravação">×</button>
  <p class="frs-grav-dica" id="nl-gravdica">Toque na tela para ligar ou desligar o microfone</p>
</div>`;
  }

  // ---------- gráfico ----------
  function desenhar() {
    const cv = $("grafico"); if (!cv) return;
    const w = cv.clientWidth || 300, h = cv.clientHeight || 150, dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
    const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    const cs = getComputedStyle(cv), cor = v => cs.getPropertyValue(v).trim();
    const meio = h / 2, escala = (h / 2 - 8) / 50;
    // faixa afinada e linhas guia
    g.fillStyle = "rgba(61,255,168,.10)"; g.fillRect(0, meio - 10 * escala, w, 20 * escala);
    g.strokeStyle = "rgba(255,255,255,.12)"; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(0, meio); g.lineTo(w, meio); g.stroke(); g.setLineDash([]);
    g.fillStyle = cor("--muted") || "#999"; g.font = "11px Outfit, sans-serif"; g.fillText("+50", 4, 12); g.fillText("−50", 4, h - 4);
    const p = (tent || ultimo || {}).pontos; if (!p || !p.length) return;
    const t0 = p[0].t, dur = Math.max(cfg.meta, p[p.length - 1].t - t0 + .5), X = t => 30 + (t - t0) / dur * (w - 36);
    // marca da meta
    const xm = X(t0 + cfg.meta); g.strokeStyle = "rgba(255,212,92,.55)"; g.beginPath(); g.moveTo(xm, 0); g.lineTo(xm, h); g.stroke();
    // volume
    const vmax = Math.max(...p.map(q => q.rms), .05);
    g.fillStyle = "rgba(255,255,255,.07)"; g.beginPath(); g.moveTo(X(p[0].t), h);
    p.forEach(q => g.lineTo(X(q.t), h - (q.rms / vmax) * (h * .35))); g.lineTo(X(p[p.length - 1].t), h); g.fill();
    // afinação
    g.lineWidth = 2.5; g.lineCap = "round";
    for (let i = 1; i < p.length; i++) {
      const a = p[i - 1], b = p[i]; if (b.t - a.t > .2) continue;
      const c = b.c; g.strokeStyle = Math.abs(c) <= 10 ? "#3dffa8" : c > 0 ? "#ff7a3d" : "#ffd45c";
      g.beginPath(); g.moveTo(X(a.t), meio - Math.max(-50, Math.min(50, a.c)) * escala); g.lineTo(X(b.t), meio - Math.max(-50, Math.min(50, c)) * escala); g.stroke();
    }
  }

  // ---------- escuta ----------
  function aoQuadro(q) {
    const som = q.midi !== null && q.rms > 0.02;
    if (som) {
      const escrita = E().escrita(q.midi, sax());
      if (!tent) { tent = { pontos: [], notas: {}, inicio: q.t }; ultimo = null; $("resultado").hidden = true; }
      tent.silencio = 0;
      tent.pontos.push({ t: q.t, c: q.cents, rms: q.rms });
      const pc = ((escrita % 12) + 12) % 12; tent.notas[pc] = (tent.notas[pc] || 0) + 1;
      $("nota-grande").textContent = E().nome(escrita);
      $("cents").textContent = Math.abs(q.cents) <= 10 ? `afinado (${q.cents > 0 ? "+" : ""}${q.cents})` : q.cents > 0 ? `alto +${q.cents}: puxe a boquilha` : `baixo ${q.cents}: empurre a boquilha`;
      $("cents").className = "frs-oct " + (Math.abs(q.cents) <= 10 ? "ok" : q.cents > 0 ? "alto" : "baixo");
      const dur = q.t - tent.inicio;
      $("tempo").textContent = dur.toFixed(1).replace(".", ",");
      $("barra").style.width = Math.min(100, dur / cfg.meta * 100) + "%";
      if (dur >= cfg.meta && !tent.meta) { tent.meta = true; $("palco").classList.add("nl-meta-ok"); $("status").innerHTML = `<span>Meta batida!</span> Continue o quanto aguentar`; }
      else if (!tent.meta) $("status").innerHTML = `Segurando… <span>${cfg.meta} s</span> é a meta`;
    } else if (tent) {
      tent.silencio = tent.silencio || q.t;
      if (q.t - tent.silencio > 0.4) finalizar(tent.silencio);
    }
    desenhar();
  }

  function finalizar(fim) {
    const t = tent; tent = null; $("palco").classList.remove("nl-meta-ok");
    const dur = fim - t.inicio;
    if (dur < 1.5 || t.pontos.length < 10) { $("status").textContent = "Toque uma nota longa"; return; }
    ultimo = t; contagem++;
    const p = t.pontos.filter(q => q.t <= fim);
    const afinado = p.filter(q => Math.abs(q.c) <= 10).length / p.length;
    const media = p.reduce((a, q) => a + q.c, 0) / p.length;
    const mr = p.reduce((a, q) => a + q.rms, 0) / p.length;
    const cv = Math.sqrt(p.reduce((a, q) => a + (q.rms - mr) ** 2, 0) / p.length) / (mr || 1);
    const pc = +Object.entries(t.notas).sort((a, b) => b[1] - a[1])[0][0], nome = E().nome(pc);
    const alvo = cfg.nota === "" ? null : +cfg.nota;
    const recAnt = cfg.rec[nome] || 0, recorde = dur > recAnt && (alvo === null || alvo === pc);
    if (recorde) cfg.rec[nome] = Math.round(dur * 10) / 10;
    cfg.total++; guardar();
    PR("nl", dur); PR("nla", afinado * 100);
    const volume = cv < 0.18 ? "constante" : cv < 0.35 ? "oscilou um pouco" : "oscilou bastante";
    const tend = Math.abs(media) <= 6 ? "no centro" : media > 0 ? `puxando para cima (+${Math.round(media)})` : `puxando para baixo (${Math.round(media)})`;
    $("resultado").hidden = false;
    $("resultado").innerHTML = `
      <div class="nl-res-topo"><strong>${dur.toFixed(1).replace(".", ",")} s em ${esc(nome)}</strong>${recorde ? `<span class="nl-recorde">Novo recorde!</span>` : t.meta ? `<span class="nl-recorde">Meta batida</span>` : ""}</div>
      ${alvo !== null && alvo !== pc ? `<p class="nl-aviso">A nota escolhida era ${esc(E().nome(alvo))}, mas o app ouviu ${esc(nome)}.</p>` : ""}
      <ul class="nl-res-lista">
        <li><b>${Math.round(afinado * 100)}%</b><span>do tempo afinado</span></li>
        <li><b>${tend}</b><span>afinação média</span></li>
        <li><b>${volume}</b><span>volume</span></li>
      </ul>
      <p class="nl-dica">${afinado < .5 ? "Dica: firme o apoio do ar e mantenha a embocadura parada; não morda a palheta." : cv >= .35 ? "Dica: pense em um ar contínuo, como um fio, do começo ao fim da nota." : dur < cfg.meta ? "Boa! Respire fundo antes e gaste o ar devagar para chegar na meta." : "Muito bem! Tente outra nota ou suba a meta."}</p>`;
    $("status").textContent = "Respire e toque a próxima";
    desenharRecordes(); desenhar();
  }

  function desenharRecordes() {
    const r = Object.entries(cfg.rec).sort((a, b) => b[1] - a[1]);
    $("recordes").innerHTML = r.length ? `<h3>Seus recordes</h3><ul>${r.map(([n, s]) => `<li><span>${esc(n)}</span><b>${String(s).replace(".", ",")} s</b></li>`).join("")}</ul>` : "";
  }

  async function ligar() {
    if (mic || ligando) return;
    const M = MT(); if (M) { M.liberar(); M.assumirSom("notaslongas", () => desligar(false)); }
    ligando = true; $("ligar").disabled = true; $("erro").innerHTML = ""; $("status").textContent = "Ligando o microfone…";
    try { mic = await E().ligar(aoQuadro); }
    catch (err) { $("erro").innerHTML = window.NaipeMic ? window.NaipeMic.htmlAviso(err) : ""; $("status").textContent = "Microfone desligado"; if (M) M.soltarSom("notaslongas"); }
    ligando = false; $("ligar").disabled = false;
    if (!mic) return;
    if (!ativa()) { desligar(false); return; }
    desde = Date.now();
    $("ligar").textContent = "Desligar o microfone"; $("ligar").classList.add("stop");
    $("status").textContent = "Toque uma nota longa";
    if (M) M.telaAcesa("notaslongas", true);
  }
  function desligar(oferecer = true) {
    if (tent) finalizar(tent.silencio || (tent.pontos.length ? tent.pontos[tent.pontos.length - 1].t : tent.inicio));
    if (mic) { mic.desligar(); mic = null; usado += Date.now() - desde; }
    if (MT()) { MT().soltarSom("notaslongas"); MT().telaAcesa("notaslongas", gravando); }
    if (construido) { $("ligar").textContent = "Ligar o microfone"; $("ligar").classList.remove("stop"); $("status").textContent = "Microfone desligado"; }
    if (oferecer) oferecerDiario();
  }
  async function oferecerDiario() {
    const min = usado / 60000; if (min < 1 || !app()) return;
    usado = 0; const n = contagem; contagem = 0;
    if (app().marcarAquecimento) app().marcarAquecimento(); // 1 minuto de notas longas conta como o aquecimento do dia
    const m = Math.max(1, Math.round(min));
    if (gravando) modoGravacao(false);
    const melhor = Object.entries(cfg.rec).sort((a, b) => b[1] - a[1])[0];
    const ok = await app().confirmar("Registrar no Diário?", `Você fez ${m} min de notas longas (${n} ${n === 1 ? "nota" : "notas"}). Quer registrar essa prática no Diário?`, `Registrar ${m} min`);
    if (ok) {
      app().registrarPratica(m, `Notas longas: ${n} ${n === 1 ? "nota" : "notas"}${melhor ? `, recorde ${String(melhor[1]).replace(".", ",")} s em ${melhor[0]}` : ""}`);
    }
  }

  async function ouvir() {
    if (cfg.nota === "") { app() && app().avisar("Escolha uma nota para ouvir."); return; }
    const M = MT(); if (!M || !M.liberar()) return;
    try { await M.carregarSax(sax()); } catch { app() && app().avisar("Não foi possível carregar o som do sax."); return; }
    const midi = 67 + ((+cfg.nota - 7 + 12) % 12); // nota escrita entre Sol 4 e Fá♯ 5 (região confortável)
    if (!canalSom) canalSom = M.canal(.9);
    M.notaSax(sax(), midi, M.contexto().currentTime + .05, 2, canalSom, .8);
  }

  function modoGravacao(sim) {
    gravando = sim;
    document.body.classList.toggle("fat-gravando", sim);
    document.querySelector(".nl").classList.toggle("gravacao", sim);
    if (MT()) MT().telaAcesa("notaslongas", sim || !!mic);
    try {
      if (sim && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      if (!sim && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch { /* iPhone: fica só a tela limpa */ }
    if (sim) { const d = $("gravdica"); d.classList.add("visivel"); setTimeout(() => d.classList.remove("visivel"), 2500); }
    requestAnimationFrame(desenhar);
  }

  function ligarEventos() {
    $("metas").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; cfg.meta = +b.dataset.s; guardar(); pintarMetas(); });
    $("nota").addEventListener("change", () => { cfg.nota = $("nota").value; guardar(); });
    $("ouvir").addEventListener("click", ouvir);
    $("ligar").addEventListener("click", () => mic ? desligar() : ligar());
    $("grav").addEventListener("click", () => modoGravacao(true));
    $("sairgrav").addEventListener("click", e => { e.stopPropagation(); modoGravacao(false); });
    document.querySelector(".nl").addEventListener("click", e => { if (!gravando || e.target.closest("#nl-sairgrav")) return; mic ? desligar() : ligar(); });
    addEventListener("resize", () => { if (ativa()) desenhar(); });
  }
  function pintarMetas() {
    const l = (METAS.find(m => m[0] === cfg.meta) || METAS[1])[2];
    document.querySelector(".nl").dataset.lv = l;
    document.querySelectorAll("#nl-metas button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.s === cfg.meta));
    $("meta").textContent = `de ${cfg.meta} s`;
    desenhar();
  }

  function render() {
    const el = document.getElementById("notas-longas-conteudo"); if (!el) return;
    if (!construido) { el.innerHTML = html(); construido = true; ligarEventos(); $("nota").value = cfg.nota; pintarMetas(); desenharRecordes(); }
    requestAnimationFrame(desenhar);
  }

  window.addEventListener("hashchange", () => { if (ativa()) return; if (gravando) modoGravacao(false); if (mic) desligar(); else oferecerDiario(); });
  if (ativa()) render();
  window.NaipeNotasLongas = { render, parar: () => desligar(false), estado: () => ({ ligado: !!mic, tentativa: !!tent, ultimo: ultimo && ultimo.pontos.length, rec: cfg.rec }), _quadro: q => aoQuadro(q) };
})();
