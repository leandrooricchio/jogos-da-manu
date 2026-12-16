// Lógica pura do jogo da velha — sem DOM.
// Fica separada da interface para poder ser reaproveitada no servidor depois.

const LINHAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // horizontais
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // verticais
  [0, 4, 8], [2, 4, 6],            // diagonais
];

function novoJogo() {
  return {
    casas: Array(9).fill(null), // null | "X" | "O"
    vez: "X",
    vencedor: null,             // null | "X" | "O" | "empate"
    linhaVencedora: null,       // índices das 3 casas, se houver
  };
}

function verificarResultado(casas) {
  for (const linha of LINHAS) {
    const [a, b, c] = linha;
    if (casas[a] && casas[a] === casas[b] && casas[a] === casas[c]) {
      return { vencedor: casas[a], linha };
    }
  }
  if (casas.every(Boolean)) {
    return { vencedor: "empate", linha: null };
  }
  return null;
}

// Retorna um novo estado (não altera o anterior) ou o mesmo estado se a jogada for inválida.
function jogar(estado, indice) {
  if (estado.vencedor || estado.casas[indice]) return estado;

  const casas = estado.casas.slice();
  casas[indice] = estado.vez;
  const resultado = verificarResultado(casas);

  return {
    casas,
    vez: estado.vez === "X" ? "O" : "X",
    vencedor: resultado ? resultado.vencedor : null,
    linhaVencedora: resultado ? resultado.linha : null,
  };
}

// Jogada do computador usando minimax (nunca perde).
function melhorJogada(casas, jogador) {
  const adversario = jogador === "X" ? "O" : "X";

  function minimax(c, vez, profundidade) {
    const r = verificarResultado(c);
    if (r) {
      if (r.vencedor === jogador) return 10 - profundidade;
      if (r.vencedor === adversario) return profundidade - 10;
      return 0;
    }
    const pontos = [];
    for (let i = 0; i < 9; i++) {
      if (!c[i]) {
        c[i] = vez;
        pontos.push(minimax(c, vez === "X" ? "O" : "X", profundidade + 1));
        c[i] = null;
      }
    }
    return vez === jogador ? Math.max(...pontos) : Math.min(...pontos);
  }

  let melhor = -Infinity;
  let opcoes = [];
  const copia = casas.slice();
  for (let i = 0; i < 9; i++) {
    if (copia[i]) continue;
    copia[i] = jogador;
    const p = minimax(copia, adversario, 1);
    copia[i] = null;
    if (p > melhor) {
      melhor = p;
      opcoes = [i];
    } else if (p === melhor) {
      opcoes.push(i);
    }
  }
  // Sorteia entre as jogadas igualmente boas para variar as partidas.
  return opcoes[Math.floor(Math.random() * opcoes.length)];
}
