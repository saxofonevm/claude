// Service worker: permite usar o app offline.
// Estratégia "rede primeiro": com internet, sempre busca a versão nova do servidor
// (sem usar cópia velha do navegador); sem internet, usa a cópia salva.
const CACHE = "cma-v169";
// Os mp3 do Naipe Frases ficam num cache separado, que não é apagado a cada versão nova do app
const SONS = "naipe-frases-sons-v1";
const ARQUIVOS = [
  "./",
  "index.html",
  "styles.css",
  "app.js", "trilha.js", "repertorio.js", "mic.js", "treino.js", "conteudo/treinos.json", "materiais.js", "evolucao.js", "motor.js", "fatiador.js", "pauta.js", "ciclo.js", "conteudo/frases.json", "dedilhado.js", "dedilhado-tela.js", "conteudo/dedilhados.json", "frases.js", "escuta.js", "frases-gerador.js", "notas-longas.js", "intervalos.js", "improviso.js", "progresso.js", "dinamica.js", "ouvido.js",
  "icones.js",
  "conteudo.js",
  "metodos.js",
  "acervo.js",
  "manifest.webmanifest",
  "icons/icon.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable.png",
  "rit/index.html",
  "rit/css/style.css",
  "rit/js/music.js",
  "rit/js/alvos.js",
  "rit/js/audio.js",
  "rit/js/app.js",
  "rit/js/levadas.js",
  "rit/levadas/levadas.json",
  "rit/samples/drums.js"
];

self.addEventListener("install", ev => {
  ev.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", ev => {
  ev.waitUntil(
    caches.keys()
      .then(chaves => Promise.all(chaves.filter(k => k !== CACHE && k !== SONS).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", ev => {
  const req = ev.request;
  const url = new URL(req.url);
  const fonte = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (req.method !== "GET" || (url.origin !== location.origin && !fonte)) return;
  if (fonte) {
    ev.respondWith(caches.open(CACHE).then(async cache => {
      const salvo = await cache.match(req);
      if (salvo) return salvo;
      const resp = await fetch(req);
      if (resp.ok) cache.put(req, resp.clone());
      return resp;
    }));
    return;
  }
  // Sons do Naipe Frases (frases/sax/...mp3): não entram na instalação. Cada arquivo é guardado
  // na primeira vez que é tocado e, dali em diante, vem do aparelho (funciona sem internet).
  if (/\/frases\/sax\/.+\.mp3$/.test(url.pathname)) {
    ev.respondWith(caches.open(SONS).then(async cache => {
      const salvo = await cache.match(req);
      if (salvo) return salvo;
      const resp = await fetch(req);
      if (resp.ok) cache.put(req, resp.clone());
      return resp;
    }));
    return;
  }
  ev.respondWith(
    caches.open(CACHE).then(async cache => {
      try {
        const resp = await fetch(req, { cache: "no-cache" });
        if (resp.ok) cache.put(req, resp.clone());
        return resp;
      } catch {
        const salvo = await cache.match(req, { ignoreSearch: true });
        if (salvo) return salvo;
        throw new Error("offline");
      }
    })
  );
});
