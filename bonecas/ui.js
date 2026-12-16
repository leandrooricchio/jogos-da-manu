// Tela do jogo: a boneca na cena, as abas do guarda-roupa, as cores e a galeria de looks.
// Os desenhos ficam em desenhos.js.

const CHAVE_SALVO = "bonecas-manu";
const MAX_LOOKS = 12;
const $ = (id) => document.getElementById(id);
const copiar = (x) => JSON.parse(JSON.stringify(x));

// ---------- Abas do guarda-roupa ----------
// vista = recorte usado nas miniaturas daquela aba (x y largura altura, na área da boneca)

const ABAS = [
  { id: "bonecas", nome: "Bonecas", icone: "👧" },
  { id: "cabelo", nome: "Cabelo", icone: "💇" },
  { id: "blusa", nome: "Blusas", icone: "👚", lista: BLUSAS, vista: "50 140 100 92" },
  { id: "baixo", nome: "Saias e calças", icone: "👖", lista: BAIXOS, vista: "44 204 112 134" },
  { id: "vestido", nome: "Vestidos", icone: "👗", lista: VESTIDOS, vista: "30 146 140 206" },
  { id: "sapato", nome: "Sapatos", icone: "👟", lista: SAPATOS, vista: "68 280 64 74" },
  { id: "acessorio", nome: "Acessórios", icone: "🎀" },
  { id: "lugar", nome: "Lugares", icone: "🏞️" },
];

// ---------- Estado ----------

function bonecaPronta(id) {
  const p = achar(BONECAS, id) || BONECAS[0];
  return { pele: p.pele, olhos: p.olhos, cabelo: p.cabelo, cabeloCor: p.cabeloCor };
}

function estadoInicial() {
  return {
    boneca: bonecaPronta("lila"),
    nome: "Lila",
    roupa: { blusa: { id: "camiseta", cor: "#ff6fa5" }, baixo: { id: "saia", cor: "#6cc6ff" }, vestido: null, sapato: { id: "tenis", cor: "#ffffff" } },
    acessorios: { cabeca: { id: "laco", cor: "#ff6fa5" } },
    lugar: "quarto",
  };
}

function carregarSalvo() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_SALVO)) || {};
    return { atual: dados.atual || estadoInicial(), looks: dados.looks || [] };
  } catch (e) {
    return { atual: estadoInicial(), looks: [] };
  }
}

const salvo = carregarSalvo();
let estado = salvo.atual;
let abaAtual = "bonecas";
let ultimoAcessorio = null; // lugar do último acessório tocado (para a paleta de cores)

function guardar() {
  salvo.atual = estado;
  try {
    localStorage.setItem(CHAVE_SALVO, JSON.stringify(salvo));
  } catch (e) {
    // sem localStorage: o jogo funciona, só não lembra
  }
}

// ---------- Sons (feitos pelo navegador) ----------

let audio = null;
function som(notas) {
  try {
    if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === "suspended") audio.resume();
    notas.forEach(([freq, quando, dur]) => {
      const t = audio.currentTime + quando;
      const osc = audio.createOscillator();
      const ganho = audio.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t);
      ganho.gain.setValueAtTime(0.0001, t);
      ganho.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      ganho.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(ganho);
      ganho.connect(audio.destination);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    });
  } catch (e) {
    // sem som, tudo bem
  }
}
const somVestir = () => som([[660, 0, 0.12], [990, 0.07, 0.18]]);
const somTirar = () => som([[520, 0, 0.12], [390, 0.07, 0.16]]);
const somMagia = () => som([[523, 0, 0.2], [659, 0.08, 0.2], [784, 0.16, 0.2], [1047, 0.24, 0.35]]);

// ---------- Desenhar a cena ----------

function desenharPalco(comBrilho) {
  $("palco").innerHTML = desenharCena(estado);
  if (comBrilho) brilhar();
}

function brilhar() {
  const caixa = $("brilhos");
  for (let i = 0; i < 8; i++) {
    const s = document.createElement("span");
    s.textContent = ["✨", "⭐", "💖"][i % 3];
    s.style.left = `${25 + Math.random() * 50}%`;
    s.style.top = `${15 + Math.random() * 65}%`;
    s.style.animationDelay = `${Math.random() * 0.2}s`;
    s.addEventListener("animationend", () => s.remove());
    caixa.appendChild(s);
  }
}

// ---------- Guarda-roupa ----------

function desenharAbas() {
  $("abas").innerHTML = "";
  for (const aba of ABAS) {
    const b = document.createElement("button");
    b.className = "aba" + (aba.id === abaAtual ? " ativa" : "");
    b.innerHTML = `<span class="aba-icone">${aba.icone}</span><span>${aba.nome}</span>`;
    b.addEventListener("click", () => {
      abaAtual = aba.id;
      som([[880, 0, 0.06]]);
      desenharAbas();
      desenharItens();
    });
    $("abas").appendChild(b);
  }
}

