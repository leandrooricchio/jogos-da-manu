// Telas das charadas: início (escolher o modo), charada e resultado.
// Dois modos:
//   "sozinha": 4 opções para tocar, com pontos e recorde.
//   "desafio": cartas para ler em voz alta; toca em "Ver resposta" e marca se a pessoa acertou.

const CHAVE_SALVO = "charadas-manu";
const $ = (id) => document.getElementById(id);

const telas = { inicio: $("tela-inicio"), jogo: $("tela-jogo"), fim: $("tela-fim") };

// ---------- Coisas salvas no navegador ----------

const salvo = carregarSalvo();

function carregarSalvo() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_SALVO)) || {};
    return {
      som: dados.som !== false,
      recorde: dados.recorde || 0, // só do modo "sozinha"
      baralho: dados.baralho || {}, // ver sortearDoBaralho (os dois modos usam o mesmo baralho)
    };
  } catch (e) {
    return { som: true, recorde: 0, baralho: {} };
  }
}

function guardar() {
  try {
    localStorage.setItem(CHAVE_SALVO, JSON.stringify(salvo));
  } catch (e) {
    // Sem localStorage (modo anônimo etc.): o jogo funciona, só não lembra.
  }
}

// ---------- Estado da partida ----------

let jogo = null; // { modo, charadas, indice, pontos, acertos, respondida, usouDica }
let timerProxima = null;

function mostrarTela(nome) {
  Object.keys(telas).forEach((k) => { telas[k].hidden = k !== nome; });
  window.scrollTo(0, 0);
}

function pararTimer() {
  clearTimeout(timerProxima);
  timerProxima = null;
  $("proxima").classList.remove("contando");
}

// ---------- Início ----------

function desenharInicio() {
  pararTimer();
  jogo = null;
  const r = $("recorde-inicio");
  r.hidden = !salvo.recorde;
  r.textContent = `🏆 Recorde: ${salvo.recorde}`;
  mostrarTela("inicio");
}

function comecar(modo) {
  Sons.clique();
  limparConfete();
  const sorteio = sortearDoBaralho(salvo.baralho, CHARADAS_POR_RODADA);
  salvo.baralho = sorteio.baralho;
  guardar();
  jogo = {
    modo,
    charadas: montarRodada(sorteio.escolhidas),
    indice: 0,
    pontos: 0,
    acertos: 0,
    respondida: false,
    usouDica: false,
  };
  $("placar").hidden = modo !== "sozinha";
  mostrarCharada();
  mostrarTela("jogo");
}

// ---------- Charada ----------

function mostrarCharada() {
  pararTimer();
  const c = jogo.charadas[jogo.indice];
  jogo.respondida = false;
  jogo.usouDica = false;

  $("contador").textContent = `${jogo.indice + 1} de ${jogo.charadas.length}`;
  $("placar").textContent = `⭐ ${jogo.pontos}`;
  $("pergunta").textContent = c.pergunta;
  $("dica").hidden = true;
  $("dica").textContent = `💡 ${c.dica}`;
  $("revelada").hidden = true;
  $("aviso").textContent = "";
  $("aviso").className = "aviso";
  $("botao-dica").hidden = false;
  $("proxima").hidden = true;
  $("acertou").hidden = true;
  $("errou").hidden = true;

  const cartao = $("pergunta").parentNode;
  cartao.classList.remove("pula");
  void cartao.offsetWidth; // reinicia a animação
  cartao.classList.add("pula");

  const caixa = $("opcoes");
  caixa.innerHTML = "";
  if (jogo.modo === "sozinha") {
    $("ver-resposta").hidden = true;
    c.opcoes.forEach((texto, i) => {
      const b = document.createElement("button");
      b.className = `opcao cor-${i}`;
      b.dataset.texto = texto;
      const emoji = emojiDe(texto);
      b.innerHTML = `<span class="opcao-emoji"></span><span class="opcao-nome"></span>`;
      b.firstChild.textContent = emoji;
      b.lastChild.textContent = texto;
      b.addEventListener("click", () => responder(texto));
      caixa.appendChild(b);
    });
  } else {
    $("ver-resposta").hidden = false;
  }
}

