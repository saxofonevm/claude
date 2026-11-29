# Como cadastrar frases do Ouça · Cante · Toque

As frases ficam no arquivo **`conteudo/frases.json`**. Não precisa gravar áudio: o app toca cada frase com um **sax virtual**, no timbre do sax que o aluno escolheu (alto, tenor ou soprano) e em qualquer andamento, sem desafinar.

## Uma frase

```json
{
  "id": "f09",
  "titulo": "Nome que o aluno vê",
  "nivel": 1,
  "pilar": "melodia",
  "compasso": "4/4",
  "compassos": 2,
  "bpm": 80,
  "notas": "G4/8 A4/8 B4/8 C5/8 D5/4 G5/4 | F#5/8 E5/8 D5/8 C5/8 B4/2",
  "dica": "Uma frase curta que aparece embaixo do título."
}
```

| Campo | O que é |
|---|---|
| `id` | Código único (f09, f10…). Não mude depois de publicado. |
| `titulo` | O nome da frase. |
| `nivel` | `1` básico, `2` intermediário ou `3` avançado. O aluno escolhe o nível antes da frase. |
| `pilar` | `escuta`, `ritmo`, `melodia`, `articulacao`, `dinamica` ou `ornamentos`. |
| `compasso` | `2/4`, `3/4` ou `4/4`. |
| `compassos` | Quantos compassos a frase tem (de 1 a 4). |
| `bpm` | O andamento original. O aluno pode mudar. |
| `notas` | As notas, como explicado abaixo. |
| `dica` | Opcional. |

## Como escrever as notas

Cada nota é **nome + oitava + / + duração**, separadas por espaço. Escreva **como o saxofonista lê** (nota escrita). O app transpõe o som para o sax do aluno.

- **Nome:** `C D E F G A B` (Dó Ré Mi Fá Sol Lá Si), com `#` para sustenido ou `b` para bemol: `F#5`, `Bb4`.
- **Oitava:** o Dó do meio da pauta do sax (3º espaço) é `C5`. O Si♭ grave é `Bb3` e o Fá♯ agudo é `F#6`.
- **Duração:** `/1` semibreve, `/2` mínima, `/4` semínima, `/8` colcheia, `/16` semicolcheia. Um ponto no fim faz a nota pontuada: `D5/8.`
- **Pausa:** `p/4` (pausa de semínima), `p/2`, etc.
- **Barra:** `|` separa os compassos. Serve para o verificador conferir se cada compasso tem os tempos certos.

Exemplo: `G4/8 A4/8 B4/4 | C5/2` = Sol e Lá em colcheias, Si semínima, Dó mínima.

## Os níveis

- **1 · Básico:** semínimas, mínimas e colcheias; graus conjuntos; Dó, Sol e Fá; região média do sax.
- **2 · Intermediário:** pontuadas, síncopes, saltos de terça e quinta, cromatismo simples, tons com até 3 acidentes.
- **3 · Avançado:** semicolcheias, arpejos rápidos, bebop, notas envolvendo a nota-alvo, regiões grave e aguda.

## Antes de publicar

```bash
node ferramentas/verificar-frases.js
```

Ele avisa de nota escrita errada, compasso com tempos a mais ou a menos, nota fora da extensão do sax e pilar que não existe.

Se preferir, me mande a frase em partitura ou por áudio que eu escrevo no arquivo.
