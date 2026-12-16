// Interface: desenha tudo e liga os cliques à lógica de game.js.
// X é sempre o Jogador 1; O é o Jogador 2 (ou o computador).

const CPU = "O";
const CHAVE_SALVO = "jogovelha-neve";

const tabuleiroEl = document.getElementById("tabuleiro");
const statusEl = document.getElementById("status");
const empatesEl = document.getElementById("pontos-empate");
const inputFoto = document.getElementById("input-foto");
const paineis = {
  X: document.getElementById("painel-X"),
  O: document.getElementById("painel-O"),
};

let estado = novoJogo();
let placar = { X: 0, O: 0, empate: 0 };
let primeiroAJogar = "X";
let cpuPensando = false;
let timerCpu = null;
let marcaDaFoto = "X"; // qual jogador clicou em "adicionar foto"

// ---------- Personagens e fotos salvas ----------

const salvo = carregarSalvo();
let fotos = salvo.fotos || [];          // [{ id, nome, img }]
let escolha = salvo.escolha || { X: "mimi", O: "pipo" };
corrigirEscolha();

function carregarSalvo() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_SALVO)) || {};
  } catch (e) {
    return {};
  }
}

function salvar() {
  try {
    localStorage.setItem(CHAVE_SALVO, JSON.stringify({ fotos, escolha }));
  } catch (erro) {
    console.warn("Não foi possível salvar (fotos grandes demais?)", erro);
  }
}

function todos() {
  return PERSONAGENS.concat(fotos);
}

function personagem(id) {
  return todos().find((p) => p.id === id);
}

// Garante que os dois jogadores têm personagens válidos e diferentes.
function corrigirEscolha() {
  for (const marca of ["X", "O"]) {
    const outro = escolha[marca === "X" ? "O" : "X"];
    if (!personagem(escolha[marca]) || escolha[marca] === outro) {
      escolha[marca] = todos().find((p) => p.id !== outro).id;
    }
  }
}

function avatarEl(p) {
  if (p.img) {
    const img = new Image();
    img.src = p.img;
    img.alt = "";
    img.className = "foto";
    return img;
  }
  const tmp = document.createElement("div");
  tmp.innerHTML = p.svg;
  return tmp.firstElementChild;
}

function nomeDe(marca) {
  return personagem(escolha[marca]).nome;
}

// ---------- Tabuleiro ----------

const casasEl = [];
for (let i = 0; i < 9; i++) {
  const btn = document.createElement("button");
  btn.className = "casa";
  btn.addEventListener("click", () => clicarCasa(i));
  tabuleiroEl.appendChild(btn);
  casasEl.push(btn);
}

function modo() {
  return document.querySelector('input[name="modo"]:checked').value;
}

function clicarCasa(i) {
  if (cpuPensando) return;
  if (modo() === "cpu" && estado.vez === CPU) return;

  const anterior = estado;
  estado = jogar(estado, i);
  if (estado === anterior) return;

  aposJogada();
}

function aposJogada() {
  if (estado.vencedor) {
    placar[estado.vencedor]++;
    if (estado.vencedor !== "empate") festejar();
  }
  render();

  if (!estado.vencedor && modo() === "cpu" && estado.vez === CPU) {
    cpuPensando = true;
    render();
    timerCpu = setTimeout(() => {
      cpuPensando = false;
      estado = jogar(estado, melhorJogada(estado.casas, CPU));
      aposJogada();
    }, 550);
  }
}

function cancelarCpu() {
  clearTimeout(timerCpu);
  cpuPensando = false;
}

// ---------- Desenho ----------

function render() {
  renderTabuleiro();
  renderPainel("X");
  renderPainel("O");
  renderStatus();
  empatesEl.textContent = placar.empate;
}