function mostrarDica() {
  if (!jogo || jogo.respondida || jogo.usouDica) return;
  jogo.usouDica = true;
  Sons.clique();
  $("dica").hidden = false;
  $("botao-dica").hidden = true;
}

// Modo sozinha: tocou numa opção.
function responder(texto) {
  if (!jogo || jogo.respondida) return; // trava cliques duplos
  jogo.respondida = true;
  const c = jogo.charadas[jogo.indice];
  const acertou = texto === c.resposta;

  document.querySelectorAll(".opcao").forEach((b) => {
    b.disabled = true;
    if (b.dataset.texto === c.resposta) b.classList.add("certa");
    else if (b.dataset.texto === texto) b.classList.add("errada");
    else b.classList.add("apagada");
  });

  const aviso = $("aviso");
  if (acertou) {
    const ganhos = pontosDoAcerto(jogo.usouDica);
    jogo.pontos += ganhos;
    jogo.acertos++;
    aviso.textContent = `${elogio()} +${ganhos}`;
    aviso.className = "aviso bom";
    Sons.acerto();
    soltarConfete(25);
  } else {
    aviso.textContent = `Quase! Era: ${c.emoji} ${c.resposta}`;
    aviso.className = "aviso quase";
    Sons.erro();
  }

  $("placar").textContent = `⭐ ${jogo.pontos}`;
  $("botao-dica").hidden = true;
  mostrarBotaoProxima();
  esperarProxima(acertou ? SEGUNDOS_ATE_PROXIMA_ACERTO : SEGUNDOS_ATE_PROXIMA_ERRO);
}

// Modo desafio: mostra a resposta e pergunta se a pessoa acertou.
function verResposta() {
  if (!jogo || jogo.modo !== "desafio" || jogo.respondida) return;
  Sons.clique();
  const c = jogo.charadas[jogo.indice];
  $("revelada-emoji").textContent = c.emoji;
  $("revelada-nome").textContent = c.resposta;
  $("revelada").hidden = false;
  $("ver-resposta").hidden = true;
  $("botao-dica").hidden = true;
  $("acertou").hidden = false;
  $("errou").hidden = false;
}

function marcarDesafio(acertou) {
  if (!jogo || jogo.modo !== "desafio" || jogo.respondida) return;
  jogo.respondida = true;
  if (acertou) {
    jogo.acertos++;
    Sons.acerto();
    soltarConfete(25);
  } else {
    Sons.clique();
  }
  proxima(true);
}

function mostrarBotaoProxima() {
  const ultima = jogo.indice === jogo.charadas.length - 1;
  $("proxima").lastChild.textContent = ultima ? "Ver resultado 🏆" : "Próxima ➜";
  $("proxima").hidden = false;
  $("proxima").focus();
}

// O botão "Próxima" vai se enchendo como uma barra e, quando enche, passa sozinho.
// Apertar o botão antes pula a espera.
function esperarProxima(segundos) {
  const botao = $("proxima");
  botao.style.setProperty("--espera", `${segundos}s`);
  botao.classList.remove("contando");
  void botao.offsetWidth; // reinicia a animação da barra
  botao.classList.add("contando");
  timerProxima = setTimeout(() => proxima(), segundos * 1000);
}

function elogio() {
  const frases = ["Acertou! 🎉", "Muito bem! 🌟", "Isso aí! 💖", "Arrasou! ✨", "Uau! 😄", "Que esperta! 😍"];
  return frases[Math.floor(Math.random() * frases.length)];
}

function proxima(semClique) {
  if (!jogo || !jogo.respondida || telas.jogo.hidden) return;
  pararTimer();
  if (!semClique) Sons.clique();
  if (jogo.indice < jogo.charadas.length - 1) {
    jogo.indice++;
    mostrarCharada();
  } else {
    mostrarResultado();
  }
}

// ---------- Resultado ----------

