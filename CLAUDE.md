# Jogos da Manu

Browser games made with and for a child (around 8 years old). The child picks the themes and plays them, mostly on a tablet. The repo is **public** and is served by GitHub Pages from the root of `main` (https://leandrooricchio.github.io/jogos-da-manu/).

## Rules

- **Everything the player sees is in Brazilian Portuguese**, and so are code names and comments (`jogo`, `pergunta`, `mostrarResultado`...). Keep to that.
- **Plain HTML, CSS and JS with classic `<script>` tags.** No modules, no bundler, no npm dependencies, no fetch of local files: every game must work when `index.html` is opened directly (file://) and on GitHub Pages. Use relative paths only.
- **The tablet's browser is old.** A game once broke there because of `?.`. JavaScript must parse as **ES2017**:
  - Don't use `?.`, `??`, `catch {}` without a binding, object spread `{ ...x }`, `flatMap`/`flat`, `replaceAll`, `.at()`, or class fields.
  - Array spread, arrow functions, template strings, `const`/`let`, `Map`/`Set` and `async`/`await` are fine.
  - In CSS, don't use `inset`, and put a plain fallback before `clamp()`, `min()` or `max()` (e.g. `font-size: 5rem; font-size: clamp(...)`).
  - Before committing, check with acorn: `acorn.parse(code, { ecmaVersion: 2017 })`. There is no acorn in this repo; use any local copy, or ask before installing one.
- **Made for a child:** big touch targets, short text, gentle feedback on mistakes (show the right answer, never a harsh "fail"), no ads, links or data collection. Saved data stays in `localStorage`.
- **No personal data in the repo.** It is public.
- **Commit and push only when asked.** A push publishes the site in about a minute.
- **`main` is protected** by the "Proteger main" ruleset on GitHub: it can't be deleted or force-pushed. Normal pushes work. Never rewrite history that has been pushed. Wiki, issues and projects are off on purpose.

## Structure

- `index.html` (root): home page with a card for each game. **A new game needs a link here.**
- `jogovelha/`: tic-tac-toe in the snow ("Jogo da Velha da Manu") (`game.js` holds the rules, `ui.js` the screen, `personagens.js` the SVG characters).
- `bonecas/`: dress-up dolls ("Closet de Bonecas da Manu"). The dolls are original, drawn by us; don't copy a real brand's doll (Polly, Barbie...).
  - `desenhos.js`: all the SVG. The doll fits in a 200x360 area, and the scene is 300x360 with the doll shifted 50 to the right.
    - Item lists: `BONECAS`, `CABELOS` (each with `tras`/`frente` parts), `BLUSAS`, `BAIXOS`, `VESTIDOS`, `SAPATOS`, `ACESSORIOS` (one per `lugar`: cabeca/rosto/pescoco/mao/costas, drawn with `atras`/`frente`) and `LUGARES`.
    - `desenharBoneca` holds the layer order. A dress replaces the top and the bottom, and the hands are drawn again on top of the clothes.
    - Use `novoId()` for any clipPath, because the same item can appear several times on a page (thumbnails).
  - `ui.js`: tabs, thumbnails (cropped with each tab's `vista`), color palettes, Surpresa, the look gallery, and saving in `localStorage` (key `bonecas-manu`).
- `charadas/`: "O que é, o que é?" riddles ("Charadas da Manu"), two modes: `sozinha` (4 options, points, record) and `desafio` (read aloud, "Ver resposta", mark if the other person got it).
  - `charadas-lista.js`: `CHARADAS` (`pergunta`, `resposta`, `emoji`, `dica`, 3 fixed `erradas`) and `EMOJIS_EXTRAS` (emoji of each wrong option that isn't an answer). `resposta` must not repeat. Every option needs an emoji, and only old ones (no Unicode 12+ like 🪑🪁🪨), because of the tablet.
  - `charadas.js`: logic with no screen: the deck draw (one deck for both modes, last round goes to the back), building a round, points (10, or 5 with the dica).
  - `ui.js`: screens, both modes, record and deck in `localStorage` (key `charadas-manu`). `sons.js` is a copy of the quiz's.
- `castanheiras/`: "Turma de Castanheiras", about the kids' telenovela *A Infância de Romeu e Julieta* (SBT/Prime Video). Only emoji (Emoji 4.0 or older, for the tablet) and text, no images, logo or music from the show. Only facts up to the chapter the child has watched (see the comment at the top of `turma.js`). Four modes: `quem` (Quem sou eu?: clues one at a time, 3/2/1 stars), `lugar` (Cada um no seu lugar: tap the right family or gang), `lado` (Torre ou Vila?: tap the side of the bairro) and `verdade` (Verdade ou mentira?: a scene from the show, true or false).
  - `turma.js`: `GRUPOS` (família Monteiro, família Campos, Pedalzera, Extraordinários), `LADOS` (Lado Torre, Lado Vila) and `PERSONAGENS` (`nome`, `artigo`, `emoji`, `grupo` or `null`, `lado` or `null`, `dicas` hardest first). `nome` must not repeat, and the last clue must belong to that character alone. A character enters Quem sou eu with 2 or more `dicas`, Cada um no seu lugar when it has a `grupo`, and Torre ou Vila when it has a `lado`. Leave out of a mode anyone whose side or group changed in the story.
  - `fatos.js`: `FATOS` for Verdade ou mentira (`texto`, `verdade`, `emoji`, `explica`). `texto` must not repeat. A false one's `explica` tells the right version.
  - `jogo.js`: logic with no screen (one deck per mode, rounds, stars; `SEPARAR` says which casinhas `lugar` and `lado` use). `ui.js`: screens, records and decks in `localStorage` (key `castanheiras-manu`). `sons.js` is a copy of the quiz's.
- `quiz/`: quiz with themes.
  - `quiz.js`: logic with no screen. Contains `TEMAS`, the deck draw (`sortearDoBaralho`: a question comes back only after `RODADAS_SEM_REPETIR` rounds), building a round, and points.
  - `ui.js`: the screens (start, question, result), the timer, auto-advance after an answer, records and the deck in `localStorage` (key `quiz-manu`).
  - `sons.js`: sounds generated with WebAudio.
  - `temas/*.js`: one file per theme, each calling `TEMAS.push({...})` and loaded by a `<script>` in `quiz/index.html`.
    - A question has `resposta` plus either `emojis` (text) or `desenho` (SVG).
    - Wrong options are either fixed (`erradas: [3]`) or generated by the theme with `sortearErradas(p)`, as in `bandeiras.js`, which compares flag colors.
    - `resposta` must not repeat within a theme, because it identifies the question in the deck and in records.
  - Records are stored per theme `id` and per mode (`tempo`/`calmo`). **Don't rename the `id` of an existing theme**, or saved records are lost.
  - `quiz/index.html` shows a "Ops! Algo deu errado" box if a script fails. On the tablet, that is the way to find out what broke.

## Checking a change

1. Run `node --check` on each JS file, then the ES2017 parse check above.
2. For quiz content, every question needs 4 different options that include the answer. Also check that a wrong option doesn't also fit the clue.
3. Serve the folder (`python3 -m http.server`) and play a round in the browser, with the timer and without, before saying it's done.
