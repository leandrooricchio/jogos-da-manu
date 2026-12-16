// As charadas do jogo. Para uma nova, copie uma linha e troque tudo.
//   pergunta: a charada (o jogo já mostra "O que é, o que é?" em cima)
//   resposta: a resposta certa (não pode repetir: ela identifica a charada no baralho)
//   emoji:    o desenho da resposta (use emojis antigos: o navegador do tablet não mostra os novos)
//   dica:     uma ajudinha curta
//   erradas:  3 opções erradas, que NÃO podem servir também para a charada
// Cada opção errada que for uma resposta de outra charada usa o emoji dela;
// as outras usam o emoji de EMOJIS_EXTRAS (ou nenhum).

const CHARADAS = [
  { pergunta: "Cai em pé e corre deitado.", resposta: "Chuva", emoji: "🌧️", dica: "Molha tudo lá fora.", erradas: ["Vento", "Pássaro", "Nuvem"] },
  { pergunta: "Tem coroa mas não é rei, tem escamas mas não é peixe.", resposta: "Abacaxi", emoji: "🍍", dica: "É uma fruta.", erradas: ["Banana", "Uva", "Tartaruga"] },
  { pergunta: "Nasce grande e morre pequeno.", resposta: "Lápis", emoji: "✏️", dica: "Você usa na escola para escrever.", erradas: ["Árvore", "Bebê", "Balão"] },
  { pergunta: "Tem pescoço mas não tem cabeça.", resposta: "Garrafa", emoji: "🍾", dica: "Guarda água ou suco.", erradas: ["Girafa", "Copo", "Prato"] },
  { pergunta: "Anda, anda, anda e nunca sai do lugar.", resposta: "Relógio", emoji: "⏰", dica: "Mostra as horas.", erradas: ["Carro", "Tartaruga", "Bicicleta"] },
  { pergunta: "Tem chapéu mas não tem cabeça, tem pé mas não tem sapato.", resposta: "Cogumelo", emoji: "🍄", dica: "Nasce no mato depois da chuva.", erradas: ["Árvore", "Boneco de neve", "Flor"] },
  { pergunta: "Uma casinha branca, sem porta nem janela. Para o morador sair, tem que quebrar a parede.", resposta: "Ovo", emoji: "🥚", dica: "A galinha bota.", erradas: ["Coco", "Casa", "Caixa"] },
  { pergunta: "Vai com você para todo lado, mas some no escuro.", resposta: "Sombra", emoji: "👤", dica: "Aparece quando tem sol.", erradas: ["Cachorro", "Mochila", "Lanterna"] },
  { pergunta: "Tem língua mas não fala, e só passeia se alguém levar.", resposta: "Sapato", emoji: "👟", dica: "Você calça no pé.", erradas: ["Meia", "Chapéu", "Mochila"] },
  { pergunta: "Tem leito mas não dorme, tem boca mas não fala.", resposta: "Rio", emoji: "🏞️", dica: "Tem água e peixes.", erradas: ["Cama", "Hospital", "Baleia"] },
  { pergunta: "Quando a chuva desce, ele sobe.", resposta: "Guarda-chuva", emoji: "☂️", dica: "Abre em cima da cabeça.", erradas: ["Avião", "Foguete", "Balão"] },
  { pergunta: "Come e cresce, mas se beber água, morre.", resposta: "Fogo", emoji: "🔥", dica: "É bem quente.", erradas: ["Planta", "Peixe", "Gato"] },
  { pergunta: "Quanto mais se tira, maior fica.", resposta: "Buraco", emoji: "🕳️", dica: "A gente faz cavando.", erradas: ["Bolo", "Pizza", "Sorvete"] },
  { pergunta: "Acende, chora, e quanto mais chora, mais baixinha fica.", resposta: "Vela", emoji: "🕯️", dica: "Tem no bolo de aniversário.", erradas: ["Lâmpada", "Lanterna", "Lápis"] },
  { pergunta: "Brilha no céu de noite, mas não é a lua.", resposta: "Estrela", emoji: "⭐", dica: "No desenho, tem 5 pontas.", erradas: ["Sol", "Nuvem", "Arco-íris"] },
  { pergunta: "Tem folhas mas não é árvore, tem capa mas não é super-herói.", resposta: "Livro", emoji: "📖", dica: "Tem histórias dentro.", erradas: ["Planta", "Sofá", "Flor"] },
  { pergunta: "Atravessa o rio inteirinho e não se molha.", resposta: "Ponte", emoji: "🌉", dica: "Os carros passam por cima.", erradas: ["Barco", "Peixe", "Pato"] },
  { pergunta: "Tem duas argolas e um bico, e só trabalha cortando.", resposta: "Tesoura", emoji: "✂️", dica: "Cuidado, é afiada!", erradas: ["Óculos", "Chave", "Pássaro"] },
  { pergunta: "Senta no seu nariz e segura nas suas orelhas.", resposta: "Óculos", emoji: "👓", dica: "Ajuda a enxergar.", erradas: ["Chapéu", "Relógio", "Coroa"] },
  { pergunta: "Às vezes é redonda, às vezes é um pedacinho, e só aparece direito de noite.", resposta: "Lua", emoji: "🌙", dica: "Fica no céu.", erradas: ["Sol", "Pizza", "Nuvem"] },
  { pergunta: "Tem dois buraquinhos e fica bem no meio do rosto.", resposta: "Nariz", emoji: "👃", dica: "Serve para sentir cheiro.", erradas: ["Boca", "Tomada", "Olho"] },
  { pergunta: "Tem quatro pernas e encosto, mas não sai andando.", resposta: "Cadeira", emoji: "💺", dica: "Serve para sentar.", erradas: ["Cachorro", "Gato", "Cavalo"] },
  { pergunta: "Anda devagarinho com a casa nas costas, e tem casco.", resposta: "Tartaruga", emoji: "🐢", dica: "Esconde a cabeça quando tem medo.", erradas: ["Cachorro", "Coelho", "Pato"] },
  { pergunta: "Leva a casinha nas costas e deixa um rastro brilhante.", resposta: "Caracol", emoji: "🐌", dica: "Tem anteninhas.", erradas: ["Formiga", "Borboleta", "Joaninha"] },
  { pergunta: "Parece um cavalo de pijama listrado.", resposta: "Zebra", emoji: "🦓", dica: "É preta e branca.", erradas: ["Cavalo", "Girafa", "Vaca"] },
  { pergunta: "É enorme, tem orelhas de abano e um nariz comprido que pega as coisas.", resposta: "Elefante", emoji: "🐘", dica: "O nariz dele se chama tromba.", erradas: ["Girafa", "Rinoceronte", "Leão"] },
  { pergunta: "Tem o pescoço tão comprido que come as folhas lá do alto.", resposta: "Girafa", emoji: "🦒", dica: "Tem pintas marrons.", erradas: ["Elefante", "Macaco", "Zebra"] },
  { pergunta: "Tem bigode mas não é vovô, tem unhas mas não vai à manicure.", resposta: "Gato", emoji: "🐈", dica: "Faz miau.", erradas: ["Peixe", "Pato", "Galinha"] },
  { pergunta: "Nasce amarelinha, pula na panela e vira branquinha.", resposta: "Pipoca", emoji: "🍿", dica: "A gente come no cinema.", erradas: ["Ovo", "Arroz", "Queijo"] },
  { pergunta: "Verde por fora, vermelha por dentro, cheia de pintinhas pretas.", resposta: "Melancia", emoji: "🍉", dica: "É uma fruta bem grande.", erradas: ["Morango", "Kiwi", "Abacate"] },
  { pergunta: "É laranja, cresce embaixo da terra e o coelho adora.", resposta: "Cenoura", emoji: "🥕", dica: "É um legume comprido.", erradas: ["Laranja", "Abóbora", "Banana"] },
  { pergunta: "Aparece depois da chuva, tem sete cores e ninguém consegue pegar.", resposta: "Arco-íris", emoji: "🌈", dica: "Fica no céu.", erradas: ["Borboleta", "Balão", "Estrela"] },
  { pergunta: "Cai do céu branquinha e geladinha, e dá para fazer boneco com ela.", resposta: "Neve", emoji: "❄️", dica: "Tem muito no inverno de lugares frios.", erradas: ["Chuva", "Açúcar", "Sorvete"] },
  { pergunta: "Bate, bate, bate, e ninguém apanha.", resposta: "Coração", emoji: "❤️", dica: "Fica dentro do peito.", erradas: ["Tambor", "Martelo", "Bola"] },
  { pergunta: "Tem pés mas não anda, tem cabeceira mas não pensa.", resposta: "Cama", emoji: "🛏️", dica: "Você dorme nela.", erradas: ["Cadeira", "Sofá", "Cachorro"] },
  { pergunta: "Passeia no céu sem ter pés e, às vezes, chora.", resposta: "Nuvem", emoji: "☁️", dica: "Pode ter formato de bichinho.", erradas: ["Avião", "Pássaro", "Balão"] },
  { pergunta: "Acorda de manhã, vai dormir de noitinha e esquenta todo mundo.", resposta: "Sol", emoji: "☀️", dica: "É amarelo e brilha muito.", erradas: ["Lua", "Galo", "Lâmpada"] },
  { pergunta: "Não é dona da casa, mas é ela que abre a porta.", resposta: "Chave", emoji: "🔑", dica: "Fica no chaveiro.", erradas: ["Campainha", "Porta", "Cachorro"] },
  { pergunta: "Leva chute de todo mundo e ninguém fica com pena.", resposta: "Bola", emoji: "⚽", dica: "Rola no campo.", erradas: ["Balão", "Bicicleta", "Livro"] },
  { pergunta: "É geladinho, mora numa casquinha e derrete no sol.", resposta: "Sorvete", emoji: "🍦", dica: "Tem de chocolate e de morango.", erradas: ["Bolo", "Pipoca", "Neve"] },
  { pergunta: "Mora na água, nada o dia inteiro e não tem pernas.", resposta: "Peixe", emoji: "🐟", dica: "Tem escamas e barbatanas.", erradas: ["Pato", "Sapo", "Cachorro"] },
  { pergunta: "Tem casca, é amarelinha, comprida, e o macaco adora.", resposta: "Banana", emoji: "🍌", dica: "É uma fruta.", erradas: ["Maçã", "Uva", "Laranja"] },
];

