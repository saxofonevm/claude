// Ouça · Cante · Toque: o ciclo do método Naipe. O app toca a frase (sax virtual), o aluno canta e depois toca.
// Usa o motor comum (motor.js), o desenho de partitura (pauta.js) e as frases de conteudo/frases.json.
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const app = () => window.NaipeApp;
  const MT = () => window.NaipeMotor;
  const CHAVE = "naipe.ciclo.v1";
  const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const NOMES = { ouca: "OUÇA", cante: "CANTE", toque: "TOQUE" };
  const ACAO = { ouca: "Ouça a frase", cante: "Cante a frase", toque: "Toque no sax" };
  const PILAR = { escuta: "Escuta", ritmo: "Figuras Rítmicas", melodia: "Estudos Melódicos", articulacao: "Articulações", dinamica: "Dinâmicas", ornamentos: "Ornamentos" };
  const SAX = [["alto", "Alto"], ["tenor", "Tenor"], ["soprano", "Soprano"]];
  const NIVEIS = [[1, "Básico"], [2, "Intermediário"], [3, "Avançado"]];

  // ---------- Ajustes salvos ----------
  const saxDoApp = () => { const s = app() && app().estado().sax; return s === "Sib" ? "tenor" : "alto"; };
  const padrao = { frase: "f01", bpms: {}, sax: null, pularCante: false, ouvirDuas: false, volClique: 0.6, volSax: 0.9,
    subir: false, passo: 2, ciclosDegrau: 1, ultima: {} }; // subir: o andamento sobe a cada ciclo até o da frase
  let cfg = { ...padrao };
  try { cfg = { ...padrao, ...JSON.parse(localStorage.getItem(CHAVE) || "{}") }; } catch { /* sem armazenamento */ }
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cfg)); } catch { /* sem armazenamento */ } };

  // ---------- Frases ----------
  let FRASES = null, carregandoFrases = null;
  function carregarFrases() {
    if (FRASES) return Promise.resolve(FRASES);
    if (!carregandoFrases) carregandoFrases = fetch("conteudo/frases.json", { cache: "no-cache" }).then(r => r.json()).then(d => (FRASES = d.frases || [])).catch(() => (FRASES = []));
    return carregandoFrases;
  }
  const frase = () => (FRASES || []).find(f => f.id === cfg.frase) || (FRASES || [])[0];
  const beatsDe = f => Number(String(f.compasso || "4/4").split("/")[0]) || 4;
  const bpmDe = f => cfg.bpms[f.id] || f.bpm;
  const sax = () => cfg.sax || saxDoApp();
  let lida = null; // frase lida: { eventos, ... }
  function lerFrase() { const f = frase(); lida = f ? MT().notas.lerNotas(f.notas, beatsDe(f)) : null; }

  // ---------- Fases do ciclo ----------
  const fases = () => ["ouca", ...(cfg.ouvirDuas ? ["ouca"] : []), ...(cfg.pularCante ? [] : ["cante"]), "toque"];

  // ---------- Motor: agendamento antecipado ----------
  let ctx = null, canalClique = null, canalSax = null, relogio = null, tocando = false, proxima = 0, fila = [], pos = null, bpm = 80;
  let notasPendentes = []; // notas da frase esperando a hora de entrar no relógio de áudio
  let maxAlcancado = 0;
  const alvo = () => bpmDe(frase());          // com a subida, o alvo é o andamento escolhido para a frase
  const inicioSubida = () => Math.max(40, alvo() - 20);
  let tela = { fase: null, faseIdx: 0, beat: 0, total: 1, ciclo: 1, contagem: false, nota: -1 };

  function agendar() {
    const f = frase(), beats = beatsDe(f), lista = fases(), total = beats * f.compassos;
    let spb = 60 / bpm;
    const horizonte = () => ctx.currentTime + MT().ADIANTE;
    const soltarNotas = () => {
      while (notasPendentes.length && notasPendentes[0].t < horizonte()) {
        const n = notasPendentes.shift();
        MT().notaSax(sax(), n.midi, n.t, n.dur, canalSax, 0.85);
        fila.push({ t: n.t, nota: n.i });
      }
    };
    soltarNotas();
    while (proxima < horizonte()) {
      const p = pos;
      if (p.prep) {
        // 1 compasso de preparação antes de cada fase: mostra a próxima e conta para entrar
        MT().clique(proxima, p.beat === 0 ? "um" : "conta", canalClique);
        fila.push({ t: proxima, prep: true, proxFase: lista[p.faseIdx], faseIdx: p.faseIdx, beat: p.beat, beatsCompasso: beats, ciclo: p.ciclo, bpm });
        p.beat++;
        if (p.beat >= beats) { p.prep = false; p.beat = 0; }
      } else {
        const fase = lista[p.faseIdx];
        MT().clique(proxima, p.beat % beats === 0 ? "um" : "normal", canalClique);
        // Começo do OUÇA: agenda a frase inteira no sax virtual
        if (fase === "ouca" && p.beat === 0 && lida) {
          lida.eventos.forEach((e, i) => { if (e.midi !== null) notasPendentes.push({ t: proxima + e.inicio * spb, dur: e.dur * spb * 0.94, midi: e.midi, i }); });
          soltarNotas();
        }
        fila.push({ t: proxima, fase, faseIdx: p.faseIdx, beat: p.beat, total, ciclo: p.ciclo, beatsCompasso: beats, bpm });
        p.beat++;
        if (p.beat >= total) {
          p.beat = 0; p.faseIdx++; p.prep = true; // a próxima fase começa com 1 compasso de preparação
          if (p.faseIdx >= lista.length) {
            p.faseIdx = 0; p.ciclo++;
            // Subida: a cada N ciclos completos, sobe um degrau até o andamento da frase
            if (cfg.subir && (p.ciclo - 1) % cfg.ciclosDegrau === 0 && bpm < alvo()) {
              proxima += spb; // a última batida do ciclo ainda no andamento antigo
              bpm = Math.min(alvo(), bpm + cfg.passo);
              maxAlcancado = Math.max(maxAlcancado, bpm);
              spb = 60 / bpm;
              fila.sort((a, b) => a.t - b.t);
              continue;
            }
          }
        }
      }
      proxima += spb;
      fila.sort((a, b) => a.t - b.t);
    }
  }

  async function tocar() {
    const M = MT();
    if (!M || !M.liberar()) { app() && app().avisar("Este navegador não tem suporte a áudio."); return; }
    ctx = M.contexto();
    if (!canalClique) canalClique = M.canal(cfg.volClique);
    canalSax = M.canal(cfg.volSax); // um canal novo a cada play: ao pausar, o anterior é desligado
    const f = frase(); if (!f) return;
    tocando = true; M.assumirSom("ciclo", pausar); pintar("Carregando o sax…");
    try { await M.carregarSax(sax()); } catch { tocando = false; app() && app().avisar("Não foi possível carregar o som do sax. Confira a internet."); pintar(); return; }
    if (!tocando) return;
    lerFrase(); fila = []; notasPendentes = [];
    // com a subida ligada, começa 20 abaixo (ou de onde parou da última vez) e sobe até o andamento da frase
    const ult = cfg.ultima[f.id];
    bpm = cfg.subir ? (retomar && ult && ult < alvo() ? ult : inicioSubida()) : bpmDe(f);
    retomar = false; maxAlcancado = bpm;
    pos = { prep: true, faseIdx: 0, beat: 0, ciclo: 1 };
    proxima = ctx.currentTime + 0.1;
    agendar();
    relogio = setInterval(agendar, M.INTERVALO);
    M.telaAcesa("ciclo", true);
    requestAnimationFrame(acompanhar);
    pintar();
  }
  let retomar = false;
  function pausar() {
    if (tocando && cfg.subir && maxAlcancado) { cfg.ultima[frase().id] = maxAlcancado; guardar(); }
    tocando = false;
    if (MT()) MT().soltarSom("ciclo");
    clearInterval(relogio); relogio = null; fila = [];
    tela = { ...tela, fase: null, contagem: false, nota: -1 };
    if (MT()) MT().telaAcesa("ciclo", false);
    notasPendentes = [];
    if (canalSax && ctx) { const c = canalSax; c.gain.setTargetAtTime(0, ctx.currentTime, 0.02); setTimeout(() => c.disconnect(), 200); canalSax = null; }
    pintar();
  }

  function acompanhar() {
    if (!tocando) return;
    const agora = ctx.currentTime;
    let mudou = false;
    while (fila.length && fila[0].t <= agora) {
      const ev = fila.shift();
      if (ev.nota !== undefined) { tela.nota = ev.nota; mudou = true; continue; }
      if (ev.prep) tela = { ...tela, contagem: true, fase: null, proxFase: ev.proxFase, faseIdx: ev.faseIdx, beat: ev.beat, beatsCompasso: ev.beatsCompasso, ciclo: ev.ciclo, bpm: ev.bpm, nota: -1 };
      else tela = { ...tela, contagem: false, fase: ev.fase, faseIdx: ev.faseIdx, beat: ev.beat, total: ev.total, ciclo: ev.ciclo, beatsCompasso: ev.beatsCompasso, bpm: ev.bpm, nota: ev.fase === "ouca" ? tela.nota : -1 };
      mudou = true;
    }
    if (mudou) pintar();
    requestAnimationFrame(acompanhar);
  }

  // ---------- Tela ----------
  function render() {
    const el = $("#ciclo-conteudo");
    if (!el) return;
    lerRota(); // o app pode desenhar a tela antes de este arquivo ouvir a troca de endereço
    if (!FRASES) { el.innerHTML = `<p class="vazio-mini" style="margin:24px 16px">Carregando as frases…</p>`; carregarFrases().then(render); return; }
    const f = frase();
    if (!f) { el.innerHTML = `<p class="vazio-mini" style="margin:24px 16px">Nenhuma frase cadastrada.</p>`; return; }
    if (!tocando) lerFrase();
    const nivel = f.nivel || 1, grupos = {};
    FRASES.filter(x => (x.nivel || 1) === nivel).forEach(x => (grupos[x.pilar] = grupos[x.pilar] || []).push(x));
    el.innerHTML = `<div class="ciclo">
      <header class="cabecalho cic-topo">
        ${deExercicio ? `<button type="button" class="btn-voltar" data-cic="voltar">${app() ? app().icone("voltar") : ""}Voltar ao exercício</button>` : `<a class="btn-voltar" href="#/ferramentas">${app() ? app().icone("voltar") : ""}Ferramentas</a>`}
        <p class="sobretitulo">Ferramenta</p><h1>Ouça · Cante · Toque</h1>
        <p class="mudo">Primeiro ouça, depois cante, só então toque.</p>
      </header>
      <section class="cic-palco" id="cic-palco">
        <p class="cic-ciclo" id="cic-ciclo"></p>
        <div class="cic-palavra" id="cic-palavra">PRONTO</div>
        <p class="cic-acao" id="cic-acao"></p>
        <div class="cic-barra"><span id="cic-barra"></span></div>
        <div class="cic-fases" id="cic-fases"></div>
        <button type="button" class="fat-play cic-play" data-cic="play" id="cic-play" aria-label="Tocar">▶</button>
        <button type="button" class="fat-gravar-btn" data-cic="gravacao">● Modo gravação <small>tela limpa para gravar vídeo</small></button>
        <button type="button" class="fat-sair-grav cic-sair" data-cic="sair-gravacao" aria-label="Sair do modo gravação">×</button>
        <p class="fat-grav-dica cic-dica" id="cic-grav-dica">Toque na tela para tocar ou pausar</p>
      </section>
      <section class="cartao cic-frase">
        <div class="cic-niveis" role="group" aria-label="Nível">${NIVEIS.map(([n, r]) => `<button type="button" data-cic-nivel="${n}" aria-pressed="${n === nivel}" class="${n === nivel ? "ativo" : ""}">${r}<small>${FRASES.filter(x => (x.nivel || 1) === n).length} frases</small></button>`).join("")}</div>
        <label class="cic-linha"><span>Frase</span>
          <select id="cic-frase">${Object.entries(grupos).map(([p, l]) => `<optgroup label="${esc(PILAR[p] || p)}">${l.map(x => `<option value="${esc(x.id)}"${x.id === f.id ? " selected" : ""}>${esc(x.titulo)}</option>`).join("")}</optgroup>`).join("")}</select></label>
        <div class="pt-papel cic-pauta" id="cic-pauta">${window.NaipePauta && lida ? window.NaipePauta.partitura(lida.eventos, beatsDe(f)) : ""}</div>
        <p class="cic-info">${esc((NIVEIS.find(x => x[0] === nivel) || [0, ""])[1])} · ${esc(f.compasso)} · ${f.compassos} ${f.compassos === 1 ? "compasso" : "compassos"} · ${esc(PILAR[f.pilar] || f.pilar)}${f.dica ? `<br><span class="mudo">${esc(f.dica)}</span>` : ""}</p>
      </section>
      <section class="cartao cic-ajustes">
        <div class="cic-linha"><span>Andamento</span>
          <span class="fat-passo-ctl"><button type="button" class="fat-mini" data-cic="menos" aria-label="Mais devagar">−</button><output id="cic-bpm">${bpmDe(f)}</output><button type="button" class="fat-mini" data-cic="mais" aria-label="Mais rápido">+</button></span></div>
        ${bpmDe(f) !== f.bpm ? `<button type="button" class="link-acao cic-orig" data-cic="original">Voltar ao original (${f.bpm})</button>` : ""}
        <div class="cic-linha"><span>Timbre do sax</span>
          <span class="cic-sax" role="group">${SAX.map(([v, r]) => `<button type="button" data-cic-sax="${v}" aria-pressed="${sax() === v}" class="${sax() === v ? "ativo" : ""}">${r}</button>`).join("")}</span></div>
        <label class="cic-check"><input type="checkbox" id="cic-subir"${cfg.subir ? " checked" : ""}> Subir o andamento a cada ciclo</label>
        ${cfg.subir ? `<div class="cic-subida">
          <p class="mudo">Começa em ${inicioSubida()} e sobe até ${bpmDe(f)} (o andamento acima).</p>
          <div class="cic-linha"><span>Sobe</span><span class="fat-passo-ctl"><button type="button" class="fat-mini" data-cic="passo-" aria-label="Menos">−</button><output>+${cfg.passo}</output><button type="button" class="fat-mini" data-cic="passo+" aria-label="Mais">+</button></span></div>
          <div class="cic-linha"><span>A cada</span><span class="fat-passo-ctl"><button type="button" class="fat-mini" data-cic="ciclos-" aria-label="Menos">−</button><output>${cfg.ciclosDegrau} ${cfg.ciclosDegrau === 1 ? "ciclo" : "ciclos"}</output><button type="button" class="fat-mini" data-cic="ciclos+" aria-label="Mais">+</button></span></div>
          ${cfg.ultima[f.id] && cfg.ultima[f.id] > inicioSubida() && cfg.ultima[f.id] < bpmDe(f) ? `<button type="button" class="btn cic-retomar" data-cic="retomar">Retomar de ${cfg.ultima[f.id]} (última vez)</button>` : cfg.ultima[f.id] ? `<p class="mudo">Última vez: chegou a ${cfg.ultima[f.id]} BPM.</p>` : ""}
        </div>` : ""}
        <label class="cic-check"><input type="checkbox" id="cic-pular"${cfg.pularCante ? " checked" : ""}> Pular o CANTE</label>
        <label class="cic-check"><input type="checkbox" id="cic-duas"${cfg.ouvirDuas ? " checked" : ""}> OUÇA duas vezes</label>
        <label class="fat-linha"><span>Volume do clique</span><input type="range" id="cic-vol-clique" min="0" max="1" step="0.05" value="${cfg.volClique}"></label>
        <label class="fat-linha"><span>Volume do sax</span><input type="range" id="cic-vol-sax" min="0" max="1" step="0.05" value="${cfg.volSax}"></label>
        <p class="vazio-mini">Antes de começar, toca 1 compasso de contagem. Cada fase dura o tamanho da frase.</p>
      </section>
    </div>`;
    pintar();
    // deixa o som do sax pronto antes do primeiro toque
    if (MT()) MT().carregarSax(sax()).catch(() => {});
  }

  function pintar(aviso) {
    if (!$("#cic-palavra")) return;
    const f = frase(), lista = fases();
    const palco = $("#cic-palco");
    const fase = tocando ? tela.fase : null;
    const prep = tocando && tela.contagem && tela.proxFase;
    palco.className = "cic-palco" + (fase ? " fase-" + fase : prep ? " prep fase-" + tela.proxFase : "");
    const falta = prep ? (tela.beatsCompasso || 4) - (tela.beat || 0) : 0;
    $("#cic-palavra").textContent = aviso ? "…" : !tocando ? "PRONTO" : prep ? NOMES[tela.proxFase] : NOMES[fase] || "";
    $("#cic-acao").textContent = aviso || (!tocando ? "Toque no play para começar" : prep ? `Prepare-se · ${falta}` : ACAO[fase] || "");
    const prog = tocando && fase ? (tela.beat + 1) / tela.total : prep ? ((tela.beat || 0) + 1) / (tela.beatsCompasso || 4) : 0;
    $("#cic-barra").style.width = `${Math.round(prog * 100)}%`;
    const tocandoBpm = tela.bpm || bpm, chegou = cfg.subir && tocando && fase && tocandoBpm >= alvo();
    $("#cic-ciclo").textContent = tocando && (fase || prep) ? `Ciclo ${tela.ciclo} · ${tocandoBpm} BPM${cfg.subir ? (chegou ? " · Chegou no andamento!" : ` → ${alvo()}`) : ""}`
      : cfg.subir ? `${inicioSubida()} → ${alvo()} BPM` : `${bpmDe(f)} BPM`;
    $("#cic-ciclo").classList.toggle("chegou", !!chegou);
    $("#cic-fases").innerHTML = lista.map((x, i) => `<span class="cic-f fase-${x}${tocando && (fase || prep) && i === tela.faseIdx ? (prep ? " proxima" : " atual") : ""}">${NOMES[x]}</span>`).join("");
    const p = $("#cic-play");
    p.textContent = tocando ? "❚❚" : "▶"; p.setAttribute("aria-label", tocando ? "Pausar" : "Tocar"); p.classList.toggle("tocando", tocando);
    // nota que está soando, acesa na partitura
    document.querySelectorAll("#cic-pauta .pt-cabeca").forEach(c => c.classList.toggle("ativa", tocando && fase === "ouca" && Number(c.dataset.i) === tela.nota));
  }

  // ---------- Ações ----------
  function mudarBpm(n) {
    const f = frase(); if (!f) return;
    const v = limitar(Math.round(n), 40, 220);
    if (v === f.bpm) delete cfg.bpms[f.id]; else cfg.bpms[f.id] = v;
    guardar();
    if (tocando) { pausar(); render(); tocar(); } else render();
  }
  document.addEventListener("click", ev => {
    const nv = ev.target.closest("[data-cic-nivel]");
    if (nv) {
      const n = Number(nv.dataset.cicNivel), prim = (FRASES || []).find(x => (x.nivel || 1) === n);
      if (prim && (frase().nivel || 1) !== n) { cfg.frase = prim.id; guardar(); if (tocando) pausar(); render(); }
      return;
    }
    const s = ev.target.closest("[data-cic-sax]");
    if (s) { cfg.sax = s.dataset.cicSax; guardar(); const t = tocando; if (t) pausar(); render(); if (t) tocar(); return; }
    const b = ev.target.closest("[data-cic]");
    if (!b) return;
    const a = b.dataset.cic, f = frase();
    if (a === "play") { if (tocando) pausar(); else tocar(); }
    if (a === "mais") mudarBpm(bpmDe(f) + 2);
    if (a === "menos") mudarBpm(bpmDe(f) - 2);
    if (a === "original") mudarBpm(f.bpm);
    if (a === "gravacao") modoGravacao(true);
    if (a === "sair-gravacao") modoGravacao(false);
    if (a === "voltar") history.back();
    if (a === "passo-" || a === "passo+") { cfg.passo = limitar(cfg.passo + (a === "passo+" ? 1 : -1), 1, 5); guardar(); render(); }
    if (a === "ciclos-" || a === "ciclos+") { cfg.ciclosDegrau = limitar(cfg.ciclosDegrau + (a === "ciclos+" ? 1 : -1), 1, 4); guardar(); render(); }
    if (a === "retomar") { retomar = true; if (tocando) pausar(); tocar(); }
  });
  document.addEventListener("change", ev => {
    const id = ev.target.id;
    if (!/^cic-/.test(id)) return;
    const t = tocando;
    if (id === "cic-frase") { cfg.frase = ev.target.value; guardar(); if (t) pausar(); render(); }
    if (id === "cic-subir") { cfg.subir = ev.target.checked; guardar(); if (t) pausar(); render(); }
    if (id === "cic-pular") { cfg.pularCante = ev.target.checked; guardar(); if (t) pausar(); pintar(); }
    if (id === "cic-duas") { cfg.ouvirDuas = ev.target.checked; guardar(); if (t) pausar(); pintar(); }
  });
  document.addEventListener("input", ev => {
    if (ev.target.id === "cic-vol-clique") { cfg.volClique = Number(ev.target.value); guardar(); if (canalClique) canalClique.gain.setTargetAtTime(cfg.volClique, ctx.currentTime, 0.02); }
    if (ev.target.id === "cic-vol-sax") { cfg.volSax = Number(ev.target.value); guardar(); if (canalSax && ctx) canalSax.gain.setTargetAtTime(cfg.volSax, ctx.currentTime, 0.02); }
  });
  // ---------- Modo gravação: só a fase, a barra e o ciclo, para gravar a tela ----------
  let gravando = false;
  function modoGravacao(sim) {
    gravando = sim;
    document.body.classList.toggle("fat-gravando", sim);
    const c = document.querySelector(".ciclo"); if (c) c.classList.toggle("gravacao", sim);
    try {
      if (sim && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      if (!sim && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch { /* iPhone: fica só a tela limpa */ }
    const d = $("#cic-grav-dica");
    if (d) { d.classList.add("visivel"); clearTimeout(modoGravacao.t); modoGravacao.t = setTimeout(() => d.classList.remove("visivel"), 2500); }
  }
  document.addEventListener("click", ev => {
    if (!gravando || ev.target.closest("[data-cic]") || !ev.target.closest(".ciclo.gravacao")) return;
    if (tocando) pausar(); else tocar();
  });

  // Aberto por um exercício: #/ciclo/<frase> escolhe a frase e o "voltar" leva de volta
  let deExercicio = false;
  function lerRota() {
    const m = /^#\/ciclo\/(.+)$/.exec(location.hash);
    deExercicio = !!m;
    if (m) { const id = decodeURIComponent(m[1]); if (id !== cfg.frase) { cfg.frase = id; guardar(); } }
  }
  // Ao sair da tela, para
  window.addEventListener("hashchange", () => {
    if (/^#\/ciclo/.test(location.hash)) { lerRota(); return; }
    if (gravando) modoGravacao(false);
    if (tocando) pausar();
  });
  lerRota();
  if (/^#\/ciclo/.test(location.hash)) render();

  // Frase sugerida para um pilar (botão nos exercícios de cantar)
  carregarFrases();
  const frasePara = pilar => { const l = FRASES || []; return (l.find(f => f.pilar === pilar) || l[0] || { id: "f01" }).id; };

  window.NaipeCiclo = { render, parar: pausar, frasePara, estado: () => ({ tocando, ...tela, bpm, frase: cfg.frase, sax: sax(), fases: fases() }) };
  // O app abriu direto num exercício: a tela foi montada antes deste arquivo, então desenha de novo com o botão do ciclo
  if (/^#\/ex\//.test(location.hash) && app()) carregarFrases().then(() => app().atualizar());
})();
