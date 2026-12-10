export type StartupStage = 'Ideation' | 'Validation' | 'MVP' | 'Early Traction' | 'PMF' | 'Growth' | 'Scale'

export const STAGES: { label: StartupStage; color: string; bg: string }[] = [
  { label: 'Ideation',       color: 'rgba(148,163,184,1)',  bg: 'rgba(148,163,184,0.10)' },
  { label: 'Validation',     color: 'rgba(96,165,250,1)',   bg: 'rgba(96,165,250,0.10)'  },
  { label: 'MVP',            color: 'rgba(251,191,36,1)',   bg: 'rgba(251,191,36,0.10)'  },
  { label: 'Early Traction', color: 'rgba(251,146,60,1)',   bg: 'rgba(251,146,60,0.10)'  },
  { label: 'PMF',            color: 'rgba(74,222,128,1)',   bg: 'rgba(74,222,128,0.10)'  },
  { label: 'Growth',         color: 'rgba(52,211,153,1)',   bg: 'rgba(52,211,153,0.10)'  },
  { label: 'Scale',          color: 'rgba(34,211,238,1)',   bg: 'rgba(34,211,238,0.10)'  },
]

interface ProductTranslation {
  tagline: string
  shortDescription: string
  fullDescription: string
  /** Optional dedicated body copy for a product's own sub-page (e.g. hofshilab's LAF download page), distinct from the product-listing fullDescription. */
  lafDescription?: string
  tags: string[]
  metrics?: { label: string; value: string }[]
}

export interface Product {
  id: string
  active?: boolean
  name: string
  tagline: string
  shortDescription: string
  fullDescription: string
  /** Optional dedicated body copy for a product's own sub-page (e.g. hofshilab's LAF download page), distinct from the product-listing fullDescription. */
  lafDescription?: string
  metrics?: { label: string; value: string }[]
  tags: string[]
  status: StartupStage
  image?: string
  imageFit?: 'contain' | 'cover'
  modalImage?: string
  /** 'phone' renders modalImage as a narrow 9:16 portrait block instead of the default full-width 16:9 photo. */
  modalImageVariant?: 'full' | 'phone'
  cta?: { label: string; href: string; external?: boolean }
  pt?: ProductTranslation
  es?: ProductTranslation
  fr?: ProductTranslation
  ca?: ProductTranslation
}

export function getLocalizedProduct(product: Product, locale: string): Product {
  const t = locale === 'pt' ? product.pt
    : locale === 'es' ? product.es
    : locale === 'fr' ? product.fr
    : locale === 'ca' ? product.ca
    : undefined
  return t ? { ...product, ...t } : product
}

