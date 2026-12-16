// Desenhos da boneca, das roupas, dos acessórios e dos lugares, todos em SVG.
// A boneca fica numa área de 200 x 360 (cabeça em cima, pés em y ~340).
//
// COMO CRIAR UMA PEÇA NOVA: copie um item de uma das listas (BLUSAS, BAIXOS, VESTIDOS,
// SAPATOS, ACESSORIOS...), mude o id, o nome e o desenho. Cada desenho recebe:
//   cor = a cor escolhida para a peça
//   b   = a boneca (b.pele, b.olhos, b.cabeloCor...), caso a peça precise dela

const CONTORNO = "#4a3b4b";
const L = `stroke="${CONTORNO}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;

let contadorIds = 0;
const novoId = () => "d" + ++contadorIds; // para clipPath, que precisa de um id único na página

// Clareia (f > 1) ou escurece (f < 1) uma cor "#rrggbb".
function tom(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const canal = (v) => Math.max(0, Math.min(255, Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1))));
  return "#" + [n >> 16, (n >> 8) & 255, n & 255].map((v) => canal(v).toString(16).padStart(2, "0")).join("");
}

const forma = (d, cor, extra = "") => `<path d="${d}" fill="${cor}" ${L} ${extra}/>`;
const bola = (cx, cy, r, cor, extra = "") => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${cor}" ${L} ${extra}/>`;
const elipse = (cx, cy, rx, ry, cor, extra = "") => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${cor}" ${L} ${extra}/>`;
const traco = (d, cor, largura = 2) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${largura}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Um "tubo" com contorno (braços, mangas compridas, alças)
const tubo = (d, cor, largura) => traco(d, CONTORNO, largura + 4) + traco(d, cor, largura);
const pontos = (lista, r, cor) => lista.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${cor}"/>`).join("");

function estrela(cx, cy, r, cor, contorno = true) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const raio = i % 2 ? r * 0.45 : r;
    const a = ((-90 + i * 36) * Math.PI) / 180;
    pts.push(`${(cx + raio * Math.cos(a)).toFixed(1)},${(cy + raio * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(" ")}" fill="${cor}" ${contorno ? L : ""}/>`;
}

function coracao(cx, cy, s, cor, contorno = true, extra = "") {
  const d = `M${cx} ${cy + s * 0.9} C${cx - s * 1.4} ${cy} ${cx - s * 0.9} ${cy - s * 1.1} ${cx} ${cy - s * 0.35} C${cx + s * 0.9} ${cy - s * 1.1} ${cx + s * 1.4} ${cy} ${cx} ${cy + s * 0.9} Z`;
  return `<path d="${d}" fill="${cor}" ${contorno ? L : ""} ${extra}/>`;
}

function flor(cx, cy, r, cor, miolo = "#ffd84d") {
  let s = "";
  for (let i = 0; i < 5; i++) {
    const a = ((i * 72 - 90) * Math.PI) / 180;
    s += bola((cx + r * Math.cos(a)).toFixed(1), (cy + r * Math.sin(a)).toFixed(1), r * 0.75, cor);
  }
  return s + bola(cx, cy, r * 0.6, miolo);
}

// ---------- Cores para escolher ----------

const PELES = ["#ffe3d1", "#f8cba8", "#e3ad84", "#c98c5e", "#9c6644", "#6e4530"];
const CORES_OLHOS = ["#5a3a24", "#2b6cb0", "#2f855a", "#2d2d3a", "#8a5cc7"];
const CORES_CABELO = ["#2b2024", "#6b4226", "#a8693a", "#f2c94c", "#d9622b", "#ff8fc7", "#a17be8", "#5bb8f5"];
const CORES_ROUPA = [
  "#ff6fa5", "#e53e5c", "#ff9f43", "#ffd93d", "#7bd389", "#2fbf71",
  "#6cc6ff", "#3b6fd8", "#a78bfa", "#7c3aed", "#ffffff", "#3a3a4a",
];

// ---------- Corpo ----------

const PERNAS = ["M84 232 L84 324 Q84 332 91 332 Q98 332 98 324 L98 232 Z", "M102 232 L102 324 Q102 332 109 332 Q116 332 116 324 L116 232 Z"];
const TRONCO = "M76 160 Q100 152 124 160 Q129 190 122 212 Q125 226 120 238 L80 238 Q75 226 78 212 Q71 190 76 160 Z";
const BRACOS = ["M79 166 Q64 196 64 236", "M121 166 Q136 196 136 236"];

function maos(b) {
  return bola(64, 240, 7, b.pele) + bola(136, 240, 7, b.pele);
}

function corpo(b) {
  return (
    PERNAS.map((d) => forma(d, b.pele)).join("") +
    elipse(89, 333, 9, 5, b.pele) + elipse(111, 333, 9, 5, b.pele) +
    BRACOS.map((d) => tubo(d, b.pele, 11)).join("") +
    maos(b) +
    forma("M93 132 L93 164 L107 164 L107 132 Z", b.pele) +
    forma(TRONCO, b.pele) +
    // collant clarinho por baixo de tudo (a boneca nunca fica sem roupa)
    forma("M79 172 Q100 178 121 172 Q126 192 121 212 Q124 226 120 240 L80 240 Q76 226 79 212 Q74 192 79 172 Z", "#f6f0fb") +
    traco("M83 172 L84 162 M117 172 L116 162", "#f6f0fb", 4) +
    elipse(100, 90, 48, 50, b.pele)
  );
}

