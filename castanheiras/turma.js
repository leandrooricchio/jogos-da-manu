// A turma do bairro Castanheiras (da novela "A Infância de Romeu e Julieta").
// Só coisas até o capítulo 108, onde a Manu está, para não contar o que ela ainda não viu.
//
// COMO ADICIONAR UM PERSONAGEM: copie uma linha de PERSONAGENS e troque:
//   nome   = como aparece no jogo (não pode repetir)
//   artigo = "o" ou "a" (para dizer "Era a Julieta!")
//   emoji  = um emoji do Emoji 4.0 ou mais antigo (o tablet não mostra os mais novos)
//   grupo  = um id de GRUPOS (entra no "Cada um no seu lugar") ou null (fica fora dele)
//   lado   = um id de LADOS (entra no "Torre ou Vila?") ou null (fica fora dele)
//   dicas  = da mais difícil para a mais fácil (entra no "Quem sou eu?" se tiver 2 ou mais).
//            A última dica precisa ser só dele: nenhum outro personagem pode ter a mesma.
// Todo personagem precisa entrar em pelo menos um modo.

// Famílias e turmas ("Cada um no seu lugar").
const GRUPOS = [
  { id: "monteiro", nome: "Família Monteiro", emoji: "🏰", cor: "#5b7fe0", sombra: "#3f5fbd", frase: "é da família Monteiro" },
  { id: "campos", nome: "Família Campos", emoji: "🏡", cor: "#f39c34", sombra: "#cc7a17", frase: "é da família Campos" },
  { id: "pedalzera", nome: "Pedalzera", emoji: "🚲", cor: "#e8577a", sombra: "#c13a5c", frase: "é da Pedalzera" },
  { id: "extraordinarios", nome: "Extraordinários", emoji: "⭐", cor: "#2fb57f", sombra: "#1f8f61", frase: "é dos Extraordinários" },
];

// Os dois lados do bairro ("Torre ou Vila?").
const LADOS = [
  { id: "torre", nome: "Lado Torre", emoji: "🏢", cor: "#5b7fe0", sombra: "#3f5fbd", frase: "é do Lado Torre" },
  { id: "vila", nome: "Lado Vila", emoji: "🏘️", cor: "#f39c34", sombra: "#cc7a17", frase: "é do Lado Vila" },
];