// Miniatura: a boneca da Manu (sem roupa por cima) usando só aquela peça, recortada.
function miniatura(vista, estadoParcial, comCabelo) {
  const e = Object.assign({ boneca: estado.boneca, roupa: {}, acessorios: {} }, estadoParcial);
  return svg(vista, desenharBoneca(e, !comCabelo));
}

function cartao(titulo, desenho, escolhido, aoTocar) {
  const b = document.createElement("button");
  b.className = "item" + (escolhido ? " escolhido" : "");
  b.innerHTML = `<span class="item-desenho">${desenho}</span><span class="item-nome">${titulo}</span>`;
  b.addEventListener("click", aoTocar);
  return b;
}

function paleta(titulo, cores, atual, aoEscolher) {
  const caixa = document.createElement("div");
  caixa.className = "paleta";
  caixa.innerHTML = `<span class="paleta-titulo">${titulo}</span>`;
  for (const cor of cores) {
    const b = document.createElement("button");
    b.className = "cor" + (cor === atual ? " escolhida" : "");
    b.style.background = cor;
    b.setAttribute("aria-label", "Cor " + cor);
    b.addEventListener("click", () => aoEscolher(cor));
    caixa.appendChild(b);
  }
  return caixa;
}

function desenharItens() {
  const grade = $("itens");
  const cores = $("cores");
  grade.innerHTML = "";
  cores.innerHTML = "";
  const aba = achar(ABAS, abaAtual);

  if (abaAtual === "bonecas") {
    for (const p of BONECAS) {
      const pronta = bonecaPronta(p.id);
      const desenho = svg("34 24 132 150", desenharBoneca({ boneca: pronta, roupa: {}, acessorios: {} }));
      const igual = JSON.stringify(pronta) === JSON.stringify(estado.boneca);
      grade.appendChild(cartao(p.nome, desenho, igual, () => {
        const nomeAntigo = estado.nome;
        estado.boneca = pronta;
        if (!nomeAntigo || BONECAS.some((x) => x.nome === nomeAntigo)) estado.nome = p.nome;
        $("nome").value = estado.nome;
        mudou(true);
      }));
    }
    cores.appendChild(paleta("Pele", PELES, estado.boneca.pele, (c) => { estado.boneca.pele = c; mudou(true); }));
    cores.appendChild(paleta("Olhos", CORES_OLHOS, estado.boneca.olhos, (c) => { estado.boneca.olhos = c; mudou(true); }));
    return;
  }

  if (abaAtual === "cabelo") {
    for (const c of CABELOS) {
      const desenho = svg("8 0 184 240", desenharBoneca({ boneca: Object.assign({}, estado.boneca, { cabelo: c.id }), roupa: {}, acessorios: {} }));
      grade.appendChild(cartao(c.nome, desenho, estado.boneca.cabelo === c.id, () => { estado.boneca.cabelo = c.id; mudou(true); }));
    }
    cores.appendChild(paleta("Cor do cabelo", CORES_CABELO, estado.boneca.cabeloCor, (c) => { estado.boneca.cabeloCor = c; mudou(true); }));
    return;
  }

  if (abaAtual === "lugar") {
    for (const l of LUGARES) {
      grade.appendChild(cartao(l.nome, svg("0 0 300 360", l.desenho()), estado.lugar === l.id, () => { estado.lugar = l.id; mudou(true); }));
    }
    return;
  }

  if (abaAtual === "acessorio") {
    for (const a of ACESSORIOS) {
      const atual = estado.acessorios[a.lugar];
      const usando = !!atual && atual.id === a.id;
      const cor = usando && atual.cor ? atual.cor : a.cor;
      const acs = {};
      acs[a.lugar] = { id: a.id, cor: cor };
      grade.appendChild(cartao(a.nome, miniatura(a.vista, { acessorios: acs }, a.lugar === "cabeca" || a.lugar === "rosto"), usando, () => {
        if (usando) {
          estado.acessorios[a.lugar] = null;
          somTirar();
        } else {
          estado.acessorios[a.lugar] = { id: a.id, cor: a.cor };
          ultimoAcessorio = a.lugar;
        }
        mudou(!usando);
      }));
    }
    const atual = ultimoAcessorio && estado.acessorios[ultimoAcessorio];
    const item = atual && achar(ACESSORIOS, atual.id);
    if (item && !item.semCor) {
      cores.appendChild(paleta(`Cor: ${item.nome}`, CORES_ROUPA, atual.cor, (c) => { atual.cor = c; mudou(true); }));
    }
    return;
  }

  // Blusas, saias e calças, vestidos e sapatos
  const escolhida = estado.roupa[aba.id];
  for (const item of aba.lista) {
    const usando = !!escolhida && escolhida.id === item.id;
    const roupa = {};
    roupa[aba.id] = { id: item.id, cor: usando ? escolhida.cor : item.cor };
    grade.appendChild(cartao(item.nome, miniatura(aba.vista, { roupa: roupa }), usando, () => {
      if (usando) {
        estado.roupa[aba.id] = null;
        somTirar();
      } else {
        estado.roupa[aba.id] = { id: item.id, cor: item.cor };
        // vestido no lugar da blusa e da saia (e vice-versa)
        if (aba.id === "vestido") { estado.roupa.blusa = null; estado.roupa.baixo = null; }
        if (aba.id === "blusa" || aba.id === "baixo") estado.roupa.vestido = null;
      }
      mudou(!usando);
    }));
  }
  if (escolhida) {
    cores.appendChild(paleta("Escolha a cor", CORES_ROUPA, escolhida.cor, (c) => { escolhida.cor = c; mudou(true); }));
  }
}