function rosto(b) {
  const olho = (x) =>
    elipse(x, 100, 8, 10.5, b.olhos, `stroke-width="1.5"`) +
    `<circle cx="${x + 2.5}" cy="96" r="3.4" fill="#fff"/><circle cx="${x - 2.5}" cy="104" r="1.6" fill="#fff"/>` +
    // cílios: dois risquinhos no canto de fora de cada olho
    (x < 100 ? traco(`M${x - 6} 93 L${x - 11} 89 M${x - 8} 97 L${x - 13} 95`, CONTORNO, 2) : traco(`M${x + 6} 93 L${x + 11} 89 M${x + 8} 97 L${x + 13} 95`, CONTORNO, 2));
  return (
    olho(82) + olho(118) +
    traco("M74 78 Q81 74 88 77 M112 77 Q119 74 126 78", tom(b.cabeloCor, 0.8), 2.2) +
    `<ellipse cx="68" cy="116" rx="7" ry="4" fill="#ff8fb3" opacity=".55"/><ellipse cx="132" cy="116" rx="7" ry="4" fill="#ff8fb3" opacity=".55"/>` +
    forma("M92 120 Q100 130 108 120 Q100 124 92 120 Z", "#e8607d", `stroke-width="1.6"`)
  );
}

// ---------- Cabelos (parte de trás, atrás do corpo, e parte da frente, por cima) ----------

const FRANJA = "M50 98 Q45 38 100 37 Q155 38 150 98 Q147 78 137 69 Q125 82 105 71 Q90 84 70 73 Q58 80 50 98 Z";
const FRANJA_LADO = "M50 102 Q43 37 100 37 Q157 37 150 102 Q145 72 122 61 Q94 78 50 102 Z";
const TOPO = "M48 84 Q47 31 100 31 Q153 31 152 84 L150 104 L50 104 Z";

function cachos(cor, centros, r) {
  return centros.map(([x, y]) => bola(x, y, r, cor)).join("");
}

const CABELOS = [
  {
    id: "liso", nome: "Liso comprido",
    tras: (c) => forma("M46 82 Q45 29 100 29 Q155 29 154 82 L161 228 Q130 238 100 233 Q70 238 39 228 Z", c) +
      traco("M62 120 L58 220 M138 120 L142 220 M100 200 L100 230", tom(c, 0.82), 2),
    frente: (c) => forma(FRANJA_LADO, c) + traco("M70 52 Q86 46 104 48", tom(c, 1.3), 3),
  },
  {
    id: "rabo", nome: "Rabo de cavalo",
    tras: (c) => forma(TOPO, c) + forma("M140 48 Q196 58 186 150 Q180 196 158 216 Q170 160 150 104 Q146 76 140 48 Z", c) +
      traco("M168 90 Q178 140 166 190", tom(c, 0.82), 2),
    frente: (c) => forma(FRANJA, c) + bola(146, 54, 7, "#ff6fa5"),
  },
  {
    id: "chiquinha", nome: "Maria-chiquinha",
    tras: (c) => forma(TOPO, c) +
      forma("M56 82 Q14 92 20 160 Q24 198 46 208 Q36 150 62 104 Z", c) +
      forma("M144 82 Q186 92 180 160 Q176 198 154 208 Q164 150 138 104 Z", c),
    frente: (c) => forma(FRANJA, c) + bola(55, 88, 7, "#ff6fa5") + bola(145, 88, 7, "#ff6fa5"),
  },
  {
    id: "coque", nome: "Coque",
    tras: (c) => bola(100, 26, 24, c) + forma(TOPO, c),
    frente: (c) => forma(FRANJA, c) + traco("M84 30 Q100 36 116 30", "#ff6fa5", 5) + traco("M90 18 Q100 10 112 16", tom(c, 1.3), 3),
  },
  {
    id: "cacheado", nome: "Cacheado",
    tras: (c) => cachos(c, [[52, 60], [40, 96], [38, 134], [44, 170], [58, 196], [148, 60], [160, 96], [162, 134], [156, 170], [142, 196], [74, 36], [100, 28], [126, 36]], 24),
    frente: (c) => cachos(c, [[56, 82], [64, 60], [82, 46], [100, 42], [118, 46], [136, 60], [144, 82], [78, 66], [100, 60], [122, 66]], 14),
  },
  {
    id: "curtinho", nome: "Curtinho",
    tras: (c) => forma("M46 82 Q45 29 100 29 Q155 29 154 82 L158 148 Q132 158 100 154 Q68 158 42 148 Z", c),
    frente: (c) => forma(FRANJA_LADO, c) + traco("M70 52 Q86 46 104 48", tom(c, 1.3), 3),
  },
  {
    id: "trancas", nome: "Tranças",
    tras: (c) => forma(TOPO, c),
    frente: (c) => {
      let s = forma(FRANJA, c);
      for (const x of [56, 144]) {
        for (let y = 112; y <= 212; y += 14) s += elipse(x + (x < 100 ? 4 : -4) * ((y - 112) / 100), y, 9, 9, c);
        s += bola(x + (x < 100 ? 4 : -4), 224, 5, "#ff6fa5");
      }
      return s;
    },
  },
];