function renderTabuleiro() {
  estado.casas.forEach((valor, i) => {
    const el = casasEl[i];
    const conteudo = valor ? escolha[valor] : "";

    // Só troca o desenho se mudou, para a animação não repetir à toa.
    if (el.dataset.conteudo !== conteudo) {
      el.dataset.conteudo = conteudo;
      el.textContent = "";
      if (valor) el.appendChild(avatarEl(personagem(conteudo)));
    }

    el.classList.toggle("vencedora", Boolean(estado.linhaVencedora && estado.linhaVencedora.includes(i)));
    el.disabled = Boolean(valor || estado.vencedor || cpuPensando);
    el.setAttribute("aria-label", valor ? `Casa ${i + 1}: ${nomeDe(valor)}` : `Casa ${i + 1}, vazia`);
  });
}

function renderStatus() {
  if (estado.vencedor === "empate") {
    statusEl.textContent = "Deu velha! Empate ⛄";
  } else if (estado.vencedor) {
    statusEl.textContent = `${nomeDe(estado.vencedor)} venceu! 🎉`;
  } else if (cpuPensando) {
    statusEl.textContent = `${nomeDe(CPU)} está pensando...`;
  } else {
    statusEl.textContent = `Vez de ${nomeDe(estado.vez)}`;
  }
}

function renderPainel(marca) {
  const painel = paineis[marca];
  const outro = escolha[marca === "X" ? "O" : "X"];
  const p = personagem(escolha[marca]);

  painel.querySelector(".titulo").textContent =
    marca === "X" ? "Jogador 1" : modo() === "cpu" ? "Computador" : "Jogador 2";

  const destaque = painel.querySelector(".destaque");
  if (destaque.dataset.id !== p.id) {
    destaque.dataset.id = p.id;
    destaque.textContent = "";
    destaque.appendChild(avatarEl(p));
  }

  renderNome(painel.querySelector(".nome"), p);

  const v = placar[marca];
  painel.querySelector(".pontos").textContent = `${v} ${v === 1 ? "vitória" : "vitórias"}`;
  painel.classList.toggle("vez", !estado.vencedor && estado.vez === marca);
  painel.classList.toggle("venceu", estado.vencedor === marca);

  const opcoes = painel.querySelector(".opcoes");
  opcoes.textContent = "";

  for (const q of todos()) {
    const wrap = document.createElement("div");
    wrap.className = "opcao-wrap";

    const b = document.createElement("button");
    b.className = "opcao" + (q.id === p.id ? " escolhida" : "");
    b.title = q.descricao ? `${q.nome}, ${q.descricao}` : q.nome;
    b.setAttribute("aria-label", b.title);
    b.disabled = q.id === outro;
    b.append(avatarEl(q));
    b.addEventListener("click", () => {
      escolha[marca] = q.id;
      salvar();
      render();
    });
    wrap.append(b);

    if (q.img) {
      const x = document.createElement("button");
      x.className = "remover";
      x.textContent = "×";
      x.title = `Remover ${q.nome}`;
      x.setAttribute("aria-label", x.title);
      x.addEventListener("click", () => removerFoto(q.id));
      wrap.append(x);
    }

    opcoes.append(wrap);
  }

  const add = document.createElement("button");
  add.className = "opcao adicionar";
  add.textContent = "📷";
  add.title = "Adicionar uma imagem como personagem";
  add.setAttribute("aria-label", add.title);
  add.addEventListener("click", () => {
    marcaDaFoto = marca;
    inputFoto.click();
  });
  opcoes.append(add);
}

// Personagens de foto podem ter o nome editado.
function renderNome(el, p) {
  if (!p.img) {
    el.textContent = p.nome;
    return;
  }
  let input = el.querySelector("input");
  if (!input || input.dataset.id !== p.id) {
    input = document.createElement("input");
    input.dataset.id = p.id;
    input.maxLength = 20;
    input.title = "Clique para mudar o nome";
    input.setAttribute("aria-label", "Nome do personagem");
    input.addEventListener("input", () => {
      p.nome = input.value.trim() || "Sem nome";
      salvar();
      renderStatus();
    });
    el.textContent = "";
    el.appendChild(input);
  }
  if (document.activeElement !== input) input.value = p.nome;
}

