(function () {
  'use strict';

  window.JogosNatal = window.JogosNatal || {};

  var CATEGORIES = [
    'Brasil & Cultura',
    'Geografia & Mundo',
    'História',
    'Ciência & Natureza',
    'Cinema, Música & Artes',
    'Natal & Tradições',
    'Curiosidades & Cotidiano'
  ];

  var CATEGORY_META = {
    'Brasil & Cultura': { icon: '🌴', colorClass: 'cat-br' },
    'Geografia & Mundo': { icon: '🌍', colorClass: 'cat-geo' },
    'História': { icon: '🏛️', colorClass: 'cat-his' },
    'Ciência & Natureza': { icon: '🔬', colorClass: 'cat-cie' },
    'Cinema, Música & Artes': { icon: '🎬', colorClass: 'cat-art' },
    'Natal & Tradições': { icon: '🎄', colorClass: 'cat-nat' },
    'Curiosidades & Cotidiano': { icon: '💡', colorClass: 'cat-cur' },
    'Família (Personalizadas)': { icon: '❤️', colorClass: 'cat-fam' }
  };

  var QUESTIONS = [
    // =========================================================
    // 1. Brasil & Cultura (22 perguntas)
    // =========================================================
    {
      id: 'br-01',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual cidade foi a primeira capital do Brasil?',
      options: ['Rio de Janeiro', 'Salvador', 'Brasília', 'Recife'],
      answerIndex: 1,
      explanation: 'Salvador foi a primeira capital do Brasil, de 1549 até 1763, quando a sede mudou para o Rio de Janeiro.'
    },
    {
      id: 'br-02',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Em que ano Brasília foi inaugurada como capital do Brasil?',
      options: ['1954', '1958', '1960', '1964'],
      answerIndex: 2,
      explanation: 'Brasília foi inaugurada em 21 de abril de 1960, no governo de Juscelino Kubitschek.'
    },
    {
      id: 'br-03',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Quem é o famoso autor de "Dom Casmurro" e "Memórias Póstumas de Brás Cubas"?',
      options: ['Machado de Assis', 'José de Alencar', 'Monteiro Lobato', 'Jorge Amado'],
      answerIndex: 0,
      explanation: 'Machado de Assis foi um dos maiores escritores brasileiros e o primeiro presidente da Academia Brasileira de Letras.'
    },
    {
      id: 'br-04',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual é o maior estado do Brasil em extensão territorial?',
      options: ['Pará', 'Mato Grosso', 'Minas Gerais', 'Amazonas'],
      answerIndex: 3,
      explanation: 'O Amazonas tem mais de 1,5 milhão de km², sendo o maior estado brasileiro em área.'
    },
    {
      id: 'br-05',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual é a capital do estado do Ceará?',
      options: ['Natal', 'Fortaleza', 'João Pessoa', 'Teresina'],
      answerIndex: 1,
      explanation: 'Fortaleza é a capital do Ceará, famosa por suas praias e pela feira de artesanato.'
    },
    {
      id: 'br-06',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual ingrediente principal é a base do pão de queijo tradicional mineiro?',
      options: ['Farinha de trigo', 'Farinha de mandioca', 'Polvilho', 'Fubá'],
      answerIndex: 2,
      explanation: 'O pão de queijo mineiro é feito tradicionalmente com polvilho doce ou azedo, queijo, leite, óleo e ovos.'
    },
    {
      id: 'br-07',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual artista brasileiro é conhecido como o "Rei do Baião"?',
      options: ['Luiz Gonzaga', 'Gilberto Gil', 'Alceu Valença', 'Dominguinhos'],
      answerIndex: 0,
      explanation: 'Luiz Gonzaga levou o baião, o xote e o forró do sertão nordestino para todo o Brasil.'
    },
    {
      id: 'br-08',
      category: 'Brasil & Cultura',
      difficulty: 'medio',
      question: 'Qual rio é conhecido como o "Velho Chico"?',
      options: ['Rio Paraná', 'Rio Amazonas', 'Rio Tocantins', 'Rio São Francisco'],
      answerIndex: 3,
      explanation: 'O Rio São Francisco nasce em Minas Gerais e atravessa boa parte do Nordeste até desaguar no Oceano Atlântico.'
    },
    {
      id: 'br-09',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual monumento do Rio de Janeiro fica no topo do Morro do Corcovado?',
      options: ['Cristo Redentor', 'Pão de Açúcar', 'Arcos da Lapa', 'Maracanã'],
      answerIndex: 0,
      explanation: 'Inaugurado em 1931, o Cristo Redentor tem 38 metros de altura contando o pedestal.'
    },
    {
      id: 'br-10',
      category: 'Brasil & Cultura',
      difficulty: 'medio',
      question: 'Quantos estados possui o Brasil, sem contar o Distrito Federal?',
      options: ['24', '25', '26', '27'],
      answerIndex: 2,
      explanation: 'O Brasil tem 26 estados e 1 Distrito Federal, totalizando 27 unidades federativas.'
    },
    {
      id: 'br-11',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Quem compôs a música "Garota de Ipanema" junto com Vinicius de Moraes?',
      options: ['Chico Buarque', 'Tom Jobim', 'Caetano Veloso', 'Cartola'],
      answerIndex: 1,
      explanation: 'Tom Jobim e Vinicius de Moraes criaram "Garota de Ipanema" em 1962, um dos maiores sucessos da Bossa Nova.'
    },
    {
      id: 'br-12',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual é o prato típico baiano feito com massa de feijão-fradinho frita no azeite de dendê?',
      options: ['Vatapá', 'Caruru', 'Moqueca', 'Acarajé'],
      answerIndex: 3,
      explanation: 'O acarajé é Patrimônio Cultural Imaterial do Brasil e símbolo da culinária afro-baiana.'
    },
    {
      id: 'br-13',
      category: 'Brasil & Cultura',
      difficulty: 'medio',
      question: 'Qual cidade brasileira ficou famosa pelo estilo arquitetônico projetado por Oscar Niemeyer e pelo plano piloto de Lúcio Costa?',
      options: ['Brasília', 'Goiânia', 'Belo Horizonte', 'Palmas'],
      answerIndex: 0,
      explanation: 'O Plano Piloto de Brasília foi desenhado por Lúcio Costa e os principais prédios públicos, por Oscar Niemeyer.'
    },
    {
      id: 'br-14',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual escritor criou o Sítio do Picapau Amarelo e a boneca Emília?',
      options: ['Ziraldo', 'Mauricio de Sousa', 'Monteiro Lobato', 'Ruth Rocha'],
      answerIndex: 2,
      explanation: 'Monteiro Lobato publicou as primeiras histórias do Sítio do Picapau Amarelo em 1920.'
    },
    {
      id: 'br-15',
      category: 'Brasil & Cultura',
      difficulty: 'medio',
      question: 'Qual bioma brasileiro é considerado a maior planície alagável do mundo?',
      options: ['Amazônia', 'Pantanal', 'Cerrado', 'Caatinga'],
      answerIndex: 1,
      explanation: 'O Pantanal abrange parte de Mato Grosso e Mato Grosso do Sul e abriga enorme biodiversidade.'
    },
    {
      id: 'br-16',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Em que região do Brasil ficam as famosas Cataratas do Iguaçu?',
      options: ['Norte', 'Sudeste', 'Centro-Oeste', 'Sul'],
      answerIndex: 3,
      explanation: 'As Cataratas do Iguaçu ficam em Foz do Iguaçu, no estado do Paraná, na região Sul.'
    },
    {
      id: 'br-17',
      category: 'Brasil & Cultura',
      difficulty: 'medio',
      question: 'Qual arquiteto e escultor mineiro do período colonial ficou conhecido como Aleijadinho?',
      options: ['Antônio Francisco Lisboa', 'Mestre Ataíde', 'Cândido Portinari', 'Tarsila do Amaral'],
      answerIndex: 0,
      explanation: 'Antônio Francisco Lisboa, o Aleijadinho, esculpiu obras-primas barrocas como os Doze Profetas em Congonhas.'
    },
    {
      id: 'br-18',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual famosa pintora brasileira criou o quadro "Abaporu" em 1928?',
      options: ['Anita Malfatti', 'Lygia Clark', 'Tarsila do Amaral', 'Beatriz Milhazes'],
      answerIndex: 2,
      explanation: 'O "Abaporu", de Tarsila do Amaral, inspirou o Movimento Antropofágico no modernismo brasileiro.'
    },
    {
      id: 'br-19',
      category: 'Brasil & Cultura',
      difficulty: 'medio',
      question: 'Qual é a moeda oficial do Brasil atualmente, criada em 1994?',
      options: ['Cruzeiro', 'Real', 'Cruzado', 'Escudo'],
      answerIndex: 1,
      explanation: 'O Real entrou em circulação em 1º de julho de 1994, substituindo o Cruzeiro Real.'
    },
    {
      id: 'br-20',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual estado brasileiro tem como capital a cidade de Belo Horizonte?',
      options: ['Espírito Santo', 'Goiás', 'Bahia', 'Minas Gerais'],
      answerIndex: 3,
      explanation: 'Belo Horizonte foi inaugurada em 1897 para ser a nova capital de Minas Gerais, substituindo Ouro Preto.'
    },
    {
      id: 'br-21',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual doce tipicamente brasileiro recebeu esse nome em homenagem a um candidato à presidência em 1945?',
      options: ['Brigadeiro', 'Beijinho', 'Quindim', 'Pé-de-moleque'],
      answerIndex: 0,
      explanation: 'O brigadeiro foi popularizado durante a campanha do Brigadeiro Eduardo Gomes nos anos 1940.'
    },
    {
      id: 'br-22',
      category: 'Brasil & Cultura',
      difficulty: 'medio',
      question: 'O nome da cidade de Curitiba tem origem na língua guarani. O que significa "Curitiba"?',
      options: ['Terra das águas', 'Grande rio', 'Muitos pinheiros', 'Morro alto'],
      answerIndex: 2,
      explanation: 'A palavra Curitiba vem do guarani "kur yt yba", que significa "muitos pinheiros" (pinheiral).'
    },
    {
      id: 'br-23',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual cidade brasileira é famosa pelo Pelourinho e pelo Elevador Lacerda?',
      options: ['Salvador', 'Olinda', 'São Luís', 'Belém'],
      answerIndex: 0,
      explanation: 'O Elevador Lacerda liga a Cidade Baixa à Cidade Alta em Salvador, na Bahia, desde 1873.'
    },
    {
      id: 'br-24',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual é o nome do prato gaúcho típico preparado na brasa com cortes de carne como picanha e costela?',
      options: ['Feijoada', 'Barreado', 'Moqueca', 'Churrasco'],
      answerIndex: 3,
      explanation: 'O churrasco gaúcho é uma tradição centenária dos pampas no sul do Brasil.'
    },
    {
      id: 'br-25',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual capital brasileira fica na região Norte e abriga o famoso Teatro Amazonas?',
      options: ['Belém', 'Manaus', 'Porto Velho', 'Macapá'],
      answerIndex: 1,
      explanation: 'Inaugurado em 1896 durante o ciclo da borracha, o Teatro Amazonas é o cartão-postal de Manaus.'
    },
    {
      id: 'br-26',
      category: 'Brasil & Cultura',
      difficulty: 'medio',
      question: 'Qual é o estado brasileiro com o maior número de municípios?',
      options: ['São Paulo', 'Bahia', 'Minas Gerais', 'Paraná'],
      answerIndex: 2,
      explanation: 'Minas Gerais possui 853 municípios, o maior número entre todos os estados do Brasil.'
    },
    {
      id: 'br-27',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual poeta brasileiro escreveu os versos famosos "No meio do caminho tinha uma pedra"?',
      options: ['Carlos Drummond de Andrade', 'Vinicius de Moraes', 'Manuel Bandeira', 'Mario Quintana'],
      answerIndex: 0,
      explanation: 'O poema "No Meio do Caminho", de Carlos Drummond de Andrade, foi publicado em 1928.'
    },
    {
      id: 'br-28',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual fruta roxa da Amazônia virou moda no Brasil inteiro servida gelada na tigela?',
      options: ['Cupuaçu', 'Graviola', 'Caju', 'Açaí'],
      answerIndex: 3,
      explanation: 'Tradicional na culinária paraense com peixe e farinha, o açaí ganhou o país também como sobremesa gelada.'
    },
    {
      id: 'br-29',
      category: 'Brasil & Cultura',
      difficulty: 'medio',
      question: 'Qual ritmo musical nasceu no Rio de Janeiro no início do século XX e ganhou o mundo com desfiles de Carnaval?',
      options: ['Frevo', 'Samba', 'Maracatu', 'Sertanejo'],
      answerIndex: 1,
      explanation: 'O samba carioca é Patrimônio Cultural do Brasil e coração das escolas de samba.'
    },
    {
      id: 'br-30',
      category: 'Brasil & Cultura',
      difficulty: 'facil',
      question: 'Qual famosa feira ou festa junina do Nordeste acontece com grandes quadrilhas em cidades como Campina Grande e Caruaru?',
      options: ['Oktoberfest', 'Festa da Uva', 'São João', 'Bumba Meu Boi de Parintins'],
      answerIndex: 2,
      explanation: 'Campina Grande (PB) e Caruaru (PE) disputam tradicionalmente o título de "Maior São João do Mundo".'
    },

    // =========================================================
    // 2. Geografia & Mundo (18 perguntas)
    // =========================================================
    {
      id: 'geo-01',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual é o maior oceano do planeta Terra?',
      options: ['Atlântico', 'Pacífico', 'Índico', 'Ártico'],
      answerIndex: 1,
      explanation: 'O Oceano Pacífico cobre cerca de um terço de toda a superfície da Terra.'
    },
    {
      id: 'geo-02',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Em qual país está localizado o monumento conhecido como Torre Eiffel?',
      options: ['Itália', 'Espanha', 'França', 'Alemanha'],
      answerIndex: 2,
      explanation: 'A Torre Eiffel fica em Paris, na França, e foi inaugurada em 1889.'
    },
    {
      id: 'geo-03',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual é o maior continente do mundo em extensão territorial?',
      options: ['Ásia', 'África', 'América', 'Europa'],
      answerIndex: 0,
      explanation: 'A Ásia é o maior continente tanto em área quanto em população.'
    },
    {
      id: 'geo-04',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual é a capital de Portugal?',
      options: ['Porto', 'Coimbra', 'Faro', 'Lisboa'],
      answerIndex: 3,
      explanation: 'Lisboa é a capital de Portugal e fica às margens do rio Tejo.'
    },
    {
      id: 'geo-05',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Em que continente fica localizado o Egito?',
      options: ['Ásia', 'África', 'Europa', 'Oceania'],
      answerIndex: 1,
      explanation: 'A maior parte do Egito está no nordeste da África, com a Península do Sinai já na Ásia.'
    },
    {
      id: 'geo-06',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual é a capital da Argentina?',
      options: ['Córdoba', 'Rosário', 'Buenos Aires', 'Mendoza'],
      answerIndex: 2,
      explanation: 'Buenos Aires fica às margens do Rio da Prata e é famosa por sua arquitetura e pelo tango.'
    },
    {
      id: 'geo-07',
      category: 'Geografia & Mundo',
      difficulty: 'medio',
      question: 'Qual é o país mais extenso do mundo em território?',
      options: ['Rússia', 'Canadá', 'China', 'Estados Unidos'],
      answerIndex: 0,
      explanation: 'A Rússia ocupa cerca de 17 milhões de km², estendendo-se da Europa até a Ásia.'
    },
    {
      id: 'geo-08',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual famoso deserto é o maior deserto quente do mundo?',
      options: ['Gobi', 'Atacama', 'Kalahari', 'Saara'],
      answerIndex: 3,
      explanation: 'O Deserto do Saara, no norte da África, tem quase a mesma área do Brasil.'
    },
    {
      id: 'geo-09',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual cidade italiana é famosa pelos canais e gôndolas?',
      options: ['Roma', 'Veneza', 'Florença', 'Milão'],
      answerIndex: 1,
      explanation: 'Veneza foi construída sobre mais de cem pequenas ilhas ligadas por pontes e canais.'
    },
    {
      id: 'geo-10',
      category: 'Geografia & Mundo',
      difficulty: 'medio',
      question: 'Em qual país fica a cidade antiga de Machu Picchu?',
      options: ['Bolívia', 'Chile', 'Peru', 'Equador'],
      answerIndex: 2,
      explanation: 'Machu Picchu foi construída pelos incas no século XV, no alto da Cordilheira dos Andes, no Peru.'
    },
    {
      id: 'geo-11',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual é a capital do Japão?',
      options: ['Tóquio', 'Quioto', 'Osaka', 'Hiroshima'],
      answerIndex: 0,
      explanation: 'Tóquio é a capital japonesa desde 1868 e uma das regiões metropolitanas mais populosas do mundo.'
    },
    {
      id: 'geo-12',
      category: 'Geografia & Mundo',
      difficulty: 'medio',
      question: 'Qual é o menor país do mundo em área e população?',
      options: ['Mônaco', 'San Marino', 'Malta', 'Vaticano'],
      answerIndex: 3,
      explanation: 'A Cidade do Vaticano, cercada por Roma, tem menos de 0,5 km² e é a sede da Igreja Católica.'
    },
    {
      id: 'geo-13',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual é o idioma oficial falado em maior número de países na América do Sul?',
      options: ['Português', 'Espanhol', 'Inglês', 'Francês'],
      answerIndex: 1,
      explanation: 'Nove países da América do Sul têm o espanhol como idioma oficial, enquanto o Brasil fala português.'
    },
    {
      id: 'geo-14',
      category: 'Geografia & Mundo',
      difficulty: 'medio',
      question: 'Qual cordilheira abriga o Monte Everest, o pico mais alto da Terra?',
      options: ['Andes', 'Alpes', 'Himalaia', 'Montanhas Rochosas'],
      answerIndex: 2,
      explanation: 'O Everest fica no Himalaia, na fronteira entre o Nepal e o Tibete, com 8.848 metros de altitude.'
    },
    {
      id: 'geo-15',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'A Austrália fica localizada em qual continente?',
      options: ['Oceania', 'Ásia', 'África', 'América'],
      answerIndex: 0,
      explanation: 'A Austrália é o maior país da Oceania e famosa pelos cangurus e coalas.'
    },
    {
      id: 'geo-16',
      category: 'Geografia & Mundo',
      difficulty: 'medio',
      question: 'Qual país é conhecido como a "Terra do Sol Nascente"?',
      options: ['Coreia do Sul', 'Tailândia', 'China', 'Japão'],
      answerIndex: 3,
      explanation: 'O próprio nome do Japão ("Nihon" ou "Nippon") significa "origem do sol".'
    },
    {
      id: 'geo-17',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual é a capital da Espanha?',
      options: ['Barcelona', 'Madri', 'Sevilha', 'Valência'],
      answerIndex: 1,
      explanation: 'Madri é a capital da Espanha e abriga o famoso Museu do Prado.'
    },
    {
      id: 'geo-18',
      category: 'Geografia & Mundo',
      difficulty: 'medio',
      question: 'Qual país não faz fronteira com o Brasil?',
      options: ['Uruguai', 'Bolívia', 'Chile', 'Colômbia'],
      answerIndex: 2,
      explanation: 'Na América do Sul, apenas Chile e Equador não fazem fronteira com o Brasil.'
    },
    {
      id: 'geo-19',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual é a capital da Inglaterra e do Reino Unido?',
      options: ['Londres', 'Dublin', 'Edimburgo', 'Manchester'],
      answerIndex: 0,
      explanation: 'Londres é banhada pelo rio Tâmisa e famosa pelo Big Ben e pelo Palácio de Buckingham.'
    },
    {
      id: 'geo-20',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual famoso monumento em forma de anfiteatro fica no centro de Roma, na Itália?',
      options: ['Partenon', 'Panteão de Paris', 'Torre de Pisa', 'Coliseu'],
      answerIndex: 3,
      explanation: 'Inaugurado em 80 d.C., o Coliseu abrigava espetáculos públicos para cerca de 50 mil pessoas.'
    },
    {
      id: 'geo-21',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual é o rio mais longo da América do Sul e o maior em volume de água do mundo?',
      options: ['Rio Nilo', 'Rio Amazonas', 'Rio Paraná', 'Rio Orinoco'],
      answerIndex: 1,
      explanation: 'O Rio Amazonas atravessa a maior floresta tropical do planeta e deságua no Oceano Atlântico.'
    },
    {
      id: 'geo-22',
      category: 'Geografia & Mundo',
      difficulty: 'medio',
      question: 'Qual país europeu é famoso pelos moinhos de vento, campos de tulipas e canais de bicicleta?',
      options: ['Bélgica', 'Suíça', 'Países Baixos (Holanda)', 'Áustria'],
      answerIndex: 2,
      explanation: 'Os Países Baixos têm mais bicicletas do que habitantes e são famosos pelas tulipas.'
    },
    {
      id: 'geo-23',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual é a capital dos Estados Unidos?',
      options: ['Washington, D.C.', 'Nova York', 'Los Angeles', 'Miami'],
      answerIndex: 0,
      explanation: 'Muita gente confunde com Nova York, mas a capital americana é Washington, D.C., onde fica a Casa Branca.'
    },
    {
      id: 'geo-24',
      category: 'Geografia & Mundo',
      difficulty: 'medio',
      question: 'Qual país tem uma folha de bordo vermelha bem no centro de sua bandeira?',
      options: ['Noruega', 'Suécia', 'Dinamarca', 'Canadá'],
      answerIndex: 3,
      explanation: 'O Canadá adotou sua famosa bandeira vermelha e branca com a folha de bordo em 1965.'
    },
    {
      id: 'geo-25',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual país abriga a famosa Estátua da Liberdade?',
      options: ['França', 'Estados Unidos', 'Inglaterra', 'Alemanha'],
      answerIndex: 1,
      explanation: 'A Estátua da Liberdade fica em Nova York e foi um presente da França aos Estados Unidos em 1886.'
    },
    {
      id: 'geo-26',
      category: 'Geografia & Mundo',
      difficulty: 'medio',
      question: 'Em qual país fica o Taj Mahal, famoso mausoléu de mármore branco?',
      options: ['Egito', 'Turquia', 'Índia', 'Irã'],
      answerIndex: 2,
      explanation: 'Localizado em Agra, na Índia, o Taj Mahal é considerado uma das Novas Sete Maravilhas do Mundo.'
    },
    {
      id: 'geo-27',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual é a capital da Itália?',
      options: ['Roma', 'Milão', 'Nápoles', 'Turim'],
      answerIndex: 0,
      explanation: 'Conhecida como a "Cidade Eterna", Roma tem quase três mil anos de história.'
    },
    {
      id: 'geo-28',
      category: 'Geografia & Mundo',
      difficulty: 'medio',
      question: 'Qual linha imaginária divide a Terra entre o Hemisfério Norte e o Hemisfério Sul?',
      options: ['Meridiano de Greenwich', 'Trópico de Capricórnio', 'Trópico de Câncer', 'Linha do Equador'],
      answerIndex: 3,
      explanation: 'A Linha do Equador passa inclusive pelo norte do Brasil, cortando cidades como Macapá.'
    },
    {
      id: 'geo-29',
      category: 'Geografia & Mundo',
      difficulty: 'facil',
      question: 'Qual é a capital do México?',
      options: ['Cancún', 'Cidade do México', 'Guadalajara', 'Acapulco'],
      answerIndex: 1,
      explanation: 'A Cidade do México fica a mais de 2.200 metros de altitude, onde antes ficava a capital asteca Tenochtitlán.'
    },
    {
      id: 'geo-30',
      category: 'Geografia & Mundo',
      difficulty: 'medio',
      question: 'Qual país sul-americano tem como capital a cidade de Montevidéu?',
      options: ['Paraguai', 'Bolívia', 'Uruguai', 'Peru'],
      answerIndex: 2,
      explanation: 'Montevidéu fica às margens do Rio da Prata e é a capital do Uruguai, vizinho do Rio Grande do Sul.'
    },

    // =========================================================
    // 3. História (18 perguntas)
    // =========================================================
    {
      id: 'his-01',
      category: 'História',
      difficulty: 'facil',
      question: 'Em que ano aconteceu a Proclamação da Independência do Brasil?',
      options: ['1822', '1808', '1889', '1500'],
      answerIndex: 0,
      explanation: 'A Independência foi proclamada em 7 de setembro de 1822, às margens do riacho Ipiranga.'
    },
    {
      id: 'his-02',
      category: 'História',
      difficulty: 'facil',
      question: 'Quem foi o primeiro astronauta a pisar na Lua em 1969?',
      options: ['Yuri Gagarin', 'Buzz Aldrin', 'Michael Collins', 'Neil Armstrong'],
      answerIndex: 3,
      explanation: 'Neil Armstrong pisou na Lua em 20 de julho de 1969, durante a missão Apollo 11.'
    },
    {
      id: 'his-03',
      category: 'História',
      difficulty: 'facil',
      question: 'Qual navegador português liderou a frota que chegou ao Brasil em 1500?',
      options: ['Vasco da Gama', 'Pedro Álvares Cabral', 'Fernão de Magalhães', 'Bartolomeu Dias'],
      answerIndex: 1,
      explanation: 'Pedro Álvares Cabral desembarcou em Porto Seguro, na Bahia, em 22 de abril de 1500.'
    },
    {
      id: 'his-04',
      category: 'História',
      difficulty: 'facil',
      question: 'Qual evento histórico levou à queda de um muro famoso na Alemanha em 1989?',
      options: ['Primeira Guerra Mundial', 'Revolução Francesa', 'Queda do Muro de Berlim', 'Corrida Espacial'],
      answerIndex: 2,
      explanation: 'A queda do Muro de Berlim, em 9 de novembro de 1989, simbolizou o fim da divisão da Alemanha.'
    },
    {
      id: 'his-05',
      category: 'História',
      difficulty: 'facil',
      question: 'Quem assinou a Lei Áurea, abolindo a escravidão no Brasil em 1888?',
      options: ['Princesa Isabel', 'Dom Pedro I', 'Dom Pedro II', 'Tiradentes'],
      answerIndex: 0,
      explanation: 'A Princesa Isabel assinou a Lei Áurea em 13 de maio de 1888, enquanto exercia a regência.'
    },
    {
      id: 'his-06',
      category: 'História',
      difficulty: 'facil',
      question: 'Qual civilização antiga construiu as grandes pirâmides de Gizé?',
      options: ['Gregos', 'Romanos', 'Babilônios', 'Egípcios'],
      answerIndex: 3,
      explanation: 'As pirâmides de Gizé foram construídas há mais de 4.500 anos no Antigo Egito como túmulos para faraós.'
    },
    {
      id: 'his-07',
      category: 'História',
      difficulty: 'medio',
      question: 'Em que país nasceram os Jogos Olímpicos da Antiguidade?',
      options: ['Itália', 'Grécia', 'Egito', 'França'],
      answerIndex: 1,
      explanation: 'Os Jogos Olímpicos começaram em Olímpia, na Grécia Antiga, por volta de 776 a.C.'
    },
    {
      id: 'his-08',
      category: 'História',
      difficulty: 'facil',
      question: 'Qual brasileiro ficou famoso por pilotar o 14-Bis em Paris, em 1906?',
      options: ['Irmãos Wright', 'Rui Barbosa', 'Santos Dumont', 'Vital Brazil'],
      answerIndex: 2,
      explanation: 'Alberto Santos Dumont realizou o voo público do 14-Bis em Paris diante de grande multidão.'
    },
    {
      id: 'his-09',
      category: 'História',
      difficulty: 'facil',
      question: 'Qual famoso navio transatlântico afundou em sua viagem inaugural em 1912?',
      options: ['Titanic', 'Carpathia', 'Queen Mary', 'Santa Maria'],
      answerIndex: 0,
      explanation: 'O RMS Titanic colidiu com um iceberg no Atlântico Norte em abril de 1912.'
    },
    {
      id: 'his-10',
      category: 'História',
      difficulty: 'medio',
      question: 'Em que ano terminou a Segunda Guerra Mundial?',
      options: ['1942', '1943', '1944', '1945'],
      answerIndex: 3,
      explanation: 'A Segunda Guerra Mundial durou de 1939 a 1945, sendo o conflito mais amplo da história.'
    },
    {
      id: 'his-11',
      category: 'História',
      difficulty: 'facil',
      question: 'Qual era a principal língua falada na Roma Antiga?',
      options: ['Grego', 'Latim', 'Italiano', 'Hebraico'],
      answerIndex: 1,
      explanation: 'Do latim nasceram as chamadas línguas românicas, como português, espanhol, francês e italiano.'
    },
    {
      id: 'his-12',
      category: 'História',
      difficulty: 'medio',
      question: 'Qual inventor alemão revolucionou o mundo com a prensa de tipos móveis no século XV?',
      options: ['Albert Einstein', 'Leonardo da Vinci', 'Johannes Gutenberg', 'Galileu Galilei'],
      answerIndex: 2,
      explanation: 'A prensa de Gutenberg barateou e acelerou a impressão de livros, mudando o acesso ao conhecimento.'
    },
    {
      id: 'his-13',
      category: 'História',
      difficulty: 'facil',
      question: 'Quem foi o primeiro presidente da República do Brasil?',
      options: ['Deodoro da Fonseca', 'Getúlio Vargas', 'Floriano Peixoto', 'Juscelino Kubitschek'],
      answerIndex: 0,
      explanation: 'O Marechal Deodoro da Fonseca proclamou a República em 15 de novembro de 1889 e tornou-se o primeiro presidente.'
    },
    {
      id: 'his-14',
      category: 'História',
      difficulty: 'facil',
      question: 'Qual cientista e artista do Renascimento pintou a "Mona Lisa" e "A Última Ceia"?',
      options: ['Michelangelo', 'Rafael', 'Donatello', 'Leonardo da Vinci'],
      answerIndex: 3,
      explanation: 'Leonardo da Vinci viveu na Itália entre 1452 e 1519 e também encheu cadernos com projetos de invenções.'
    },
    {
      id: 'his-15',
      category: 'História',
      difficulty: 'medio',
      question: 'Qual líder sul-africano lutou contra o apartheid e se tornou presidente de seu país em 1994?',
      options: ['Mahatma Gandhi', 'Nelson Mandela', 'Martin Luther King', 'Desmond Tutu'],
      answerIndex: 1,
      explanation: 'Nelson Mandela passou 27 anos preso e, após libertado, conduziu uma transição pacífica na África do Sul.'
    },
    {
      id: 'his-16',
      category: 'História',
      difficulty: 'facil',
      question: 'Qual civilização antiga inventou o papel, a pólvora e a bússola?',
      options: ['Japão', 'Índia', 'China', 'Egito'],
      answerIndex: 2,
      explanation: 'O papel, a pólvora, a bússola e a impressão em blocos são conhecidas como as Quatro Grandes Invenções da China Antiga.'
    },
    {
      id: 'his-17',
      category: 'História',
      difficulty: 'medio',
      question: 'Qual evento em 1789 deu início à Idade Contemporânea com o lema "Liberdade, Igualdade e Fraternidade"?',
      options: ['Revolução Francesa', 'Revolução Industrial', 'Independência dos EUA', 'Descobrimento da América'],
      answerIndex: 0,
      explanation: 'A Revolução Francesa começou em 1789, com a Queda da Bastilha em 14 de julho.'
    },
    {
      id: 'his-18',
      category: 'História',
      difficulty: 'facil',
      question: 'O Dia de Tiradentes, feriado nacional em 21 de abril, homenageia um herói de qual movimento?',
      options: ['Guerra de Canudos', 'Revolta da Chibata', 'Revolução Farroupilha', 'Inconfidência Mineira'],
      answerIndex: 3,
      explanation: 'Tiradentes (Joaquim José da Silva Xavier) foi um dos líderes da Inconfidência Mineira, em 1789.'
    },
    {
      id: 'his-19',
      category: 'História',
      difficulty: 'facil',
      question: 'Em que ano a família real portuguesa chegou ao Brasil, fugindo das tropas de Napoleão?',
      options: ['1808', '1750', '1822', '1889'],
      answerIndex: 0,
      explanation: 'A chegada da Corte em 1808 transformou o Rio de Janeiro na sede do Império Português.'
    },
    {
      id: 'his-20',
      category: 'História',
      difficulty: 'facil',
      question: 'Quem foi o presidente brasileiro que criou a CLT (leis trabalhistas) e ficou conhecido como o "Pai dos Pobres"?',
      options: ['Juscelino Kubitschek', 'Tancredo Neves', 'Prudente de Morais', 'Getúlio Vargas'],
      answerIndex: 3,
      explanation: 'Getúlio Vargas governou o Brasil entre 1930 e 1945 e retornou como presidente eleito em 1951.'
    },
    {
      id: 'his-21',
      category: 'História',
      difficulty: 'medio',
      question: 'Qual cientista inventou a lâmpada elétrica incandescente comercial em 1879?',
      options: ['Nikola Tesla', 'Thomas Edison', 'Isaac Newton', 'Alexander Graham Bell'],
      answerIndex: 1,
      explanation: 'Thomas Edison patenteou mais de mil invenções, entre elas o fonógrafo e a lâmpada prática.'
    },
    {
      id: 'his-22',
      category: 'História',
      difficulty: 'facil',
      question: 'Qual navegante italiano a serviço da Espanha chegou à América em 1492?',
      options: ['Pedro Álvares Cabral', 'Vasco da Gama', 'Cristóvão Colombo', 'Américo Vespúcio'],
      answerIndex: 2,
      explanation: 'Colombo navegava rumo à Índia quando chegou a ilhas do Caribe, em 12 de outubro de 1492.'
    },
    {
      id: 'his-23',
      category: 'História',
      difficulty: 'medio',
      question: 'Qual rainha famosa do Antigo Egito ficou conhecida por sua inteligência e por sua aliança com Júlio César e Marco Antônio?',
      options: ['Cleópatra', 'Nefertiti', 'Hatshepsut', 'Isis'],
      answerIndex: 0,
      explanation: 'Cleópatra VII foi a última governante ativa do Egito antigo antes da anexação romana.'
    },
    {
      id: 'his-24',
      category: 'História',
      difficulty: 'facil',
      question: 'Quem inventou o telefone, patenteando o aparelho em 1876?',
      options: ['Santos Dumont', 'Guglielmo Marconi', 'Benjamin Franklin', 'Alexander Graham Bell'],
      answerIndex: 3,
      explanation: 'A invenção de Graham Bell revolucionou a comunicação a distância no mundo inteiro.'
    },
    {
      id: 'his-25',
      category: 'História',
      difficulty: 'medio',
      question: 'Qual médico e cientista brasileiro criou o Instituto Butantan e o soro contra picada de cobra?',
      options: ['Oswaldo Cruz', 'Vital Brazil', 'Carlos Chagas', 'Adolfo Lutz'],
      answerIndex: 1,
      explanation: 'Vital Brazil foi pioneiro na criação de soros antiofídicos específicos, salvando milhares de vidas.'
    },
    {
      id: 'his-26',
      category: 'História',
      difficulty: 'facil',
      question: 'Em que ano aconteceu a Proclamação da República no Brasil?',
      options: ['1822', '1888', '1889', '1900'],
      answerIndex: 2,
      explanation: 'A República foi proclamada em 15 de novembro de 1889, encerrando o período imperial brasileiro.'
    },
    {
      id: 'his-27',
      category: 'História',
      difficulty: 'facil',
      question: 'Qual líder indiano pregou a resistência pacífica e ajudou a conquistar a independência da Índia em 1947?',
      options: ['Mahatma Gandhi', 'Dalai Lama', 'Confúcio', 'Buda'],
      answerIndex: 0,
      explanation: 'Mahatma Gandhi inspirou movimentos pacíficos pelos direitos civis no mundo inteiro.'
    },
    {
      id: 'his-28',
      category: 'História',
      difficulty: 'medio',
      question: 'Qual famosa cidade romana foi soterrada pela erupção do vulcão Vesúvio no ano 79 d.C.?',
      options: ['Atenas', 'Cartago', 'Esparta', 'Pompeia'],
      answerIndex: 3,
      explanation: 'As cinzas vulcânicas preservaram ruas, casas e objetos de Pompeia quase intactos por séculos.'
    },
    {
      id: 'his-29',
      category: 'História',
      difficulty: 'facil',
      question: 'Quem foi o primeiro ser humano a viajar para o espaço em 1961?',
      options: ['Neil Armstrong', 'Yuri Gagarin', 'Marcos Pontes', 'Buzz Aldrin'],
      answerIndex: 1,
      explanation: 'O cosmonauta soviético Yuri Gagarin orbitou a Terra e disse a frase: "A Terra é azul!".'
    },
    {
      id: 'his-30',
      category: 'História',
      difficulty: 'medio',
      question: 'Qual grande muralha foi construída ao longo de séculos para proteger um antigo império asiático de invasões?',
      options: ['Muro de Berlim', 'Muralha de Adriano', 'Grande Muralha da China', 'Muralha de Troia'],
      answerIndex: 2,
      explanation: 'A Grande Muralha da China se estende por milhares de quilômetros entre montanhas e planícies.'
    },

    // =========================================================
    // 4. Ciência & Natureza (18 perguntas)
    // =========================================================
    {
      id: 'cie-01',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual planeta do Sistema Solar é conhecido como o "Planeta Vermelho"?',
      options: ['Vênus', 'Marte', 'Júpiter', 'Mercúrio'],
      answerIndex: 1,
      explanation: 'Marte tem cor avermelhada devido à grande quantidade de óxido de ferro (ferrugem) em seu solo.'
    },
    {
      id: 'cie-02',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual é o maior planeta do Sistema Solar?',
      options: ['Saturno', 'Netuno', 'Júpiter', 'Urano'],
      answerIndex: 2,
      explanation: 'Júpiter é um gigante gasoso tão grande que caberiam mais de mil Terras dentro dele.'
    },
    {
      id: 'cie-03',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual é o maior órgão do corpo humano?',
      options: ['Pele', 'Fígado', 'Intestino', 'Pulmão'],
      answerIndex: 0,
      explanation: 'A pele recobre todo o corpo e pode representar cerca de 15% do peso total de uma pessoa.'
    },
    {
      id: 'cie-04',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual gás as plantas absorvem do ar para realizar a fotossíntese?',
      options: ['Oxigênio', 'Nitrogênio', 'Hélio', 'Gás carbônico'],
      answerIndex: 3,
      explanation: 'Na fotossíntese, as plantas usam luz solar, água e gás carbônico para produzir alimento e liberar oxigênio.'
    },
    {
      id: 'cie-05',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual é o animal terrestre mais rápido do mundo?',
      options: ['Leão', 'Guepardo', 'Cavalo', 'Antílope'],
      answerIndex: 1,
      explanation: 'O guepardo (ou chita) pode ultrapassar 100 km/h em corridas curtas.'
    },
    {
      id: 'cie-06',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Quantos ossos tem aproximadamente o corpo de um adulto humano?',
      options: ['120', '180', '206', '300'],
      answerIndex: 2,
      explanation: 'Os bebês nascem com cerca de 300 ossos, mas muitos se fundem com o crescimento até restarem 206 no adulto.'
    },
    {
      id: 'cie-07',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual é a fórmula química da água?',
      options: ['H₂O', 'CO₂', 'O₂', 'NaCl'],
      answerIndex: 0,
      explanation: 'Cada molécula de água é formada por dois átomos de hidrogênio e um átomo de oxigênio.'
    },
    {
      id: 'cie-08',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual é o maior animal que já existiu no planeta Terra?',
      options: ['Tiranossauro Rex', 'Elefante africano', 'Tubarão-branco', 'Baleia-azul'],
      answerIndex: 3,
      explanation: 'A baleia-azul pode atingir mais de 30 metros de comprimento e pesar cerca de 150 toneladas.'
    },
    {
      id: 'cie-09',
      category: 'Ciência & Natureza',
      difficulty: 'medio',
      question: 'Qual vitamina o corpo humano produz quando a pele recebe luz do sol?',
      options: ['Vitamina C', 'Vitamina D', 'Vitamina A', 'Vitamina K'],
      answerIndex: 1,
      explanation: 'A exposição moderada ao sol estimula a produção de vitamina D, essencial para ossos fortes.'
    },
    {
      id: 'cie-10',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Em que temperatura (ao nível do mar) a água ferve?',
      options: ['80 °C', '90 °C', '100 °C', '120 °C'],
      answerIndex: 2,
      explanation: 'Na escala Celsius, a água congela a 0 °C e entra em ebulição a 100 °C ao nível do mar.'
    },
    {
      id: 'cie-11',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual órgão do corpo humano é responsável por bombear o sangue?',
      options: ['Coração', 'Pulmão', 'Rim', 'Cérebro'],
      answerIndex: 0,
      explanation: 'O coração bate em média cerca de 100 mil vezes por dia para circular o sangue pelo corpo.'
    },
    {
      id: 'cie-12',
      category: 'Ciência & Natureza',
      difficulty: 'medio',
      question: 'Qual é o planeta mais próximo do Sol?',
      options: ['Vênus', 'Marte', 'Terra', 'Mercúrio'],
      answerIndex: 3,
      explanation: 'Mercúrio dá uma volta completa ao redor do Sol em apenas 88 dias terrestres.'
    },
    {
      id: 'cie-13',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'As abelhas produzem mel a partir de qual substância coletada nas flores?',
      options: ['Semente', 'Néctar', 'Resina', 'Orvalho'],
      answerIndex: 1,
      explanation: 'As abelhas coletam o néctar das flores e o transformam em mel dentro da colmeia.'
    },
    {
      id: 'cie-14',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Quantos sentidos clássicos os seres humanos possuem?',
      options: ['4', '6', '5', '7'],
      answerIndex: 2,
      explanation: 'Os cinco sentidos clássicos são visão, audição, olfato, paladar e tato.'
    },
    {
      id: 'cie-15',
      category: 'Ciência & Natureza',
      difficulty: 'medio',
      question: 'Qual é o metal que se encontra em estado líquido em temperatura ambiente?',
      options: ['Mercúrio', 'Chumbo', 'Alumínio', 'Estanho'],
      answerIndex: 0,
      explanation: 'O mercúrio permanece líquido até cerca de -39 °C, por isso foi muito usado em termômetros antigos.'
    },
    {
      id: 'cie-16',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Quanto tempo a Terra leva para dar uma volta completa ao redor do Sol?',
      options: ['24 horas', '28 dias', '180 dias', '1 ano'],
      answerIndex: 3,
      explanation: 'O movimento de translação dura cerca de 365 dias e 6 horas — motivo pelo qual existe o ano bissexto.'
    },
    {
      id: 'cie-17',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual é o nome do fenômeno colorido no céu que surge quando a luz do sol atravessa gotas de chuva?',
      options: ['Aurora boreal', 'Arco-íris', 'Miragem', 'Eclipse'],
      answerIndex: 1,
      explanation: 'As gotinhas de água funcionam como pequenos prismas que separam a luz branca do sol nas cores do arco-íris.'
    },
    {
      id: 'cie-18',
      category: 'Ciência & Natureza',
      difficulty: 'medio',
      question: 'O morcego é classificado cientificamente como qual tipo de animal?',
      options: ['Ave', 'Réptil', 'Mamífero', 'Anfíbio'],
      answerIndex: 2,
      explanation: 'O morcego é o único mamífero capaz de voar de verdade, tendo asas formadas por pele esticada entre os dedos.'
    },
    {
      id: 'cie-19',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual planeta do Sistema Solar é famoso pelos seus grandes anéis brilhantes visíveis até com pequenos telescópios?',
      options: ['Saturno', 'Vênus', 'Marte', 'Mercúrio'],
      answerIndex: 0,
      explanation: 'Os anéis de Saturno são formados por bilhões de pedaços de gelo e rocha.'
    },
    {
      id: 'cie-20',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual é o gás mais abundante na atmosfera da Terra?',
      options: ['Oxigênio', 'Gás carbônico', 'Hidrogênio', 'Nitrogênio'],
      answerIndex: 3,
      explanation: 'Cerca de 78% do ar que respiramos é nitrogênio, e aproximadamente 21% é oxigênio.'
    },
    {
      id: 'cie-21',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual ave não consegue voar, mas é uma excelente nadadora que vive nas regiões geladas do Hemisfério Sul?',
      options: ['Avestruz', 'Pinguim', 'Águia', 'Garça'],
      answerIndex: 1,
      explanation: 'Os pinguins usam suas asas como nadadeiras para "voar" debaixo d\'água.'
    },
    {
      id: 'cie-22',
      category: 'Ciência & Natureza',
      difficulty: 'medio',
      question: 'Qual é o órgão responsável por filtrar o sangue e produzir a urina no corpo humano?',
      options: ['Estômago', 'Baço', 'Rim', 'Pâncreas'],
      answerIndex: 2,
      explanation: 'Os dois rins filtram cerca de 180 litros de líquido por dia para manter o organismo equilibrado.'
    },
    {
      id: 'cie-23',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Quantas pernas tem uma aranha?',
      options: ['8', '6', '10', '4'],
      answerIndex: 0,
      explanation: 'Aranhas são aracnídeos (8 pernas), enquanto insetos como formigas e abelhas têm 6.'
    },
    {
      id: 'cie-24',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual é o nome do satélite natural da Terra?',
      options: ['Sol', 'Fobos', 'Vênus', 'Lua'],
      answerIndex: 3,
      explanation: 'A Lua leva cerca de 27 a 29 dias para completar seu ciclo de fases visto da Terra.'
    },
    {
      id: 'cie-25',
      category: 'Ciência & Natureza',
      difficulty: 'medio',
      question: 'Qual cientista formulou a famosa Lei da Gravidade após estudar o movimento dos corpos e dos planetas?',
      options: ['Charles Darwin', 'Isaac Newton', 'Louis Pasteur', 'Marie Curie'],
      answerIndex: 1,
      explanation: 'Isaac Newton explicou por que os objetos caem no chão e por que a Lua orbita a Terra.'
    },
    {
      id: 'cie-26',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual é o animal terrestre mais alto do mundo?',
      options: ['Elefante', 'Camelo', 'Girafa', 'Avestruz'],
      answerIndex: 2,
      explanation: 'Uma girafa adulta pode ultrapassar 5 metros de altura graças ao seu longo pescoço.'
    },
    {
      id: 'cie-27',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'Qual parte da planta é geralmente responsável por absorver água e nutrientes do solo?',
      options: ['Raiz', 'Flor', 'Fruto', 'Semente'],
      answerIndex: 0,
      explanation: 'Além de absorver água e sais minerais, a raiz fixa a planta firmemente na terra.'
    },
    {
      id: 'cie-28',
      category: 'Ciência & Natureza',
      difficulty: 'medio',
      question: 'Quantos dentes tem normalmente a dentição permanente completa de um adulto humano (incluindo os sisos)?',
      options: ['20', '24', '28', '32'],
      answerIndex: 3,
      explanation: 'Um adulto com todos os sisos possui 32 dentes permanentes — 16 em cima e 16 embaixo.'
    },
    {
      id: 'cie-29',
      category: 'Ciência & Natureza',
      difficulty: 'facil',
      question: 'O que acontece com a água líquida quando ela é resfriada abaixo de 0 °C?',
      options: ['Evapora', 'Congela e vira gelo', 'Ferve', 'Vira vapor'],
      answerIndex: 1,
      explanation: 'A 0 °C a água passa do estado líquido para o sólido, formando cristais de gelo.'
    },
    {
      id: 'cie-30',
      category: 'Ciência & Natureza',
      difficulty: 'medio',
      question: 'Qual é o mineral natural mais duro conhecido na escala de Mohs?',
      options: ['Quartzo', 'Ouro', 'Diamante', 'Ferro'],
      answerIndex: 2,
      explanation: 'O diamante é formado por átomos de carbono ligados de modo extremamente resistente.'
    },

    // =========================================================
    // 5. Cinema, Música & Artes (16 perguntas)
    // =========================================================
    {
      id: 'art-01',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Quantas cordas tem normalmente um violão clássico?',
      options: ['6', '4', '5', '8'],
      answerIndex: 0,
      explanation: 'O violão tradicional tem 6 cordas, enquanto o cavaquinho e o ukulele têm 4.'
    },
    {
      id: 'art-02',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Qual filme de animação da Disney apresenta uma rainha do gelo chamada Elsa e o boneco de neve Olaf?',
      options: ['Enrolados', 'Moana', 'Valente', 'Frozen'],
      answerIndex: 3,
      explanation: '"Frozen: Uma Aventura Congelante" estreou em 2013 e fez sucesso mundial com "Livre Estou".'
    },
    {
      id: 'art-03',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Qual famoso pintor holandês criou a obra "A Noite Estrelada"?',
      options: ['Pablo Picasso', 'Vincent van Gogh', 'Claude Monet', 'Salvador Dalí'],
      answerIndex: 1,
      explanation: 'Van Gogh pintou "A Noite Estrelada" em 1889, na França.'
    },
    {
      id: 'art-04',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Em qual cidade do mundo fica o famoso Museu do Louvre?',
      options: ['Londres', 'Roma', 'Paris', 'Nova York'],
      answerIndex: 2,
      explanation: 'O Louvre fica em Paris e é o museu mais visitado do mundo, lar da Mona Lisa.'
    },
    {
      id: 'art-05',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Qual cantor brasileiro ficou eternamente conhecido como o "Rei" da música romântica e da Jovem Guarda?',
      options: ['Roberto Carlos', 'Erasmo Carlos', 'Fábio Jr.', 'Tim Maia'],
      answerIndex: 0,
      explanation: 'Roberto Carlos fez parte da Jovem Guarda nos anos 1960 e seus especiais de fim de ano viraram tradição.'
    },
    {
      id: 'art-06',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Qual banda britânica dos anos 1960 era formada por John Lennon, Paul McCartney, George Harrison e Ringo Starr?',
      options: ['The Rolling Stones', 'Queen', 'Pink Floyd', 'The Beatles'],
      answerIndex: 3,
      explanation: 'Os Beatles, de Liverpool, transformaram para sempre a história da música pop e do rock.'
    },
    {
      id: 'art-07',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'No cinema, qual é o nome do pequeno garoto deixado para trás pela família no clássico natalino "Esqueceram de Mim"?',
      options: ['Charlie', 'Kevin', 'Buddy', 'Tommy'],
      answerIndex: 1,
      explanation: 'Kevin McCallister, interpretado por Macaulay Culkin, defende sua casa de dois ladrões atrapalhados.'
    },
    {
      id: 'art-08',
      category: 'Cinema, Música & Artes',
      difficulty: 'medio',
      question: 'Qual é a primeira nota da escala musical tradicional?',
      options: ['Ré', 'Mi', 'Dó', 'Sol'],
      answerIndex: 2,
      explanation: 'A sequência clássica das sete notas musicais é Dó, Ré, Mi, Fá, Sol, Lá, Si.'
    },
    {
      id: 'art-09',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Qual instrumento musical de teclas é conhecido como o "rei dos instrumentos" por seu grande porte em igrejas e catedrais?',
      options: ['Órgão', 'Violino', 'Flauta', 'Acordeão'],
      answerIndex: 0,
      explanation: 'O órgão de tubos pode ter milhares de tubos de diferentes tamanhos para produzir sons variados.'
    },
    {
      id: 'art-10',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Quem é o criador da "Turma da Mônica"?',
      options: ['Ziraldo', 'Laerte', 'Henfil', 'Mauricio de Sousa'],
      answerIndex: 3,
      explanation: 'Mauricio de Sousa criou Mônica, Cebolinha, Cascão e Magali inspirados em pessoas de sua família e amigos.'
    },
    {
      id: 'art-11',
      category: 'Cinema, Música & Artes',
      difficulty: 'medio',
      question: 'Qual ator e cineasta ficou famoso no cinema mudo como o personagem "Carlitos" (O Vagabundo)?',
      options: ['Buster Keaton', 'Charlie Chaplin', 'Humphrey Bogart', 'Orson Welles'],
      answerIndex: 1,
      explanation: 'Charlie Chaplin marcou gerações com seu chapéu-coco, bengala e humor cheio de emoção.'
    },
    {
      id: 'art-12',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Em "O Rei Leão", qual é o nome do filhote que nasce para ser o futuro rei?',
      options: ['Mufasa', 'Scar', 'Simba', 'Timão'],
      answerIndex: 2,
      explanation: 'Simba é filho de Mufasa e cresce longe da savana ao lado de Timão e Pumba.'
    },
    {
      id: 'art-13',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Quantas notas existem na escala musical clássica (de Dó até Si)?',
      options: ['7', '5', '8', '10'],
      answerIndex: 0,
      explanation: 'São 7 notas naturais: Dó, Ré, Mi, Fá, Sol, Lá e Si.'
    },
    {
      id: 'art-14',
      category: 'Cinema, Música & Artes',
      difficulty: 'medio',
      question: 'Qual famosa escritora inglesa criou as aventuras do bruxo Harry Potter?',
      options: ['Agatha Christie', 'Jane Austen', 'Mary Shelley', 'J. K. Rowling'],
      answerIndex: 3,
      explanation: 'O primeiro livro, "Harry Potter e a Pedra Filosofal", foi publicado em 1997.'
    },
    {
      id: 'art-15',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Qual é o prêmio mais famoso do cinema mundial, entregue em Los Angeles?',
      options: ['Grammy', 'Oscar', 'Emmy', 'Nobel'],
      answerIndex: 1,
      explanation: 'O Oscar (Prêmio da Academia) é entregue desde 1929 para celebrar destaques do cinema.'
    },
    {
      id: 'art-16',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Qual clássico conto de fadas conta a história de uma menina que perde o sapatinho de cristal no baile?',
      options: ['Branca de Neve', 'Bela Adormecida', 'Cinderela', 'Rapunzel'],
      answerIndex: 2,
      explanation: 'Cinderela precisava voltar para casa antes da meia-noite, quando o encanto da fada madrinha se desfazia.'
    },
    {
      id: 'art-17',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Qual instrumento de cordas possui um arco de madeira e é muito usado em orquestras?',
      options: ['Violino', 'Trompete', 'Clarinete', 'Harpa'],
      answerIndex: 0,
      explanation: 'O violino é o menor e mais agudo dos instrumentos de cordas friccionadas da orquestra.'
    },
    {
      id: 'art-18',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Qual dupla de personagens clássicos dos desenhos animados é formada por um gato e um rato que vivem se perseguindo?',
      options: ['Pernalonga e Patolino', 'Mickey e Pluto', 'Pica-Pau e Zeca Urubu', 'Tom e Jerry'],
      answerIndex: 3,
      explanation: 'Criados em 1940, Tom e Jerry conquistaram sete estatuetas do Oscar de curta de animação.'
    },
    {
      id: 'art-19',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Qual cantora brasileira ficou conhecida como a "Rainha da Sofrência" e marcou o sertanejo moderno?',
      options: ['Ivete Sangalo', 'Marília Mendonça', 'Elis Regina', 'Gal Costa'],
      answerIndex: 1,
      explanation: 'Marília Mendonça emocionou o Brasil inteiro com sua voz forte e letras marcantes.'
    },
    {
      id: 'art-20',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Na história de "Pinóquio", o que acontece quando o boneco de madeira conta uma mentira?',
      options: ['Ele encolhe', 'As orelhas somem', 'O nariz cresce', 'Ele volta a dormir'],
      answerIndex: 2,
      explanation: 'Escrita pelo italiano Carlo Collodi em 1883, a história virou um dos clássicos mais amados da Disney.'
    },
    {
      id: 'art-21',
      category: 'Cinema, Música & Artes',
      difficulty: 'medio',
      question: 'Qual famosa novela brasileira de 1989 perguntava ao país inteiro: "Quem matou Odete Roitman?"',
      options: ['Vale Tudo', 'Roque Santeiro', 'Avenida Brasil', 'Tieta'],
      answerIndex: 0,
      explanation: 'O mistério da morte de Odete Roitman parou o Brasil na véspera de 1989.'
    },
    {
      id: 'art-22',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'No filme "Toy Story", qual é o nome do boneco caubói amigo do astronauta Buzz Lightyear?',
      options: ['Andy', 'Rex', 'Slinky', 'Woody'],
      answerIndex: 3,
      explanation: 'Lançado em 1995, "Toy Story" foi o primeiro longa-metragem feito inteiramente por computação gráfica.'
    },
    {
      id: 'art-23',
      category: 'Cinema, Música & Artes',
      difficulty: 'medio',
      question: 'Qual compositor alemão surdo escreveu a famosa "Nona Sinfonia", que traz a "Ode à Alegria"?',
      options: ['Mozart', 'Beethoven', 'Vivaldi', 'Chopin'],
      answerIndex: 1,
      explanation: 'Mesmo já totalmente surdo, Ludwig van Beethoven compôs uma das obras mais célebres da música clássica.'
    },
    {
      id: 'art-24',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Qual famoso humorista mexicano criou e interpretou o personagem Chaves, que morava dentro de um barril?',
      options: ['Cantinflas', 'Carlos Villagrán', 'Roberto Gómez Bolaños', 'Ramón Valdés'],
      answerIndex: 2,
      explanation: 'Conhecido como Chespirito, Bolaños criou tanto "Chaves" quanto "Chapolin Colorado".'
    },
    {
      id: 'art-25',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Qual é o nome do famoso peixinho-palhaço perdido no oceano no filme da Pixar "Procurando..."?',
      options: ['Nemo', 'Dory', 'Marlin', 'Flounder'],
      answerIndex: 0,
      explanation: '"Procurando Nemo" estreou em 2003 e venceu o Oscar de Melhor Animação.'
    },
    {
      id: 'art-26',
      category: 'Cinema, Música & Artes',
      difficulty: 'medio',
      question: 'Qual cantor brasileiro gravou clássicos como "Águas de Março" em parceria com Tom Jobim e foi voz marcante da MPB?',
      options: ['Nara Leão', 'Clara Nunes', 'Cássia Eller', 'Elis Regina'],
      answerIndex: 3,
      explanation: 'O dueto de Elis Regina e Tom Jobim em "Águas de Março" (1974) é um dos momentos mais lembrados da música brasileira.'
    },
    {
      id: 'art-27',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Qual é o nome da menina que viaja para o País das Maravilhas após seguir um Coelho Branco?',
      options: ['Dorothy', 'Alice', 'Wendy', 'Heidi'],
      answerIndex: 1,
      explanation: 'O livro "Alice no País das Maravilhas" foi escrito por Lewis Carroll em 1865.'
    },
    {
      id: 'art-28',
      category: 'Cinema, Música & Artes',
      difficulty: 'medio',
      question: 'Em qual filme clássico de 1939 uma menina chamada Dorothy segue a estrada de tijolos amarelos?',
      options: ['A Noviça Rebelde', 'Mary Poppins', 'O Mágico de Oz', 'Cantando na Chuva'],
      answerIndex: 2,
      explanation: 'No filme, Judy Garland cantou o clássico "Over the Rainbow" ("Além do Arco-Íris").'
    },
    {
      id: 'art-29',
      category: 'Cinema, Música & Artes',
      difficulty: 'facil',
      question: 'Qual grande apresentador de TV brasileiro ficou famoso pelo bordão "Quem quer dinheiro?" e pelos aviõezinhos de notas?',
      options: ['Silvio Santos', 'Chacrinha', 'Gugu Liberato', 'Faustão'],
      answerIndex: 0,
      explanation: 'Silvio Santos marcou gerações de famílias brasileiras aos domingos com seus programas de auditório.'
    },
    {
      id: 'art-30',
      category: 'Cinema, Música & Artes',
      difficulty: 'medio',
      question: 'Qual pintor italiano esculpiu a famosa estátua de "Davi" e pintou o teto da Capela Sistina?',
      options: ['Leonardo da Vinci', 'Donatello', 'Caravaggio', 'Michelangelo'],
      answerIndex: 3,
      explanation: 'Michelangelo levou cerca de quatro anos para pintar o famoso teto da Capela Sistina no Vaticano.'
    },

    // =========================================================
    // 6. Natal & Tradições (16 perguntas)
    // =========================================================
    {
      id: 'nat-01',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'De qual país se originou o tradicional panetone natalino?',
      options: ['Itália', 'França', 'Alemanha', 'Espanha'],
      answerIndex: 0,
      explanation: 'O panetone nasceu na região de Milão, na Itália, e se tornou indispensável nas mesas brasileiras.'
    },
    {
      id: 'nat-02',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Qual é o nome da rena famosa do Papai Noel que tem o nariz vermelho brilhante?',
      options: ['Cometa', 'Dasher', 'Prancer', 'Rudolfo'],
      answerIndex: 3,
      explanation: 'Rudolfo (Rudolph) guia o trenó do Papai Noel no meio da neblina com seu nariz brilhante.'
    },
    {
      id: 'nat-03',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Em que data se celebra o Dia de Reis, data tradicional para desmontar a árvore de Natal?',
      options: ['1º de janeiro', '6 de janeiro', '12 de janeiro', '31 de dezembro'],
      answerIndex: 1,
      explanation: 'O Dia de Reis (6 de janeiro) relembra a visita dos Três Reis Magos ao Menino Jesus.'
    },
    {
      id: 'nat-04',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Quais foram os três presentes levados pelos Reis Magos segundo a tradição?',
      options: ['Prata, cobre e vinho', 'Pão, azeite e mel', 'Ouro, incenso e mirra', 'Seda, ouro e água'],
      answerIndex: 2,
      explanation: 'Ouro, incenso e mirra eram presentes valiosos e simbólicos na Antiguidade.'
    },
    {
      id: 'nat-05',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Qual é o nome dado à representação do nascimento de Jesus montada perto da árvore de Natal?',
      options: ['Presépio', 'Guirlanda', 'Ceia', 'Trenó'],
      answerIndex: 0,
      explanation: 'A tradição de montar o presépio é atribuída a São Francisco de Assis, em 1223.'
    },
    {
      id: 'nat-06',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Qual é o doce natalino brasileiro feito com fatias de pão dormido embebidas em leite e ovo, fritas e polvilhadas com açúcar e canela?',
      options: ['Sonho', 'Churros', 'Quindim', 'Rabanada'],
      answerIndex: 3,
      explanation: 'A rabanada (também chamada de fatia parida) veio de Portugal e é tradição certa no Natal do Brasil.'
    },
    {
      id: 'nat-07',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Na canção brasileira de Natal, qual frase completa: "Então é Natal, e o que você..."?',
      options: ['comprou', 'fez', 'sonhou', 'pediu'],
      answerIndex: 1,
      explanation: 'Gravada por Simone em 1995, "Então é Natal" é uma versão brasileira de "Happy Xmas (War Is Over)".'
    },
    {
      id: 'nat-08',
      category: 'Natal & Tradições',
      difficulty: 'medio',
      question: 'De qual região do mundo se diz tradicionalmente que fica a casa e a oficina do Papai Noel?',
      options: ['Patagônia', 'Groenlândia', 'Lapônia (Polo Norte)', 'Alasca'],
      answerIndex: 2,
      explanation: 'A Lapônia, na Finlândia, abriga até hoje uma vila turística oficial dedicada ao Papai Noel.'
    },
    {
      id: 'nat-09',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Na música "Noite Feliz", quem escreveu originalmente a letra em alemão ("Stille Nacht")?',
      options: ['Joseph Mohr', 'Mozart', 'Beethoven', 'Bach'],
      answerIndex: 0,
      explanation: '"Noite Feliz" foi tocada pela primeira vez na Áustria, na véspera de Natal de 1818.'
    },
    {
      id: 'nat-10',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Qual enfeite circular feito de ramos verdes e laços costuma ser pendurado na porta de entrada no Natal?',
      options: ['Pisca-pisca', 'Estrela', 'Presépio', 'Guirlanda'],
      answerIndex: 3,
      explanation: 'A guirlanda simboliza boas-vindas, paz e união para quem entra na casa.'
    },
    {
      id: 'nat-11',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Qual estação do ano começa pouco antes do Natal no Brasil (Hemisfério Sul)?',
      options: ['Inverno', 'Verão', 'Outono', 'Primavera'],
      answerIndex: 1,
      explanation: 'No Hemisfério Sul o verão começa em dezembro, por isso nosso Natal tem clima quente!'
    },
    {
      id: 'nat-12',
      category: 'Natal & Tradições',
      difficulty: 'medio',
      question: 'Em que país surgiu o costume moderno de decorar uma árvore de pinheiro dentro de casa no Natal?',
      options: ['Brasil', 'Estados Unidos', 'Alemanha', 'Canadá'],
      answerIndex: 2,
      explanation: 'A tradição de enfeitar pinheiros no Natal se popularizou na Alemanha a partir do século XVI.'
    },
    {
      id: 'nat-13',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Qual fruta desidratada divide opiniões no arroz e na farofa das ceias de Natal brasileiras?',
      options: ['Uva passa', 'Damasco', 'Ameixa', 'Tâmara'],
      answerIndex: 0,
      explanation: 'A uva passa no arroz já virou até brincadeira clássica nas festas de fim de ano.'
    },
    {
      id: 'nat-14',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Na canção "Bate o Sino", o que acontece com o sino "pequenino"?',
      options: ['Acorda a cidade', 'Brilha sem parar', 'Anuncia o verão', 'Bate o sino de Belém'],
      answerIndex: 3,
      explanation: 'A canção começa com "Bate o sino pequenino, sino de Belém!" — uma adaptação do clássico "Jingle Bells".'
    },
    {
      id: 'nat-15',
      category: 'Natal & Tradições',
      difficulty: 'medio',
      question: 'A figura do Papai Noel foi originalmente inspirada em um bispo muito generoso que viveu no século IV. Qual era o nome dele?',
      options: ['São Pedro', 'São Nicolau', 'Santo Antônio', 'São Francisco'],
      answerIndex: 1,
      explanation: 'São Nicolau ficou famoso por ajudar secretamente famílias necessitadas e crianças.'
    },
    {
      id: 'nat-16',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Qual é o nome do período de quatro domingos de preparação antes do Natal?',
      options: ['Quaresma', 'Pentecostes', 'Advento', 'Epifania'],
      answerIndex: 2,
      explanation: 'O Advento marca a contagem regressiva e preparação para a chegada do Natal.'
    },
    {
      id: 'nat-17',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Em que data do mês de dezembro é celebrada a Noite de Natal (Véspera de Natal)?',
      options: ['24 de dezembro', '25 de dezembro', '23 de dezembro', '31 de dezembro'],
      answerIndex: 0,
      explanation: 'Na noite de 24 de dezembro as famílias se reúnem para a ceia aguardando a meia-noite do dia 25.'
    },
    {
      id: 'nat-18',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Qual é o nome tradicional da troca de presentes em família onde cada um sorteia um papelzinho sem contar quem tirou?',
      options: ['Troca-troca', 'Roleta de Natal', 'Bingo dos presentes', 'Amigo secreto'],
      answerIndex: 3,
      explanation: 'O amigo secreto (ou amigo oculto) é uma das brincadeiras mais tradicionais do Natal brasileiro.'
    },
    {
      id: 'nat-19',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Qual versão do panetone substitui as frutas cristalizadas por gotas de chocolate?',
      options: ['Rabanada', 'Chocotone', 'Biscoito natalino', 'Torta alemã'],
      answerIndex: 1,
      explanation: 'O chocotone é um verdadeiro sucesso brasileiro entre crianças e adultos no fim de ano.'
    },
    {
      id: 'nat-20',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Qual enfeite costuma ser colocado bem no topo da árvore de Natal?',
      options: ['Uma bota', 'Uma vela', 'Uma estrela', 'Um sino'],
      answerIndex: 2,
      explanation: 'A estrela no topo representa a Estrela de Belém, que guiou os Três Reis Magos.'
    },
    {
      id: 'nat-21',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Qual risada clássica é a marca registrada do Papai Noel?',
      options: ['Ho! Ho! Ho!', 'Ha! Ha! Ha!', 'Hi! Hi! Hi!', 'He! He! He!'],
      answerIndex: 0,
      explanation: 'O famoso "Ho! Ho! Ho!" é a saudação alegre mais conhecida do bom velhinho.'
    },
    {
      id: 'nat-22',
      category: 'Natal & Tradições',
      difficulty: 'medio',
      question: 'Qual é a tradicional bebida espumante sem álcool (de maçã ou uva) muito presente no brinde de Natal das crianças brasileiras?',
      options: ['Chá gelado', 'Suco de acerola', 'Água tônica', 'Cidra sem álcool'],
      answerIndex: 3,
      explanation: 'A cidra sem álcool garante que toda a família, inclusive as crianças, participe do brinde!'
    },
    {
      id: 'nat-23',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Como o Papai Noel costuma entrar nas casas segundo a lenda clássica europeia?',
      options: ['Pela garagem', 'Pela chaminé', 'Pela varanda', 'Pelo porão'],
      answerIndex: 1,
      explanation: 'Mesmo nas casas sem chaminé no Brasil, a tradição das meias penduradas segue muito querida.'
    },
    {
      id: 'nat-24',
      category: 'Natal & Tradições',
      difficulty: 'medio',
      question: 'Qual cidade brasileira na serra gaúcha é famosa por sediar o espetáculo "Natal Luz"?',
      options: ['Campos do Jordão', 'Petrópolis', 'Gramado', 'Curitiba'],
      answerIndex: 2,
      explanation: 'Todos os anos Gramado se ilumina por meses e recebe visitantes de todo o Brasil para o Natal Luz.'
    },
    {
      id: 'nat-25',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Quais são as duas cores mais clássicas e tradicionais da decoração de Natal?',
      options: ['Vermelho e verde', 'Azul e cinza', 'Roxo e laranja', 'Preto e marrom'],
      answerIndex: 0,
      explanation: 'O vermelho e o verde combinam com o pinheiro, os laços e o traje do Papai Noel.'
    },
    {
      id: 'nat-26',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Segundo o relato natalino tradicional, em que cidade nasceu Jesus?',
      options: ['Nazaré', 'Jerusalém', 'Cafarnaum', 'Belém'],
      answerIndex: 3,
      explanation: 'Belém fica a poucos quilômetros ao sul de Jerusalém e deu nome a dezenas de canções de Natal.'
    },
    {
      id: 'nat-27',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'O que as crianças costumam pendurar perto da lareira ou da árvore na véspera de Natal para receber doces e pequenos presentes?',
      options: ['Chapéus de palha', 'Meias natalinas', 'Luvas de banho', 'Cestos de roupa'],
      answerIndex: 1,
      explanation: 'Escrever a cartinha com desejos e boas ações do ano virou um momento inesquecível em família.'
    },
    {
      id: 'nat-28',
      category: 'Natal & Tradições',
      difficulty: 'medio',
      question: 'Qual é o nome do famoso balé natalino de Tchaikovsky estrelado por Clara e um boneco mágico de madeira?',
      options: ['Lago dos Cisnes', 'A Bela Adormecida', 'O Quebra-Nozes', 'Cinderela'],
      answerIndex: 2,
      explanation: 'Estreado em 1892, "O Quebra-Nozes" é apresentado no mundo inteiro todo mês de dezembro.'
    },
    {
      id: 'nat-29',
      category: 'Natal & Tradições',
      difficulty: 'facil',
      question: 'Na tradicional piada de sobremesa das ceias de família brasileiras, o doce é "pavê" ou...?',
      options: ['Pacumê', 'Palavar', 'Paguardar', 'Paservir'],
      answerIndex: 0,
      explanation: 'Nenhuma ceia de Natal no Brasil está completa sem pelo menos um tio fazendo a piada do pavê!'
    },
    {
      id: 'nat-30',
      category: 'Natal & Tradições',
      difficulty: 'medio',
      question: 'Qual é o nome do veículo voador puxado pelas renas do Papai Noel?',
      options: ['Carruagem', 'Balão', 'Diligência', 'Trenó'],
      answerIndex: 3,
      explanation: 'O trenó mágico carrega o saco cheio de presentes pelo céu na noite de Natal.'
    },

    // =========================================================
    // 7. Curiosidades & Cotidiano (16 perguntas)
    // =========================================================
    {
      id: 'cur-01',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Quantas Copas do Mundo de futebol masculino a Seleção Brasileira já conquistou?',
      options: ['5', '3', '4', '6'],
      answerIndex: 0,
      explanation: 'O Brasil é pentacampeão mundial: venceu em 1958, 1962, 1970, 1994 e 2002.'
    },
    {
      id: 'cur-02',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Quantos jogadores de cada time entram em campo ao mesmo tempo em uma partida oficial de futebol?',
      options: ['9', '10', '12', '11'],
      answerIndex: 3,
      explanation: 'Cada equipe inicia a partida com 11 jogadores em campo, sendo 1 goleiro e 10 de linha.'
    },
    {
      id: 'cur-03',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Qual é o único alimento natural conhecido que praticamente não estraga com o tempo se bem armazenado?',
      options: ['Arroz cozido', 'Mel', 'Queijo', 'Pão'],
      answerIndex: 1,
      explanation: 'Arqueólogos já encontraram potes de mel com milhares de anos no Egito ainda próprios para consumo.'
    },
    {
      id: 'cur-04',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Quantos minutos existem em 2 horas e meia?',
      options: ['120', '135', '150', '160'],
      answerIndex: 2,
      explanation: 'Cada hora tem 60 minutos: 60 + 60 + 30 = 150 minutos.'
    },
    {
      id: 'cur-05',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'No jogo de xadrez, qual peça pode se mover apenas na diagonal?',
      options: ['Bispo', 'Torre', 'Cavalo', 'Peão'],
      answerIndex: 0,
      explanation: 'O bispo sempre anda pelas diagonais, permanecendo na mesma cor de casa do início ao fim do jogo.'
    },
    {
      id: 'cur-06',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Qual fruta é famosa por dar origem ao guacamole mexicano?',
      options: ['Manga', 'Limão', 'Pepino', 'Abacate'],
      answerIndex: 3,
      explanation: 'O guacamole é feito com abacate amassado, limão, sal, tomate, cebola e coentro.'
    },
    {
      id: 'cur-07',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Quantos lados tem um hexágono?',
      options: ['5', '6', '7', '8'],
      answerIndex: 1,
      explanation: 'Os favos das colmeias das abelhas têm o formato de hexágono (6 lados).'
    },
    {
      id: 'cur-08',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'De qual planta são obtidos os grãos usados para fazer o chocolate?',
      options: ['Café', 'Baunilha', 'Cacau', 'Noz-moscada'],
      answerIndex: 2,
      explanation: 'O cacau é nativo das Américas e suas sementes são fermentadas, secas e torradas para virar chocolate.'
    },
    {
      id: 'cur-09',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Quantas letras tem o alfabeto oficial da língua portuguesa atualmente?',
      options: ['26', '23', '24', '28'],
      answerIndex: 0,
      explanation: 'Desde o Acordo Ortográfico, as letras K, W e Y foram oficialmente integradas, somando 26 letras.'
    },
    {
      id: 'cur-10',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Qual é o esporte praticado em quadras que tem nomes famosos como Gustavo Kuerten (Guga) e Bia Haddad?',
      options: ['Vôlei', 'Basquete', 'Natação', 'Tênis'],
      answerIndex: 3,
      explanation: 'Guga venceu três vezes o torneio de Roland Garros, na França, e marcou a história do tênis brasileiro.'
    },
    {
      id: 'cur-11',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Quantos dias tem um ano bissexto?',
      options: ['365', '366', '364', '367'],
      answerIndex: 1,
      explanation: 'O ano bissexto acontece de 4 em 4 anos e acrescenta o dia 29 de fevereiro ao calendário.'
    },
    {
      id: 'cur-12',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'medio',
      question: 'Em um relógio analógico comum, qual número fica exatamente oposto ao número 12?',
      options: ['3', '9', '6', '5'],
      answerIndex: 2,
      explanation: 'No mostrador do relógio, o 6 fica exatamente abaixo do 12, marcando 180 graus.'
    },
    {
      id: 'cur-13',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Qual é a cor formada pela mistura de tinta azul e tinta amarela?',
      options: ['Verde', 'Roxo', 'Laranja', 'Marrom'],
      answerIndex: 0,
      explanation: 'Azul e amarelo são cores primárias na pintura e, juntas, formam o verde.'
    },
    {
      id: 'cur-14',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Qual país ficou famoso por inventar a pizza moderna como conhecemos hoje?',
      options: ['Estados Unidos', 'França', 'Grécia', 'Itália'],
      answerIndex: 3,
      explanation: 'A famosa pizza Margherita nasceu em Nápoles, na Itália, com as cores da bandeira italiana: vermelho, branco e verde.'
    },
    {
      id: 'cur-15',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Quantos segundos tem 1 minuto?',
      options: ['50', '60', '90', '100'],
      answerIndex: 1,
      explanation: 'A divisão de horas e minutos em 60 partes foi herdada dos antigos babilônios.'
    },
    {
      id: 'cur-16',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Qual famosa bebida quente do café da manhã brasileiro é feita da torra e moagem de grãos vermelhos chamados cerejas?',
      options: ['Chá verde', 'Chocolate quente', 'Café', 'Chimarrão'],
      answerIndex: 2,
      explanation: 'O Brasil é o maior produtor e exportador mundial de café há mais de um século.'
    },
    {
      id: 'cur-17',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Quantos lados tem um triângulo?',
      options: ['3', '4', '5', '6'],
      answerIndex: 0,
      explanation: 'O triângulo é o polígono mais simples da geometria, com 3 lados e 3 ângulos.'
    },
    {
      id: 'cur-18',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'No jogo de dominó tradicional (duplo-seis), qual é a maior peça chamada popularmente de "bucha" ou "carroça" de seis?',
      options: ['5-5', '6-5', '4-4', '6-6'],
      answerIndex: 3,
      explanation: 'O jogo de dominó tradicional possui 28 peças, indo do branco-branco (0-0) ao sena-sena (6-6).'
    },
    {
      id: 'cur-19',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Em qual esporte uma bola amarela felpuda é rebatida por cima de uma rede com raquetes?',
      options: ['Basquete', 'Tênis', 'Handebol', 'Boliche'],
      answerIndex: 1,
      explanation: 'O tênis pode ser jogado em simples (um contra um) ou em duplas em quadras de saibro, grama ou piso rápido.'
    },
    {
      id: 'cur-20',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Quantos meses do ano possuem exatamente 31 dias?',
      options: ['5', '6', '7', '8'],
      answerIndex: 2,
      explanation: 'Os 7 meses com 31 dias são: janeiro, março, maio, julho, agosto, outubro e dezembro.'
    },
    {
      id: 'cur-21',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Qual é o nome do cartão usado para punir um jogador de futebol com expulsão imediata?',
      options: ['Cartão vermelho', 'Cartão amarelo', 'Cartão azul', 'Cartão verde'],
      answerIndex: 0,
      explanation: 'O cartão amarelo serve de advertência; dois amarelos na mesma partida resultam em cartão vermelho.'
    },
    {
      id: 'cur-22',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Quantos graus tem um ângulo reto (como o canto de uma folha A4)?',
      options: ['45°', '60°', '180°', '90°'],
      answerIndex: 3,
      explanation: 'Quatro ângulos retos formam uma volta completa de 360 graus.'
    },
    {
      id: 'cur-23',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Qual é a cor formada ao misturar tinta vermelha e tinta amarela?',
      options: ['Verde', 'Laranja', 'Roxo', 'Cinza'],
      answerIndex: 1,
      explanation: 'O laranja é uma cor secundária obtida na mistura de vermelho com amarelo.'
    },
    {
      id: 'cur-24',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Quantas cartas possui um baralho tradicional comum (sem contar os curingas)?',
      options: ['40', '48', '52', '56'],
      answerIndex: 2,
      explanation: 'São 4 naipes (ouros, paus, copas e espadas) com 13 cartas cada: 4 × 13 = 52 cartas.'
    },
    {
      id: 'cur-25',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Qual tempero branco em cristais é essencial para realçar o sabor da comida salgada e historicamente já serviu como moeda?',
      options: ['Sal', 'Açúcar', 'Bicarbonato', 'Amido'],
      answerIndex: 0,
      explanation: 'Da palavra latina "sal" nasceu a palavra "salário", pois soldados romanos já receberam pagamento ligado ao sal.'
    },
    {
      id: 'cur-26',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Quantos dias tem uma semana completa?',
      options: ['5', '6', '8', '7'],
      answerIndex: 3,
      explanation: 'A semana de sete dias é usada em quase todo o mundo moderno.'
    },
    {
      id: 'cur-27',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'medio',
      question: 'Qual jogador brasileiro é conhecido como o "Rei do Futebol" e conquistou 3 Copas do Mundo?',
      options: ['Zico', 'Pelé', 'Romário', 'Ronaldo'],
      answerIndex: 1,
      explanation: 'Pelé venceu as Copas de 1958, 1962 e 1970 e marcou mais de mil gols na carreira.'
    },
    {
      id: 'cur-28',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Quantas cores tradicionais costumam ser lembradas no arco-íris?',
      options: ['5', '6', '7', '9'],
      answerIndex: 2,
      explanation: 'São 7 cores clássicas: vermelho, laranja, amarelo, verde, azul, anil e violeta.'
    },
    {
      id: 'cur-29',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Qual esporte de quadra usa duas cestas altas e ficou famoso por astros como Oscar Schmidt e Michael Jordan?',
      options: ['Basquete', 'Vôlei', 'Futsal', 'Polo aquático'],
      answerIndex: 0,
      explanation: 'Oscar Schmidt, o "Mão Santa", é um dos maiores cestinhas da história do basquete mundial.'
    },
    {
      id: 'cur-30',
      category: 'Curiosidades & Cotidiano',
      difficulty: 'facil',
      question: 'Qual é o nome do objeto com agulha imantada que sempre aponta para o Norte magnético da Terra?',
      options: ['Termômetro', 'Cronômetro', 'Barômetro', 'Bússola'],
      answerIndex: 3,
      explanation: 'A bússola foi fundamental para as grandes navegações e para orientação em trilhas.'
    }
  ];

  window.JogosNatal.CATEGORIES = CATEGORIES;
  window.JogosNatal.CATEGORY_META = CATEGORY_META;
  window.JogosNatal.QUESTIONS = QUESTIONS;
})();