const PERSONAGENS = [
  // ---------- Família Campos ----------
  { nome: "Julieta", artigo: "a", emoji: "👧", grupo: "campos", lado: "vila",
    dicas: ["Eu moro no lado Vila.", "Meu avô é treinador.", "Eu ando de skate pelo bairro.", "Meu apelido é Juli."] },
  { nome: "Hélio", artigo: "o", emoji: "🏅", grupo: "campos", lado: "vila",
    dicas: ["Eu sou treinador.", "Eu comando o CEC, o centro esportivo.", "Eu sou o avô da Julieta."] },
  { nome: "Clara", artigo: "a", emoji: "👵", grupo: "campos", lado: "vila",
    dicas: ["Eu sou da família Campos.", "Minha neta me conta os segredos dela.", "Eu sou a avó da Julieta."] },
  { nome: "Mariana", artigo: "a", emoji: "💐", grupo: "campos", lado: "vila",
    dicas: ["Eu sou da família Campos.", "Eu cuido do armazém.", "Eu sou a mãe da Julieta."] },
  { nome: "Daniel", artigo: "o", emoji: "👔", grupo: "campos", lado: "vila",
    dicas: ["Eu moro no lado Vila.", "Eu sou o pai da Julieta."] },
  { nome: "Vitor", artigo: "o", emoji: "👱", grupo: "campos", lado: "vila", dicas: [] },

  // ---------- Família Monteiro ----------
  { nome: "Romeu", artigo: "o", emoji: "🎾", grupo: "monteiro", lado: "torre",
    dicas: ["Eu moro no lado Torre.", "Eu gosto mais de esporte em equipe.", "Meus pais querem que eu jogue tênis.", "Meu apelido é Rô."] },
  { nome: "Vera", artigo: "a", emoji: "👩", grupo: "monteiro", lado: "torre",
    dicas: ["Eu sou da família Monteiro.", "Eu quero que meu filho jogue tênis.", "Eu sou a mãe do Romeu."] },
  { nome: "Bernardo", artigo: "o", emoji: "👨", grupo: "monteiro", lado: "torre",
    dicas: ["Eu sou da família Monteiro.", "Minha irmã é a Gláucia.", "Eu sou o pai do Romeu."] },
  { nome: "Gláucia", artigo: "a", emoji: "💅", grupo: "monteiro", lado: "torre",
    dicas: ["Eu adoro aprontar.", "Eu sou irmã do Bernardo.", "Eu sou a tia do Romeu."] },
  { nome: "Leandro", artigo: "o", emoji: "👴", grupo: "monteiro", lado: "torre",
    dicas: ["Eu sou da família Monteiro.", "Eu mando na empresa Monter.", "Eu sou o avô do Romeu."] },
  { nome: "Nando", artigo: "o", emoji: "👓", grupo: "monteiro", lado: "torre",
    dicas: ["Eu moro no Residencial Verona.", "Eu jogo tênis, mas não tão bem quanto meu primo.", "Meu primo é o Romeu.", "Meu irmão mais novo é o Dimitri."] },
  { nome: "Fred", artigo: "o", emoji: "🕶️", grupo: "monteiro", lado: "torre", dicas: [] },

  // ---------- Turma jovem do Lado Vila ----------
  { nome: "Téo", artigo: "o", emoji: "⚽", grupo: null, lado: "vila",
    dicas: ["Eu sou do Lado Vila.", "Meu melhor amigo é o Patrick.", "Eu cuido da Julieta como se ela fosse minha irmã.", "Eu quero ser jogador de futebol."] },
  { nome: "Patrick", artigo: "o", emoji: "🎮", grupo: null, lado: "vila",
    dicas: ["Eu sou do Lado Vila.", "Eu adoro videogame e festas.", "Eu mudei o visual para impressionar a Julieta.", "Meu melhor amigo é o Téo."] },
  // A Lívia fica fora do "Torre ou Vila?": ela trocou de lado e voltou (capítulos 102 a 105).
  { nome: "Lívia", artigo: "a", emoji: "👗", grupo: null, lado: null,
    dicas: ["Eu sou do Lado Vila.", "Eu amo moda e costuro roupas.", "Minhas irmãs são a Karen e a Ellen.", "Eu sou a melhor amiga da Julieta."] },
  { nome: "Sofia", artigo: "a", emoji: "👟", grupo: null, lado: "vila",
    dicas: ["Eu sou educada e delicada.", "Mas na quadra eu viro uma craque!", "Eu sou a menina nova do bairro."] },

  // ---------- Turma jovem do Lado Torre ----------
  { nome: "Alex", artigo: "o", emoji: "🤳", grupo: null, lado: "torre",
    dicas: ["Eu sou do Lado Torre.", "Eu me acho muito bonito.", "Um meme meu viralizou na internet.", "Eu sou o melhor amigo do Romeu."] },
  { nome: "Karen", artigo: "a", emoji: "🎤", grupo: null, lado: "torre",
    dicas: ["Eu adoro cantar.", "Eu me mudei para o Residencial Verona.", "Minhas irmãs são a Lívia e a Ellen."] },
  { nome: "Rosalina", artigo: "a", emoji: "🎻", grupo: null, lado: "torre",
    dicas: ["Eu sou do Lado Torre.", "Meu esporte preferido é o tênis.", "Eu falo alemão.", "Eu toco violino."] },

  // ---------- Pedalzera ----------
  { nome: "Muke", artigo: "o", emoji: "🚲", grupo: "pedalzera", lado: null,
    dicas: ["Eu ando de bicicleta.", "Eu quero mandar no parque.", "Meu nome tem 4 letras e começa com M."] },
  { nome: "Trapaça", artigo: "a", emoji: "🃏", grupo: "pedalzera", lado: null,
    dicas: ["Eu ando de bicicleta.", "Eu colo adesivos nos brinquedos do parque.", "Meu nome é um jeito de enganar no jogo."] },
  { nome: "Fê Dengosa", artigo: "a", emoji: "🎀", grupo: "pedalzera", lado: null,
    dicas: ["Eu ando de bicicleta.", "Eu sou da Pedalzera.", "Meu apelido é Fedê."] },
  { nome: "Chilique", artigo: "o", emoji: "😤", grupo: "pedalzera", lado: null,
    dicas: ["Eu ando de bicicleta.", "Eu sou da Pedalzera.", "Meu nome é o que alguém dá quando fica muito nervoso."] },

  // ---------- Extraordinários ----------
  { nome: "Ian", artigo: "o", emoji: "💭", grupo: "extraordinarios", lado: null,
    dicas: ["Eu uso muito a imaginação.", "Meu irmão é o Alex.", "Meu melhor amigo é o Leon."] },
  { nome: "Nath", artigo: "a", emoji: "🌻", grupo: "extraordinarios", lado: null,
    dicas: ["Eu procuro um lugar para brincar.", "Eu sou dos Extraordinários.", "Minha melhor amiga é a Ellen."] },
  { nome: "Ellen", artigo: "a", emoji: "🌸", grupo: "extraordinarios", lado: null,
    dicas: ["Eu sou dos Extraordinários.", "Minha melhor amiga é a Nath."] },

  // ---------- Adultos do bairro ----------
  { nome: "Amanda", artigo: "a", emoji: "🛒", grupo: null, lado: "vila",
    dicas: ["Eu trabalho no armazém.", "Eu sou a melhor amiga da Mariana.", "Eu sou a madrinha da Julieta."] },
  { nome: "Telma", artigo: "a", emoji: "💆", grupo: null, lado: null,
    dicas: ["Eu trabalho no CEC.", "Eu tenho três filhas.", "Eu sou a mãe da Lívia, da Karen e da Ellen."] },
  { nome: "Fausto", artigo: "o", emoji: "🔑", grupo: null, lado: null,
    dicas: ["Eu sonho em escrever uma peça de teatro.", "Eu sei de tudo o que acontece no prédio.", "Eu sou o zelador do condomínio."] },
  { nome: "Bassânio", artigo: "o", emoji: "🍿", grupo: null, lado: null,
    dicas: ["Eu vim do interior.", "Eu salvei a vida do Ian.", "Tem gente que me chama de Pipoqueiro."] },

  // ---------- Fora do "Cada um no seu lugar" ----------
  // O Dimitri é da família Monteiro, já foi da Pedalzera e hoje é dos Extraordinários.
  { nome: "Dimitri", artigo: "o", emoji: "🤓", grupo: null, lado: null,
    dicas: ["Eu não tenho medo de nada.", "Eu já fui da Pedalzera.", "Eu já entrei no Mundo da Imaginação.", "Meu apelido é Crânio."] },
  { nome: "Leon", artigo: "o", emoji: "🦁", grupo: null, lado: null,
    dicas: ["Eu sou um amigo imaginário.", "Só o Ian consegue me ver.", "Eu uso uma roupa de leão."] },
];
