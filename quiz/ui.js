// Telas do quiz: início (temas + modo), pergunta e resultado.

const CHAVE_SALVO = "quiz-manu";
const $ = (id) => document.getElementById(id);

const telas = { inicio: $("tela-inicio"), jogo: $("tela-jogo"), fim: $("tela-fim") };

// ---------- Coisas salvas no navegador ----------

const salvo = carregarSalvo();

function carregarSalvo() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_SALVO)) || {};
    return {
      comTempo: dados.comTempo ?? true,
      som: dados.som ?? true,
      recordes: dados.recordes || {},
      baralhos: dados.baralhos || {}, // fila de perguntas de cada tema (ver sortearDoBaralho)
    };
  } catch {
    return { comTempo: true, som: true, recordes: {}, baralhos: {} };
  }
}

function guardar() {
  try {
    localStorage.setItem(CHAVE_SALVO, JSON.stringify(salvo));
  } catch {
    // Sem localStorage (modo anônimo etc.): o jogo funciona, só não lembra.
  }
}

function chaveRecorde(tema, comTempo) {
  return `${tema.id}:${comTempo ? "tempo" : "calmo"}`;
}

// ---------- Estado da partida ----------

let jogo = null; // { tema, comTempo, perguntas, indice, pontos, acertos, respondida, ajudaUsada }
let timer = null;        // contagem da pergunta (modo com tempo)
let timerProxima = null; // espera depois de responder, até ir sozinho para a próxima
let prazo = 0;
let ultimoSegundo = 0;

function pararTimer() {
  if (timer) clearInterval(timer);
  if (timerProxima) clearTimeout(timerProxima);
  timer = null;
  timerProxima = null;
}

function mostrarTela(nome) {
  for (const [n, el] of Object.entries(telas)) el.hidden = n !== nome;
  window.scrollTo(0, 0);
}

// ---------- Tela inicial ----------

function desenharInicio() {
  pararTimer();
  jogo = null;

  document.querySelector(`input[name=modo][value=${salvo.comTempo ? "tempo" : "calmo"}]`).checked = true;

  const lista = $("lista-temas");
  lista.innerHTML = "";
  for (const tema of TEMAS) {
    if (tema.niveis) {
      lista.appendChild(cartaoComNiveis(tema));
      continue;
    }
    const recorde = salvo.recordes[chaveRecorde(tema, salvo.comTempo)];
    const cartao = document.createElement("button");
    cartao.className = "tema";
    cartao.style.setProperty("--cor", tema.cor || "#ff6fa5");
    cartao.innerHTML = `
      <span class="tema-icone">${tema.icone}</span>
      <span class="tema-nome">${tema.nome}</span>
      <span class="tema-desc">${tema.descricao || ""}</span>
      <span class="tema-recorde">${recorde ? `🏆 Recorde: ${recorde}` : "Ainda sem recorde"}</span>`;
    cartao.addEventListener("click", () => comecar(tema));
    lista.appendChild(cartao);
  }

  const embreve = document.createElement("div");
  embreve.className = "tema em-breve";
  embreve.innerHTML = `<span class="tema-icone">🎁</span><span class="tema-nome">Mais temas em breve!</span>`;
  lista.appendChild(embreve);

  mostrarTela("inicio");
}

// Um tema com níveis (ex.: bandeiras) vira um cartão com um botão para cada nível.
// Cada nível joga como um tema separado, com recorde e baralho próprios.
function temaDoNivel(tema, nivel) {
  return { ...tema, ...nivel, id: `${tema.id}-${nivel.id}`, nome: `${tema.nome} (${nivel.nome})`, niveis: undefined };
}

function cartaoComNiveis(tema) {
  const cartao = document.createElement("div");
  cartao.className = "tema";
  cartao.style.setProperty("--cor", tema.cor || "#ff6fa5");
  cartao.innerHTML = `
    <span class="tema-icone">${tema.icone}</span>
    <span class="tema-nome">${tema.nome}</span>
    <span class="tema-desc">${tema.descricao || ""}</span>
    <span class="niveis"></span>`;
  for (const nivel of tema.niveis) {
    const jogavel = temaDoNivel(tema, nivel);
    const recorde = salvo.recordes[chaveRecorde(jogavel, salvo.comTempo)];
    const b = document.createElement("button");
    b.className = "nivel";
    b.innerHTML = `<span>${nivel.icone} ${nivel.nome}</span>
      <small>${nivel.perguntas.length} países · ${recorde ? `🏆 ${recorde}` : "sem recorde"}</small>`;
    b.addEventListener("click", () => comecar(jogavel));
    cartao.querySelector(".niveis").appendChild(b);
  }
  return cartao;
}