// ---------- Bonecas prontas ----------

const BONECAS = [
  { id: "lila", nome: "Lila", pele: PELES[0], olhos: CORES_OLHOS[1], cabelo: "liso", cabeloCor: CORES_CABELO[3] },
  { id: "bia", nome: "Bia", pele: PELES[2], olhos: CORES_OLHOS[0], cabelo: "cacheado", cabeloCor: CORES_CABELO[1] },
  { id: "nina", nome: "Nina", pele: PELES[1], olhos: CORES_OLHOS[2], cabelo: "rabo", cabeloCor: CORES_CABELO[4] },
  { id: "zoe", nome: "Zoe", pele: PELES[4], olhos: CORES_OLHOS[3], cabelo: "trancas", cabeloCor: CORES_CABELO[0] },
  { id: "malu", nome: "Malu", pele: PELES[3], olhos: CORES_OLHOS[0], cabelo: "chiquinha", cabeloCor: CORES_CABELO[5] },
  { id: "kika", nome: "Kika", pele: PELES[5], olhos: CORES_OLHOS[4], cabelo: "coque", cabeloCor: CORES_CABELO[6] },
];

// ---------- Blusas ----------

const CORPO_BLUSA = "M74 160 Q100 152 126 160 L129 172 Q127 196 125 220 L75 220 Q73 196 71 172 Z";
const MANGAS_CURTAS = ["M77 161 Q65 169 60 188 L73 193 Q75 181 81 174 Z", "M123 161 Q135 169 140 188 L127 193 Q125 181 119 174 Z"];
const gola = (b) => forma("M90 156 Q100 168 110 156 Z", b.pele, `stroke-width="1.5"`);

const BLUSAS = [
  {
    id: "camiseta", nome: "Camiseta", cor: "#ff6fa5",
    desenho: (c, b) => MANGAS_CURTAS.map((d) => forma(d, c)).join("") + forma(CORPO_BLUSA, c) + gola(b) + coracao(100, 188, 9, "#fff"),
  },
  {
    id: "regata", nome: "Regata", cor: "#7bd389",
    desenho: (c) => forma("M82 158 L86 172 Q100 180 114 172 L118 158 Q127 162 127 172 Q127 196 125 220 L75 220 Q73 196 73 172 Q73 162 82 158 Z", c) +
      traco("M80 206 L120 206", tom(c, 0.85), 3),
  },
  {
    id: "babado", nome: "Blusa de babado", cor: "#ffffff",
    desenho: (c, b) => bola(74, 170, 12, c) + bola(126, 170, 12, c) + forma(CORPO_BLUSA, c) + gola(b) +
      forma("M75 212 Q81 226 88 212 Q94 226 100 212 Q106 226 112 212 Q119 226 125 212 L125 206 L75 206 Z", tom(c, 0.93)) +
      pontos([[92, 180], [108, 180], [100, 194]], 2.5, "#ff8fb3"),
  },
  {
    id: "moletom", nome: "Moletom", cor: "#a78bfa",
    desenho: (c, b) => forma("M84 156 Q100 146 116 156 Q114 166 100 166 Q86 166 84 156 Z", tom(c, 0.85)) +
      tubo("M79 166 Q65 194 64 226", c, 15) + tubo("M121 166 Q135 194 136 226", c, 15) +
      forma(CORPO_BLUSA, c) + gola(b) + forma("M86 196 L114 196 L117 214 L83 214 Z", tom(c, 0.88)) +
      traco("M95 160 L94 180 M105 160 L106 180", "#fff", 2),
  },
  {
    id: "listrada", nome: "Listrada", cor: "#3b6fd8",
    desenho: (c, b) => {
      const id = novoId();
      const listras = [170, 184, 198, 212].map((y) => `<rect x="60" y="${y}" width="80" height="7" fill="#fff"/>`).join("");
      const tudo = MANGAS_CURTAS.join(" ") + " " + CORPO_BLUSA;
      return `<clipPath id="${id}"><path d="${tudo}"/></clipPath>` + forma(tudo, c) + `<g clip-path="url(#${id})">${listras}</g>` +
        `<path d="${tudo}" fill="none" ${L}/>` + gola(b);
    },
  },
  {
    id: "cropped", nome: "Cropped de estrela", cor: "#ffd93d",
    desenho: (c, b) => MANGAS_CURTAS.map((d) => forma(d, c)).join("") +
      forma("M74 160 Q100 152 126 160 L129 172 Q128 186 126 198 L74 198 Q72 186 71 172 Z", c) + gola(b) + estrela(100, 180, 10, "#fff"),
  },
];

// ---------- Saias e calças ----------

const cos = (c) => forma("M78 210 L122 210 L122 219 L78 219 Z", tom(c, 0.85));

