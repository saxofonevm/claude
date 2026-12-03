// Intervalos: ouvir e reconhecer, ou tocar o intervalo pedido (o microfone confere).
// Cada intervalo tem uma música de referência para ajudar a memória.
(() => {
  "use strict";
  const app = () => window.NaipeApp;
  const MT = () => window.NaipeMotor;
  const E = () => window.NaipeEscuta;
  const CHAVE = "naipe.intervalos.v1";
  const $ = id => document.getElementById("iv-" + id);
  const ativa = () => /^#\/intervalos/.test(location.hash);
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // Referências: o começo de músicas conhecidas que soam o intervalo
  const IV = [
    { s: 1, n: "2ª menor", c: "2m", sobe: "Tubarão (tema do filme)", desce: "Für Elise (as duas primeiras notas)" },
    { s: 2, n: "2ª maior", c: "2M", sobe: "Parabéns pra Você (“pa-ra-…”)", desce: "Brilha, brilha estrelinha (as duas últimas notas)" },
    { s: 3, n: "3ª menor", c: "3m", sobe: "Greensleeves", desce: "Hey Jude (“Hey Jude”)" },
    { s: 4, n: "3ª maior", c: "3M", sobe: "When the Saints (“Oh, when…”)", desce: "Quinta Sinfonia de Beethoven" },
    { s: 5, n: "4ª justa", c: "4J", sobe: "Lá vem a noiva · Amazing Grace", desce: "" },
    { s: 6, n: "Trítono", c: "4A", sobe: "Maria (West Side Story)", desce: "" },
    { s: 7, n: "5ª justa", c: "5J", sobe: "Brilha, brilha estrelinha (“bri-lha, bri-lha”)", desce: "" },
    { s: 8, n: "6ª menor", c: "6m", sobe: "The Entertainer (Mi → Dó, no começo)", desce: "" },
    { s: 9, n: "6ª maior", c: "6M", sobe: "Jingle Bells (começo da estrofe, em inglês)", desce: "" },
    { s: 10, n: "7ª menor", c: "7m", sobe: "Somewhere (West Side Story)", desce: "" },
    { s: 11, n: "7ª maior", c: "7M", sobe: "Take On Me (refrão)", desce: "" },
    { s: 12, n: "Oitava", c: "8J", sobe: "Somewhere Over the Rainbow (“Some-where”)", desce: "" }
  ];
  const NIVEIS = {
    facil: { n: "Fácil", ivs: [2, 4, 5, 7, 12], dirs: ["sobe"] },
    inter: { n: "Intermediário", ivs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], dirs: ["sobe", "desce"] },
    avanc: { n: "Avançado", ivs: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], dirs: ["sobe", "desce", "junto"] }
  };
  const DIR = { sobe: "subindo", desce: "descendo", junto: "as duas juntas" };

  let cfg = { lvl: "facil", modo: "ouvir", placar: {} };
  try { cfg = { ...cfg, ...JSON.parse(localStorage.getItem(CHAVE) || "{}") }; } catch { /* sem armazenamento */ }
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cfg)); } catch { /* sem armazenamento */ } };
  const sax = () => (app() && app().estado().sax === "Sib") ? "tenor" : "alto";

  let q = null, respondida = false, acertos = 0, tentativas = 0, seq = 0, construido = false, gravando = false;
  let canal = null, mic = null, ouvirDepois = 0, achado = null, ativoDesde = 0, usado = 0;

  function html() {
    return `<div class="frs iv" data-lv="${cfg.lvl}">
  <div class="frs-top"><a class="frs-voltar" href="#/ferramentas" aria-label="Voltar para Ferramentas">‹ Ferramentas</a><div class="frs-marca"><b>Intervalos</b></div><button type="button" class="frs-gravar" id="iv-grav" aria-label="Modo gravação: tela limpa para gravar vídeo">● Gravar</button></div>
  <div class="frs-seg" id="iv-lvl" role="group" aria-label="Nível">${Object.keys(NIVEIS).map(k => `<button type="button" data-l="${k}"><i></i>${NIVEIS[k].n}</button>`).join("")}</div>
  <div class="frs-chips iv-modos" id="iv-modos" role="group" aria-label="Modo">
    <button type="button" class="frs-chip" data-m="ouvir">Ouvir e responder</button>
    <button type="button" class="frs-chip" data-m="tocar">Tocar o intervalo</button>
  </div>
  <section class="frs-palco iv-palco" id="iv-palco" aria-live="polite">
    <div class="frs-status" id="iv-placar">Pronto</div>
    <p class="iv-pergunta" id="iv-pergunta">Toque em Começar</p>
    <p class="iv-sub" id="iv-sub"></p>
    <div class="iv-ouvindo" id="iv-ouvindo" hidden><span class="iv-ponto"></span><strong id="iv-ouvida">…</strong></div>
    <div class="iv-feed" id="iv-feed" hidden></div>
  </section>
  <div class="iv-respostas" id="iv-respostas"></div>
  <div id="iv-erro"></div>
  <div class="iv-acoes">
    <button type="button" class="frs-btn" id="iv-principal">Começar</button>
    <button type="button" class="frs-adj" id="iv-repetir" hidden>Ouvir de novo</button>
  </div>
  <details class="iv-refs"><summary>Músicas para lembrar cada intervalo</summary>
    <ul>${IV.map(i => `<li><b>${i.n}</b><span>Subindo: ${esc(i.sobe)}${i.desce ? `<br>Descendo: ${esc(i.desce)}` : ""}</span></li>`).join("")}</ul>
    <p class="frs-lbl">Toque a nota de baixo e cante a música: o começo dela é o intervalo.</p>
  </details>
  <button type="button" class="frs-sair-grav" id="iv-sairgrav" aria-label="Sair do modo gravação">×</button>
</div>`;
  }

  const nivel = () => NIVEIS[cfg.lvl];
  const sorteia = a => a[Math.floor(Math.random() * a.length)];
  function novaPergunta() {
    const nv = nivel();
    let s, dir;
    do { s = sorteia(nv.ivs); dir = cfg.modo === "tocar" ? sorteia(nv.dirs.filter(d => d !== "junto")) : sorteia(nv.dirs); }
    while (q && q.s === s && q.dir === dir && nv.ivs.length > 1);
    const base = dir === "desce" ? 72 + Math.floor(Math.random() * 8) : 62 + Math.floor(Math.random() * 11); // nota escrita
    const alvo = dir === "desce" ? base - s : base + s;
    q = { s, dir, base, alvo, iv: IV.find(i => i.s === s) };
    respondida = false; achado = null;
  }

  async function prepararSom() {
    const M = MT(); if (!M || !M.liberar()) { app() && app().avisar("Este navegador não toca áudio."); return false; }
    M.assumirSom("intervalos", () => desligarMic());
    if (!canal) canal = M.canal(.9);
    try { await M.carregarSax(sax()); } catch { app() && app().avisar("Não foi possível carregar o som do sax. Confira a internet."); return false; }
    return true;
  }
  async function tocarPergunta(soPrimeira = false) {
    if (!q || !(await prepararSom())) return;
    const M = MT(), t = M.contexto().currentTime + .08, d = .9;
    const junto = q.dir === "junto" && !soPrimeira;
    M.notaSax(sax(), q.base, t, junto ? 1.6 : d, canal, junto ? .6 : .8);
    if (!soPrimeira) M.notaSax(sax(), q.alvo, junto ? t : t + d + .05, junto ? 1.6 : d, canal, junto ? .6 : .8);
    ouvirDepois = (mic ? mic.ctx.currentTime : 0) + (soPrimeira ? d : 2 * d) + .35; // o microfone ignora o som do próprio app
    marcarUso();
  }

  // ---------- telas ----------
  function pintar() {
    const r = document.querySelector(".iv"); if (!r) return;
    r.dataset.lv = cfg.lvl;
    document.querySelectorAll("#iv-lvl button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === cfg.lvl));
    document.querySelectorAll("#iv-modos .frs-chip").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === cfg.modo));
    const pl = cfg.placar[cfg.lvl + cfg.modo];
    $("placar").innerHTML = tentativas ? `Acertos · <span>${acertos} de ${tentativas}</span>${seq > 1 ? ` · sequência ${seq}` : ""}` : pl ? `Melhor sequência · <span>${pl}</span>` : `${nivel().n} · <span>${cfg.modo === "ouvir" ? "ouvir e responder" : "tocar o intervalo"}</span>`;
    const nv = nivel();
    $("respostas").innerHTML = cfg.modo === "ouvir" && q ? nv.ivs.map(s => { const i = IV.find(x => x.s === s); return `<button type="button" class="iv-resp" data-s="${s}"><b>${i.c}</b><span>${i.n}</span></button>`; }).join("") : "";
    $("respostas").hidden = !(cfg.modo === "ouvir" && q);
  }
  function mostrarPergunta() {
    $("feed").hidden = true;
    if (cfg.modo === "ouvir") {
      $("pergunta").textContent = "Qual é o intervalo?";
      $("sub").textContent = `Duas notas, ${DIR[q.dir]}. Escute quantas vezes quiser.`;
      $("ouvindo").hidden = true;
    } else {
      $("pergunta").innerHTML = `Toque uma <b>${esc(q.iv.n)}</b> ${q.dir === "desce" ? "abaixo" : "acima"} de <b>${E().nome(q.base)}</b>`;
      $("sub").textContent = `Ouça o ${E().nome(q.base)}, cante o intervalo baixinho e depois toque a segunda nota.${q.iv[q.dir] ? ` Lembre: ${q.iv[q.dir]}.` : ""}`;
      $("ouvindo").hidden = !mic; $("ouvida").textContent = "…";
    }
    $("principal").textContent = cfg.modo === "ouvir" ? "Ouvir" : mic ? "Ouvir a primeira nota" : "Ligar o microfone";
    $("repetir").hidden = true;
    pintar();
  }
  function mostrarResultado(certo, extra) {
    respondida = true; tentativas++;
    if (certo) { acertos++; seq++; } else seq = 0;
    if (window.NaipeProgresso) window.NaipeProgresso.registrar("iv", certo ? 100 : 0);
    const k = cfg.lvl + cfg.modo; if (seq > (cfg.placar[k] || 0)) { cfg.placar[k] = seq; guardar(); }
    const ref = q.iv[q.dir === "desce" ? "desce" : "sobe"];
    $("feed").hidden = false;
    $("feed").className = "iv-feed " + (certo ? "ok" : "erro");
    $("feed").innerHTML = `<strong>${certo ? "Isso!" : "Quase."} ${esc(q.iv.n)} ${DIR[q.dir]}</strong>
      <span>${E().nome(q.base)} → ${E().nome(q.alvo)}${extra ? ` · ${esc(extra)}` : ""}</span>
      ${ref ? `<small>Para lembrar: ${esc(ref)}</small>` : ""}`;
    $("palco").classList.remove("iv-pisca"); void $("palco").offsetWidth; $("palco").classList.add("iv-pisca");
    $("principal").textContent = "Próximo";
    $("repetir").hidden = false;
    pintar();
    document.querySelectorAll(".iv-resp").forEach(b => { const s = +b.dataset.s; b.classList.toggle("certa", s === q.s); });
  }

  // ---------- microfone (modo tocar) ----------
  async function ligarMic() {
    const M = MT(); if (M) M.liberar();
    $("erro").innerHTML = "";
    try { mic = await E().ligar(aoQuadro); }
    catch (err) { $("erro").innerHTML = window.NaipeMic ? window.NaipeMic.htmlAviso(err) : ""; return false; }
    if (MT()) MT().telaAcesa("intervalos", true);
    return true;
  }
  function desligarMic() {
    if (mic) { mic.desligar(); mic = null; }
    if (MT()) { MT().soltarSom("intervalos"); MT().telaAcesa("intervalos", gravando); }
    if (construido && cfg.modo === "tocar") { $("ouvindo").hidden = true; }
  }
  function aoQuadro(fr) {
    if (cfg.modo !== "tocar" || !q || respondida || fr.t < ouvirDepois) return;
    if (fr.midi === null || fr.rms < 0.02) { achado = null; return; }
    const w = E().escrita(fr.midi, sax()), pc = ((w % 12) + 12) % 12;
    $("ouvida").textContent = E().nome(w);
    if (!achado || achado.pc !== pc) achado = { pc, desde: fr.t };
    else if (fr.t - achado.desde > 0.35) {
      const certo = pc === ((q.alvo % 12) + 12) % 12;
      mostrarResultado(certo, certo ? "o microfone confirmou" : `o app ouviu ${E().nome(w)}`);
      setTimeout(() => tocarPergunta(), 500); // toca o certo para comparar
    }
  }

  // ---------- ações ----------
  async function principal() {
    marcarUso();
    if (!q || respondida) { novaPergunta(); mostrarPergunta(); }
    if (cfg.modo === "tocar" && !mic) { if (!(await ligarMic())) return; mostrarPergunta(); }
    tocarPergunta(cfg.modo === "tocar");
    if (cfg.modo === "tocar") $("repetir").hidden = false;
  }
  function responder(s) {
    if (!q || respondida || cfg.modo !== "ouvir") return;
    const certo = s === q.s;
    mostrarResultado(certo, certo ? "" : `você marcou ${IV.find(i => i.s === s).n}`);
  }

  function marcarUso() { const a = Date.now(); if (ativoDesde && a - ativoDesde < 90000) usado += a - ativoDesde; ativoDesde = a; }
  async function oferecerDiario() {
    marcarUso(); ativoDesde = 0;
    const min = usado / 60000; if (min < 1 || !app()) return;
    usado = 0; const m = Math.max(1, Math.round(min)), a = acertos, t = tentativas;
    if (gravando) modoGravacao(false);
    const ok = await app().confirmar("Registrar no Diário?", `Você treinou intervalos por ${m} min (${a} de ${t} acertos). Quer registrar essa prática no Diário?`, `Registrar ${m} min`);
    if (ok) app().registrarPratica(m, `Intervalos (${NIVEIS[cfg.lvl].n}): ${a} de ${t} acertos`);
  }

  function modoGravacao(sim) {
    gravando = sim;
    document.body.classList.toggle("fat-gravando", sim);
    document.querySelector(".iv").classList.toggle("gravacao", sim);
    if (MT()) MT().telaAcesa("intervalos", sim || !!mic);
    try {
      if (sim && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      if (!sim && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch { /* iPhone: fica só a tela limpa */ }
  }

  function ligarEventos() {
    $("lvl").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; cfg.lvl = b.dataset.l; guardar(); q = null; acertos = tentativas = seq = 0; reiniciar(); });
    $("modos").addEventListener("click", e => { const m = e.target.dataset.m; if (!m) return; cfg.modo = m; guardar(); q = null; acertos = tentativas = seq = 0; if (m === "ouvir") desligarMic(); reiniciar(); });
    $("principal").addEventListener("click", principal);
    $("repetir").addEventListener("click", () => tocarPergunta(cfg.modo === "tocar" && !respondida));
    $("respostas").addEventListener("click", e => { const b = e.target.closest(".iv-resp"); if (b) responder(+b.dataset.s); });
    $("grav").addEventListener("click", () => modoGravacao(true));
    $("sairgrav").addEventListener("click", () => modoGravacao(false));
  }
  function reiniciar() {
    $("feed").hidden = true; $("ouvindo").hidden = true;
    $("pergunta").textContent = "Toque em Começar";
    $("sub").textContent = cfg.modo === "ouvir" ? "O app toca duas notas e você diz qual é o intervalo." : "O app toca a primeira nota e você toca a segunda. O microfone confere.";
    $("principal").textContent = "Começar"; $("repetir").hidden = true;
    pintar();
  }

  function render() {
    const el = document.getElementById("intervalos-conteudo"); if (!el) return;
    if (!construido) { el.innerHTML = html(); construido = true; ligarEventos(); reiniciar(); }
  }
  window.addEventListener("hashchange", () => { if (ativa()) return; if (gravando) modoGravacao(false); desligarMic(); oferecerDiario(); });
  if (ativa()) render();
  window.NaipeIntervalos = { render, parar: desligarMic, estado: () => ({ q, respondida, acertos, tentativas, mic: !!mic }), _quadro: f => aoQuadro(f) };
})();
