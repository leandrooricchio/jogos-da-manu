// Lógica das charadas (sem tela): baralho, rodada e pontos.
// As charadas ficam em charadas-lista.js (CHARADAS e EMOJIS_EXTRAS).

const CHARADAS_POR_RODADA = 10;
const PONTOS_ACERTO = 10;
const PONTOS_ACERTO_COM_DICA = 5;
// Depois de responder, quanto tempo até ir sozinho para a próxima charada.
const SEGUNDOS_ATE_PROXIMA_ACERTO = 3;
const SEGUNDOS_ATE_PROXIMA_ERRO = 4.5; // um pouco mais, para dar tempo de ler a resposta certa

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

function charadaPorResposta(resposta) {
  return CHARADAS.find((c) => c.resposta === resposta);
}

// O emoji de uma opção: o da charada (se a opção for resposta de alguma) ou o de EMOJIS_EXTRAS.
function emojiDe(nome) {
  const c = charadaPorResposta(nome);
  if (c) return c.emoji;
  return EMOJIS_EXTRAS[nome] || "";
}

// Sorteio tipo baralho: as charadas saem de uma fila embaralhada e só se repetem
// depois que todas saírem. Quando a fila acaba, as da última rodada vão para o fundo.
// Cada charada é identificada pela resposta.
//   baralho = { fila: [respostas que ainda não saíram], ultima: [respostas da última rodada] }
function sortearDoBaralho(baralho, quantidade) {
  const todas = CHARADAS.map((c) => c.resposta);
  const existe = (r) => todas.indexOf(r) >= 0;
  baralho = baralho || {};
  const ultima = (baralho.ultima || []).filter(existe);
  let fila = (baralho.fila || []).filter(existe);
  const escolhidas = [];
  quantidade = Math.min(quantidade || CHARADAS_POR_RODADA, todas.length);

  while (escolhidas.length < quantidade) {
    if (fila.length === 0) {
      // Nova volta: primeiro as que não saíram há pouco, depois as da última rodada
      // e por último as desta rodada.
      const recentes = ultima.filter((r) => escolhidas.indexOf(r) < 0);
      const outras = todas.filter((r) => recentes.indexOf(r) < 0 && escolhidas.indexOf(r) < 0);
      fila = [].concat(embaralhar(outras), embaralhar(recentes), embaralhar(escolhidas));
    }
    const r = fila.shift();
    if (escolhidas.indexOf(r) < 0) escolhidas.push(r);
  }

  return { escolhidas, baralho: { fila, ultima: escolhidas } };
}

// Uma rodada = as charadas escolhidas, cada uma com as 4 opções já embaralhadas.
// A resposta certa é guardada pelo texto (não pela posição).
function montarRodada(escolhidas) {
  return escolhidas.map((resposta) => {
    const c = charadaPorResposta(resposta);
    return {
      pergunta: c.pergunta,
      resposta: c.resposta,
      emoji: c.emoji,
      dica: c.dica,
      opcoes: embaralhar([c.resposta].concat(c.erradas)),
    };
  });
}

function pontosDoAcerto(usouDica) {
  return usouDica ? PONTOS_ACERTO_COM_DICA : PONTOS_ACERTO;
}

// 1 a 3 estrelas (sempre pelo menos 1: tentar já vale!).
function estrelasDe(pontos, total) {
  const parte = total > 0 ? pontos / total : 0;
  if (parte >= 0.9) return 3;
  if (parte >= 0.6) return 2;
  return 1;
}