// ---------- Fotos ----------

inputFoto.addEventListener("change", async () => {
  const arquivo = inputFoto.files[0];
  inputFoto.value = "";
  if (!arquivo) return;

  try {
    const img = await carregarImagem(arquivo);
    const foto = {
      id: "foto-" + Date.now(),
      nome: nomeDoArquivo(arquivo.name),
      img: reduzir(img, 180),
    };
    fotos.push(foto);
    escolha[marcaDaFoto] = foto.id;
    salvar();
    render();
  } catch (erro) {
    statusEl.textContent = "Não consegui abrir essa imagem 😿";
    console.error(erro);
  }
});

function carregarImagem(arquivo) {
  return new Promise((ok, falha) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); ok(img); };
    img.onerror = (e) => { URL.revokeObjectURL(url); falha(e); };
    img.src = url;
  });
}

// Encolhe a imagem para caber num quadrado, mantendo a transparência.
function reduzir(img, tamanho) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = tamanho;
  const escala = Math.min(tamanho / img.width, tamanho / img.height);
  const w = img.width * escala;
  const h = img.height * escala;
  canvas.getContext("2d").drawImage(img, (tamanho - w) / 2, (tamanho - h) / 2, w, h);
  return canvas.toDataURL("image/webp", 0.9);
}

function nomeDoArquivo(nome) {
  const limpo = nome.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim().slice(0, 20);
  return limpo ? limpo[0].toUpperCase() + limpo.slice(1) : "Amiguinho";
}

function removerFoto(id) {
  fotos = fotos.filter((f) => f.id !== id);
  corrigirEscolha();
  salvar();
  render();
}

// ---------- Neve e comemoração ----------

function criarNeve() {
  const neve = document.getElementById("neve");
  for (let i = 0; i < 60; i++) {
    const f = document.createElement("div");
    f.className = "floco";
    const tam = 3 + Math.random() * 7;
    f.style.width = f.style.height = tam + "px";
    f.style.left = Math.random() * 100 + "%";
    f.style.opacity = 0.5 + Math.random() * 0.5;
    f.style.animationDuration = 7 + Math.random() * 10 + "s";
    f.style.animationDelay = -Math.random() * 15 + "s";
    f.style.setProperty("--balanco", (Math.random() * 80 - 40).toFixed(0) + "px");
    neve.append(f);
  }
}

function festejar() {
  const festa = document.getElementById("festa");
  const r = tabuleiroEl.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const enfeites = ["❄️", "💖", "⭐", "✨", "💗", "☃️"];

  for (let i = 0; i < 28; i++) {
    const c = document.createElement("span");
    c.className = "confete";
    c.textContent = enfeites[i % enfeites.length];
    c.style.left = cx + "px";
    c.style.top = cy + "px";
    const ang = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 220;
    c.style.setProperty("--x", Math.cos(ang) * dist + "px");
    c.style.setProperty("--y", Math.sin(ang) * dist + "px");
    c.style.setProperty("--r", Math.random() * 360 - 180 + "deg");
    festa.append(c);
    setTimeout(() => c.remove(), 1700);
  }
}

// ---------- Botões ----------

document.getElementById("nova-partida").addEventListener("click", () => {
  cancelarCpu();
  // Alterna quem começa a cada partida.
  primeiroAJogar = primeiroAJogar === "X" ? "O" : "X";
  estado = novoJogo();
  estado.vez = primeiroAJogar;
  aposJogada();
});

document.getElementById("zerar-placar").addEventListener("click", () => {
  placar = { X: 0, O: 0, empate: 0 };
  render();
});

document.querySelectorAll('input[name="modo"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    cancelarCpu();
    placar = { X: 0, O: 0, empate: 0 };
    primeiroAJogar = "X";
    estado = novoJogo();
    aposJogada();
  });
});

criarNeve();
render();