const BAIXOS = [
  {
    id: "saia", nome: "Saia rodada", cor: "#ff6fa5",
    desenho: (c) => forma("M78 214 L122 214 L142 264 Q100 276 58 264 Z", c) + traco("M90 222 L82 266 M110 222 L118 266 M100 222 L100 270", tom(c, 0.85), 2) + cos(c),
  },
  {
    id: "tutu", nome: "Tutu de bailarina", cor: "#ffb3d1",
    desenho: (c) => {
      // uma camada de tule: borda de baixo em "ondinhas"
      const babado = (y, larg, cor) => {
        const w = (2 * larg) / 8;
        let d = `M${100 - larg} ${y}`;
        for (let i = 0; i < 8; i++) d += ` Q${100 - larg + (i + 0.5) * w} ${y + 12} ${100 - larg + (i + 1) * w} ${y}`;
        return forma(d + " L120 212 L80 212 Z", cor);
      };
      return forma("M80 212 L120 212 L148 246 Q100 262 52 246 Z", c) + babado(246, 48, tom(c, 1.25)) + babado(240, 40, c) + cos(c) +
        pontos([[86, 232], [100, 238], [114, 232], [72, 244], [128, 244]], 1.8, "#fff");
    },
  },
  {
    id: "calca", nome: "Calça", cor: "#3b6fd8",
    desenho: (c) => forma("M78 214 L122 214 L121 324 L102 324 L100 244 L98 324 L79 324 Z", c) +
      traco("M100 220 L100 240 M86 226 Q92 232 96 226", tom(c, 0.8), 2) + cos(c),
  },
  {
    id: "short", nome: "Shortinho", cor: "#6cc6ff",
    desenho: (c) => forma("M78 214 L122 214 L124 256 L102 256 L100 240 L98 256 L76 256 Z", c) +
      traco("M78 250 L98 250 M102 250 L124 250", tom(c, 0.8), 2) + cos(c),
  },
  {
    id: "longa", nome: "Saia longa", cor: "#7c3aed",
    desenho: (c) => forma("M78 214 L122 214 L136 320 Q100 330 64 320 Z", c) +
      [[86, 250], [112, 266], [92, 292], [118, 306], [78, 312]].map(([x, y]) => flor(x, y, 4, "#fff")).join("") + cos(c),
  },
  {
    id: "legging", nome: "Legging de estrelinhas", cor: "#3a3a4a",
    desenho: (c) => forma("M79 214 L121 214 L117 326 L102 326 L100 246 L98 326 L83 326 Z", c) +
      [[90, 240], [110, 262], [90, 288], [110, 310], [92, 314], [109, 236]].map(([x, y]) => estrela(x, y, 4, "#ffd93d", false)).join("") + cos(c),
  },
];

// ---------- Vestidos (no lugar da blusa e da saia) ----------

const CORPETE = "M76 160 Q100 154 124 160 L123 214 L77 214 Z";

const VESTIDOS = [
  {
    id: "princesa", nome: "Vestido de princesa", cor: "#6cc6ff",
    desenho: (c, b) => forma("M78 208 L122 208 Q164 280 162 336 Q100 350 38 336 Q36 280 78 208 Z", c) +
      forma("M78 208 L122 208 Q146 250 150 280 Q100 296 50 280 Q54 250 78 208 Z", tom(c, 1.2)) +
      bola(72, 168, 13, tom(c, 1.2)) + bola(128, 168, 13, tom(c, 1.2)) + forma(CORPETE, c) + gola(b) +
      pontos([[70, 312], [96, 324], [126, 316], [150, 326], [58, 290], [110, 300], [140, 296]], 2.2, "#fff") +
      forma("M100 214 L86 206 L86 222 Z M100 214 L114 206 L114 222 Z", "#fff") + bola(100, 214, 4, "#fff"),
  },
  {
    id: "festa", nome: "Vestido de festa", cor: "#e53e5c",
    desenho: (c) => forma("M80 166 Q100 174 120 166 L123 214 L77 214 Z", c) + forma("M78 212 L122 212 L148 268 Q100 282 52 268 Z", c) +
      [[86, 186], [112, 196], [96, 204], [70, 256], [100, 266], [130, 254], [88, 236], [116, 240]].map(([x, y]) => estrela(x, y, 3.5, "#ffd93d", false)).join("") +
      traco("M80 166 Q100 174 120 166", "#fff", 2),
  },
  {
    id: "verao", nome: "Vestido de verão", cor: "#ffd93d",
    desenho: (c) => traco("M84 172 L84 158 M116 172 L116 158", c, 4) +
      forma("M80 172 Q100 180 120 172 L124 212 L144 282 Q100 294 56 282 L76 212 Z", c) +
      [[90, 190], [110, 196], [100, 230], [78, 262], [118, 252], [96, 272], [132, 274]].map(([x, y]) => flor(x, y, 4, "#fff", "#ff6fa5")).join(""),
  },
  {
    id: "sereia", nome: "Sereia", cor: "#2fbf71",
    desenho: (c) => {
      let escamas = "";
      for (let y = 228; y <= 300; y += 14) for (let x = 86; x <= 114; x += 10) escamas += traco(`M${x - 5} ${y} Q${x} ${y + 7} ${x + 5} ${y}`, tom(c, 0.75), 1.8);
      return forma("M80 214 L120 214 Q126 270 110 318 L136 344 Q118 340 100 332 Q82 340 64 344 L90 318 Q74 270 80 214 Z", c) + escamas +
        forma("M80 174 Q90 164 100 176 Q110 164 120 174 L118 190 Q100 196 82 190 Z", "#ff8fb3") +
        traco("M90 168 L90 188 M110 168 L110 188", tom("#ff8fb3", 0.8), 1.5) + forma("M78 208 L122 208 L122 218 L78 218 Z", tom(c, 0.8));
    },
  },
  {
    id: "bailarina", nome: "Bailarina", cor: "#ffb3d1",
    desenho: (c) => forma("M82 162 L86 172 Q100 178 114 172 L118 162 Q124 166 124 172 L122 214 L78 214 L76 172 Q76 166 82 162 Z", c) +
      forma("M70 212 L130 212 L156 240 Q100 254 44 240 Z", tom(c, 1.25)) + forma("M74 210 L126 210 L148 234 Q100 248 52 234 Z", c) +
      pontos([[100, 192], [92, 200], [108, 200], [100, 208]], 2, "#fff"),
  },
  {
    id: "jardineira", nome: "Jardineira", cor: "#3b6fd8",
    desenho: (c) => tubo("M84 160 L86 192 M116 160 L114 192", c, 5) + bola(86, 192, 3, "#ffd93d") + bola(114, 192, 3, "#ffd93d") +
      forma("M84 190 L116 190 L120 214 L80 214 Z", c) + forma("M78 212 L122 212 L123 286 L102 286 L100 250 L98 286 L77 286 Z", c) +
      forma("M92 196 L108 196 L108 208 L92 208 Z", tom(c, 0.85)) + coracao(100, 202, 4, "#ff6fa5", false),
  },
];

