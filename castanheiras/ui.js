// Telas da Turma de Castanheiras: início (escolher o modo), jogo e resultado.
//   "quem":    Quem sou eu? As dicas aparecem uma de cada vez; com menos dicas, mais estrelas.
//   "lugar":   Cada um no seu lugar. Toca na família ou turma certa de cada personagem.
//   "lado":    Torre ou Vila? Toca no lado do bairro de cada personagem.
//   "verdade": Verdade ou mentira? Diz se a frase aconteceu na novela.

const CHAVE_SALVO = "castanheiras-manu";
const $ = (id) => document.getElementById(id);

const telas = { inicio: $("tela-inicio"), jogo: $("tela-jogo"), fim: $("tela-fim") };

// ---------- Coisas salvas no navegador ----------

const salvo = carregarSalvo();

function carregarSalvo() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_SALVO)) || {};
    return {
      som: dados.som !== false,
      recordes: dados.recordes || {}, // { quem: estrelas, lugar/lado/verdade: acertos }
      baralhos: dados.baralhos || {}, // um baralho por modo (ver sortearDoBaralho)
    };
  } catch (e) {
    return { som: true, recordes: {}, baralhos: {} };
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

// { modo, rodada, indice, pontos, acertos, respondida, dicasVistas, porGrupo }
let jogo = null;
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

function reiniciarAnimacao(el, classe) {
  el.classList.remove(classe);
  void el.offsetWidth;
  el.classList.add(classe);
}

// ---------- Início ----------

function desenharInicio() {
  pararTimer();
  jogo = null;
  ["quem", "lugar", "lado", "verdade"].forEach((modo) => {
    const r = $(`recorde-${modo}`);
    const valor = salvo.recordes[modo];
    r.hidden = !valor;
    r.textContent = `🏆 Recorde: ${valor} ${modo === "quem" ? "⭐" : "acertos"}`;
  });
  mostrarTela("inicio");
}

function comecar(modo) {
  Sons.clique();
  limparConfete();
  const sorteio = sortearDoBaralho(modo, salvo.baralhos[modo], POR_RODADA[modo]);
  salvo.baralhos[modo] = sorteio.baralho;
  guardar();
  jogo = {
    modo,
    rodada: modo === "quem" ? montarRodadaQuem(sorteio.escolhidos) : sorteio.escolhidos,
    indice: 0,
    pontos: 0,
    acertos: 0,
    respondida: false,
    dicasVistas: 0,
    porGrupo: {},
  };
  $("area-quem").hidden = modo !== "quem";
  $("area-lugar").hidden = !SEPARAR[modo];
  $("area-verdade").hidden = modo !== "verdade";
  if (SEPARAR[modo]) desenharCasinhas();
  mostrarRodada();
  mostrarTela("jogo");
}

function mostrarRodada() {
  pararTimer();
  jogo.respondida = false;
  $("contador").textContent = `${jogo.indice + 1} de ${jogo.rodada.length}`;
  desenharPlacar();
  $("aviso").textContent = "";
  $("aviso").className = "aviso";
  $("proxima").hidden = true;
  if (jogo.modo === "quem") mostrarQuem();
  else if (jogo.modo === "verdade") mostrarVerdade();
  else mostrarLugar();
}

function desenharPlacar() {
  $("placar").textContent = jogo.modo === "quem" ? `⭐ ${jogo.pontos}` : `✔ ${jogo.acertos}`;
}

// ========== Quem sou eu? ==========

function mostrarQuem() {
  const r = jogo.rodada[jogo.indice];
  jogo.dicasVistas = 0;
  $("dicas").innerHTML = "";
  reiniciarAnimacao($("cartao-quem"), "pula");

  const caixa = $("opcoes");
  caixa.innerHTML = "";
  r.opcoes.forEach((nome, i) => {
    const p = personagem(nome);
    const b = document.createElement("button");
    b.className = `opcao cor-${i}`;
    b.dataset.nome = nome;
    b.innerHTML = `<span class="opcao-emoji"></span><span class="opcao-nome"></span>`;
    b.firstChild.textContent = p.emoji;
    b.lastChild.textContent = p.nome;
    b.addEventListener("click", () => responderQuem(nome, b));
    caixa.appendChild(b);
  });

  mostrarProximaDica();
}

function mostrarProximaDica() {
  const p = personagem(jogo.rodada[jogo.indice].nome);
  if (jogo.dicasVistas >= p.dicas.length) return false;
  const li = document.createElement("li");
  li.textContent = p.dicas[jogo.dicasVistas];
  $("dicas").appendChild(li);
  jogo.dicasVistas++;
  desenharVale();
  $("botao-dica").hidden = jogo.dicasVistas >= p.dicas.length;
  return true;
}

// Quantas estrelas vale acertar agora.
function desenharVale() {
  const n = estrelasDoAcerto(jogo.dicasVistas);
  $("vale").textContent = `vale ${"⭐".repeat(n)}`;
}

function pedirDica() {
  if (!jogo || jogo.modo !== "quem" || jogo.respondida) return;
  Sons.clique();
  mostrarProximaDica();
}

function responderQuem(nome, botao) {
  if (!jogo || jogo.respondida) return; // trava cliques duplos
  const p = personagem(jogo.rodada[jogo.indice].nome);
  const aviso = $("aviso");

  if (nome === p.nome) {
    jogo.respondida = true;
    const ganhos = estrelasDoAcerto(jogo.dicasVistas);
    jogo.pontos += ganhos;
    jogo.acertos++;
    desenharPlacar();
    marcarOpcoes(p.nome);
    aviso.textContent = `${elogio()} Sou ${comArtigo(p)}! +${"⭐".repeat(ganhos)}`;
    aviso.className = "aviso bom";
    Sons.acerto();
    soltarConfete(25);
    terminarVez(SEGUNDOS_ATE_PROXIMA.quem);
    return;
  }

  // Errou: apaga essa opção e mostra mais uma dica (se ainda tiver).
  botao.disabled = true;
  botao.classList.add("errada");
  setTimeout(() => { botao.classList.remove("errada"); botao.classList.add("apagada"); }, 400);
  Sons.erro();
  if (mostrarProximaDica()) {
    aviso.textContent = "Ainda não! Olha outra dica 💡";
    aviso.className = "aviso quase";
  } else {
    jogo.respondida = true;
    marcarOpcoes(p.nome);
    aviso.textContent = `Era ${comArtigo(p)}! ${p.emoji}`;
    aviso.className = "aviso quase";
    terminarVez(SEGUNDOS_ATE_PROXIMA_ERRO.quem);
  }
}

function marcarOpcoes(certo) {
  document.querySelectorAll(".opcao").forEach((b) => {
    b.disabled = true;
    if (b.dataset.nome === certo) b.classList.add("certa");
    else b.classList.add("apagada");
  });
}

// ========== Cada um no seu lugar / Torre ou Vila? ==========

function desenharCasinhas() {
  const caixa = $("casinhas");
  caixa.innerHTML = "";
  caixa.className = `casinhas casinhas-${SEPARAR[jogo.modo].casinhas.length}`;
  $("pergunta-lugar").textContent = SEPARAR[jogo.modo].pergunta;
  SEPARAR[jogo.modo].casinhas.forEach((g) => {
    const b = document.createElement("button");
    b.className = "casinha";
    b.dataset.grupo = g.id;
    b.style.setProperty("--c", g.cor);
    b.style.setProperty("--s", g.sombra);
    b.innerHTML = `<span class="casinha-emoji"></span><span class="casinha-nome"></span><span class="casinha-conta"></span>`;
    b.children[0].textContent = g.emoji;
    b.children[1].textContent = g.nome;
    b.addEventListener("click", () => responderLugar(g.id, b));
    caixa.appendChild(b);
  });
  desenharContas();
}

function desenharContas() {
  document.querySelectorAll(".casinha").forEach((b) => {
    const n = jogo.porGrupo[b.dataset.grupo] || 0;
    b.children[2].textContent = n ? "👤".repeat(Math.min(n, 6)) : "";
  });
}

function mostrarLugar() {
  const p = personagem(jogo.rodada[jogo.indice]);
  const cartao = $("personagem");
  cartao.style.transform = "";
  cartao.classList.remove("voando", "balanca", "sumiu");
  desenharContas();
  $("personagem-emoji").textContent = p.emoji;
  $("personagem-nome").textContent = p.nome;
  reiniciarAnimacao(cartao, "pula");
  $("botao-dica").hidden = true;
  document.querySelectorAll(".casinha").forEach((b) => {
    b.disabled = false;
    b.classList.remove("certa", "errada", "brilha");
  });
}

function responderLugar(idGrupo, botao) {
  if (!jogo || jogo.respondida) return;
  jogo.respondida = true;
  const p = personagem(jogo.rodada[jogo.indice]);
  const g = casinhaDe(jogo.modo, p);
  const certa = document.querySelector(`.casinha[data-grupo="${g.id}"]`);
  const aviso = $("aviso");
  document.querySelectorAll(".casinha").forEach((b) => { b.disabled = true; });
  jogo.porGrupo[g.id] = (jogo.porGrupo[g.id] || 0) + 1;

  if (idGrupo === g.id) {
    jogo.acertos++;
    aviso.textContent = `${elogio()}`;
    aviso.className = "aviso bom";
    Sons.acerto();
    reiniciarAnimacao(certa, "certa");
    voarPara(certa, 0);
    terminarVez(SEGUNDOS_ATE_PROXIMA[jogo.modo]);
  } else {
    aviso.textContent = `${maiuscula(comArtigo(p))} ${g.frase}! ${g.emoji}`;
    aviso.className = "aviso quase";
    Sons.erro();
    botao.classList.add("errada");
    reiniciarAnimacao($("personagem"), "balanca");
    certa.classList.add("brilha");
    voarPara(certa, 900);
    terminarVez(SEGUNDOS_ATE_PROXIMA_ERRO[jogo.modo]);
  }
  desenharPlacar();
}

// O cartão do personagem voa e encolhe até a casinha da turma dele.
// Se ela já passou para o próximo personagem, não faz nada (a conta já foi feita).
function voarPara(casinha, atraso) {
  const indice = jogo.indice;
  const aindaAqui = () => jogo && !telas.jogo.hidden && jogo.indice === indice;
  setTimeout(() => {
    if (!aindaAqui()) return;
    const cartao = $("personagem");
    const a = cartao.getBoundingClientRect();
    const b = casinha.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    cartao.classList.remove("pula", "balanca");
    cartao.classList.add("voando");
    cartao.style.transform = `translate(${dx}px, ${dy}px) scale(0.2)`;
    setTimeout(() => {
      if (!aindaAqui()) return;
      cartao.classList.add("sumiu");
      desenharContas();
      reiniciarAnimacao(casinha, "certa");
    }, 450);
  }, atraso);
}

// ========== Verdade ou mentira? ==========

function mostrarVerdade() {
  const f = fato(jogo.rodada[jogo.indice]);
  $("fato-emoji").textContent = f.emoji;
  $("fato-texto").textContent = f.texto;
  $("fato-explica").hidden = true;
  reiniciarAnimacao($("cartao-verdade"), "pula");
  $("botao-dica").hidden = true;
  ["botao-verdade", "botao-mentira"].forEach((id) => {
    const b = $(id);
    b.disabled = false;
    b.classList.remove("certa", "errada", "apagada");
  });
}

function responderVerdade(disseVerdade) {
  if (!jogo || jogo.modo !== "verdade" || jogo.respondida) return;
  jogo.respondida = true;
  const f = fato(jogo.rodada[jogo.indice]);
  const acertou = disseVerdade === f.verdade;
  const certo = $(f.verdade ? "botao-verdade" : "botao-mentira");
  const escolhido = $(disseVerdade ? "botao-verdade" : "botao-mentira");
  ["botao-verdade", "botao-mentira"].forEach((id) => { $(id).disabled = true; });
  certo.classList.add("certa");
  if (!acertou) escolhido.classList.add("errada");

  const explica = $("fato-explica");
  explica.textContent = f.explica;
  explica.hidden = false;

  const aviso = $("aviso");
  if (acertou) {
    jogo.acertos++;
    aviso.textContent = `${elogio()} É ${f.verdade ? "verdade" : "mentira"}!`;
    aviso.className = "aviso bom";
    Sons.acerto();
    soltarConfete(25);
  } else {
    aviso.textContent = f.verdade ? "Era verdade! 👍" : "Era mentira! 👎";
    aviso.className = "aviso quase";
    Sons.erro();
  }
  desenharPlacar();
  terminarVez(acertou ? SEGUNDOS_ATE_PROXIMA.verdade : SEGUNDOS_ATE_PROXIMA_ERRO.verdade);
}

function maiuscula(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// ========== Comum a todos os modos ==========

function terminarVez(segundos) {
  $("botao-dica").hidden = true;
  const ultima = jogo.indice === jogo.rodada.length - 1;
  $("proxima").lastChild.textContent = ultima ? "Ver resultado 🏆" : "Próxima ➜";
  $("proxima").hidden = false;
  // O botão "Próxima" vai se enchendo como uma barra e, quando enche, passa sozinho.
  const botao = $("proxima");
  botao.style.setProperty("--espera", `${segundos}s`);
  reiniciarAnimacao(botao, "contando");
  timerProxima = setTimeout(() => proxima(true), segundos * 1000);
}

function elogio() {
  const frases = ["Acertou! 🎉", "Muito bem! 🌟", "Isso aí! 💖", "Arrasou! ✨", "Uau! 😄", "Que esperta! 😍"];
  return frases[Math.floor(Math.random() * frases.length)];
}

function proxima(semClique) {
  if (!jogo || !jogo.respondida || telas.jogo.hidden) return;
  pararTimer();
  if (!semClique) Sons.clique();
  if (jogo.indice < jogo.rodada.length - 1) {
    jogo.indice++;
    mostrarRodada();
  } else {
    mostrarResultado();
  }
}

// ---------- Resultado ----------

function mostrarResultado() {
  pararTimer();
  const total = jogo.rodada.length;
  let n;
  let valor;
  let unidade;

  if (jogo.modo === "quem") {
    n = estrelasDe(jogo.pontos, total * ESTRELAS_MAX_POR_PERSONAGEM);
    valor = jogo.pontos;
    unidade = "⭐";
    $("resumo").textContent = `Você descobriu ${jogo.acertos} de ${total} e ganhou ${jogo.pontos} ⭐.`;
  } else {
    n = estrelasDe(jogo.acertos, total);
    valor = jogo.acertos;
    unidade = "acertos";
    $("resumo").textContent = jogo.modo === "verdade"
      ? `Você acertou ${jogo.acertos} de ${total}.`
      : `Você colocou ${jogo.acertos} de ${total} no lugar certo.`;
  }

  const anterior = salvo.recordes[jogo.modo] || 0;
  if (valor > anterior) {
    salvo.recordes[jogo.modo] = valor;
    guardar();
    $("recorde").textContent = anterior ? `🏆 Novo recorde! (antes: ${anterior} ${unidade})` : "🏆 Primeiro recorde!";
  } else {
    $("recorde").textContent = `🏆 Recorde: ${anterior} ${unidade}`;
  }

  $("estrelas").innerHTML = [0, 1, 2]
    .map((i) => `<span class="estrela ${i < n ? "acesa" : ""}" style="animation-delay:${i * 0.25}s">⭐</span>`)
    .join("");
  const mensagens = ["", "Bom começo! 🌱", "Muito bem! 🎉", "Você conhece a turma toda! 🏆"];
  $("mensagem").textContent = mensagens[n];

  mostrarTela("fim");
  if (n >= 2) {
    Sons.vitoria();
    soltarConfete(120);
  }
}

// ---------- Confete ----------

const CORES_CONFETE = ["#ff6fa5", "#5b7fe0", "#ffd166", "#2fb57f", "#f39c34", "#e8577a"];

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
  const enfeites = ["🏘️", "🎾", "🚲", "⭐", "🏰", "🏡", "💖", "🌳"];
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

$("modo-quem").addEventListener("click", () => comecar("quem"));
$("modo-lugar").addEventListener("click", () => comecar("lugar"));
$("modo-lado").addEventListener("click", () => comecar("lado"));
$("modo-verdade").addEventListener("click", () => comecar("verdade"));
$("botao-verdade").addEventListener("click", () => responderVerdade(true));
$("botao-mentira").addEventListener("click", () => responderVerdade(false));
$("botao-dica").addEventListener("click", pedirDica);
$("proxima").addEventListener("click", () => proxima());
$("sair").addEventListener("click", () => { Sons.clique(); desenharInicio(); });
$("de-novo").addEventListener("click", () => comecar(jogo.modo));
$("inicio").addEventListener("click", () => { Sons.clique(); limparConfete(); desenharInicio(); });

desenharFundo();
desenharBotaoSom();
desenharInicio();