document.querySelectorAll("input[name=modo]").forEach((input) =>
  input.addEventListener("change", () => {
    salvo.comTempo = input.value === "tempo";
    guardar();
    Sons.clique();
    desenharInicio();
  })
);

// ---------- Partida ----------

function comecar(tema) {
  pararTimer();
  limparConfete();
  Sons.clique();
  const sorteio = sortearDoBaralho(tema, salvo.baralhos[tema.id]);
  salvo.baralhos[tema.id] = sorteio.baralho;
  guardar();
  jogo = {
    tema,
    comTempo: salvo.comTempo,
    perguntas: montarRodada(tema, sorteio.escolhidas),
    indice: 0,
    pontos: 0,
    acertos: 0,
    respondida: false,
    ajudaUsada: false,
  };
  mostrarTela("jogo");
  mostrarPergunta();
}

function mostrarPergunta() {
  pararTimer();
  const p = jogo.perguntas[jogo.indice];
  jogo.respondida = false;

  $("contador").textContent = `Pergunta ${jogo.indice + 1} de ${jogo.perguntas.length}`;
  $("placar").textContent = `⭐ ${jogo.pontos}`;
  if (p.desenho) $("emojis").innerHTML = p.desenho; // desenhos vêm dos nossos arquivos de tema
  else $("emojis").textContent = p.emojis;
  $("emojis").classList.toggle("com-desenho", !!p.desenho);
  $("emojis").classList.remove("pula");
  void $("emojis").offsetWidth; // reinicia a animação
  $("emojis").classList.add("pula");
  $("pergunta").textContent = p.pergunta;
  $("aviso").textContent = "";
  $("aviso").className = "aviso";
  $("proxima").hidden = true;
  $("proxima").classList.remove("contando");
  $("ajuda").hidden = jogo.ajudaUsada;
  $("ajuda").disabled = false;

  const opcoes = $("opcoes");
  opcoes.innerHTML = "";
  p.opcoes.forEach((texto, i) => {
    const b = document.createElement("button");
    b.className = `opcao cor-${i}`;
    b.dataset.texto = texto;
    b.innerHTML = `<span class="tecla">${i + 1}</span><span>${texto}</span>`;
    b.addEventListener("click", () => responder(texto));
    opcoes.appendChild(b);
  });

  $("relogio").hidden = !jogo.comTempo;
  if (jogo.comTempo) iniciarTimer();
}

function iniciarTimer() {
  prazo = Date.now() + SEGUNDOS_POR_PERGUNTA * 1000;
  ultimoSegundo = SEGUNDOS_POR_PERGUNTA;
  atualizarRelogio();
  timer = setInterval(atualizarRelogio, 100);
}

function segundosRestantes() {
  return Math.max(0, (prazo - Date.now()) / 1000);
}

function atualizarRelogio() {
  const resta = segundosRestantes();
  const inteiro = Math.ceil(resta);
  $("barra-tempo").style.width = `${(resta / SEGUNDOS_POR_PERGUNTA) * 100}%`;
  $("segundos").textContent = inteiro;
  $("relogio").classList.toggle("apertado", resta <= 5);

  if (inteiro < ultimoSegundo) {
    ultimoSegundo = inteiro;
    if (inteiro > 0 && inteiro <= 5) Sons.tique();
  }
  if (resta <= 0) responder(null);
}

// texto = opção clicada; null = acabou o tempo.
function responder(texto) {
  if (!jogo || jogo.respondida) return; // trava cliques duplos
  jogo.respondida = true;
  const resta = jogo.comTempo ? segundosRestantes() : 0;
  pararTimer();

  const p = jogo.perguntas[jogo.indice];
  const acertou = texto === p.resposta;

  document.querySelectorAll(".opcao").forEach((b) => {
    b.disabled = true;
    if (b.dataset.texto === p.resposta) b.classList.add("certa");
    else if (b.dataset.texto === texto) b.classList.add("errada");
    else b.classList.add("apagada");
  });

  const aviso = $("aviso");
  if (acertou) {
    const ganhos = pontosDaResposta(true, jogo.comTempo, resta);
    jogo.pontos += ganhos;
    jogo.acertos++;
    aviso.textContent = `${elogio()} +${ganhos}`;
    aviso.className = "aviso bom";
    Sons.acerto();
    soltarConfete(25);
  } else if (texto === null) {
    aviso.textContent = `⏰ O tempo acabou! Era: ${p.resposta}`;
    aviso.className = "aviso tempo";
    Sons.tempoAcabou();
  } else {
    aviso.textContent = `Quase! Era: ${p.resposta}`;
    aviso.className = "aviso quase";
    Sons.erro();
  }

  $("placar").textContent = `⭐ ${jogo.pontos}`;
  $("ajuda").hidden = true;
  const ultima = jogo.indice === jogo.perguntas.length - 1;
  $("proxima-texto").textContent = ultima ? "Ver resultado 🏆" : "Próxima ➜";
  $("proxima").hidden = false;
  $("proxima").focus();
  esperarProxima(acertou ? SEGUNDOS_ATE_PROXIMA_ACERTO : SEGUNDOS_ATE_PROXIMA_ERRO);
}