// ---------- Sapatos ----------

const pe = (x) => `M${x - 10} 322 L${x + 10} 322 L${x + 11} 335 Q${x + 12} 342 ${x + 4} 342 L${x - 11} 342 Q${x - 13} 335 ${x - 10} 322 Z`;

const SAPATOS = [
  {
    id: "tenis", nome: "Tênis", cor: "#ffffff",
    desenho: (c) => [91, 109].map((x) => forma(pe(x), c) + forma(`M${x - 12} 337 L${x + 12} 337 L${x + 12} 343 L${x - 12} 343 Z`, "#ff6fa5") +
      traco(`M${x - 5} 326 L${x + 5} 326 M${x - 5} 330 L${x + 5} 330`, "#ff6fa5", 1.5)).join(""),
  },
  {
    id: "sapatilha", nome: "Sapatilha", cor: "#ff6fa5",
    desenho: (c) => [91, 109].map((x) => forma(`M${x - 10} 332 L${x + 10} 332 Q${x + 12} 342 ${x + 4} 342 L${x - 11} 342 Q${x - 13} 340 ${x - 10} 332 Z`, c) +
      forma(`M${x} 334 L${x - 5} 331 L${x - 5} 337 Z M${x} 334 L${x + 5} 331 L${x + 5} 337 Z`, "#fff")).join(""),
  },
  {
    id: "botas", nome: "Botas", cor: "#a8693a",
    desenho: (c) => [91, 109].map((x) => forma(`M${x - 10} 290 L${x + 10} 290 L${x + 11} 335 Q${x + 12} 342 ${x + 4} 342 L${x - 11} 342 Q${x - 13} 335 ${x - 10} 290 Z`, c) +
      forma(`M${x - 11} 288 L${x + 11} 288 L${x + 11} 298 L${x - 11} 298 Z`, tom(c, 1.3))).join(""),
  },
  {
    id: "sandalia", nome: "Sandália", cor: "#ffd93d",
    desenho: (c) => [91, 109].map((x) => forma(`M${x - 12} 338 L${x + 12} 338 L${x + 12} 343 L${x - 12} 343 Z`, c) +
      traco(`M${x - 9} 338 L${x + 2} 326 L${x + 9} 338 M${x - 9} 324 L${x + 9} 324`, c, 3)).join(""),
  },
  {
    id: "cristal", nome: "Sapato de cristal", cor: "#cdeffd",
    desenho: (c) => [91, 109].map((x) => forma(`M${x - 10} 328 L${x + 10} 328 Q${x + 12} 342 ${x + 4} 342 L${x - 11} 342 Q${x - 13} 338 ${x - 10} 328 Z`, c, `fill-opacity=".85"`) +
      estrela(x + 3, 333, 3, "#fff", false) + forma(`M${x + 6} 342 L${x + 10} 342 L${x + 9} 348 L${x + 7} 348 Z`, c)).join(""),
  },
  {
    id: "patins", nome: "Patins", cor: "#a78bfa",
    desenho: (c) => [91, 109].map((x) => forma(`M${x - 10} 300 L${x + 10} 300 L${x + 11} 335 Q${x + 12} 340 ${x + 4} 340 L${x - 11} 340 Q${x - 13} 335 ${x - 10} 300 Z`, c) +
      forma(`M${x - 13} 340 L${x + 13} 340 L${x + 13} 344 L${x - 13} 344 Z`, "#fff") +
      bola(x - 7, 349, 4.5, "#ffd93d") + bola(x + 7, 349, 4.5, "#ffd93d") + traco(`M${x - 5} 306 L${x + 5} 306 M${x - 5} 312 L${x + 5} 312 M${x - 5} 318 L${x + 5} 318`, "#fff", 1.6)).join(""),
  },
];

// ---------- Acessórios ----------
// Cada acessório ocupa um "lugar" (cabeca, rosto, pescoco, mao, costas): só cabe um por lugar.
// "atras" é desenhado atrás da boneca, "frente" por cima. "vista" é o recorte da miniatura.
// semCor: true = a peça tem cores fixas (não aparece a paleta).

