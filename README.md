# 🌸 Jogos da Manu

Joguinhos de navegador feitos em família, em português, para jogar no computador, no tablet ou no celular.

**Para jogar:** https://leandrooricchio.github.io/jogos-da-manu/

| Jogo | O que é |
| --- | --- |
| [❓ Quiz da Manu](quiz/) | Quiz com temas: adivinhar o filme ou desenho pelos emojis e o país pela bandeira (fácil e difícil). Dá para jogar com tempo ou sem pressa. |
| [⛄ Jogo da Velha da Manu](jogovelha/) | Jogo da velha com personagens de inverno, para 2 jogadores ou contra o computador. |
| [👗 Closet de Bonecas da Manu](bonecas/) | Escolher a boneca e vestir: cabelo, blusas, saias, vestidos, sapatos, acessórios e o lugar de fundo, com cores para escolher. Os looks ficam guardados numa galeria. |
| [🤔 Charadas da Manu](charadas/) | "O que é, o que é?": jogar sozinha escolhendo entre 4 respostas, ou ler as charadas em voz alta para desafiar alguém. Tem dica quando ficar difícil. |

## Como funciona

É tudo HTML, CSS e JavaScript puro: sem instalar nada e sem passo de build. Para jogar no computador, basta abrir o `index.html` de cada jogo no navegador (dois cliques no arquivo). Recordes e preferências ficam guardados no próprio navegador.

O site é publicado pelo GitHub Pages a partir da raiz da branch `main`. Depois de um `git push`, ele atualiza em cerca de 1 minuto.

## Quiz: adicionar perguntas e temas

- **Nova pergunta de filme:** copie uma linha em `quiz/temas/filmes-emoji.js` e troque os emojis, a resposta e as 3 opções erradas.
- **Novo país:** copie uma linha em `quiz/temas/bandeiras.js`. A bandeira é desenhada ali mesmo, em SVG. Use `nivel: 1` para países conhecidos (aparecem no fácil e no difícil) e `nivel: 2` para os que aparecem só no difícil. As opções erradas são escolhidas sozinhas, pelas cores da bandeira.
- **Novo tema:** crie um arquivo em `quiz/temas/` (o topo de `filmes-emoji.js` explica como) e adicione uma linha `<script>` em `quiz/index.html`, junto com as outras.

Cada rodada tem 10 perguntas, tiradas de um "baralho" embaralhado: uma pergunta só volta depois de pelo menos 3 rodadas.

## Closet de Bonecas da Manu: adicionar peças

Tudo é desenhado em SVG em `bonecas/desenhos.js`. Para uma peça nova, copie um item da lista certa (`BLUSAS`, `BAIXOS`, `VESTIDOS`, `SAPATOS`, `ACESSORIOS`, `CABELOS`, `LUGARES` ou `BONECAS`) e mude o id, o nome e o desenho. A peça aparece sozinha na aba dela.

## Charadas: adicionar charadas

Copie uma linha em `charadas/charadas-lista.js` e troque a charada, a resposta, o emoji, a dica e as 3 opções erradas (que não podem servir também como resposta). Use emojis antigos, que aparecem em qualquer tablet. Se uma opção errada não for resposta de outra charada, coloque o emoji dela em `EMOJIS_EXTRAS`.

## Adicionar um jogo novo

Crie uma pasta para ele com um `index.html` e coloque um link no `index.html` da raiz, que é a página inicial com todos os jogos.
