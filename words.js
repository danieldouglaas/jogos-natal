(function () {
  'use strict';

  window.JogosNatal = window.JogosNatal || {};

  var WORD_CATEGORIES = [
    'Natal & Festas',
    'Comidas & Bebidas',
    'Filmes, TV & Música',
    'Lugares & Viagens',
    'Objetos & Casa',
    'Animais & Natureza'
  ];

  var WORD_CATEGORY_META = {
    'Natal & Festas': { icon: '🎄', colorClass: 'cat-nat' },
    'Comidas & Bebidas': { icon: '🍽️', colorClass: 'cat-cur' },
    'Filmes, TV & Música': { icon: '🎬', colorClass: 'cat-art' },
    'Lugares & Viagens': { icon: '🌍', colorClass: 'cat-geo' },
    'Objetos & Casa': { icon: '🏠', colorClass: 'cat-his' },
    'Animais & Natureza': { icon: '🌿', colorClass: 'cat-cie' },
    'Família (Personalizadas)': { icon: '❤️', colorClass: 'cat-fam' }
  };

  var WORDS = [
    // =========================================================
    // 1. Natal & Festas (16 palavras)
    // =========================================================
    { id: 'wn-01', category: 'Natal & Festas', word: 'PANETONE', hint: 'Pão doce italiano clássico das ceias de fim de ano.' },
    { id: 'wn-02', category: 'Natal & Festas', word: 'RABANADA', hint: 'Fatia de pão com leite, ovo, açúcar e canela.' },
    { id: 'wn-03', category: 'Natal & Festas', word: 'PRESÉPIO', hint: 'Representação do nascimento de Jesus montada em casa.' },
    { id: 'wn-04', category: 'Natal & Festas', word: 'GUIRLANDA', hint: 'Enfeite circular pendurado na porta de entrada.' },
    { id: 'wn-05', category: 'Natal & Festas', word: 'PAPAI NOEL', hint: 'Bom velhinho de roupa vermelha e barba branca.' },
    { id: 'wn-06', category: 'Natal & Festas', word: 'AMIGO SECRETO', hint: 'Brincadeira de sortear nomes para trocar presentes.' },
    { id: 'wn-07', category: 'Natal & Festas', word: 'NOITE FELIZ', hint: 'Uma das músicas natalinas mais famosas do mundo.' },
    { id: 'wn-08', category: 'Natal & Festas', word: 'PISCA-PISCA', hint: 'Luzinhas coloridas que enfeitam a árvore e a casa.' },
    { id: 'wn-09', category: 'Natal & Festas', word: 'CHOCOTONE', hint: 'Versão do panetone recheada com gotas de chocolate.' },
    { id: 'wn-10', category: 'Natal & Festas', word: 'TRENÓ', hint: 'Veículo mágico puxado pelas renas.' },
    { id: 'wn-11', category: 'Natal & Festas', word: 'BONECO DE NEVE', hint: 'Figura branquinha com nariz de cenoura.' },
    { id: 'wn-12', category: 'Natal & Festas', word: 'CEIA DE NATAL', hint: 'Jantar especial que reúne a família dia 24.' },
    { id: 'wn-13', category: 'Natal & Festas', word: 'REIS MAGOS', hint: 'Levaram ouro, incenso e mirra para Belém.' },
    { id: 'wn-14', category: 'Natal & Festas', word: 'FOGOS DE ARTIFÍCIO', hint: 'Brilham e estouram no céu na virada do ano.' },
    { id: 'wn-15', category: 'Natal & Festas', word: 'PINHEIRO', hint: 'Árvore tradicional escolhida para ser enfeitada.' },
    { id: 'wn-16', category: 'Natal & Festas', word: 'RUDOLFO', hint: 'A rena famosa pelo nariz vermelho brilhante.' },

    // =========================================================
    // 2. Comidas & Bebidas (16 palavras)
    // =========================================================
    { id: 'wc-01', category: 'Comidas & Bebidas', word: 'FEIJOADA', hint: 'Prato brasileiro clássico com feijão preto e carnes.' },
    { id: 'wc-02', category: 'Comidas & Bebidas', word: 'PÃO DE QUEIJO', hint: 'Quitanda mineira feita com polvilho.' },
    { id: 'wc-03', category: 'Comidas & Bebidas', word: 'BRIGADEIRO', hint: 'Docinho de festa feito com leite condensado e chocolate.' },
    { id: 'wc-04', category: 'Comidas & Bebidas', word: 'CHURRASCO', hint: 'Tradição de domingo preparada na brasa.' },
    { id: 'wc-05', category: 'Comidas & Bebidas', word: 'MOQUECA', hint: 'Ensopado típico de peixe muito famoso na Bahia e no ES.' },
    { id: 'wc-06', category: 'Comidas & Bebidas', word: 'STROGONOFF', hint: 'Prato cremoso servido com arroz e batata palha.' },
    { id: 'wc-07', category: 'Comidas & Bebidas', word: 'LASANHA', hint: 'Massa em camadas com molho, queijo e presunto.' },
    { id: 'wc-08', category: 'Comidas & Bebidas', word: 'ACARAJÉ', hint: 'Bolinho de feijão-fradinho frito no azeite de dendê.' },
    { id: 'wc-09', category: 'Comidas & Bebidas', word: 'PUDIM DE LEITE', hint: 'Sobremesa gelada com calda de caramelo.' },
    { id: 'wc-10', category: 'Comidas & Bebidas', word: 'CAIPIRINHA', hint: 'Bebida famosa feita com limão, açúcar e cachaça.' },
    { id: 'wc-11', category: 'Comidas & Bebidas', word: 'COXINHA', hint: 'Salgadinho de frango em formato de gota.' },
    { id: 'wc-12', category: 'Comidas & Bebidas', word: 'PIPOCA', hint: 'Parceria oficial de quem está assistindo a um filme.' },
    { id: 'wc-13', category: 'Comidas & Bebidas', word: 'TAPIOCA', hint: 'Feita com goma de mandioca na frigideira.' },
    { id: 'wc-14', category: 'Comidas & Bebidas', word: 'SALPICÃO', hint: 'Salada cremosa clássica de frango que não falta no Natal.' },
    { id: 'wc-15', category: 'Comidas & Bebidas', word: 'CAFEZINHO', hint: 'Bebida quente indispensável no fim da tarde brasileiro.' },
    { id: 'wc-16', category: 'Comidas & Bebidas', word: 'CHOCOLATE QUENTE', hint: 'Bebida doce e reconfortante para dias frios.' },

    // =========================================================
    // 3. Filmes, TV & Música (16 palavras)
    // =========================================================
    { id: 'wf-01', category: 'Filmes, TV & Música', word: 'ESQUECERAM DE MIM', hint: 'Clássico natalino do garoto Kevin defendendo a casa.' },
    { id: 'wf-02', category: 'Filmes, TV & Música', word: 'O REI LEÃO', hint: 'Animação da Disney com Simba, Timão e Pumba.' },
    { id: 'wf-03', category: 'Filmes, TV & Música', word: 'TURMA DA MÔNICA', hint: 'Criação de Mauricio de Sousa com o bairro do Limoeiro.' },
    { id: 'wf-04', category: 'Filmes, TV & Música', word: 'CHAVES', hint: 'Menino querido da vila que morava no barril.' },
    { id: 'wf-05', category: 'Filmes, TV & Música', word: 'BOSSA NOVA', hint: 'Ritmo brasileiro suave de Tom Jobim e João Gilberto.' },
    { id: 'wf-06', category: 'Filmes, TV & Música', word: 'TOY STORY', hint: 'História dos brinquedos Woody e Buzz Lightyear.' },
    { id: 'wf-07', category: 'Filmes, TV & Música', word: 'CINDERELA', hint: 'Perdeu o sapatinho de cristal à meia-noite.' },
    { id: 'wf-08', category: 'Filmes, TV & Música', word: 'TITANIC', hint: 'Famoso filme de romance passado em um navio.' },
    { id: 'wf-09', category: 'Filmes, TV & Música', word: 'FROZEN', hint: 'Animação com a rainha Elsa e o boneco Olaf.' },
    { id: 'wf-10', category: 'Filmes, TV & Música', word: 'VIOLÃO', hint: 'Instrumento musical clássico com seis cordas.' },
    { id: 'wf-11', category: 'Filmes, TV & Música', word: 'SERTANEJO', hint: 'Estilo musical muito popular de modões e duplas.' },
    { id: 'wf-12', category: 'Filmes, TV & Música', word: 'TOM E JERRY', hint: 'Dupla clássica de desenho animado com gato e rato.' },
    { id: 'wf-13', category: 'Filmes, TV & Música', word: 'HARRY POTTER', hint: 'Jovem bruxo famoso pelos livros e filmes.' },
    { id: 'wf-14', category: 'Filmes, TV & Música', word: 'CARNAVAL', hint: 'Grande festa brasileira com samba, blocos e desfiles.' },
    { id: 'wf-15', category: 'Filmes, TV & Música', word: 'O MÁGICO DE OZ', hint: 'Dorothy segue a estrada de tijolos amarelos.' },
    { id: 'wf-16', category: 'Filmes, TV & Música', word: 'NOVELA', hint: 'Acompanhar os capítulos faz parte da rotina de muitas famílias.' },

    // =========================================================
    // 4. Lugares & Viagens (16 palavras)
    // =========================================================
    { id: 'wl-01', category: 'Lugares & Viagens', word: 'CRISTO REDENTOR', hint: 'Famoso monumento no topo do Morro do Corcovado.' },
    { id: 'wl-02', category: 'Lugares & Viagens', word: 'CATARATAS DO IGUAÇU', hint: 'Quedas d\'água gigantescas no estado do Paraná.' },
    { id: 'wl-03', category: 'Lugares & Viagens', word: 'TORRE EIFFEL', hint: 'Cartão-postal de ferro em Paris, na França.' },
    { id: 'wl-04', category: 'Lugares & Viagens', word: 'MACHU PICCHU', hint: 'Cidade antiga inca nas montanhas do Peru.' },
    { id: 'wl-05', category: 'Lugares & Viagens', word: 'COPACABANA', hint: 'Uma das praias mais famosas do Rio de Janeiro.' },
    { id: 'wl-06', category: 'Lugares & Viagens', word: 'GRAMADO', hint: 'Cidade gaúcha famosa pelo Natal Luz e pelo chocolate.' },
    { id: 'wl-07', category: 'Lugares & Viagens', word: 'SALVADOR', hint: 'Primeira capital do Brasil, famosa pelo Pelourinho.' },
    { id: 'wl-08', category: 'Lugares & Viagens', word: 'PANTANAL', hint: 'Maior planície alagável do mundo, no Centro-Oeste.' },
    { id: 'wl-09', category: 'Lugares & Viagens', word: 'LISBOA', hint: 'Capital de Portugal, famosa pelos bondinhos e pastéis.' },
    { id: 'wl-10', category: 'Lugares & Viagens', word: 'VENEZA', hint: 'Cidade italiana com canais e gôndolas.' },
    { id: 'wl-11', category: 'Lugares & Viagens', word: 'BUENOS AIRES', hint: 'Capital da Argentina, terra do tango.' },
    { id: 'wl-12', category: 'Lugares & Viagens', word: 'AMAZÔNIA', hint: 'Maior floresta tropical do planeta.' },
    { id: 'wl-13', category: 'Lugares & Viagens', word: 'BRASÍLIA', hint: 'Capital do Brasil inaugurada em 1960.' },
    { id: 'wl-14', category: 'Lugares & Viagens', word: 'DESERTO DO SAARA', hint: 'Maior deserto quente do mundo, na África.' },
    { id: 'wl-15', category: 'Lugares & Viagens', word: 'COLISEU', hint: 'Anfiteatro romano antigo localizado na Itália.' },
    { id: 'wl-16', category: 'Lugares & Viagens', word: 'PRAIA', hint: 'Lugar favorito de férias com sol, areia e mar.' },

    // =========================================================
    // 5. Objetos & Casa (16 palavras)
    // =========================================================
    { id: 'wo-01', category: 'Objetos & Casa', word: 'GELADEIRA', hint: 'Mantém as comidas e bebidas bem geladas.' },
    { id: 'wo-02', category: 'Objetos & Casa', word: 'VENTILADOR', hint: 'Ajuda a refrescar a sala nos dias quentes.' },
    { id: 'wo-03', category: 'Objetos & Casa', word: 'TRAVESSEIRO', hint: 'Apoia a cabeça na hora de dormir.' },
    { id: 'wo-04', category: 'Objetos & Casa', word: 'GUARDA-CHUVA', hint: 'Protege da chuva quando você sai de casa.' },
    { id: 'wo-05', category: 'Objetos & Casa', word: 'CONTROLE REMOTO', hint: 'Vive sumindo entre as almofadas do sofá.' },
    { id: 'wo-06', category: 'Objetos & Casa', word: 'MICRO-ONDAS', hint: 'Esquenta a sobra da ceia em poucos minutos.' },
    { id: 'wo-07', category: 'Objetos & Casa', word: 'ESCOVA DE DENTES', hint: 'Usada todos os dias depois das refeições.' },
    { id: 'wo-08', category: 'Objetos & Casa', word: 'DESPERTADOR', hint: 'Aquele que toca cedo demais quando queremos dormir.' },
    { id: 'wo-09', category: 'Objetos & Casa', word: 'BICICLETA', hint: 'Tem duas rodas e funciona com pedais.' },
    { id: 'wo-10', category: 'Objetos & Casa', word: 'CAFETEIRA', hint: 'Eletrodoméstico querido de toda manhã.' },
    { id: 'wo-11', category: 'Objetos & Casa', word: 'ESPELHO', hint: 'Devolve o nosso reflexo na parede.' },
    { id: 'wo-12', category: 'Objetos & Casa', word: 'TELEVISÃO', hint: 'É onde estamos jogando juntos agora!' },
    { id: 'wo-13', category: 'Objetos & Casa', word: 'CHAVEIRO', hint: 'Guarda todas as chaves juntas para não perder.' },
    { id: 'wo-14', category: 'Objetos & Casa', word: 'LIQUIDIFICADOR', hint: 'Bate vitaminas, sucos e massas rapidinho.' },
    { id: 'wo-15', category: 'Objetos & Casa', word: 'ÓCULOS DE SOL', hint: 'Protege os olhos nos dias bem claros.' },
    { id: 'wo-16', category: 'Objetos & Casa', word: 'ABAJUR', hint: 'Luminária aconchegante para a mesinha de cabeceira.' },

    // =========================================================
    // 6. Animais & Natureza (16 palavras)
    // =========================================================
    { id: 'wa-01', category: 'Animais & Natureza', word: 'BALEIA-AZUL', hint: 'O maior animal que já existiu no planeta.' },
    { id: 'wa-02', category: 'Animais & Natureza', word: 'BEIJA-FLOR', hint: 'Pequena ave que bate as asas bem rápido.' },
    { id: 'wa-03', category: 'Animais & Natureza', word: 'ARCO-ÍRIS', hint: 'Surge colorido no céu com sol e chuva.' },
    { id: 'wa-04', category: 'Animais & Natureza', word: 'GIRASSOL', hint: 'Flor amarela que acompanha a luz do dia.' },
    { id: 'wa-05', category: 'Animais & Natureza', word: 'BORBOLETA', hint: 'Antes de voar colorida, era uma lagarta.' },
    { id: 'wa-06', category: 'Animais & Natureza', word: 'ELEFANTE', hint: 'Gigante da savana famoso pela tromba.' },
    { id: 'wa-07', category: 'Animais & Natureza', word: 'PINGUIM', hint: 'Ave que não voa e nada muito bem no frio.' },
    { id: 'wa-08', category: 'Animais & Natureza', word: 'TARTARUGA', hint: 'Carrega a própria casa nas costas.' },
    { id: 'wa-09', category: 'Animais & Natureza', word: 'CACHORRO', hint: 'Conhecido como o melhor amigo do ser humano.' },
    { id: 'wa-10', category: 'Animais & Natureza', word: 'PAPAGAIO', hint: 'Ave brasileira colorida que adora imitar vozes.' },
    { id: 'wa-11', category: 'Animais & Natureza', word: 'GIRAFA', hint: 'O animal terrestre mais alto do mundo.' },
    { id: 'wa-12', category: 'Animais & Natureza', word: 'VAGA-LUME', hint: 'Pequeno inseto que brilha no escuro.' },
    { id: 'wa-13', category: 'Animais & Natureza', word: 'ORQUÍDEA', hint: 'Flor elegante muito presente em casas e jardins.' },
    { id: 'wa-14', category: 'Animais & Natureza', word: 'CANGURU', hint: 'Animal da Austrália que dá grandes saltos.' },
    { id: 'wa-15', category: 'Animais & Natureza', word: 'ESTRELAS', hint: 'Brilham no céu durante uma noite limpa.' },
    { id: 'wa-16', category: 'Animais & Natureza', word: 'GOLFINHO', hint: 'Mamífero marinho muito inteligente e saltitante.' }
  ];

  window.JogosNatal.WORD_CATEGORIES = WORD_CATEGORIES;
  window.JogosNatal.WORD_CATEGORY_META = WORD_CATEGORY_META;
  window.JogosNatal.WORDS = WORDS;
})();
