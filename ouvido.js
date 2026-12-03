// Tirar de ouvido: o app toca uma frase curta e o aluno descobre as notas tocando no sax.
// O microfone confere nota por nota (vale qualquer oitava). Dá para ouvir de novo, pedir dica ou ver a resposta.
(() => {
  "use strict";
  const app = () => window.NaipeApp;
  const MT = () => window.NaipeMotor;
  const E = () => window.NaipeEscuta;
  const CHAVE = "naipe.ouvido.v1";
  const $ = id => document.getElementById("ouv-" + id);
  const ativa = () => /^#\/tirar-de-ouvido/.test(location.hash);
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const PR = (k, v) => { if (window.NaipeProgresso) window.NaipeProgresso.registrar(k, v); };
  const pc = m => ((m % 12) + 12) % 12;

  const MAIOR = [0, 2, 4, 5, 7, 9, 11];
  // tônicas escritas: Dó, Sol, Fá, Ré, Si♭, Lá, Mi♭, Mi
  const TONS = { facil: [60, 67, 65], inter: [60, 67, 65, 62, 70], avanc: [60, 67, 65, 62, 70, 69, 63, 64] };
  const NIVEIS = {
    facil: { n: "Fácil", notas: [3, 3, 4], saltos: [1, 1, 1, -1, -1, -1, 2, -2], mostraPrimeira: true, crom: 0, bpm: 76 },
    inter: { n: "Intermediário", notas: [4, 5], saltos: [1, 1, -1, -1, 2, -2, 3, -3, 4, -4], mostraPrimeira: true, crom: 0, bpm: 84 },
    avanc: { n: "Avançado", notas: [5, 6], saltos: [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 7, -7], mostraPrimeira: false, crom: .15, bpm: 92 }
  };
  const FAIXA = [60, 81];

  let cfg = { lvl: "facil", tiradas: 0 };
  try { cfg = { ...cfg, ...JSON.parse(localStorage.getItem(CHAVE) || "{}") }; } catch { /* sem armazenamento */ }
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cfg)); } catch { /* sem armazenamento */ } };
  const sax = () => (app() && app().estado().sax === "Sib") ? "tenor" : "alto";

  let fr = null, construido = false, gravando = false, canal = null, mic = null, ligando = false;
  let ouvirDepois = 0, achado = null, livre = true, silDesde = 0, ativoDesde = 0, usado = 0, feitas = 0, erroTimer = 0;

  const sorteia = a => a[Math.floor(Math.random() * a.length)];
  // frase nova: passeio pela escala maior (com um cromatismo de vez em quando no avançado)
  function novaFrase() {
    const nv = NIVEIS[cfg.lvl], ton = sorteia(TONS[cfg.lvl]), n = sorteia(nv.notas);
    const graus = []; for (let o = -1; o <= 2; o++) MAIOR.forEach(i => { const m = ton + 12 * o + i; if (m >= FAIXA[0] && m <= FAIXA[1]) graus.push(m); });
    let i = graus.indexOf(ton + (ton < 64 ? 12 : 0)); if (i < 0) i = graus.indexOf(ton);
    if (!nv.mostraPrimeira) i = Math.max(0, Math.min(graus.length - 1, i + sorteia([0, 2, 4, -3])));
    const notas = [graus[i]];
    for (let k = 1; k < n; k++) {
      let j, t = 0; do { j = i + sorteia(nv.saltos); t++; } while ((j < 0 || j >= graus.length || graus[j] === notas[notas.length - 1]) && t < 30);
      if (j < 0 || j >= graus.length) j = i + (i > 0 ? -1 : 1);
      i = j; let m = graus[i];
      if (nv.crom && Math.random() < nv.crom && k < n - 1) { const c = m + sorteia([1, -1]); if (c >= FAIXA[0] && c <= FAIXA[1] && !MAIOR.includes(pc(c - ton)) && c !== notas[notas.length - 1]) m = c; }
      notas.push(m);
    }
    fr = { ton, notas, pos: nv.mostraPrimeira ? 1 : 0, estado: notas.map((_, k) => k === 0 && nv.mostraPrimeira ? "dada" : ""), dicas: 0, erros: 0, fim: false };
    achado = null; livre = true;
  }

  function html() {
    return `<div class="frs iv ouv" data-lv="${cfg.lvl}">
  <div class="frs-top"><a class="frs-voltar" href="#/ferramentas" aria-label="Voltar para Ferramentas">‹ Ferramentas</a><div class="frs-marca"><b>Tirar</b> de ouvido</div><button type="button" class="frs-gravar" id="ouv-grav" aria-label="Modo gravação: tela limpa para gravar vídeo">● Gravar</button></div>
  <div class="frs-seg" id="ouv-lvl" role="group" aria-label="Nível">${Object.keys(NIVEIS).map(k => `<button type="button" data-l="${k}"><i></i>${NIVEIS[k].n}</button>`).join("")}</div>
  <section class="frs-palco iv-palco ouv-palco" id="ouv-palco" aria-live="polite">
    <div class="frs-status" id="ouv-status">Pronto</div>
    <p class="iv-pergunta" id="ouv-pergunta">Descubra a frase tocando</p>
    <p class="iv-sub" id="ouv-sub">O app toca uma frase curta. Você procura as notas no sax, uma por vez. O microfone avisa quando acertar.</p>
    <div class="ouv-slots" id="ouv-slots"></div>
    <div class="iv-ouvindo" id="ouv-ouvindo" hidden><span class="iv-ponto"></span><strong id="ouv-ouvida">…</strong></div>
    <div class="iv-feed" id="ouv-feed" hidden></div>
  </section>
  <div id="ouv-erro"></div>
  <div class="iv-acoes">
    <button type="button" class="frs-btn" id="ouv-principal">Começar</button>
    <button type="button" class="frs-adj" id="ouv-repetir" hidden>Ouvir de novo</button>
  </div>
  <div class="frs-chips ouv-ajuda" id="ouv-ajuda" hidden>
    <button type="button" class="frs-chip" id="ouv-devagar">Ouvir devagar</button>
    <button type="button" class="frs-chip" id="ouv-dica">Dica: próxima nota</button>
    <button type="button" class="frs-chip" id="ouv-resposta">Mostrar resposta</button>
  </div>
  <p class="frs-lbl">Use fone de ouvido se puder: assim o microfone escuta só o seu sax. Vale qualquer oitava.</p>
  <button type="button" class="frs-sair-grav" id="ouv-sairgrav" aria-label="Sair do modo gravação">×</button>
</div>`;
  }

  function pintarSlots() {
    if (!fr) { $("slots").innerHTML = ""; return; }
    $("slots").innerHTML = fr.notas.map((m, k) => {
      const st = fr.estado[k], mostra = st || fr.fim;
      return `<span class="ouv-slot${st ? " " + st : ""}${k === fr.pos && !fr.fim ? " atual" : ""}">${mostra ? esc(E().nome(m)) : "?"}</span>`;
    }).join("");
  }
  function pintar() {
    const r = document.querySelector(".ouv"); if (!r) return;
    r.dataset.lv = cfg.lvl;
    document.querySelectorAll("#ouv-lvl button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === cfg.lvl));
    $("status").innerHTML = feitas ? `Frases tiradas · <span>${feitas}</span>` : cfg.tiradas ? `Total de frases tiradas · <span>${cfg.tiradas}</span>` : `${NIVEIS[cfg.lvl].n} · <span>frases de ${NIVEIS[cfg.lvl].notas.join(" a ").replace(/(\d) a \1/, "$1")} notas</span>`;
    pintarSlots();
    $("ajuda").hidden = !fr || fr.fim;
    $("repetir").hidden = !fr;
    $("ouvindo").hidden = !mic || !fr || fr.fim;
  }

  async function prepararSom() {
    const M = MT(); if (!M || !M.liberar()) { app() && app().avisar("Este navegador não toca áudio."); return false; }
    M.assumirSom("ouvido", () => desligarMic());
    if (!canal) canal = M.canal(.9);
    try { await M.carregarSax(sax()); } catch { app() && app().avisar("Não foi possível carregar o som do sax. Confira a internet."); return false; }
    return true;
  }
  async function tocarFrase(lento = false) {
    if (!fr || !(await prepararSom())) return;
    const M = MT(), b = 60 / (NIVEIS[cfg.lvl].bpm * (lento ? .6 : 1)), t0 = M.contexto().currentTime + .1;
    fr.notas.forEach((m, k) => M.notaSax(sax(), m, t0 + k * b, b * .92, canal, k === 0 ? .85 : .75));
    const dur = fr.notas.length * b + .45;
    ouvirDepois = (mic ? mic.ctx.currentTime : 0) + dur; // o microfone ignora o som do próprio app
    achado = null; livre = false; marcarUso();
  }

  async function ligarMic() {
    if (mic || ligando) return !!mic;
    const M = MT(); if (M) M.liberar();
    ligando = true; $("erro").innerHTML = "";
    try { mic = await E().ligar(aoQuadro); }
    catch (err) { $("erro").innerHTML = window.NaipeMic ? window.NaipeMic.htmlAviso(err) : ""; }
    ligando = false;
    if (mic && !ativa()) { desligarMic(); return false; }
    if (mic && MT()) MT().telaAcesa("ouvido", true);
    return !!mic;
  }
  function desligarMic() {
    if (mic) { mic.desligar(); mic = null; }
    if (MT()) { MT().soltarSom("ouvido"); MT().telaAcesa("ouvido", gravando); }
    if (construido) pintar();
  }

  // Uma nota conta quando fica estável por 0,3 s; para contar a próxima, o aluno precisa parar ou mudar de nota.
  function aoQuadro(q) {
    if (!fr || fr.fim || q.t < ouvirDepois) return;
    if (q.midi === null || q.rms < 0.02) { if (!silDesde) silDesde = q.t; if (q.t - silDesde > 0.08) { livre = true; achado = null; } return; }
    silDesde = 0;
    const w = E().escrita(q.midi, sax()), p = pc(w);
    $("ouvida").textContent = E().nome(w);
    if (!achado || achado.pc !== p) { achado = { pc: p, desde: q.t }; if (!livre && achado) livre = true; return; }
    if (!livre || q.t - achado.desde < 0.3) return;
    livre = false;
    const alvo = fr.notas[fr.pos];
    if (p === pc(alvo)) acertou(); else errou(w);
  }
  function acertou() {
    if (fr.estado[fr.pos] !== "dica") fr.estado[fr.pos] = fr.estado[fr.pos] === "errou" ? "depois" : "ok";
    else fr.estado[fr.pos] = "dica-ok";
    fr.pos++;
    $("feed").hidden = true;
    if (fr.pos >= fr.notas.length) concluir(false); else pintar();
  }
  function errou(w) {
    if (!fr.estado[fr.pos]) fr.estado[fr.pos] = "errou";
    fr.erros++;
    $("feed").hidden = false; $("feed").className = "iv-feed erro";
    $("feed").innerHTML = `<strong>Não é ${esc(E().nome(w))}</strong><span>Ouça de novo e tente outra nota.</span>`;
    clearTimeout(erroTimer); erroTimer = setTimeout(() => { if (construido) $("feed").hidden = true; }, 2200);
    pintarSlots();
  }
  function concluir(revelada) {
    fr.fim = true;
    const conta = fr.notas.map((_, k) => k).filter(k => fr.estado[k] !== "dada");
    const dePrimeira = conta.filter(k => fr.estado[k] === "ok").length;
    const pct = conta.length ? dePrimeira / conta.length * 100 : 0;
    PR("ouv", pct);
    if (!revelada) { feitas++; cfg.tiradas++; guardar(); }
    $("feed").hidden = false; $("feed").className = "iv-feed " + (revelada ? "erro" : "ok");
    $("feed").innerHTML = `<strong>${revelada ? "Esta era a frase" : pct === 100 ? "Tirou tudo de primeira!" : "Frase tirada!"}</strong>
      <span>${fr.notas.map(m => esc(E().nome(m))).join(" · ")}</span>
      <small>${dePrimeira} de ${conta.length} ${conta.length === 1 ? "nota" : "notas"} de primeira${fr.dicas ? ` · ${fr.dicas} ${fr.dicas === 1 ? "dica" : "dicas"}` : ""}</small>`;
    $("palco").classList.remove("iv-pisca"); void $("palco").offsetWidth; $("palco").classList.add("iv-pisca");
    $("principal").textContent = "Próxima frase";
    pintar();
    setTimeout(() => { if (fr && fr.fim && ativa()) tocarFrase(); }, 600); // toca a frase de novo para fixar
  }

  async function principal() {
    marcarUso();
    if (!fr || fr.fim) { novaFrase(); $("feed").hidden = true; $("pergunta").textContent = "Que frase é essa?"; }
    $("principal").textContent = "Ouvir a frase";
    $("sub").textContent = NIVEIS[cfg.lvl].mostraPrimeira ? `A primeira nota é ${E().nome(fr.notas[0])}. Descubra as outras tocando.` : "Descubra todas as notas, começando pela primeira.";
    pintar();
    if (!mic) await ligarMic();
    pintar();
    tocarFrase();
  }
  function dica() {
    if (!fr || fr.fim) return;
    fr.dicas++; fr.estado[fr.pos] = "dica";
    $("feed").hidden = false; $("feed").className = "iv-feed";
    $("feed").innerHTML = `<strong>Próxima nota: ${esc(E().nome(fr.notas[fr.pos]))}</strong><span>Agora toque essa nota para seguir.</span>`;
    pintarSlots();
  }
  function resposta() {
    if (!fr || fr.fim) return;
    fr.notas.forEach((_, k) => { if (!fr.estado[k]) fr.estado[k] = "revelada"; });
    concluir(true);
  }

  function marcarUso() { const a = Date.now(); if (ativoDesde && a - ativoDesde < 90000) usado += a - ativoDesde; ativoDesde = a; }
  async function oferecerDiario() {
    marcarUso(); ativoDesde = 0;
    const min = usado / 60000; if (min < 1 || !app()) return;
    usado = 0; const m = Math.max(1, Math.round(min)), n = feitas;
    if (gravando) modoGravacao(false);
    const ok = await app().confirmar("Registrar no Diário?", `Você tirou de ouvido por ${m} min (${n} ${n === 1 ? "frase" : "frases"}). Quer registrar essa prática no Diário?`, `Registrar ${m} min`);
    if (ok) app().registrarPratica(m, `Tirar de ouvido (${NIVEIS[cfg.lvl].n}): ${n} ${n === 1 ? "frase" : "frases"}`);
  }

  function modoGravacao(sim) {
    gravando = sim;
    document.body.classList.toggle("fat-gravando", sim);
    document.querySelector(".ouv").classList.toggle("gravacao", sim);
    if (MT()) MT().telaAcesa("ouvido", sim || !!mic);
    try {
      if (sim && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      if (!sim && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch { /* iPhone: fica só a tela limpa */ }
  }

  function ligarEventos() {
    $("lvl").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; cfg.lvl = b.dataset.l; guardar(); fr = null; feitas = 0; reiniciar(); });
    $("principal").addEventListener("click", () => (!fr || fr.fim || !mic) ? principal() : tocarFrase());
    $("repetir").addEventListener("click", () => tocarFrase());
    $("devagar").addEventListener("click", () => tocarFrase(true));
    $("dica").addEventListener("click", dica);
    $("resposta").addEventListener("click", resposta);
    $("grav").addEventListener("click", () => modoGravacao(true));
    $("sairgrav").addEventListener("click", () => modoGravacao(false));
  }
  function reiniciar() {
    $("feed").hidden = true;
    $("pergunta").textContent = "Descubra a frase tocando";
    $("sub").textContent = "O app toca uma frase curta. Você procura as notas no sax, uma por vez. O microfone avisa quando acertar.";
    $("principal").textContent = "Começar";
    pintar();
  }

  function render() {
    const el = document.getElementById("ouvido-conteudo"); if (!el) return;
    if (!construido) { el.innerHTML = html(); construido = true; ligarEventos(); reiniciar(); }
  }
  window.addEventListener("hashchange", () => { if (ativa()) return; if (gravando) modoGravacao(false); desligarMic(); oferecerDiario(); });
  if (ativa()) render();
  window.NaipeOuvido = { render, parar: desligarMic, estado: () => ({ fr, mic: !!mic, feitas }), _quadro: q => aoQuadro(q), _nova: () => { novaFrase(); return fr; } };
})();
