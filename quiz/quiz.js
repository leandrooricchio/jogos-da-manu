// Lógica do quiz (sem tela): sortear perguntas, embaralhar opções, contar pontos.
// Os temas ficam na pasta temas/ e entram na lista TEMAS.

const TEMAS = [];

const PERGUNTAS_POR_RODADA = 10;
const SEGUNDOS_POR_PERGUNTA = 20;
// Depois de responder, quanto tempo até ir sozinho para a próxima pergunta.
const SEGUNDOS_ATE_PROXIMA_ACERTO = 3;
const SEGUNDOS_ATE_PROXIMA_ERRO = 4.5; // um pouco mais, para dar tempo de ler a resposta certa

function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// Sorteio tipo baralho: as perguntas saem de uma fila embaralhada e só se repetem
// depois que todas saírem. Quando a fila acaba e é embaralhada de novo, as perguntas
// das últimas rodadas vão para o fundo (as mais recentes por último), para um filme
// ficar pelo menos RODADAS_SEM_REPETIR rodadas sem aparecer.
// Cada pergunta é identificada pela resposta (que não se repete dentro de um tema).
//   baralho = { fila: [respostas que ainda não saíram], recentes: [[rodada mais antiga], ..., [última rodada]] }
const RODADAS_SEM_REPETIR = 3;

function sortearDoBaralho(tema, baralho, quantidade = PERGUNTAS_POR_RODADA) {
  const todas = tema.perguntas.map((p) => p.resposta);
  const existe = (r) => todas.includes(r);
  baralho = baralho || {};
  let recentes = baralho.recentes || (baralho.ultima ? [baralho.ultima] : []); // "ultima" = formato antigo
  recentes = recentes.slice(-RODADAS_SEM_REPETIR).map((rodada) => rodada.filter(existe));
  let fila = (baralho.fila || []).filter(existe);
  const escolhidas = [];
  quantidade = Math.min(quantidade, todas.length);

  while (escolhidas.length < quantidade) {
    if (fila.length === 0) {
      // Nova volta do baralho: primeiro as que não saíram há pouco, depois as das
      // últimas rodadas (da mais antiga para a mais nova) e por último as desta rodada.
      // (se um filme saiu em mais de uma dessas rodadas, vale a vez mais recente)
      const usadas = new Set(escolhidas);
      const grupos = [...recentes]
        .reverse()
        .map((rodada) => rodada.filter((r) => !usadas.has(r) && (usadas.add(r), true)))
        .reverse();
      const outras = todas.filter((r) => !usadas.has(r));
      fila = [].concat(...[outras, ...grupos, escolhidas].map((g) => embaralhar(g)));
    }
    const r = fila.shift();
    if (!escolhidas.includes(r)) escolhidas.push(r);
  }

  return { escolhidas, baralho: { fila, recentes: [...recentes, escolhidas].slice(-RODADAS_SEM_REPETIR) } };
}

// Uma rodada = as perguntas escolhidas, cada uma com as 4 opções já embaralhadas.
// A resposta certa é guardada pelo texto (não pela posição), então embaralhar não estraga nada.
function montarRodada(tema, escolhidas) {
  const porResposta = new Map(tema.perguntas.map((p) => [p.resposta, p]));
  return embaralhar(escolhidas)
    .map((r) => porResposta.get(r))
    .map((p) => ({
      emojis: p.emojis || "",
      desenho: p.desenho || "", // SVG desenhado (ex.: bandeiras), mostrado no lugar dos emojis
      pergunta: p.pergunta || tema.pergunta || "",
      resposta: p.resposta,
      // Um tema pode gerar as opções erradas na hora (ex.: bandeiras), em vez de deixar escritas.
      opcoes: embaralhar([p.resposta, ...(tema.sortearErradas ? tema.sortearErradas(p) : p.erradas)]),
    }));
}

// Com tempo: 100 por acerto + bônus de até 100 por responder rápido.
// Sem pressa: 100 por acerto.
function pontosDaResposta(acertou, comTempo, segundosRestantes) {
  if (!acertou) return 0;
  if (!comTempo) return 100;
  return 100 + Math.round((segundosRestantes / SEGUNDOS_POR_PERGUNTA) * 100);
}

function estrelas(acertos, total) {
  const taxa = acertos / total;
  if (taxa >= 0.9) return 3;
  if (taxa >= 0.6) return 2;
  if (taxa >= 0.3) return 1;
  return 0;
}

// As 2 opções erradas que a ajuda "50/50" esconde.
function opcoesParaEsconder(pergunta) {
  const erradas = pergunta.opcoes.filter((o) => o !== pergunta.resposta);
  return embaralhar(erradas).slice(0, 2);
}

if (typeof module !== "undefined") {
  module.exports = { TEMAS, embaralhar, sortearDoBaralho, montarRodada, pontosDaResposta, estrelas, opcoesParaEsconder };
}
