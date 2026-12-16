// A turma de inverno: personagens desenhados em SVG, todos de roupa de frio.
// Para criar um novo, copie um dos objetos de PERSONAGENS e mude cores/partes.

const C = "#4a3b4b"; // cor do contorno

function olhos(y = 58, dx = 11) {
  return `
    <ellipse cx="${50 - dx}" cy="${y}" rx="3.6" ry="4.6" fill="${C}"/>
    <ellipse cx="${50 + dx}" cy="${y}" rx="3.6" ry="4.6" fill="${C}"/>
    <circle cx="${51.2 - dx}" cy="${y - 1.7}" r="1.4" fill="#fff"/>
    <circle cx="${51.2 + dx}" cy="${y - 1.7}" r="1.4" fill="#fff"/>`;
}

function bochechas(y = 67, dx = 20) {
  return `
    <ellipse cx="${50 - dx}" cy="${y}" rx="6" ry="3.5" fill="#ff9fbf" opacity=".75"/>
    <ellipse cx="${50 + dx}" cy="${y}" rx="6" ry="3.5" fill="#ff9fbf" opacity=".75"/>`;
}

function sorriso(y = 69) {
  return `<path d="M45 ${y} Q50 ${y + 5} 55 ${y}" fill="none" stroke="${C}" stroke-width="2.2" stroke-linecap="round"/>`;
}

function bocaGato(y = 68) {
  return `<path d="M45 ${y} Q47.5 ${y + 4} 50 ${y} Q52.5 ${y + 4} 55 ${y}" fill="none" stroke="${C}" stroke-width="2.2" stroke-linecap="round"/>`;
}

function gorro(cor, faixa, base = 50) {
  const topo = base - 34;
  return `
    <path d="M21 ${base} Q22 ${topo} 50 ${topo} Q78 ${topo} 79 ${base} Z" fill="${cor}" stroke="${C}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M36 ${topo + 6} Q38 ${base - 14} 37 ${base - 8} M50 ${topo + 2} L50 ${base - 8} M64 ${topo + 6} Q62 ${base - 14} 63 ${base - 8}" fill="none" stroke="${faixa}" stroke-width="2" opacity=".6"/>
    <rect x="18" y="${base - 9}" width="64" height="12" rx="6" fill="${faixa}" stroke="${C}" stroke-width="2.5"/>
    <circle cx="50" cy="${topo - 1}" r="7.5" fill="#fff" stroke="${C}" stroke-width="2.5"/>`;
}

function cachecol(cor, listra) {
  return `
    <path d="M60 88 L58 101 L70 101 L70 86 Z" fill="${cor}" stroke="${C}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M59 95 L70 95" stroke="${listra}" stroke-width="3"/>
    <path d="M23 81 Q50 95 77 81 L78 90 Q50 105 22 90 Z" fill="${cor}" stroke="${C}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M34 87.5 L34 97 M46 90 L46 99.5 M58 89.5 L58 98" stroke="${listra}" stroke-width="3" stroke-linecap="round"/>`;
}

function svg(conteudo) {
  return `<svg viewBox="0 0 100 104" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${conteudo}</svg>`;
}