const ACESSORIOS = [
  { id: "laco", nome: "Laço", lugar: "cabeca", cor: "#ff6fa5", vista: "86 10 100 80",
    frente: (c) => forma("M136 44 L116 30 L118 60 Z", c) + forma("M136 44 L156 30 L154 60 Z", c) + bola(136, 45, 6, tom(c, 0.85)) },
  { id: "coroa", nome: "Coroa", lugar: "cabeca", semCor: true, vista: "50 -6 100 70",
    frente: () => forma("M72 44 L72 16 L86 30 L100 8 L114 30 L128 16 L128 44 Z", "#ffd34d") + bola(100, 34, 5, "#e53e5c") + bola(84, 37, 3.5, "#6cc6ff") + bola(116, 37, 3.5, "#6cc6ff") },
  { id: "tiara", nome: "Tiara de flores", lugar: "cabeca", cor: "#ff6fa5", vista: "40 10 120 70",
    frente: (c) => traco("M56 62 Q100 22 144 62", "#7bd389", 4) + [[58, 58], [76, 40], [100, 32], [124, 40], [142, 58]].map(([x, y], i) => flor(x, y, 5.5, i % 2 ? "#fff" : c)).join("") },
  { id: "chapeu", nome: "Chapéu de sol", lugar: "cabeca", cor: "#ffd93d", vista: "20 -6 160 80",
    frente: (c) => forma("M64 46 Q64 6 100 6 Q136 6 136 46 Z", c) + elipse(100, 48, 74, 13, c) + forma("M64 34 L136 34 L136 44 L64 44 Z", "#ff6fa5") + flor(128, 38, 5, "#fff") },
  { id: "gatinho", nome: "Orelhinhas de gato", lugar: "cabeca", cor: "#3a3a4a", vista: "40 10 120 70",
    frente: (c) => traco("M54 74 Q100 20 146 74", c, 6) + forma("M58 54 L62 22 L84 40 Z", c) + forma("M142 54 L138 22 L116 40 Z", c) +
      forma("M63 48 L65 31 L77 41 Z M137 48 L135 31 L123 41 Z", "#ff8fb3", `stroke-width="0"`) },
  { id: "unicornio", nome: "Chifre de unicórnio", lugar: "cabeca", semCor: true, vista: "50 -10 100 80",
    frente: () => forma("M90 42 L100 0 L110 42 Z", "#ffe27a") + traco("M93 32 L107 26 M95 22 L105 17 M97 12 L103 9", "#f0a830", 2) +
      forma("M66 50 L70 26 L84 42 Z", "#ffb3d1") + forma("M134 50 L130 26 L116 42 Z", "#ffb3d1") + flor(80, 44, 5, "#a78bfa") + flor(120, 44, 5, "#6cc6ff") },
  { id: "oculos-coracao", nome: "Óculos de coração", lugar: "rosto", cor: "#e53e5c", vista: "55 75 90 50",
    frente: (c) => coracao(82, 101, 12, c, true, `fill-opacity=".85"`) + coracao(118, 101, 12, c, true, `fill-opacity=".85"`) + traco("M94 98 Q100 94 106 98", CONTORNO, 2.5) },
  { id: "oculos", nome: "Óculos redondos", lugar: "rosto", cor: "#3a3a4a", vista: "55 75 90 50",
    frente: (c) => `<circle cx="82" cy="100" r="13" fill="#fff" fill-opacity=".25" stroke="${c}" stroke-width="3"/><circle cx="118" cy="100" r="13" fill="#fff" fill-opacity=".25" stroke="${c}" stroke-width="3"/>` + traco("M95 98 Q100 94 105 98", c, 3) },
  { id: "perolas", nome: "Colar de pérolas", lugar: "pescoco", semCor: true, vista: "70 145 60 40",
    frente: () => [[86, 160], [89, 166], [94, 170], [100, 172], [106, 170], [111, 166], [114, 160]].map(([x, y]) => bola(x, y, 3.2, "#fffaf0", `stroke-width="1"`)).join("") },
  { id: "colar-coracao", nome: "Colar de coração", lugar: "pescoco", cor: "#ff6fa5", vista: "70 145 60 50",
    frente: (c) => traco("M86 158 Q100 178 114 158", "#ffd34d", 1.6) + coracao(100, 178, 7, c) },
  { id: "bolsa", nome: "Bolsa", lugar: "mao", cor: "#e53e5c", vista: "36 220 56 60",
    frente: (c) => traco("M54 252 Q64 224 74 252", CONTORNO, 3) + forma("M48 248 L80 248 L82 274 L46 274 Z", c) + bola(64, 258, 3, "#ffd34d") },
  { id: "varinha", nome: "Varinha mágica", lugar: "mao", semCor: true, vista: "120 150 60 100",
    frente: () => traco("M136 246 L160 180", CONTORNO, 5) + traco("M136 246 L160 180", "#ffffff", 2.5) + estrela(162, 172, 15, "#ffd34d") +
      pontos([[178, 160], [148, 160], [172, 192]], 2, "#ffd34d") },
  { id: "sorvete", nome: "Sorvete", lugar: "mao", cor: "#ff8fb3", vista: "116 180 44 70",
    frente: (c) => forma("M128 224 L144 224 L136 254 Z", "#e8b16a") + traco("M131 232 L141 232 M133 240 L139 240", "#c98a3f", 1.5) +
      bola(136, 218, 10, c) + bola(136, 204, 8, "#fff7e0") + bola(137, 195, 3, "#e53e5c") },
  { id: "microfone", nome: "Microfone", lugar: "mao", semCor: true, vista: "116 186 46 64",
    frente: () => forma("M134 248 L138 210 L145 211 L142 249 Z", "#3a3a4a") + bola(142, 203, 10, "#c9ccd3") + traco("M135 200 L149 206 M134 206 L148 211", "#9aa0a6", 1.5) },
  { id: "balao", nome: "Balão", lugar: "mao", cor: "#e53e5c", vista: "120 60 70 190",
    frente: (c) => traco("M136 240 Q150 190 164 128", CONTORNO, 1.5) + elipse(166, 100, 22, 27, c) + forma("M162 127 L170 127 L166 120 Z", c) +
      `<ellipse cx="158" cy="90" rx="5" ry="8" fill="#fff" opacity=".5"/>` },
  { id: "asas", nome: "Asas de fada", lugar: "costas", cor: "#9fd8ff", vista: "10 110 180 140",
    atras: (c) => [elipse(62, 172, 40, 26, c, `fill-opacity=".8" transform="rotate(-25 62 172)"`), elipse(138, 172, 40, 26, c, `fill-opacity=".8" transform="rotate(25 138 172)"`),
      elipse(72, 214, 26, 16, c, `fill-opacity=".8" transform="rotate(30 72 214)"`), elipse(128, 214, 26, 16, c, `fill-opacity=".8" transform="rotate(-30 128 214)"`)].join("") +
      pontos([[48, 166], [62, 178], [152, 166], [138, 178], [70, 214], [130, 214]], 2, "#fff") },
  { id: "capa", nome: "Capa", lugar: "costas", cor: "#e53e5c", vista: "30 140 140 200",
    atras: (c) => forma("M72 158 L128 158 L156 322 Q100 334 44 322 Z", c),
    frente: (c) => forma("M78 156 L72 170 L90 164 Z M122 156 L128 170 L110 164 Z", tom(c, 0.8)) + bola(100, 160, 4, "#ffd34d") },
  { id: "mochila", nome: "Mochila", lugar: "costas", cor: "#2fbf71", vista: "40 140 120 110",
    atras: (c) => forma("M60 170 Q60 150 100 150 Q140 150 140 170 L142 232 L58 232 Z", c),
    frente: (c) => tubo("M84 160 Q80 190 82 220 M116 160 Q120 190 118 220", c, 5) },
];

