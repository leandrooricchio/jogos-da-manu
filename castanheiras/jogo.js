// Lógica do jogo (sem tela): baralho, rodadas dos dois modos e pontos.
// Os personagens ficam em turma.js (PERSONAGENS e GRUPOS).
//   "quem"  = Quem sou eu?          (dicas uma de cada vez, 4 personagens para escolher)
//   "lugar" = Cada um no seu lugar  (toca no grupo certo de cada personagem)

const POR_RODADA = { quem: 8, lugar: 12 };
const ESTRELAS_MAX_POR_PERSONAGEM = 3;
// Depois de responder, quanto tempo até ir sozinho para o próximo.
const SEGUNDOS_ATE_PROXIMA = { quem: 3, lugar: 1.8 };
const SEGUNDOS_ATE_PROXIMA_ERRO = { quem: 4.5, lugar: 3.2 }; // dá tempo de ler a resposta certa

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

function grupo(id) {
  return GRUPOS.find((g) => g.id === id);
}

// Quem entra em cada modo.
function participantes(modo) {
  if (modo === "quem") return PERSONAGENS.filter((p) => p.dicas.length >= 2);
  return PERSONAGENS.filter((p) => p.grupo);
}

// Sorteio tipo baralho: os personagens saem de uma fila embaralhada e só se repetem
// depois que todos saírem. Quando a fila acaba, os da última rodada vão para o fundo.
//   baralho = { fila: [nomes que ainda não saíram], ultima: [nomes da última rodada] }
function sortearDoBaralho(modo, baralho, quantidade) {
  const todos = participantes(modo).map((p) => p.nome);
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

// Quem sou eu: 3 opções erradas, primeiro do mesmo grupo (fica mais difícil), depois as outras.
function opcoesErradas(p) {
  const outros = participantes("quem").filter((o) => o.nome !== p.nome);
  const mesmoGrupo = p.grupo ? outros.filter((o) => o.grupo === p.grupo) : [];
  const resto = outros.filter((o) => mesmoGrupo.indexOf(o) < 0);
  // No máximo 2 do mesmo grupo, para sempre ter um pouco de mistura.
  const escolhidas = embaralhar(mesmoGrupo).slice(0, 2);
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