function mostrarResultado() {
  pararTimer();
  const total = jogo.charadas.length;
  let n;

  if (jogo.modo === "sozinha") {
    n = estrelasDe(jogo.pontos, total * PONTOS_ACERTO);
    $("resumo").textContent = `Você acertou ${jogo.acertos} de ${total} e fez ${jogo.pontos} pontos.`;
    const anterior = salvo.recorde;
    if (jogo.pontos > anterior) {
      salvo.recorde = jogo.pontos;
      guardar();
      $("recorde").textContent = anterior ? `🏆 Novo recorde! (antes: ${anterior})` : "🏆 Primeiro recorde!";
    } else {
      $("recorde").textContent = `🏆 Recorde: ${anterior}`;
    }
  } else {
    n = estrelasDe(jogo.acertos, total);
    $("resumo").textContent = `A pessoa desafiada acertou ${jogo.acertos} de ${total}.`;
    $("recorde").textContent = "Agora troquem: quem adivinhou lê as charadas! 🔄";
  }

  $("estrelas").innerHTML = [0, 1, 2]
    .map((i) => `<span class="estrela ${i < n ? "acesa" : ""}" style="animation-delay:${i * 0.25}s">⭐</span>`)
    .join("");
  const mensagens = ["", "Bom começo! 🌱", "Muito bem! 🎉", "Incrível! 🏆"];
  $("mensagem").textContent = mensagens[n];

  mostrarTela("fim");
  if (n >= 2) {
    Sons.vitoria();
    soltarConfete(120);
  }
}

// ---------- Confete ----------

const CORES_CONFETE = ["#ff6fa5", "#4f8fdc", "#ffd166", "#06d6a0", "#b388ff", "#ff9f68"];

function soltarConfete(quantidade) {
  const caixa = $("confete");
  for (let i = 0; i < quantidade; i++) {
    const c = document.createElement("i");
    c.style.left = `${Math.random() * 100}%`;
    c.style.background = CORES_CONFETE[i % CORES_CONFETE.length];
    c.style.animationDuration = `${1.6 + Math.random() * 1.6}s`;
    c.style.animationDelay = `${Math.random() * 0.4}s`;
    c.style.setProperty("--giro", `${Math.random() * 720 - 360}deg`);
    c.style.setProperty("--vento", `${Math.random() * 160 - 80}px`);
    c.addEventListener("animationend", () => c.remove());
    caixa.appendChild(c);
  }
}

function limparConfete() {
  $("confete").innerHTML = "";
}

// ---------- Fundo com emojis flutuando ----------

function desenharFundo() {
  const fundo = $("fundo");
  const enfeites = ["❓", "🤔", "💡", "⭐", "💖", "🎈", "🌈", "✨"];
  for (let i = 0; i < 16; i++) {
    const s = document.createElement("span");
    s.textContent = enfeites[i % enfeites.length];
    s.style.left = `${Math.random() * 100}%`;
    s.style.animationDuration = `${18 + Math.random() * 18}s`;
    s.style.animationDelay = `${-Math.random() * 30}s`;
    s.style.fontSize = `${1 + Math.random() * 1.4}rem`;
    fundo.appendChild(s);
  }
}

// ---------- Som ----------

function desenharBotaoSom() {
  Sons.ligado = salvo.som;
  $("som").textContent = salvo.som ? "🔊" : "🔇";
  $("som").setAttribute("aria-label", salvo.som ? "Som ligado" : "Som desligado");
}

$("som").addEventListener("click", () => {
  salvo.som = !salvo.som;
  guardar();
  desenharBotaoSom();
  Sons.clique();
});

// ---------- Botões ----------

$("modo-sozinha").addEventListener("click", () => comecar("sozinha"));
$("modo-desafio").addEventListener("click", () => comecar("desafio"));
$("botao-dica").addEventListener("click", mostrarDica);
$("ver-resposta").addEventListener("click", verResposta);
$("acertou").addEventListener("click", () => marcarDesafio(true));
$("errou").addEventListener("click", () => marcarDesafio(false));
$("proxima").addEventListener("click", () => proxima());
$("sair").addEventListener("click", () => { Sons.clique(); desenharInicio(); });
$("de-novo").addEventListener("click", () => comecar(jogo.modo));
$("inicio").addEventListener("click", () => { Sons.clique(); limparConfete(); desenharInicio(); });

document.addEventListener("keydown", (e) => {
  if (telas.jogo.hidden || !jogo || jogo.modo !== "sozinha" || jogo.respondida) return;
  if (["1", "2", "3", "4"].indexOf(e.key) >= 0) {
    const b = document.querySelectorAll(".opcao")[Number(e.key) - 1];
    if (b && !b.disabled) b.click();
  }
});

desenharFundo();
desenharBotaoSom();
desenharInicio();