// ---------- Lugares (fundo) ----------
// Área de 300 x 360; a boneca fica no meio (deslocada 50 para a direita).

const LUGARES = [
  { id: "quarto", nome: "Quarto",
    desenho: () => `<rect width="300" height="360" fill="#ffe3f1"/>` + `<rect y="300" width="300" height="60" fill="#e9c9a8"/>` +
      `<rect x="20" y="40" width="70" height="80" rx="6" fill="#bfe3ff" stroke="#fff" stroke-width="6"/>` + traco("M55 40 L55 120 M20 80 L90 80", "#fff", 5) +
      `<rect x="208" y="60" width="64" height="48" rx="4" fill="#fff"/>` + coracao(240, 86, 12, "#ff6fa5", false) +
      `<ellipse cx="150" cy="338" rx="110" ry="16" fill="#ffb3d1"/>` + pontos([[130, 20], [180, 30], [250, 150], [30, 170]], 3, "#fff") },
  { id: "praia", nome: "Praia",
    desenho: () => `<rect width="300" height="360" fill="#9fe0ff"/>` + `<circle cx="250" cy="56" r="28" fill="#ffe066"/>` +
      `<rect y="230" width="300" height="70" fill="#3fb6e8"/>` + traco("M0 250 Q20 244 40 250 T80 250 T120 250 T160 250 T200 250 T240 250 T280 250 T320 250", "#fff", 3) +
      `<rect y="290" width="300" height="70" fill="#f7dc9b"/>` + traco("M40 300 L40 210", "#8b5a2b", 4) + `<path d="M0 214 Q40 170 80 214 Z" fill="#ff6fa5"/>` +
      estrela(250, 330, 9, "#ff9f43") },
  { id: "jardim", nome: "Jardim",
    desenho: () => `<rect width="300" height="360" fill="#c9ecff"/>` + `<circle cx="50" cy="50" r="24" fill="#ffe066"/>` +
      `<path d="M0 270 Q80 220 160 262 Q230 230 300 260 L300 360 L0 360 Z" fill="#8fd694"/>` + `<rect y="310" width="300" height="50" fill="#6cc070"/>` +
      `<rect x="236" y="170" width="14" height="110" fill="#8b5a2b"/>` + `<circle cx="243" cy="150" r="40" fill="#4caf50"/>` +
      [[30, 320], [60, 340], [200, 330], [270, 344], [16, 290], [282, 300]].map(([x, y], i) => flor(x, y, 6, ["#ff6fa5", "#fff", "#ffd93d"][i % 3])).join("") },
  { id: "castelo", nome: "Castelo",
    desenho: () => `<rect width="300" height="360" fill="#d9c6ff"/>` + pontos([[30, 30], [90, 60], [270, 40], [200, 20]], 2.5, "#fff") +
      `<path d="M10 300 L10 120 L30 100 L50 120 L50 160 L250 160 L250 120 L270 100 L290 120 L290 300 Z" fill="#f3e9ff" stroke="#b9a3e3" stroke-width="3"/>` +
      `<path d="M2 124 L30 84 L58 124 Z M242 124 L270 84 L298 124 Z" fill="#a78bfa"/>` + `<rect x="22" y="180" width="16" height="26" rx="8" fill="#b9a3e3"/><rect x="262" y="180" width="16" height="26" rx="8" fill="#b9a3e3"/>` +
      `<rect y="300" width="300" height="60" fill="#c3b1e8"/>` + `<path d="M120 360 L130 300 L170 300 L180 360 Z" fill="#e85d8a"/>` },
  { id: "palco", nome: "Palco",
    desenho: () => `<rect width="300" height="360" fill="#3b2a5c"/>` + `<path d="M60 0 L20 300 L120 300 Z M240 0 L180 300 L280 300 Z" fill="#fff6c9" opacity=".18"/>` +
      `<path d="M0 0 L60 0 Q40 180 70 360 L0 360 Z M300 0 L240 0 Q260 180 230 360 L300 360 Z" fill="#d6304f"/>` +
      `<rect y="300" width="300" height="60" fill="#8b5a2b"/>` + [[100, 30], [150, 18], [200, 30], [126, 60], [176, 60]].map(([x, y]) => estrela(x, y, 7, "#ffd34d", false)).join("") },
  { id: "noite", nome: "Noite estrelada",
    desenho: () => `<rect width="300" height="360" fill="#1d2b64"/>` + `<circle cx="240" cy="60" r="30" fill="#fff6c9"/><circle cx="252" cy="52" r="26" fill="#1d2b64"/>` +
      [[30, 40], [80, 90], [140, 30], [190, 110], [40, 180], [270, 170], [110, 150], [20, 260], [280, 250]].map(([x, y], i) => estrela(x, y, i % 2 ? 4 : 6, "#ffe066", false)).join("") +
      `<path d="M0 300 Q150 270 300 300 L300 360 L0 360 Z" fill="#2f4590"/>` },
];