// Emojis das opções erradas que não são resposta de nenhuma charada.
// Só emojis antigos (que o tablet mostra); quem não tem emoji bom aparece só com o nome.
const EMOJIS_EXTRAS = {
  "Vento": "🌬️", "Pássaro": "🐦", "Uva": "🍇", "Árvore": "🌳", "Bebê": "👶", "Balão": "🎈",
  "Copo": "🥛", "Prato": "🍽️", "Carro": "🚗", "Bicicleta": "🚲", "Boneco de neve": "⛄",
  "Flor": "🌸", "Coco": "🥥", "Caixa": "📦", "Cachorro": "🐕", "Mochila": "🎒",
  "Lanterna": "🔦", "Meia": "🧦", "Chapéu": "🎩", "Hospital": "🏥", "Baleia": "🐳",
  "Avião": "✈️", "Planta": "🌱", "Bolo": "🎂", "Pizza": "🍕", "Lâmpada": "💡",
  "Barco": "⛵", "Pato": "🦆", "Boca": "👄", "Tomada": "🔌", "Coelho": "🐇", "Formiga": "🐜",
  "Borboleta": "🦋", "Cavalo": "🐎", "Vaca": "🐄", "Rinoceronte": "🦏", "Macaco": "🐒",
  "Galinha": "🐔", "Arroz": "🍚", "Queijo": "🧀", "Morango": "🍓", "Kiwi": "🥝",
  "Abacate": "🥑", "Laranja": "🍊", "Abóbora": "🎃", "Açúcar": "🍬", "Tambor": "🥁",
  "Martelo": "🔨", "Sofá": "🛋️", "Olho": "👁️", "Foguete": "🚀", "Leão": "🦁",
  "Joaninha": "🐞", "Coroa": "👑", "Porta": "🚪", "Casa": "🏠", "Galo": "🐓", "Campainha": "🔔", "Sapo": "🐸", "Maçã": "🍎",
};
