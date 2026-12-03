(() => {
  "use strict";

  const CHAVE = "cma.v1";
  const AVALIACOES = ["Difícil", "Regular", "Boa", "Muito boa", "Excelente"];
  const DIAS_CURTOS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  const ANDAMENTOS = [
    [40, "Grave"], [60, "Largo"], [66, "Larghetto"], [76, "Adagio"], [108, "Andante"],
    [120, "Moderato"], [156, "Allegro"], [176, "Vivace"], [200, "Presto"], [Infinity, "Prestissimo"]
  ];
  const { icone, ilustracao } = window;

  // ---------- Conteúdo (conteudo.js) ----------

  const CMA = window.CMA || {};
  const RAIZES = Array.isArray(CMA.raizes) ? CMA.raizes : [];
  const FRASES = Array.isArray(CMA.frases) && CMA.frases.length ? CMA.frases : ["Bora tocar?"];
  const RAIZ = {};       // id → raiz
  const EXERCICIO = {};  // id → { ex, ram, raiz }
  for (const raiz of RAIZES) {
    RAIZ[raiz.id] = raiz;
    for (const ram of raiz.ramificacoes || []) {
      for (const ex of ram.exercicios || []) EXERCICIO[ex.id] = { ex, ram, raiz };
    }
  }
  const pilar = i => `${i + 1}º pilar`;
  const exerciciosDaRaiz = raiz => (raiz.ramificacoes || []).flatMap(r => r.exercicios || []);
  const TOTAL_EXERCICIOS = Object.keys(EXERCICIO).length;
  const RAMO = {};       // id → { ram, raiz }
  for (const raiz of RAIZES) for (const ram of raiz.ramificacoes || []) RAMO[ram.id] = { ram, raiz };

  // ---------- Métodos (metodos.js) ----------

  const MET = window.CMA_METODOS || {};
  const LIVROS = MET.livros || {};
  const PASTAS = { raiz: {}, ramificacao: {}, ...(MET.pastas || {}) };
  const INDICACOES = (MET.indicacoes || [])
    .filter(i => LIVROS[i[0]] && RAMO[i[3]])
    .map(([livro, onde, assunto, ramo]) => ({ livro, onde, assunto, ramo }));
  const indicacoesDoRamo = id => INDICACOES.filter(i => i.ramo === id);
  // Arquivo do Drive (id) ou PDF hospedado no próprio site (caminho terminado em .pdf).
  const urlArquivo = id => id ? (/\.pdf$/i.test(id) ? id : `https://drive.google.com/file/d/${encodeURIComponent(id)}/view`) : null;
  const urlPasta = id => id ? `https://drive.google.com/drive/folders/${encodeURIComponent(id)}` : null;
  const nomeLivro = l => l.autor ? `${l.autor} · ${l.titulo}` : l.titulo;

  // Dentro da prévia do Claude (iframe) o navegador bloqueia microfone e rádio.
  const NA_PREVIA = (() => { try { return window.self !== window.top; } catch { return true; } })();
  const AVISO_PREVIA = "Na prévia do Claude o microfone e a rádio ficam bloqueados. Abra o Naipe pelo site ou pelo app instalado no celular.";

  // ---------- Estado e armazenamento ----------

  const estadoPadrao = () => ({
    nome: "",
    metaSemanal: 150,
    sessoes: [],       // { id, data, minutos, raizId, exercicioId, avaliacao, notas }
    feitos: {},        // { [exercicioId]: "AAAA-MM-DD" }
    prazos: {},        // { "r:<raizId>" | "e:<exercicioId>": "AAAA-MM-DD" }
    andamentos: {},    // { [exercicioId]: bpm atual }
    metronomo: { bpm: 80, compasso: 4 },
    desbloqueado: false,
    sax: "",
    tema: "",
    timer: { inicio: null, acumulado: 0 }
  });

  function carregar() {
    try {
      const bruto = localStorage.getItem(CHAVE);
      if (!bruto) return estadoPadrao();
      return { ...estadoPadrao(), ...JSON.parse(bruto) };
    } catch {
      return estadoPadrao();
    }
  }

  // Limpeza: se este aparelho chegou a abrir o antigo modo demonstração, devolve os dados reais
  try {
    if (localStorage.getItem("cma.demo") === "1") {
      const real = localStorage.getItem("cma.v1.real");
      if (real) localStorage.setItem(CHAVE, real); else localStorage.removeItem(CHAVE);
      localStorage.removeItem("cma.v1.real"); localStorage.removeItem("cma.demo");
    }
  } catch {}
  let estado = carregar();

  function aplicarTema() {
    const tema = estado.tema === "preto" ? "preto" : "verde";
    if (tema === "verde") document.documentElement.dataset.tema = "verde";
    else delete document.documentElement.dataset.tema;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", document.documentElement.classList.contains("moderno") ? "#04170f" : tema === "verde" ? "#0b2a20" : "#0e0e11");
  }
  aplicarTema();

  // ---------- Acesso (versão grátis x completa) ----------

  const ACESSO = CMA.acesso && !CMA.acesso.livre && Array.isArray(CMA.acesso.codigos) && CMA.acesso.codigos.length ? CMA.acesso : null;
  const liberada = raiz => !ACESSO || estado.desbloqueado || (ACESSO.gratis || []).includes(raiz.id);
  const temBloqueio = () => RAIZES.some(r => !liberada(r));

  function urlConhecer() {
    const pagina = ACESSO && urlSegura(ACESSO.paginaVendas);
    if (pagina) return pagina;
    const prof = CMA.professor || {};
    const numero = String(prof.whatsapp || "").replace(/\D/g, "");
    const texto = `Olá${prof.nome ? " " + prof.nome.split(" ")[0] : ""}! Quero conhecer o Naipe completo.`;
    return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
  }

  // SHA-256 próprio: funciona mesmo sem HTTPS (onde o navegador desliga o crypto.subtle)
  function sha256(bytes) {
    const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
      0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
      0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
      0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    const H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    const len = bytes.length, total = ((len + 9 + 63) >> 6) << 6, m = new Uint8Array(total);
    m.set(bytes); m[len] = 0x80;
    const bits = len * 8; m[total - 4] = bits >>> 24; m[total - 3] = bits >>> 16; m[total - 2] = bits >>> 8; m[total - 1] = bits;
    const w = new Uint32Array(64), r = (x, n) => (x >>> n) | (x << (32 - n));
    for (let i = 0; i < total; i += 64) {
      for (let t = 0; t < 16; t++) w[t] = (m[i + t * 4] << 24) | (m[i + t * 4 + 1] << 16) | (m[i + t * 4 + 2] << 8) | m[i + t * 4 + 3];
      for (let t = 16; t < 64; t++) {
        const s0 = r(w[t - 15], 7) ^ r(w[t - 15], 18) ^ (w[t - 15] >>> 3), s1 = r(w[t - 2], 17) ^ r(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t++) {
        const t1 = (h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + K[t] + w[t]) | 0;
        const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map(x => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }

  async function impressao(texto) {
    const dados = new TextEncoder().encode(texto);
    if (window.crypto && crypto.subtle) {
      try {
        const hash = await crypto.subtle.digest("SHA-256", dados);
        return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, "0")).join("");
      } catch {}
    }
    return sha256(dados);
  }

  // Planos: "acompanhamento" (grupo ou mentoria, com relatório para o professor) ou "app" (só o app).
  // Quem liberou antes da divisão dos planos fica com acompanhamento.
  const temAcompanhamento = () => !ACESSO || (estado.desbloqueado && estado.plano !== "app");

  async function tentarCodigo(bruto) {
    const codigo = String(bruto || "").trim().toUpperCase().replace(/\s+/g, "");
    if (!codigo) { avisar("Digite o código de acesso."); return false; }
    let impr;
    try { impr = await impressao(codigo); } catch { avisar("Não foi possível conferir o código neste navegador."); return false; }
    const acomp = ACESSO.codigos.includes(impr);
    const soApp = (ACESSO.codigosApp || []).includes(impr);
    if (!acomp && !soApp) { avisar("Código inválido. Confira com o professor."); return false; }
    const jaTinhaAcomp = estado.desbloqueado && estado.plano !== "app";
    estado.desbloqueado = true;
    estado.plano = acomp || jaTinhaAcomp ? "acompanhamento" : "app";
    salvar();
    avisar(estado.plano === "acompanhamento" ? "Naipe completo com acompanhamento liberado!" : "Naipe completo liberado!");
    renderTela();
    return true;
  }

  function htmlCodigo() {
    return `<form class="form-codigo" data-form-codigo>
      <label for="inp-codigo-${rotaAtual.tela}">Já comprei: meu código de acesso</label>
      <div class="linha-codigo">
        <input type="text" id="inp-codigo-${rotaAtual.tela}" name="codigo" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Digite o código">
        <button class="btn primario" type="submit">Liberar</button>
      </div>
    </form>`;
  }

  document.addEventListener("submit", ev => {
    const f = ev.target.closest("[data-form-codigo]");
    if (!f) return;
    ev.preventDefault();
    tentarCodigo(f.querySelector("input").value);
  });

  function salvar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(estado));
    } catch {
      avisar("Não foi possível salvar neste aparelho.");
    }
  }

  // ---------- Utilidades ----------

  const $ = sel => document.querySelector(sel);
  const pad = n => String(n).padStart(2, "0");
  const dataISO = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const deISO = s => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
  const hojeISO = () => dataISO(new Date());
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const limitar = (v, min, max) => Math.min(max, Math.max(min, v));
  const nomeAndamento = bpm => ANDAMENTOS.find(([max]) => bpm < max)[1];
  const corRaiz = raiz => `--c1:${escapar(raiz.cor || "#d4a24c")};--c2:${escapar(raiz.cor2 || raiz.cor || "#e9c27a")}`;
  const dois = n => String(n).padStart(2, "0");

  function escapar(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function segunda(d) {
    const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    r.setDate(r.getDate() - ((r.getDay() + 6) % 7));
    return r;
  }

  function diasAte(iso) {
    return Math.round((deISO(iso) - deISO(hojeISO())) / 864e5);
  }

  const maiuscula = t => t.charAt(0).toUpperCase() + t.slice(1);

  function formatarData(iso) {
    const dias = diasAte(iso);
    if (dias === 0) return "Hoje";
    if (dias === -1) return "Ontem";
    return maiuscula(deISO(iso).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" }));
  }

  function formatarMinutos(min) {
    if (min < 60) return `${min} min`;
    const h = Math.floor(min / 60), m = min % 60;
    return m ? `${h}h ${m}min` : `${h}h`;
  }

  function urlSegura(url) {
    if (!url || !String(url).trim()) return null;
    try {
      const u = new URL(url, location.href);
      return ["http:", "https:"].includes(u.protocol) ? u.href : null;
    } catch { return null; }
  }

  function urlReferencia(ref) {
    if (ref.url) return urlSegura(ref.url);
    if (ref.busca) return "https://www.youtube.com/results?search_query=" + encodeURIComponent(ref.busca);
    return null;
  }

  function hidratarIcones(raiz = document) {
    raiz.querySelectorAll("[data-icone]").forEach(el => {
      if (el.dataset.iconePronto) return;
      el.insertAdjacentHTML("afterbegin", icone(el.dataset.icone));
      el.dataset.iconePronto = "1";
    });
  }

  let avisoTimeout;
  function avisar(msg) {
    let el = $(".aviso");
    if (!el) {
      el = document.createElement("div");
      el.className = "aviso";
      el.setAttribute("role", "status");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(avisoTimeout);
    avisoTimeout = setTimeout(() => { el.hidden = true; }, 2600);
  }

  // Janela de confirmação própria (funciona em qualquer navegador)
  const dlgConf = $("#dlg-confirmar");
  function confirmar(titulo, texto, rotuloSim = "Confirmar") {
    $("#conf-titulo").textContent = titulo;
    $("#conf-texto").textContent = texto;
    $("#conf-sim").textContent = rotuloSim;
    dlgConf.returnValue = "";
    dlgConf.showModal();
    return new Promise(ok => dlgConf.addEventListener("close", () => ok(dlgConf.returnValue === "sim"), { once: true }));
  }

  // ---------- Progresso e prazos ----------

  const feito = exId => !!estado.feitos[exId];

  function progressoRaiz(raiz) {
    const exs = exerciciosDaRaiz(raiz);
    const feitos = exs.filter(e => feito(e.id)).length;
    return { feitos, total: exs.length, pct: exs.length ? Math.round((feitos / exs.length) * 100) : 0, completa: exs.length > 0 && feitos === exs.length };
  }

  function statusPrazo(iso, concluido) {
    if (concluido) return { texto: "Concluído", classe: "ok" };
    const dias = diasAte(iso);
    if (dias < 0) return { texto: "Remarcar prazo", classe: "remarcar" };
    if (dias === 0) return { texto: "Vence hoje", classe: "urgente" };
    if (dias === 1) return { texto: "Vence amanhã", classe: "urgente" };
    return { texto: `Em ${dias} dias`, classe: dias <= 7 ? "proximo" : "" };
  }

  function seloPrazo(chave, concluido) {
    const iso = estado.prazos[chave];
    if (!iso) return "";
    const s = statusPrazo(iso, concluido);
    return `<span class="selo ${s.classe}">${escapar(s.texto)}</span>`;
  }

  function campoPrazo(chave, rotulo) {
    return `<label class="campo-prazo">${icone("calendario")}<span>${escapar(rotulo)}</span>
      <span class="campo-prazo-linha">
        <input type="date" data-prazo="${escapar(chave)}" value="${escapar(estado.prazos[chave] || "")}">
        ${estado.prazos[chave] ? `<button type="button" class="link-acao" data-limpar-prazo="${escapar(chave)}">Remover</button>` : ""}
      </span>
    </label>`;
  }

  document.addEventListener("change", ev => {
    const inp = ev.target.closest("[data-prazo]");
    if (!inp) return;
    if (inp.value) estado.prazos[inp.dataset.prazo] = inp.value;
    else delete estado.prazos[inp.dataset.prazo];
    salvar();
    renderTela();
    avisar(inp.value ? "Prazo definido." : "Prazo removido.");
  });

  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-limpar-prazo]");
    if (!b) return;
    delete estado.prazos[b.dataset.limparPrazo];
    salvar();
    renderTela();
  });

  function proximosPrazos() {
    const itens = [];
    for (const [chave, iso] of Object.entries(estado.prazos)) {
      const [tipo, id] = [chave.slice(0, 1), chave.slice(2)];
      if (tipo === "r" && RAIZ[id]) {
        const p = progressoRaiz(RAIZ[id]);
        if (p.completa) continue;
        itens.push({ iso, raiz: RAIZ[id], titulo: RAIZ[id].titulo, contexto: `Pilar · ${p.feitos}/${p.total} exercícios`, href: `#/raiz/${id}` });
      } else if (tipo === "e" && EXERCICIO[id] && !feito(id)) {
        const { ex, raiz } = EXERCICIO[id];
        itens.push({ iso, raiz, titulo: ex.titulo, contexto: raiz.titulo, href: `#/ex/${id}` });
      }
    }
    return itens.sort((a, b) => a.iso.localeCompare(b.iso));
  }

  function proximoExercicio() {
    for (const raiz of RAIZES.filter(liberada)) {
      for (const ram of raiz.ramificacoes || []) {
        const ex = (ram.exercicios || []).find(e => !feito(e.id));
        if (ex) return { ex, ram, raiz };
      }
    }
    return null;
  }

  // ---------- Navegação (rotas por #hash) ----------

  let rotaAtual = { tela: "inicio", id: null };

  function lerRota() {
    const [, tela = "inicio", id = null] = location.hash.replace(/^#/, "").split("/");
    const validas = ["inicio", "raizes", "raiz", "ex", "tocar", "metodos", "metodo", "diario", "ajustes", "trilha", "estudo", "fatiador", "ciclo", "dedilhado", "ferramentas", "estudos", "frases", "notas-longas", "intervalos", "improviso", "dinamica", "tirar-de-ouvido"];
    rotaAtual = validas.includes(tela) ? { tela, id: id && decodeURIComponent(id) } : { tela: "inicio", id: null };
    if (rotaAtual.tela === "raiz" && !RAIZ[rotaAtual.id]) rotaAtual = { tela: "raizes", id: null };
    if (rotaAtual.tela === "ex" && !EXERCICIO[rotaAtual.id]) rotaAtual = { tela: "raizes", id: null };
    if (rotaAtual.tela === "metodo" && !LIVROS[rotaAtual.id]) rotaAtual = { tela: "metodos", id: null };
    if (rotaAtual.tela === "ex" && !liberada(EXERCICIO[rotaAtual.id].raiz)) rotaAtual = { tela: "raiz", id: EXERCICIO[rotaAtual.id].raiz.id };
  }

  function mostrarTela() {
    const telaId = { ex: "exercicio", metodo: "metodos", estudo: "trilha", estudos: "trilha" }[rotaAtual.tela] || rotaAtual.tela;
    document.querySelectorAll(".tela").forEach(t => t.classList.toggle("ativa", t.id === `tela-${telaId}`));
    const deUmPilar = rotaAtual.tela === "metodo" && typeof pilha !== "undefined" && /^#\/(raiz|ex)\//.test(pilha[pilha.length - 2] || "");
    const beta = !!window.NAIPE_BETA; // com as abas Teoria e Estudo, Métodos mora dentro de Pilares
    const abaTrilha = rotaAtual.tela === "trilha" && window.NaipeTrilha && window.NaipeTrilha.aba ? window.NaipeTrilha.aba(rotaAtual.id) : null;
    const aba = abaTrilha || { raiz: "raizes", ex: "raizes", fatiador: "ferramentas", ciclo: "ferramentas", dedilhado: "ferramentas", frases: "ferramentas", "notas-longas": "ferramentas", dinamica: "ferramentas", "tirar-de-ouvido": "ferramentas", intervalos: "ferramentas", improviso: "ferramentas", metodo: deUmPilar || beta ? "raizes" : "metodos", metodos: beta ? "raizes" : "metodos" }[rotaAtual.tela] || rotaAtual.tela;
    const abaFinal = aba === "trilha" || aba === "estudo" ? "estudos" : aba;
    document.querySelectorAll(".abas a").forEach(a => a.classList.toggle("ativa", a.dataset.aba === abaFinal));
  }

  function renderTela() {
    switch (rotaAtual.tela) {
      case "inicio": renderInicio(); if (window.NaipeTreino) window.NaipeTreino.render(); break; // o cartão do Estudo (NaipeTrilha.inicio) saiu do Início: o treino é a sugestão do dia
      case "raizes": renderRaizes(); break;
      case "raiz": renderRaiz(RAIZ[rotaAtual.id]); break;
      case "ex": renderExercicio(rotaAtual.id); renderGravador(rotaAtual.id); break;
      case "tocar": renderTocar(); break;
      case "metodos": renderMetodos(); break;
      case "metodo": renderMetodo(rotaAtual.id); break;
      case "diario": renderInicio(); renderDiario(); if (window.NaipeMateriais) window.NaipeMateriais.render(); if (window.NaipeEvolucao) window.NaipeEvolucao.render(); break;
      case "ajustes": renderAjustes(); break;
      case "fatiador": if (window.NaipeFatiador) window.NaipeFatiador.render(); break;
      case "ciclo": if (window.NaipeCiclo) window.NaipeCiclo.render(); break;
      case "dedilhado": if (window.NaipeDedilhadoTela) window.NaipeDedilhadoTela.render(); break;
      case "frases": if (window.NaipeFrases) window.NaipeFrases.render(); break;
      case "notas-longas": if (window.NaipeNotasLongas) window.NaipeNotasLongas.render(); break;
      case "dinamica": if (window.NaipeDinamica) window.NaipeDinamica.render(); break;
      case "tirar-de-ouvido": if (window.NaipeOuvido) window.NaipeOuvido.render(); break;
      case "intervalos": if (window.NaipeIntervalos) window.NaipeIntervalos.render(); break;
      case "improviso": if (window.NaipeImproviso) window.NaipeImproviso.render(); break;
      case "trilha": if (window.NaipeTrilha) window.NaipeTrilha.render(rotaAtual.id); break;
      case "estudo": if (window.NaipeTrilha) window.NaipeTrilha.render(null, "estudo"); porDica(); break;
      case "estudos": if (window.NaipeTrilha) window.NaipeTrilha.render(null, "entrada"); break;
    }
    colocarBusca();
  }

  // Lupa de busca também no topo de Pilares, Ferramentas, Estudos e Tocar junto (no Início ela já fica no alto)
  function colocarBusca() {
    const com = ["raizes", "ferramentas", "estudos", "estudo", "tocar"].includes(rotaAtual.tela) || (rotaAtual.tela === "trilha" && !rotaAtual.id);
    if (!com || (rotaAtual.tela === "tocar" && rotaAtual.id === "base")) return;
    const cab = document.querySelector(".tela.ativa .cabecalho");
    if (!cab || cab.querySelector(".btn-busca-cab")) return;
    cab.classList.add("com-busca");
    cab.insertAdjacentHTML("afterbegin", `<button class="btn-topo btn-busca-cab" type="button" aria-label="Buscar no app">${icone("busca")}</button>`);
    // na altura do sobretítulo (no Tocar junto, a barra da Rádio fica acima dele)
    const sob = cab.querySelector(".sobretitulo");
    if (sob && sob.offsetTop > 40) cab.querySelector(".btn-busca-cab").style.top = `${sob.offsetTop - 10}px`;
  }
  document.addEventListener("click", ev => { if (ev.target.closest(".btn-busca-cab")) abrirBusca(); });

  // Histórico próprio: o botão voltar leva para a tela anterior, no mesmo ponto.
  const pilha = [location.hash || "#/inicio"];
  const posicoes = {};
  const telaAnterior = () => pilha[pilha.length - 2] || "";
  // Veio do Início (Treino do dia)? Então o "voltar" leva de volta para lá, e não para o pilar
  const vindoDoInicio = () => pilha.length > 1 && /^(#\/?(inicio)?)?$/.test(telaAnterior());
  function guardarPosicao(hash) {
    const tela = document.querySelector(".tela.ativa");
    posicoes[hash] = { y: window.scrollY, abertos: tela ? [...tela.querySelectorAll("details")].map(d => d.open) : [] };
  }
  function restaurarPosicao(hash) {
    const pos = posicoes[hash];
    if (!pos) return window.scrollTo(0, 0);
    const tela = document.querySelector(".tela.ativa");
    const dets = tela ? [...tela.querySelectorAll("details")] : [];
    if (dets.length === pos.abertos.length) dets.forEach((d, i) => { d.open = pos.abertos[i]; });
    requestAnimationFrame(() => window.scrollTo(0, pos.y));
  }

  window.addEventListener("hashchange", () => {
    if (grav.gravando) pararGravacao();
    // trocou de tela: a comemoração ("Muito bem!") não fica por cima da tela nova
    const fest = document.getElementById("comemora");
    if (fest && !fest.hidden) { clearTimeout(confeteTimer); fecharComemoracao(); }
    const antes = rotaAtual;
    const novo = location.hash || "#/inicio";
    guardarPosicao(pilha[pilha.length - 1]);
    const voltando = pilha.length > 1 && telaAnterior() === novo;
    if (voltando) pilha.pop(); else pilha.push(novo);
    if (pilha.length > 50) pilha.splice(0, pilha.length - 50);
    lerRota(); mostrarTela(); renderTela();
    if (rotaAtual.tela !== "tocar") fecharRit();
    // trocar entre Play-alongs e Naipe Rit não rola a tela para o topo
    if (antes.tela === "tocar" && rotaAtual.tela === "tocar") return;
    if (voltando) restaurarPosicao(novo); else window.scrollTo(0, 0);
  });

  // Botões "voltar": usam o histórico quando a tela anterior é a de destino
  document.addEventListener("click", ev => {
    const v = ev.target.closest("a.btn-voltar, a[data-voltar]");
    if (!v) return;
    if (pilha.length > 1 && telaAnterior() === v.getAttribute("href")) { ev.preventDefault(); history.back(); }
  });

  // "Ver todos os métodos" no cartão do pilar
  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-mp-mais]");
    if (!b) return;
    b.closest(".metodos-pilar").querySelectorAll(".mp-extra").forEach(a => { a.hidden = false; });
    b.remove();
  });

  // ---------- Início ----------

  function minutosPorDia() {
    const mapa = {};
    for (const s of estado.sessoes) mapa[s.data] = (mapa[s.data] || 0) + s.minutos;
    return mapa;
  }

  function calcularSequencia(mapa) {
    const d = new Date();
    if (!mapa[dataISO(d)]) d.setDate(d.getDate() - 1); // ainda dá tempo de praticar hoje
    let dias = 0;
    while (mapa[dataISO(d)]) { dias++; d.setDate(d.getDate() - 1); }
    return dias;
  }

  // Diagrama do percurso: um saxofone de onde nascem as raízes.
  // Cada raiz se preenche com a sua cor conforme o progresso do aluno.
  // Meu percurso · "Sax vivo": o sax no centro e os 6 pilares em círculo, cada um com o seu anel de progresso.
  // Cada pilar concluído acende uma chave do sax; o pilar da vez brilha em neon.
  function arvoreSVG() {
    const n = RAIZES.length || 1, cx = 170, cy = 160, raio = 120, R = 21, volta = 2 * Math.PI * R;
    const atual = proximoExercicio();
    const chavesXY = [[161, 68], [159, 82], [157, 96], [155, 110], [153, 123], [186, 120]];
    const pilares = RAIZES.map((raiz, i) => {
      const ang = (-90 + i * 360 / n) * Math.PI / 180;
      const x = Math.round(cx + raio * Math.cos(ang)), y = Math.round(cy + raio * Math.sin(ang));
      const p = progressoRaiz(raiz), agora = !!(atual && atual.raiz === raiz), aberta = liberada(raiz);
      const rotY = i === 0 ? y - R - 9 : y + R + 17;
      const centro = p.completa ? "✓" : !aberta ? "🔒" : `${p.pct}%`;
      return `<a href="#/raiz/${encodeURIComponent(raiz.id)}" class="sv-pilar${agora ? " agora" : ""}${p.completa ? " completo" : ""}" aria-label="${i + 1}º pilar: ${escapar(raiz.titulo)}, ${p.pct}% concluído${agora ? ", você está aqui" : ""}" style="color:${escapar(raiz.cor)};--cor2:${escapar(raiz.cor2 || raiz.cor)}">
        ${agora ? `<circle cx="${x}" cy="${y}" r="${R + 6}" class="sv-neon"/>` : ""}
        <circle cx="${x}" cy="${y}" r="${R + 10}" class="sv-toque"/>
        <circle cx="${x}" cy="${y}" r="${R}" class="sv-fundo"/>
        ${p.pct ? `<circle cx="${x}" cy="${y}" r="${R}" class="sv-anel" stroke-dasharray="${(p.pct / 100 * volta).toFixed(1)} ${volta.toFixed(1)}" transform="rotate(-90 ${x} ${y})"/>` : ""}
        <text x="${x}" y="${y + 4.5}" text-anchor="middle" class="sv-pct">${centro}</text>
        <text x="${x}" y="${rotY}" text-anchor="middle" class="sv-nome">${escapar(raiz.curto || raiz.titulo)}</text>
      </a>`;
    }).join("");
    const chaves = chavesXY.map(([x, y], i) => {
      const r = RAIZES[i], acesa = r && progressoRaiz(r).completa;
      return `<circle cx="${x}" cy="${y}" r="${i === 5 ? 3.8 : 4.4}" class="sax-chave${acesa ? " acesa" : ""}"/>`;
    }).join("");
    return `<svg viewBox="0 0 340 322" role="img" aria-label="Meu percurso: um saxofone com os seis pilares do Naipe em volta">
      <defs>
        <linearGradient id="latao" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fbe3a4"/><stop offset=".45" stop-color="#d9a547"/><stop offset="1" stop-color="#8a5a1c"/>
        </linearGradient>
        <radialGradient id="brilho-sax" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#3dffb0" stop-opacity=".2"/><stop offset=".6" stop-color="#d4a24c" stop-opacity=".12"/><stop offset="1" stop-color="#d4a24c" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle cx="${cx}" cy="${cy}" r="${raio}" class="sv-orbita"/>
      <circle cx="${cx}" cy="${cy}" r="88" fill="url(#brilho-sax)"/>
      <g transform="translate(3 66)"><g class="sax" fill="none" stroke-linecap="round">
        <path d="M162 52C162 36 146 26 128 30" stroke="url(#latao)" stroke-width="6"/>
        <path d="M128 30L113 35.5" stroke="#18181d" stroke-width="8.5"/>
        <path d="M126 27.5l3 6.5" stroke="#f6d58b" stroke-width="2.2"/>
        <path d="M162 52C160 86 152 112 152 132" stroke="url(#latao)" stroke-width="15"/>
        <path d="M152 132C152 164 189 164 189 134" stroke="url(#latao)" stroke-width="19"/>
        <path d="M189 134C190 116 193 101 198 90" stroke="url(#latao)" stroke-width="22"/>
        <path d="M163 56l-11 70" stroke="#fff3cf" stroke-opacity=".45" stroke-width="2"/>
        <ellipse cx="202" cy="82" rx="20" ry="8.5" transform="rotate(-18 202 82)" fill="url(#latao)"/>
        <ellipse cx="202.5" cy="81.5" rx="14.5" ry="5" transform="rotate(-18 202.5 81.5)" fill="#2a1d09"/>
        <path d="M168 60c6 4 6 12 4 18" stroke="#b7863a" stroke-width="2"/>
        ${chaves}
      </g></g>
      ${pilares}
    </svg>`;
  }

  // Cartão "Agora": o pilar da vez explicado, com o próximo exercício a um toque
  function cartaoAgora() {
    const atual = proximoExercicio();
    if (!atual) {
      if (temBloqueio()) {
        const bloq = RAIZES.find(r => !liberada(r));
        return `<div class="sv-agora"><p class="sv-agora-sob">Próximo passo</p><p class="sv-agora-tit">Desbloqueie ${escapar(bloq.titulo)}</p><p class="mudo">Você concluiu a parte grátis do percurso.</p><a class="sv-continuar" href="#/raiz/${encodeURIComponent(bloq.id)}">Conhecer o pilar ${escapar(bloq.titulo)}</a></div>`;
      }
      return `<div class="sv-agora"><p class="sv-agora-sob">Percurso completo</p><p class="sv-agora-tit">Todas as chaves acesas!</p><p class="mudo">Você trabalhou os seis pilares do Naipe. Escolha um para aprofundar.</p><a class="sv-continuar" href="#/raizes">Revisar um pilar</a></div>`;
    }
    const { raiz, ex } = atual, i = RAIZES.indexOf(raiz), p = progressoRaiz(raiz), comecando = !Object.keys(estado.feitos).some(id => EXERCICIO[id]);
    return `<div class="sv-agora" style="--cor:${escapar(raiz.cor)};--cor2:${escapar(raiz.cor2 || raiz.cor)}">
      <p class="sv-agora-sob">${comecando ? "Comece por aqui" : "Agora"} · ${i + 1}º pilar</p>
      <p class="sv-agora-tit">${escapar(raiz.titulo)}</p>
      <p class="mudo">${escapar(raiz.resumo || "")}</p>
      <div class="sv-agora-prog"><span class="sv-agora-barra"><span style="width:${p.pct}%"></span></span>${p.feitos} de ${p.total} exercícios</div>
      <a class="sv-continuar" href="#/ex/${encodeURIComponent(ex.id)}">▶ ${comecando ? "Começar" : "Continuar"}: ${escapar(ex.titulo)}</a>
    </div>`;
  }

  // Letreiros: frase do dia e rádio
  function montarLetreiroFrases(diaDoAno) {
    const faixa = $("#letreiro-faixa");
    if (!faixa || faixa.dataset.dia === String(diaDoAno)) return;
    faixa.dataset.dia = String(diaDoAno);
    const ordem = Array.from({ length: Math.min(FRASES.length, 6) }, (_, i) => FRASES[(diaDoAno + i) % FRASES.length]);
    const bloco = ordem.map(f => `<span class="letreiro-item">${escapar(f)}</span><span class="letreiro-sep">✦</span>`).join("");
    faixa.innerHTML = bloco + bloco;
    faixa.style.setProperty("--duracao", `${Math.max(34, ordem.join(" ").length * 0.34)}s`);
  }

  function atualizarLetreiroRadio() {
    const faixa = $("#letreiro-radio-faixa");
    if (!faixa) return;
    const tocando = typeof radio !== "undefined" && (radio.tocando || radio.carregando);
    const texto = tocando && radio.estacao ? `Rádio Naipe · ${radio.estacao.nome}` : "Ouvir a Rádio Naipe";
    if (faixa.dataset.texto === texto) return;
    faixa.dataset.texto = texto;
    faixa.innerHTML = `<span>${escapar(texto)}</span>`;
    const bt = $("#letreiro-radio");
    bt.classList.toggle("tocando", tocando);
    const pl = bt.querySelector(".letreiro-radio-play");
    if (pl) pl.innerHTML = icone(tocando ? "pause" : "play");
    bt.setAttribute("aria-label", tocando ? `Rádio Naipe tocando ${radio.estacao ? radio.estacao.nome : ""}. Toque para trocar de estação` : "Rádio Naipe: toque para ouvir");
  }

  function renderCartaoGratis() {
    const c = $("#cartao-gratis");
    if (!c) return;
    c.hidden = !temBloqueio();
    const a = c.querySelector("[data-conhecer]");
    if (a) a.href = urlConhecer();
  }

  function renderInicio() {
    renderCartaoGratis();
    renderLembreteBackup();
    const hora = new Date().getHours();
    const cumprimento = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite";
    $("#saudacao").textContent = estado.nome ? `${cumprimento}, ${estado.nome}.` : `${cumprimento}.`;
    $("#hero-data").textContent = maiuscula(new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }));
    const diaDoAno = Math.floor(deISO(hojeISO()) / 864e5);
    $("#frase-dia").textContent = FRASES[diaDoAno % FRASES.length];
    montarLetreiroFrases(diaDoAno);
    atualizarLetreiroRadio();

    const totalFeitos = Object.keys(estado.feitos).filter(id => EXERCICIO[id]).length;
    const pctTotal = TOTAL_EXERCICIOS ? Math.round((totalFeitos / TOTAL_EXERCICIOS) * 100) : 0;
    $("#arvore").innerHTML = arvoreSVG() + cartaoAgora();
    $("#percurso-pct").textContent = `${pctTotal}%`;
    $("#arvore-legenda").textContent = pctTotal === 100 ? "Percurso completo. Todos os pilares do Naipe foram trabalhados."
      : `${totalFeitos} de ${TOTAL_EXERCICIOS} exercícios · cada pilar concluído acende uma chave do sax. Toque num pilar para abrir.`;

    renderEstudoDia();

    const mapa = minutosPorDia();
    const inicioSemana = segunda(new Date());
    let totalSemana = 0;
    let html = "";
    for (let i = 0; i < 7; i++) {
      const d = new Date(inicioSemana); d.setDate(d.getDate() + i);
      const iso = dataISO(d);
      const min = mapa[iso] || 0;
      totalSemana += min;
      html += `<div class="dia${min ? " praticou" : ""}${iso === hojeISO() ? " hoje" : ""}"><div class="dia-ponto" title="${min} min"><span style="height:${Math.min(100, Math.round((min / Math.max(5, metaDoDia(d))) * 100))}%"></span></div>${DIAS_CURTOS[i]}</div>`;
    }
    $("#semana").innerHTML = html;

    $("#stat-semana").textContent = totalSemana;
    const seq = calcularSequencia(mapa);
    const comecou = estado.sessoes.length > 0 || Object.keys(estado.feitos).length > 0;
    $("#stats-boas").hidden = comecou;
    $("#stats-linha").hidden = !comecou;
    // sem sequência no momento: convite em vez de um zero que soa como cobrança
    $("#stat-sequencia").textContent = seq || "✦";
    $("#stat-sequencia-rotulo").textContent = seq === 1 ? "dia seguido" : seq ? "dias seguidos" : "nova sequência hoje";
    $("#stat-exercicios").textContent = `${totalFeitos}/${TOTAL_EXERCICIOS}`;

    const pct = Math.min(100, Math.round((totalSemana / estado.metaSemanal) * 100));
    $("#meta-barra").style.width = pct + "%";
    $("#meta-texto").textContent = `${totalSemana} / ${estado.metaSemanal} min` + (pct >= 100 ? " · meta batida" : "");

    const prazos = proximosPrazos().slice(0, 5);
    $("#prazos-vazio").hidden = prazos.length > 0;
    $("#prazos-resumo").textContent = prazos.length ? `${prazos.length} ${prazos.length === 1 ? "prazo marcado" : "prazos marcados"}` : "Nenhum prazo marcado";
    $("#lista-prazos").innerHTML = prazos.map(p => {
      const s = statusPrazo(p.iso, false);
      return `<li><a class="prazo-item" href="${p.href}" style="${corRaiz(p.raiz)}">
        <span class="mini-ilus">${ilustracao(p.raiz.icone)}</span>
        <span class="prazo-texto"><strong>${escapar(p.titulo)}</strong><span class="mudo">${escapar(p.contexto)} · ${escapar(deISO(p.iso).toLocaleDateString("pt-BR"))}</span></span>
        <span class="selo ${s.classe}">${escapar(s.texto)}</span>
      </a></li>`;
    }).join("");

    $("#cartao-relatorio").hidden = !temAcompanhamento();
    const conv = $("#cartao-acomp");
    if (conv) { conv.hidden = !(estado.desbloqueado && !temAcompanhamento()); const a = conv.querySelector("[data-conhecer-acomp]"); if (a) a.href = urlConhecer(); }
    if (PROFESSOR.nome) $("#btn-relatorio").textContent = `Enviar relatório para ${PROFESSOR.nome.split(" ")[0]}`;

    renderTimer();
  }

  // ---------- Raízes ----------

  function renderRaizes() {
    const totalMin = estado.sessoes.reduce((t, x) => t + (x.minutos || 0), 0);
    const totEx = RAIZES.reduce((t, r) => t + progressoRaiz(r).total, 0), feitosEx = RAIZES.reduce((t, r) => t + progressoRaiz(r).feitos, 0);
    const res = $("#raizes-resumo");
    if (res) res.innerHTML = totalMin || feitosEx ? `<div class="raizes-resumo"><div><strong>${totalMin >= 60 ? `${Math.floor(totalMin / 60)} h${totalMin % 60 ? ` ${totalMin % 60} min` : ""}` : `${totalMin} min`}</strong><span>de estudo no total</span></div><div><strong>${feitosEx}/${totEx}</strong><span>exercícios dos pilares</span></div><div class="raizes-barra"><span class="barra clara"><span class="barra-preenchida" style="width:${totEx ? Math.round(feitosEx / totEx * 100) : 0}%"></span></span></div></div>` : "";
    $("#lista-raizes").innerHTML = RAIZES.map((raiz, i) => {
      const p = progressoRaiz(raiz);
      if (!liberada(raiz)) return `<a class="raiz-card bloqueada" href="#/raiz/${encodeURIComponent(raiz.id)}" style="${corRaiz(raiz)}">
        <span class="raiz-card-ilus">${ilustracao(raiz.icone)}</span>
        <span class="raiz-titulo">${escapar(raiz.titulo)} <span class="pilar-selo">${pilar(i)}</span></span>
        <span class="raiz-resumo">${escapar(raiz.resumo)}</span>
        <span class="raiz-rodape"><span class="selo-bloqueio">${icone("cadeado")}Método completo</span></span>
      </a>`;
      return `<a class="raiz-card" href="#/raiz/${encodeURIComponent(raiz.id)}" style="${corRaiz(raiz)}">
        <span class="raiz-card-ilus">${ilustracao(raiz.icone)}</span>
        <span class="raiz-titulo">${escapar(raiz.titulo)} <span class="pilar-selo">${pilar(i)}</span></span>
        <span class="raiz-resumo">${escapar(raiz.resumo)}</span>
        <span class="raiz-rodape">
          <span class="barra clara"><span class="barra-preenchida" style="width:${p.pct}%"></span></span>
          <span class="raiz-contagem">${p.completa ? "Completa" : `${p.feitos}/${p.total}`}</span>
        </span>
        ${seloPrazo("r:" + raiz.id, p.completa)}
      </a>`;
    }).join("") || `<p class="vazio">Nenhum pilar publicado ainda.</p>`;
  }

  function htmlReferencias(refs) {
    const validas = (refs || []).map(r => ({ ...r, href: urlReferencia(r) })).filter(r => r.href);
    if (!validas.length) return "";
    return `<div class="referencias"><h4>${icone("nota")}Ouça as referências</h4><div class="ref-grade">${validas.map(r => {
      const link = `<a class="ref" href="${escapar(r.href)}" target="_blank" rel="noopener">
        ${icone(r.busca && !r.url ? "youtube" : "externo", "ref-ic")}
        <span class="ref-texto"><strong>${escapar(r.titulo)}</strong>${r.detalhe ? `<span>${escapar(r.detalhe)}</span>` : ""}</span>
      </a>`;
      const mats = (temBloqueio() ? [] : r.material || []).map(m => ({ ...m, href: urlSegura(urlArquivo(m.arquivo)) })).filter(m => m.href);
      if (!mats.length) return link;
      return `<div class="ref-bloco">${link}<div class="ref-material">${mats.map(m =>
        `<a href="${escapar(m.href)}" target="_blank" rel="noopener">${icone(/playback/i.test(m.rotulo) ? "nota" : "pdf")}${escapar(m.rotulo)}</a>`).join("")}</div></div>`;
    }).join("")}</div></div>`;
  }

  // "Ex. 1–10 · pág. 5–6" → rótulos claros: EXERCÍCIOS 1 a 10 · PÁGINAS 5 a 6
  function htmlOnde(onde) {
    const plural = v => /[–,]| e /.test(v);
    return `<span class="loc">${String(onde).split(" · ").map(p => {
      let m, rot = "Onde", val = p;
      if ((m = p.match(/^Ex\.\s*(.+)$/))) { rot = plural(m[1]) ? "Exercícios" : "Exercício"; val = m[1]; }
      else if ((m = p.match(/^pág\.\s*(.+)$/))) { rot = plural(m[1]) ? "Páginas" : "Página"; val = m[1]; }
      else if ((m = p.match(/^p\.\s*(.+)$/))) { rot = plural(m[1]) ? "Páginas do livro" : "Página do livro"; val = m[1]; }
      val = val.replace(/(\d)\s*[–-]\s*(\d)/g, "$1 a $2");
      return `<span class="loc-item"><small>${rot}</small><b>${escapar(val)}</b></span>`;
    }).join("")}</span>`;
  }

  // Lista "página tal → assunto". mostrarRamo: true = "Raiz › Ramificação", "ramo" = só a ramificação.
  function htmlIndicacoes(lista, { mostrarRamo = false, mostrarLivro = true } = {}) {
    return `<ul class="indicacoes">${lista.map(i => {
      const livro = LIVROS[i.livro];
      const href = urlSegura(urlArquivo(livro.arquivo));
      const ramo = RAMO[i.ramo];
      const legenda = [mostrarLivro ? nomeLivro(livro) : "", mostrarRamo === "ramo" ? ramo.ram.titulo : mostrarRamo ? `${ramo.raiz.titulo} › ${ramo.ram.titulo}` : ""].filter(Boolean).join(" — ");
      const miolo = `<span class="ind-texto"><strong>${escapar(i.assunto)}</strong>${legenda ? `<span>${escapar(legenda)}</span>` : ""}</span>
        ${href ? `<span class="ind-abrir-txt">Abrir${icone("externo", "ind-seta")}</span>` : ""}
        ${htmlOnde(i.onde)}`;
      return `<li>${href ? `<a class="indicacao" href="${escapar(href)}" target="_blank" rel="noopener">${miolo}</a>` : `<div class="indicacao">${miolo}</div>`}</li>`;
    }).join("")}</ul>`;
  }

  // Mesma lista, agrupada por método: o nome do método abre o PDF, cada linha diz "onde → assunto".
  function htmlIndicacoesPorLivro(lista) {
    const grupos = new Map();
    for (const i of lista) {
      if (!grupos.has(i.livro)) grupos.set(i.livro, []);
      grupos.get(i.livro).push(i);
    }
    return [...grupos].map(([chave, itens]) => {
      const l = LIVROS[chave];
      const href = urlSegura(urlArquivo(l.arquivo));
      const nome = `${icone("pdf")}<span>${escapar(l.titulo)}${l.autor ? `<small>${escapar(l.autor)}</small>` : ""}</span>`;
      return `<div class="ind-grupo">
        ${href ? `<a class="ind-livro" href="${escapar(href)}" target="_blank" rel="noopener">${nome}${icone("externo", "material-seta")}</a>` : `<div class="ind-livro">${nome}</div>`}
        <ul class="indicacoes">${itens.map(i => href
          ? `<li><a class="indicacao" href="${escapar(href)}" target="_blank" rel="noopener" aria-label="Abrir ${escapar(l.titulo)}: ${escapar(i.assunto)}, ${escapar(i.onde)}"><span class="ind-texto"><strong>${escapar(i.assunto)}</strong></span><span class="ind-abrir-txt">Abrir${icone("externo", "ind-seta")}</span>${htmlOnde(i.onde)}</a></li>`
          : `<li><div class="indicacao"><span class="ind-texto"><strong>${escapar(i.assunto)}</strong></span>${htmlOnde(i.onde)}</div></li>`).join("")}</ul>
      </div>`;
    }).join("");
  }

  function htmlNosMetodos(ramId, aberto) {
    const lista = indicacoesDoRamo(ramId);
    const pasta = urlSegura(urlPasta(PASTAS.ramificacao[ramId]));
    if (!lista.length && !pasta) return "";
    const livros = new Set(lista.map(i => i.livro)).size;
    return `<details class="nos-metodos"${aberto ? " open" : ""}>
      <summary>${icone("livro")}<span><strong>Nos métodos</strong><span class="mudo">${lista.length
        ? `${lista.length} ${lista.length === 1 ? "indicação" : "indicações"} em ${livros} ${livros === 1 ? "método" : "métodos"}`
        : "Materiais na pasta do Drive"}</span></span>${icone("seta", "nos-seta")}</summary>
      ${lista.length ? `<p class="dica">Toque num assunto para abrir o método e vá à página ou ao exercício indicado. “pág.” é o número do leitor de PDF; “p.” é o número impresso no livro.</p>${htmlIndicacoesPorLivro(lista)}` : ""}
      ${pasta ? `<a class="material" href="${escapar(pasta)}" target="_blank" rel="noopener">${icone("pasta")}<span>Pasta desta Dica de Naipe no Drive</span>${icone("externo", "material-seta")}</a>` : ""}
    </details>`;
  }

  function htmlDrive(raiz) {
    const pasta = urlSegura(urlPasta(PASTAS.raiz[raiz.id]));
    const ramos = new Set((raiz.ramificacoes || []).map(r => r.id));
    const contagem = {};
    for (const i of INDICACOES) if (ramos.has(i.ramo)) contagem[i.livro] = (contagem[i.livro] || 0) + 1;
    const livros = Object.keys(contagem).sort((a, b) => contagem[b] - contagem[a]);
    const topo = `<div class="mp-topo"><span class="mp-ic">${icone("livro")}</span>
      <h2>Métodos deste pilar</h2>
      <p>Os livros que trabalham ${escapar(raiz.titulo)}, já organizados por assunto. Toque num método para ver as páginas e os exercícios certos.</p></div>`;
    if (!livros.length && !pasta) {
      return `<section class="cartao metodos-pilar">${topo}<p class="mudo">Os métodos deste pilar serão publicados em breve pelo professor.</p></section>`;
    }
    const VISIVEIS = 3;
    const item = (k, i) => `<a class="mp-livro${i >= VISIVEIS ? " mp-extra" : ""}" href="#/metodo/${encodeURIComponent(k)}"${i >= VISIVEIS ? " hidden" : ""}>
        <span class="mp-livro-ic">${icone("pdf")}</span>
        <span class="mp-livro-txt"><strong>${escapar(LIVROS[k].titulo)}</strong>${LIVROS[k].autor ? `<small>${escapar(LIVROS[k].autor)}</small>` : ""}</span>
        <em>${contagem[k]} ${contagem[k] === 1 ? "assunto" : "assuntos"}</em>${icone("seta", "mp-seta")}
      </a>`;
    return `<section class="cartao metodos-pilar">${topo}
      ${livros.length ? `<div class="mp-lista">${livros.map(item).join("")}</div>
      ${livros.length > VISIVEIS ? `<button class="btn largo mp-mais" type="button" data-mp-mais>Ver todos os ${livros.length} métodos</button>` : ""}` : ""}
      ${pasta ? `<a class="material" href="${escapar(pasta)}" target="_blank" rel="noopener">
        ${icone("pasta")}<span>Abrir a pasta deste pilar no Drive</span>${icone("externo", "material-seta")}
      </a>` : ""}
    </section>`;
  }

  // ---------- Biblioteca de métodos ----------

  let buscaMetodos = "";
  const semAcento = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  function renderMetodos() {
    const chaves = Object.keys(LIVROS);
    const contagem = k => INDICACOES.filter(i => i.livro === k).length;
    $("#metodos-conteudo").innerHTML = `
      <header class="cabecalho">
        <p class="sobretitulo">Biblioteca</p>
        <h1>Métodos</h1>
        <p class="mudo">Cada método tem muitos assuntos. Aqui você vê em que página está cada um e em qual pilar ele se encaixa.</p>
      </header>
      <div class="corpo-metodos">
        <label class="busca">${icone("busca")}<input type="search" id="busca-metodos" placeholder="Buscar assunto: staccato, terças, trinado…" value="${escapar(buscaMetodos)}" autocomplete="off"></label>
        <div id="busca-resultado"></div>
        ${(MET.acervo || []).length && temBloqueio() ? `<section class="cartao acervo"><h2>${icone("cadeado")}Acervo de partituras e playbacks</h2><p class="mudo">Partituras em Sib e Mib, mais de 600 músicas com playback, songbooks e métodos. Disponível no Naipe completo.</p><a class="btn largo" href="${escapar(urlConhecer())}" target="_blank" rel="noopener">Conhecer o Naipe</a>${htmlCodigo()}</section>` : ""}
        ${(MET.acervo || []).length && !temBloqueio() ? `<section class="cartao acervo"><h2>${icone("pasta")}Acervo de partituras e playbacks</h2><div class="acervo-lista">${MET.acervo.map(x => {
          const href = urlSegura(urlPasta(x.pasta));
          return href ? `<a class="acervo-item" href="${escapar(href)}" target="_blank" rel="noopener"><span><strong>${escapar(x.titulo)}</strong><small>${escapar(x.detalhe || "")}</small></span>${icone("externo")}</a>` : "";
        }).join("")}</div></section>` : ""}
        <div class="lista-livros" id="lista-livros">${chaves.map(k => {
          const l = LIVROS[k];
          return `<a class="livro" href="#/metodo/${encodeURIComponent(k)}">
            <span class="livro-ic">${icone("livro")}</span>
            <span class="livro-texto"><strong>${escapar(l.titulo)}</strong><span>${escapar(l.autor || "Material de apoio")}</span></span>
            <span class="livro-qtd">${contagem(k)}<small>assuntos</small></span>
          </a>`;
        }).join("")}</div>
        <p class="vazio-mini">Os PDFs abrem no Google Drive. Se aparecer “Acesso negado”, entre com o e-mail que você passou ao professor.</p>
      </div>`;
    aplicarBusca();
  }

  function aplicarBusca() {
    const termo = semAcento(buscaMetodos.trim());
    const alvo = $("#busca-resultado"), livros = $("#lista-livros");
    if (!alvo) return;
    if (termo.length < 2) { alvo.innerHTML = ""; livros.hidden = false; return; }
    const achados = INDICACOES.filter(i => {
      const l = LIVROS[i.livro], r = RAMO[i.ramo];
      return semAcento(`${i.assunto} ${l.titulo} ${l.autor} ${r.ram.titulo} ${r.raiz.titulo}`).includes(termo);
    });
    livros.hidden = true;
    alvo.innerHTML = achados.length
      ? `<p class="mudo">${achados.length} ${achados.length === 1 ? "resultado" : "resultados"}</p>${htmlIndicacoes(achados, { mostrarRamo: true })}`
      : `<p class="vazio-mini">Nada encontrado para “${escapar(buscaMetodos.trim())}”.</p>`;
  }

  $("#metodos-conteudo").addEventListener("input", ev => {
    if (ev.target.id !== "busca-metodos") return;
    buscaMetodos = ev.target.value;
    aplicarBusca();
  });

  function renderMetodo(chave) {
    const l = LIVROS[chave];
    const href = urlSegura(urlArquivo(l.arquivo));
    const lista = INDICACOES.filter(i => i.livro === chave);
    const origem = (telaAnterior().match(/^#\/raiz\/(.+)$/) || [])[1];
    const porRaiz = RAIZES.map(raiz => ({ raiz, itens: lista.filter(i => RAMO[i.ramo].raiz === raiz) })).filter(g => g.itens.length)
      .sort((a, b) => (b.raiz.id === decodeURIComponent(origem || "")) - (a.raiz.id === decodeURIComponent(origem || "")));
    $("#metodos-conteudo").innerHTML = `<article>
      <header class="cabecalho">
        ${(() => {
          const ant = telaAnterior();
          if (vindoDoInicio()) return `<a class="btn-voltar" href="${escapar(ant)}">${icone("voltar")}Treino do dia</a>`;
          if (/^#\/(estudo|trilha\/s\d)/.test(ant)) return `<a class="btn-voltar" href="${escapar(ant)}">${icone("voltar")}Voltar para o Estudo</a>`;
          const m = ant.match(/^#\/(raiz|ex)\/(.+)$/);
          if (!m) return `<a class="btn-voltar" href="#/metodos">${icone("voltar")}Métodos</a>`;
          const nome = m[1] === "raiz" ? (RAIZ[decodeURIComponent(m[2])] || {}).titulo : "o exercício";
          return `<a class="btn-voltar" href="${escapar(ant)}">${icone("voltar")}Voltar para ${escapar(nome || "o pilar")}</a>`;
        })()}
        <p class="sobretitulo">${escapar(l.autor || "Material de apoio")}</p>
        <h1>${escapar(l.titulo)}</h1>
        ${l.nota ? `<p class="mudo">${escapar(l.nota)}</p>` : ""}
        <p class="mudo">${l.paginas === "impressa" ? "As páginas (p.) são as impressas no livro." : "As páginas (pág.) são as do contador do PDF, o número que aparece no leitor (ex.: 12/34)."}</p>
      </header>
      <div class="corpo-metodos">
        ${href ? `<a class="btn primario largo" href="${escapar(href)}" target="_blank" rel="noopener">${icone("pdf")}Abrir o PDF</a>` : ""}
        ${botaoFatiar("livro:" + chave, l.titulo, 0)}
        ${(() => {
          const usos = (window.NaipeTrilha && window.NaipeTrilha.usos) ? window.NaipeTrilha.usos(chave) : [];
          if (!usos.length) return "";
          return `<section class="cartao metodo-no-estudo"><h2>${icone("calendario")}No plano de estudos</h2>
            <p class="mudo">Este método faz parte do Plano de estudos, na aba Estudos. O professor virtual indica o exercício e o andamento de cada sessão.</p>
            <ul>${usos.map(u => `<li><strong>${escapar(u.nome)}</strong> <small>${escapar(u.modulos.join(", "))}</small><span>${u.itens.map(i => escapar(i.onde)).join(" · ")}</span></li>`).join("")}</ul>
            <a class="link-acao" href="#/estudo">Ir para o Estudo</a></section>`;
        })()}
        ${porRaiz.map(({ raiz, itens }) => `<section class="cartao grupo-raiz" style="${corRaiz(raiz)}">
          <a class="grupo-topo" href="#/raiz/${encodeURIComponent(raiz.id)}"><span class="mini-ilus">${ilustracao(raiz.icone)}</span><h2>${escapar(raiz.titulo)}</h2>${icone("seta")}</a>
          ${htmlIndicacoes(itens, { mostrarLivro: false, mostrarRamo: "ramo" })}
        </section>`).join("")}
      </div>
    </article>`;
  }

  function anel(pct, rotulo) {
    return `<div class="anel">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle class="anel-fundo" cx="60" cy="60" r="50"/>
        <circle class="anel-valor" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="0 100" data-pct="${pct}"/>
      </svg>
      <span class="anel-texto"><strong>${pct}%</strong><small>${escapar(rotulo)}</small></span>
    </div>`;
  }

  // Material do acervo do Drive (acervo.js): indicados em cada ramificação e a aba Tocar junto
  const ACERVO_DADOS = window.CMA_ACERVO || {};
  const ACERVO = ACERVO_DADOS.ramos || {};
  const TOCAR = ACERVO_DADOS.tocar || [];
  const GENEROS = ACERVO_DADOS.generos || [];

  function chipsMusica(itens) {
    const sax = estado.sax;
    return (itens || []).filter(i => !sax || i.r === sax || i.r === "Playback" || i.r === "Partitura").map(i => {
      const href = urlSegura(urlArquivo(i.id));
      return href ? `<a href="${escapar(href)}" target="_blank" rel="noopener">${icone(i.r === "Playback" ? "nota" : "pdf")}${escapar(i.r)}</a>` : "";
    }).join("");
  }

  function htmlAcervoRamo(ramoId) {
    const d = ACERVO[ramoId];
    if (!d || temBloqueio()) return "";
    const itens = (d.indicados || []).map(x => {
      if (x.tipo === "musica") return `<li><span class="ind-num"></span><span class="ind-texto"><strong>${escapar(x.t)}</strong><span class="ref-material">${chipsMusica(x.itens)}</span></span></li>`;
      const href = urlSegura(x.tipo === "pasta" ? urlPasta(x.id) : urlArquivo(x.id));
      return href ? `<li><span class="ind-num"></span><a class="ind-texto" href="${escapar(href)}" target="_blank" rel="noopener"><strong>${escapar(x.t)}</strong><small>${x.tipo === "pasta" ? "Play-along ou coleção" : "PDF"}</small></a></li>` : "";
    }).join("");
    const tocar = d.genero && TOCAR.some(t => t.g === d.genero)
      ? `<a class="ind-mais" href="#/tocar" data-genero="${escapar(d.genero)}">${icone("fone")}Mais play-alongs de ${escapar(d.genero.toLowerCase())} na aba Tocar junto${icone("seta")}</a>` : "";
    if (!itens && !tocar) return "";
    return `<div class="indicados"><h4>${icone("check")}Indicado pelo professor</h4>${itens ? `<ol class="ind-lista">${itens}</ol>` : ""}${tocar}</div>`;
  }

  let generoAberto = "";
  document.addEventListener("click", ev => {
    const a = ev.target.closest("[data-genero]");
    if (a) generoAberto = a.dataset.genero;
  });

  // A aba Tocar junto tem dois modos: os play-alongs do acervo e o naipe rit
  // (pasta rit/, aberto num quadro dentro da aba).
  const quadroRit = () => document.querySelector(".rit-quadro");
  // Para o som do naipe rit (ao ligar o metrônomo ou a rádio)
  // (vale para o naipe rit da aba e para a banda aberta por cima, no Treino, no Fatiador e nas Notas-alvo)
  const pararBase = () => [quadroRit(), document.getElementById("banda-quadro")].forEach(f => { try { if (f && f.contentWindow) f.contentWindow.postMessage({ naipe: "parar" }, location.origin); } catch {} });
  // Ao sair da aba, fecha o naipe rit
  const fecharRit = () => { const f = quadroRit(); if (f) f.remove(); document.body.classList.remove("com-rit"); };
  window.addEventListener("message", ev => {
    if (ev.origin !== location.origin || !ev.data || ev.data.naipeRit !== "tocar") return;
    if (radio.tocando || radio.carregando) pausarRadio();
    if (met.tocando) pararMetronomo();
    if (window.NaipeMotor) window.NaipeMotor.assumirSom("banda", pararBase);
  });

  // Favoritos e "Em estudo" nos play-alongs (guardados no aparelho)
  let filtroTocar = "";
  const marcasTocar = () => (estado.tocarMarcas = estado.tocarMarcas || {});
  function itemTocar(t) {
    const href = urlSegura(urlPasta(t.id));
    if (!href) return "";
    const m = marcasTocar()[t.id] || "";
    return `<li class="${m ? `marcado-${m}` : ""}"><a href="${escapar(href)}" target="_blank" rel="noopener"><span class="tocar-texto"><strong>${escapar(t.t)}</strong>
      <span class="tocar-tags">${t.ind ? `<span class="tag ind">Indicado</span>` : ""}${(t.afin.length ? t.afin : ["Áudio e partituras"]).map(a => `<span class="tag">${escapar(a)}</span>`).join("")}</span></span>${icone("externo")}</a>
      <span class="tocar-marcas"><button type="button" class="tocar-marca${m === "fav" ? " ativo" : ""}" data-marcar="${escapar(t.id)}" data-tipo="fav" aria-pressed="${m === "fav"}" aria-label="Favorito">${m === "fav" ? "★" : "☆"} Favorito</button><button type="button" class="tocar-marca${m === "estudo" ? " ativo" : ""}" data-marcar="${escapar(t.id)}" data-tipo="estudo" aria-pressed="${m === "estudo"}">${m === "estudo" ? "✓ " : ""}Em estudo</button></span></li>`;
  }

  // Gêneros do Tocar junto que combinam com cada assunto dos pilares
  function generosDoRamo(ramId, raizId) {
    const id = `${raizId} ${ramId}`;
    if (/choro|samba/.test(id)) return ["Choro", "Samba, baião e MPB"];
    if (/bossa/.test(id)) return ["Bossa nova e latin"];
    if (/swing|jazz|popular|orn-/.test(id)) return ["Jazz standards", "Blues e funk"];
    if (/musicas|emocao|melodia-metodo|estilos/.test(id)) return ["Baladas e pop", "Estudos com play-along"];
    if (/ritmo/.test(id)) return ["Estudos com play-along", "Samba, baião e MPB"];
    return [];
  }

  function renderTocar() {
    const alvo = $("#tocar-conteudo");
    // A Rádio Naipe mora no Tocar junto: guarda o botão antes de redesenhar e põe de volta no lugar dele
    const radio = $("#letreiro-radio"), guarda = $("#tj-radio-guarda");
    if (radio && guarda && radio.parentElement !== guarda) guarda.appendChild(radio);
    const porRadio = () => { const slot = $("#tj-radio"); if (radio && slot) slot.replaceWith(radio); };
    const base = rotaAtual.id === "base";
    const modos = `<div class="modo-tocar" role="group" aria-label="Modo">
      <a href="#/tocar" class="${base ? "" : "ativo"}"${base ? "" : ' aria-current="page"'}>Play-alongs</a>
      <a href="#/tocar/base" class="${base ? "ativo" : ""}"${base ? ' aria-current="page"' : ""} aria-label="Naipe Rit"><span class="rit-marca mini" aria-hidden="true">naipe <b>rit</b></span></a></div>`;
    if (base) {
      // Naipe Rit (pasta rit/) aberto dentro da aba, sem sair do app
      alvo.innerHTML = `<div class="rit-embutido">${modos}
        <iframe class="rit-quadro" src="rit/index.html?${new URLSearchParams({ sax: estado.sax || "", ...(temBloqueio() ? { acesso: "gratis", assinar: urlConhecer() } : {}) }).toString()}" title="Naipe Rit: ritmo e harmonia" allow="autoplay"></iframe></div>`;
      document.body.classList.add("com-rit");
      return;
    }
    document.body.classList.remove("com-rit");
    const destaque = `<a class="rit-destaque" href="#/tocar/base"><span class="rd-play">${icone("play")}</span><span class="rd-txt"><span class="rit-marca" aria-label="Naipe Rit">naipe <b>rit</b></span><small>Banda virtual: escolha o ritmo e a música</small></span>${icone("seta", "rd-seta")}</a>`;
    const topo = `<header class="cabecalho"><div id="tj-radio"></div><p class="sobretitulo">Com a banda</p><h1>Tocar junto</h1>${destaque}</header>`;
    const secao = `<div class="tj-secao"><h2>Play-alongs</h2><p class="mudo">Gravações com banda por estilo. Comece pelos indicados e escolha o seu sax para ver só a sua afinação.</p></div>`;
    if (temBloqueio()) {
      alvo.innerHTML = topo + `<div class="corpo-metodos">${secao}<section class="cartao acervo"><h2>${icone("cadeado")}Mais de 40 coleções de play-along</h2>
        <p class="mudo">Choro, bossa nova, MPB, jazz, blues e baladas, com playback para tocar junto. No naipe rit, Samba, Bossa Nova e Jazz Swing já estão abertos. Tudo disponível no Naipe completo.</p>
        <a class="btn largo" href="${escapar(urlConhecer())}" target="_blank" rel="noopener">Conhecer o Naipe</a>${htmlCodigo()}</section></div>`;
      porRadio();
      return;
    }
    const sax = estado.sax;
    const serve = t => !sax || !t.afin.length || t.afin.includes(sax);
    const filtro = `<div class="filtro-sax" role="group" aria-label="Meu saxofone">
      ${[["", "Todos"], ["Mib", "Alto · Mib"], ["Sib", "Tenor · Sib"]].map(([v, r]) => `<button type="button" data-sax="${v}" class="${sax === v ? "ativo" : ""}" aria-pressed="${sax === v}">${r}</button>`).join("")}</div>`;
    const ocultos = TOCAR.filter(t => !serve(t)).length;
    const secoes = GENEROS.map(g => {
      const lista = TOCAR.filter(t => t.g === g && serve(t)).sort((a, b) => (b.ind ? 1 : 0) - (a.ind ? 1 : 0));
      if (!lista.length) return "";
      return `<details class="cartao genero"${generoAberto === g ? " open" : ""}><summary><h2>${escapar(g)}</h2><small>${lista.length}</small></summary>
        <ul class="tocar-lista">${lista.map(t => {
          return itemTocar(t);
        }).join("")}</ul></details>`;
    }).join("");
    const marcados = TOCAR.filter(t => marcasTocar()[t.id] && serve(t));
    const filtroMarca = filtroTocar === "fav" || filtroTocar === "estudo";
    const listaMarcada = filtroMarca ? TOCAR.filter(t => marcasTocar()[t.id] === filtroTocar) : [];
    const chips = `<div class="filtro-sax filtro-marca" role="group" aria-label="Mostrar">
      ${[["", "Todos"], ["fav", `★ Favoritos · ${TOCAR.filter(t => marcasTocar()[t.id] === "fav").length}`], ["estudo", `Em estudo · ${TOCAR.filter(t => marcasTocar()[t.id] === "estudo").length}`]].map(([v, r]) => `<button type="button" data-filtro-tocar="${v}" class="${filtroTocar === v ? "ativo" : ""}" aria-pressed="${filtroTocar === v}">${r}</button>`).join("")}</div>`;
    alvo.innerHTML = topo + `<div class="corpo-metodos">${secao}${filtro}${chips}
      ${filtroMarca ? (listaMarcada.length ? `<section class="cartao genero aberto-fixo"><ul class="tocar-lista">${listaMarcada.map(itemTocar).join("")}</ul></section>` : `<p class="vazio-mini">${filtroTocar === "fav" ? "Toque na estrela de um play-along para guardá-lo aqui." : "Marque “Em estudo” nos play-alongs que você está praticando agora."}</p>`) : `
      ${ocultos ? `<p class="vazio-mini">${ocultos} ${ocultos === 1 ? "coleção em outra afinação está oculta" : "coleções em outras afinações estão ocultas"}.</p>` : ""}
      ${marcados.length ? `<p class="vazio-mini">${marcados.length} ${marcados.length === 1 ? "play-along marcado" : "play-alongs marcados"}: use os filtros acima para achar rápido.</p>` : ""}
      ${secoes}`}
      <p class="vazio-mini">Os play-alongs abrem no Google Drive. Se aparecer “Acesso negado”, entre com o e-mail que você passou ao professor.</p></div>`;
    porRadio();
    generoAberto = "";
  }

  $("#tocar-conteudo").addEventListener("click", ev => {
    const mk = ev.target.closest("[data-marcar]");
    if (mk) {
      const id = mk.dataset.marcar, tipo = mk.dataset.tipo, marcas = marcasTocar();
      if (marcas[id] === tipo) delete marcas[id]; else marcas[id] = tipo;
      salvar();
      const abertos = [...document.querySelectorAll("#tocar-conteudo details.genero[open] h2")].map(h => h.textContent);
      renderTocar();
      document.querySelectorAll("#tocar-conteudo details.genero").forEach(d => { if (abertos.includes(d.querySelector("h2").textContent)) d.open = true; });
      return;
    }
    const fb = ev.target.closest("[data-filtro-tocar]");
    if (fb) { filtroTocar = fb.dataset.filtroTocar; renderTocar(); return; }
    const b = ev.target.closest("[data-sax]");
    if (!b) return;
    estado.sax = b.dataset.sax;
    salvar();
    renderTocar();
  });

  function renderRaizBloqueada(raiz) {
    const indice = RAIZES.indexOf(raiz);
    const exs = exerciciosDaRaiz(raiz).length;
    $("#raiz-conteudo").innerHTML = `<article style="${corRaiz(raiz)}">
      <header class="banda">
        <a class="btn-voltar" href="#/raizes">${icone("voltar")}Pilares</a>
        <span class="banda-ilus">${ilustracao(raiz.icone)}</span>
        <h1>${escapar(raiz.titulo)} <span class="pilar-selo">${pilar(indice)}</span></h1>
        ${raiz.frase ? `<p class="banda-frase">${escapar(raiz.frase)}</p>` : ""}
      </header>
      <div class="corpo">
        <div class="cartao bloqueio">
          <span class="bloqueio-ic">${icone("cadeado")}</span>
          <h2>Este pilar faz parte do Naipe completo</h2>
          <p class="mudo">${escapar(raiz.porQue || raiz.descricao || raiz.resumo)}</p>
          <ul class="bloqueio-lista">${(raiz.ramificacoes || []).map(ram => `<li>${escapar(ram.titulo)}</li>`).join("")}</ul>
          <p class="mudo">${(raiz.ramificacoes || []).length} Dicas de Naipe · ${exs} exercícios com metrônomo e prazos · aulas em vídeo</p>
          <a class="btn primario largo" href="${escapar(urlConhecer())}" target="_blank" rel="noopener">Conhecer o Naipe</a>
          ${htmlCodigo()}
        </div>
      </div>
    </article>`;
  }

  function animarAneis() {
    requestAnimationFrame(() => requestAnimationFrame(() =>
      document.querySelectorAll(".anel-valor[data-pct]").forEach(c => c.setAttribute("stroke-dasharray", `${c.dataset.pct} 100`))));
  }

  function renderRaiz(raiz) {
    if (!liberada(raiz)) return renderRaizBloqueada(raiz);
    const proxId = (exerciciosDaRaiz(raiz).find(e => !feito(e.id)) || {}).id;
    setTimeout(animarAneis, 0);
    const indice = RAIZES.indexOf(raiz);
    const p = progressoRaiz(raiz);
    $("#raiz-conteudo").innerHTML = `<article style="${corRaiz(raiz)}">
      <header class="banda">
        <a class="btn-voltar" href="#/raizes">${icone("voltar")}Pilares</a>
        <span class="banda-ilus">${ilustracao(raiz.icone)}</span>
        <h1>${escapar(raiz.titulo)} <span class="pilar-selo">${pilar(indice)}</span></h1>
        ${raiz.frase ? `<p class="banda-frase">${escapar(raiz.frase)}</p>` : ""}
      </header>

      <div class="corpo">
        <div class="cartao por-que">
          <h2>${icone("lampada")}Recado do professor</h2>
          <p>${escapar(raiz.porQue || raiz.descricao || raiz.resumo)}</p>
        </div>

        <ol class="como-pilar" aria-label="Como estudar este pilar">
          <li><b>1</b><span>Faça as <strong>Dicas de Naipe</strong> em ordem. O próximo exercício fica marcado.</span></li>
          <li><b>2</b><span>Aprofunde nos <strong>métodos deste pilar</strong>, na página indicada.</span></li>
          <li><b>3</b><span>Terminou um exercício? Toque em <strong>Concluí</strong>.</span></li>
        </ol>

        ${htmlDrive(raiz)}

        <div class="cartao progresso-raiz">
          ${anel(p.pct, `${p.feitos} de ${p.total}`)}
          <div class="progresso-lado">
            ${campoPrazo("r:" + raiz.id, "Meu prazo para este pilar")}
            ${seloPrazo("r:" + raiz.id, p.completa)}
          </div>
        </div>

        <h2 class="secao">Dicas de Naipe</h2>
        <p class="mudo secao-sub">Cada dica é um tema do pilar, com exercícios curtos. Comece pelo marcado como <b>Próximo</b>.</p>
        ${(raiz.ramificacoes || []).map((ram, j) => {
          const exs = ram.exercicios || [];
          const fe = exs.filter(e => feito(e.id)).length;
          const aberta = false; // as dicas começam fechadas; o selo "Próximo" indica por onde começar
          const abas = [["metodos", `${icone("livro")}Métodos`, htmlNosMetodos(ram.id, true)], ["ouvir", "Ouvir", htmlReferencias(ram.referencias)], ["material", "Material", htmlAcervoRamo(ram.id)]].filter(a => a[2]);
          return `<details class="cartao ramificacao"${aberta ? " open" : ""}>
          <summary class="ram-topo">
            <span class="ram-cab"><span class="ram-num">Dica de Naipe ${dois(j + 1)}${exs.some(e => e.id === proxId) ? `<span class="ram-prox">Próximo</span>` : ""}</span><h3>${escapar(ram.titulo)}</h3></span>
            <span class="ram-cont${fe === exs.length && exs.length ? " completa" : ""}">${fe}/${exs.length}</span>${icone("seta", "ram-seta")}
          </summary>
          ${ram.descricao ? `<p class="mudo">${escapar(ram.descricao)}</p>` : ""}
          <div class="exercicios">
            ${(ram.exercicios || []).map(ex => `<a class="exercicio-item ${feito(ex.id) ? "feito" : ""}${ex.id === proxId ? " proximo" : ""}" href="#/ex/${encodeURIComponent(ex.id)}">
              <span class="check">${feito(ex.id) ? icone("check") : ""}</span>
              <span class="exercicio-nome"><strong>${escapar(ex.titulo)}</strong>${ex.andamento ? `<span class="mudo">${icone("metronomo")}${ex.andamento.inicial} → ${ex.andamento.alvo} bpm</span>` : ""}</span>
              ${seloPrazo("e:" + ex.id, feito(ex.id))}
              ${icone("seta", "seta")}
            </a>`).join("")}
          </div>
          ${abas.length ? `<div class="ram-abas" role="tablist">${abas.map((a, k) => `<button type="button" role="tab" class="${k ? "" : "ativa"}" data-aba-ram="${a[0]}" aria-selected="${!k}">${a[1]}</button>`).join("")}</div>
          ${abas.map((a, k) => `<div class="ram-painel" data-painel="${a[0]}"${k ? " hidden" : ""}>${a[2]}</div>`).join("")}` : ""}
        </details>`;
        }).join("")}

        <a class="btn largo contorno voltar-pilares" href="#/raizes" data-voltar>${icone("voltar")}Voltar para os pilares</a>
      </div>
    </article>`;
  }

  // ---------- Exercício ----------

  function renderExercicio(id) {
    const { ex, ram, raiz } = EXERCICIO[id];
    const concluido = estado.feitos[id];

    let andamento = "";
    if (ex.andamento) {
      const { inicial, alvo } = ex.andamento;
      const atual = estado.andamentos[id] || inicial;
      const progride = alvo > inicial;
      const pct = progride ? limitar(Math.round(((atual - inicial) / (alvo - inicial)) * 100), 0, 100) : 100;
      andamento = `<div class="cartao andamento">
        <h2>${icone("metronomo")}Andamento</h2>
        <div class="velocimetro">
          <div><span class="vel-rotulo">Início</span><strong>${inicial}</strong><span class="vel-nome">${nomeAndamento(inicial)}</span></div>
          <div class="vel-atual"><span class="vel-rotulo">Estou em</span><strong>${atual}</strong><span class="vel-nome">${nomeAndamento(atual)}</span></div>
          <div><span class="vel-rotulo">Alvo</span><strong>${alvo}</strong><span class="vel-nome">${nomeAndamento(alvo)}</span></div>
        </div>
        ${progride ? `<div class="barra grossa"><div class="barra-preenchida" style="width:${pct}%"></div></div>` : ""}
        <p class="dica">${progride
          ? "Comece devagar e suba de pouco em pouco. Só aumente quando estiver limpo e relaxado: a velocidade é consequência."
          : `Mantenha ${alvo} bpm com calma, ouvindo cada detalhe do som.`}</p>
        <form class="andamento-form" id="form-andamento">
          <label>Meu andamento atual
            <input type="number" id="inp-andamento" min="20" max="300" value="${atual}" required>
          </label>
          <button class="btn" type="submit">Salvar</button>
        </form>
        <button class="btn primario largo" id="ex-metronomo">${icone("metronomo")}Abrir metrônomo a ${atual} bpm</button>
        ${botaoFatiar("ex:" + id, ex.titulo, alvo)}
      </div>`;
    }

    $("#exercicio-conteudo").innerHTML = `<article style="${corRaiz(raiz)}">
      <header class="banda compacta">
        ${vindoDoInicio() ? `<a class="btn-voltar" href="${escapar(telaAnterior())}">${icone("voltar")}Treino do dia</a>` : `<a class="btn-voltar" href="#/raiz/${encodeURIComponent(raiz.id)}">${icone("voltar")}${escapar(raiz.titulo)}</a>`}
        <span class="banda-ilus">${ilustracao(raiz.icone)}</span>
        <p class="banda-sobre">${escapar(ram.titulo)}</p>
        <h1>${escapar(ex.titulo)}</h1>
        ${concluido ? `<span class="selo ok">${icone("check")}Concluído em ${escapar(deISO(concluido).toLocaleDateString("pt-BR"))}</span>` : ""}
      </header>

      <div class="corpo">
        ${ex.passos?.length ? `<div class="cartao">
          <h2>${icone("nota")}Como fazer</h2>
          <ol class="passos">${ex.passos.map(p => `<li><span>${escapar(p)}</span></li>`).join("")}</ol>
          ${CICLO_EX.has(id) && window.NaipeCiclo ? `<a class="btn largo btn-ciclo" href="#/ciclo/${encodeURIComponent(window.NaipeCiclo.frasePara(raiz.id))}">🎶 Treinar com Ouça · Cante · Toque</a>` : ""}
          ${ex.guia ? htmlGuiaEscalas(ex.guia) : ""}
          ${(ex.secoes || []).map(sc => `<section class="ex-secao"><h3>${escapar(sc.titulo)}</h3>${sc.itens ? `<ul>${sc.itens.map(i => `<li>${escapar(i)}</li>`).join("")}</ul>` : ""}${sc.texto ? `<p class="mudo">${escapar(sc.texto)}</p>` : ""}</section>`).join("")}
          ${(ex.partituras || []).map(pt => `<figure class="tb-partitura"><a href="${escapar(pt.src)}" target="_blank" rel="noopener" aria-label="Ampliar a partitura"><img src="${escapar(pt.src)}" alt="Exemplo em partitura: ${escapar(ex.titulo)}" loading="lazy"></a>${pt.legenda ? `<figcaption>${escapar(pt.legenda)}</figcaption>` : ""}</figure>`).join("")}
          ${ex.credito ? `<p class="ex-credito">${escapar(ex.credito)}</p>` : ""}
        </div>` : ""}

        ${andamento}

        <div class="cartao gravador" id="gravador">
          <h2>${icone("microfone")}Minhas gravações</h2>
          <p class="dica">Grave o exercício, ouça com atenção e compare com a primeira vez. É a forma mais rápida de perceber a sua evolução.</p>
          <div class="grav-controle">
            <button class="btn primario grav-btn" id="grav-btn" type="button">${icone("microfone")}Gravar</button>
            <div class="grav-status" id="grav-status" hidden><span class="grav-ponto"></span><span id="grav-tempo">0:00</span><span class="grav-nivel"><span id="grav-nivel"></span></span></div>
          </div>
          <div id="grav-aviso"></div>
          <div id="grav-lista"></div>
        </div>

        ${(ex.referencias || []).length ? `<div class="cartao">${htmlReferencias(ex.referencias)}</div>` : ""}

        ${(() => {
          const gens = generosDoRamo(ram.id, raiz.id);
          if (!gens.length || temBloqueio()) return "";
          const pls = TOCAR.filter(t => gens.includes(t.g) && (!estado.sax || !t.afin.length || t.afin.includes(estado.sax))).sort((a, b) => (b.ind ? 1 : 0) - (a.ind ? 1 : 0)).slice(0, 3);
          if (!pls.length) return "";
          return `<div class="cartao apoio-tocar"><h3>${icone("fone")}Para tocar junto</h3><p class="dica">Play-alongs do estilo deste exercício, no acervo.</p><ul class="tocar-lista">${pls.map(itemTocar).join("")}</ul><a class="link-acao" href="#/tocar">Ver todos no Tocar junto</a></div>`;
        })()}
        ${indicacoesDoRamo(ram.id).length ? `<details class="cartao drive">
          <summary class="drive-topo">${icone("livro")}<span><strong>Onde estudar nos métodos</strong><small>${indicacoesDoRamo(ram.id).length} indicações · toque para ver</small></span>${icone("seta", "ram-seta")}</summary>
          <p class="dica">Assuntos de “${escapar(ram.titulo)}”. Toque no nome do método para abrir o PDF e vá à página ou ao exercício indicado (“pág.” = número do leitor de PDF).</p>
          ${htmlIndicacoesPorLivro(indicacoesDoRamo(ram.id))}
        </details>` : ""}

        <div class="cartao">
          ${campoPrazo("e:" + id, "Meu prazo para este exercício")}
          ${seloPrazo("e:" + id, !!concluido)}
        </div>

        <div class="barra-acoes">
          ${ex.andamento ? `<button class="btn acao-met" id="ex-metronomo-barra" aria-label="Metrônomo">${icone("metronomo")}</button>` : ""}
          <button class="btn ${concluido ? "" : "primario"}" id="ex-concluir">${icone("check")}${concluido ? "Desmarcar" : "Concluí"}</button>
          <button class="btn" id="ex-praticar">${icone("diario")}Registrar prática</button>
        </div>
      </div>
    </article>`;
  }

  $("#raiz-conteudo").addEventListener("click", ev => {
    const b = ev.target.closest("[data-aba-ram]");
    if (!b) return;
    const caixa = b.closest(".ramificacao");
    caixa.querySelectorAll("[data-aba-ram]").forEach(x => { const on = x === b; x.classList.toggle("ativa", on); x.setAttribute("aria-selected", on); });
    caixa.querySelectorAll(".ram-painel").forEach(pn => { pn.hidden = pn.dataset.painel !== b.dataset.abaRam; });
  });

  $("#exercicio-conteudo").addEventListener("click", async ev => {
    const id = rotaAtual.id;
    const alvo = ev.target.closest("button");
    if (!alvo) return;
    if (alvo.id === "ex-concluir") {
      if (estado.feitos[id]) {
        if (!(await confirmar("Desmarcar exercício?", "Ele volta a aparecer como pendente.", "Desmarcar"))) return;
        delete estado.feitos[id];
      } else {
        estado.feitos[id] = hojeISO();
        const raiz = EXERCICIO[id].raiz;
        if (progressoRaiz(raiz).completa) celebrar(`Pilar ${raiz.titulo} completo!`, "Todos os exercícios deste pilar foram concluídos.", "trofeu");
        else {
          const prox = proximoExercicio();
          celebrar("Muito bem!", prox ? `Próximo: ${prox.ex.titulo}` : "Exercício concluído.", "check",
            prox ? { rotulo: "Ir para o próximo", href: `#/ex/${encodeURIComponent(prox.ex.id)}` } : null);
        }
      }
      salvar(); renderTela();
    }
    if (alvo.id === "ex-praticar") abrirSessao(null, { raizId: EXERCICIO[id].raiz.id, exercicioId: id });
    if (alvo.id === "ex-metronomo" || alvo.id === "ex-metronomo-barra") {
      const ex = EXERCICIO[id].ex;
      abrirMetronomo(estado.andamentos[id] || ex.andamento.inicial, id);
    }
  });

  $("#exercicio-conteudo").addEventListener("submit", ev => {
    if (ev.target.id !== "form-andamento") return;
    ev.preventDefault();
    salvarAndamento(rotaAtual.id, Number($("#inp-andamento").value));
  });

  // Exercícios em que o aluno canta a frase antes de tocar: ganham o botão do Ouça · Cante · Toque
  const CICLO_EX = new Set(["esc-06", "esc-07", "rit-03", "rit-04", "rit-06", "mel-01", "mel-03", "mel-07", "mel-04", "art-08"]);

  // Botão "Fatiar": abre o Fatiador por cima, já com o andamento alvo (fatiador.js)
  function botaoFatiar(chave, titulo, alvo) {
    const uv = window.NaipeFatiador && window.NaipeFatiador.ultima(chave);
    return `<button type="button" class="btn largo btn-fatiar" data-fatiar="${escapar(chave)}" data-fatiar-titulo="${escapar(titulo)}" data-fatiar-alvo="${alvo || ""}">✂ Fatiar um trecho${uv ? `<small>Última vez: ${uv.bpm} BPM</small>` : ""}</button>`;
  }
  window.NaipeBotaoFatiar = botaoFatiar;

  function salvarAndamento(exId, bpm, auto = false) {
    const ex = EXERCICIO[exId]?.ex;
    if (!ex || !bpm) return;
    const anterior = estado.andamentos[exId] || ex.andamento?.inicial || 0;
    estado.andamentos[exId] = limitar(Math.round(bpm), 20, 300);
    estado.historicoBpm = estado.historicoBpm || {};
    const hist = (estado.historicoBpm[exId] = estado.historicoBpm[exId] || []);
    if (!hist.length && anterior && anterior !== estado.andamentos[exId]) hist.push({ d: hojeISO(), b: anterior });
    const ultimo = hist[hist.length - 1];
    if (ultimo && ultimo.d === hojeISO()) ultimo.b = estado.andamentos[exId];
    else hist.push({ d: hojeISO(), b: estado.andamentos[exId] });
    if (hist.length > 40) hist.splice(0, hist.length - 40);
    salvar();
    if (rotaAtual.tela === "ex") renderTela();
    if (ex.andamento && estado.andamentos[exId] >= ex.andamento.alvo && anterior < ex.andamento.alvo) {
      avisar("Andamento alvo alcançado.");
    } else {
      avisar(auto ? `Andamento de ${estado.andamentos[exId]} bpm guardado no histórico` : `Andamento salvo: ${estado.andamentos[exId]} bpm`);
    }
  }

  // ---------- Metrônomo ----------

  const met = { tocando: false, trocando: false, url: null, ultimaBatida: -1, ignorarPausaAte: 0, exId: null };
  const dlgMet = $("#dlg-metronomo");

  function renderMetronomo() {
    const { bpm, compasso } = estado.metronomo;
    $("#met-bpm").textContent = bpm;
    $("#met-nome").textContent = nomeAndamento(bpm);
    $("#met-slider").value = bpm;
    $("#met-compasso").value = String(compasso);
    $("#met-som").value = estado.metronomo.som || "analogico";
    $("#met-sub").value = String(estado.metronomo.sub || 1);
    $("#met-piscar").checked = !!estado.metronomo.piscar;
    $("#met-tocar").innerHTML = met.tocando ? `${icone("stop")}Parar` : `${icone("play")}Tocar`;
    $("#met-salvar-bpm").hidden = !met.exId;
    $("#met-pulsos").innerHTML = Array.from({ length: compasso }, (_, i) => `<span class="pulso${i === 0 ? " forte" : ""}"></span>`).join("");
  }

  function abrirMetronomo(bpm, exId = null) {
    if (bpm && Math.round(bpm) !== estado.metronomo.bpm) { estado.metronomo.bpm = limitar(Math.round(bpm), 30, 240); refazerLoop(); }
    met.exId = exId;
    renderMetronomo();
    dlgMet.showModal();
    renderMetMini();
  }

  function definirBpm(bpm) {
    estado.metronomo.bpm = limitar(Math.round(bpm), 30, 240);
    salvar();
    $("#met-bpm").textContent = estado.metronomo.bpm;
    $("#met-nome").textContent = nomeAndamento(estado.metronomo.bpm);
    $("#met-slider").value = estado.metronomo.bpm;
    const mb = $("#met-mini-bpm"); if (mb) mb.textContent = estado.metronomo.bpm;
    refazerLoop();
  }

  // ---------- Som do metrônomo ----------
  // O compasso é gravado num áudio WAV que toca em repetição num elemento <audio>.
  // Assim o iPhone trata o metrônomo como música: continua tocando com a janela
  // fechada, com o app em segundo plano, com a tela bloqueada e no modo silencioso.

  const TAXA = 44100;
  const amostras = {}; // { "analogico:forte": Float32Array, ... }

  function desenharTique(ctx, forte, vol) {
    const n = Math.floor(ctx.sampleRate * 0.06);
    const ruido = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 6);
    const src = ctx.createBufferSource(); src.buffer = ruido;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass";
    bp.frequency.value = forte ? 2600 : 1700; bp.Q.value = forte ? 9 : 7;
    const g = ctx.createGain();
    g.gain.setValueAtTime((forte ? 2.6 : 1.8) * vol, 0);
    g.gain.exponentialRampToValueAtTime(0.001, 0.05);
    src.connect(bp).connect(g).connect(ctx.destination);
    // corpo de madeira: um "toc" grave bem curto
    const osc = ctx.createOscillator(), go = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(forte ? 900 : 620, 0);
    osc.frequency.exponentialRampToValueAtTime(forte ? 520 : 380, 0.03);
    go.gain.setValueAtTime(0.0001, 0);
    go.gain.exponentialRampToValueAtTime((forte ? 0.5 : 0.32) * vol, 0.002);
    go.gain.exponentialRampToValueAtTime(0.0001, 0.035);
    osc.connect(go).connect(ctx.destination);
    src.start(0); src.stop(0.06);
    osc.start(0); osc.stop(0.04);
  }

  function desenharBip(ctx, forte, fraco) {
    const osc = ctx.createOscillator(), ganho = ctx.createGain();
    osc.frequency.value = forte ? 1600 : 1000;
    ganho.gain.setValueAtTime(0.0001, 0);
    ganho.gain.exponentialRampToValueAtTime(fraco ? 0.22 : forte ? 0.9 : 0.55, 0.002);
    ganho.gain.exponentialRampToValueAtTime(0.0001, 0.06);
    osc.connect(ganho).connect(ctx.destination);
    osc.start(0); osc.stop(0.07);
  }

  // Gera os sons uma vez só (sem precisar de toque do usuário)
  const prontasAmostras = (async () => {
    const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Off) return false;
    const tipos = [["analogico", "forte"], ["analogico", "normal"], ["analogico", "fraco"], ["digital", "forte"], ["digital", "normal"], ["digital", "fraco"]];
    try {
      for (const [som, tipo] of tipos) {
        const ctx = new Off(1, Math.floor(TAXA * 0.08), TAXA);
        if (som === "analogico") desenharTique(ctx, tipo === "forte", tipo === "fraco" ? 0.38 : 1);
        else desenharBip(ctx, tipo === "forte", tipo === "fraco");
        const buf = await new Promise((ok, erro) => {
          const r = ctx.startRendering();
          if (r && r.then) r.then(ok, erro); else ctx.oncomplete = e => ok(e.renderedBuffer);
        });
        amostras[`${som}:${tipo}`] = buf.getChannelData(0).slice();
      }
      return true;
    } catch { return false; }
  })();

  function wavDe(dados) {
    const n = dados.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    const txt = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    txt(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); txt(8, "WAVE"); txt(12, "fmt ");
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, TAXA, true); v.setUint32(28, TAXA * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    txt(36, "data"); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, dados[i])) * 32767, true);
    return new Blob([buf], { type: "audio/wav" });
  }

  // Monta vários compassos (cerca de 30 s) para a emenda da repetição quase nunca aparecer
  function montarLoop() {
    const { bpm, compasso } = estado.metronomo;
    const sub = estado.metronomo.sub || 1;
    const som = (estado.metronomo.som || "analogico") === "digital" ? "digital" : "analogico";
    const tempoSeg = 60 / bpm;
    const compassoSeg = tempoSeg * compasso;
    const nCompassos = Math.max(1, Math.round(30 / compassoSeg));
    const total = Math.round(nCompassos * compassoSeg * TAXA);
    const dados = new Float32Array(total);
    const golpes = nCompassos * compasso * sub;
    for (let k = 0; k < golpes; k++) {
      const ini = Math.round((k * tempoSeg / sub) * TAXA);
      const noTempo = k % sub === 0;
      const tipo = !noTempo ? "fraco" : (k / sub) % compasso === 0 ? "forte" : "normal";
      const a = amostras[`${som}:${tipo}`];
      if (!a) continue;
      for (let i = 0; i < a.length && ini + i < total; i++) dados[ini + i] += a[i];
    }
    let pico = 0; for (let i = 0; i < total; i++) pico = Math.max(pico, Math.abs(dados[i]));
    if (pico > 0.95) { const f = 0.95 / pico; for (let i = 0; i < total; i++) dados[i] *= f; }
    return wavDe(dados);
  }

  const SILENCIO = "data:audio/wav;base64,UklGRsQPAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YaAPAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICA";
  let audioMet = null;
  function elementoMetronomo() {
    if (audioMet) return audioMet;
    audioMet = new Audio();
    audioMet.loop = true;
    audioMet.preload = "auto";
    audioMet.setAttribute("playsinline", "");
    // Pausa vinda da tela de bloqueio ou dos fones: o app acompanha
    audioMet.addEventListener("pause", () => {
      if (!met.tocando || met.trocando || performance.now() < met.ignorarPausaAte) return;
      setTimeout(() => { if (met.tocando && audioMet.paused && !met.trocando && performance.now() >= met.ignorarPausaAte) pararMetronomo(); }, 200);
    });
    return audioMet;
  }

  async function carregarLoop() {
    const a = elementoMetronomo();
    await prontasAmostras;
    if (!met.tocando) return;
    const url = URL.createObjectURL(montarLoop());
    met.trocando = true;
    met.ignorarPausaAte = performance.now() + 1500;
    const antigo = met.url;
    met.url = url;
    a.src = url;
    try { await a.play(); } catch { met.trocando = false; avisar("Toque de novo em Tocar para liberar o som."); pararMetronomo(); return; }
    met.trocando = false;
    if (antigo) setTimeout(() => URL.revokeObjectURL(antigo), 2000);
    atualizarSessaoMet();
  }

  // Mudou o andamento, o compasso, a subdivisão ou o som com o metrônomo tocando
  let refazerT = null;
  function refazerLoop() {
    if (!met.tocando) return;
    clearTimeout(refazerT);
    refazerT = setTimeout(carregarLoop, 250);
  }

  function atualizarSessaoMet() {
    if (!("mediaSession" in navigator) || !met.tocando) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: `Metrônomo · ${estado.metronomo.bpm} bpm`, artist: "Naipe", artwork: [{ src: "icons/icon-512.png", sizes: "512x512", type: "image/png" }] });
      navigator.mediaSession.setActionHandler("pause", () => pararMetronomo());
      navigator.mediaSession.setActionHandler("stop", () => pararMetronomo());
      navigator.mediaSession.setActionHandler("play", null);
    } catch {}
  }

  // Luz grande do metrônomo e, se o aluno quiser, a tela inteira piscando no tempo.
  // Acima de 150 bpm a tela pisca só no primeiro tempo (nunca mais de 3 piscadas por segundo).
  function reiniciarAnim(el, classes) {
    if (!el) return;
    el.classList.remove("bate", "forte"); void el.offsetWidth;
    classes.forEach(c => el.classList.add(c));
  }
  function piscarTempo(forte, bpm) {
    const cls = forte ? ["bate", "forte"] : ["bate"];
    if (dlgMet.open) reiniciarAnim($("#met-luz"), cls);
    if (estado.metronomo.piscar && (forte || bpm <= 150)) reiniciarAnim($("#met-flash"), cls);
  }

  // Luzes dos tempos acompanham o áudio
  function animarPulsos() {
    if (!met.tocando) return;
    const a = audioMet;
    if (a && !a.paused && !met.trocando) {
      const { bpm, compasso } = estado.metronomo;
      const batida = Math.floor(a.currentTime / (60 / bpm) + 0.02);
      if (batida !== met.ultimaBatida) {
        met.ultimaBatida = batida;
        const posicao = ((batida % compasso) + compasso) % compasso;
        document.querySelectorAll("#met-pulsos .pulso").forEach((p, i) => p.classList.toggle("ativo", i === posicao));
        piscarTempo(posicao === 0, bpm);
        const mini = $("#met-mini");
        if (mini && !mini.hidden) { mini.classList.remove("bate", "forte"); void mini.offsetWidth; mini.classList.add("bate"); if (posicao === 0) mini.classList.add("forte"); }
      }
    }
    requestAnimationFrame(animarPulsos);
  }

  function tocarMetronomo() {
    pararBase();
    if (window.NaipeMotor) window.NaipeMotor.assumirSom("metronomo", pararMetronomo);
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch {}
    const a = elementoMetronomo();
    met.tocando = true;
    met.ultimaBatida = -1;
    met.inicioToque = performance.now();
    // destrava o elemento de áudio no próprio toque (exigência do iPhone)
    met.trocando = true;
    met.ignorarPausaAte = performance.now() + 1500;
    a.src = SILENCIO;
    const p = a.play();
    if (p && p.catch) p.catch(() => {});
    met.trocando = false;
    carregarLoop();
    requestAnimationFrame(animarPulsos);
    renderMetronomo();
    abaixarRadio(true);
    renderMetMini();
  }

  // Metrônomo em segundo plano: ao fechar a janela ele continua tocando,
  // e uma pílula no topo da tela mostra o andamento, abre de novo ou para.
  function renderMetMini() {
    const mini = $("#met-mini");
    if (!mini) return;
    mini.hidden = !(met.tocando && !dlgMet.open);
    $("#met-mini-bpm").textContent = estado.metronomo.bpm;
    const dica = $("#met-dica-fundo");
    if (dica) dica.hidden = !met.tocando;
  }

  function pararMetronomo() {
    // Exercício com metrônomo tocado por 30 s ou mais: o andamento entra sozinho no histórico.
    if (met.tocando && met.exId && met.inicioToque && performance.now() - met.inicioToque >= 30000 && EXERCICIO[met.exId]?.ex.andamento &&
        estado.metronomo.bpm !== estado.andamentos[met.exId]) salvarAndamento(met.exId, estado.metronomo.bpm, true);
    met.inicioToque = 0;
    met.tocando = false;
    if (window.NaipeMotor) window.NaipeMotor.soltarSom("metronomo");
    clearTimeout(refazerT);
    if (audioMet) { met.trocando = true; try { audioMet.pause(); } catch {} met.trocando = false; }
    try { if ("mediaSession" in navigator) navigator.mediaSession.metadata = null; } catch {}
    abaixarRadio(false);
    document.querySelectorAll("#met-pulsos .pulso").forEach(p => p.classList.remove("ativo"));
    $("#met-tocar").innerHTML = `${icone("play")}Tocar`;
    renderMetMini();
  }

  $("#met-tocar").addEventListener("click", () => (met.tocando ? pararMetronomo() : tocarMetronomo()));
  $("#met-slider").addEventListener("input", ev => definirBpm(Number(ev.target.value)));
  document.querySelectorAll(".met-ajustes [data-delta]").forEach(b =>
    b.addEventListener("click", () => definirBpm(estado.metronomo.bpm + Number(b.dataset.delta))));
  $("#met-compasso").addEventListener("change", ev => {
    estado.metronomo.compasso = Number(ev.target.value);
    salvar(); renderMetronomo(); refazerLoop();
  });
  $("#met-salvar-bpm").addEventListener("click", () => salvarAndamento(met.exId, estado.metronomo.bpm));
  $("#met-som").addEventListener("change", ev => { estado.metronomo.som = ev.target.value; salvar(); refazerLoop(); });
  $("#met-piscar").addEventListener("change", ev => { estado.metronomo.piscar = ev.target.checked; salvar(); });
  $("#met-sub").addEventListener("change", ev => { estado.metronomo.sub = Number(ev.target.value) || 1; salvar(); refazerLoop(); });
  // Toque no ritmo: o app calcula o andamento pelos toques
  const toques = [];
  $("#met-tap").addEventListener("click", () => {
    const agora = performance.now();
    if (toques.length && agora - toques[toques.length - 1] > 2000) toques.length = 0;
    toques.push(agora);
    if (toques.length > 6) toques.shift();
    const b = $("#met-tap");
    b.classList.remove("bateu"); void b.offsetWidth; b.classList.add("bateu");
    if (toques.length >= 2) {
      const media = (toques[toques.length - 1] - toques[0]) / (toques.length - 1);
      definirBpm(60000 / media);
      b.querySelector("small").textContent = `${toques.length} toques`;
    } else b.querySelector("small").textContent = "continue tocando";
  });
  $("#met-fechar").addEventListener("click", () => dlgMet.close());
  dlgMet.addEventListener("close", renderMetMini);
  $("#met-mini-abrir").addEventListener("click", () => abrirMetronomo(null, met.exId));
  $("#met-mini-parar").addEventListener("click", pararMetronomo);
  $("#btn-metronomo-inicio").addEventListener("click", () => abrirMetronomo(null));

  // ---------- Cronômetro ----------

  const timer = () => estado.timer;
  const timerMs = () => timer().acumulado + (timer().inicio ? Date.now() - timer().inicio : 0);
  let tick;

  function renderTimer() {
    const t = timer();
    const total = Math.floor(timerMs() / 1000);
    const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
    const sep = `<span class="dois-pontos">:</span>`;
    $("#timer-visor").innerHTML = (h ? `${pad(h)}${sep}` : "") + `${pad(m)}${sep}${pad(s)}`;

    // A barra mostra o quanto falta para a meta do dia (meta semanal ÷ 7, ou a meta de dia útil / fim de semana)
    const metaDia = metaDoDia();
    const minutosHoje = (minutosPorDia()[hojeISO()] || 0) + total / 60;
    const pct = metaDia ? Math.min(100, (minutosHoje / metaDia) * 100) : (minutosHoje ? 100 : 0);
    $("#timer-meta-barra").style.width = `${pct.toFixed(1)}%`;
    $("#timer-rotulo").textContent = !metaDia ? (minutosHoje ? `${Math.floor(minutosHoje)} min hoje · dia livre na sua meta` : "Hoje é dia livre na sua meta") : pct >= 100 ? "Meta do dia cumprida" : `${Math.floor(minutosHoje)} de ${metaDia} min hoje`;

    const rodando = !!t.inicio;
    const temTempo = rodando || t.acumulado > 0;
    $("#cartao-timer").classList.toggle("rodando", rodando);
    $("#timer-estado").textContent = rodando ? "Gravando" : temTempo ? "Pausado" : "Parado";
    $("#timer-iniciar").lastChild.textContent = temTempo ? "Continuar os estudos" : "Começar os estudos";
    $("#timer-iniciar").hidden = rodando;
    $("#timer-pausar").hidden = !rodando;
    $("#timer-finalizar").hidden = !temTempo;
    $("#timer-dica").textContent = rodando ? "Em andamento. Respire e mantenha o foco."
      : temTempo ? "Pausado. Continue quando quiser ou finalize para registrar."
      : "Ligue o cronômetro e registre sua prática ao terminar.";

    clearInterval(tick);
    if (rodando) tick = setInterval(renderTimer, 1000);
  }

  $("#timer-iniciar").addEventListener("click", () => {
    timer().inicio = Date.now();
    salvar(); renderTimer();
  });

  $("#timer-pausar").addEventListener("click", () => {
    timer().acumulado = timerMs();
    timer().inicio = null;
    salvar(); renderTimer();
  });

  $("#timer-finalizar").addEventListener("click", () => {
    timer().acumulado = timerMs();
    timer().inicio = null;
    salvar(); renderTimer();
    abrirSessao(null, { minutos: Math.max(1, Math.round(timer().acumulado / 60000)), doTimer: true });
  });

  function zerarTimer() {
    estado.timer = { inicio: null, acumulado: 0 };
  }

  // ---------- Registro de sessão ----------

  const dlg = $("#dlg-sessao");
  let edicao = { id: null, doTimer: false, avaliacao: 0, foco: 0, gravBlob: null, gravDur: 0, gravTinha: false, gravApagar: false };
  const FOCOS = ["Disperso", "Pouco focado", "Médio", "Focado", "Totalmente focado"];

  $("#s-raiz").insertAdjacentHTML("beforeend", RAIZES.map((r, i) =>
    `<option value="${escapar(r.id)}">${i + 1}. ${escapar(r.titulo)}</option>`).join(""));

  function preencherExercicios(raizId, selecionado = "") {
    const raiz = RAIZ[raizId];
    const sel = $("#s-exercicio");
    sel.disabled = !raiz;
    sel.innerHTML = `<option value="">${raiz ? "— nenhum —" : "— escolha o pilar —"}</option>` + (raiz ? (raiz.ramificacoes || []).map(ram =>
      `<optgroup label="${escapar(ram.titulo)}">${(ram.exercicios || []).map(ex =>
        `<option value="${escapar(ex.id)}">${escapar(ex.titulo)}</option>`).join("")}</optgroup>`).join("") : "");
    sel.value = selecionado && EXERCICIO[selecionado]?.raiz.id === raizId ? selecionado : "";
  }

  $("#s-raiz").addEventListener("change", ev => preencherExercicios(ev.target.value));

  function renderAvaliacao() {
    $("#s-avaliacao").innerHTML = AVALIACOES.map((e, i) =>
      `<button type="button" data-v="${i + 1}" class="${edicao.avaliacao >= i + 1 ? "ativo" : ""}${edicao.avaliacao === i + 1 ? " escolhida" : ""}" aria-label="${i + 1} de 5: ${e}" aria-pressed="${edicao.avaliacao === i + 1}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.6l6.1-.8z"/></svg><span>${e}</span></button>`).join("");
    $("#s-avaliacao-texto").textContent = edicao.avaliacao ? `· ${AVALIACOES[edicao.avaliacao - 1]}` : "";
  }
  $("#s-avaliacao").addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    const v = Number(b.dataset.v);
    edicao.avaliacao = edicao.avaliacao === v ? 0 : v;
    renderAvaliacao();
  });

  // Foco (1 a 5), andamento máximo e gravação rápida da prática
  function renderFoco() {
    $("#s-foco").innerHTML = FOCOS.map((f, i) => `<button type="button" data-f="${i + 1}" class="${edicao.foco === i + 1 ? "ativo" : ""}" aria-pressed="${edicao.foco === i + 1}" aria-label="Foco ${i + 1} de 5: ${f}">${i + 1}</button>`).join("");
    $("#s-foco-texto").textContent = edicao.foco ? `· ${FOCOS[edicao.foco - 1]}` : "";
  }
  $("#s-foco").addEventListener("click", ev => {
    const b = ev.target.closest("button"); if (!b) return;
    const v = Number(b.dataset.f); edicao.foco = edicao.foco === v ? 0 : v; renderFoco();
  });
  function rotuloBpmMet() { $("#s-bpm-met").textContent = `Usar ${estado.metronomo.bpm} do metrônomo`; }
  $("#s-bpm-met").addEventListener("click", () => { $("#s-bpm").value = estado.metronomo.bpm; });

  const sGrav = { rec: null, stream: null, partes: [], t: 0, ini: 0, url: null };
  function mostrarGravSessao() {
    const a = $("#s-grav-audio"), tem = !!(edicao.gravBlob || (edicao.gravTinha && !edicao.gravApagar));
    if (sGrav.url) { URL.revokeObjectURL(sGrav.url); sGrav.url = null; }
    if (edicao.gravBlob) { sGrav.url = URL.createObjectURL(edicao.gravBlob); a.src = sGrav.url; }
    a.hidden = !tem;
    $("#s-grav-apagar").hidden = !tem;
    $("#s-grav-rot").textContent = tem ? "Gravar de novo" : "Gravar";
  }
  function pararGravSessao(descartar) {
    clearInterval(sGrav.t);
    if (sGrav.rec && sGrav.rec.state !== "inactive") { sGrav.descartar = !!descartar; sGrav.rec.stop(); }
    if (sGrav.stream) sGrav.stream.getTracks().forEach(t => t.stop());
    sGrav.stream = null;
    $("#s-grav-btn").classList.remove("gravando");
  }
  $("#s-grav-btn").addEventListener("click", async () => {
    if (sGrav.rec && sGrav.rec.state === "recording") return pararGravSessao(false);
    $("#s-grav-aviso").innerHTML = "";
    const tipo = tipoGravacao();
    if (tipo === null) { $("#s-grav-aviso").innerHTML = `<p class="mudo">Este navegador não grava áudio. Atualize o navegador do celular.</p>`; return; }
    try { sGrav.stream = await window.NaipeMic.abrir(); }
    catch (err) { $("#s-grav-aviso").innerHTML = window.NaipeMic.htmlAviso(err); return; }
    try { sGrav.rec = tipo ? new MediaRecorder(sGrav.stream, { mimeType: tipo }) : new MediaRecorder(sGrav.stream); }
    catch { sGrav.rec = new MediaRecorder(sGrav.stream); }
    sGrav.partes = []; sGrav.descartar = false;
    sGrav.rec.ondataavailable = e => { if (e.data && e.data.size) sGrav.partes.push(e.data); };
    sGrav.rec.onstop = () => {
      const dur = (Date.now() - sGrav.ini) / 1000;
      if (sGrav.descartar || !sGrav.partes.length) return;
      if (dur < 1) { $("#s-grav-aviso").innerHTML = `<p class="mudo">A gravação ficou curta demais. Tente de novo.</p>`; return; }
      edicao.gravBlob = new Blob(sGrav.partes, { type: sGrav.rec.mimeType || sGrav.partes[0].type || "audio/webm" });
      edicao.gravDur = Math.round(dur); edicao.gravApagar = false;
      $("#s-grav-tempo").textContent = formatoDur(dur);
      mostrarGravSessao();
    };
    sGrav.rec.start(500); sGrav.ini = Date.now();
    $("#s-grav-btn").classList.add("gravando"); $("#s-grav-rot").textContent = "Parar";
    const tick = () => { const sg = (Date.now() - sGrav.ini) / 1000; $("#s-grav-tempo").textContent = `${formatoDur(sg)} de 1:00`; if (sg >= 60) pararGravSessao(false); };
    tick(); sGrav.t = setInterval(tick, 250);
  });
  $("#s-grav-apagar").addEventListener("click", () => {
    edicao.gravBlob = null; edicao.gravApagar = true; $("#s-grav-tempo").textContent = ""; mostrarGravSessao();
  });

  function abrirSessao(id, opcoes = {}) {
    const s = id ? estado.sessoes.find(x => x.id === id) : null;
    edicao = { id, doTimer: !!opcoes.doTimer, avaliacao: s?.avaliacao || 0, foco: s?.foco || 0, gravBlob: null, gravDur: 0, gravTinha: !!s?.audio, gravApagar: false };
    $("#s-bpm").value = s?.bpm || "";
    rotuloBpmMet();
    renderFoco();
    $("#s-grav-aviso").innerHTML = ""; $("#s-grav-tempo").textContent = "";
    $("#s-grav-audio").removeAttribute("src");
    mostrarGravSessao();
    if (s?.audio) listarGravacoes(`sessao:${s.id}`).then(l => { const g = l && l[l.length - 1]; if (g && edicao.id === s.id && !edicao.gravBlob) { if (sGrav.url) URL.revokeObjectURL(sGrav.url); sGrav.url = URL.createObjectURL(g.blob); $("#s-grav-audio").src = sGrav.url; $("#s-grav-tempo").textContent = formatoDur(g.dur || 0); } }).catch(() => {});
    $("#dlg-titulo").textContent = s ? "Editar prática" : "Registrar prática";
    $("#s-data").value = s?.data || hojeISO();
    $("#s-data").max = hojeISO();
    $("#s-minutos").value = s?.minutos || opcoes.minutos || "";
    const raizId = s?.raizId || opcoes.raizId || (rotaAtual.tela === "raiz" ? rotaAtual.id : "") ||
      (rotaAtual.tela === "ex" ? EXERCICIO[rotaAtual.id].raiz.id : "");
    $("#s-raiz").value = RAIZ[raizId] ? raizId : "";
    preencherExercicios($("#s-raiz").value, s?.exercicioId || opcoes.exercicioId || (rotaAtual.tela === "ex" ? rotaAtual.id : ""));
    $("#s-notas").value = s?.notas || "";
    renderAvaliacao();
    dlg.returnValue = "";
    dlg.showModal();
  }

  dlg.addEventListener("close", async () => {
    const gravando = sGrav.rec && sGrav.rec.state === "recording";
    pararGravSessao(dlg.returnValue !== "salvar");
    if (gravando && dlg.returnValue === "salvar") await new Promise(r => setTimeout(r, 300)); // espera o fim da gravação
    $("#s-grav-audio").pause && $("#s-grav-audio").pause();
    if (dlg.returnValue !== "salvar") {
      if (edicao.doTimer && timer().acumulado > 0 &&
          await confirmar("Descartar o tempo?", "O tempo marcado no cronômetro será zerado sem registrar a prática.", "Descartar")) {
        zerarTimer(); salvar(); renderTimer();
      }
      return;
    }
    const antesMetas = resumoMetas();
    const dados = {
      data: $("#s-data").value || hojeISO(),
      minutos: Math.max(1, Math.round(Number($("#s-minutos").value) || 1)),
      raizId: $("#s-raiz").value || null,
      exercicioId: $("#s-exercicio").value || null,
      avaliacao: edicao.avaliacao || null,
      foco: edicao.foco || null,
      bpm: Math.round(Number($("#s-bpm").value)) || null,
      notas: $("#s-notas").value.trim()
    };
    if (dados.bpm && (dados.bpm < 20 || dados.bpm > 400)) dados.bpm = null;
    const sid = edicao.id || novoId();
    const temAudio = !!edicao.gravBlob || (edicao.gravTinha && !edicao.gravApagar);
    dados.audio = temAudio || null;
    if (edicao.id) {
      Object.assign(estado.sessoes.find(x => x.id === edicao.id), dados);
    } else {
      estado.sessoes.push({ id: sid, ...dados });
    }
    try {
      if (edicao.gravBlob || edicao.gravApagar) {
        const velhas = await listarGravacoes(`sessao:${sid}`);
        for (const g of velhas) await apagarGravacao(g.id);
      }
      if (edicao.gravBlob) await guardarGravacao({ id: `s-${sid}-${Date.now().toString(36)}`, ex: `sessao:${sid}`, quando: new Date().toISOString(), dur: edicao.gravDur, bpm: dados.bpm, blob: edicao.gravBlob });
    } catch {
      const s = estado.sessoes.find(x => x.id === sid); if (s && edicao.gravBlob) s.audio = null;
      avisar("Não foi possível guardar a gravação (pouco espaço no aparelho?).");
    }
    if (edicao.doTimer) zerarTimer();
    salvar();
    renderTela();
    renderTimer();
    if (edicao.id || !comemorarPratica(antesMetas)) avisar(edicao.id ? "Prática atualizada." : "Prática registrada.");
  });

  $("#btn-registrar").addEventListener("click", () => abrirSessao(null));
  $("#btn-registrar-2").addEventListener("click", () => abrirSessao(null));

  // ---------- Diário ----------

  function htmlGraficosDiario() {
    if (!estado.sessoes.length) return "";
    const mapa = minutosPorDia();
    const semanas = [];
    const base = segunda(new Date());
    for (let k = 7; k >= 0; k--) {
      const ini = new Date(base); ini.setDate(ini.getDate() - k * 7);
      let min = 0;
      for (let i = 0; i < 7; i++) { const d = new Date(ini); d.setDate(d.getDate() + i); min += mapa[dataISO(d)] || 0; }
      semanas.push({ ini, min, atual: k === 0 });
    }
    const maior = Math.max(estado.metaSemanal, ...semanas.map(x => x.min), 1);
    const metaPct = (estado.metaSemanal / maior) * 100;
    const total = estado.sessoes.reduce((t, x) => t + x.minutos, 0);
    const notas = estado.sessoes.filter(x => x.avaliacao);
    const media = notas.length ? notas.reduce((t, x) => t + x.avaliacao, 0) / notas.length : 0;
    const barras = semanas.map(w => `<div class="g-col${w.atual ? " atual" : ""}${w.min >= estado.metaSemanal ? " meta" : ""}">
        <span class="g-val">${w.min || ""}</span>
        <div class="g-barra"><span style="height:${Math.round((w.min / maior) * 100)}%"></span></div>
        <span class="g-rot">${w.atual ? "Esta" : w.ini.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}</span>
      </div>`).join("");
    const evol = Object.keys(EXERCICIO).filter(id => EXERCICIO[id].ex.andamento && estado.andamentos[id]).map(id => {
      const { ex, raiz } = EXERCICIO[id];
      const { inicial, alvo } = ex.andamento;
      const atual = estado.andamentos[id];
      const hist = (estado.historicoBpm || {})[id] || [];
      const pontos = [inicial, ...hist.map(h => h.b)];
      if (pontos[pontos.length - 1] !== atual) pontos.push(atual);
      const lo = Math.min(inicial, ...pontos), hi = Math.max(alvo, ...pontos);
      const W = 120, H = 34;
      const pts = pontos.map((v, i) => `${(i / Math.max(1, pontos.length - 1)) * W},${H - ((v - lo) / Math.max(1, hi - lo)) * H}`).join(" ");
      const ya = H - ((alvo - lo) / Math.max(1, hi - lo)) * H;
      const pct = alvo > inicial ? limitar(Math.round(((atual - inicial) / (alvo - inicial)) * 100), 0, 100) : 100;
      return `<a class="evol" href="#/ex/${encodeURIComponent(id)}" style="${corRaiz(raiz)}">
        <span class="evol-texto"><strong>${escapar(ex.titulo)}</strong><small>${inicial} → <b>${atual}</b> de ${alvo} bpm · ${pct}%</small></span>
        <svg class="evol-graf" viewBox="-3 -3 ${W + 6} ${H + 6}" aria-hidden="true"><line x1="0" x2="${W}" y1="${ya}" y2="${ya}" class="evol-alvo"/><polyline points="${pts}" class="evol-linha"/>${pontos.length ? `<circle cx="${W}" cy="${H - ((atual - lo) / Math.max(1, hi - lo)) * H}" r="3.5" class="evol-ponto"/>` : ""}</svg>
      </a>`;
    }).join("");
    // exercícios do plano de estudos (aba Estudo)
    const evolPlano = ((window.NaipeTrilha && window.NaipeTrilha.evolucao) ? window.NaipeTrilha.evolucao() : []).map(e => {
      const pontos = [e.inicial, ...e.pontos], atual = e.pontos[e.pontos.length - 1];
      const lo = Math.min(...pontos), hi = Math.max(e.alvo, ...pontos), W = 120, H = 34;
      const pts = pontos.map((v, i) => `${(i / Math.max(1, pontos.length - 1)) * W},${H - ((v - lo) / Math.max(1, hi - lo)) * H}`).join(" ");
      const ya = H - ((e.alvo - lo) / Math.max(1, hi - lo)) * H;
      const pct = e.alvo > e.inicial ? limitar(Math.round(((atual - e.inicial) / (e.alvo - e.inicial)) * 100), 0, 100) : 100;
      return `<a class="evol" href="#/estudo">
        <span class="evol-texto"><strong>${escapar(e.titulo)}</strong><small>${escapar(e.trilho)} · ${e.inicial} → <b>${atual}</b> de ${e.alvo} bpm · ${pct}%</small></span>
        <svg class="evol-graf" viewBox="-3 -3 ${W + 6} ${H + 6}" aria-hidden="true"><line x1="0" x2="${W}" y1="${ya}" y2="${ya}" class="evol-alvo"/><polyline points="${pts}" class="evol-linha"/><circle cx="${W}" cy="${H - ((atual - lo) / Math.max(1, hi - lo)) * H}" r="3.5" class="evol-ponto"/></svg>
      </a>`;
    }).join("");
    // esta semana, dia a dia
    const ini = segunda(new Date());
    const dias = Array.from({ length: 7 }, (_, i) => { const d = new Date(ini); d.setDate(d.getDate() + i); return { d, min: mapa[dataISO(d)] || 0, meta: metaDoDia(d), hoje: dataISO(d) === hojeISO() }; });
    const maiorDia = Math.max(...dias.map(x => Math.max(x.min, x.meta)), 1);
    const totalSemana = dias.reduce((t, x) => t + x.min, 0);
    const barrasDias = dias.map((x, i) => `<div class="g-col${x.hoje ? " atual" : ""}${x.meta && x.min >= x.meta ? " meta" : ""}">
        <span class="g-val">${x.min || ""}</span>
        <div class="g-barra">${x.meta ? `<i class="g-meta-dia" style="bottom:${Math.round((x.meta / maiorDia) * 100)}%" title="Meta do dia: ${x.meta} min"></i>` : ""}<span style="height:${Math.round((x.min / maiorDia) * 100)}%"></span></div>
        <span class="g-rot">${DIAS_CURTOS[i]}</span>
      </div>`).join("");
    return `<section class="cartao graficos">
      <div class="g-resumo">
        <div><strong>${formatarMinutos(total)}</strong><span>de estudo</span></div>
        <div><strong>${estado.sessoes.length}</strong><span>${estado.sessoes.length === 1 ? "sessão" : "sessões"}</span></div>
        <div><strong>${media ? media.toFixed(1).replace(".", ",") : "–"}</strong><span>avaliação média</span></div>
      </div>
      <h2>${icone("calendario")}Esta semana, dia a dia</h2>
      <div class="g-semanas g-dias">${barrasDias}</div>
      <p class="g-leg"><span class="g-leg-dia"></span>Meta de cada dia · ${totalSemana} de ${estado.metaSemanal} min na semana</p>
      <h2>${icone("relogio")}Minutos por semana</h2>
      <div class="g-semanas" style="--meta:${metaPct}%">${barras}<span class="g-meta" title="Meta semanal"></span></div>
      <p class="g-leg"><span class="g-leg-meta"></span>Meta de ${estado.metaSemanal} min por semana</p>
      ${evol || evolPlano ? `<h2>${icone("metronomo")}Evolução do andamento</h2><div class="evol-lista">${evol}${evolPlano}</div>` : `<p class="vazio-mini">Toque um exercício com o metrônomo por 30 segundos (ou avalie um bloco do Estudo) e a evolução do andamento aparece aqui.</p>`}
    </section>`;
  }

  // ---------- Resumo da semana (para o próprio aluno) ----------
  function htmlResumoSemana() {
    const ini = segunda(new Date()), fim = new Date(ini); fim.setDate(fim.getDate() + 6);
    const iniAnt = new Date(ini); iniAnt.setDate(iniAnt.getDate() - 7);
    const a = dataISO(ini), b = dataISO(fim), aAnt = dataISO(iniAnt);
    const daSemana = estado.sessoes.filter(s => s.data >= a && s.data <= b);
    const daAnterior = estado.sessoes.filter(s => s.data >= aAnt && s.data < a);
    const min = daSemana.reduce((t, s) => t + (s.minutos || 0), 0), minAnt = daAnterior.reduce((t, s) => t + (s.minutos || 0), 0);
    const dias = new Set(daSemana.filter(s => s.minutos > 0).map(s => s.data)).size;
    const treinos = daSemana.filter(s => /^Treino do dia/.test(s.notas || "")).length;
    // Exercícios dos pilares concluídos nesta semana, por pilar
    const porPilar = {};
    for (const [id, dia] of Object.entries(estado.feitos || {})) {
      if (typeof dia !== "string" || dia < a || dia > b || !EXERCICIO[id]) continue;
      const r = EXERCICIO[id].raiz.titulo; porPilar[r] = (porPilar[r] || 0) + 1;
    }
    const pilares = Object.entries(porPilar).sort((x, y) => y[1] - x[1]);
    const totalEx = pilares.reduce((t, [, n]) => t + n, 0);
    const lista = nomes => nomes.length > 1 ? nomes.slice(0, -1).join(", ") + " e " + nomes[nomes.length - 1] : nomes[0];
    const periodo = `${ini.toLocaleDateString("pt-BR", { day: "numeric", month: "short" })} a ${fim.toLocaleDateString("pt-BR", { day: "numeric", month: "short" })}`.replace(/\./g, "");
    let comparacao = "";
    if (minAnt > 0) {
      const dif = min - minAnt;
      comparacao = dif > 0 ? `${formatarMinutos(dif)} a mais que na semana passada (${formatarMinutos(minAnt)}).` : dif < 0 ? `Na semana passada foram ${formatarMinutos(minAnt)}.` : "O mesmo tempo da semana passada.";
    }
    const linhas = [];
    if (treinos) linhas.push(`${treinos} ${treinos === 1 ? "treino do dia concluído" : "treinos do dia concluídos"}`);
    if (totalEx) linhas.push(`${totalEx} ${totalEx === 1 ? "exercício" : "exercícios"} dos pilares: avançou em ${lista(pilares.map(([n]) => n))}`);
    const principal = min > 0
      ? `Você estudou <strong>${formatarMinutos(min)}</strong> em <strong>${dias} ${dias === 1 ? "dia" : "dias"}</strong>.`
      : linhas.length ? "Nenhum minuto registrado ainda nesta semana. Use o cronômetro do Início para contar o seu tempo." : "Semana nova. Um treino de 20 minutos já conta.";
    return `<div class="rs-topo"><span class="rotulo">Sua semana</span><small>${periodo}</small></div>
      <p class="rs-principal">${principal}</p>
      ${comparacao ? `<p class="rs-compara">${comparacao}</p>` : ""}
      ${linhas.length ? `<ul class="rs-lista">${linhas.map(l => `<li>${escapar(l)}</li>`).join("")}</ul>` : ""}`;
  }

  function renderDiario() {
    const rs = $("#resumo-semana"); if (rs) rs.innerHTML = htmlResumoSemana();
    $("#diario-graficos").innerHTML = htmlGraficosDiario();
    const df = $("#diario-ferramentas"); if (df) df.innerHTML = window.NaipeProgresso ? window.NaipeProgresso.html() : "";
    const ordenadas = [...estado.sessoes].sort((a, b) => b.data.localeCompare(a.data) || b.id.localeCompare(a.id));
    $("#diario-vazio").hidden = ordenadas.length > 0;
    $("#lista-sessoes").innerHTML = ordenadas.map(s => {
      const raiz = RAIZ[s.raizId];
      const ex = EXERCICIO[s.exercicioId]?.ex;
      return `<li class="sessao" ${raiz ? `style="${corRaiz(raiz)}"` : ""}>
        ${raiz ? `<span class="mini-ilus">${ilustracao(raiz.icone)}</span>` : `<span class="mini-ilus neutra">${icone("nota")}</span>`}
        <div class="sessao-corpo">
          <div class="sessao-topo">
            <span class="sessao-data">${escapar(formatarData(s.data))}</span>
            <span class="sessao-min">${formatarMinutos(s.minutos)}</span>
          </div>
          <div class="sessao-sub">${raiz ? escapar(raiz.titulo) : "Prática geral"}${ex ? ` · ${escapar(ex.titulo)}` : ""}</div>
          ${s.avaliacao ? `<div class="sessao-nota" aria-label="Avaliação ${s.avaliacao} de 5">${AVALIACOES.map((_, i) => `<span class="${i < s.avaliacao ? "on" : ""}"></span>`).join("")}<em>${escapar(AVALIACOES[s.avaliacao - 1])}</em></div>` : ""}
          ${s.foco || s.bpm || s.audio ? `<div class="sessao-extra">${s.foco ? `<span class="sessao-chip" title="Foco ${s.foco} de 5">Foco ${s.foco}/5</span>` : ""}${s.bpm ? `<span class="sessao-chip">♩ ${s.bpm} bpm</span>` : ""}${s.audio ? `<button type="button" class="sessao-chip sessao-ouvir" data-ouvir-sessao="${escapar(s.id)}">${icone("play")}Ouvir</button>` : ""}</div>` : ""}
          ${s.notas ? `<p class="sessao-notas">${escapar(s.notas)}</p>` : ""}
          <div class="sessao-acoes">
            <button class="link-acao" data-editar="${escapar(s.id)}">Editar</button>
            <button class="link-acao" data-apagar="${escapar(s.id)}">Apagar</button>
          </div>
        </div>
      </li>`;
    }).join("");
  }

  let ouvindoSessao = null;
  $("#lista-sessoes").addEventListener("click", async ev => {
    const editar = ev.target.closest("[data-editar]");
    const apagar = ev.target.closest("[data-apagar]");
    const ouvir = ev.target.closest("[data-ouvir-sessao]");
    if (ouvir) {
      const id = ouvir.dataset.ouvirSessao;
      if (ouvindoSessao) { ouvindoSessao.a.pause(); URL.revokeObjectURL(ouvindoSessao.url); const ant = ouvindoSessao.id; document.querySelectorAll("[data-ouvir-sessao]").forEach(b => { b.innerHTML = `${icone("play")}Ouvir`; }); ouvindoSessao = null; if (ant === id) return; }
      try {
        const l = await listarGravacoes(`sessao:${id}`), g = l && l[l.length - 1];
        if (!g) { avisar("A gravação não está neste aparelho."); return; }
        const url = URL.createObjectURL(g.blob), a = new Audio(url);
        ouvindoSessao = { id, a, url };
        ouvir.innerHTML = `${icone("pause")}Parar`;
        a.onended = () => { if (ouvindoSessao && ouvindoSessao.id === id) { URL.revokeObjectURL(url); ouvindoSessao = null; ouvir.innerHTML = `${icone("play")}Ouvir`; } };
        await a.play();
      } catch { avisar("Não foi possível tocar a gravação."); }
      return;
    }
    if (editar) abrirSessao(editar.dataset.editar);
    if (apagar && await confirmar("Apagar esta prática?", "Ela será removida do seu diário, com a gravação.", "Apagar")) {
      const id = apagar.dataset.apagar;
      estado.sessoes = estado.sessoes.filter(s => s.id !== id);
      salvar(); renderTela();
      listarGravacoes(`sessao:${id}`).then(l => Promise.all((l || []).map(g => apagarGravacao(g.id)))).catch(() => {});
    }
  });

  // ---------- Ajustes ----------

  function renderAjustes() {
    $("#aj-nome").value = estado.nome;
    $("#aj-meta").value = estado.metaSemanal;
    const md = estado.metaDias;
    $("#aj-dias-on").checked = !!md;
    $("#aj-util").value = md ? md.util : Math.max(5, Math.round(estado.metaSemanal / 7));
    $("#aj-fds").value = md ? md.fds : Math.max(5, Math.round(estado.metaSemanal / 7));
    atualizarMetaDias();
    $("#aj-sax").value = estado.sax || "";
    $("#aj-tema").value = estado.tema === "preto" ? "preto" : "verde";
    renderBackup();
    const cartao = $("#cartao-acesso");
    cartao.hidden = !ACESSO;
    if (ACESSO) {
      cartao.innerHTML = estado.desbloqueado
        ? (temAcompanhamento()
          ? `<h2>Acesso</h2><p class="acesso-ok">${icone("check")}Naipe completo com acompanhamento do professor.</p>`
          : `<h2>Acesso</h2><p class="acesso-ok">${icone("check")}Naipe completo (plano só o app).</p>
             <p class="mudo">Entrou no grupo de estudo ou na mentoria? Digite o novo código para liberar o relatório para o professor.</p>${htmlCodigo()}`)
        : `<h2>Acesso</h2><p class="mudo">Você está na versão grátis: o pilar Escuta está aberto. Os outros cinco pilares fazem parte do Naipe completo.</p>
           <a class="btn largo" href="${escapar(urlConhecer())}" target="_blank" rel="noopener">Conhecer o Naipe</a>${htmlCodigo()}`;
    }
  }

  function atualizarMetaDias() {
    const on = $("#aj-dias-on").checked;
    $("#aj-dias-campos").hidden = !on;
    $("#aj-meta").disabled = on;
    if (on) {
      const u = Math.max(0, Number($("#aj-util").value) || 0), f = Math.max(0, Number($("#aj-fds").value) || 0);
      $("#aj-meta").value = u * 5 + f * 2;
      $("#aj-dias-total").textContent = `${u} min de segunda a sexta e ${f} min no sábado e no domingo: ${u * 5 + f * 2} min por semana.`;
    }
  }
  ["#aj-dias-on", "#aj-util", "#aj-fds"].forEach(s => $(s).addEventListener("input", atualizarMetaDias));

  $("#form-ajustes").addEventListener("submit", ev => {
    ev.preventDefault();
    estado.nome = $("#aj-nome").value.trim();
    if ($("#aj-dias-on").checked) {
      const u = Math.max(0, Math.round(Number($("#aj-util").value) || 0)), f = Math.max(0, Math.round(Number($("#aj-fds").value) || 0));
      if (u * 5 + f * 2 < 10) { avisar("A meta da semana precisa ter pelo menos 10 minutos."); return; }
      estado.metaDias = { util: u, fds: f };
      estado.metaSemanal = u * 5 + f * 2;
    } else {
      estado.metaDias = null;
      estado.metaSemanal = Math.max(10, Number($("#aj-meta").value) || 150);
    }
    estado.sax = $("#aj-sax").value;
    estado.tema = $("#aj-tema").value;
    aplicarTema();
    salvar();
    avisar("Ajustes salvos.");
  });

  // ---------- Backup ----------

  const diasDesde = iso => iso ? Math.floor((deISO(hojeISO()) - deISO(iso)) / 864e5) : Infinity;

  function renderBackup() {
    const el = $("#backup-estado");
    if (!el) return;
    const d = estado.ultimoBackup;
    if (!d) { el.className = "backup-estado alerta"; el.textContent = "Você ainda não fez nenhum backup."; return; }
    const n = diasDesde(d);
    el.className = "backup-estado" + (n > 14 ? " alerta" : " ok");
    el.textContent = `Último backup: ${deISO(d).toLocaleDateString("pt-BR")}` + (n === 0 ? " (hoje)" : n === 1 ? " (ontem)" : ` (há ${n} dias)`);
  }

  function precisaLembrarBackup() {
    if (estado.sessoes.length < 3) return false;
    if (estado.backupAdiado && diasDesde(estado.backupAdiado) < 7) return false;
    return diasDesde(estado.ultimoBackup) > 14;
  }

  function renderLembreteBackup() {
    const c = $("#backup-lembrete");
    if (!c) return;
    c.hidden = !precisaLembrarBackup();
    if (!c.hidden) $("#backup-lembrete-sub").textContent = estado.ultimoBackup
      ? `O último foi há ${diasDesde(estado.ultimoBackup)} dias. Salve uma cópia nova no Drive ou no WhatsApp.`
      : `Você já tem ${estado.sessoes.length} práticas registradas. Salve uma cópia no Drive ou no WhatsApp para não perder nada.`;
  }

  const EXTRAS_BACKUP = ["naipe.fatiador.v1", "naipe.ciclo.v1", "naipe.dedilhado.v1", "naipe.frases.v1", "naipe.notaslongas.v1", "naipe.intervalos.v1", "naipe.improviso.v1", "naipe.dinamica.v1", "naipe.ouvido.v1", "naipe.progresso.v1"];
  async function fazerBackup() {
    const copia = { ...estado, timer: { inicio: null, acumulado: 0 }, ultimoBackup: hojeISO() };
    delete copia.backupAdiado;
    const pacote = { app: "CMA", versao: 1, criadoEm: new Date().toISOString(), dados: copia };
    try { pacote.trilha = JSON.parse(localStorage.getItem("naipe.trilha.v1") || "null"); } catch { /* sem trilha */ }
    // Ferramentas: progresso do Fatiador, andamentos do Ouça · Cante · Toque e ajustes da Digitação do Sax
    pacote.ferramentas = {};
    EXTRAS_BACKUP.forEach(k => { try { const v = localStorage.getItem(k); if (v) pacote.ferramentas[k] = JSON.parse(v); } catch { /* segue */ } });
    const nome = `Naipe-backup-${(estado.nome || "aluno").normalize("NFD").replace(/[^\w]/g, "")}-${hojeISO()}.json`;
    const texto = JSON.stringify(pacote, null, 2);
    let feito = false;
    try {
      const arquivo = new File([texto], nome, { type: "application/json" });
      if (navigator.canShare && navigator.canShare({ files: [arquivo] })) {
        await navigator.share({ files: [arquivo], title: "Backup do Naipe", text: "Backup do meu progresso no Naipe" });
        feito = true;
      }
    } catch (e) {
      if (e && e.name === "AbortError") return; // o aluno cancelou
    }
    if (!feito) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([texto], { type: "application/json" }));
      a.download = nome;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    }
    estado.ultimoBackup = hojeISO();
    delete estado.backupAdiado;
    salvar();
    renderBackup(); renderLembreteBackup();
    avisar("Backup feito. Guarde o arquivo num lugar seguro.");
  }

  $("#btn-exportar").addEventListener("click", fazerBackup);
  $("#backup-agora").addEventListener("click", fazerBackup);
  $("#backup-depois").addEventListener("click", () => {
    estado.backupAdiado = hojeISO(); salvar(); renderLembreteBackup();
  });

  $("#inp-importar").addEventListener("change", async ev => {
    const arquivo = ev.target.files[0];
    ev.target.value = "";
    if (!arquivo) return;
    let dados;
    try {
      const bruto = JSON.parse(await arquivo.text());
      dados = bruto && bruto.app === "CMA" && bruto.dados ? bruto.dados : bruto; // aceita também o formato antigo
      if (bruto && bruto.trilha && typeof bruto.trilha === "object") var trilhaDoArquivo = bruto.trilha;
      if (bruto && bruto.ferramentas && typeof bruto.ferramentas === "object") var ferramentasDoArquivo = bruto.ferramentas;
      if (!dados || typeof dados !== "object" || !Array.isArray(dados.sessoes)) throw new Error("formato");
    } catch {
      avisar("Este arquivo não é um backup do Naipe.");
      return;
    }
    const n = dados.sessoes.length, f = Object.keys(dados.feitos || {}).length;
    if (!(await confirmar("Restaurar backup?", `O arquivo tem ${n} prática${n === 1 ? "" : "s"} e ${f} exercício${f === 1 ? "" : "s"} concluído${f === 1 ? "" : "s"}. Os dados deste celular serão substituídos pelos do arquivo.`, "Restaurar"))) return;
    const liberado = estado.desbloqueado;
    estado = { ...estadoPadrao(), ...dados };
    if (liberado) estado.desbloqueado = true; // nunca perde o acesso já liberado
    if (typeof trilhaDoArquivo !== "undefined") { try { localStorage.setItem("naipe.trilha.v1", JSON.stringify(trilhaDoArquivo)); } catch { /* segue */ } }
    if (typeof ferramentasDoArquivo !== "undefined") EXTRAS_BACKUP.forEach(k => { if (ferramentasDoArquivo[k] && typeof ferramentasDoArquivo[k] === "object") { try { localStorage.setItem(k, JSON.stringify(ferramentasDoArquivo[k])); } catch { /* segue */ } } });
    salvar(); aplicarTema(); renderTela(); renderTimer();
    avisar("Backup restaurado. Abrindo o app de novo…");
    // recarrega para as ferramentas lerem os dados restaurados (elas guardam os ajustes na memória)
    setTimeout(() => location.reload(), 1200);
  });

  // ---------- Estudo do dia ----------
  // Roteiro de 3 passos para cada dia: aquecer, fazer o exercício da vez e tocar junto.

  function estudoHoje() {
    if (!estado.estudoDia || estado.estudoDia.data !== hojeISO()) estado.estudoDia = { data: hojeISO(), passos: {}, festa: false };
    return estado.estudoDia;
  }

  function exercicioFeitoHoje() {
    const hoje = hojeISO();
    return Object.values(estado.feitos).includes(hoje) || estado.sessoes.some(s => s.data === hoje && s.exercicioId);
  }

  function passosFeitos() {
    const ed = estudoHoje();
    return { aq: !!ed.passos.aq, ex: !!ed.passos.ex || exercicioFeitoHoje(), tc: !!ed.passos.tc };
  }

  function marcarPasso(chave, valor = true) {
    const ed = estudoHoje();
    ed.passos[chave] = valor;
    salvar();
    const f = passosFeitos();
    if (f.aq && f.ex && f.tc && !ed.festa) {
      ed.festa = true; salvar();
      setTimeout(() => celebrar("Dica de estudo completa!", "Aquecimento, exercício e tocar junto. Até amanhã!", "trofeu"), 400);
    }
    if (rotaAtual.tela === "estudo") renderEstudoDia();
  }

  function playAlongDoDia() {
    if (temBloqueio() || !TOCAR.length) return null;
    const sax = estado.sax;
    let lista = TOCAR.filter(t => !sax || !t.afin.length || t.afin.includes(sax));
    const ind = lista.filter(t => t.ind);
    if (ind.length) lista = ind;
    if (!lista.length) return null;
    const dia = Math.floor(deISO(hojeISO()) / 864e5);
    return lista[dia % lista.length];
  }

  // Guia "qual escala para cada acorde": um grupo por família de acorde, com notas, construção e partitura
  function htmlGuiaEscalas(g) {
    return `<div class="guia-escalas">
      <p class="mudo gu-legenda">${escapar(g.legenda)}</p>
      ${g.pdf ? `<a class="btn largo" href="${escapar(g.pdf)}" target="_blank" rel="noopener">${icone("livro")}Baixar em PDF para imprimir</a>` : ""}
      ${g.grupos.map((gr, i) => `<details class="gu-grupo"${i === 0 ? " open" : ""}>
        <summary><strong>${escapar(gr.titulo)}</strong><small>${gr.linhas.length} ${gr.linhas.length === 1 ? "escala" : "escalas"}</small></summary>
        <ul class="gu-lista">${gr.linhas.map(([sim, nome, cons, notas, acorde]) => `<li>
          <div class="gu-cab"><strong>${escapar(sim)}</strong><span>${escapar(nome)}</span></div>
          <div class="gu-notas">${escapar(notas)}</div>
          <small>${escapar(cons)} · Acorde: ${escapar(acorde)}</small></li>`).join("")}</ul>
        ${gr.partitura ? `<figure class="tb-partitura"><a href="${escapar(gr.partitura)}" target="_blank" rel="noopener" aria-label="Ampliar a partitura"><img src="${escapar(gr.partitura)}" alt="${escapar(gr.titulo)} em partitura" loading="lazy"></a></figure>` : ""}
      </details>`).join("")}
      ${g.credito ? `<p class="vazio-mini gu-credito">${escapar(g.credito)}</p>` : ""}
    </div>`;
  }

  // A Dica de estudo fica no Estudo, logo abaixo do título
  function porDica() {
    const dica = document.querySelector(".estudo-dia-cartao"), slot = $("#tr-dica");
    if (dica && slot) { slot.replaceWith(dica); renderEstudoDia(); }
  }

  function renderEstudoDia() {
    const caixa = $("#estudo-dia");
    if (!caixa) return;
    const f = passosFeitos();
    const total = [f.aq, f.ex, f.tc].filter(Boolean).length;

    // Passo 2: exercício da vez
    const prox = proximoExercicio();
    let ex;
    if (prox) ex = { href: `#/ex/${encodeURIComponent(prox.ex.id)}`, estilo: corRaiz(prox.raiz), ilus: ilustracao(prox.raiz.icone),
      sobre: `${prox.raiz.titulo} · ${pilar(RAIZES.indexOf(prox.raiz))}`, titulo: prox.ex.titulo, sub: prox.ram.titulo };
    else if (temBloqueio()) { const bloq = RAIZES.find(r => !liberada(r)); ex = { href: `#/raiz/${encodeURIComponent(bloq.id)}`, estilo: corRaiz(bloq), ilus: ilustracao(bloq.icone),
      sobre: "Próximo passo", titulo: `Desbloqueie ${bloq.titulo}`, sub: "Você concluiu a parte grátis" }; }
    else ex = { href: "#/raizes", estilo: "", ilus: icone("trofeu"), sobre: "Percurso completo", titulo: "Revise um pilar", sub: "Escolha um exercício para aprofundar" };

    // Passo 3: tocar junto (ou escuta ativa com a rádio na versão grátis)
    const pa = playAlongDoDia();
    const hrefPa = pa && urlSegura(urlPasta(pa.id));
    const tc = hrefPa
      ? `<a class="ed-acao" href="${escapar(hrefPa)}" target="_blank" rel="noopener" data-ed-marca="tc">
          <span class="ed-ic">${icone("fone")}</span><span class="ed-texto"><small>3 · Tocar junto</small><strong>${escapar(pa.t)}</strong><span>${escapar(pa.g)} · toque com a banda</span></span>${icone("externo", "ed-seta")}</a>`
      : `<button class="ed-acao" type="button" data-ed-radio>
          <span class="ed-ic">${icone("radio")}</span><span class="ed-texto"><small>3 · Escuta ativa</small><strong>Ouça a Rádio Naipe</strong><span>Preste atenção no som e no fraseado dos saxofonistas</span></span>${icone("play", "ed-seta")}</button>`;

    const check = (k, rot) => `<button class="ed-check" type="button" data-ed-check="${k}" aria-pressed="${f[k]}" aria-label="${f[k] ? "Desmarcar" : "Marcar"} ${rot}">${icone("check")}</button>`;

    // Recolhida numa linha só; o aluno toca para abrir os 3 passos (o estado fica até sair da tela)
    caixa.innerHTML = `<details class="ed-dobra"${edAberta ? " open" : ""}><summary class="ed-topo"><span class="ed-rotulo">${icone("lampada")}Dica de estudo</span><span class="ed-conta${total === 3 ? " completo" : ""}">${total === 3 ? `${icone("check")}Completo` : `${total} de 3`}</span><span class="ed-abre" aria-hidden="true">⌄</span></summary>
      <div class="ed-barra"><span style="width:${Math.round(total / 3 * 100)}%"></span></div>
      <ol class="ed-passos">
        <li class="ed-passo${f.aq ? " feito" : ""}">${check("aq", "aquecimento")}
          <button class="ed-acao" type="button" data-ed-afinador>
            <span class="ed-ic">${icone("afinador")}</span><span class="ed-texto"><small>1 · Aquecimento</small><strong>Notas longas</strong><span>5 minutos de som cheio e afinado: o app mostra a afinação e o tempo</span></span>${icone("seta", "ed-seta")}</button></li>
        <li class="ed-passo destaque${f.ex ? " feito" : ""}" style="${ex.estilo}">${check("ex", "exercício")}
          <a class="ed-acao" href="${ex.href}">
            <span class="ed-ic ilus-caixa">${ex.ilus}</span><span class="ed-texto"><small>2 · ${escapar(ex.sobre)}</small><strong>${escapar(ex.titulo)}</strong><span>${escapar(ex.sub)}</span></span>${icone("seta", "ed-seta")}</a></li>
        <li class="ed-passo${f.tc ? " feito" : ""}">${check("tc", "tocar junto")}${tc}</li>
      </ol></details>`;
    caixa.querySelector(".ed-dobra").addEventListener("toggle", ev => { edAberta = ev.target.open; });
  }
  let edAberta = false;

  $("#estudo-dia").addEventListener("click", ev => {
    const c = ev.target.closest("[data-ed-check]");
    if (c) {
      const k = c.dataset.edCheck;
      const atual = passosFeitos()[k];
      if (k === "ex" && atual && exercicioFeitoHoje()) { avisar("Você já fez um exercício hoje."); return; }
      marcarPasso(k, !atual);
      return;
    }
    if (ev.target.closest("[data-ed-afinador]")) { location.hash = "#/notas-longas"; return; } // as notas longas agora têm ferramenta própria (marca o aquecimento com 1 min)
    if (ev.target.closest("[data-ed-radio]")) { tocarRadio(); marcarPasso("tc"); return; }
    if (ev.target.closest('[data-ed-marca="tc"]')) setTimeout(() => marcarPasso("tc"), 300);
  });

  // ---------- Gravador ----------
  // As gravações ficam no próprio aparelho (IndexedDB), separadas por exercício.

  const GRAV_MAX = 12;
  const grav = { gravando: false, rec: null, stream: null, partes: [], inicio: 0, ex: null, timer: null, ctx: null, analisador: null, audio: null, tocandoId: null, urls: [], fila: null };

  function bancoGravacoes() {
    return new Promise((ok, erro) => {
      if (!window.indexedDB) return erro(new Error("sem indexedDB"));
      const req = indexedDB.open("cma-gravacoes", 1);
      req.onupgradeneeded = () => {
        const os = req.result.createObjectStore("gravacoes", { keyPath: "id" });
        os.createIndex("ex", "ex");
      };
      req.onsuccess = () => ok(req.result);
      req.onerror = () => erro(req.error);
    });
  }

  async function operacaoGrav(modo, fn) {
    const db = await bancoGravacoes();
    return new Promise((ok, erro) => {
      const tx = db.transaction("gravacoes", modo);
      const r = fn(tx.objectStore("gravacoes"));
      tx.oncomplete = () => { ok(r && r.result); db.close(); };
      tx.onerror = () => { erro(tx.error); db.close(); };
    });
  }

  const listarGravacoes = ex => operacaoGrav("readonly", os => os.index("ex").getAll(ex))
    .then(l => (l || []).sort((a, b) => a.quando.localeCompare(b.quando)));
  const guardarGravacao = g => operacaoGrav("readwrite", os => os.put(g));
  const apagarGravacao = id => operacaoGrav("readwrite", os => os.delete(id));

  const formatoDur = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

  function tipoGravacao() {
    if (!window.MediaRecorder) return null;
    const tipos = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"];
    return tipos.find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
  }

  async function renderGravador(exId) {
    const caixa = $("#gravador");
    if (!caixa) return;
    const suporte = tipoGravacao() !== null && navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
    if (!suporte) {
      $("#grav-btn").disabled = true;
      $("#grav-lista").innerHTML = navigator.mediaDevices && navigator.mediaDevices.getUserMedia
        ? `<p class="mudo">Este navegador não permite gravar. Atualize o navegador do celular.</p>`
        : window.NaipeMic.htmlAviso({ name: "SemSuporte" });
      return;
    }
    atualizarBotaoGrav();
    let lista = [];
    try { lista = await listarGravacoes(exId); } catch { $("#grav-lista").innerHTML = `<p class="mudo">Não foi possível abrir as gravações neste aparelho.</p>`; return; }
    if (rotaAtual.tela !== "ex" || rotaAtual.id !== exId) return;
    grav.urls.forEach(u => URL.revokeObjectURL(u)); grav.urls = [];
    if (!lista.length) { $("#grav-lista").innerHTML = `<p class="mudo grav-vazio">Nenhuma gravação ainda. Toque em Gravar e toque o exercício.</p>`; return; }
    const primeira = lista[0], ultima = lista[lista.length - 1];
    const itens = lista.slice().reverse().map(g => {
      const d = new Date(g.quando);
      const selo = g.id === primeira.id && lista.length > 1 ? `<span class="grav-selo">Primeira</span>` : g.id === ultima.id && lista.length > 1 ? `<span class="grav-selo novo">Mais recente</span>` : "";
      return `<li class="grav-item ${grav.tocandoId === g.id ? "tocando" : ""}" data-grav="${escapar(g.id)}">
        <button class="grav-play" type="button" data-grav-tocar="${escapar(g.id)}" aria-label="Ouvir gravação">${icone(grav.tocandoId === g.id ? "pause" : "play")}</button>
        <span class="grav-info"><strong>${escapar(d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" }))} · ${escapar(d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }))} ${selo}</strong>
        <small>${formatoDur(g.dur || 0)}${g.bpm ? ` · ${g.bpm} bpm` : ""}</small></span>
        <button class="grav-apagar" type="button" data-grav-apagar="${escapar(g.id)}" aria-label="Apagar gravação">${icone("lixo")}</button>
      </li>`;
    }).join("");
    $("#grav-lista").innerHTML = `${lista.length > 1 ? `<button class="btn largo grav-comparar" type="button" id="grav-comparar">${icone("fone")}Ouvir antes e depois<small>a primeira e a mais recente, em seguida</small></button>` : ""}
      <ul class="grav-itens">${itens}</ul>
      <p class="dica grav-rodape">As gravações ficam guardadas só neste celular (até ${GRAV_MAX} por exercício; a primeira é sempre mantida).</p>`;
  }

  function atualizarBotaoGrav() {
    const b = $("#grav-btn");
    if (!b) return;
    const aqui = grav.gravando && grav.ex === rotaAtual.id;
    b.innerHTML = aqui ? `${icone("stop")}Parar e salvar` : `${icone("microfone")}Gravar`;
    b.classList.toggle("gravando", aqui);
    $("#grav-status").hidden = !aqui;
    $("#gravador").classList.toggle("ativo", aqui);
  }

  async function iniciarGravacao(exId) {
    pararAudioGrav();
    const st = $("#grav-aviso"); if (st) st.innerHTML = "";
    try {
      grav.stream = await window.NaipeMic.abrir();
    } catch (err) {
      const m = window.NaipeMic.mensagem(err);
      avisar(m.titulo);
      const caixa = $("#grav-aviso"); if (caixa) caixa.innerHTML = window.NaipeMic.htmlAviso(err);
      return;
    }
    const tipo = tipoGravacao();
    try { grav.rec = tipo ? new MediaRecorder(grav.stream, { mimeType: tipo }) : new MediaRecorder(grav.stream); }
    catch {
      try { grav.rec = new MediaRecorder(grav.stream); }
      catch { grav.stream.getTracks().forEach(t => t.stop()); grav.stream = null; avisar("Este navegador não grava áudio. Atualize o navegador do celular."); return; }
    }
    grav.partes = [];
    grav.ex = exId;
    grav.rec.ondataavailable = e => { if (e.data && e.data.size) grav.partes.push(e.data); };
    grav.rec.onstop = salvarGravacaoFeita;
    grav.rec.start(1000);
    grav.inicio = Date.now();
    grav.gravando = true;
    abaixarRadio(true);
    // medidor de volume
    try {
      const r = await window.NaipeMic.analisador(grav.stream, null, 512);
      grav.ctx = r.ctx; grav.analisador = r.an;
    } catch { grav.analisador = null; }
    const dados = new Uint8Array(512);
    grav.timer = setInterval(() => {
      const t = $("#grav-tempo"); if (t) t.textContent = formatoDur((Date.now() - grav.inicio) / 1000);
      if (grav.analisador) {
        grav.analisador.getByteTimeDomainData(dados);
        let pico = 0; for (const v of dados) pico = Math.max(pico, Math.abs(v - 128));
        const n = $("#grav-nivel"); if (n) n.style.width = Math.min(100, pico / 1.1) + "%";
      }
      if (Date.now() - grav.inicio > 10 * 60 * 1000) pararGravacao(); // limite de 10 minutos
    }, 100);
    atualizarBotaoGrav();
  }

  function pararGravacao() {
    if (!grav.gravando) return;
    grav.gravando = false;
    clearInterval(grav.timer);
    grav.dur = (Date.now() - grav.inicio) / 1000;
    try { grav.rec.stop(); } catch {}
    grav.stream.getTracks().forEach(t => t.stop());
    if (grav.ctx) { grav.ctx.close().catch(() => {}); grav.ctx = null; }
    if (!met.tocando) abaixarRadio(false);
    atualizarBotaoGrav();
  }

  async function salvarGravacaoFeita() {
    const exId = grav.ex;
    if (!grav.partes.length || grav.dur < 1) { avisar("Gravação muito curta."); return; }
    const blob = new Blob(grav.partes, { type: grav.rec.mimeType || grav.partes[0].type || "audio/webm" });
    grav.partes = [];
    const ex = EXERCICIO[exId] && EXERCICIO[exId].ex;
    const g = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ex: exId, quando: new Date().toISOString(), dur: Math.round(grav.dur), bpm: ex && ex.andamento ? (estado.andamentos[exId] || ex.andamento.inicial) : null, blob };
    try {
      await guardarGravacao(g);
      const lista = await listarGravacoes(exId);
      // mantém a primeira e as mais recentes
      if (lista.length > GRAV_MAX) for (const velha of lista.slice(1, lista.length - GRAV_MAX + 1)) await apagarGravacao(velha.id);
      avisar("Gravação salva.");
    } catch {
      avisar("Não foi possível salvar a gravação (pouco espaço no aparelho?).");
    }
    if (rotaAtual.tela === "ex" && rotaAtual.id === exId) renderGravador(exId);
  }

  function pararAudioGrav() {
    grav.fila = null;
    if (grav.audio) { grav.audio.pause(); grav.audio = null; }
    grav.tocandoId = null;
    document.querySelectorAll(".grav-item.tocando").forEach(li => {
      li.classList.remove("tocando");
      const b = li.querySelector(".grav-play"); if (b) b.innerHTML = icone("play");
    });
    const c = $("#grav-comparar"); if (c) c.classList.remove("ativo");
  }

  async function tocarGravacao(id, aoTerminar) {
    const lista = await listarGravacoes(rotaAtual.id);
    const g = lista.find(x => x.id === id);
    if (!g) return;
    const url = URL.createObjectURL(g.blob); grav.urls.push(url);
    const a = new Audio(url);
    grav.audio = a; grav.tocandoId = id;
    document.querySelectorAll(".grav-item").forEach(li => {
      const on = li.dataset.grav === id;
      li.classList.toggle("tocando", on);
      const b = li.querySelector(".grav-play"); if (b) b.innerHTML = icone(on ? "pause" : "play");
    });
    abaixarRadio(true);
    a.onended = () => {
      const seguinte = aoTerminar;
      pararAudioGrav();
      if (!met.tocando) abaixarRadio(false);
      if (seguinte) seguinte();
    };
    try { await a.play(); } catch { avisar("Não foi possível tocar a gravação."); pararAudioGrav(); }
  }

  $("#exercicio-conteudo").addEventListener("click", async ev => {
    const exId = rotaAtual.id;
    if (ev.target.closest("#grav-btn")) {
      if (grav.gravando) pararGravacao(); else if (!grav.abrindo) { grav.abrindo = true; try { await iniciarGravacao(exId); } finally { grav.abrindo = false; } }
      return;
    }
    const tocar = ev.target.closest("[data-grav-tocar]");
    if (tocar) {
      const id = tocar.dataset.gravTocar;
      if (grav.tocandoId === id) { pararAudioGrav(); if (!met.tocando) abaixarRadio(false); return; }
      pararAudioGrav();
      if (grav.gravando) { avisar("Pare a gravação antes de ouvir."); return; }
      tocarGravacao(id);
      return;
    }
    if (ev.target.closest("#grav-comparar")) {
      if (grav.gravando) { avisar("Pare a gravação antes de ouvir."); return; }
      pararAudioGrav();
      const lista = await listarGravacoes(exId);
      if (lista.length < 2) return;
      const c = $("#grav-comparar"); if (c) c.classList.add("ativo");
      avisar("Ouvindo a primeira gravação…");
      tocarGravacao(lista[0].id, () => setTimeout(() => {
        if (rotaAtual.id !== exId) return;
        avisar("Agora a mais recente…");
        tocarGravacao(lista[lista.length - 1].id);
      }, 700));
      return;
    }
    const apagar = ev.target.closest("[data-grav-apagar]");
    if (apagar) {
      if (!(await confirmar("Apagar gravação?", "Ela será removida deste aparelho.", "Apagar"))) return;
      if (grav.tocandoId === apagar.dataset.gravApagar) pararAudioGrav();
      await apagarGravacao(apagar.dataset.gravApagar);
      renderGravador(exId);
    }
  });

  window.addEventListener("hashchange", () => { pararAudioGrav(); });

  // Pede ao navegador para não apagar os dados do app (gravações e progresso)
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch {}

  // ---------- Rádio Naipe ----------

  const ESTACOES = Array.isArray(CMA.radio) ? CMA.radio : [];
  const RADIO_LINKS = Array.isArray(CMA.radioLinks) ? CMA.radioLinks : [];
  const CATALOGO = ["de1", "de2", "fi1", "nl1"].map(h => `https://${h}.api.radio-browser.info`);
  const radio = { audio: new Audio(), estacao: null, tocando: false, carregando: false, tentativa: 0, abaixado: false };
  radio.audio.preload = "none";
  const prefRadio = (() => { try { return JSON.parse(localStorage.getItem("cma.radio") || "{}"); } catch { return {}; } })();
  const salvarPrefRadio = () => { try { localStorage.setItem("cma.radio", JSON.stringify(prefRadio)); } catch {} };
  if (typeof prefRadio.volume !== "number") prefRadio.volume = 0.6;
  radio.estacao = ESTACOES.find(e => e.id === prefRadio.estacao) || ESTACOES[0] || null;

  function aplicarVolume() {
    radio.audio.volume = limitar(prefRadio.volume * (radio.abaixado ? 0.25 : 1), 0, 1);
  }
  aplicarVolume();

  function renderRadio() {
    const barra = $("#radio");
    if (!ESTACOES.length) { barra.hidden = true; return; }
    const ativa = radio.tocando || radio.carregando;
    barra.hidden = !ativa;
    document.body.classList.toggle("com-radio", ativa);
    atualizarLetreiroRadio();
    barra.classList.toggle("tocando", radio.tocando);
    const btn = $("#radio-play");
    btn.classList.toggle("carregando", radio.carregando);
    btn.innerHTML = icone(radio.tocando || radio.carregando ? "pause" : "play");
    btn.setAttribute("aria-label", radio.tocando ? "Pausar rádio" : "Tocar rádio");
    $("#radio-nome").textContent = radio.carregando ? `Sintonizando ${radio.estacao.nome}…`
      : radio.tocando ? radio.estacao.nome
      : radio.estacao ? radio.estacao.nome : "Toque para ouvir jazz";
    $("#radio-lista").innerHTML = ESTACOES.map(e => `<li><button type="button" class="radio-estacao${e === radio.estacao ? " ativa" : ""}" data-estacao="${escapar(e.id)}">
      ${icone(e === radio.estacao && radio.tocando ? "pause" : "radio")}
      <span><strong>${escapar(e.nome)}</strong><small>${escapar(e.detalhe || "")}</small></span></button></li>`).join("");
    $("#radio-links").innerHTML = RADIO_LINKS.map(l => {
      const url = urlSegura(l.url);
      return url ? `<li><a href="${escapar(url)}" target="_blank" rel="noopener">${escapar(l.titulo)}${icone("externo")}</a></li>` : "";
    }).join("");
    $("#radio-volume").value = Math.round(prefRadio.volume * 100);
  }

  // Procura o endereço atual da estação no catálogo radio-browser.info
  async function buscarNoCatalogo(busca) {
    if (!busca) return [];
    const q = new URLSearchParams({ hidebroken: "true", order: "votes", reverse: "true", limit: "6" });
    for (const [k, v] of Object.entries(busca)) q.set(k, v);
    for (const host of CATALOGO) {
      try {
        const r = await fetch(`${host}/json/stations/search?${q}`, { signal: AbortSignal.timeout ? AbortSignal.timeout(6000) : undefined });
        if (!r.ok) continue;
        const lista = await r.json();
        return lista.map(x => x.url_resolved || x.url).filter(u => /^https:\/\//i.test(u || ""));
      } catch { /* tenta o próximo servidor */ }
    }
    return [];
  }

  function testarStream(url, minhaTentativa) {
    return new Promise((ok, falha) => {
      const a = radio.audio;
      const limpar = () => { a.removeEventListener("playing", aoTocar); a.removeEventListener("error", aoErro); clearTimeout(t); };
      const aoTocar = () => { limpar(); ok(); };
      const aoErro = () => { limpar(); falha(new Error("stream")); };
      const t = setTimeout(() => { limpar(); falha(new Error("tempo")); }, 8000);
      a.addEventListener("playing", aoTocar);
      a.addEventListener("error", aoErro);
      a.src = url;
      a.play().catch(err => { if (radio.tentativa === minhaTentativa && err.name !== "AbortError") { limpar(); falha(err); } });
    });
  }

  async function tocarRadio(estacao = radio.estacao) {
    if (!estacao) return;
    pararBase();
    const minha = ++radio.tentativa;
    radio.estacao = estacao;
    prefRadio.estacao = estacao.id; salvarPrefRadio();
    radio.carregando = true; radio.tocando = false; renderRadio();
    const vistos = new Set();
    const tentar = async urls => {
      for (const url of urls) {
        if (vistos.has(url) || radio.tentativa !== minha) continue;
        vistos.add(url);
        try { await testarStream(url, minha); return true; } catch (err) {
          if (err && err.name === "NotAllowedError") throw err;
        }
      }
      return false;
    };
    try {
      let ok = await tentar(estacao.streams || []);
      if (!ok && radio.tentativa === minha) ok = await tentar(await buscarNoCatalogo(estacao.busca));
      if (radio.tentativa !== minha) return;
      radio.carregando = false;
      radio.tocando = ok;
      if (!ok) { radio.audio.removeAttribute("src"); avisar(NA_PREVIA ? AVISO_PREVIA : `${estacao.nome} está fora do ar agora. Tente outra estação.`); }
      else if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({ title: estacao.nome, artist: "Rádio Naipe", artwork: [{ src: "icons/icon-512.png", sizes: "512x512", type: "image/png" }] });
      }
    } catch {
      if (radio.tentativa !== minha) return;
      radio.carregando = false; radio.tocando = false;
      avisar("Toque no play para liberar o som.");
    }
    renderRadio();
  }

  function pausarRadio() {
    radio.tentativa++;
    radio.audio.pause();
    radio.audio.removeAttribute("src");
    radio.audio.load();
    radio.tocando = false; radio.carregando = false;
    renderRadio();
  }

  // Abaixa o rádio enquanto o metrônomo toca
  function abaixarRadio(sim) { radio.abaixado = sim; aplicarVolume(); }

  // Pausa/retomada vindas de fora do app (fones, tela de bloqueio)
  radio.audio.addEventListener("pause", () => { if (!radio.carregando && radio.tocando) { radio.tocando = false; renderRadio(); } });
  radio.audio.addEventListener("playing", () => { if (!radio.carregando && !radio.tocando) { radio.tocando = true; renderRadio(); } });

  $("#radio-play").addEventListener("click", () => (radio.tocando || radio.carregando ? pausarRadio() : tocarRadio()));
  $("#radio-abrir").addEventListener("click", () => { renderRadio(); $("#dlg-radio").showModal(); });
  $("#radio-mais").addEventListener("click", () => { renderRadio(); $("#dlg-radio").showModal(); });
  $("#letreiro-radio").addEventListener("click", () => {
    if (!radio.tocando && !radio.carregando) tocarRadio();
    renderRadio(); $("#dlg-radio").showModal();
  });
  document.addEventListener("click", ev => {
    if (ev.target.closest("[data-abrir-radio]")) { renderRadio(); $("#dlg-radio").showModal(); }
  });
  $("#radio-fechar").addEventListener("click", () => $("#dlg-radio").close());
  $("#radio-lista").addEventListener("click", ev => {
    const b = ev.target.closest("[data-estacao]");
    if (!b) return;
    const e = ESTACOES.find(x => x.id === b.dataset.estacao);
    if (e === radio.estacao && (radio.tocando || radio.carregando)) pausarRadio(); else tocarRadio(e);
  });
  $("#radio-volume").addEventListener("input", ev => {
    prefRadio.volume = Number(ev.target.value) / 100; aplicarVolume(); salvarPrefRadio();
  });
  if ("mediaSession" in navigator) {
    try {
      navigator.mediaSession.setActionHandler("play", () => tocarRadio());
      navigator.mediaSession.setActionHandler("pause", () => pausarRadio());
    } catch {}
  }

  // ---------- Relatório semanal (WhatsApp) ----------

  const PROFESSOR = CMA.professor || {};

  function montarRelatorio() {
    const hoje = deISO(hojeISO());
    const inicio = new Date(hoje); inicio.setDate(inicio.getDate() - 6);
    const isoInicio = dataISO(inicio), isoHoje = dataISO(hoje);
    const naSemana = iso => iso >= isoInicio && iso <= isoHoje;
    const dm = d => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });

    const sessoes = estado.sessoes.filter(x => naSemana(x.data));
    const minutos = sessoes.reduce((t, x) => t + x.minutos, 0);
    const dias = new Set(sessoes.map(x => x.data)).size;
    const notas = sessoes.filter(x => x.avaliacao).map(x => x.avaliacao);
    const media = notas.length ? Math.round(notas.reduce((a, b) => a + b, 0) / notas.length) : 0;
    const pctMeta = Math.round((minutos / estado.metaSemanal) * 100);

    const porRaiz = {};
    for (const x of sessoes) {
      const nome = RAIZ[x.raizId]?.titulo || "Geral";
      porRaiz[nome] = (porRaiz[nome] || 0) + x.minutos;
    }

    const concluidos = Object.entries(estado.feitos)
      .filter(([id, iso]) => EXERCICIO[id] && naSemana(iso))
      .map(([id]) => `• ${EXERCICIO[id].ex.titulo} (${EXERCICIO[id].raiz.titulo})`);

    const exDaSemana = [...new Set(sessoes.map(x => x.exercicioId).filter(id => id && EXERCICIO[id]))];
    const andamentos = exDaSemana
      .filter(id => EXERCICIO[id].ex.andamento && estado.andamentos[id])
      .map(id => `• ${EXERCICIO[id].ex.titulo}: ${estado.andamentos[id]} de ${EXERCICIO[id].ex.andamento.alvo} bpm`);

    const atrasados = Object.entries(estado.prazos)
      .filter(([chave, iso]) => diasAte(iso) < 0 && (chave[0] === "e" ? EXERCICIO[chave.slice(2)] && !feito(chave.slice(2)) : RAIZ[chave.slice(2)] && !progressoRaiz(RAIZ[chave.slice(2)]).completa))
      .map(([chave, iso]) => {
        const id = chave.slice(2);
        const titulo = chave[0] === "e" ? EXERCICIO[id].ex.titulo : `Pilar ${RAIZ[id].titulo}`;
        return `• ${titulo} (era ${deISO(iso).toLocaleDateString("pt-BR")})`;
      });

    const anotacoes = sessoes.filter(x => x.notas).slice(-3)
      .map(x => `• ${dm(deISO(x.data))}: ${x.notas.replace(/\s+/g, " ").slice(0, 200)}`);

    const totalFeitos = Object.keys(estado.feitos).filter(id => EXERCICIO[id]).length;
    const pctTotal = TOTAL_EXERCICIOS ? Math.round((totalFeitos / TOTAL_EXERCICIOS) * 100) : 0;

    const l = [];
    l.push("🎷 *Relatório semanal · Naipe*");
    l.push(`*Aluno:* ${estado.nome || "(sem nome)"}`);
    l.push(`*Período:* ${dm(inicio)} a ${dm(hoje)}`);
    l.push("");
    l.push(`⏱ *Prática:* ${formatarMinutos(minutos)} de ${formatarMinutos(estado.metaSemanal)} (${pctMeta}% da meta)`);
    l.push(`📅 *Dias praticados:* ${dias} de 7 · sequência atual de ${calcularSequencia(minutosPorDia())} dia(s)`);
    if (media) l.push(`⭐ *Avaliação média:* ${AVALIACOES[media - 1]}`);
    if (Object.keys(porRaiz).length) {
      l.push("", "*Tempo por pilar:*");
      Object.entries(porRaiz).sort((a, b) => b[1] - a[1]).forEach(([n, m]) => l.push(`• ${n}: ${formatarMinutos(m)}`));
    }
    if (concluidos.length) l.push("", "✅ *Concluídos na semana:*", ...concluidos);
    if (andamentos.length) l.push("", "🎚 *Andamentos (atual de alvo):*", ...andamentos);
    if (atrasados.length) l.push("", "📅 *Prazos para remarcar:*", ...atrasados);
    const ferr = window.NaipeProgresso ? window.NaipeProgresso.linhasRelatorio() : [];
    if (ferr.length) l.push("", "🎯 *Ferramentas de prática (7 dias):*", ...ferr);
    if (anotacoes.length) l.push("", "💬 *Anotações:*", ...anotacoes);
    l.push("", `📈 *Percurso:* ${totalFeitos} de ${TOTAL_EXERCICIOS} exercícios (${pctTotal}%)`);
    if (!sessoes.length) l.push("", "Não registrei prática nesta semana.");
    return l.join("\n");
  }

  $("#btn-relatorio").addEventListener("click", async () => {
    if (!estado.nome) {
      avisar("Coloque seu nome em Ajustes antes de enviar.");
      location.hash = "#/ajustes";
      return;
    }
    const numero = String(PROFESSOR.whatsapp || "").replace(/\D/g, "");
    const url = `https://wa.me/${numero}?text=${encodeURIComponent(montarRelatorio())}`;
    window.open(url, "_blank", "noopener");
  });

  // ---------- Afinador ----------

  const NOTAS = ["Dó", "Dó♯", "Ré", "Mi♭", "Mi", "Fá", "Fá♯", "Sol", "Sol♯", "Lá", "Si♭", "Si"];
  const afin = { ctx: null, stream: null, an: null, buf: null, raf: 0, ligado: false, suave: null };
  const dlgAf = $("#dlg-afinador");

  function detectarFrequencia(buf, sr) {
    let rms = 0;
    for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
    rms = Math.sqrt(rms / buf.length);
    if (rms < 0.012) return -1;
    let r1 = 0, r2 = buf.length - 1;
    const lim = 0.2;
    for (let i = 0; i < buf.length / 2; i++) if (Math.abs(buf[i]) < lim) { r1 = i; break; }
    for (let i = 1; i < buf.length / 2; i++) if (Math.abs(buf[buf.length - i]) < lim) { r2 = buf.length - i; break; }
    const b = buf.slice(r1, r2), n = b.length;
    const c = new Float32Array(n);
    for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) c[i] += b[j] * b[j + i];
    let d = 0; while (d < n - 1 && c[d] > c[d + 1]) d++;
    let max = -1, pos = -1;
    for (let i = d; i < n; i++) if (c[i] > max) { max = c[i]; pos = i; }
    if (pos <= 0) return -1;
    const x1 = c[pos - 1], x2 = c[pos], x3 = c[pos + 1] || x2;
    const a = (x1 + x3 - 2 * x2) / 2, bb = (x3 - x1) / 2;
    const t0 = a ? pos - bb / (2 * a) : pos;
    return sr / t0;
  }

  function quadroAfinador() {
    if (!afin.ligado) return;
    afin.an.getFloatTimeDomainData(afin.buf);
    const f = detectarFrequencia(afin.buf, afin.ctx.sampleRate);
    const ref = Number($("#af-ref").value) || 440;
    if (f > 40 && f < 2000) {
      const midi = 69 + 12 * Math.log2(f / ref);
      afin.suave = afin.suave == null ? midi : afin.suave * 0.7 + midi * 0.3;
      const nota = Math.round(afin.suave);
      const cents = Math.round((afin.suave - nota) * 100);
      const desloc = { Mib: 9, Sib: 2 }[$("#af-sax").value] || 0;
      const escrita = nota + desloc;
      $("#af-nota").textContent = NOTAS[((escrita % 12) + 12) % 12];
      $("#af-oitava").textContent = "";
      $("#af-freq").textContent = `${f.toFixed(1)} Hz · som real ${NOTAS[((nota % 12) + 12) % 12]}`;
      $("#af-cents").textContent = cents > 0 ? `+${cents}` : String(cents);
      $("#af-agulha").style.transform = `rotate(${limitar(cents, -50, 50) * 0.9}deg)`;
      const ok = Math.abs(cents) <= 5, perto = !ok && Math.abs(cents) <= 15;
      dlgAf.classList.toggle("afinado", ok);
      const luz = $("#af-luz");
      luz.className = `af-luz ${ok ? "ok" : perto ? "perto" : "longe"}`;
      $("#af-seta").textContent = ok ? "✓" : cents < 0 ? "▲" : "▼";
      $("#af-dica").textContent = ok ? "Afinado!" : cents < 0 ? "Baixo: empurre a boquilha para dentro" : "Alto: puxe a boquilha um pouco para fora";
    }
    afin.raf = requestAnimationFrame(quadroAfinador);
  }

  async function ligarAfinador() {
    const aviso = $("#af-erro"); if (aviso) { aviso.hidden = true; aviso.innerHTML = ""; }
    const mostrarErro = err => {
      if (afin.stream) afin.stream.getTracks().forEach(t => t.stop());
      afin.stream = null;
      const caixa = $("#af-erro");
      if (caixa) { caixa.innerHTML = window.NaipeMic.htmlAviso(err); caixa.hidden = false; }
      else avisar(window.NaipeMic.mensagem(err).titulo);
      $("#af-dica").textContent = "";
    };
    // Cria o contexto ainda dentro do toque: no iPhone ele só pode começar a partir de um gesto.
    const Ctx = window.AudioContext || window.webkitAudioContext;
    let ctxGesto = null;
    try { ctxGesto = new Ctx(); ctxGesto.resume().catch(() => {}); } catch { /* cria depois */ }
    $("#af-dica").textContent = "Ligando o microfone…";
    try {
      afin.stream = await window.NaipeMic.abrir();
    } catch (err) { if (ctxGesto) ctxGesto.close().catch(() => {}); mostrarErro(err); return; }
    const st = afin.stream; // um minuto de afinador ligado conta como aquecimento
    setTimeout(() => { if (afin.stream === st && st.active) marcarPasso("aq"); }, 60000);
    try {
      const r = await window.NaipeMic.analisador(afin.stream, ctxGesto, 2048);
      if (r.ctx !== ctxGesto && ctxGesto) ctxGesto.close().catch(() => {});
      afin.ctx = r.ctx; afin.an = r.an;
    } catch (err) { if (ctxGesto) ctxGesto.close().catch(() => {}); mostrarErro(err); return; }
    afin.buf = new Float32Array(afin.an.fftSize);
    afin.ligado = true; afin.suave = null;
    $("#af-ligar").innerHTML = `${icone("stop")}Parar afinador`;
    $("#af-dica").textContent = "Toque uma nota longa";
    quadroAfinador();
  }

  function desligarAfinador() {
    afin.ligado = false;
    cancelAnimationFrame(afin.raf);
    if (afin.stream) afin.stream.getTracks().forEach(t => t.stop());
    if (afin.ctx) afin.ctx.close().catch(() => {});
    afin.stream = afin.ctx = null;
    dlgAf.classList.remove("afinado");
    $("#af-luz").className = "af-luz"; $("#af-seta").textContent = "";
    $("#af-ligar").innerHTML = `${icone("play")}Ligar o microfone`;
  }

  function abrirAfinador() {
    const av = $("#af-previa");
    if (av) av.hidden = !NA_PREVIA;
    $("#af-sax").value = estado.sax || "";
    if (!$("#af-sax").dataset.ligado) { $("#af-sax").dataset.ligado = "1"; $("#af-sax").addEventListener("change", ev => { estado.sax = ev.target.value; salvar(); }); }
    dlgAf.showModal();
  }
  $("#af-ligar").addEventListener("click", async () => {
    if (afin.ligado) return desligarAfinador();
    if (afin.ligando) return;
    afin.ligando = true; $("#af-ligar").disabled = true;
    try { await ligarAfinador(); } finally { afin.ligando = false; $("#af-ligar").disabled = false; }
  });
  $("#af-fechar").addEventListener("click", () => dlgAf.close());
  dlgAf.addEventListener("close", desligarAfinador);
  $("#btn-afinador-inicio").addEventListener("click", abrirAfinador);
  // Notas-alvo: abre o naipe rit já no painel, com o sax do aluno
  $("#btn-alvos-inicio").addEventListener("click", () => {
    if (window.NaipeBanda) window.NaipeBanda.abrir("🎯 Notas-alvo", new URLSearchParams({ notas: "1", sax: estado.sax || "" }), null);
  });
  $("#met-afinador").addEventListener("click", () => { pararMetronomo(); dlgMet.close(); abrirAfinador(); });

  // ---------- Busca única ----------

  const dlgBusca = $("#dlg-busca");
  let INDICE_BUSCA = null;
  function montarIndice() {
    const itens = [];
    for (const raiz of RAIZES) {
      itens.push({ tipo: "Pilar", t: raiz.titulo, sub: raiz.resumo || "", href: `#/raiz/${raiz.id}`, raiz });
      for (const ram of raiz.ramificacoes || []) {
        itens.push({ tipo: "Dica", t: ram.titulo, sub: raiz.titulo, href: `#/raiz/${raiz.id}`, raiz });
        for (const ex of ram.exercicios || []) itens.push({ tipo: "Exercício", t: ex.titulo, sub: `${raiz.titulo} · ${ram.titulo}`, href: `#/ex/${ex.id}`, raiz });
        for (const r of ram.referencias || []) { const u = urlReferencia(r); if (u) itens.push({ tipo: "Ouvir", t: r.titulo, sub: r.detalhe || raiz.titulo, href: u, externo: true, raiz }); }
      }
    }
    for (const k of Object.keys(LIVROS)) itens.push({ tipo: "Método", t: LIVROS[k].titulo, sub: LIVROS[k].autor || "Material de apoio", href: `#/metodo/${k}` });
    for (const i of INDICACOES) itens.push({ tipo: "Assunto", t: i.assunto, sub: `${LIVROS[i.livro].autor || LIVROS[i.livro].titulo} · ${i.onde}`, href: `#/metodo/${i.livro}`, raiz: RAMO[i.ramo]?.raiz });
    // Ferramentas (aba Ferramentas)
    [["Metrônomo", "Marcar o tempo do estudo", "#/ferramentas"], ["Afinador", "Afinação com o microfone", "#/ferramentas"],
     ["Notas longas", "Som, afinação e fôlego com o microfone", "#/notas-longas"], ["Escalas e arpejos", "Todas as tonalidades, com digitação", "#/frases/escalas"],
     ["Digitação do Sax", "As chaves de cada nota", "#/dedilhado"], ["Intervalos", "Ouvir, reconhecer e tocar intervalos", "#/intervalos"],
     ["Ouça · Cante · Toque", "Percepção: ouvir, cantar e tocar a frase", "#/ciclo"], ["Dinâmica", "Crescendo e diminuendo com o microfone", "#/dinamica"], ["Tirar de ouvido", "Descubra as notas da frase no sax", "#/tirar-de-ouvido"], ["Naipe Frases", "Frases e trechos para tocar junto, por nível", "#/frases"],
     ["Leitura à primeira vista", "Frases novas para ler", "#/frases/leitura"], ["Ritmo", "Leitura rítmica com o microfone", "#/frases/ritmo"],
     ["Fatiador", "Trecho em loop subindo o andamento", "#/fatiador"], ["Improviso guiado", "Desafios de improviso com a banda", "#/improviso"]
    ].forEach(([t, sub, href]) => itens.push({ tipo: "Ferramenta", t, sub, href }));
    for (const t of TOCAR) itens.push({ tipo: "Play-along", t: t.t, sub: t.g, href: urlPasta(t.id), externo: true, pago: true });
    for (const it of itens) it.chave = semAcento(`${it.t} ${it.sub} ${it.tipo}`);
    return itens;
  }
  function buscar(termo) {
    INDICE_BUSCA = INDICE_BUSCA || montarIndice();
    const q = semAcento(termo.trim());
    const alvo = $("#busca-lista");
    if (q.length < 2) { alvo.innerHTML = `<p class="vazio-mini">Digite pelo menos 2 letras: um exercício, uma música, um saxofonista, um assunto…</p>`; return; }
    const partes = q.split(/\s+/);
    const achados = INDICE_BUSCA.filter(it => partes.every(p => it.chave.includes(p)) && !(it.pago && temBloqueio()));
    const ordem = ["Ferramenta", "Exercício", "Pilar", "Dica", "Play-along", "Ouvir", "Assunto", "Método"];
    achados.sort((a, b) => ordem.indexOf(a.tipo) - ordem.indexOf(b.tipo) || (semAcento(a.t).startsWith(q) ? -1 : 0));
    alvo.innerHTML = achados.length ? achados.slice(0, 40).map(it => {
      const bloqueado = it.raiz && !liberada(it.raiz) && it.tipo !== "Pilar";
      return `<li><a class="busca-item" href="${escapar(it.href)}"${it.externo ? ' target="_blank" rel="noopener"' : ""} ${it.raiz ? `style="${corRaiz(it.raiz)}"` : ""}>
        <span class="busca-tipo">${escapar(it.tipo)}</span>
        <span class="busca-texto"><strong>${escapar(it.t)}</strong><small>${escapar(it.sub)}</small></span>
        ${icone(bloqueado ? "cadeado" : it.externo ? "externo" : "seta")}</a></li>`;
    }).join("") + (achados.length > 40 ? `<p class="vazio-mini">Mostrando 40 de ${achados.length}. Digite mais para refinar.</p>` : "")
      : `<p class="vazio-mini">Nada encontrado para “${escapar(termo.trim())}”.</p>`;
  }
  function abrirBusca() {
    dlgBusca.showModal();
    const inp = $("#busca-geral");
    inp.value = ""; buscar("");
    setTimeout(() => inp.focus(), 50);
  }
  $("#btn-busca").addEventListener("click", abrirBusca);

  // Como usar o Naipe
  const dlgAjuda = $("#dlg-ajuda");
  document.addEventListener("click", ev => { if (ev.target.closest("[data-abrir-ajuda]")) dlgAjuda.showModal(); });
  $("#ajuda-fechar").addEventListener("click", () => dlgAjuda.close());
  $("#ajuda-ok").addEventListener("click", () => dlgAjuda.close());
  $("#busca-geral").addEventListener("input", ev => buscar(ev.target.value));
  $("#busca-fechar").addEventListener("click", () => dlgBusca.close());
  $("#busca-lista").addEventListener("click", ev => { const a = ev.target.closest("a"); if (a && !a.target) dlgBusca.close(); });

  // ---------- Comemorações ----------

  const reduzMovimento = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let confeteTimer = null;

  function celebrar(titulo, sub, ic = "trofeu", proximo = null) {
    const el = $("#comemora");
    const ir = $("#comemora-ir");
    ir.hidden = !proximo;
    if (proximo) { ir.textContent = proximo.rotulo; ir.dataset.href = proximo.href; }
    $("#comemora-ic").innerHTML = icone(ic);
    $("#comemora-titulo").textContent = titulo;
    $("#comemora-sub").textContent = sub || "";
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add("visivel"));
    if (!reduzMovimento()) soltarConfete();
    clearTimeout(confeteTimer);
    // com um próximo passo, a janela espera o aluno escolher
    confeteTimer = proximo ? 0 : setTimeout(fecharComemoracao, 4200);
  }

  function fecharComemoracao() {
    const el = $("#comemora");
    el.classList.remove("visivel");
    setTimeout(() => { el.hidden = true; }, 250);
  }
  $("#comemora-ok").addEventListener("click", fecharComemoracao);
  $("#comemora-ir").addEventListener("click", ev => { const h = ev.currentTarget.dataset.href; fecharComemoracao(); if (h) location.hash = h; });
  $("#comemora").addEventListener("click", ev => { if (ev.target.id === "comemora" || ev.target.id === "confete") fecharComemoracao(); });

  function soltarConfete() {
    const cv = $("#confete"), ctx = cv.getContext && cv.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    ctx.scale(dpr, dpr);
    const cores = ["#d4a24c", "#f2d48a", "#5b8def", "#ee8a45", "#3fbf8f", "#a678f0", "#ef5f8a"];
    const pedacos = Array.from({ length: 90 }, () => ({
      x: innerWidth / 2 + (Math.random() - .5) * 60, y: innerHeight * .42,
      vx: (Math.random() - .5) * 9, vy: -Math.random() * 9 - 4,
      r: Math.random() * Math.PI, vr: (Math.random() - .5) * .3,
      w: 6 + Math.random() * 6, h: 3 + Math.random() * 4, c: cores[(Math.random() * cores.length) | 0]
    }));
    const inicio = performance.now();
    (function quadro(t) {
      const dt = Math.min(2, (t - (quadro.u || t)) / 16); quadro.u = t;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of pedacos) {
        p.vy += .28 * dt; p.vx *= .99; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      }
      if (t - inicio < 2400) requestAnimationFrame(quadro); else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })(inicio);
  }

  // Meta do dia: a meta semanal dividida por 7, ou a meta separada de dias úteis e fim de semana.
  const ehFimDeSemana = d => d.getDay() === 0 || d.getDay() === 6;
  function metaDoDia(d = new Date()) {
    const m = estado.metaDias;
    if (m && (m.util || m.fds)) return ehFimDeSemana(d) ? (m.fds || 0) : (m.util || 0);
    return Math.max(5, Math.round(estado.metaSemanal / 7));
  }

  function resumoMetas() {
    const mapa = minutosPorDia();
    const inicioSemana = segunda(new Date());
    let semana = 0;
    for (let i = 0; i < 7; i++) { const d = new Date(inicioSemana); d.setDate(d.getDate() + i); semana += mapa[dataISO(d)] || 0; }
    return { semana, hoje: mapa[hojeISO()] || 0, sequencia: calcularSequencia(mapa) };
  }

  function comemorarPratica(antes) {
    const depois = resumoMetas();
    const metaDia = metaDoDia();
    if (antes.semana < estado.metaSemanal && depois.semana >= estado.metaSemanal)
      return celebrar("Meta da semana batida!", `${depois.semana} minutos de estudo nesta semana.`, "alvo");
    const marcos = [3, 7, 14, 21, 30, 60, 100];
    if (depois.sequencia > antes.sequencia && marcos.includes(depois.sequencia))
      return celebrar(`${depois.sequencia} dias seguidos!`, "Constância é o que faz o som crescer.", "fogo");
    if (metaDia && antes.hoje < metaDia && depois.hoje >= metaDia)
      return celebrar("Meta do dia cumprida", `${depois.hoje} minutos hoje. Até amanhã!`, "check");
    return false;
  }

  // ---------- Boas-vindas (primeira abertura) ----------

  const dlgBV = $("#dlg-boas-vindas");
  const bv = { passo: 1, sax: "", meta: 150 };
  function mostrarPassoBV() {
    dlgBV.querySelectorAll("[data-passo]").forEach(sec => { sec.hidden = Number(sec.dataset.passo) !== bv.passo; });
    dlgBV.querySelectorAll(".bv-pontos span").forEach((p, i) => p.classList.toggle("ativo", i < bv.passo));
  }
  function abrirBoasVindas() {
    bv.passo = 1; $("#bv-nome").value = estado.nome || "";
    if (estado.boasVindas) { bv.sax = estado.sax || ""; bv.meta = estado.metaSemanal || 150; }
    mostrarPassoBV();
    if (!dlgBV.open) dlgBV.showModal();
  }
  function concluirBoasVindas(irEscuta) {
    const nome = $("#bv-nome").value.trim();
    if (nome) estado.nome = nome;
    estado.sax = bv.sax;
    estado.metaSemanal = bv.meta;
    estado.boasVindas = true;
    salvar();
    dlgBV.close();
    if (irEscuta) location.hash = "#/raiz/escuta"; else renderTela();
  }
  dlgBV.addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (!b) return;
    if (b.dataset.bvSax !== undefined) { bv.sax = b.dataset.bvSax; bv.passo = 3; mostrarPassoBV(); }
    else if (b.dataset.bvMeta) { bv.meta = Number(b.dataset.bvMeta); dlgBV.querySelectorAll("[data-bv-meta]").forEach(x => x.classList.toggle("ativo", x === b)); }
    else if (b.hasAttribute("data-bv-prox")) { bv.passo = Math.min(4, bv.passo + 1); mostrarPassoBV(); }
    else if (b.hasAttribute("data-bv-voltar")) { bv.passo = Math.max(1, bv.passo - 1); mostrarPassoBV(); }
    else if (b.hasAttribute("data-bv-fim")) concluirBoasVindas(true);
    else if (b.hasAttribute("data-bv-pular")) concluirBoasVindas(false);
  });
  dlgBV.addEventListener("cancel", ev => { ev.preventDefault(); concluirBoasVindas(false); });
  // Ajustes: rever a tela de boas-vindas (a mesma que o aluno vê na primeira vez)
  document.addEventListener("click", ev => { if (ev.target.closest("[data-abrir-bv]")) abrirBoasVindas(); });

  // ---------- Inicialização ----------

  hidratarIcones();
  renderRadio();
  // ---------- Beta fechado ----------
  // Com acesso.beta ligado (conteudo.js), o app só abre com um dos códigos do beta.
  const BETA = !!(CMA.acesso && CMA.acesso.beta);
  function portaoBeta(depois) {
    if (!BETA || estado.betaOk) return depois();
    const d = document.createElement("dialog");
    d.className = "dlg-beta";
    d.innerHTML = `<form class="beta-form" method="dialog">
      <span class="marca beta-marca" aria-label="naipe">naipe</span>
      <h2>Beta fechado</h2>
      <p class="mudo">O Naipe está em teste com um grupo pequeno de saxofonistas. Digite o código que você recebeu do professor.</p>
      <input type="text" id="beta-codigo" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="BETA-XXXXX" aria-label="Código do beta">
      <p class="beta-erro" id="beta-erro" role="alert"></p>
      <button class="btn primario largo" type="submit">Entrar</button>
      <a class="link-acao" id="beta-pedir" target="_blank" rel="noopener">Quero participar do beta</a>
    </form>`;
    document.body.appendChild(d);
    const prof = CMA.professor || {}, num = String(prof.whatsapp || "").replace(/\D/g, "");
    d.querySelector("#beta-pedir").href = `https://wa.me/${num}?text=${encodeURIComponent("Olá! Quero participar do beta do Naipe.")}`;
    d.addEventListener("cancel", ev => ev.preventDefault()); // não fecha sem código
    d.querySelector("form").addEventListener("submit", async ev => {
      ev.preventDefault();
      const codigo = d.querySelector("#beta-codigo").value.trim().toUpperCase().replace(/\s+/g, "");
      const erro = d.querySelector("#beta-erro");
      if (!codigo) { erro.textContent = "Digite o código."; return; }
      let impr;
      try { impr = await impressao(codigo); } catch { erro.textContent = "Não foi possível conferir o código neste navegador."; return; }
      const validos = [...(CMA.acesso.codigosBeta || []), ...(CMA.acesso.codigos || []), ...(CMA.acesso.codigosApp || [])];
      if (!validos.includes(impr)) { erro.textContent = "Código não reconhecido. Confira com o professor."; return; }
      estado.betaOk = true; estado.desbloqueado = true;
      salvar(); d.close(); d.remove(); renderTela(); depois();
    });
    d.showModal();
  }

  // ---------- Enviar feedback (WhatsApp do professor) ----------
  function enviarFeedback() {
    const prof = CMA.professor || {}, num = String(prof.whatsapp || "").replace(/\D/g, "");
    const tela = { inicio: "Início (Treino do dia)", trilha: "Teoria", estudo: "Estudo", raizes: "Pilares", raiz: "Pilar", ex: "Exercício", tocar: "Tocar junto", metodos: "Métodos", metodo: "Método", diario: "Diário", ajustes: "Ajustes" }[rotaAtual.tela] || rotaAtual.tela || "";
    const ua = navigator.userAgent, aparelho = /iPhone|iPad/.test(ua) ? "iPhone/iPad" : /Android/.test(ua) ? "Android" : /Mac/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : "outro";
    const instalado = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches ? "app instalado" : "navegador";
    const texto = `*Feedback do Naipe${BETA ? " (beta)" : ""}*\nTela: ${tela}${rotaAtual.id ? ` (${rotaAtual.id})` : ""}\nAparelho: ${aparelho}, ${instalado}\n${estado.nome ? `Nome: ${estado.nome}\n` : ""}\nMeu comentário: `;
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
  }
  document.addEventListener("click", ev => { if (ev.target.closest("[data-feedback]")) { ev.preventDefault(); enviarFeedback(); } });

  portaoBeta(() => { if (!estado.boasVindas && !estado.nome && !estado.sessoes.length) setTimeout(abrirBoasVindas, 400); });
  lerRota();
  mostrarTela();
  renderTela();

  // Link de teste: ?codigo=XXXX já libera o app (o código sai do endereço em seguida)
  (() => {
    try {
      const u = new URL(location.href);
      const cod = u.searchParams.get("codigo");
      if (!cod || !ACESSO) return;
      u.searchParams.delete("codigo");
      history.replaceState(null, "", u.pathname + u.search + u.hash);
      tentarCodigo(cod); // libera, ou passa do plano só app para o acompanhamento (nunca rebaixa)
    } catch {}
  })();
  renderTimer();

  // Atualiza o cronômetro e as datas ao voltar para o app
  // (telas "vivas" não são redesenhadas: a lição em andamento, o exercício com o gravador
  //  e as ferramentas com som ou modo gravação ficam exatamente como o aluno deixou)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    renderTimer();
    const viva = ["ex", "fatiador", "ciclo", "dedilhado", "frases", "notas-longas", "intervalos", "improviso", "dinamica", "tirar-de-ouvido"].includes(rotaAtual.tela) || (rotaAtual.tela === "trilha" && rotaAtual.id);
    if (!viva) renderTela();
  });

  // Ponte para o Treino do dia (treino.js): dados e funções do app que ele usa.
  window.NaipeApp = {
    estado: () => estado, salvar, hojeISO, icone, escapar, metaDoDia, avisar, confirmar,
    sequencia: () => calcularSequencia(minutosPorDia()),
    minutosSemana: () => resumoMetas().semana,
    metaSemana: () => estado.metaSemanal,
    atualizar: () => renderTela(),
    urlArquivo: id => urlSegura(urlArquivo(id)),
    andamentoAtual: exId => estado.andamentos[exId] || EXERCICIO[exId]?.ex.andamento?.inicial || 0,
    salvarAndamento: (exId, bpm) => salvarAndamento(exId, bpm),
    definirSax: sax => { estado.sax = sax; salvar(); },
    marcarAquecimento: () => marcarPasso("aq"),
    registrarPratica: (minutos, notas) => {
      const antes = resumoMetas();
      estado.sessoes.push({ id: novoId(), data: hojeISO(), minutos: Math.max(1, Math.round(minutos)), raizId: null, exercicioId: null, avaliacao: null, notas: notas || "" });
      salvar();
      if (!comemorarPratica(antes)) avisar(`${Math.round(minutos)} min registrados no Diário.`);
    },
  };

  // A trilha (trilha.js) registra no Diário o tempo das sessões do plano de estudos.
  window.NaipeRegistrarPratica = (minutos, avaliacao, notas) => {
    estado.sessoes.push({ id: novoId(), data: hojeISO(), minutos: Math.max(1, Math.round(minutos)), raizId: null, exercicioId: null, avaliacao: avaliacao || null, notas: notas || "" });
    salvar();
  };

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    const tinhaVersao = !!navigator.serviceWorker.controller;
    let recarregou = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!tinhaVersao || recarregou) return;
      recarregou = true;
      location.reload();
    });
    navigator.serviceWorker.register("sw.js").then(r => r.update && r.update()).catch(() => {});
  }
})();
