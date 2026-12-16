// Lógica do jogo (sem tela): baralho, rodadas dos modos e pontos.
// Os personagens ficam em turma.js (PERSONAGENS, GRUPOS e LADOS) e as frases em fatos.js (FATOS).
//   "quem"    = Quem sou eu?          (dicas uma de cada vez, 4 personagens para escolher)
//   "lugar"   = Cada um no seu lugar  (toca na família ou turma certa)
//   "lado"    = Torre ou Vila?        (toca no lado certo do bairro)
//   "verdade" = Verdade ou mentira?   (diz se a frase aconteceu na novela)

const POR_RODADA = { quem: 8, lugar: 12, lado: 12, verdade: 10 };
const ESTRELAS_MAX_POR_PERSONAGEM = 3;
// Depois de responder, quanto tempo até ir sozinho para o próximo.
const SEGUNDOS_ATE_PROXIMA = { quem: 3, lugar: 1.8, lado: 1.8, verdade: 3 };
const SEGUNDOS_ATE_PROXIMA_ERRO = { quem: 4.5, lugar: 3.2, lado: 3.2, verdade: 5 }; // dá tempo de ler

// Os modos de separar: em que casinhas e por qual campo do personagem.
const SEPARAR = {
  lugar: { casinhas: GRUPOS, campo: "grupo", pergunta: "Qual é a turma?" },
  lado: { casinhas: LADOS, campo: "lado", pergunta: "De que lado do bairro?" },
};

function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = copia[i];
    copia[i] = copia[j];
    copia[j] = t;
  }
  return copia;
}

function personagem(nome) {
  return PERSONAGENS.find((p) => p.nome === nome);
}

function fato(texto) {
  return FATOS.find((f) => f.texto === texto);
}

// A casinha certa de um personagem num modo de separar (um item de GRUPOS ou de LADOS).
function casinhaDe(modo, p) {
  const s = SEPARAR[modo];
  return s.casinhas.find((c) => c.id === p[s.campo]);
}

// Quem (ou o quê) entra em cada modo, cada um com um id que não se repete.
function participantes(modo) {
  if (modo === "quem") return PERSONAGENS.filter((p) => p.dicas.length >= 2);
  if (modo === "verdade") return FATOS;
  return PERSONAGENS.filter((p) => p[SEPARAR[modo].campo]);
}

function idDe(modo, item) {
  return modo === "verdade" ? item.texto : item.nome;
}

// Sorteio tipo baralho: os itens saem de uma fila embaralhada e só se repetem
// depois que todos saírem. Quando a fila acaba, os da última rodada vão para o fundo.
//   baralho = { fila: [ids que ainda não saíram], ultima: [ids da última rodada] }
function sortearDoBaralho(modo, baralho, quantidade) {
  const todos = participantes(modo).map((item) => idDe(modo, item));
  const existe = (n) => todos.indexOf(n) >= 0;
  baralho = baralho || {};
  const ultima = (baralho.ultima || []).filter(existe);
  let fila = (baralho.fila || []).filter(existe);
  const escolhidos = [];
  quantidade = Math.min(quantidade || POR_RODADA[modo], todos.length);

  while (escolhidos.length < quantidade) {
    if (fila.length === 0) {
      const recentes = ultima.filter((n) => escolhidos.indexOf(n) < 0);
      const outros = todos.filter((n) => recentes.indexOf(n) < 0 && escolhidos.indexOf(n) < 0);
      fila = [].concat(embaralhar(outros), embaralhar(recentes), embaralhar(escolhidos));
    }
    const n = fila.shift();
    if (escolhidos.indexOf(n) < 0) escolhidos.push(n);
  }

  return { escolhidos, baralho: { fila, ultima: escolhidos } };
}

// Quem sou eu: 3 opções erradas, primeiro parecidas (mesma família/turma, ou mesmo lado),
// que deixam o jogo mais difícil, depois as outras.
function opcoesErradas(p) {
  const outros = participantes("quem").filter((o) => o.nome !== p.nome);
  const parecido = (o) => (p.grupo && o.grupo === p.grupo) || (!p.grupo && p.lado && o.lado === p.lado);
  const parecidos = outros.filter(parecido);
  const resto = outros.filter((o) => parecidos.indexOf(o) < 0);
  // No máximo 2 parecidos, para sempre ter um pouco de mistura.
  const escolhidas = embaralhar(parecidos).slice(0, 2);
  return escolhidas.concat(embaralhar(resto)).slice(0, 3).map((o) => o.nome);
}

// Uma rodada do Quem sou eu = cada personagem com as 4 opções já embaralhadas.
function montarRodadaQuem(escolhidos) {
  return escolhidos.map((nome) => ({
    nome,
    opcoes: embaralhar([nome].concat(opcoesErradas(personagem(nome)))),
  }));
}

// Estrelas de um acerto no Quem sou eu: 3 com 1 dica, 2 com 2 dicas, 1 com mais.
function estrelasDoAcerto(dicasVistas) {
  return Math.max(1, ESTRELAS_MAX_POR_PERSONAGEM + 1 - dicasVistas);
}

// 1 a 3 estrelas no fim (sempre pelo menos 1: tentar já vale!).
function estrelasDe(pontos, total) {
  const parte = total > 0 ? pontos / total : 0;
  if (parte >= 0.85) return 3;
  if (parte >= 0.55) return 2;
  return 1;
}

// "a Julieta", "o Romeu"
function comArtigo(p) {
  return `${p.artigo} ${p.nome}`;
}