const PERSONAGENS = [
  {
    id: "mimi",
    nome: "Mimi",
    descricao: "gatinha listrada de gorro",
    cor: "#ff6fa5",
    svg: svg(`
      <ellipse cx="50" cy="60" rx="31" ry="26" fill="#fde3c4" stroke="${C}" stroke-width="2.5"/>
      ${gorro("#ff8fbc", "#ffd1e3")}
      <path d="M24 38 L21 13 L42 27 Z" fill="#fde3c4" stroke="${C}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M26 32 L25 19 L35 26 Z" fill="#ffc2d8"/>
      <path d="M76 38 L79 13 L58 27 Z" fill="#fde3c4" stroke="${C}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M74 32 L75 19 L65 26 Z" fill="#ffc2d8"/>
      <path d="M20 58 L28 60 M20 64 L27 65 M80 58 L72 60 M80 64 L73 65" stroke="#e0a872" stroke-width="3" stroke-linecap="round"/>
      <path d="M20 62 L8 59 M20 67 L8 68 M80 62 L92 59 M80 67 L92 68" stroke="${C}" stroke-width="2" stroke-linecap="round"/>
      ${olhos(59)}
      <path d="M47 64 L53 64 L50 67 Z" fill="#ff8fb1" stroke="${C}" stroke-width="1.5" stroke-linejoin="round"/>
      ${bocaGato(67)}
      ${bochechas(68, 21)}
      ${cachecol("#ff6fa5", "#fff")}`),
  },
  {
    id: "pipo",
    nome: "Pipo",
    descricao: "pinguim de cachecol",
    cor: "#3d7bd9",
    svg: svg(`
      <ellipse cx="50" cy="58" rx="33" ry="30" fill="#34405e" stroke="${C}" stroke-width="2.5"/>
      <ellipse cx="41" cy="60" rx="13" ry="15" fill="#fff"/>
      <ellipse cx="59" cy="60" rx="13" ry="15" fill="#fff"/>
      <ellipse cx="50" cy="69" rx="21" ry="14" fill="#fff"/>
      ${gorro("#e8505b", "#fff", 42)}
      ${olhos(59, 10)}
      <path d="M44.5 64 Q50 62 55.5 64 Q50 72 44.5 64 Z" fill="#ffae3b" stroke="${C}" stroke-width="2" stroke-linejoin="round"/>
      ${bochechas(68, 19)}
      ${cachecol("#e8505b", "#fff")}`),
  },
  {
    id: "lulu",
    nome: "Lulu",
    descricao: "coelhinha de protetor de orelha",
    cor: "#a17ce0",
    svg: svg(`
      <path d="M19 56 Q18 26 50 28 Q82 26 81 56" fill="none" stroke="#b99cf0" stroke-width="6" stroke-linecap="round"/>
      <path d="M19 56 Q18 26 50 28 Q82 26 81 56" fill="none" stroke="${C}" stroke-width="1.5" opacity=".4"/>
      <ellipse cx="38" cy="22" rx="8.5" ry="20" transform="rotate(-12 38 22)" fill="#fff" stroke="${C}" stroke-width="2.5"/>
      <ellipse cx="38" cy="23" rx="4" ry="13" transform="rotate(-12 38 23)" fill="#ffc2d8"/>
      <ellipse cx="62" cy="22" rx="8.5" ry="20" transform="rotate(12 62 22)" fill="#fff" stroke="${C}" stroke-width="2.5"/>
      <ellipse cx="62" cy="23" rx="4" ry="13" transform="rotate(12 62 23)" fill="#ffc2d8"/>
      <ellipse cx="50" cy="61" rx="30" ry="26" fill="#fff" stroke="${C}" stroke-width="2.5"/>
      <circle cx="20" cy="60" r="10" fill="#c9b1f5" stroke="${C}" stroke-width="2.5"/>
      <circle cx="80" cy="60" r="10" fill="#c9b1f5" stroke="${C}" stroke-width="2.5"/>
      <circle cx="17" cy="57" r="3" fill="#fff" opacity=".6"/>
      <circle cx="77" cy="57" r="3" fill="#fff" opacity=".6"/>
      ${olhos(58, 10)}
      <path d="M47.5 64 L52.5 64 L50 67 Z" fill="#ff8fb1" stroke="${C}" stroke-width="1.5" stroke-linejoin="round"/>
      ${bocaGato(67.5)}
      ${bochechas(68, 19)}
      ${cachecol("#7fd8be", "#fff")}`),
  },
  {
    id: "bolota",
    nome: "Bolota",
    descricao: "ursinho de gorro azul",
    cor: "#c68b59",
    svg: svg(`
      <ellipse cx="50" cy="60" rx="31" ry="26" fill="#c68b59" stroke="${C}" stroke-width="2.5"/>
      ${gorro("#5aa9e6", "#d6ecff", 48)}
      <circle cx="21" cy="40" r="10" fill="#c68b59" stroke="${C}" stroke-width="2.5"/>
      <circle cx="21" cy="40" r="5" fill="#e8b98f"/>
      <circle cx="79" cy="40" r="10" fill="#c68b59" stroke="${C}" stroke-width="2.5"/>
      <circle cx="79" cy="40" r="5" fill="#e8b98f"/>
      ${olhos(57, 12)}
      <ellipse cx="50" cy="69" rx="12" ry="9" fill="#f3dcc4" stroke="${C}" stroke-width="2"/>
      <ellipse cx="50" cy="65.5" rx="4" ry="3" fill="${C}"/>
      <path d="M50 68.5 L50 71 M46 71 Q50 74 54 71" fill="none" stroke="${C}" stroke-width="2" stroke-linecap="round"/>
      ${bochechas(67, 23)}
      ${cachecol("#ffd166", "#5aa9e6")}`),
  },
  {
    id: "fofa",
    nome: "Fofa",
    descricao: "ovelhinha de cachecol amarelo",
    cor: "#e0a800",
    svg: svg(`
      <ellipse cx="22" cy="60" rx="11" ry="5.5" transform="rotate(20 22 60)" fill="#f3dcc4" stroke="${C}" stroke-width="2.5"/>
      <ellipse cx="78" cy="60" rx="11" ry="5.5" transform="rotate(-20 78 60)" fill="#f3dcc4" stroke="${C}" stroke-width="2.5"/>
      <g fill="#fffaf0" stroke="${C}" stroke-width="2.5">
        <circle cx="30" cy="44" r="12"/><circle cx="70" cy="44" r="12"/>
        <circle cx="40" cy="33" r="12"/><circle cx="60" cy="33" r="12"/>
        <circle cx="50" cy="28" r="12"/>
      </g>
      <ellipse cx="50" cy="63" rx="24" ry="22" fill="#f6e7d7" stroke="${C}" stroke-width="2.5"/>
      <g fill="#fffaf0">
        <circle cx="38" cy="44" r="9"/><circle cx="50" cy="41" r="10"/><circle cx="62" cy="44" r="9"/>
      </g>
      ${olhos(60, 10)}
      ${sorriso(69)}
      ${bochechas(69, 16)}
      ${cachecol("#ffcc33", "#ff8fbc")}`),
  },
  {
    id: "toto",
    nome: "Totó",
    descricao: "cachorrinho de gorro verde",
    cor: "#4caf7a",
    svg: svg(`
      <ellipse cx="50" cy="60" rx="30" ry="26" fill="#f3d2a2" stroke="${C}" stroke-width="2.5"/>
      <ellipse cx="62" cy="57" rx="8" ry="7" fill="#e2b27a"/>
      ${gorro("#5cc98a", "#e3f7ea", 48)}
      <ellipse cx="22" cy="60" rx="9" ry="18" transform="rotate(14 22 60)" fill="#a5683f" stroke="${C}" stroke-width="2.5"/>
      <ellipse cx="78" cy="60" rx="9" ry="18" transform="rotate(-14 78 60)" fill="#a5683f" stroke="${C}" stroke-width="2.5"/>
      ${olhos(58, 11)}
      <ellipse cx="50" cy="66" rx="4.5" ry="3.3" fill="${C}"/>
      ${sorriso(70)}
      <path d="M48 72.5 Q50 78 52 72.5" fill="#ff8fa3" stroke="${C}" stroke-width="1.5"/>
      ${bochechas(68, 18)}
      ${cachecol("#ff7a59", "#fff")}`),
  },
];