// ---------- Montar a boneca inteira ----------
// estado = { boneca: {pele, olhos, cabelo, cabeloCor}, roupa: {blusa, baixo, vestido, sapato}, acessorios: {cabeca, rosto, ...}, lugar }
// cada peça escolhida é { id, cor }

const achar = (lista, id) => lista.find((i) => i.id === id);
const LISTAS = { blusa: BLUSAS, baixo: BAIXOS, vestido: VESTIDOS, sapato: SAPATOS };
const LUGARES_ACESSORIO = ["costas", "pescoco", "mao", "rosto", "cabeca"];

function pecaDesenho(lista, escolha, b) {
  if (!escolha) return "";
  const item = achar(lista, escolha.id);
  return item ? item.desenho(escolha.cor || item.cor, b) : "";
}

function acessorio(escolha, parte, b) {
  if (!escolha) return "";
  const item = achar(ACESSORIOS, escolha.id);
  return item && item[parte] ? item[parte](escolha.cor || item.cor, b) : "";
}

// Desenha só a boneca (área 200 x 360), na ordem certa das camadas.
// semCabelo: para as miniaturas de roupa, onde o cabelo comprido atrapalharia.
function desenharBoneca(estado, semCabelo) {
  const b = estado.boneca;
  const cabelo = semCabelo ? { tras: () => "", frente: () => "" } : achar(CABELOS, b.cabelo) || CABELOS[0];
  const roupa = estado.roupa || {};
  const ac = estado.acessorios || {};
  const temVestido = !!roupa.vestido;
  return (
    LUGARES_ACESSORIO.map((l) => acessorio(ac[l], "atras", b)).join("") +
    cabelo.tras(b.cabeloCor) +
    corpo(b) +
    pecaDesenho(SAPATOS, roupa.sapato, b) +
    (temVestido ? "" : pecaDesenho(BAIXOS, roupa.baixo, b)) +
    (temVestido ? "" : pecaDesenho(BLUSAS, roupa.blusa, b)) +
    (temVestido ? pecaDesenho(VESTIDOS, roupa.vestido, b) : "") +
    maos(b) +
    acessorio(ac.costas, "frente", b) +
    acessorio(ac.pescoco, "frente", b) +
    rosto(b) +
    cabelo.frente(b.cabeloCor) +
    acessorio(ac.mao, "frente", b) +
    acessorio(ac.rosto, "frente", b) +
    acessorio(ac.cabeca, "frente", b)
  );
}

function svg(viewBox, conteudo, extra = "") {
  return `<svg viewBox="${viewBox}" xmlns="http://www.w3.org/2000/svg" ${extra}>${conteudo}</svg>`;
}

// A cena completa: lugar de fundo + boneca no meio.
function desenharCena(estado) {
  const lugar = achar(LUGARES, estado.lugar) || LUGARES[0];
  return svg("0 0 300 360", lugar.desenho() + `<g transform="translate(50 6)">${desenharBoneca(estado)}</g>`, `role="img" aria-label="Boneca"`);
}