// O botão "Próxima" vai se enchendo como uma barra e, quando enche, passa sozinho.
// Apertar o botão antes pula a espera.
function esperarProxima(segundos) {
  const botao = $("proxima");
  botao.style.setProperty("--espera", `${segundos}s`);
  botao.classList.remove("contando");
  void botao.offsetWidth; // reinicia a animação da barra
  botao.classList.add("contando");
  timerProxima = setTimeout(proxima, segundos * 1000);
}

function elogio() {
  const frases = ["Acertou! 🎉", "Muito bem! 🌟", "Isso aí! 💖", "Arrasou! ✨", "Uau! 🥳", "Sabe tudo! 🤩"];
  return frases[Math.floor(Math.random() * frases.length)];
}

function proxima() {
  if (!jogo || !jogo.respondida || telas.jogo.hidden) return;
  pararTimer();
  Sons.clique();
  if (jogo.indice < jogo.perguntas.length - 1) {
    jogo.indice++;
    mostrarPergunta();
  } else {
    mostrarResultado();
  }
}

function usarAjuda() {
  if (!jogo || jogo.respondida || jogo.ajudaUsada) return;
  jogo.ajudaUsada = true;
  Sons.clique();
  const esconder = opcoesParaEsconder(jogo.perguntas[jogo.indice]);
  document.querySelectorAll(".opcao").forEach((b) => {
    if (esconder.includes(b.dataset.texto)) {
      b.disabled = true;
      b.classList.add("sumiu");
    }
  });
  $("ajuda").hidden = true;
}

// ---------- Resultado ----------

function mostrarResultado() {
  pararTimer();
  const total = jogo.perguntas.length;
  const n = estrelas(jogo.acertos, total);

  $("estrelas").innerHTML = [0, 1, 2]
    .map((i) => `<span class="estrela ${i < n ? "acesa" : ""}" style="animation-delay:${i * 0.25}s">⭐</span>`)
    .join("");

  const mensagens = [
    "Vamos tentar de novo? 💪",
    "Bom começo! 🌱",
    "Muito bem! 🎉",
    "Incrível! Você é demais! 🏆",
  ];
  $("mensagem").textContent = mensagens[n];
  $("resumo").textContent = `Você acertou ${jogo.acertos} de ${total} e fez ${jogo.pontos} pontos.`;

  const chave = chaveRecorde(jogo.tema, jogo.comTempo);
  const anterior = salvo.recordes[chave] || 0;
  if (jogo.pontos > anterior) {
    salvo.recordes[chave] = jogo.pontos;
    guardar();
    $("recorde").textContent = anterior ? `🏆 Novo recorde! (antes: ${anterior})` : "🏆 Primeiro recorde!";
  } else {
    $("recorde").textContent = `🏆 Recorde: ${anterior}`;
  }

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
  const enfeites = ["✨", "⭐", "🎬", "🍿", "💖", "🎈", "🌈", "❓"];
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

// ---------- Botões e teclado ----------

$("proxima").addEventListener("click", proxima);
$("ajuda").addEventListener("click", usarAjuda);
$("sair").addEventListener("click", () => { Sons.clique(); desenharInicio(); });
$("de-novo").addEventListener("click", () => comecar(jogo.tema));
$("outro-tema").addEventListener("click", () => { Sons.clique(); limparConfete(); desenharInicio(); });

document.addEventListener("keydown", (e) => {
  if (telas.jogo.hidden || !jogo) return;
  if (!jogo.respondida && ["1", "2", "3", "4"].includes(e.key)) {
    const b = document.querySelectorAll(".opcao")[Number(e.key) - 1];
    if (b && !b.disabled) b.click();
  }
});

desenharFundo();
desenharBotaoSom();
desenharInicio();
