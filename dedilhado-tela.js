// Dedilhado na tela: o aluno escolhe a nota e vê as chaves acesas no desenho do sax (dedilhado.js).
// Os dedilhados vêm de conteudo/dedilhados.json (revisados pelo Tiago). Enquanto "publicado" for false,
// a tela só abre pela prévia: #/dedilhado/previa (fica lembrado neste aparelho).
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const app = () => window.NaipeApp;
  const MT = () => window.NaipeMotor;
  const DD = () => window.NaipeDedilhado;
  const CHAVE = "naipe.dedilhado.v1", PREVIA = "naipe.dedilhado.previa";
  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const SAX = [["alto", "Alto"], ["tenor", "Tenor"], ["soprano", "Soprano"]];

  // Regiões, como o aluno pensa: sem oitava, com oitava, e as notas das 3 Marias
  const REGIOES = [
    ["Sem chave de oitava", n => n.midi <= 73],
    ["Com chave de oitava", n => n.midi >= 74 && n.midi <= 85],
    ["3 Marias e Fá de frente", n => n.midi >= 86]
  ];
  // Sequências do modo passagem (notas escritas; sobem e descem)
  const SEQ = {
    do: ["Escala de Dó maior", "C4 D4 E4 F4 G4 A4 B4 C5"],
    fa: ["Escala de Fá maior", "F4 G4 A4 Bb4 C5 D5 E5 F5"],
    sol: ["Escala de Sol maior", "G4 A4 B4 C5 D5 E5 F#5 G5"],
    sib: ["Escala de Si♭ maior", "Bb3 C4 D4 Eb4 F4 G4 A4 Bb4"],
    re: ["Escala de Ré maior (aguda)", "D5 E5 F#5 G5 A5 B5 C#6 D6"],
    cromG: ["Cromática sem oitava", "Bb3 B3 C4 C#4 D4 Eb4 E4 F4 F#4 G4 G#4 A4 Bb4 B4 C5 C#5"],
    cromA: ["Cromática com oitava e 3 Marias", "D5 Eb5 E5 F5 F#5 G5 G#5 A5 Bb5 B5 C6 C#6 D6 Eb6 E6 F6 F#6"]
  };

  // ---------- Ajustes salvos ----------
  const saxDoApp = () => { const s = app() && app().estado().sax; return s === "Sib" ? "tenor" : "alto"; };
  const padrao = { nota: "G4", sax: null, bpm: 60, seq: "do", som: true };
  let cfg = { ...padrao };
  try { cfg = { ...padrao, ...JSON.parse(localStorage.getItem(CHAVE) || "{}") }; } catch { /* sem armazenamento */ }
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cfg)); } catch { /* sem armazenamento */ } };
  const sax = () => cfg.sax || saxDoApp();
  const previa = () => { try { return localStorage.getItem(PREVIA) === "1"; } catch { return false; } };

  // ---------- Dados ----------
  let DADOS = null, carregando = null;
  function carregar() {
    if (DADOS) return Promise.resolve(DADOS);
    if (!carregando) carregando = fetch("conteudo/dedilhados.json", { cache: "no-cache" }).then(r => r.json())
      .then(d => { d.notas.forEach(n => { n.midi = MT().notas.midiDe(n.id); }); return (DADOS = d); })
      .catch(() => (DADOS = { notas: [], publicado: false }));
    return carregando;
  }
  const notas = () => (DADOS && DADOS.notas) || [];
  const nota = id => notas().find(n => n.id === id);
  let atual = { id: cfg.nota, ded: 0 };

  // ---------- Áudio: ouvir a nota e modo passagem ----------
  let ctx = null, canalClique = null, canalSax = null, relogio = null, tocando = false, proxima = 0, fila = [], passo = 0, contagem = 0;
  const lista = () => { const s = SEQ[cfg.seq][1].split(" "); return [...s, ...s.slice(1, -1).reverse()]; };

  async function prepararAudio() {
    const M = MT();
    if (!M || !M.liberar()) { app() && app().avisar("Este navegador não tem suporte a áudio."); return false; }
    ctx = M.contexto();
    if (!canalClique) canalClique = M.canal(0.55);
    if (!canalSax) canalSax = M.canal(0.9);
    try { await M.carregarSax(sax()); } catch { app() && app().avisar("Não foi possível carregar o som do sax. Confira a internet."); return false; }
    return true;
  }
  async function ouvir() {
    const n = nota(atual.id); if (!n) return;
    if (!(await prepararAudio())) return;
    MT().notaSax(sax(), n.midi, ctx.currentTime + 0.03, 1.4, canalSax, 0.85);
  }

  function agendar() {
    const spb = 60 / cfg.bpm, l = lista();
    while (proxima < ctx.currentTime + MT().ADIANTE) {
      if (contagem < 4) { // 1 compasso de contagem antes de começar
        MT().clique(proxima, contagem === 0 ? "um" : "conta", canalClique);
        fila.push({ t: proxima, conta: 4 - contagem });
        contagem++;
      } else {
        const id = l[passo % l.length], n = nota(id);
        MT().clique(proxima, passo % 4 === 0 ? "um" : "normal", canalClique);
        if (cfg.som && n) MT().notaSax(sax(), n.midi, proxima, spb * 0.9, canalSax, 0.8);
        fila.push({ t: proxima, id, prox: l[(passo + 1) % l.length], tempo: passo % 4 });
        passo++;
      }
      proxima += spb;
    }
  }
  async function tocar() {
    if (tocando) return;
    tocando = true; if (MT()) MT().assumirSom("dedilhado", pausar); pintarPassagem("Carregando o sax…");
    if (!(await prepararAudio()) || !tocando) { tocando = false; pintarPassagem(); return; }
    fila = []; passo = 0; contagem = 0;
    proxima = ctx.currentTime + 0.1;
    agendar();
    relogio = setInterval(agendar, MT().INTERVALO);
    MT().telaAcesa("dedilhado", true);
    requestAnimationFrame(acompanhar);
    pintarPassagem();
  }
  function pausar() {
    tocando = false;
    if (MT()) MT().soltarSom("dedilhado");
    clearInterval(relogio); relogio = null; fila = [];
    if (canalSax && ctx) { const c = canalSax; c.gain.setTargetAtTime(0, ctx.currentTime, 0.02); setTimeout(() => c.disconnect(), 200); canalSax = null; }
    if (MT() && !gravando) MT().telaAcesa("dedilhado", false);
    estado = { conta: 0, prox: null, tempo: -1 };
    pintarPassagem(); pintarNota();
  }
  let estado = { conta: 0, prox: null, tempo: -1 };
  function acompanhar() {
    if (!tocando) return;
    let mudou = false;
    while (fila.length && fila[0].t <= ctx.currentTime) {
      const ev = fila.shift();
      if (ev.conta) { estado = { conta: ev.conta, prox: lista()[0], tempo: -1 }; atual = { id: lista()[0], ded: 0 }; }
      else { estado = { conta: 0, prox: ev.prox, tempo: ev.tempo }; atual = { id: ev.id, ded: 0 }; }
      mudou = true;
    }
    if (mudou) { pintarNota(); pintarPassagem(); }
    requestAnimationFrame(acompanhar);
  }

  // ---------- Tela ----------
  function render() {
    const el = $("#dedilhado-conteudo");
    if (!el) return;
    lerRota();
    if (!DADOS) { el.innerHTML = `<p class="vazio-mini" style="margin:24px 16px">Carregando as digitações…</p>`; carregar().then(render); return; }
    if (!DADOS.publicado && !previa()) {
      el.innerHTML = `<div class="dedilhado"><header class="cabecalho"><a class="btn-voltar" href="#/ferramentas">${app() ? app().icone("voltar") : ""}Ferramentas</a>
        <p class="sobretitulo">Ferramenta</p><h1>Digitação do Sax</h1></header>
        <p class="vazio-mini" style="margin:12px 16px">Em breve: as digitações estão em revisão pelo professor.</p></div>`;
      return;
    }
    if (!nota(atual.id)) atual = { id: "G4", ded: 0 };
    el.innerHTML = `<div class="dedilhado">
      <header class="cabecalho dd-topo">
        <a class="btn-voltar" href="#/ferramentas">${app() ? app().icone("voltar") : ""}Ferramentas</a>
        <p class="sobretitulo">Ferramenta${DADOS.publicado ? "" : " · prévia do professor"}</p><h1>Digitação do Sax</h1>
        <p class="mudo">Toque numa nota e veja as chaves que se apertam, em dourado.</p>
      </header>
      <section class="dd-palco" id="dd-palco">
        <div class="dd-cab">
          <button type="button" class="fat-mini" data-dd="ant" aria-label="Nota anterior">‹</button>
          <div class="dd-nome-bloco"><p class="dd-nome" id="dd-nome"></p><div class="pt-papel dd-pauta" id="dd-pauta"></div></div>
          <button type="button" class="fat-mini" data-dd="prox" aria-label="Próxima nota">›</button>
        </div>
        <div class="dd-abas" id="dd-abas" role="tablist"></div>
        <div class="dd-desenho" id="dd-desenho"></div>
        <p class="dd-quando" id="dd-quando"></p>
        <p class="dd-seguinte" id="dd-seguinte"></p>
        <div class="dd-pulso" id="dd-pulso">${[0, 1, 2, 3].map(i => `<span data-t="${i}"></span>`).join("")}</div>
        <button type="button" class="btn dd-ouvir" data-dd="ouvir">🔊 Ouvir a nota</button>
        <button type="button" class="fat-sair-grav dd-sair" data-dd="sair-gravacao" aria-label="Sair do modo gravação">×</button>
        <p class="fat-grav-dica dd-dica" id="dd-grav-dica">Toque na tela para tocar ou pausar a passagem</p>
      </section>
      <section class="cartao dd-notas">
        ${REGIOES.map(([tit, f]) => `<h3>${tit}</h3><div class="dd-grade">${notas().filter(f).map(n =>
          `<button type="button" data-dd-nota="${esc(n.id)}"><b>${esc(n.nome.replace(/ (grave|agudo)$/, ""))}</b><small>${esc(n.id)}</small></button>`).join("")}</div>`).join("")}
        <p class="vazio-mini">A digitação é a mesma no alto, no tenor e no soprano (nota escrita).</p>
      </section>
      <section class="cartao dd-passagem">
        <h3>Modo passagem</h3>
        <p class="mudo">A digitação vai trocando no tempo do metrônomo, subindo e descendo.</p>
        <label class="cic-linha"><span>Sequência</span>
          <select id="dd-seq">${Object.entries(SEQ).map(([k, [r]]) => `<option value="${k}"${k === cfg.seq ? " selected" : ""}>${r}</option>`).join("")}</select></label>
        <div class="cic-linha"><span>Andamento</span>
          <span class="fat-passo-ctl"><button type="button" class="fat-mini" data-dd="menos" aria-label="Mais devagar">−</button><output id="dd-bpm">${cfg.bpm}</output><button type="button" class="fat-mini" data-dd="mais" aria-label="Mais rápido">+</button></span></div>
        <div class="cic-linha"><span>Som do sax</span>
          <span class="cic-sax" role="group">${SAX.map(([v, r]) => `<button type="button" data-dd-sax="${v}" aria-pressed="${sax() === v}" class="${sax() === v ? "ativo" : ""}">${r}</button>`).join("")}</span></div>
        <label class="cic-check"><input type="checkbox" id="dd-som"${cfg.som ? " checked" : ""}> Tocar a nota junto com o clique</label>
        <button type="button" class="fat-play dd-play" data-dd="play" id="dd-play" aria-label="Tocar">▶</button>
        <p class="vazio-mini" id="dd-estado">Antes de começar, toca 1 compasso de contagem.</p>
        <button type="button" class="fat-gravar-btn" data-dd="gravacao">● Modo gravação <small>tela limpa para gravar vídeo</small></button>
      </section>
    </div>`;
    pintarNota(); pintarPassagem();
    if (MT()) MT().carregarSax(sax()).catch(() => {});
  }

  function pintarNota() {
    const n = nota(atual.id); if (!n || !$("#dd-nome")) return;
    const ds = n.dedilhados, d = ds[Math.min(atual.ded, ds.length - 1)];
    $("#dd-nome").textContent = n.nome;
    const lida = MT().notas.lerNotas(`${n.id}/1`, 4);
    $("#dd-pauta").innerHTML = window.NaipePauta ? window.NaipePauta.partitura(lida.eventos, 4, { formula: false }) : "";
    $("#dd-abas").innerHTML = ds.length > 1 ? ds.map((x, i) => `<button type="button" role="tab" data-dd-ded="${i}" aria-selected="${i === atual.ded}" class="${i === atual.ded ? "ativo" : ""}">${esc(x.nome)}</button>`).join("") : "";
    $("#dd-desenho").innerHTML = DD().svg(d.chaves, { rotulos: true });
    $("#dd-quando").textContent = d.quando || (d.chaves.length ? "" : "Nenhuma chave apertada.");
    document.querySelectorAll("[data-dd-nota]").forEach(b => { const on = b.dataset.ddNota === n.id; b.classList.toggle("ativo", on); b.setAttribute("aria-pressed", on); });
  }
  function pintarPassagem(aviso) {
    const p = $("#dd-play"); if (!p) return;
    p.textContent = tocando ? "❚❚" : "▶"; p.setAttribute("aria-label", tocando ? "Pausar" : "Tocar"); p.classList.toggle("tocando", tocando);
    const prox = nota(estado.prox);
    $("#dd-seguinte").textContent = tocando && estado.conta ? `Prepare-se · ${estado.conta}` : tocando && prox ? `Próxima: ${prox.nome}` : "";
    $("#dd-estado").textContent = aviso || (tocando ? `${SEQ[cfg.seq][0]} · ${cfg.bpm} BPM` : "Antes de começar, toca 1 compasso de contagem.");
    document.querySelectorAll("#dd-pulso span").forEach(s => s.classList.toggle("on", tocando && Number(s.dataset.t) === estado.tempo));
    $("#dd-palco").classList.toggle("passando", tocando);
  }

  // ---------- Ações ----------
  function irPara(id, ded = 0) { atual = { id, ded }; cfg.nota = id; guardar(); pintarNota(); }
  document.addEventListener("click", ev => {
    if (!ev.target.closest(".dedilhado")) return;
    const bn = ev.target.closest("[data-dd-nota]");
    if (bn) { if (tocando) pausar(); irPara(bn.dataset.ddNota); const pal = $("#dd-palco"); if (pal && pal.getBoundingClientRect().top < 0) pal.scrollIntoView({ behavior: "smooth" }); return; }
    const bd = ev.target.closest("[data-dd-ded]");
    if (bd) { atual.ded = Number(bd.dataset.ddDed); pintarNota(); return; }
    const bs = ev.target.closest("[data-dd-sax]");
    if (bs) { cfg.sax = bs.dataset.ddSax; guardar(); const t = tocando; if (t) pausar(); render(); if (t) tocar(); return; }
    const b = ev.target.closest("[data-dd]");
    if (!b) { if (gravando && ev.target.closest(".dedilhado.gravacao")) (tocando ? pausar : tocar)(); return; }
    const a = b.dataset.dd, i = notas().findIndex(n => n.id === atual.id);
    if (a === "ant" && i > 0) { if (tocando) pausar(); irPara(notas()[i - 1].id); }
    if (a === "prox" && i < notas().length - 1) { if (tocando) pausar(); irPara(notas()[i + 1].id); }
    if (a === "ouvir") ouvir();
    if (a === "play") (tocando ? pausar : tocar)();
    if (a === "mais" || a === "menos") { cfg.bpm = limitar(cfg.bpm + (a === "mais" ? 4 : -4), 40, 200); guardar(); $("#dd-bpm").textContent = cfg.bpm; pintarPassagem(); }
    if (a === "gravacao") modoGravacao(true);
    if (a === "sair-gravacao") modoGravacao(false);
  });
  document.addEventListener("change", ev => {
    if (ev.target.id === "dd-seq") { cfg.seq = ev.target.value; guardar(); if (tocando) { pausar(); tocar(); } }
    if (ev.target.id === "dd-som") { cfg.som = ev.target.checked; guardar(); }
  });

  // ---------- Modo gravação: só a nota e o sax, para gravar a tela ----------
  let gravando = false;
  function modoGravacao(sim) {
    gravando = sim;
    document.body.classList.toggle("fat-gravando", sim);
    const c = $(".dedilhado"); if (c) c.classList.toggle("gravacao", sim);
    if (MT()) MT().telaAcesa("dedilhado", sim || tocando);
    try {
      if (sim && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      if (!sim && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch { /* iPhone: fica só a tela limpa */ }
    const d = $("#dd-grav-dica");
    if (d) { d.classList.add("visivel"); clearTimeout(modoGravacao.t); modoGravacao.t = setTimeout(() => d.classList.remove("visivel"), 2500); }
  }

  // #/dedilhado/previa: libera a tela neste aparelho antes da publicação
  function lerRota() {
    if (/^#\/dedilhado\/previa$/.test(location.hash)) { try { localStorage.setItem(PREVIA, "1"); } catch { /* sem armazenamento */ } }
  }
  window.addEventListener("hashchange", () => {
    if (/^#\/dedilhado/.test(location.hash)) return;
    if (gravando) modoGravacao(false);
    if (tocando) pausar();
  });
  if (/^#\/dedilhado/.test(location.hash)) render();

  window.NaipeDedilhadoTela = { render, parar: pausar, estado: () => ({ tocando, nota: atual.id, ded: atual.ded, ...estado }) };
})();
