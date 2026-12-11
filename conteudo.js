/*
 * Naipe · app de estudo de saxofone
 * CONTEÚDO DO APP — edite este arquivo para mudar o que os alunos veem.
 *
 * ✅ Conteúdo revisado com o professor, raiz por raiz, em 03/11/2026.
 *    Pendente: vídeo do professor sobre setup (raiz Escuta).
 *
 * Estrutura:
 *   RAIZ  → tem várias RAMIFICAÇÕES → cada uma tem EXERCÍCIOS e REFERÊNCIAS
 *
 * Regras importantes:
 *   - Cada "id" deve ser único e não deve mudar depois de publicado
 *     (é ele que guarda o progresso e os prazos do aluno).
 *   - Referência: { titulo, detalhe, busca } abre uma busca no YouTube;
 *                 { titulo, detalhe, url }   abre o link informado.
 *   - Exercício com "andamento": { inicial, alvo } mostra o metrônomo e o
 *     acompanhamento de BPM (estudo devagar, crescendo aos poucos).
 *   - "icone": um destes desenhos: escuta, ritmo, melodia, articulacao,
 *     dinamica, ornamentos.  "cor" é o tom da raiz e "cor2" a variação clara.
 *   - "curto": nome curto usado no diagrama das raízes.
 *   - "frase": frase de destaque da raiz. "porQue": explica por que ela importa.
 *   - "drive": links dos PDFs/pastas do Google Drive desta raiz.
 *     O arquivo precisa estar compartilhado como "Qualquer pessoa com o link".
 */
