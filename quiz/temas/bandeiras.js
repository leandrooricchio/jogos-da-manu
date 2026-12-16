// Tema: Bandeiras. Cada bandeira é desenhada aqui mesmo, em SVG (todas no formato 3:2, 300x200).
// Os desenhos são simplificados: as cores e o formato estão certos, mas brasões e detalhes
// pequenos viram formas simples.
//
// COMO ADICIONAR UM PAÍS: copie uma linha de PAISES e mude o nome, o nível e o desenho.
//   nivel 1 = aparece no "Bandeiras fácil" e no "Bandeiras difícil" (países bem conhecidos)
//   nivel 2 = só no "Bandeiras difícil"
// As opções erradas são escolhidas sozinhas, pelas cores da bandeira:
//   Fácil   = países do Fácil com bandeiras de cores bem diferentes
//   Difícil = países com bandeiras de cores parecidas

(() => {
  // ---------- Cores (uma por "família", para comparar bandeiras pelas cores) ----------
  const VM = "#d52b1e"; // vermelho
  const BR = "#ffffff"; // branco
  const AZ = "#0b3d91"; // azul
  const AC = "#75aadb"; // azul-claro
  const VD = "#009b3a"; // verde
  const AM = "#fcd116"; // amarelo
  const PT = "#111111"; // preto
  const LJ = "#ff8200"; // laranja
  const VN = "#8d1b3d"; // vinho
  const MR = "#8b5a2b"; // marrom
  const CZ = "#9aa0a6"; // cinza

  const W = 300;
  const H = 200;

  // ---------- Pecinhas para desenhar ----------
  const ret = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const fundo = (c) => ret(0, 0, W, H, c);
  const circ = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`;
  const anel = (cx, cy, r, c, e = 3) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="${e}"/>`;
  const poli = (pts, c) => `<polygon points="${pts}" fill="${c}"/>`;
  const linha = (d, c, e) => `<path d="${d}" stroke="${c}" stroke-width="${e}" fill="none"/>`;

  // Faixas iguais, deitadas (H) ou em pé (V). Com pesos: faixasHp([1, 2, 1], [VM, AM, VM]).
  function faixasHp(pesos, cores) {
    const total = pesos.reduce((a, b) => a + b, 0);
    let y = 0;
    return cores.map((c, i) => {
      const h = (H * pesos[i]) / total;
      const r = ret(0, y, W, h + 0.6, c);
      y += h;
      return r;
    }).join("");
  }
  function faixasVp(pesos, cores) {
    const total = pesos.reduce((a, b) => a + b, 0);
    let x = 0;
    return cores.map((c, i) => {
      const w = (W * pesos[i]) / total;
      const r = ret(x, 0, w + 0.6, H, c);
      x += w;
      return r;
    }).join("");
  }
  const faixasH = (...cores) => faixasHp(cores.map(() => 1), cores);
  const faixasV = (...cores) => faixasVp(cores.map(() => 1), cores);
  // Listras alternadas (EUA, Grécia, Uruguai, Malásia...)
  const listras = (n, a, b) => faixasHp(Array(n).fill(1), Array.from({ length: n }, (_, i) => (i % 2 ? b : a)));

  function estrela(cx, cy, r, c, pontas = 5, interno = 0.4, giro = -90) {
    const pts = [];
    for (let i = 0; i < pontas * 2; i++) {
      const raio = i % 2 ? r * interno : r;
      const ang = ((giro + (i * 180) / pontas) * Math.PI) / 180;
      pts.push(`${(cx + raio * Math.cos(ang)).toFixed(1)},${(cy + raio * Math.sin(ang)).toFixed(1)}`);
    }
    return poli(pts.join(" "), c);
  }
  // Sol com raios (Argentina, Uruguai, Cazaquistão...)
  const sol = (cx, cy, r, c, raios = 16) => estrela(cx, cy, r * 1.6, c, raios, 0.62) + circ(cx, cy, r, c);
  // Lua crescente: um círculo da cor da lua tampado por outro da cor do fundo, um pouco ao lado.
  const lua = (cx, cy, r, c, corFundo, dx = r * 0.3, tamanho = 0.8) => circ(cx, cy, r, c) + circ(cx + dx, cy, r * tamanho, corFundo);
  // Triângulo saindo do lado do mastro.
  const triangulo = (c, ponta = W * 0.4) => poli(`0,0 ${ponta},${H / 2} 0,${H}`, c);
  // Cruz nórdica (Suécia, Noruega...), deslocada para o lado do mastro.
  const cruzNordica = (corFundo, cruz, dentro) =>
    fundo(corFundo) + ret(0, 75, W, 50, cruz) + ret(80, 0, 50, H, cruz) + (dentro ? ret(0, 87, W, 26, dentro) + ret(92, 0, 26, H, dentro) : "");
  const cruzCentro = (c, e) => ret(0, (H - e) / 2, W, e, c) + ret((W - e) / 2, 0, e, H, c);

  // Bandeira do Reino Unido (também vai no canto da Austrália, Nova Zelândia...)
  function unionJack(id, w = W, h = H) {
    const diag = `M0,0 L${w},${h} M${w},0 L0,${h}`;
    const cruz = `M${w / 2},0 V${h} M0,${h / 2} H${w}`;
    return `<clipPath id="${id}"><rect width="${w}" height="${h}"/></clipPath>
      <g clip-path="url(#${id})">${ret(0, 0, w, h, AZ)}${linha(diag, BR, h * 0.2)}${linha(diag, VM, h * 0.07)}${linha(cruz, BR, h / 3)}${linha(cruz, VM, h / 5)}</g>`;
  }

  // Trigramas da Coreia do Sul: 3 barrinhas pretas giradas
  const trigrama = (x, y, ang) =>
    `<g transform="translate(${x} ${y}) rotate(${ang})">${ret(-22, -14, 44, 7, PT)}${ret(-22, -3.5, 44, 7, PT)}${ret(-22, 7, 44, 7, PT)}</g>`;

  // Folha de bordo do Canadá
  const FOLHA = [[0,-44],[9,-26],[20,-32],[15,-9],[32,-22],[36,-12],[50,-15],[43,1],[52,5],[28,24],[32,33],[5,28],[5,48],[-5,48],[-5,28],[-32,33],[-28,24],[-52,5],[-43,1],[-50,-15],[-36,-12],[-32,-22],[-15,-9],[-20,-32],[-9,-26]];
  const folha = (cx, cy, c) => poli(FOLHA.map(([x, y]) => `${cx + x},${cy + y}`).join(" "), c);

  // ---------- Os países ----------
  const PAISES = [
    // ===== Nível 1: bem conhecidos (Fácil e Difícil) =====
    { nome: "Brasil", nivel: 1, svg: fundo(VD) + poli("150,18 282,100 150,182 18,100", AM) + circ(150, 100, 47, AZ) +
        `<clipPath id="br-globo"><circle cx="150" cy="100" r="47"/></clipPath>` +
        `<path d="M100 88 Q150 70 200 108" stroke="${BR}" stroke-width="9" fill="none" clip-path="url(#br-globo)"/>` +
        [[132,112],[150,120],[166,114],[142,130],[160,132],[176,124],[122,102],[155,72]].map(([x, y]) => estrela(x, y, 3.2, BR)).join("") },
    { nome: "Argentina", nivel: 1, svg: faixasH(AC, BR, AC) + sol(150, 100, 13, AM) },
    { nome: "Portugal", nivel: 1, svg: faixasVp([2, 3], [VD, VM]) + circ(120, 100, 40, AM) + circ(120, 100, 30, VM) + ret(102, 78, 36, 44, BR) + ret(110, 86, 20, 26, AZ) },
    { nome: "Estados Unidos", nivel: 1, svg: listras(13, VM, BR) + ret(0, 0, 130, 108, AZ) +
        [0, 1, 2, 3, 4].map((l) => [0, 1, 2, 3, 4, 5].map((c) => estrela(14 + c * 21 + (l % 2) * 6, 14 + l * 20, 6, BR)).join("")).join("") },
    { nome: "Japão", nivel: 1, svg: fundo(BR) + circ(150, 100, 60, VM) },
    { nome: "Itália", nivel: 1, svg: faixasV(VD, BR, VM) },
    { nome: "França", nivel: 1, svg: faixasV(AZ, BR, VM) },
    { nome: "Alemanha", nivel: 1, svg: faixasH(PT, VM, AM) },
    { nome: "Espanha", nivel: 1, svg: faixasHp([1, 2, 1], [VM, AM, VM]) + ret(72, 72, 34, 46, VM) + ret(78, 78, 22, 34, AM) + ret(68, 64, 42, 8, AM) },
    { nome: "Reino Unido", nivel: 1, svg: unionJack("uk-uj") },
    { nome: "Canadá", nivel: 1, svg: faixasVp([1, 2, 1], [VM, BR, VM]) + folha(150, 96, VM) },
    { nome: "México", nivel: 1, svg: faixasV(VD, BR, VM) + circ(150, 100, 24, MR) + linha("M128 112 Q150 130 172 112", VD, 5) },
    { nome: "China", nivel: 1, svg: fundo(VM) + estrela(52, 52, 30, AM) + estrela(100, 22, 10, AM) + estrela(120, 44, 10, AM) + estrela(120, 74, 10, AM) + estrela(100, 96, 10, AM) },
    { nome: "Coreia do Sul", nivel: 1, svg: fundo(BR) +
        // símbolo do meio: círculo azul, metade de cima vermelha e duas bolinhas formando o "S"
        circ(150, 100, 40, AZ) + `<path d="M110 100 A40 40 0 0 1 190 100 Z" fill="${VM}"/>` + circ(130, 100, 20, VM) + circ(170, 100, 20, AZ) +
        trigrama(68, 44, -56) + trigrama(232, 156, -56) + trigrama(232, 44, 56) + trigrama(68, 156, 56) },
    { nome: "Índia", nivel: 1, svg: faixasH(LJ, BR, VD) + anel(150, 100, 26, AZ, 4) + circ(150, 100, 5, AZ) +
        linha(Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 12; return `M${(150 - 26 * Math.cos(a)).toFixed(1)},${(100 - 26 * Math.sin(a)).toFixed(1)} L${(150 + 26 * Math.cos(a)).toFixed(1)},${(100 + 26 * Math.sin(a)).toFixed(1)}`; }).join(" "), AZ, 1.6) },
    { nome: "Rússia", nivel: 1, svg: faixasH(BR, AZ, VM) },
    { nome: "Uruguai", nivel: 1, svg: listras(9, BR, AZ) + ret(0, 0, 112, 112, BR) + sol(56, 56, 16, AM) },
    { nome: "Chile", nivel: 1, svg: faixasH(BR, VM) + ret(0, 0, 100, 100, AZ) + estrela(50, 50, 22, BR) },
    { nome: "Colômbia", nivel: 1, svg: faixasHp([2, 1, 1], [AM, AZ, VM]) },
    { nome: "Equador", nivel: 1, svg: faixasHp([2, 1, 1], [AM, AZ, VM]) + circ(150, 100, 26, AC) + poli("150,84 166,112 134,112", VD) + ret(128, 74, 44, 6, MR) },
    { nome: "Venezuela", nivel: 1, svg: faixasH(AM, AZ, VM) + [-60, -42, -24, -8, 8, 24, 42, 60].map((g) => estrela(150 + 62 * Math.sin((g * Math.PI) / 180), 132 - 62 * Math.cos((g * Math.PI) / 180), 7, BR)).join("") },
    { nome: "Peru", nivel: 1, svg: faixasV(VM, BR, VM) },
    { nome: "Paraguai", nivel: 1, svg: faixasH(VM, BR, AZ) + anel(150, 100, 22, AZ, 3) + estrela(150, 100, 9, AM) },
    { nome: "Bolívia", nivel: 1, svg: faixasH(VM, AM, VD) },
    { nome: "Suíça", nivel: 1, svg: fundo(VM) + ret(135, 45, 30, 110, BR) + ret(95, 85, 110, 30, BR) },
    { nome: "Suécia", nivel: 1, svg: cruzNordica(AZ, AM) },
    { nome: "Noruega", nivel: 1, svg: cruzNordica(VM, BR, AZ) },
    { nome: "Dinamarca", nivel: 1, svg: cruzNordica(VM, BR) },
    { nome: "Finlândia", nivel: 1, svg: cruzNordica(BR, AZ) },
    { nome: "Grécia", nivel: 1, svg: listras(9, AC, BR) + ret(0, 0, 111, 111, AC) + ret(0, 44, 111, 22, BR) + ret(44, 0, 22, 111, BR) },
    { nome: "Holanda", nivel: 1, svg: faixasH(VM, BR, AZ) },
    { nome: "Bélgica", nivel: 1, svg: faixasV(PT, AM, VM) },
    { nome: "Irlanda", nivel: 1, svg: faixasV(VD, BR, LJ) },
    { nome: "Austrália", nivel: 1, svg: fundo(AZ) + unionJack("au-uj", 150, 100) + estrela(75, 150, 22, BR, 7, 0.45) +
        estrela(225, 160, 10, BR, 7, 0.45) + estrela(225, 40, 10, BR, 7, 0.45) + estrela(190, 90, 10, BR, 7, 0.45) + estrela(258, 80, 10, BR, 7, 0.45) + estrela(238, 108, 5, BR) },
    { nome: "Turquia", nivel: 1, svg: fundo(VM) + lua(110, 100, 50, BR, VM, 13) + estrela(178, 100, 20, BR, 5, 0.4, 180) },
    { nome: "Egito", nivel: 1, svg: faixasH(VM, BR, PT) + poli("150,76 166,96 160,120 140,120 134,96", AM) + poli("130,88 150,98 170,88 176,104 150,108 124,104", AM) },
    { nome: "África do Sul", nivel: 1, svg: faixasH(VM, AZ) + poli("0,0 60,0 160,72 300,72 300,128 160,128 60,200 0,200", BR) +
        poli("0,12 40,12 150,84 300,84 300,116 150,116 40,188 0,188", VD) + poli("0,30 100,100 0,170", AM) + poli("0,46 78,100 0,154", PT) },
    { nome: "Jamaica", nivel: 1, svg: poli("0,0 300,0 150,100", VD) + poli("0,200 300,200 150,100", VD) + poli("0,0 0,200 150,100", PT) + poli("300,0 300,200 150,100", PT) + linha("M0,0 L300,200 M300,0 L0,200", AM, 26) },
    { nome: "Cuba", nivel: 1, svg: listras(5, AZ, BR) + triangulo(VM, 170) + estrela(58, 100, 24, BR) },
    { nome: "Israel", nivel: 1, svg: fundo(BR) + ret(0, 20, W, 28, AZ) + ret(0, 152, W, 28, AZ) +
        `<polygon points="150,62 183,119 117,119" fill="none" stroke="${AZ}" stroke-width="6"/><polygon points="150,138 183,81 117,81" fill="none" stroke="${AZ}" stroke-width="6"/>` },
    { nome: "Ucrânia", nivel: 1, svg: faixasH(AZ, AM) },
    { nome: "Polônia", nivel: 1, svg: faixasH(BR, VM) },
    { nome: "Áustria", nivel: 1, svg: faixasH(VM, BR, VM) },
    { nome: "Croácia", nivel: 1, svg: faixasH(VM, BR, AZ) +
        [0, 1, 2, 3].map((l) => [0, 1, 2, 3, 4].map((c) => ret(125 + c * 10, 64 + l * 12, 10, 12, (l + c) % 2 ? BR : VM)).join("")).join("") +
        `<rect x="125" y="64" width="50" height="48" fill="none" stroke="${AZ}" stroke-width="3"/>` },
    { nome: "Marrocos", nivel: 1, svg: fundo(VM) +
        `<polygon points="${[0, 2, 4, 1, 3].map((i) => { const a = ((-90 + i * 72) * Math.PI) / 180; return `${(150 + 42 * Math.cos(a)).toFixed(1)},${(102 + 42 * Math.sin(a)).toFixed(1)}`; }).join(" ")}" fill="none" stroke="${VD}" stroke-width="7" stroke-linejoin="round"/>` },

    // ===== Nível 2: só no Difícil =====
    // Europa
    { nome: "Islândia", nivel: 2, svg: cruzNordica(AZ, BR, VM) },
    { nome: "Nova Zelândia", nivel: 2, svg: fundo(AZ) + unionJack("nz-uj", 150, 100) +
        [[230, 160], [200, 90], [258, 80], [230, 40]].map(([x, y]) => estrela(x, y, 13, BR) + estrela(x, y, 9, VM)).join("") },
    { nome: "Indonésia", nivel: 2, svg: faixasH(VM, BR) },
    { nome: "Letônia", nivel: 2, svg: faixasHp([2, 1, 2], [VN, BR, VN]) },
    { nome: "Hungria", nivel: 2, svg: faixasH(VM, BR, VD) },
    { nome: "Bulgária", nivel: 2, svg: faixasH(BR, VD, VM) },
    { nome: "Lituânia", nivel: 2, svg: faixasH(AM, VD, VM) },
    { nome: "Estônia", nivel: 2, svg: faixasH(AC, PT, BR) },
    { nome: "Romênia", nivel: 2, svg: faixasV(AZ, AM, VM) },
    { nome: "Tchéquia", nivel: 2, svg: faixasH(BR, VM) + triangulo(AZ, 150) },
    { nome: "Armênia", nivel: 2, svg: faixasH(VM, AZ, LJ) },
    { nome: "Geórgia", nivel: 2, svg: fundo(BR) + cruzCentro(VM, 30) +
        [[60, 42], [240, 42], [60, 158], [240, 158]].map(([x, y]) => ret(x - 4, y - 15, 8, 30, VM) + ret(x - 15, y - 4, 30, 8, VM)).join("") },
    { nome: "Bósnia", nivel: 2, svg: fundo(AZ) + poli("95,0 225,0 225,200", AM) +
        Array.from({ length: 9 }, (_, i) => estrela(78 + i * 17, 8 + i * 24, 8, BR)).join("") },
    { nome: "Macedônia do Norte", nivel: 2, svg: fundo(VM) +
        poli("150,100 125,0 175,0", AM) + poli("150,100 125,200 175,200", AM) + poli("150,100 0,75 0,125", AM) + poli("150,100 300,75 300,125", AM) +
        poli("150,100 0,0 30,0", AM) + poli("150,100 300,0 270,0", AM) + poli("150,100 0,200 30,200", AM) + poli("150,100 300,200 270,200", AM) +
        circ(150, 100, 28, VM) + circ(150, 100, 22, AM) },
    { nome: "Malta", nivel: 2, svg: faixasV(BR, VM) + ret(22, 14, 10, 30, CZ) + ret(12, 24, 30, 10, CZ) },

    // Ásia e Oriente Médio
    { nome: "Cazaquistão", nivel: 2, svg: fundo(AC) + sol(160, 88, 22, AM, 24) + linha("M110 140 Q160 160 210 140", AM, 6) + ret(14, 0, 12, H, AM) },
    { nome: "Vietnã", nivel: 2, svg: fundo(VM) + estrela(150, 104, 60, AM) },
    { nome: "Tailândia", nivel: 2, svg: faixasHp([1, 1, 2, 1, 1], [VM, BR, AZ, BR, VM]) },
    { nome: "Filipinas", nivel: 2, svg: faixasH(AZ, VM) + poli("0,0 173,100 0,200", BR) + sol(58, 100, 14, AM, 8) + estrela(16, 24, 8, AM) + estrela(16, 176, 8, AM) + estrela(146, 100, 8, AM) },
    { nome: "Singapura", nivel: 2, svg: faixasH(VM, BR) + lua(55, 50, 32, BR, VM, 12, 0.85) +
        [[90, 30], [104, 44], [99, 62], [81, 62], [76, 44]].map(([x, y]) => estrela(x, y, 6, BR)).join("") },
    { nome: "Paquistão", nivel: 2, svg: fundo(VD) + ret(0, 0, 75, H, BR) + lua(185, 100, 50, BR, VD, 16) + estrela(214, 78, 16, BR, 5, 0.4, -50) },
    { nome: "Bangladesh", nivel: 2, svg: fundo(VD) + circ(135, 100, 58, VM) },
    { nome: "Nepal", nivel: 2, svg: poli("70,4 232,100 126,100 232,196 70,196", AZ) + poli("80,22 204,92 104,92 212,186 80,186", VM) +
        circ(118, 66, 17, BR) + circ(118, 58, 15, VM) + estrela(118, 150, 18, BR, 12, 0.6) },
    { nome: "Irã", nivel: 2, svg: faixasH(VD, BR, VM) + anel(150, 100, 16, VM, 5) + ret(147, 80, 6, 40, VM) },
    { nome: "Síria", nivel: 2, svg: faixasH(VM, BR, PT) + estrela(115, 100, 18, VD) + estrela(185, 100, 18, VD) },
    { nome: "Líbano", nivel: 2, svg: faixasHp([1, 2, 1], [VM, BR, VM]) + poli("150,58 186,124 114,124", VD) + ret(144, 124, 12, 18, MR) },
    { nome: "Jordânia", nivel: 2, svg: faixasH(PT, BR, VD) + triangulo(VM, 150) + estrela(55, 100, 14, BR, 7, 0.45) },
    { nome: "Emirados Árabes Unidos", nivel: 2, svg: faixasH(VD, BR, PT) + ret(0, 0, 80, H, VM) },
    { nome: "Catar", nivel: 2, svg: fundo(VN) + poli("0,0 90,0 " + Array.from({ length: 9 }, (_, i) => `${i % 2 ? 90 : 118},${(i + 0.5) * (H / 9)}`).join(" ") + " 90,200 0,200", BR) + ret(0, 0, 90, H, BR) },
    { nome: "Kuwait", nivel: 2, svg: faixasH(VD, BR, VM) + poli("0,0 75,67 75,133 0,200", PT) },
    { nome: "Iêmen", nivel: 2, svg: faixasH(VM, BR, PT) },
    { nome: "Mongólia", nivel: 2, svg: faixasV(VM, AZ, VM) + circ(50, 62, 12, AM) + poli("38,42 50,24 62,42", AM) + ret(38, 82, 24, 10, AM) + ret(38, 98, 24, 60, AM) + circ(50, 128, 8, VM) },
    { nome: "Coreia do Norte", nivel: 2, svg: faixasHp([5, 1, 18, 1, 5], [AZ, BR, VM, BR, AZ]) + circ(105, 100, 36, BR) + estrela(105, 100, 34, VM) },
    { nome: "Laos", nivel: 2, svg: faixasHp([1, 2, 1], [VM, AZ, VM]) + circ(150, 100, 30, BR) },
    { nome: "Myanmar", nivel: 2, svg: faixasH(AM, VD, VM) + estrela(150, 108, 72, BR) },
    { nome: "Malásia", nivel: 2, svg: listras(14, VM, BR) + ret(0, 0, 150, 115, AZ) + lua(55, 57, 36, AM, AZ, 12, 0.82) + estrela(112, 57, 26, AM, 14, 0.45) },
    { nome: "Arábia Saudita", nivel: 2, svg: fundo(VD) + linha("M80 78 q14 -16 28 0 t28 0 t28 0 t28 0 t28 0", BR, 7) + ret(85, 122, 130, 7, BR) + poli("215,118 236,125 215,132", BR) },

    // África
    { nome: "Nigéria", nivel: 2, svg: faixasV(VD, BR, VD) },
    { nome: "Angola", nivel: 2, svg: faixasH(VM, PT) + linha("M128 80 A34 34 0 1 0 186 120", AM, 9) + estrela(140, 82, 14, AM) + linha("M136 132 L188 72", AM, 6) },
    { nome: "Gana", nivel: 2, svg: faixasH(VM, AM, VD) + estrela(150, 102, 30, PT) },
    { nome: "Camarões", nivel: 2, svg: faixasV(VD, VM, AM) + estrela(150, 102, 26, AM) },
    { nome: "Senegal", nivel: 2, svg: faixasV(VD, AM, VM) + estrela(150, 102, 26, VD) },
    { nome: "Mali", nivel: 2, svg: faixasV(VD, AM, VM) },
    { nome: "Guiné", nivel: 2, svg: faixasV(VM, AM, VD) },
    { nome: "Costa do Marfim", nivel: 2, svg: faixasV(LJ, BR, VD) },
    { nome: "Quênia", nivel: 2, svg: faixasHp([6, 1, 6, 1, 6], [PT, BR, VM, BR, VD]) + linha("M115 40 L185 160 M185 40 L115 160", BR, 6) +
        `<ellipse cx="150" cy="100" rx="24" ry="52" fill="${VM}"/><ellipse cx="150" cy="100" rx="12" ry="52" fill="${PT}"/>` + `<ellipse cx="150" cy="100" rx="5" ry="22" fill="${BR}"/>` },
    { nome: "Etiópia", nivel: 2, svg: faixasH(VD, AM, VM) + circ(150, 100, 40, AZ) + `<polygon points="${[0, 2, 4, 1, 3].map((i) => { const a = ((-90 + i * 72) * Math.PI) / 180; return `${(150 + 28 * Math.cos(a)).toFixed(1)},${(102 + 28 * Math.sin(a)).toFixed(1)}`; }).join(" ")}" fill="none" stroke="${AM}" stroke-width="4"/>` },
    { nome: "Tanzânia", nivel: 2, svg: poli("0,0 300,0 0,200", VD) + poli("300,0 300,200 0,200", AC) + linha("M0,200 L300,0", AM, 70) + linha("M0,200 L300,0", PT, 46) },
    { nome: "Moçambique", nivel: 2, svg: faixasHp([6, 1, 6, 1, 6], [VD, BR, PT, BR, AM]) + triangulo(VM, 140) + estrela(56, 100, 26, AM) + ret(46, 96, 22, 14, PT) },
    { nome: "Cabo Verde", nivel: 2, svg: fundo(AZ) + ret(0, 104, W, 34, BR) + ret(0, 114, W, 14, VM) +
        Array.from({ length: 10 }, (_, i) => { const a = (i * 36 * Math.PI) / 180; return estrela(110 + 44 * Math.sin(a), 121 - 44 * Math.cos(a), 7, AM); }).join("") },
    { nome: "Argélia", nivel: 2, svg: faixasV(VD, BR) + lua(158, 100, 42, VM, BR, 12, 0.82) + estrela(176, 100, 20, VM, 5, 0.4, 180) },
    { nome: "Tunísia", nivel: 2, svg: fundo(VM) + circ(150, 100, 52, BR) + lua(142, 100, 36, VM, BR, 10, 0.8) + estrela(160, 100, 18, VM, 5, 0.4, 180) },
    { nome: "Líbia", nivel: 2, svg: faixasHp([1, 2, 1], [VM, PT, VD]) + lua(140, 100, 26, BR, PT, 8, 0.8) + estrela(166, 100, 12, BR, 5, 0.4, 180) },
    { nome: "Sudão", nivel: 2, svg: faixasH(VM, BR, PT) + triangulo(VD, 110) },
    { nome: "Somália", nivel: 2, svg: fundo(AC) + estrela(150, 104, 50, BR) },
    { nome: "Ruanda", nivel: 2, svg: faixasHp([2, 1, 1], [AC, AM, VD]) + sol(248, 50, 14, AM, 24) },
    { nome: "Uganda", nivel: 2, svg: faixasH(PT, AM, VM, PT, AM, VM) + circ(150, 100, 38, BR) + `<ellipse cx="150" cy="104" rx="14" ry="22" fill="${CZ}"/>` + circ(150, 78, 8, VM) },
    { nome: "Botsuana", nivel: 2, svg: fundo(AC) + ret(0, 76, W, 48, BR) + ret(0, 84, W, 32, PT) },
    { nome: "Namíbia", nivel: 2, svg: poli("0,0 300,0 0,200", AZ) + poli("300,0 300,200 0,200", VD) + linha("M0,210 L300,-10", BR, 64) + linha("M0,210 L300,-10", VM, 44) + sol(58, 50, 16, AM, 12) },
    { nome: "Madagascar", nivel: 2, svg: faixasH(VM, VD) + ret(0, 0, 100, H, BR) },
    { nome: "Benin", nivel: 2, svg: faixasH(AM, VM) + ret(0, 0, 120, H, VD) },
    { nome: "Burkina Faso", nivel: 2, svg: faixasH(VM, VD) + estrela(150, 102, 28, AM) },
    { nome: "Níger", nivel: 2, svg: faixasH(LJ, BR, VD) + circ(150, 100, 22, LJ) },
    { nome: "Gabão", nivel: 2, svg: faixasH(VD, AM, AZ) },
    { nome: "Guiné-Bissau", nivel: 2, svg: faixasH(AM, VD) + ret(0, 0, 100, H, VM) + estrela(50, 102, 26, PT) },
    { nome: "Mauritânia", nivel: 2, svg: fundo(VD) + ret(0, 0, W, 30, VM) + ret(0, 170, W, 30, VM) + circ(150, 96, 50, AM) + circ(150, 82, 47, VD) + estrela(150, 80, 18, AM) },

    // Américas
    { nome: "Costa Rica", nivel: 2, svg: faixasHp([1, 1, 2, 1, 1], [AZ, BR, VM, BR, AZ]) },
    { nome: "Panamá", nivel: 2, svg: ret(0, 0, 150, 100, BR) + ret(150, 0, 150, 100, VM) + ret(0, 100, 150, 100, AZ) + ret(150, 100, 150, 100, BR) + estrela(75, 50, 22, AZ) + estrela(225, 150, 22, VM) },
    { nome: "Honduras", nivel: 2, svg: faixasH(AZ, BR, AZ) + [[150, 100], [118, 86], [118, 114], [182, 86], [182, 114]].map(([x, y]) => estrela(x, y, 8, AZ)).join("") },
    { nome: "Nicarágua", nivel: 2, svg: faixasH(AZ, BR, AZ) + poli("150,80 172,116 128,116", AM) + anel(150, 100, 24, AM, 3) },
    { nome: "Guatemala", nivel: 2, svg: faixasV(AC, BR, AC) + anel(150, 100, 26, VD, 6) + ret(136, 90, 28, 22, AM) },
    { nome: "Haiti", nivel: 2, svg: faixasH(AZ, VM) + ret(115, 72, 70, 56, BR) + poli("150,80 166,116 134,116", VD) },
    { nome: "República Dominicana", nivel: 2, svg: ret(0, 0, 150, 100, AZ) + ret(150, 0, 150, 100, VM) + ret(0, 100, 150, 100, VM) + ret(150, 100, 150, 100, AZ) + cruzCentro(BR, 30) + circ(150, 100, 12, VD) },
    { nome: "Bahamas", nivel: 2, svg: faixasH(AC, AM, AC) + triangulo(PT, 130) },
    { nome: "Trinidad e Tobago", nivel: 2, svg: fundo(VM) + linha("M20,-10 L280,210", BR, 64) + linha("M20,-10 L280,210", PT, 46) },
    { nome: "Guiana", nivel: 2, svg: fundo(VD) + poli("0,0 300,100 0,200", BR) + poli("0,10 270,100 0,190", AM) + poli("0,0 150,100 0,200", PT) + poli("0,14 130,100 0,186", VM) },
    { nome: "Suriname", nivel: 2, svg: faixasHp([2, 1, 4, 1, 2], [VD, BR, VM, BR, VD]) + estrela(150, 102, 28, AM) },
    { nome: "Barbados", nivel: 2, svg: faixasV(AZ, AM, AZ) + linha("M150 150 V58 M126 62 Q126 92 150 96 Q174 92 174 62", PT, 8) },

    // Oceania
    { nome: "Palau", nivel: 2, svg: fundo(AC) + circ(130, 100, 50, AM) },
    { nome: "Micronésia", nivel: 2, svg: fundo(AC) + estrela(150, 52, 18, BR) + estrela(150, 148, 18, BR) + estrela(98, 100, 18, BR) + estrela(202, 100, 18, BR) },
    { nome: "Samoa", nivel: 2, svg: fundo(VM) + ret(0, 0, 150, 100, AZ) + estrela(75, 22, 12, BR) + estrela(48, 52, 12, BR) + estrela(100, 46, 10, BR) + estrela(75, 80, 13, BR) + estrela(88, 62, 6, BR) },
  ];

  // ---------- Preparar as perguntas ----------
  const desenhar = (svg) => `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bandeira">${svg}</svg>`;
  const cores = (svg) => new Set(svg.match(/#[0-9a-f]{6}/gi).map((c) => c.toLowerCase()));

  const paises = PAISES.map((p) => ({ resposta: p.nome, nivel: p.nivel, desenho: desenhar(p.svg), cores: cores(p.svg) }));
  const porNome = new Map(paises.map((p) => [p.resposta, p]));

  // Quanto duas bandeiras se parecem pelas cores: 0 = nada em comum, 1 = mesmas cores.
  function parecido(a, b) {
    const iguais = [...a.cores].filter((c) => b.cores.has(c)).length;
    return iguais / new Set([...a.cores, ...b.cores]).size;
  }

  function sortearErradas(pergunta, candidatos, maisParecidas) {
    const certo = porNome.get(pergunta.resposta);
    const outros = embaralhar(candidatos.filter((p) => p.resposta !== certo.resposta)).map((p) => ({ p, nota: parecido(certo, p) }));
    outros.sort((a, b) => (maisParecidas ? b.nota - a.nota : a.nota - b.nota)); // sort mantém o embaralhado nos empates
    return embaralhar(outros.slice(0, 6)).slice(0, 3).map((o) => o.p.resposta);
  }

  const faceis = paises.filter((p) => p.nivel === 1);

  // Dois temas separados: cada um com seu cartão, recorde e baralho.
  // (os ids "bandeiras-facil" e "bandeiras-dificil" guardam os recordes; não mude)
  TEMAS.push({
    id: "bandeiras-facil",
    nome: "Bandeiras fácil",
    icone: "🌎",
    cor: "#2fa86b",
    descricao: "Países conhecidos. De que país é essa bandeira?",
    pergunta: "De que país é essa bandeira?",
    perguntas: faceis,
    sortearErradas: (p) => sortearErradas(p, faceis, false), // cores bem diferentes
  });

  TEMAS.push({
    id: "bandeiras-dificil",
    nome: "Bandeiras difícil",
    icone: "🔥",
    cor: "#4f8fdc",
    descricao: "Mais de 100 países, com opções de cores parecidas!",
    pergunta: "De que país é essa bandeira?",
    perguntas: paises,
    sortearErradas: (p) => sortearErradas(p, paises, true), // cores parecidas
  });
})();