export const PRODUCTS: Product[] = [
  {
    id: 'psf',
    name: 'Problem Solver Foundation',
    tagline: 'Solving real-world problems, at scale.',
    shortDescription: 'Nonprofit R&D in production, building the Data Aggregator — intelligence infrastructure that unifies multi-source data to detect patterns, predict risks, and accelerate humanitarian decision-making.',
    fullDescription: `The Problem Solver Foundation (PSF) is a nonprofit currently in production, building technologies that solve real-world problems at scale. Its admin panel already manages blog content, projects, users, applications, and community access — the operational backbone for problems solved in public.

One system in active development is the Data Aggregator — an intelligence infrastructure that collects, unifies, and analyzes data from multiple sources (APIs, databases, IoT, public datasets, AI models) into a centralized ecosystem. It detects patterns, predicts risks, supports research, and accelerates decision-making.

Built for humanitarian response first: the same infrastructure that flags an anomaly in a dataset can support a healthcare study or a social impact program — one system, many use cases.`,
    metrics: [
      { label: 'Status', value: 'In Production' },
      { label: 'Focus', value: 'Data Intelligence' },
      { label: 'Model', value: 'Nonprofit R&D' },
    ],
    tags: ['R&D', 'Software', 'Social Impact'],
    status: 'Early Traction',
    image: '/images/psf-admin.png',
    imageFit: 'contain',
    pt: {
      tagline: 'Resolvendo problemas reais, em escala.',
      shortDescription: 'Fundação sem fins lucrativos em produção construindo o Data Aggregator — infraestrutura de inteligência que unifica dados multi-fonte para detectar padrões, prever riscos e acelerar decisões humanitárias.',
      fullDescription: `A Problem Solver Foundation (PSF) é uma organização sem fins lucrativos atualmente em produção, construindo tecnologias para resolver problemas reais em escala. Seu painel administrativo já gerencia conteúdo de blog, projetos, usuários, candidaturas e acesso comunitário — a espinha dorsal operacional para problemas resolvidos publicamente.

Um dos sistemas em desenvolvimento ativo é o Data Aggregator — uma infraestrutura de inteligência que coleta, unifica e analisa dados de múltiplas fontes (APIs, bancos de dados, IoT, datasets públicos, modelos de IA) em um ecossistema centralizado. Ele detecta padrões, prevê riscos, apoia pesquisas e acelera a tomada de decisão.

Construído primeiro para resposta humanitária: a mesma infraestrutura que sinaliza uma anomalia em um dataset pode apoiar um estudo de saúde ou um programa de impacto social — um único sistema, muitos casos de uso.`,
      metrics: [
        { label: 'Status', value: 'Em Produção' },
        { label: 'Foco', value: 'Inteligência de Dados' },
        { label: 'Modelo', value: 'P&D Sem Fins Lucrativos' },
      ],
      tags: ['P&D', 'Software', 'Impacto Social'],
    },
    es: {
      tagline: 'Resolviendo problemas reales, a escala.',
      shortDescription: 'Fundación sin fines de lucro en producción construyendo el Data Aggregator — infraestructura de inteligencia que unifica datos multi-fuente para detectar patrones, predecir riesgos y acelerar decisiones humanitarias.',
      fullDescription: `La Problem Solver Foundation (PSF) es una organización sin fines de lucro actualmente en producción, construyendo tecnologías para resolver problemas reales a escala. Su panel de administración ya gestiona contenido de blog, proyectos, usuarios, solicitudes y acceso comunitario — la columna vertebral operativa para problemas resueltos públicamente.

Uno de los sistemas en desarrollo activo es el Data Aggregator — una infraestructura de inteligencia que recopila, unifica y analiza datos de múltiples fuentes (APIs, bases de datos, IoT, conjuntos de datos públicos, modelos de IA) en un ecosistema centralizado. Detecta patrones, predice riesgos, apoya la investigación y acelera la toma de decisiones.

Construido primero para la respuesta humanitaria: la misma infraestructura que señala una anomalía en un conjunto de datos puede apoyar un estudio de salud o un programa de impacto social — un único sistema, muchos casos de uso.`,
      metrics: [
        { label: 'Estado', value: 'En Producción' },
        { label: 'Enfoque', value: 'Inteligencia de Datos' },
        { label: 'Modelo', value: 'I+D Sin Fines de Lucro' },
      ],
      tags: ['I+D', 'Software', 'Impacto Social'],
    },
    fr: {
      tagline: 'Résoudre des problèmes réels, à grande échelle.',
      shortDescription: 'Fondation à but non lucratif en production construisant le Data Aggregator — une infrastructure d\'intelligence unifiant des données multi-sources pour détecter des schémas, prédire des risques et accélérer les décisions humanitaires.',
      fullDescription: `La Problem Solver Foundation (PSF) est une organisation à but non lucratif actuellement en production, construisant des technologies pour résoudre des problèmes réels à grande échelle. Son panneau d\'administration gère déjà le contenu du blog, les projets, les utilisateurs, les candidatures et l\'accès communautaire — l\'épine dorsale opérationnelle pour des problèmes résolus publiquement.

L\'un des systèmes en développement actif est le Data Aggregator — une infrastructure d\'intelligence qui collecte, unifie et analyse des données provenant de sources multiples (API, bases de données, IoT, jeux de données publics, modèles d\'IA) dans un écosystème centralisé. Il détecte des schémas, prédit des risques, soutient la recherche et accélère la prise de décision.

Conçu d\'abord pour la réponse humanitaire : la même infrastructure qui signale une anomalie dans un jeu de données peut soutenir une étude de santé ou un programme d\'impact social — un seul système, de nombreux cas d\'usage.`,
      metrics: [
        { label: 'Statut', value: 'En Production' },
        { label: 'Focus', value: 'Intelligence des Données' },
        { label: 'Modèle', value: 'R&D à But Non Lucratif' },
      ],
      tags: ['R&D', 'Logiciel', 'Impact Social'],
    },
    ca: {
      tagline: 'Resolent problemes reals, a escala.',
      shortDescription: 'Fundació sense ànim de lucre en producció construint el Data Aggregator — infraestructura d\'intel·ligència que unifica dades multi-font per detectar patrons, predir riscos i accelerar decisions humanitàries.',
      fullDescription: `La Problem Solver Foundation (PSF) és una organització sense ànim de lucre actualment en producció, construint tecnologies per resoldre problemes reals a escala. El seu panell d\'administració ja gestiona contingut de blog, projectes, usuaris, sol·licituds i accés comunitari — la columna vertebral operativa per a problemes resolts públicament.

Un dels sistemes en desenvolupament actiu és el Data Aggregator — una infraestructura d\'intel·ligència que recull, unifica i analitza dades de múltiples fonts (APIs, bases de dades, IoT, conjunts de dades públics, models d\'IA) en un ecosistema centralitzat. Detecta patrons, prediu riscos, dona suport a la recerca i accelera la presa de decisions.

Construït primer per a la resposta humanitària: la mateixa infraestructura que senyala una anomalia en un conjunt de dades pot donar suport a un estudi de salut o a un programa d\'impacte social — un únic sistema, molts casos d\'ús.`,
      metrics: [
        { label: 'Estat', value: 'En Producció' },
        { label: 'Focus', value: 'Intel·ligència de Dades' },
        { label: 'Model', value: 'R+D Sense Ànim de Lucre' },
      ],
      tags: ['R+D', 'Programari', 'Impacte Social'],
    },
  },
  {
    id: 'cherut',
    name: 'Cherut',
    tagline: 'Your life, running on a system.',
    shortDescription: 'Full operating system for personal productivity — OKRs, habits, calendar, and journaling in one place.',
    fullDescription: `Cherut is a life OS built for people who treat daily execution as measurable data. The name comes from the Hebrew word for freedom — because a good system doesn't constrain you, it frees you.

The premise: most productivity tools are disconnected. You track goals in one app, habits in another, calendar in a third, and reflect somewhere else entirely. Cherut unifies these layers into a single, structured operating system.

At its core: OKRs cascade into weekly priorities, which connect to daily habits and time blocks. Every evening, a short review closes the loop. Over time, you accumulate a personal dataset — not just tasks done, but patterns, energy, focus windows, and progress toward what actually matters.

Built for ambitious people who want to move faster without losing clarity on why they're moving at all.`,
    tags: ['R&D', 'Software', 'Management'],
    status: 'Ideation',
    image: '/images/cherut.png',
    imageFit: 'contain',
    modalImage: '/images/cherut.png',
    pt: {
      tagline: 'Sua vida, rodando em um sistema.',
      shortDescription: 'Sistema operacional completo para produtividade pessoal — OKRs, hábitos, calendário e diário em um só lugar.',
      fullDescription: `Cherut é um sistema operacional de vida construído para pessoas que tratam a execução diária como dado mensurável. O nome vem da palavra hebraica para liberdade — porque um bom sistema não te limita, ele te liberta.

A premissa: a maioria das ferramentas de produtividade está desconectada. Você rastreia metas em um app, hábitos em outro, calendário em um terceiro, e reflete em um lugar totalmente diferente. Cherut unifica essas camadas em um único sistema operacional estruturado.

No núcleo: OKRs se desdobram em prioridades semanais, que se conectam a hábitos diários e blocos de tempo. Toda noite, uma breve revisão fecha o ciclo. Com o tempo, você acumula um conjunto de dados pessoal — não apenas tarefas concluídas, mas padrões, energia, janelas de foco e progresso em direção ao que realmente importa.

Construído para pessoas ambiciosas que querem se mover mais rápido sem perder a clareza sobre o porquê de estarem se movendo.`,
      tags: ['P&D', 'Software', 'Gestão'],
    },
    es: {
      tagline: 'Tu vida, funcionando en un sistema.',
      shortDescription: 'Sistema operativo completo para la productividad personal — OKRs, hábitos, calendario y diario en un solo lugar.',
      fullDescription: `Cherut es un sistema operativo de vida construido para personas que tratan la ejecución diaria como datos medibles. El nombre viene de la palabra hebrea para libertad — porque un buen sistema no te limita, te libera.

La premisa: la mayoría de las herramientas de productividad están desconectadas. Rastreas metas en una app, hábitos en otra, el calendario en una tercera y reflexionas en un lugar completamente diferente. Cherut unifica estas capas en un único sistema operativo estructurado.

En su núcleo: los OKRs se desglosan en prioridades semanales, que se conectan con hábitos diarios y bloques de tiempo. Cada noche, una breve revisión cierra el ciclo. Con el tiempo, acumulas un conjunto de datos personal — no solo tareas completadas, sino patrones, energía, ventanas de enfoque y progreso hacia lo que realmente importa.

Construido para personas ambiciosas que quieren moverse más rápido sin perder claridad sobre por qué se mueven.`,
      tags: ['I+D', 'Software', 'Gestión'],
    },
    fr: {
      tagline: 'Ta vie, tournant sur un système.',
      shortDescription: 'Système d\'exploitation complet pour la productivité personnelle — OKRs, habitudes, agenda et journal en un seul endroit.',
      fullDescription: `Cherut est un système d\'exploitation de vie conçu pour les personnes qui traitent l\'exécution quotidienne comme des données mesurables. Le nom vient du mot hébreu pour liberté — parce qu\'un bon système ne te contraint pas, il te libère.

La prémisse : la plupart des outils de productivité sont déconnectés. Tu suis tes objectifs dans une app, tes habitudes dans une autre, ton agenda dans une troisième, et tu réfléchis ailleurs. Cherut unifie ces couches en un seul système d\'exploitation structuré.

En son cœur : les OKRs se déclinent en priorités hebdomadaires, qui se connectent aux habitudes quotidiennes et aux blocs de temps. Chaque soir, une brève revue ferme la boucle. Au fil du temps, tu accumules un ensemble de données personnelles — pas seulement des tâches accomplies, mais des patterns, de l\'énergie, des fenêtres de concentration et des progrès vers ce qui compte vraiment.

Conçu pour les personnes ambitieuses qui veulent avancer plus vite sans perdre de vue pourquoi elles avancent.`,
      tags: ['R&D', 'Logiciel', 'Gestion'],
    },
    ca: {
      tagline: 'La teva vida, funcionant en un sistema.',
      shortDescription: 'Sistema operatiu complet per a la productivitat personal — OKRs, hàbits, calendari i diari en un sol lloc.',
      fullDescription: `Cherut és un sistema operatiu de vida construït per a persones que tracten l\'execució diària com a dades mesurables. El nom prové de la paraula hebrea per a llibertat — perquè un bon sistema no et limita, et allibera.

La premissa: la majoria de les eines de productivitat estan desconnectades. Fas el seguiment dels objectius en una app, els hàbits en una altra, el calendari en una tercera, i reflexiones en un lloc totalment diferent. Cherut unifica aquestes capes en un únic sistema operatiu estructurat.

Al seu nucli: els OKRs es desglossen en prioritats setmanals, que es connecten als hàbits diaris i blocs de temps. Cada nit, una breu revisió tanca el cicle. Amb el temps, acumules un conjunt de dades personals — no només tasques completades, sinó patrons, energia, finestres de concentració i progrés cap al que realment importa.

Construït per a persones ambicioses que volen moure\'s més ràpid sense perdre la claredat sobre per què es mouen.`,
      tags: ['R+D', 'Programari', 'Gestió'],
    },
  },
  {
    id: 'hofshilab',
    name: 'HofShiLab',
    tagline: 'Freedom, spread across borders.',
    shortDescription: 'Language learning built on the Language Acquisition Formula (LAF) — a science-grounded methodology for acquiring any language naturally, not studying it.',
    fullDescription: `HofShiLab is the Laboratory of Freedom — "hofshi" means "free" in Hebrew. The lab brings together a handful of products, all built around one goal: your freedom to live, work, and connect can't depend on a single passport. It's flag theory in practice: spread citizenship, residency, bank accounts, and communication across more than one country, so no single government can control the direction of your life on its own.

Right now I'm building two things at once: HofShiLab OS, the dashboard pictured above, and the Languages app pictured further down — both still in progress, both growing piece by piece. Language is one of the most literal borders there is, which is part of why it's one of the first pieces in motion.

One of the products behind that Languages app is the Language Acquisition Formula (LAF), the method behind my book and the free booklet of the same name. It has its own page below, with the full method and a free download.

Why does a language method live inside a freedom lab? Because connecting people across borders is the whole point. That's also why I created the Problem Solver Foundation: I partner with community and youth-focused programs to connect people across borders and solve problems neither side could solve alone. Teaching a million people to actually speak a new language, for free, is step one.`,
    lafDescription: `I created LAF because, when I was younger, I couldn't afford the most expensive language schools. Over time, I found out they probably weren't worth paying for anyway. They all followed the same model: the longer a student stayed enrolled, the more the school profited. The student's actual result came second.

LAF works differently. The method combines four elements — Memorization, Spaced Repetition, Comprehensible Input, and Active Output — summed up in the acronym M-SR-CI-AO. It also lays out a 12-week roadmap, organized into checkpoints you need to reach to move forward. Progress depends on what you can actually do in the language, not hours studied or a date on a calendar.

By week 4, your own day becomes study material. Every sentence you needed to say goes into a pocket notebook: your language on one side, the new language on the other. That's the Mirror Method. You repeat the process until you can communicate without the notebook. By week 12, you'll have had a real conversation of at least ten minutes with someone who isn't a teacher.

The booklet states its goal right on the first page: get a million people speaking a new language for free. The content is enough for you to acquire the language on your own. The free version already delivers the complete method. I like money, like everyone else, and if LAF proves its worth, some people will look for individual follow-up later. That's great. The decision, though, is theirs.

Why give it away to a million people? Because I don't have the marketing budget of the big language schools — I work alone. The more people find out the method works and talk about it, the more people get access to something that actually works, and that builds recognition for my work. That recognition is what, later on, brings some people to my training and one-on-one coaching. Everyone wins in that equation — but you don't need to buy anything from me to acquire a language, because the complete method is already in this booklet.

If it works for you, I'll ask for one thing: share it with three more people. That's how we go further, reach more people, connect more people, and open up more opportunities — the same logic behind the Problem Solver Foundation: connecting people across borders to solve problems neither side could solve alone.`,
    tags: ['R&D', 'Software', 'Languages'],
    status: 'Ideation',
    image: '/images/hofshilab-laf-logo.png',
    imageFit: 'cover',
    modalImage: '/images/hofshilab-laf-acquisition-mobile.png',
    modalImageVariant: 'phone',
    pt: {
      tagline: 'Liberdade, espalhada por fronteiras.',
      shortDescription: 'Aprendizado de idiomas construído sobre a Language Acquisition Formula (LAF) — uma metodologia embasada em ciência para adquirir qualquer idioma de forma natural, em vez de estudá-lo.',
      fullDescription: `HofShiLab é o Laboratório da Liberdade — "hofshi" significa "livre" em hebraico. O laboratório reúne poucos produtos, todos construídos em torno de um objetivo: sua liberdade de viver, trabalhar e se conectar não pode depender de um único passaporte. É a teoria das bandeiras na prática: distribuir cidadania, residência, contas bancárias e comunicação por mais de um país, para que nenhum governo consiga, sozinho, controlar os rumos da sua vida.

No momento estou construindo duas coisas ao mesmo tempo: o HofShiLab OS, o painel na imagem acima, e o app de Idiomas, na imagem logo mais abaixo — os dois ainda em andamento, crescendo pedaço por pedaço. O idioma é uma das fronteiras mais literais que existem, e é parte do motivo pelo qual ele é uma das primeiras peças em movimento.

Um dos produtos por trás desse app de Idiomas é a Language Acquisition Formula (LAF), o método que está por trás do meu livro e do livreto gratuito de mesmo nome. Ele tem sua própria página logo abaixo, com o método completo e um download gratuito.

Por que um método de idiomas vive dentro de um laboratório de liberdade? Porque conectar pessoas através de fronteiras é o objetivo de tudo isso. Foi também por essa razão que criei a Problem Solver Foundation: faço parcerias com programas comunitários e voltados para jovens para conectar pessoas através das fronteiras e resolver problemas que nenhum dos dois lados conseguiria resolver sozinho. Ensinar um milhão de pessoas a falar de verdade um novo idioma, de graça, é o primeiro passo.`,
      lafDescription: `Criei a LAF porque, quando era mais novo, não tinha dinheiro para pagar as escolas de idiomas mais caras. Com o tempo, descobri que talvez nem valesse a pena pagar por elas. Todas seguiam o mesmo modelo: quanto mais tempo o aluno permanecesse matriculado, mais a escola lucrava. O resultado do aluno ficava em segundo plano.

A LAF funciona de outra maneira. O método combina quatro elementos — Memorização, Repetição Espaçada, Entrada Compreensível e Produção Ativa — resumidos na sigla M-SR-CI-AO. Ele também oferece um roteiro de 12 semanas, organizado por checkpoints que você precisa alcançar para avançar. O progresso depende do que você consegue fazer no idioma, e não das horas estudadas ou da data no calendário.

Na semana 4, o seu próprio dia se transforma em material de estudo. Cada frase que você precisou dizer vai para um caderninho de bolso: seu idioma de um lado, o novo idioma do outro. Esse é o Mirror Method. Você repete o processo até conseguir se comunicar sem o caderno. Na semana 12, já terá tido uma conversa real de pelo menos dez minutos com alguém que não é professor.

O livreto apresenta seu objetivo logo na primeira página: fazer um milhão de pessoas falar um novo idioma de graça. O conteúdo é suficiente para você adquirir o idioma por conta própria. A versão gratuita já entrega o método completo. Eu gosto de dinheiro, como todo mundo, e, se a LAF provar seu valor, algumas pessoas vão procurar acompanhamento individual depois. Isso é ótimo. A decisão, porém, fica com elas.

Por que dar de graça para um milhão de pessoas? Porque eu não tenho o orçamento de marketing das grandes escolas de idiomas — trabalho sozinho. Quanto mais gente conhecer o método e falar dele, mais pessoas têm acesso a algo que realmente funciona, e isso gera reconhecimento para o meu trabalho. Esse reconhecimento é o que, mais tarde, traz interesse de algumas pessoas pelos meus treinamentos e acompanhamentos individuais. Todo mundo ganha nessa equação — mas você não precisa comprar nada meu voltado a idiomas, porque o método completo já está neste livreto.

Se ele funcionar para você, peço uma única coisa: compartilhe com mais três pessoas. É assim que vamos mais longe, impactamos mais gente, conectamos mais gente e abrimos mais oportunidades — a mesma lógica por trás da Problem Solver Foundation: conectar pessoas através de fronteiras para resolver problemas que nenhum dos dois lados resolveria sozinho.`,
      tags: ['P&D', 'Software', 'Idiomas'],
    },
    es: {
      tagline: 'Libertad, repartida entre fronteras.',
      shortDescription: 'Aprendizaje de idiomas construido sobre la Language Acquisition Formula (LAF) — una metodología basada en la ciencia para adquirir cualquier idioma de forma natural, en lugar de estudiarlo.',
      fullDescription: `HofShiLab es el Laboratorio de la Libertad — "hofshi" significa "libre" en hebreo. El laboratorio reúne pocos productos, todos construidos alrededor de un objetivo: tu libertad de vivir, trabajar y conectar no puede depender de un solo pasaporte. Es la teoría de las banderas en la práctica: repartir ciudadanía, residencia, cuentas bancarias y comunicación entre más de un país, para que ningún gobierno pueda, por sí solo, controlar el rumbo de tu vida.

Ahora mismo estoy construyendo dos cosas a la vez: HofShiLab OS, el panel de la imagen de arriba, y la app de Idiomas, en la imagen más abajo — las dos todavía en marcha, creciendo pieza por pieza. El idioma es una de las fronteras más literales que existen, y por eso es una de las primeras piezas en movimiento.

Uno de los productos detrás de esa app de Idiomas es la Language Acquisition Formula (LAF), el método detrás de mi libro y del folleto gratuito del mismo nombre. Tiene su propia página aquí abajo, con el método completo y una descarga gratuita.

¿Por qué un método de idiomas vive dentro de un laboratorio de libertad? Porque conectar personas a través de fronteras es el objetivo de todo esto. Por esa misma razón creé el Problem Solver Foundation: me asocio con programas comunitarios y juveniles para conectar personas a través de fronteras y resolver problemas que ninguno de los dos lados podría resolver solo. Enseñar a un millón de personas a hablar de verdad un nuevo idioma, gratis, es el primer paso.`,
      lafDescription: `Creé la LAF porque, de joven, no tenía dinero para pagar las escuelas de idiomas más caras. Con el tiempo, descubrí que tal vez ni valía la pena pagarlas. Todas seguían el mismo modelo: cuanto más tiempo permanecía matriculado el alumno, más ganaba la escuela. El resultado del alumno quedaba en segundo plano.

La LAF funciona de otra manera. El método combina cuatro elementos — Memorización, Repetición Espaciada, Input Comprensible y Producción Activa — resumidos en la sigla M-SR-CI-AO. También ofrece una hoja de ruta de 12 semanas, organizada en checkpoints que tienes que alcanzar para avanzar. El progreso depende de lo que realmente puedes hacer en el idioma, no de las horas estudiadas ni de la fecha en el calendario.

En la semana 4, tu propio día se convierte en material de estudio. Cada frase que necesitaste decir va a una libreta de bolsillo: tu idioma de un lado, el nuevo idioma del otro. Eso es el Mirror Method. Repites el proceso hasta poder comunicarte sin la libreta. En la semana 12, ya habrás tenido una conversación real de al menos diez minutos con alguien que no es profesor.

El folleto presenta su objetivo ya en la primera página: lograr que un millón de personas hablen un nuevo idioma gratis. El contenido es suficiente para que adquieras el idioma por tu cuenta. La versión gratuita ya entrega el método completo. Me gusta el dinero, como a todo el mundo, y, si la LAF demuestra su valor, algunas personas buscarán acompañamiento individual después. Eso está genial. La decisión, sin embargo, es de ellas.

¿Por qué regalarlo a un millón de personas? Porque no tengo el presupuesto de marketing de las grandes escuelas de idiomas — trabajo solo. Cuanta más gente descubra que el método funciona y hable de él, más personas tienen acceso a algo que realmente funciona, y eso genera reconocimiento para mi trabajo. Ese reconocimiento es lo que, más adelante, atrae a algunas personas hacia mis formaciones y acompañamientos individuales. Todos ganan en esa ecuación — pero no necesitas comprarme nada relacionado con idiomas, porque el método completo ya está en este folleto.

Si te funciona, te pido una sola cosa: compártelo con tres personas más. Así llegamos más lejos, impactamos a más gente, conectamos a más gente y abrimos más oportunidades — la misma lógica detrás del Problem Solver Foundation: conectar personas a través de fronteras para resolver problemas que ninguno de los dos lados resolvería solo.`,
      tags: ['I+D', 'Software', 'Idiomas'],
    },
    fr: {
      tagline: 'La liberté, répartie par-delà les frontières.',
      shortDescription: 'Apprentissage des langues construit sur la Language Acquisition Formula (LAF) — une méthodologie fondée sur la science pour acquérir n\'importe quelle langue naturellement, plutôt que de l\'étudier.',
      fullDescription: `HofShiLab est le Laboratoire de la Liberté — « hofshi » signifie « libre » en hébreu. Le laboratoire réunit quelques produits, tous construits autour d\'un seul objectif : votre liberté de vivre, travailler et vous connecter ne peut pas dépendre d\'un seul passeport. C\'est la théorie des drapeaux en pratique : répartir citoyenneté, résidence, comptes bancaires et communication entre plusieurs pays, pour qu\'aucun gouvernement ne puisse, à lui seul, contrôler le cours de votre vie.

En ce moment, je construis deux choses à la fois : HofShiLab OS, le tableau de bord sur l\'image ci-dessus, et l\'application Langues, sur l\'image plus bas — toutes les deux encore en chantier, qui avancent morceau par morceau. La langue est l\'une des frontières les plus littérales qui soient, et c\'est en partie pour ça qu\'elle fait partie des premières pièces en mouvement.

L\'un des produits derrière cette application Langues est la Language Acquisition Formula (LAF), la méthode derrière mon livre et le livret gratuit du même nom. Elle a sa propre page juste en dessous, avec la méthode complète et un téléchargement gratuit.

Pourquoi une méthode de langue vit-elle dans un laboratoire de liberté ? Parce que connecter des gens par-delà les frontières, c\'est tout l\'objectif. C\'est aussi pour ça que j\'ai créé la Problem Solver Foundation : je m\'associe à des programmes communautaires et destinés aux jeunes pour connecter des gens par-delà les frontières et résoudre des problèmes qu\'aucun des deux côtés ne pourrait résoudre seul. Apprendre à un million de personnes à vraiment parler une nouvelle langue, gratuitement, c\'est la première étape.`,
      lafDescription: `J\'ai créé LAF parce que, plus jeune, je n\'avais pas les moyens de payer les écoles de langues les plus chères. Avec le temps, j\'ai découvert qu\'elles ne valaient peut-être même pas la peine d\'être payées. Elles suivaient toutes le même modèle : plus l\'élève restait inscrit longtemps, plus l\'école en profitait. Le résultat de l\'élève passait au second plan.

LAF fonctionne autrement. La méthode combine quatre éléments — Mémorisation, Répétition espacée, Input compréhensible et Production active — résumés dans le sigle M-SR-CI-AO. Elle propose aussi une feuille de route de 12 semaines, organisée en paliers que vous devez atteindre pour avancer. Le progrès dépend de ce que vous êtes réellement capable de faire dans la langue, pas des heures étudiées ni d\'une date sur le calendrier.

En semaine 4, votre propre journée devient matière d\'étude. Chaque phrase dont vous avez eu besoin va dans un carnet de poche : votre langue d\'un côté, la nouvelle langue de l\'autre. C\'est la Mirror Method. Vous répétez le processus jusqu\'à pouvoir communiquer sans le carnet. En semaine 12, vous aurez déjà eu une vraie conversation d\'au moins dix minutes avec quelqu\'un qui n\'est pas un professeur.

Le livret présente son objectif dès la première page : faire parler un million de personnes dans une nouvelle langue, gratuitement. Le contenu suffit pour acquérir la langue par vous-même. La version gratuite livre déjà la méthode complète. J\'aime l\'argent, comme tout le monde, et si LAF prouve sa valeur, certaines personnes chercheront un accompagnement individuel plus tard. C\'est très bien. La décision, cependant, leur appartient.

Pourquoi l\'offrir à un million de personnes ? Parce que je n\'ai pas le budget marketing des grandes écoles de langues — je travaille seul. Plus les gens découvrent que la méthode fonctionne et en parlent, plus de personnes ont accès à quelque chose qui fonctionne vraiment, et ça crée de la reconnaissance pour mon travail. Cette reconnaissance, c\'est ce qui, plus tard, amène certaines personnes vers mes formations et mon accompagnement individuel. Tout le monde y gagne dans cette équation — mais vous n\'avez rien à m\'acheter pour acquérir une langue, parce que la méthode complète est déjà dans ce livret.

Si elle fonctionne pour vous, je vous demande une seule chose : partagez-la avec trois personnes de plus. C\'est comme ça qu\'on va plus loin, qu\'on touche plus de gens, qu\'on connecte plus de gens et qu\'on ouvre plus d\'opportunités — la même logique derrière la Problem Solver Foundation : connecter des gens par-delà les frontières pour résoudre des problèmes qu\'aucun des deux côtés ne résoudrait seul.`,
      tags: ['R&D', 'Logiciel', 'Langues'],
    },
    ca: {
      tagline: 'La llibertat, repartida a través de fronteres.',
      shortDescription: 'Aprenentatge d\'idiomes construït sobre la Language Acquisition Formula (LAF) — una metodologia basada en la ciència per adquirir qualsevol idioma de forma natural, en lloc d\'estudiar-lo.',
      fullDescription: `HofShiLab és el Laboratori de la Llibertat — "hofshi" vol dir "lliure" en hebreu. El laboratori reuneix pocs productes, tots construïts al voltant d\'un objectiu: la teva llibertat de viure, treballar i connectar no pot dependre d\'un sol passaport. És la teoria de les banderes a la pràctica: repartir ciutadania, residència, comptes bancaris i comunicació entre més d\'un país, perquè cap govern pugui, tot sol, controlar el rumb de la teva vida.

Ara mateix estic construint dues coses alhora: el HofShiLab OS, el tauler de la imatge de dalt, i l\'app d\'Idiomes, a la imatge una mica més avall — totes dues encara en marxa, creixent peça a peça. L\'idioma és una de les fronteres més literals que existeixen, i és part del motiu pel qual és una de les primeres peces en moviment.

Un dels productes darrere d\'aquesta app d\'Idiomes és la Language Acquisition Formula (LAF), el mètode que hi ha darrere el meu llibre i el llibret gratuït del mateix nom. Té la seva pròpia pàgina just a sota, amb el mètode complet i una descàrrega gratuïta.

Per què un mètode d\'idiomes viu dins d\'un laboratori de llibertat? Perquè connectar persones a través de fronteres és l\'objectiu de tot plegat. Va ser també per aquesta raó que vaig crear el Problem Solver Foundation: m\'associo amb programes comunitaris i per a joves per connectar persones a través de fronteres i resoldre problemes que cap dels dos costats podria resoldre sol. Ensenyar a un milió de persones a parlar de debò un nou idioma, gratis, és el primer pas.`,
      lafDescription: `Vaig crear la LAF perquè, quan era més jove, no tenia diners per pagar les escoles d\'idiomes més cares. Amb el temps, vaig descobrir que potser ni valia la pena pagar-les. Totes seguien el mateix model: com més temps es quedava matriculat l\'alumne, més guanyava l\'escola. El resultat de l\'alumne quedava en segon pla.

La LAF funciona d\'una altra manera. El mètode combina quatre elements — Memorització, Repetició Espaiada, Input Comprensible i Producció Activa — resumits en la sigla M-SR-CI-AO. També ofereix un full de ruta de 12 setmanes, organitzat en checkpoints que has d\'assolir per avançar. El progrés depèn del que realment pots fer en l\'idioma, no de les hores estudiades ni de la data al calendari.

A la setmana 4, el teu propi dia es converteix en material d\'estudi. Cada frase que has necessitat dir va a una llibreta de butxaca: el teu idioma a un costat, el nou idioma a l\'altre. Això és el Mirror Method. Repeteixes el procés fins que pots comunicar-te sense la llibreta. A la setmana 12, ja hauràs tingut una conversa real d\'almenys deu minuts amb algú que no és professor.

El llibret presenta el seu objectiu ja a la primera pàgina: fer que un milió de persones parlin un nou idioma gratis. El contingut és suficient perquè adquireixis l\'idioma pel teu compte. La versió gratuïta ja entrega el mètode complet. M\'agraden els diners, com a tothom, i, si la LAF demostra el seu valor, algunes persones buscaran acompanyament individual més endavant. Això és genial. La decisió, però, és seva.

Per què regalar-ho a un milió de persones? Perquè no tinc el pressupost de màrqueting de les grans escoles d\'idiomes — treballo tot sol. Com més gent descobreixi que el mètode funciona i en parli, més persones tenen accés a una cosa que de debò funciona, i això genera reconeixement per a la meva feina. Aquest reconeixement és el que, més endavant, porta algunes persones cap als meus cursos i acompanyaments individuals. Tothom hi guanya en aquesta equació — però no cal que em compris res relacionat amb idiomes, perquè el mètode complet ja és en aquest llibret.

Si et funciona, et demano només una cosa: comparteix-lo amb tres persones més. Així anem més lluny, arribem a més gent, connectem més gent i obrim més oportunitats — la mateixa lògica que hi ha darrere la Problem Solver Foundation: connectar persones a través de fronteres per resoldre problemes que cap dels dos costats resoldria sol.`,
      tags: ['R+D', 'Programari', 'Idiomes'],
    },
  },
  {
    id: 'shoresh',
    active: false,
    name: 'Shoresh',
    tagline: 'Governance, rooted in infrastructure.',
    shortDescription: 'Enterprise governance and compliance SaaS platform for mid-sized/large organizations and scaling startups — built end-to-end across 8 integrated modules.',
    fullDescription: `Shoresh is an enterprise governance and compliance platform built for organizations that have outgrown spreadsheets and ad-hoc controls. The name comes from the Hebrew word for root — because governance isn't a feature you bolt on later, it's the foundation everything else grows from.

The premise: as organizations scale, governance, risk, and compliance data end up scattered across disconnected tools — access requests in one system, audit trails in another, policy documents somewhere else entirely. Shoresh unifies these into a single platform with strict role-based access control and organizational isolation.

Built end-to-end across 8 integrated modules, with secure architecture, data encryption, and a full API layer for third-party integration — designed for mid-sized/large organizations and scaling startups that need governance infrastructure without a governance team.`,
    metrics: [
      { label: 'Modules', value: '8 Integrated' },
      { label: 'Focus', value: 'Governance & Compliance' },
      { label: 'Model', value: 'Enterprise SaaS' },
    ],
    tags: ['R&D', 'Software', 'Governance'],
    status: 'MVP',
    image: '/images/shoresh-cover.png',
    imageFit: 'contain',
    pt: {
      tagline: 'Governança, enraizada em infraestrutura.',
      shortDescription: 'Plataforma SaaS empresarial de governança e compliance para organizações médias/grandes e startups em crescimento — construída ponta a ponta em 8 módulos integrados.',
      fullDescription: `Shoresh é uma plataforma de governança e compliance empresarial construída para organizações que já superaram planilhas e controles improvisados. O nome vem da palavra hebraica para raiz — porque governança não é um recurso que se adiciona depois, é a base de onde tudo o mais cresce.

A premissa: à medida que as organizações crescem, os dados de governança, risco e compliance acabam espalhados em ferramentas desconectadas — solicitações de acesso em um sistema, trilhas de auditoria em outro, documentos de política em um lugar totalmente diferente. Shoresh unifica tudo isso em uma única plataforma com controle de acesso baseado em função rigoroso e isolamento organizacional.

Construída ponta a ponta em 8 módulos integrados, com arquitetura segura, criptografia de dados e uma camada completa de API para integração com terceiros — projetada para organizações médias/grandes e startups em crescimento que precisam de infraestrutura de governança sem precisar de uma equipe de governança.`,
      metrics: [
        { label: 'Módulos', value: '8 Integrados' },
        { label: 'Foco', value: 'Governança & Compliance' },
        { label: 'Modelo', value: 'SaaS Empresarial' },
      ],
      tags: ['P&D', 'Software', 'Governança'],
    },
    es: {
      tagline: 'Gobernanza, con raíces en la infraestructura.',
      shortDescription: 'Plataforma SaaS empresarial de gobernanza y cumplimiento para organizaciones medianas/grandes y startups en crecimiento — construida de extremo a extremo en 8 módulos integrados.',
      fullDescription: `Shoresh es una plataforma de gobernanza y cumplimiento empresarial construida para organizaciones que ya han superado las hojas de cálculo y los controles improvisados. El nombre viene de la palabra hebrea para raíz — porque la gobernanza no es una función que se añade después, es la base sobre la que crece todo lo demás.

La premisa: a medida que las organizaciones crecen, los datos de gobernanza, riesgo y cumplimiento terminan dispersos en herramientas desconectadas — solicitudes de acceso en un sistema, registros de auditoría en otro, documentos de política en un lugar completamente distinto. Shoresh unifica todo esto en una única plataforma con control de acceso basado en roles estricto y aislamiento organizacional.

Construida de extremo a extremo en 8 módulos integrados, con arquitectura segura, cifrado de datos y una capa completa de API para integración con terceros — diseñada para organizaciones medianas/grandes y startups en crecimiento que necesitan infraestructura de gobernanza sin necesitar un equipo de gobernanza.`,
      metrics: [
        { label: 'Módulos', value: '8 Integrados' },
        { label: 'Enfoque', value: 'Gobernanza y Cumplimiento' },
        { label: 'Modelo', value: 'SaaS Empresarial' },
      ],
      tags: ['I+D', 'Software', 'Gobernanza'],
    },
    fr: {
      tagline: 'La gouvernance, enracinée dans l\'infrastructure.',
      shortDescription: 'Plateforme SaaS de gouvernance et de conformité d\'entreprise pour les organisations moyennes/grandes et les startups en croissance — construite de bout en bout sur 8 modules intégrés.',
      fullDescription: `Shoresh est une plateforme de gouvernance et de conformité d\'entreprise conçue pour les organisations qui ont dépassé les tableurs et les contrôles improvisés. Le nom vient du mot hébreu pour racine — parce que la gouvernance n\'est pas une fonctionnalité qu\'on ajoute plus tard, c\'est la base sur laquelle tout le reste pousse.

La prémisse : à mesure que les organisations grandissent, les données de gouvernance, de risque et de conformité finissent dispersées dans des outils déconnectés — demandes d\'accès dans un système, pistes d\'audit dans un autre, documents de politique ailleurs. Shoresh unifie tout cela dans une seule plateforme avec un contrôle d\'accès basé sur les rôles strict et un isolement organisationnel.

Construite de bout en bout sur 8 modules intégrés, avec une architecture sécurisée, un chiffrement des données et une couche API complète pour l\'intégration tierce — conçue pour les organisations moyennes/grandes et les startups en croissance qui ont besoin d\'une infrastructure de gouvernance sans avoir besoin d\'une équipe de gouvernance.`,
      metrics: [
        { label: 'Modules', value: '8 Intégrés' },
        { label: 'Focus', value: 'Gouvernance & Conformité' },
        { label: 'Modèle', value: 'SaaS d\'Entreprise' },
      ],
      tags: ['R&D', 'Logiciel', 'Gouvernance'],
    },
    ca: {
      tagline: 'Governança, arrelada en la infraestructura.',
      shortDescription: 'Plataforma SaaS empresarial de governança i compliment per a organitzacions mitjanes/grans i startups en creixement — construïda de principi a fi en 8 mòduls integrats.',
      fullDescription: `Shoresh és una plataforma de governança i compliment empresarial construïda per a organitzacions que ja han superat els fulls de càlcul i els controls improvisats. El nom prové de la paraula hebrea per a arrel — perquè la governança no és una funció que s\'afegeix més tard, és la base sobre la qual creix tota la resta.

La premissa: a mesura que les organitzacions creixen, les dades de governança, risc i compliment acaben disperses en eines desconnectades — sol·licituds d\'accés en un sistema, rastres d\'auditoria en un altre, documents de política en un lloc totalment diferent. Shoresh unifica tot això en una única plataforma amb control d\'accés basat en rols estricte i aïllament organitzatiu.

Construïda de principi a fi en 8 mòduls integrats, amb arquitectura segura, xifratge de dades i una capa completa d\'API per a la integració amb tercers — dissenyada per a organitzacions mitjanes/grans i startups en creixement que necessiten infraestructura de governança sense necessitar un equip de governança.`,
      metrics: [
        { label: 'Mòduls', value: '8 Integrats' },
        { label: 'Focus', value: 'Governança i Compliment' },
        { label: 'Model', value: 'SaaS Empresarial' },
      ],
      tags: ['R+D', 'Programari', 'Governança'],
    },
  },
]

export function getProduct(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === slug)
}