window.CMA = {
  // Professor que recebe o relatório semanal pelo WhatsApp.
  // whatsapp: só números, com país e DDD (ex.: "5511999998888").
  // Se ficar vazio, o WhatsApp abre e o aluno escolhe o contato.
  professor: { nome: "Tiago Veloso", whatsapp: "5527999704300" },

  // Endereço dos Termos de Uso, mostrado no aviso de "Meus materiais".
  // Vazio = o link ainda não leva a lugar nenhum (aparece "em breve").
  termosUso: "vendas/termos.html#arquivos",

  // Versão grátis x completa.
  // gratis: raízes abertas para todos. As outras pedem o código de acesso.
  // codigos: impressão digital (SHA-256) de cada código válido, nunca o código em si.
  //          Para criar um código novo, peça ao Claude ou gere o SHA-256 do código em MAIÚSCULAS.
  // paginaVendas: link da página de vendas. Vazio = o botão abre o WhatsApp do professor.
  // livre: true = acesso total para todos, sem código e sem ordem obrigatória (unidades e semanas abertas).
  //        Para voltar a cobrar, troque para false: os códigos abaixo continuam valendo.
  acesso: {
    livre: true,
    // beta: true = beta fechado. Ao abrir, o app pede um dos códigos do beta (um por pessoa).
    //       Para começar o beta: beta: true e livre: false. Para encerrar: beta: false.
    beta: false,
    // codigosBeta: impressão digital (SHA-256) dos 20 códigos do beta, nunca o código em si.
    codigosBeta: ["df3e0983768ab6f937226cb7c792b1f5cdbc3f5866c5ec65e0470c363baf3c0e", "08f771d20f843369ac6be2c8e9c7315f411e81fa7c170d34f0f9ecb27da5cc95", "7ca22b0c3c8f553b5960beb231630eab1f80977b8235f0bb7841266ed2ba1a64", "a363ffa838de99126e7a76afd8c279abfe4d92b033ee2c3b3360590d1e959732", "9d604560ac5c78e0a3bb779431acefc928bbeb97103190d0998572bf518ae190", "5e48a108e856f3ed5db4d66291dcd6fa0ad730f45d81ab3f5ab0e86f189f21dc", "8c4e7bb81e803ccb8899ab0ef05667104b18d64e8539b4cc856ac056ac9dab59", "8512f8c5e3b195c3bc7e97d2dbe4f9974417519b061e84be8b87c005f19ceeea", "fbc6c36c7c10796851d253ef17ef154a9b0b38ab870a2337a55b912ed949e4a6", "ed2ff18eb150717e83d98a6ecb18c81dce5f9be2f1fec235fa87a06a727b5a63", "aa71ae09c5e43b55e7762cf24b840d84582427eb53df5ab77cb273e6a8c31dca", "cfd597ff9162caae0ad56852c69294b24a4352c4712798d6350e27abcfc3b803", "6cf3993f6fa7a942e826ffe985647a703297c8b9e99cc35aa7d25d3675f91fb9", "b0bb7cac55ff7d99b3f8bf5055aa12200bfc90dac806d87c5eeeb8b06558bd60", "b0f4ea9f751eb9064f66f59ceee451d26dd1c8dc92db0fed8193eb0bb41b0ccc", "b2a8ab07efb86e914a531c674b87be652940e46cdbecc4ef72617121ef1acb03", "881ea1834f5ee093f63dbc1d3c89185ab6929da3dbf38a794f5b770369b8f7c7", "149ca0038d1ff1ab380a00fe166eb5ae1e3d04a03085ca2a5ce4e9d1f72a26ef", "d4776ead0f1ad1f044bb5699a06fc58b4d2142c33008bc87701ff1b0db474693", "485933732d2c140baf2b95174aa55638ba574e87f1219095627d26bf12f2e542"],
    gratis: ["escuta"],
    // codigos: plano COM acompanhamento (grupo ou mentoria): app completo + relatório para o professor.
    codigos: ["394eaaa12f8e1be16dbfaf1d373f3b5187ec2450c37b578fd5d9ccaa8490d428", "dc27a20c56efcee32b23c3b3d0110298c10f1ff2412ff50108f968022495160f", "7d654f52e6224d3ce4f0b54e5090b3f93478e0199034eb1ac203cf83aa72de41", "9d30d4b1245acf821f9fcdb8e99210d9d54ab96935f2c27867c4af414e2bc016"],
    // codigosApp: plano SÓ O APP: app completo, sem o relatório para o professor.
    codigosApp: ["3c462247f630bd96f545a88bb5172e1cf9597936f525c7bdb9cd983382b4832f", "248f4df1ab2691ac7ee3ea93ae748872c180f4a948c04f0c380bccdf55ec6972"],
    paginaVendas: ""
  },

  // Rádio de fundo (mini player acima das abas).
  // "streams": endereços diretos da transmissão (https).
  // "busca": se os endereços falharem, o app procura a estação no catálogo
  //          aberto radio-browser.info pelo nome ou pela etiqueta (tag).
  radio: [
    { id: "swiss-jazz", nome: "Radio Swiss Jazz", detalhe: "Jazz clássico 24h · Suíça",
      streams: ["https://stream.srg-ssr.ch/srgssr/rsj/mp3/128", "https://stream.srg-ssr.ch/srgssr/rsj/aac/96", "https://stream.srg-ssr.ch/m/rsj/mp3_128"], busca: { name: "Radio Swiss Jazz" } },
    { id: "tsf-jazz", nome: "TSF Jazz", detalhe: "Jazz de todas as épocas · Paris",
      streams: ["https://tsfjazz.ice.infomaniak.ch/tsfjazz-high.mp3", "https://tsfjazz.ice.infomaniak.ch/tsfjazz-high.aac"], busca: { name: "TSF Jazz" } },
    { id: "jazz24", nome: "Jazz24", detalhe: "Jazz tradicional e moderno · Seattle",
      streams: ["https://live.amperwave.net/direct/ppm-jazz24mp3-ibc1", "https://live.amperwave.net/direct/ppm-jazz24aac256-ibc1", "https://live.wostreaming.net/direct/ppm-jazz24aac-ibc1"], busca: { name: "Jazz24" } },
    { id: "bossa", nome: "Bossa nova", detalhe: "Bossa nova ao vivo",
      streams: [], busca: { tag: "bossa nova" } },
    { id: "mpb", nome: "Música brasileira", detalhe: "MPB e instrumental · Brasil",
      streams: [], busca: { tag: "mpb", countrycode: "BR" } }
  ],
  // Atalhos para ouvir fora do app.
  radioLinks: [
    { titulo: "Spotify · Saxophone Classics (jazz)", url: "https://open.spotify.com/playlist/37i9dQZF1DWZodX1hXiq9y" },
    { titulo: "Spotify · Chorinho brasileiro", url: "https://open.spotify.com/playlist/2n58z45c7cXhgwJ4a39tGD" },
    { titulo: "Spotify · Bossa Nova Classics", url: "https://open.spotify.com/playlist/37i9dQZF1DWWgccrbg3zbJ" },
    { titulo: "Spotify · Brasil instrumental", url: "https://open.spotify.com/playlist/2twI9fBJU9yQKK8WneIxKC" },
    { titulo: "YouTube · rádios de jazz ao vivo", url: "https://www.youtube.com/results?search_query=jazz+saxophone+radio+live&sp=EgJAAQ%253D%253D" }
  ],

  // Frases que aparecem na tela inicial (uma por dia).
  frases: [
    "Pouco todo dia vence muito de vez em quando.",
    "Estude com leveza: tensão não toca bem.",
    "Ouvir é o primeiro passo de qualquer grande músico.",
    "Devagar e limpo hoje, rápido e seguro amanhã.",
    "Toda frase difícil é feita de pedaços fáceis.",
    "Cante antes de tocar: se você consegue cantar, consegue tocar.",
    "Errar estudando é aprender. Errar sem perceber é repetir.",
    "Seu som é a sua assinatura. Cuide dele em cada nota longa.",
    "Música é emoção organizada no tempo.",
    "Constância transforma exercício em música."
  ],

  raizes: [
    // ───────────────────────────── 1. ESCUTA ─────────────────────────────
    {
      id: "escuta",
      titulo: "Escuta",
      icone: "escuta",
      curto: "Escuta",
      cor: "#5b8def",
      cor2: "#9dbcff",
      frase: "Quem aprende a ouvir, aprende a tocar.",
      porQue: "Ouça com atenção antes de tocar. Escolha uma gravação, cante a frase e só depois pegue o sax.",
      resumo: "Referências que inspiram: saxofonistas, estilos e setup.",
      descricao: "Tudo começa pelo ouvido. Antes de tocar, o aluno conhece a sonoridade que quer alcançar: ouve os grandes saxofonistas, compara timbres e entende como o setup (boquilha, palheta, abraçadeira) influencia o som.",
      drive: { pasta: null, arquivos: [] },
      ramificacoes: [
        {
          id: "escuta-saxofonistas",
          titulo: "Saxofonistas internacionais",
          descricao: "Ouvir com atenção: timbre, fraseado, respiração e intenção de cada músico.",
          referencias: [
            { titulo: "Charlie Parker", detalhe: "Sax alto · bebop", busca: "Charlie Parker Confirmation" },
            { titulo: "Cannonball Adderley", detalhe: "Sax alto · hard bop / soul jazz", busca: "Cannonball Adderley Autumn Leaves" },
            { titulo: "John Coltrane", detalhe: "Sax tenor e soprano", busca: "John Coltrane Blue Train" },
            { titulo: "Stan Getz", detalhe: "Sax tenor · bossa nova", busca: "Stan Getz Desafinado" },
            { titulo: "Sonny Rollins", detalhe: "Sax tenor", busca: "Sonny Rollins St. Thomas" },
            { titulo: "Michael Brecker", detalhe: "Sax tenor · jazz contemporâneo", busca: "Michael Brecker Naked Soul" }
          ],
          exercicios: [
            {
              id: "esc-01",
              titulo: "Diário de escuta",
              passos: [
                "Escolha um saxofonista da lista e ouça uma música inteira sem fazer mais nada",
                "Anote 3 características do som dele (ex.: brilhante, escuro, aerado, vibrato largo)",
                "Ouça de novo e anote onde ele respira e como começa as frases"
              ]
            },
            {
              id: "esc-02",
              titulo: "Comparar dois timbres",
              passos: [
                "Ouça a mesma música (ou o mesmo estilo) com dois saxofonistas diferentes",
                "Descreva a diferença de timbre, articulação e vibrato entre eles",
                "Escolha qual sonoridade você quer buscar e explique por quê"
              ]
            },
            {
              id: "esc-06",
              titulo: "Cantar junto com a gravação",
              passos: [
                "Escolha um trecho curto (4 a 8 compassos) de um solo ou melodia",
                "Ouça várias vezes e cante junto até acompanhar sem errar",
                "Cante sozinho, sem a gravação, imitando a respiração e a articulação"
              ]
            },
            {
              id: "esc-07",
              titulo: "Tirar de ouvido",
              passos: [
                "Use o mesmo trecho que você já canta",
                "No YouTube, reduza a velocidade para 0,75 (Configurações › Velocidade de reprodução)",
                "Encontre as notas no sax, frase por frase, e toque junto com a gravação",
                "Volte à velocidade normal quando conseguir tocar o trecho inteiro"
              ]
            }
          ]
        },
        {
          id: "escuta-brasil",
          titulo: "Sax brasileiro",
          descricao: "A nossa escola: do choro ao samba-jazz e ao frevo. Ouvir como o sax fala com sotaque brasileiro.",
          referencias: [
            { titulo: "Pixinguinha", detalhe: "Sax tenor · contracantos no choro (1946–1950)", busca: "Pixinguinha Benedito Lacerda Um a Zero" },
            { titulo: "K-Ximbinho", detalhe: "Sax e clarinete · choro", busca: "K-Ximbinho Sonoroso" },
            { titulo: "Zé Bodega", detalhe: "Sax tenor · gafieira", busca: "Zé Bodega sax tenor gafieira" },
            { titulo: "J. T. Meirelles", detalhe: "Sax tenor · samba-jazz (O Som, 1964)", busca: "Meirelles e os Copa 5 O Som" },
            { titulo: "Moacir Santos", detalhe: "Sax barítono e arranjos (Coisas, 1965)", busca: "Moacir Santos Coisas Nanã" },
            { titulo: "Victor Assis Brasil", detalhe: "Sax alto · jazz brasileiro (Desenhos, 1965)", busca: "Victor Assis Brasil Desenhos" },
            { titulo: "Paulo Moura", detalhe: "Sax alto e clarinete · choro e gafieira", busca: "Paulo Moura Tarde de Chuva" },
            { titulo: "Proveta (Nailor Azevedo)", detalhe: "Sax e clarinete · Banda Mantiqueira (Aldeia)", busca: "Banda Mantiqueira Aldeia" },
            { titulo: "Leo Gandelman", detalhe: "Sax · música instrumental brasileira", busca: "Leo Gandelman saxofone" },
            { titulo: "Carlos Malta", detalhe: "Saxes e flautas · Pife Muderno", busca: "Carlos Malta saxofone" },
            { titulo: "Spok", detalhe: "Sax alto · SpokFrevo Orquestra (Passo de Anjo)", busca: "SpokFrevo Orquestra Passo de Anjo" }
          ],
          exercicios: [
            {
              id: "esc-05",
              titulo: "Linha do tempo do sax brasileiro",
              passos: [
                "Ouça um saxofonista brasileiro por semana, seguindo a ordem da lista (do choro ao frevo)",
                "Anote o gênero, o sax que ele toca e o que mais chamou sua atenção no som",
                "Compare com um saxofonista internacional: o que muda no jeito de frasear?"
              ]
            }
          ]
        },
        {
          id: "escuta-estilos",
          titulo: "Estilos e gêneros",
          descricao: "Reconhecer como o sax se comporta em cada gênero musical.",
          referencias: [
            { titulo: "Choro", detalhe: "Pixinguinha e Benedito Lacerda", busca: "Pixinguinha Benedito Lacerda Um a Zero" },
            { titulo: "Bossa nova", detalhe: "Getz/Gilberto", busca: "Getz Gilberto Garota de Ipanema", material: [{ rotulo: "Partitura Sib", arquivo: "118kaOLxispa2HRJMNjqktCAo-UE1ocn3" }, { rotulo: "Playback", arquivo: "1De4jww6JSx2wlyukgsANOoCf68Jzj-Sn" }] },
            { titulo: "Swing / Big band", detalhe: "Count Basie Orchestra", busca: "Count Basie Orchestra Shiny Stockings" },
            { titulo: "Soul / Funk", detalhe: "Maceo Parker", busca: "Maceo Parker Pass the Peas" }
          ],
          exercicios: [
            {
              id: "esc-03",
              titulo: "Mapa de gêneros",
              passos: [
                "Ouça uma referência de cada gênero",
                "Para cada uma anote: andamento (lento/médio/rápido), papel do sax (melodia, contracanto, solo) e sensação",
                "Traga suas anotações para a próxima aula"
              ]
            }
          ]
        },
        {
          id: "escuta-setup",
          titulo: "Setup do saxofone",
          descricao: "Boquilha, palheta e abraçadeira: como cada escolha muda o som e qual setup é mais adequado para o seu momento.",
          referencias: [
            { titulo: "Boquilha de ebonite x metal", detalhe: "Diferença de timbre e projeção", busca: "boquilha saxofone ebonite vs metal comparação" },
            { titulo: "Dureza da palheta", detalhe: "Como escolher a numeração", busca: "como escolher palheta saxofone dureza" }
          ],
          exercicios: [
            {
              id: "esc-04",
              titulo: "Conhecer o meu setup",
              passos: [
                "Anote a marca e o modelo da sua boquilha, palheta (com a dureza) e abraçadeira",
                "Toque notas longas e grave 30 segundos do seu som",
                "Compare com as referências e converse com o professor sobre ajustes"
              ]
            }
          ]
        }
      ]
    },

    // ─────────────────────── 2. FIGURAS RÍTMICAS ────────────────────────
    {
      id: "ritmo",
      titulo: "Figuras Rítmicas",
      icone: "ritmo",
      curto: "Ritmo",
      cor: "#ee8a45",
      cor2: "#ffc08f",
      frase: "A nota certa no tempo errado ainda é a nota errada.",
      porQue: "Sinta o pulso no corpo antes de tocar. Bata o pé, conte em voz alta e só suba o andamento quando o ritmo estiver firme.",
      resumo: "Codificar as rítmicas dentro dos gêneros musicais.",
      descricao: "O aluno aprende a reconhecer, ler e reproduzir as figuras rítmicas típicas de cada gênero. O caminho é sempre: ouvir a referência → bater/cantar o ritmo → escrever (codificar) → tocar no sax.",
      drive: { pasta: null, arquivos: [] },
      ramificacoes: [
        {
          id: "ritmo-base",
          titulo: "Figuras e pulsação",
          descricao: "Semibreve, mínima, semínima, colcheia, semicolcheia e pausas, sempre com pulsação estável.",
          referencias: [],
          exercicios: [
            {
              id: "rit-01",
              titulo: "Subdivisão com metrônomo",
              andamento: { inicial: 60, alvo: 100 },
              passos: [
                "Com o metrônomo, bata palmas: 4 semínimas, 8 colcheias, 16 semicolcheias (um compasso cada)",
                "Repita tocando uma única nota no sax (ex.: Sol)",
                "Quando estiver estável, suba o andamento de 5 em 5 bpm"
              ],
              partituras: [{ src: "conteudo/partituras/rit-01.png", legenda: "Bata palmas primeiro; depois toque em Sol." }]
            },
            {
              id: "rit-02",
              titulo: "Pausas e contratempo",
              andamento: { inicial: 60, alvo: 92 },
              passos: [
                "Toque só nos contratempos (no 'e' de cada tempo) com o metrônomo marcando os tempos",
                "Alterne um compasso no tempo e um no contratempo",
                "Faça o mesmo com pausas de semicolcheia"
              ],
              partituras: [{ src: "conteudo/partituras/rit-02.png" }]
            }
          ]
        },
        {
          id: "ritmo-samba-choro",
          titulo: "Samba e choro",
          descricao: "Síncope brasileira e a divisão em semicolcheias característica do choro.",
          referencias: [
            { titulo: "Teleco-teco do tamborim", detalhe: "A levada que guia a síncope do samba", busca: "teleco-teco tamborim levada samba" },
            { titulo: "Jacob do Bandolim · Noites Cariocas", detalhe: "Divisão em semicolcheias do choro", busca: "Jacob do Bandolim Noites Cariocas" },
            { titulo: "Choro no sax", detalhe: "Pixinguinha · Um a Zero", busca: "Um a Zero Pixinguinha saxofone" }
          ],
          exercicios: [
            {
              id: "rit-03",
              titulo: "Codificar a síncope",
              andamento: { inicial: 60, alvo: 90 },
              passos: [
                "Ouça a referência e cante a levada do tamborim",
                "Escreva o ritmo no papel (semicolcheia – colcheia – semicolcheia)",
                "Toque o ritmo em uma nota e depois aplique na escala de Dó"
              ],
              partituras: [{ src: "conteudo/partituras/rit-03.png", legenda: "Semicolcheia, colcheia, semicolcheia: a síncope do samba e do choro." }]
            }
          ]
        },
        {
          id: "ritmo-baiao",
          titulo: "Baião e forró",
          descricao: "A célula do baião (colcheia pontuada + semicolcheia + colcheia).",
          referencias: [
            { titulo: "Luiz Gonzaga · Baião", detalhe: "A música que batizou o gênero (1946)", busca: "Luiz Gonzaga Baião 1946" },
            { titulo: "Luiz Gonzaga · Asa Branca", detalhe: "Levada de baião", busca: "Luiz Gonzaga Asa Branca" },
            { titulo: "Levada da zabumba", detalhe: "Ouvir e cantar a célula do baião", busca: "levada zabumba baião" }
          ],
          exercicios: [
            {
              id: "rit-04",
              titulo: "Célula do baião",
              andamento: { inicial: 70, alvo: 110 },
              passos: [
                "Cante a levada da zabumba junto com a referência",
                "Escreva a célula rítmica",
                "Toque a célula em notas repetidas e depois em arpejos simples"
              ],
              partituras: [{ src: "conteudo/partituras/rit-04.png" }]
            }
          ]
        },
        {
          id: "ritmo-frevo",
          titulo: "Frevo",
          descricao: "Compasso 2/4, andamento rápido, semicolcheias e síncopes com muita energia: o sax é protagonista no frevo de rua.",
          referencias: [
            { titulo: "Vassourinhas", detalhe: "O frevo de rua mais conhecido", busca: "Vassourinhas frevo orquestra" },
            { titulo: "SpokFrevo Orquestra · Passo de Anjo", detalhe: "Frevo com sax e improviso", busca: "SpokFrevo Orquestra Passo de Anjo" }
          ],
          exercicios: [
            {
              id: "rit-06",
              titulo: "Semicolcheias do frevo",
              andamento: { inicial: 70, alvo: 140 },
              passos: [
                "Ouça Vassourinhas e cante a levada da caixa junto com a gravação",
                "Escreva um compasso típico: semicolcheias com acentos nas síncopes",
                "Toque o ritmo numa nota só, depois na escala de Dó, mantendo o acento",
                "Suba o andamento aos poucos: o frevo pede leveza mesmo rápido"
              ],
              partituras: [{ src: "conteudo/partituras/rit-06.png", legenda: "Acento nas síncopes; as outras notas curtas e leves." }]
            }
          ]
        },
        {
          id: "ritmo-bossa",
          titulo: "Bossa nova",
          descricao: "Colcheias iguais (sem swing), a batida sincopada do violão e um fraseado leve e relaxado.",
          referencias: [
            { titulo: "João Gilberto · Chega de Saudade", detalhe: "A batida do violão que criou a bossa", busca: "João Gilberto Chega de Saudade 1959", material: [{ rotulo: "Partitura Sib", arquivo: "15dQRmmMBgMMpEtlY5edI7Trd3gYQltUB" }, { rotulo: "Playback", arquivo: "1r2lNFJ512Zex4ZxyfVelSreW04AYEgee" }] },
            { titulo: "Getz/Gilberto · Desafinado", detalhe: "O sax de Stan Getz na bossa nova", busca: "Getz Gilberto Desafinado", material: [{ rotulo: "Partitura Sib", arquivo: "1PzhtLA8HvyCVFtB8ZezyhWe5YrRjCHcJ" }, { rotulo: "Playback", arquivo: "1Lf0M--FdM4ENFpI91AdlJwLXDb65jO9r" }] }
          ],
          exercicios: [
            {
              id: "rit-07",
              titulo: "Batida da bossa nova",
              andamento: { inicial: 60, alvo: 120 },
              passos: [
                "Ouça João Gilberto e bata a batida: polegar no tempo, dedos nas síncopes",
                "Toque a escala de Fá maior em colcheias iguais, sem swingar",
                "Toque a melodia de uma bossa conhecida (ex.: Corcovado) com som leve e pouca dinâmica",
                "Grave e compare com Stan Getz: as colcheias estão iguais?"
              ],
              partituras: [{ src: "conteudo/partituras/rit-07.png", legenda: "Na bossa, as colcheias são iguais." }]
            }
          ]
        },
        {
          id: "ritmo-swing",
          titulo: "Swing e jazz",
          descricao: "Colcheias swingadas (sensação de tercina) e acentos nos contratempos.",
          referencias: [
            { titulo: "Count Basie · Jumpin' at the Woodside", detalhe: "Sentir a 'balança' das colcheias", busca: "Count Basie Jumpin at the Woodside" },
            { titulo: "Dexter Gordon · Cheese Cake", detalhe: "Colcheias swingadas no sax tenor", busca: "Dexter Gordon Cheese Cake" }
          ],
          exercicios: [
            {
              id: "rit-05",
              titulo: "Colcheias swingadas",
              andamento: { inicial: 80, alvo: 140 },
              passos: [
                "Fale 'du-ba du-ba' sobre o metrônomo nos tempos 2 e 4",
                "Toque a escala de Fá maior em colcheias swingadas",
                "Grave e compare com a referência"
              ],
              partituras: [{ src: "conteudo/partituras/rit-05.png", legenda: "No swing, cada par de colcheias soa como uma tercina: a primeira longa, a segunda curta." }]
            }
          ]
        }
      ]
    },

    // ─────────────────────── 3. ESTUDOS MELÓDICOS ───────────────────────
    {
      id: "melodia",
      titulo: "Estudos Melódicos",
      icone: "melodia",
      curto: "Melodia",
      cor: "#33bd8c",
      cor2: "#86e6c2",
      frase: "Devagar se vai longe: o andamento lento é onde o som nasce.",
      porQue: "Estude devagar: ouça, cante, fatie e toque. Deixe o metrônomo uns 20 bpm abaixo e suba aos poucos.",
      resumo: "Músicas, escalas, intervalos e arpejos, com leveza e devagar.",
      descricao: "O aluno entende a importância de estudar e aplicar o estudo melódico. Método: cantarolar a frase → fatiar em pedaços pequenos → tocar devagar → aumentar o andamento gradativamente até o alvo.",
      drive: { pasta: null, arquivos: [] },
      ramificacoes: [
        {
          id: "melodia-metodo",
          titulo: "Como estudar uma frase",
          descricao: "O jeito Naipe de estudar qualquer melodia.",
          referencias: [
            { titulo: "Stan Getz · Corcovado", detalhe: "Melodia cantável para cantarolar e fatiar", busca: "Stan Getz Corcovado", material: [{ rotulo: "Partitura Sib", arquivo: "1OmiRsZQCVZL6cAfb__oxtrVCnzwoCh2d" }, { rotulo: "Playback", arquivo: "1kq6Hq94CUYkftyFvYr31wP_ZNSAbeRfN" }] },
            { titulo: "Sonny Rollins · St. Thomas", detalhe: "Tema curto e fácil de memorizar", busca: "Sonny Rollins St. Thomas" }
          ],
          exercicios: [
            {
              id: "mel-01",
              titulo: "Cantarolar, fatiar e acelerar",
              andamento: { inicial: 50, alvo: 100 },
              passos: [
                "Cantarole a frase inteira até ela ficar na memória",
                "Fatie a frase em pedaços de 2 a 4 notas",
                "Toque cada pedaço bem devagar, sem erros, 3 vezes seguidas",
                "Junte os pedaços e suba o metrônomo de 4 em 4 bpm só quando estiver limpo"
              ],
              partituras: [{ src: "conteudo/partituras/mel-01.png", legenda: "Aprenda cada pedaço devagar, depois junte." }]
            },
            {
              id: "mel-10",
              titulo: "Como organizar a sua prática",
              passos: [
                "Toque todos os dias, se possível no mesmo horário. Pouco todo dia rende mais do que muito num dia só",
                "Em cada sessão, trabalhe um objetivo, no máximo dois. Se o foco é a língua, não pense no vibrato",
                "Comece pelo seu ponto mais fraco. Não espere o professor apontar",
                "Anote no Diário o que conseguiu e o que vem a seguir"
              ],
              secoes: [{"titulo": "Metas em vários prazos", "itens": ["Hoje", "Esta semana", "Próxima semana", "De 2 a 15 semanas", "De 1 a 5 anos", "De 5 a 10 anos"], "texto": "Escreva a sua meta para cada prazo. Ninguém pode fazer isso por você: cada saxofonista é único."}, {"titulo": "Paciência", "texto": "Quando você muda um hábito (embocadura, língua, respiração), o som pode piorar antes de melhorar. É normal. No palco, esqueça a técnica nova e toque: os ajustes chegam sozinhos com o tempo."}, {"titulo": "Hábitos que ajudam", "itens": ["Divida o tempo em blocos (3 horas? três blocos de 45 minutos) e descanse entre eles", "Técnica de manhã, a parte criativa no fim do dia", "Celular e TV longe, num lugar onde ninguém te ouve", "Uma vez por semana, alimente a arte sem tocar: um filme, um livro, uma caminhada"]}, {"titulo": "Uma rotina de 2 horas para o som", "itens": ["5 min · Respiração: lenta e depois rápida", "5 min · Só a boquilha: escalas e intervalos", "20 min · Harmônicos: ouça a nota antes e mexa a embocadura o mínimo possível", "15 min · Notas longas por intervalos, com crescendo, diminuendo e afinador", "15 min · Língua e expressão: ataques, bend, vibrato, pré-som", "20 min · Leitura à primeira vista", "40 min · Escalas, arpejos e intervalos com metrônomo (no jazz, nos tempos 2 e 4)"], "texto": "Não tem 2 horas? O Treino do dia do Naipe é uma versão de 20 minutos dessa mesma ideia."}],
              credito: "Inspirado em David Liebman, “Desenvolvendo uma sonoridade pessoal no saxofone” (Editora Souza Lima), cap. 9."
            }
          ]
        },
        {
          id: "melodia-escalas",
          titulo: "Escalas",
          descricao: "Escalas maiores e menores em toda a extensão do instrumento.",
          referencias: [
            { titulo: "Ciclo das quintas", detalhe: "A ordem das tonalidades", busca: "ciclo das quintas explicação" },
            { titulo: "Escalas menores", detalhe: "Natural, harmônica e melódica", busca: "escala menor natural harmônica melódica explicação" }
          ],
          exercicios: [
            {
              id: "mel-02",
              titulo: "Escalas maiores (Dó, Sol, Fá)",
              andamento: { inicial: 60, alvo: 120 },
              passos: [
                "Toque cada escala subindo e descendo em semínimas",
                "Depois em colcheias, mantendo o som igual em toda a extensão",
                "Suba o andamento aos poucos até o alvo"
              ],
              partituras: [{ src: "conteudo/partituras/mel-02.png", legenda: "Faça o mesmo em Sol e Fá maior." }]
            },
            {
              id: "mel-03",
              titulo: "Escalas em todas as tonalidades",
              andamento: { inicial: 60, alvo: 120 },
              passos: [
                "Siga o ciclo das quintas: Dó, Fá, Sib, Mib, Láb...",
                "Cante a escala antes de tocar",
                "Anote no diário quais tonalidades ainda estão difíceis"
              ],
              partituras: [{ src: "conteudo/partituras/mel-03.png", legenda: "Continue no ciclo das quintas: Lá♭, Ré♭, Sol♭, Si, Mi, Lá, Ré e Sol." }]
            },
            {
              id: "mel-07",
              titulo: "Escalas menores (natural, harmônica e melódica)",
              andamento: { inicial: 60, alvo: 120 },
              passos: [
                "Comece por Lá menor: toque a natural, depois a harmônica (7º grau elevado) e a melódica (6º e 7º graus elevados na subida)",
                "Cante cada uma antes de tocar e perceba a diferença de cor",
                "Repita em Mi menor e Ré menor, depois siga o ciclo das quintas"
              ],
              partituras: [{ src: "conteudo/partituras/mel-07.png", legenda: "Depois repita em Mi menor e Ré menor." }]
            },
            {
              id: "mel-08",
              titulo: "Escala cromática",
              andamento: { inicial: 60, alvo: 120 },
              passos: [
                "Toque a cromática da nota mais grave à mais aguda que você alcança, em semínimas",
                "Use os dedilhados cromáticos corretos (sem arrastar dedos) e mantenha o som igual",
                "Depois em colcheias e semicolcheias, subindo o andamento aos poucos"
              ],
              partituras: [{ src: "conteudo/partituras/mel-08.png", legenda: "Suba até a nota mais aguda que você alcança." }]
            },
            {
              id: "mel-09",
              titulo: "Qual escala para cada acorde",
              andamento: { inicial: 60, alvo: 120 },
              passos: [
                "Leia a cifra e descubra a família do acorde: maior, dominante (7), menor, meio-diminuto (ø) ou diminuto (°)",
                "Comece pela escala básica de cada família (a primeira tabela). As outras são cores para quando o acorde pede uma tensão: ♯11, ♭9, 7M…",
                "Toque cada escala a partir da tônica do acorde, subindo e descendo, até ouvir a cor dela",
                "Tudo aqui está em Dó: para outro acorde, mantenha o desenho de tons e semitons e comece na tônica dele. A cifra que você lê já é a do seu sax (o naipe rit mostra no seu tom)",
                "Improvise sobre o acorde no naipe rit usando só a escala escolhida"
              ],
              guia: { pdf: "pdf/naipe-escala-acorde.pdf", legenda: "T = tom · S = semitom · 1½ = tom e meio. Escalas e acordes a partir de Dó.", credito: "Baseado no Scale Syllabus de Jamey Aebersold, reescrito em português pelo Naipe.", grupos: [{"titulo": "As cinco famílias de acorde", "partitura": "conteudo/partituras/escalas-basicas.png", "linhas": [["C ou C7M", "Maior (jônio)", "T T S T T T S", "C D E F G A B", "C E G B D"], ["C7", "Dominante (mixolídio)", "T T S T T S T", "C D E F G A B♭", "C E G B♭ D"], ["Cm", "Menor (dórico)", "T S T T T S T", "C D E♭ F G A B♭", "C E♭ G B♭ D"], ["Cø (Cm7♭5)", "Meio-diminuta (lócrio)", "S T T S T T T", "C D♭ E♭ F G♭ A♭ B♭", "C E♭ G♭ B♭"], ["C°", "Diminuta (8 notas)", "T S T S T S T S", "C D E♭ F G♭ A♭ A B", "C E♭ G♭ A (B♭♭)"]]}, {"titulo": "Escolhas para o acorde maior", "partitura": "conteudo/partituras/escalas-maior.png", "linhas": [["C7M (ou C)", "Maior (sem dar peso à 4ª)", "T T S T T T S", "C D E F G A B", "C E G B D"], ["C7M(♯11)", "Lídio (maior com 4ª aumentada)", "T T T S T T S", "C D E F♯ G A B", "C E G B D"], ["C7M(♭6)", "Maior harmônica", "T T S T S 1½ S", "C D E F G A♭ B", "C E G B D"], ["C7M(♯5 ♯11)", "Lídio aumentado", "T T T T S T S", "C D E F♯ G♯ A B", "C E G♯ B D"], ["C", "Aumentada (simétrica)", "1½ S 1½ S 1½ S", "C D♯ E G A♭ B", "C E G B D"], ["C", "Escala blues", "1½ T S S 1½ T", "C E♭ F F♯ G B♭", "C E G B D"], ["C", "Pentatônica maior", "T T 1½ T 1½", "C D E G A", "C E G B D"]]}, {"titulo": "Escolhas para o acorde dominante (7)", "partitura": "conteudo/partituras/escalas-dominante.png", "linhas": [["C7", "Mixolídio", "T T S T T S T", "C D E F G A B♭", "C E G B♭ D"], ["C7(♯11)", "Lídio dominante", "T T T S T S T", "C D E F♯ G A B♭", "C E G B♭ D"], ["C7(♭13)", "Mixolídio ♭6 (“hindu”)", "T T S T S T T", "C D E F G A♭ B♭", "C E G B♭ D"], ["C7(♯5)", "Tons inteiros (6 notas)", "T T T T T T", "C D E F♯ G♯ B♭", "C E G♯ B♭ D"], ["C7(♭9)", "Diminuta, começando com semitom", "S T S T S T S T", "C D♭ E♭ E F♯ G A B♭", "C E G B♭ D♭"], ["C7(♯9)", "Diminuta tons inteiros (alterada)", "S T S T T T T", "C D♭ E♭ E F♯ G♯ B♭", "C E G♯ B♭ D♯"], ["C7", "Escala blues", "1½ T S S 1½ T", "C E♭ F F♯ G B♭", "C E G B♭ D"]]}, {"titulo": "Escolhas para o acorde menor", "partitura": "conteudo/partituras/escalas-menor.png", "linhas": [["Cm7", "Dórico", "T S T T T S T", "C D E♭ F G A B♭", "C E♭ G B♭ D F"], ["Cm(7M)", "Menor melódica (subindo)", "T S T T T T S", "C D E♭ F G A B", "C E♭ G B D F"], ["Cm", "Escala blues", "1½ T S S 1½ T", "C E♭ F F♯ G B♭", "C E♭ G B♭ D (F)"], ["Cm", "Pentatônica menor", "1½ T T 1½ T", "C E♭ F G B♭", "C E♭ G B♭ D (F)"], ["Cm(♭6 7M)", "Menor harmônica", "T S T T S 1½ S", "C D E♭ F G A♭ B", "C E♭ G B D (F)"], ["Cm", "Frígio", "S T T T S T T", "C D♭ E♭ F G A♭ B♭", "C E♭ G B♭"], ["Cm", "Frígio espanhol (8 notas)", "S T S S T S T T", "C D♭ E♭ E F G A♭ B♭", "C D♭ F G B♭"], ["Cm", "Diminuta, começando com tom", "T S T S T S T S", "C D E♭ F G♭ A♭ A B", "C E♭ G B (D F)"], ["Cm(♭6)", "Menor natural (eólio)", "T S T T S T T", "C D E♭ F G A♭ B♭", "C E♭ G B♭ D F"]]}, {"titulo": "Escolhas para o meio-diminuto e o diminuto", "partitura": "conteudo/partituras/escalas-meiodim.png", "linhas": [["Cø", "Lócrio", "S T T S T T T", "C D♭ E♭ F G♭ A♭ B♭", "C E♭ G♭ B♭"], ["Cø (com 9ª)", "Lócrio ♯2", "T S T S T T T", "C D E♭ F G♭ A♭ B♭", "C E♭ G♭ B♭ D"], ["C°", "Diminuta, começando com tom", "T S T S T S T S", "C D E♭ F G♭ A♭ A B", "C E♭ G♭ A (B♭♭)"]]}, {"titulo": "Dominante com 4ª suspensa", "partitura": "conteudo/partituras/escalas-sus.png", "linhas": [["C7sus4 (ou Gm/C)", "Mixolídio sem dar peso à 3ª", "T 1½ T T S T", "C D F G A B♭", "C F G B♭ D"]]}] }
            }
          ]
        },
        {
          id: "melodia-intervalos",
          titulo: "Intervalos",
          descricao: "Reconhecer e tocar intervalos com afinação e controle.",
          referencias: [
            { titulo: "Treino de ouvido: intervalos", detalhe: "Exercício online (musictheory.net)", url: "https://www.musictheory.net/exercises/ear-interval" },
            { titulo: "Intervalos com músicas conhecidas", detalhe: "Associe cada intervalo a uma melodia", busca: "intervalos musicais músicas para reconhecer" }
          ],
          exercicios: [
            {
              id: "mel-04",
              titulo: "Terças e quartas na escala",
              andamento: { inicial: 60, alvo: 110 },
              passos: [
                "Escala em terças: Dó-Mi, Ré-Fá, Mi-Sol...",
                "Escala em quartas: Dó-Fá, Ré-Sol, Mi-Lá...",
                "Cante cada intervalo antes de tocar"
              ],
              partituras: [{ src: "conteudo/partituras/mel-04.png" }]
            }
          ]
        },
        {
          id: "melodia-arpejos",
          titulo: "Arpejos",
          descricao: "Tríades e tétrades: a base da harmonia aplicada à melodia.",
          referencias: [
            { titulo: "John Coltrane · Giant Steps", detalhe: "Melodia construída com arpejos", busca: "John Coltrane Giant Steps" },
            { titulo: "Arpejos no sax", detalhe: "Tríades e tétrades explicadas", busca: "arpejos tríades tétrades saxofone" }
          ],
          exercicios: [
            {
              id: "mel-05",
              titulo: "Tríades maiores e menores",
              andamento: { inicial: 60, alvo: 110 },
              passos: [
                "Toque o arpejo de cada grau da escala (Dó-Mi-Sol, Ré-Fá-Lá...)",
                "Repita invertendo a direção (descendo)",
                "Depois faça com tétrades (Dó-Mi-Sol-Si)"
              ],
              partituras: [{ src: "conteudo/partituras/mel-05.png", legenda: "Continue até o 7º grau também nas tétrades." }]
            }
          ]
        },
        {
          id: "melodia-musicas",
          titulo: "Músicas",
          descricao: "Aplicar tudo em repertório real. Músicas sugeridas por nível: 1 (iniciante), 2 (intermediário) e 3 (avançado). Partituras no Drive.",
          referencias: [
            { titulo: "Asa Branca", detalhe: "Nível 1 · Luiz Gonzaga", busca: "Asa Branca saxofone", material: [{ rotulo: "Partitura Sib", arquivo: "1BRZy-1aQRPDuBeeVHN7pejZipkVC-Lf2" }, { rotulo: "Playback", arquivo: "1SKD20bakymx1--pF7YYfkaK6vInuP92W" }] },
            { titulo: "Carinhoso", detalhe: "Nível 1 · Pixinguinha", busca: "Carinhoso Pixinguinha saxofone", material: [{ rotulo: "Partitura Sib", arquivo: "1K__WeDD4WguEk5rs-VK9QrDNLXwxuEJ8" }] },
            { titulo: "Autumn Leaves", detalhe: "Nível 1 · Cannonball Adderley", busca: "Cannonball Adderley Autumn Leaves" },
            { titulo: "Corcovado", detalhe: "Nível 2 · Tom Jobim", busca: "Stan Getz Corcovado", material: [{ rotulo: "Partitura Sib", arquivo: "1OmiRsZQCVZL6cAfb__oxtrVCnzwoCh2d" }, { rotulo: "Playback", arquivo: "1kq6Hq94CUYkftyFvYr31wP_ZNSAbeRfN" }] },
            { titulo: "Wave", detalhe: "Nível 2 · Tom Jobim (veja o guia de estudo em Métodos)", busca: "Tom Jobim Wave", material: [{ rotulo: "Partitura Sib", arquivo: "1wqzwKiJMD6NI7mHhto7gkKraWy3XsJFw" }, { rotulo: "Partitura Mib", arquivo: "1WCWhRQ4zbmD6f0CIazvnId2R2ilvbbbP" }] },
            { titulo: "Blue Bossa", detalhe: "Nível 2 · Kenny Dorham", busca: "Joe Henderson Blue Bossa", material: [{ rotulo: "Partitura Sib", arquivo: "16hoieIMrSpXvatufeQOrhxikFud7ooXg" }, { rotulo: "Partitura Mib", arquivo: "1fkpMAeKdvrlyrzjnUEPFvaebt8wcYJX5" }] },
            { titulo: "Lamentos", detalhe: "Nível 2 · Pixinguinha", busca: "Lamentos Pixinguinha saxofone" },
            { titulo: "Tico-Tico no Fubá", detalhe: "Nível 3 · Zequinha de Abreu", busca: "Tico-Tico no Fubá saxofone" },
            { titulo: "Brasileirinho", detalhe: "Nível 3 · Waldir Azevedo", busca: "Brasileirinho saxofone" },
            { titulo: "Vassourinhas", detalhe: "Nível 3 · frevo", busca: "Vassourinhas frevo saxofone" }
          ],
          exercicios: [
            {
              id: "mel-06",
              titulo: "Música do mês",
              andamento: { inicial: 50, alvo: 100 },
              passos: [
                "Ouça a gravação de referência da música escolhida com o professor",
                "Aplique o método: cantarolar → fatiar → devagar → acelerar",
                "Grave a música inteira no andamento alvo"
              ]
            }
          ]
        }
      ]
    },

    // ───────────────────────── 4. ARTICULAÇÕES ──────────────────────────
    {
      id: "articulacao",
      titulo: "Articulações",
      icone: "articulacao",
      curto: "Articulação",
      cor: "#a379f0",
      cor2: "#d2bbff",
      frase: "Cada nota tem começo, meio e fim. Cuide dos três.",
      porQue: "Decida como cada nota começa e termina. Toque a mesma frase ligada e depois destacada e escute como o caráter muda.",
      resumo: "Conhecer e aplicar as articulações no momento certo.",
      descricao: "Articulação é a forma de começar, ligar e terminar as notas. O aluno aprende cada tipo e, principalmente, quando usar cada um de acordo com o estilo da música.",
      drive: { pasta: null, arquivos: [] },
      ramificacoes: [
        {
          id: "art-basicas",
          titulo: "Legato e staccato",
          descricao: "Notas ligadas (só o ar) e notas curtas e destacadas (língua).",
          referencias: [],
          exercicios: [
            {
              id: "art-01",
              titulo: "Legato x staccato na escala",
              andamento: { inicial: 60, alvo: 100 },
              passos: [
                "Escala de Dó toda em legato, ar contínuo",
                "A mesma escala toda em staccato, notas curtas e iguais",
                "Alterne: 2 ligadas + 2 destacadas"
              ],
              partituras: [{ src: "conteudo/partituras/art-01.png" }]
            }
          ]
        },
        {
          id: "art-acentos",
          titulo: "Acentos, tenuto e marcato",
          descricao: "Dar peso e duração diferentes a cada nota.",
          referencias: [],
          exercicios: [
            {
              id: "art-02",
              titulo: "Acento no tempo e no contratempo",
              andamento: { inicial: 60, alvo: 100 },
              passos: [
                "Colcheias em uma nota, acentuando o primeiro de cada tempo",
                "Agora acentue o contratempo",
                "Aplique tenuto (nota cheia) e marcato (forte e curta)"
              ],
              partituras: [{ src: "conteudo/partituras/art-02.png" }]
            }
          ]
        },
        {
          id: "art-jazz",
          titulo: "Jazz: língua no legato e ghost notes",
          descricao: "No swing a língua quase nunca para: ligamos do contratempo para o tempo (\"doo-dah\") e escondemos algumas notas (ghost notes) para a frase balançar.",
          referencias: [
            { titulo: "Cannonball Adderley · Work Song", detalhe: "Articulação de jazz clara e cheia de balanço", busca: "Cannonball Adderley Work Song" },
            { titulo: "Charlie Parker · Confirmation", detalhe: "Ghost notes e acentos nas notas agudas", busca: "Charlie Parker Confirmation" },
            { titulo: "Ghost notes no sax", detalhe: "Como fazer a nota fantasma", busca: "ghost notes saxophone lesson" }
          ],
          exercicios: [
            {
              id: "art-04",
              titulo: "Doo-dah: língua no legato",
              andamento: { inicial: 80, alvo: 160 },
              passos: [
                "Fale \"doo-dah doo-dah\" sobre o metrônomo nos tempos 2 e 4",
                "Toque a escala de Fá maior em colcheias swingadas: língua leve no contratempo, ligando para o tempo",
                "A língua toca a palheta de leve, sem cortar o ar",
                "Grave e compare com Cannonball Adderley"
              ],
              partituras: [{ src: "conteudo/partituras/t03-legato.png", legenda: "Língua leve na nota do contratempo, ligando para o tempo." }]
            },
            {
              id: "art-05",
              titulo: "Ghost notes",
              andamento: { inicial: 70, alvo: 140 },
              passos: [
                "Toque uma linha de colcheias e deixe a língua quase abafar uma nota (a nota é sentida, mas quase não soa)",
                "Comece escondendo a nota mais grave de cada grupo de três, como no bebop",
                "Combine: acento na nota aguda, ghost note na grave",
                "Aplique num tema de jazz que você já toca"
              ],
              partituras: [{ src: "conteudo/partituras/art-05.png", legenda: "Como no bebop: a nota grave de cada grupo quase some, a aguda leva o acento." }]
            },
            {
              id: "art-09",
              titulo: "Acentos e fantasmas em qualquer linha",
              andamento: { inicial: 70, alvo: 140 },
              passos: [
                "Escolha uma escala ou um padrão em colcheias",
                "Acentue notas em lugares diferentes a cada repetição: no tempo, no contratempo, nas notas agudas",
                "Entre os acentos, deixe algumas notas quase sumirem (fantasmas): língua bem leve e dinâmica bem baixa",
                "Grave e escute: o desenho dos acentos é que dá personalidade à frase"
              ],
              partituras: [{ src: "conteudo/partituras/art-09.png" }],
              credito: "Inspirado em David Liebman, “Desenvolvendo uma sonoridade pessoal no saxofone” (Editora Souza Lima), cap. 8."
            }
          ]
        },
        {
          id: "art-choro",
          titulo: "Choro e samba",
          descricao: "Notas destacadas, leves e precisas; ligaduras curtas que valorizam a síncope e os ornamentos.",
          referencias: [
            { titulo: "Paulo Moura · Tarde de Chuva", detalhe: "Articulação de choro no sax", busca: "Paulo Moura Tarde de Chuva" },
            { titulo: "Pixinguinha · Um a Zero", detalhe: "Staccato leve e contracantos", busca: "Pixinguinha Benedito Lacerda Um a Zero" }
          ],
          exercicios: [
            {
              id: "art-06",
              titulo: "Staccato leve do choro",
              andamento: { inicial: 60, alvo: 110 },
              passos: [
                "Toque a escala de Ré menor em semicolcheias, todas destacadas, curtas e leves",
                "Agora ligue de 2 em 2, começando a ligadura na nota da síncope",
                "Aplique num trecho de choro que você está estudando"
              ],
              partituras: [{ src: "conteudo/partituras/art-06.png", legenda: "Ré menor harmônica. Na segunda linha, a ligadura começa na 2ª semicolcheia de cada tempo (a nota da síncope)." }]
            }
          ]
        },
        {
          id: "art-frevo",
          titulo: "Frevo",
          descricao: "Ataques firmes, acentos fortes nas síncopes e staccato rápido com muita energia.",
          referencias: [
            { titulo: "Vassourinhas", detalhe: "Acentos e ataques do frevo de rua", busca: "Vassourinhas frevo orquestra" },
            { titulo: "SpokFrevo Orquestra · Passo de Anjo", detalhe: "Articulação dos saxes no frevo", busca: "SpokFrevo Orquestra Passo de Anjo" }
          ],
          exercicios: [
            {
              id: "art-07",
              titulo: "Ataque e acento do frevo",
              andamento: { inicial: 70, alvo: 140 },
              passos: [
                "Semicolcheias numa nota só, com acento forte nas síncopes",
                "Mantenha as notas não acentuadas curtas e leves, para o acento aparecer",
                "Leve para a escala de Dó e depois para um trecho de Vassourinhas"
              ],
              partituras: [{ src: "conteudo/partituras/art-07.png" }]
            }
          ]
        },
        {
          id: "art-bossa",
          titulo: "Bossa nova",
          descricao: "Legato macio, ataques suaves e quase sem acentos: a voz do sax imita o canto.",
          referencias: [
            { titulo: "Getz/Gilberto · Corcovado", detalhe: "O legato macio de Stan Getz", busca: "Getz Gilberto Corcovado", material: [{ rotulo: "Partitura Sib", arquivo: "1OmiRsZQCVZL6cAfb__oxtrVCnzwoCh2d" }, { rotulo: "Playback", arquivo: "1kq6Hq94CUYkftyFvYr31wP_ZNSAbeRfN" }] },
            { titulo: "João Gilberto · Chega de Saudade", detalhe: "O canto que o sax imita", busca: "João Gilberto Chega de Saudade 1959", material: [{ rotulo: "Partitura Sib", arquivo: "15dQRmmMBgMMpEtlY5edI7Trd3gYQltUB" }, { rotulo: "Playback", arquivo: "1r2lNFJ512Zex4ZxyfVelSreW04AYEgee" }] }
          ],
          exercicios: [
            {
              id: "art-08",
              titulo: "Legato cantado",
              andamento: { inicial: 60, alvo: 100 },
              passos: [
                "Cante a melodia de Corcovado e repare onde você respira",
                "Toque com legato longo, língua bem suave (\"du\") só onde for preciso",
                "Termine as notas sem cortar com a língua: o ar é que para",
                "Grave e compare com Stan Getz"
              ],
              partituras: [{ src: "conteudo/partituras/art-08.png", legenda: "Língua suave (“du”) só no começo de cada ligadura; respire na vírgula." }]
            }
          ]
        },
        {
          id: "art-estilos",
          titulo: "Mesma frase, vários estilos",
          descricao: "Juntar tudo: a mesma frase muda de caráter conforme a articulação de cada gênero.",
          referencias: [],
          exercicios: [
            {
              id: "art-03",
              titulo: "Mesma frase, três estilos",
              andamento: { inicial: 70, alvo: 120 },
              passos: [
                "Escolha uma frase curta de uma música",
                "Toque com articulação de jazz (ligando contratempo → tempo)",
                "Toque com articulação de choro e depois de bossa nova; grave e compare"
              ],
              partituras: [{ src: "conteudo/partituras/art-03.png", legenda: "A mesma frase com três articulações." }]
            }
          ]
        }
      ]
    },

    // ────────────────────────── 5. DINÂMICAS ────────────────────────────
    {
      id: "dinamica",
      titulo: "Dinâmicas",
      icone: "dinamica",
      curto: "Dinâmica",
      cor: "#27b3c4",
      cor2: "#8ae3ec",
      frase: "Dinâmica é a forma de a música respirar.",
      porQue: "Use o ar para contar a história da música. Procure a dinâmica que a melodia já pede e vá do piano ao forte com controle.",
      resumo: "Transmitir a emoção da música com as intensidades.",
      descricao: "Dinâmica é a variação de intensidade (do pianíssimo ao fortíssimo). O aluno aprende a controlar o som em todas as intensidades e aplica as dinâmicas nas músicas para transmitir a emoção que cada uma pede.",
      drive: { pasta: null, arquivos: [] },
      ramificacoes: [
        {
          id: "din-niveis",
          titulo: "Do pp ao ff",
          descricao: "pp, p, mp, mf, f, ff, mantendo afinação e qualidade do som.",
          referencias: [],
          exercicios: [
            {
              id: "din-01",
              titulo: "Notas longas em cada dinâmica",
              andamento: { inicial: 60, alvo: 60 },
              passos: [
                "Nota longa de 8 tempos em p, depois mf, depois f",
                "Confira a afinação em cada intensidade",
                "Repita em notas graves, médias e agudas"
              ],
              partituras: [{ src: "conteudo/partituras/din-01.png", legenda: "Confira a afinação no afinador em cada dinâmica." }]
            },
            {
              id: "din-04",
              titulo: "Notas longas com afinador",
              andamento: { inicial: 60, alvo: 60 },
              passos: [
                "Abra um app de afinador no celular e deixe na estante",
                "Toque uma nota longa em p, depois em mf, depois em f, olhando o ponteiro",
                "Atenção: no piano o sax tende a subir e no forte tende a baixar. Corrija com a embocadura e o ar, não com a boca apertada",
                "Repita em Sol, Ré grave, Dó médio e Ré agudo, e anote no diário onde a afinação foge"
              ],
              partituras: [{ src: "conteudo/partituras/din-04.png" }]
            },
            {
              id: "din-06",
              titulo: "Do ppp ao fff com a boquilha",
              andamento: { inicial: 60, alvo: 60 },
              passos: [
                "Nota longa: comece em ppp, cresça até fff e volte ao ppp, numa respiração só ou em duas",
                "Ao crescer, leve um pouco mais de boquilha para dentro da boca. Ao diminuir, traga para fora. É isso que segura a afinação",
                "Repare como o timbre muda conforme o lábio inferior cobre mais ou menos a palheta",
                "Confira no afinador no ppp, no fff e no meio do caminho"
              ],
              partituras: [{ src: "conteudo/partituras/din-06.png" }],
              credito: "Inspirado em David Liebman, “Desenvolvendo uma sonoridade pessoal no saxofone” (Editora Souza Lima), cap. 8."
            }
          ]
        },
        {
          id: "din-variacoes",
          titulo: "Crescendo e diminuendo",
          descricao: "Mudar a intensidade aos poucos, com controle do ar.",
          referencias: [
            { titulo: "Count Basie · Li'l Darlin'", detalhe: "Uma big band inteira tocando baixinho, com crescendos controlados", busca: "Count Basie Lil Darlin" }
          ],
          exercicios: [
            {
              id: "din-02",
              titulo: "Notas em 'garfo' < >",
              andamento: { inicial: 60, alvo: 60 },
              passos: [
                "Nota de 8 tempos: 4 tempos crescendo de p a f, 4 tempos diminuindo",
                "Mantenha a afinação estável durante toda a nota",
                "Faça a escala de Dó inteira assim"
              ],
              partituras: [{ src: "conteudo/partituras/din-02.png" }]
            },
            {
              id: "din-07",
              titulo: "Pré-som e pós-som",
              andamento: { inicial: 60, alvo: 60 },
              passos: [
                "Comece só com o ar passando, ainda sem nota (pré-som), e deixe a nota nascer aos poucos de dentro do ar",
                "Cresça até o mais forte que você consegue com som bonito",
                "Volte diminuindo até sobrar só o ar de novo (pós-som). Não corte a nota com a língua: o ar é que vai embora",
                "O timbre não muda do começo ao fim: só o volume"
              ],
              partituras: [{ src: "conteudo/partituras/din-07.png" }],
              credito: "Inspirado em David Liebman, “Desenvolvendo uma sonoridade pessoal no saxofone” (Editora Souza Lima), cap. 8."
            }
          ]
        },
        {
          id: "din-subitas",
          titulo: "Dinâmicas súbitas",
          descricao: "Mudanças de intensidade de uma vez: subito piano, fp (forte-piano) e sfz (sforzando). Muito usadas em big band, frevo e arranjos de sopro.",
          referencias: [
            { titulo: "fp, sfz e subito piano", detalhe: "O que cada sinal pede", busca: "forte piano sforzando subito piano explicação" },
            { titulo: "Vassourinhas", detalhe: "Ataques fortes e cortes súbitos dos sopros", busca: "Vassourinhas frevo orquestra" }
          ],
          exercicios: [
            {
              id: "din-05",
              titulo: "fp, sfz e subito p",
              andamento: { inicial: 60, alvo: 90 },
              passos: [
                "fp: ataque forte e caia para piano logo em seguida, segurando a nota por 4 tempos",
                "sfz: um acento forte e isolado no meio de uma frase em mf",
                "subito p: toque 2 compassos em f e passe direto para p, sem diminuendo",
                "Em todos, mantenha a afinação: confira no afinador"
              ],
              partituras: [{ src: "conteudo/partituras/din-05.png" }]
            }
          ]
        },
        {
          id: "din-emocao",
          titulo: "Dinâmica e emoção",
          descricao: "Aplicar as dinâmicas em uma música para contar uma história.",
          referencias: [
            { titulo: "John Coltrane · Naima", detalhe: "Observe como o som cresce e diminui", busca: "John Coltrane Naima" },
            { titulo: "Coleman Hawkins · Body and Soul", detalhe: "A balada clássica do sax tenor (1939)", busca: "Coleman Hawkins Body and Soul 1939", material: [{ rotulo: "Partitura Sib", arquivo: "1fcFNFC1orYFseOaCVW0LMDFy_OBJZ42b" }] },
            { titulo: "Ben Webster · Chelsea Bridge", detalhe: "Som sussurrado e dinâmica no limite do piano", busca: "Ben Webster Chelsea Bridge" },
            { titulo: "Carinhoso no sax", detalhe: "Pixinguinha: a dinâmica do choro-canção", busca: "Carinhoso Pixinguinha saxofone", material: [{ rotulo: "Partitura Sib", arquivo: "1K__WeDD4WguEk5rs-VK9QrDNLXwxuEJ8" }] }
          ],
          exercicios: [
            {
              id: "din-03",
              titulo: "Planejar a dinâmica de uma música",
              andamento: { inicial: 60, alvo: 72 },
              passos: [
                "Escolha uma balada e marque na partitura onde é p, mf e f",
                "Escreva qual emoção você quer transmitir em cada parte",
                "Grave e ouça: a emoção ficou clara?"
              ]
            }
          ]
        }
      ]
    },

    // ───────────────────────── 6. ORNAMENTOS ────────────────────────────
    {
      id: "ornamentos",
      titulo: "Ornamentos",
      icone: "ornamentos",
      curto: "Ornamentos",
      cor: "#ec5a7d",
      cor2: "#ffa3b8",
      frase: "O ornamento é o tempero: na medida certa, transforma a música.",
      porQue: "Enfeite com bom gosto. Ouça como os mestres usam cada ornamento e coloque poucos, no lugar certo.",
      resumo: "A cereja do bolo: os mais diversos ornamentos.",
      descricao: "Os ornamentos dão personalidade à interpretação. O aluno aprende cada ornamento, entende em que estilo ele aparece e o aplica com bom gosto nas músicas.",
      drive: { pasta: null, arquivos: [] },
      ramificacoes: [
        {
          id: "orn-vibrato",
          titulo: "Vibrato",
          descricao: "A ondulação do som feita com a mandíbula. É o ornamento mais importante do sax: dá vida às notas longas e muda conforme o estilo.",
          referencias: [
            { titulo: "Johnny Hodges · Passion Flower", detalhe: "Vibrato largo e expressivo", busca: "Johnny Hodges Passion Flower" },
            { titulo: "Stan Getz · Corcovado", detalhe: "Vibrato leve, no fim das notas", busca: "Stan Getz Corcovado", material: [{ rotulo: "Partitura Sib", arquivo: "1OmiRsZQCVZL6cAfb__oxtrVCnzwoCh2d" }, { rotulo: "Playback", arquivo: "1kq6Hq94CUYkftyFvYr31wP_ZNSAbeRfN" }] },
            { titulo: "Vibrato no sax", detalhe: "Como fazer com a mandíbula", busca: "vibrato saxofone mandíbula aula" }
          ],
          exercicios: [
            {
              id: "orn-05",
              titulo: "Vibrato medido",
              andamento: { inicial: 60, alvo: 80 },
              passos: [
                "Nota longa (Sol médio): ondule a mandíbula 2 vezes por tempo, devagar e igual",
                "Depois 3 por tempo (tercinas) e 4 por tempo (semicolcheias)",
                "A afinação deve ondular para baixo e voltar: confira no afinador",
                "Aplique numa balada: comece a nota reta e coloque o vibrato só no final"
              ],
              partituras: [{ src: "conteudo/partituras/orn-05.png", legenda: "Notas ligadas, sem língua: é a mandíbula que ondula o som." }]
            },
            {
              id: "orn-08",
              titulo: "As formas do vibrato",
              andamento: { inicial: 60, alvo: 80 },
              passos: [
                "Toque um Sol longo e procure o vibrato de cinco jeitos: pelo diafragma (o mais largo), pela garganta, pela mandíbula, pela língua (um “iê-iê” por dentro da boca) e pelos lábios (o mais sutil)",
                "Escolha um jeito e deixe as ondas iguais: mesma velocidade e mesma largura do começo ao fim da nota",
                "Vibrato progressivo: nota reta no começo, ondas lentas no meio e mais largas no final",
                "Vibrato terminal: a nota fica reta e o vibrato aparece só no fim, como nos cantores de balada",
                "Pense no vibrato como ondas de volume, não de afinação. E não use em todas as notas: é tempero"
              ],
              partituras: [{ src: "conteudo/partituras/orn-08.png", legenda: "“vib.” com a linha ondulada mostra onde entra o vibrato." }],
              credito: "Inspirado em David Liebman, “Desenvolvendo uma sonoridade pessoal no saxofone” (Editora Souza Lima), cap. 8."
            }
          ]
        },
        {
          id: "orn-classicos",
          titulo: "Apojatura, mordente e trinado",
          descricao: "Ornamentos tradicionais escritos na partitura.",
          referencias: [],
          exercicios: [
            {
              id: "orn-01",
              titulo: "Apojatura e mordente",
              andamento: { inicial: 60, alvo: 90 },
              passos: [
                "Toque a escala de Dó com uma apojatura (nota de cima) antes de cada nota",
                "Repita com mordente (nota principal – vizinha – principal)",
                "Aplique em uma frase de música"
              ],
              partituras: [{ src: "conteudo/partituras/orn-01.png" }]
            },
            {
              id: "orn-02",
              titulo: "Trinado",
              andamento: { inicial: 50, alvo: 90 },
              passos: [
                "Trinado lento entre Sol e Lá, contando as notas (4 por tempo)",
                "Acelere aos poucos mantendo as notas iguais",
                "Experimente trinados em outras notas e com as chaves de trinado"
              ],
              partituras: [{ src: "conteudo/partituras/orn-02.png" }]
            }
          ]
        },
        {
          id: "orn-grupeto",
          titulo: "Grupeto e floreios",
          descricao: "Contornar a nota principal (de cima e de baixo).",
          referencias: [],
          exercicios: [
            {
              id: "orn-03",
              titulo: "Grupeto na escala",
              andamento: { inicial: 50, alvo: 80 },
              passos: [
                "Para cada nota da escala: nota de cima – principal – nota de baixo – principal",
                "Toque bem devagar e com som igual",
                "Aplique em uma nota longa de uma balada"
              ],
              partituras: [{ src: "conteudo/partituras/orn-03.png" }]
            }
          ]
        },
        {
          id: "orn-choro",
          titulo: "Ornamentos do choro",
          descricao: "Apojaturas rápidas, bordaduras e floreios que dão o sotaque do choro. Aprenda ouvindo os mestres.",
          referencias: [
            { titulo: "Pixinguinha · Lamentos", detalhe: "Floreios e apojaturas no sax", busca: "Pixinguinha Lamentos" },
            { titulo: "Abel Ferreira · Chorando Baixinho", detalhe: "Ornamentos do choro no clarinete e no sax", busca: "Abel Ferreira Chorando Baixinho" },
            { titulo: "Paulo Moura · Tarde de Chuva", detalhe: "Ornamentos com elegância", busca: "Paulo Moura Tarde de Chuva" }
          ],
          exercicios: [
            {
              id: "orn-06",
              titulo: "Apojaturas e bordaduras do choro",
              andamento: { inicial: 50, alvo: 90 },
              passos: [
                "Ouça uma das referências e anote onde aparecem notas rápidas antes da nota principal",
                "Apojatura rápida: nota de cima ou de baixo, bem curta, caindo na nota principal no tempo",
                "Bordadura: principal – vizinha – principal, leve e rápida, sem pesar",
                "Aplique numa frase de choro que você já toca, sem exagerar"
              ],
              partituras: [{ src: "conteudo/partituras/orn-06.png" }]
            }
          ]
        },
        {
          id: "orn-popular",
          titulo: "Ornamentos do jazz e da música popular",
          descricao: "Bend, apojatura, fall, glissando, growl e subtone. (As ghost notes estão em Articulações.)",
          referencias: [
            { titulo: "Efeitos no sax", detalhe: "Bend, fall e apojatura", busca: "saxophone bend fall grace note lesson" },
            { titulo: "Ben Webster · My Romance", detalhe: "Subtone: o som soprado e aveludado", busca: "Ben Webster My Romance" },
            { titulo: "King Curtis · Soul Serenade", detalhe: "Growl e efeitos do R&B", busca: "King Curtis Soul Serenade" },
            { titulo: "Growl e subtone", detalhe: "Como fazer cada efeito", busca: "saxophone growl subtone lesson" }
          ],
          exercicios: [
            {
              id: "orn-04",
              titulo: "Bend, apojatura e fall",
              andamento: { inicial: 60, alvo: 90 },
              passos: [
                "Bend: o sinal em U vem antes da nota. Ataque a nota, deixe ela descer com a embocadura e volte para a afinação",
                "Apojatura: a notinha antes da nota principal é rápida, quase junto com ela; articule só a notinha e passe para a principal com o dedo",
                "Fall: termine a nota caindo; aplique cada efeito em uma frase de blues"
              ],
              partituras: [{ src: "conteudo/partituras/t04-enfeites.png" }]
            },
            {
              id: "orn-07",
              titulo: "Growl e subtone",
              andamento: { inicial: 60, alvo: 80 },
              passos: [
                "Subtone: nas notas graves, solte a embocadura, toque bem piano e deixe o ar aparecer no som",
                "Growl: cante ou rosne uma nota grave com a garganta enquanto toca",
                "Comece com notas longas, depois use em uma frase de blues ou balada",
                "Use com moderação: são temperos, não o prato principal"
              ],
              partituras: [{ src: "conteudo/partituras/orn-07.png", legenda: "Use com moderação: são temperos." }]
            },
            {
              id: "orn-09",
              titulo: "Bend e portamento",
              andamento: { inicial: 60, alvo: 90 },
              passos: [
                "Bend: sustente um Sol e relaxe a garganta, a mandíbula e os lábios até a nota descer o máximo possível. Volte para a afinação. Veja no afinador quanto ela desceu",
                "Faça o caminho contrário: um pouco mais de firmeza para a nota subir",
                "Portamento com os dedos: chegue na nota passando bem rápido pelas notas vizinhas, meio tom abaixo ou acima",
                "Agora de mais longe: de um tom, de uma terça menor e de uma terça maior, passando por todas as notas no meio, rápido e liso como um glissando curto",
                "Por fim, junte dedos, lábios e garganta no mesmo movimento"
              ],
              partituras: [{ src: "conteudo/partituras/orn-09.png", legenda: "As notas pequenas são as de passagem: rápidas, quase um deslize." }],
              credito: "Inspirado em David Liebman, “Desenvolvendo uma sonoridade pessoal no saxofone” (Editora Souza Lima), cap. 8."
            },
            {
              id: "orn-10",
              titulo: "Frulato e voz no sax",
              andamento: { inicial: 60, alvo: 80 },
              passos: [
                "Frulato: enquanto toca uma nota longa, role um “rrr” com a ponta da língua (ou faça como um gargarejo, no fundo da boca)",
                "Voz: cante a mesma nota que você toca. Depois cante uma nota diferente e ouça as duas juntas",
                "Experimente rosnar enquanto toca e compare com o growl",
                "Relaxe e deixe o corpo experimentar. Depois use como tempero em finais de frase"
              ],
              partituras: [{ src: "conteudo/partituras/orn-10.png" }],
              credito: "Inspirado em David Liebman, “Desenvolvendo uma sonoridade pessoal no saxofone” (Editora Souza Lima), cap. 8."
            }
          ]
        }
      ]
    }
  ]
};
