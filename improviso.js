// Improviso guiado: desafios curtos com a banda do naipe rit. Uma tarefa por vez
// ("só 3 notas", "pergunta e resposta", "termine na nota-alvo"), do fácil ao avançado.
// As cifras estão em som real (concerto); a banda mostra os acordes já no tom do sax do aluno.
(() => {
  "use strict";
  const app = () => window.NaipeApp;
  const MT = () => window.NaipeMotor;
  const CHAVE = "naipe.improviso.v1";
  const ativa = () => /^#\/improviso/.test(location.hash);
  const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const DESAFIOS = [
    { id: "uma", l: "facil", t: "Uma nota só", tarefa: "Improvise usando só a nota que dá nome ao acorde. Quem manda é o ritmo: curto, longo, com pausa.", dica: "Ouça a levada e converse com ela. Repita uma ideia rítmica que funcionou.", q: { ritmo: "bossa", bpm: 110, cifra: "| C6 | % | % | % |", titulo: "Improviso: uma nota só" } },
    { id: "tres", l: "facil", t: "Três notas", tarefa: "Use só três notas: a tônica, a 3ª e a 5ª do acorde (as notas-alvo mostram quais são).", dica: "Comece devagar, uma nota por tempo, e depois brinque com o ritmo.", q: { ritmo: "ijexa", bpm: 96, cifra: "| Dm7 | % | % | % |", titulo: "Improviso: três notas", notas: "1" } },
    { id: "pergunta", l: "facil", t: "Pergunta e resposta", tarefa: "Toque uma frase de 2 compassos e deixe 2 compassos de silêncio, como numa conversa.", dica: "O silêncio também é música: use os 2 compassos para ouvir a banda.", q: { ritmo: "shuffle", bpm: 96, prog: "p-blues", titulo: "Improviso: pergunta e resposta" } },
    { id: "motivo", l: "inter", t: "Um motivo, muitos ritmos", tarefa: "Escolha 3 notas e repita sempre as mesmas, mudando só o ritmo a cada vez.", dica: "É assim que os grandes desenvolvem um solo: pouca nota, muita ideia.", q: { ritmo: "baiao", bpm: 100, cifra: "| C7 | % | % | % |", titulo: "Improviso: motivo rítmico" } },
    { id: "penta", l: "inter", t: "Pentatônica no funk", tarefa: "Improvise com a pentatônica menor do tom: 5 notas, frases curtas e marcadas.", dica: "Pense em frases de 1 compasso, com ataque firme e pausas.", q: { ritmo: "funk", bpm: 96, cifra: "| Em7 | % | % | % |", titulo: "Improviso: pentatônica" } },
    { id: "espaco", l: "inter", t: "Deixe espaço", tarefa: "Em Garota de Ipanema, toque frases curtas e deixe sempre 1 compasso inteiro de pausa entre elas.", dica: "Bossa é leveza: som suave, ar contínuo e nada de pressa.", q: { ritmo: "bossa", bpm: 120, prog: "m-ipanema", titulo: "Improviso: deixe espaço" } },
    { id: "alvo", l: "avanc", t: "Termine na nota-alvo", tarefa: "No II–V–I, termine cada frase na 3ª do acorde seguinte (veja as notas-alvo).", dica: "Planeje o fim da frase antes do começo: o alvo dá o rumo.", q: { ritmo: "swing", bpm: 120, prog: "p-251", titulo: "Improviso: notas-alvo", notas: "1" } },
    { id: "guia", l: "avanc", t: "Notas-guia", tarefa: "Em Autumn Leaves, toque só a 3ª e a 7ª de cada acorde, ligando uma na outra pelo caminho mais curto.", dica: "Essas notas desenham a harmonia: quem ouve sente os acordes mesmo sem a banda.", q: { ritmo: "swing", bpm: 132, prog: "m-autumn", titulo: "Improviso: notas-guia", notas: "1" } },
    { id: "blues", l: "avanc", t: "Chorus de blues", tarefa: "Faça um chorus inteiro de blues (12 compassos) contando uma história: começo calmo, meio subindo, fim forte.", dica: "Grave no modo gravação do app e escute depois: o que você mudaria?", q: { ritmo: "shuffle", bpm: 120, prog: "p-blues", titulo: "Improviso: chorus de blues" } }
  ];
  const NIVEL = { facil: "Fácil", inter: "Intermediário", avanc: "Avançado" };

  let cfg = { feitos: {}, lvl: "facil" };
  try { cfg = { ...cfg, ...JSON.parse(localStorage.getItem(CHAVE) || "{}") }; } catch { /* sem armazenamento */ }
  const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(cfg)); } catch { /* sem armazenamento */ } };
  let construido = false, gravando = null, abertoEm = 0, atual = null;

  function html() {
    return `<div class="frs imp" data-lv="${cfg.lvl}">
  <div class="frs-top"><a class="frs-voltar" href="#/ferramentas" aria-label="Voltar para Ferramentas">‹ Ferramentas</a><div class="frs-marca"><b>Improviso</b> guiado</div><span></span></div>
  <p class="nl-intro">Um desafio por vez, tocando com a banda. Leia a tarefa, abra a banda e improvise. Quando sentir que pegou, marque como feito.</p>
  <div class="frs-seg" id="imp-lvl" role="group" aria-label="Nível">${Object.keys(NIVEL).map(k => `<button type="button" data-l="${k}"><i></i>${NIVEL[k]}</button>`).join("")}</div>
  <div class="imp-lista" id="imp-lista"></div>
  <div class="imp-grav" id="imp-grav" hidden></div>
</div>`;
  }
  function pintar() {
    const r = document.querySelector(".imp"); r.dataset.lv = cfg.lvl;
    document.querySelectorAll("#imp-lvl button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l === cfg.lvl));
    document.getElementById("imp-lista").innerHTML = DESAFIOS.filter(d => d.l === cfg.lvl).map(d => `
      <article class="imp-card${cfg.feitos[d.id] ? " feito" : ""}">
        <div class="imp-topo"><strong>${esc(d.t)}</strong><span class="imp-estilo">${esc(d.q.ritmo === "ijexa" ? "Ijexá" : d.q.ritmo === "baiao" ? "Baião" : d.q.ritmo === "shuffle" ? "Blues shuffle" : d.q.ritmo === "swing" ? "Jazz swing" : d.q.ritmo[0].toUpperCase() + d.q.ritmo.slice(1))} · ${d.q.bpm} BPM</span></div>
        <p class="imp-tarefa">${esc(d.tarefa)}</p>
        <p class="imp-dica">${esc(d.dica)}</p>
        <div class="imp-acoes">
          <button type="button" class="frs-btn imp-tocar" data-imp="${d.id}">Tocar com a banda</button>
          <button type="button" class="frs-chip imp-feito" data-feito="${d.id}" aria-pressed="${!!cfg.feitos[d.id]}">${cfg.feitos[d.id] ? "✓ Feito" : "Marcar feito"}</button>
          <button type="button" class="frs-chip" data-gravar="${d.id}" aria-label="Modo gravação deste desafio">● Gravar</button>
        </div>
      </article>`).join("");
  }
  function abrir(d) {
    if (!window.NaipeBanda) { app() && app().avisar("A banda não está disponível agora."); return; }
    const q = new URLSearchParams({ ...d.q, sax: (app() && app().estado().sax) || "" });
    if (MT()) MT().assumirSom("improviso", null);
    atual = d; abertoEm = Date.now();
    window.NaipeBanda.abrir("🎷 " + d.t + ": " + d.tarefa, q, null);
    const dlg = document.getElementById("dlg-banda");
    if (dlg && !dlg.dataset.imp) { dlg.dataset.imp = "1"; dlg.addEventListener("close", fechouBanda); }
  }
  async function fechouBanda() {
    if (!atual || !abertoEm) return;
    const min = (Date.now() - abertoEm) / 60000, d = atual; abertoEm = 0; atual = null;
    if (min < 1 || !app()) return;
    const m = Math.max(1, Math.round(min));
    const ok = await app().confirmar("Registrar no Diário?", `Você improvisou ${m} min no desafio “${d.t}”. Quer registrar essa prática no Diário?`, `Registrar ${m} min`);
    if (ok) app().registrarPratica(m, `Improviso guiado · ${d.t}`);
  }
  // Modo gravação: só o desafio, grande, para gravar o vídeo tocando
  function modoGravacao(d) {
    gravando = d;
    const g = document.getElementById("imp-grav");
    document.body.classList.toggle("fat-gravando", !!d);
    document.querySelector(".imp").classList.toggle("gravacao", !!d);
    if (MT()) MT().telaAcesa("improviso", !!d);
    g.hidden = !d;
    g.innerHTML = d ? `<button type="button" class="frs-sair-grav" data-sair aria-label="Sair do modo gravação">×</button><small>Improviso guiado · ${esc(NIVEL[d.l])}</small><strong>${esc(d.t)}</strong><p>${esc(d.tarefa)}</p>` : "";
    try {
      if (d && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      if (!d && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } catch { /* iPhone: fica só a tela limpa */ }
  }
  function ligarEventos() {
    const r = document.querySelector(".imp");
    r.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.l) { cfg.lvl = b.dataset.l; guardar(); pintar(); }
      if (b.dataset.imp) abrir(DESAFIOS.find(d => d.id === b.dataset.imp));
      if (b.dataset.feito) { const id = b.dataset.feito; cfg.feitos[id] = !cfg.feitos[id]; guardar(); pintar(); }
      if (b.dataset.gravar) modoGravacao(DESAFIOS.find(d => d.id === b.dataset.gravar));
      if ("sair" in b.dataset) modoGravacao(null);
    });
  }
  function render() {
    const el = document.getElementById("improviso-conteudo"); if (!el) return;
    if (!construido) { el.innerHTML = html(); construido = true; ligarEventos(); }
    pintar();
  }
  window.addEventListener("hashchange", () => { if (!ativa() && gravando) modoGravacao(null); });
  if (ativa()) render();
  window.NaipeImproviso = { render, DESAFIOS };
})();
