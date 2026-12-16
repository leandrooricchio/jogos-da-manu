// A turma do bairro Castanheiras (da novela "A Infância de Romeu e Julieta").
// Só coisas do começo da história, para não contar o final.
//
// COMO ADICIONAR UM PERSONAGEM: copie uma linha de PERSONAGENS e troque:
//   nome   = como aparece no jogo (não pode repetir)
//   artigo = "o" ou "a" (para dizer "Era a Julieta!")
//   emoji  = um emoji do Emoji 4.0 ou mais antigo (o tablet não mostra os mais novos)
//   grupo  = um id de GRUPOS (entra no "Cada um no seu lugar") ou null (fica fora dele)
//   dicas  = da mais difícil para a mais fácil (entra no "Quem sou eu?" se tiver 2 ou mais).
//            A última dica precisa ser só dele: nenhum outro personagem pode ter a mesma.

const GRUPOS = [
  { id: "monteiro", nome: "Família Monteiro", emoji: "🏰", cor: "#5b7fe0", sombra: "#3f5fbd", frase: "é da família Monteiro" },
  { id: "campos", nome: "Família Campos", emoji: "🏡", cor: "#f39c34", sombra: "#cc7a17", frase: "é da família Campos" },
  { id: "pedalzera", nome: "Pedalzera", emoji: "🚲", cor: "#e8577a", sombra: "#c13a5c", frase: "é da Pedalzera" },
  { id: "extraordinarios", nome: "Extraordinários", emoji: "⭐", cor: "#2fb57f", sombra: "#1f8f61", frase: "é dos Extraordinários" },
];

const PERSONAGENS = [
  // ---------- Família Campos ----------
  { nome: "Julieta", artigo: "a", emoji: "👧", grupo: "campos",
    dicas: ["Eu moro no lado Vila.", "Meu avô é treinador.", "Eu ando de skate pelo bairro.", "Meu apelido é Juli."] },
  { nome: "Hélio", artigo: "o", emoji: "🏅", grupo: "campos",
    dicas: ["Eu sou treinador.", "Eu comando o CEC, o centro esportivo.", "Eu sou o avô da Julieta."] },
  { nome: "Clara", artigo: "a", emoji: "👵", grupo: "campos",
    dicas: ["Eu sou da família Campos.", "Minha neta me conta os segredos dela.", "Eu sou a avó da Julieta."] },
  { nome: "Mariana", artigo: "a", emoji: "💐", grupo: "campos",
    dicas: ["Eu sou da família Campos.", "Eu sou a mãe da Julieta."] },
  { nome: "Vitor", artigo: "o", emoji: "👱", grupo: "campos", dicas: [] },
  { nome: "Daniel", artigo: "o", emoji: "👔", grupo: "campos", dicas: [] },

  // ---------- Família Monteiro ----------
  { nome: "Romeu", artigo: "o", emoji: "🎾", grupo: "monteiro",
    dicas: ["Eu moro no lado Torre.", "Eu gosto mais de esporte em equipe.", "Meus pais querem que eu jogue tênis.", "Meu apelido é Rô."] },
  { nome: "Vera", artigo: "a", emoji: "👩", grupo: "monteiro",
    dicas: ["Eu sou da família Monteiro.", "Eu quero que meu filho jogue tênis.", "Eu sou a mãe do Romeu."] },
  { nome: "Bernardo", artigo: "o", emoji: "👨", grupo: "monteiro",
    dicas: ["Eu sou da família Monteiro.", "Minha irmã é a Gláucia.", "Eu sou o pai do Romeu."] },
  { nome: "Gláucia", artigo: "a", emoji: "💅", grupo: "monteiro",
    dicas: ["Eu adoro aprontar.", "Eu sou irmã do Bernardo.", "Eu sou a tia do Romeu."] },
  { nome: "Leandro", artigo: "o", emoji: "👴", grupo: "monteiro", dicas: [] },
  { nome: "Fred", artigo: "o", emoji: "🕶️", grupo: "monteiro", dicas: [] },
  { nome: "Nando", artigo: "o", emoji: "👦", grupo: "monteiro", dicas: [] },

  // ---------- Pedalzera ----------
  { nome: "Muke", artigo: "o", emoji: "🚲", grupo: "pedalzera",
    dicas: ["Eu ando de bicicleta.", "Eu quero mandar no parque.", "Meu nome tem 4 letras e começa com M."] },
  { nome: "Trapaça", artigo: "a", emoji: "🃏", grupo: "pedalzera",
    dicas: ["Eu ando de bicicleta.", "Eu colo adesivos nos brinquedos do parque.", "Meu nome é um jeito de enganar no jogo."] },
  { nome: "Fê Dengosa", artigo: "a", emoji: "🎀", grupo: "pedalzera",
    dicas: ["Eu ando de bicicleta.", "Eu sou da Pedalzera.", "Meu apelido é Fedê."] },
  { nome: "Chilique", artigo: "o", emoji: "😤", grupo: "pedalzera",
    dicas: ["Eu ando de bicicleta.", "Eu sou da Pedalzera.", "Meu nome é o que alguém dá quando fica muito nervoso."] },

  // ---------- Extraordinários ----------
  { nome: "Ian", artigo: "o", emoji: "💭", grupo: "extraordinarios",
    dicas: ["Eu uso muito a imaginação.", "Eu sou dos Extraordinários.", "Meu melhor amigo é o Leon."] },
  { nome: "Nath", artigo: "a", emoji: "🌻", grupo: "extraordinarios",
    dicas: ["Eu procuro um lugar para brincar.", "Eu sou dos Extraordinários.", "Minha melhor amiga é a Ellen."] },
  { nome: "Ellen", artigo: "a", emoji: "🌸", grupo: "extraordinarios",
    dicas: ["Eu sou dos Extraordinários.", "Minha melhor amiga é a Nath."] },

  // ---------- Fora do "Cada um no seu lugar" ----------
  // O Dimitri é da família Monteiro, já foi da Pedalzera e hoje é dos Extraordinários.
  { nome: "Dimitri", artigo: "o", emoji: "🤓", grupo: null,
    dicas: ["Eu não tenho medo de nada.", "Eu já fui da Pedalzera.", "Meu apelido é Crânio."] },
  { nome: "Leon", artigo: "o", emoji: "🦁", grupo: null,
    dicas: ["Eu sou um amigo imaginário.", "Só o Ian consegue me ver.", "Eu uso uma roupa de leão."] },
];