// Toda mudança passa por aqui: guarda, redesenha e (se pedir) faz brilho e som de "vestir".
function mudou(comBrilho, tocarSom = comBrilho) {
  guardar();
  desenharPalco(comBrilho);
  desenharItens();
  if (tocarSom) somVestir();
}

// ---------- Botões ----------

const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];
const comCor = (item) => ({ id: item.id, cor: item.semCor ? undefined : sortear(CORES_ROUPA) });

function surpresa() {
  const roupa = { blusa: null, baixo: null, vestido: null, sapato: comCor(sortear(SAPATOS)) };
  if (Math.random() < 0.4) roupa.vestido = comCor(sortear(VESTIDOS));
  else {
    roupa.blusa = comCor(sortear(BLUSAS));
    roupa.baixo = comCor(sortear(BAIXOS));
  }
  const acessorios = {};
  for (const a of ACESSORIOS) {
    if (!acessorios[a.lugar] && Math.random() < 0.18) acessorios[a.lugar] = comCor(a);
  }
  estado.roupa = roupa;
  estado.acessorios = acessorios;
  estado.lugar = sortear(LUGARES).id;
  somMagia();
  mudou(true, false);
  brilhar();
}

function tirarTudo() {
  estado.roupa = { blusa: null, baixo: null, vestido: null, sapato: null };
  estado.acessorios = {};
  somTirar();
  mudou(false);
}

// ---------- Galeria de looks ----------

function desenharGaleria() {
  const g = $("galeria");
  g.innerHTML = "";
  $("galeria-vazia").hidden = salvo.looks.length > 0;
  salvo.looks.forEach((look, i) => {
    const caixa = document.createElement("div");
    caixa.className = "look";
    const abrir = document.createElement("button");
    abrir.className = "look-abrir";
    abrir.innerHTML = desenharCena(look) + `<span>${look.nome || "Sem nome"}</span>`;
    abrir.addEventListener("click", () => {
      estado = copiar(look);
      $("nome").value = estado.nome || "";
      somMagia();
      mudou(true, false);
    });
    // apagar precisa de dois toques, para não apagar sem querer
    const apagar = document.createElement("button");
    apagar.className = "look-apagar";
    apagar.textContent = "✕";
    apagar.setAttribute("aria-label", "Apagar look");
    apagar.addEventListener("click", () => {
      if (!apagar.classList.contains("certeza")) {
        apagar.classList.add("certeza");
        apagar.textContent = "Apagar?";
        setTimeout(() => { apagar.classList.remove("certeza"); apagar.textContent = "✕"; }, 2500);
        return;
      }
      salvo.looks.splice(i, 1);
      guardar();
      somTirar();
      desenharGaleria();
    });
    caixa.appendChild(abrir);
    caixa.appendChild(apagar);
    g.appendChild(caixa);
  });
}

function guardarLook() {
  salvo.looks.unshift(copiar(estado));
  if (salvo.looks.length > MAX_LOOKS) salvo.looks.length = MAX_LOOKS;
  guardar();
  somMagia();
  brilhar();
  desenharGaleria();
  const aviso = $("aviso");
  aviso.textContent = "💾 Look guardado!";
  aviso.classList.remove("aparece");
  void aviso.offsetWidth;
  aviso.classList.add("aparece");
}

// ---------- Começo ----------

$("nome").value = estado.nome || "";
$("nome").addEventListener("input", () => {
  estado.nome = $("nome").value;
  guardar();
});
$("surpresa").addEventListener("click", surpresa);
$("tirar").addEventListener("click", tirarTudo);
$("guardar").addEventListener("click", guardarLook);

desenharPalco(false);
desenharAbas();
desenharItens();
desenharGaleria();
