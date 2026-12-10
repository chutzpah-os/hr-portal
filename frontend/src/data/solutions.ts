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
  metrics?: { label: string; value: string }[]
  tags: string[]
  status: StartupStage
  image?: string
  imageFit?: 'contain' | 'cover'
  modalImage?: string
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
    fullDescription: `HofShiLab is the Laboratory of Freedom — "hofshi" is Hebrew for free. It's a handful of products built around one goal: your freedom to live, work, and connect shouldn't depend on a single passport. That's flag theory in practice — spread your citizenship, residency, banking, and communication across more than one country, so no single government holds all the leverage over your life.

One of those products is the Language Acquisition Formula (LAF), the method behind my book and free booklet of the same name. I built it because I couldn't afford the expensive language schools growing up — and later found out they weren't worth affording anyway. They all ran on the same broken model: time enrolled and profit, directly proportional. A straight conflict of interest — the longer you stay, the more the school makes, whether you ever actually speak or not.

LAF flips that. It's a sum — M-SR-CI-AO: Memorization, Spaced Repetition, Comprehensible Input, Active Output — and a 12-week roadmap that moves you forward by checkpoints you actually hit, not hours logged or a date on a calendar. By week 4, your own day becomes the material: every sentence you needed to say goes into a pocket notebook, your language on one side, the new one on the other — the Mirror Method — until you don't need the notebook anymore. By week 12, you've had a real conversation, at least ten minutes long, with someone who isn't a teacher. The booklet states the real goal on page one: one million people speaking a new language, for free.

Everything in the booklet is enough, on its own, to acquire a language — it's not a teaser holding the real method behind a paywall. I like money as much as the next person, and if the method proves itself, some of you will come looking for more direct help later. That's fine by me. But the free version isn't missing anything.

Why does a language method live inside a freedom lab? Because, like the booklet puts it, languages connect people, and connected people create opportunities — conversations, friendships, jobs, paths that didn't exist before. That's exactly why I started the Problem Solver Foundation: partnering with community and youth programs to connect people across borders and solve problems neither side could solve alone. Teaching a million people to actually speak a new language, for free, is step one.`,
    tags: ['R&D', 'Software', 'Languages'],
    status: 'Ideation',
    image: '/images/hofshilang.png',
    imageFit: 'cover',
    pt: {
      tagline: 'Liberdade, espalhada por fronteiras.',
      shortDescription: 'Aprendizado de idiomas construído sobre a Language Acquisition Formula (LAF) — uma metodologia embasada em ciência para adquirir qualquer idioma de forma natural, em vez de estudá-lo.',
      fullDescription: `HofShiLab é o Laboratório da Liberdade — "hofshi" significa livre em hebraico. São poucos produtos, construídos em torno de um objetivo só: sua liberdade de viver, trabalhar e se conectar não pode depender de um passaporte só. Isso é teoria das bandeiras na prática — espalha cidadania, residência, conta bancária e comunicação por mais de um país, pra nenhum governo sozinho segurar as rédeas da sua vida.

Um desses produtos é a Language Acquisition Formula (LAF), o método por trás do meu livro e do livreto gratuito de mesmo nome. Eu criei ele porque não tinha grana pra pagar as escolas de idioma mais caras quando era mais novo — e depois descobri que nem valia a pena pagar mesmo. Todas seguiam o mesmo modelo quebrado: tempo matriculado e lucro, diretamente proporcionais. Um conflito de interesses direto — quanto mais tempo você fica, mais a escola ganha, você falando de verdade ou não.

A LAF inverte isso. É uma soma — M-SR-CI-AO: Memorização, Repetição Espaçada, Insumo Compreensível e Produção Ativa — e um roteiro de 12 semanas que te move adiante por checkpoints que você realmente alcança, não por hora estudada ou data no calendário. Na semana 4, o seu próprio dia vira o material: toda frase que você precisou dizer vai pra um caderninho de bolso, seu idioma de um lado, o novo do outro — o Mirror Method — até você não precisar mais do caderno. Na semana 12, você já teve uma conversa de verdade, de pelo menos dez minutos, com alguém que não é professor. O livreto diz o objetivo real já na primeira página: um milhão de pessoas falando um novo idioma, de graça.

Tudo que está no livreto é suficiente, sozinho, pra você adquirir o idioma — não é isca segurando o método de verdade atrás de um paywall. Eu gosto de dinheiro, assim como todo mundo, e se o método se provar, algumas pessoas vão atrás de ajuda mais direta depois. Isso é ótimo. Mas a versão gratuita não fica devendo nada.

Por que um método de idioma vive dentro de um laboratório de liberdade? Porque, como o próprio livreto diz, idiomas conectam pessoas, e pessoas conectadas criam oportunidades — conversas, amizades, empregos, caminhos que não existiam antes. É exatamente por isso que eu criei o Problem Solver Foundation: faço parceria com programas comunitários e voltados a jovens pra conectar pessoas através de fronteiras e resolver problemas que nenhum dos dois lados resolveria sozinho. Ensinar um milhão de pessoas a falar de verdade um novo idioma, de graça, é o primeiro passo.`,
      tags: ['P&D', 'Software', 'Idiomas'],
    },
    es: {
      tagline: 'Libertad, repartida entre fronteras.',
      shortDescription: 'Aprendizaje de idiomas construido sobre la Language Acquisition Formula (LAF) — una metodología basada en la ciencia para adquirir cualquier idioma de forma natural, en lugar de estudiarlo.',
      fullDescription: `HofShiLab es el Laboratorio de la Libertad — "hofshi" significa libre en hebreo. Son pocos productos, construidos alrededor de un solo objetivo: tu libertad de vivir, trabajar y conectar no puede depender de un solo pasaporte. Eso es teoría de las banderas en la práctica — reparte ciudadanía, residencia, cuenta bancaria y comunicación entre más de un país, para que ningún gobierno solo tenga todas las riendas de tu vida.

Uno de esos productos es la Language Acquisition Formula (LAF), el método detrás de mi libro y del folleto gratuito del mismo nombre. Lo construí porque de joven no tenía dinero para pagar las escuelas de idiomas más caras — y después descubrí que ni valía la pena pagarlas. Todas seguían el mismo modelo roto: tiempo matriculado y ganancia, directamente proporcionales. Un conflicto de intereses directo — cuanto más tiempo te quedas, más gana la escuela, hables de verdad o no.

LAF invierte eso. Es una suma — M-SR-CI-AO: Memorización, Repetición Espaciada, Input Comprensible y Producción Activa — y una hoja de ruta de 12 semanas que te mueve hacia adelante por checkpoints que realmente alcanzas, no por horas estudiadas ni por una fecha en el calendario. En la semana 4, tu propio día se vuelve el material: cada frase que necesitaste decir va a una libreta de bolsillo, tu idioma de un lado, el nuevo del otro — el Mirror Method — hasta que ya no necesitas la libreta. En la semana 12, ya tuviste una conversación real, de al menos diez minutos, con alguien que no es profesor. El folleto dice el objetivo real ya en la primera página: un millón de personas hablando un nuevo idioma, gratis.

Todo lo que está en el folleto es suficiente, por sí solo, para que adquieras el idioma — no es un anzuelo que esconde el método de verdad detrás de un muro de pago. Me gusta el dinero tanto como a cualquiera, y si el método se demuestra, algunas personas van a buscar ayuda más directa después. Me parece perfecto. Pero la versión gratuita no se queda debiendo nada.

¿Por qué un método de idiomas vive dentro de un laboratorio de libertad? Porque, como dice el propio folleto, los idiomas conectan personas, y las personas conectadas crean oportunidades — conversaciones, amistades, trabajos, caminos que no existían antes. Por eso exactamente creé el Problem Solver Foundation: me asocio con programas comunitarios y juveniles para conectar personas a través de fronteras y resolver problemas que ninguno de los dos lados resolvería solo. Enseñar a un millón de personas a hablar de verdad un nuevo idioma, gratis, es el primer paso.`,
      tags: ['I+D', 'Software', 'Idiomas'],
    },
    fr: {
      tagline: 'La liberté, répartie par-delà les frontières.',
      shortDescription: 'Apprentissage des langues construit sur la Language Acquisition Formula (LAF) — une méthodologie fondée sur la science pour acquérir n\'importe quelle langue naturellement, plutôt que de l\'étudier.',
      fullDescription: `HofShiLab est le Laboratoire de la Liberté — « hofshi » signifie libre en hébreu. Ce sont quelques produits, construits autour d\'un seul objectif : votre liberté de vivre, travailler et vous connecter ne doit pas dépendre d\'un seul passeport. C\'est la théorie des drapeaux, en pratique — répartissez citoyenneté, résidence, compte bancaire et communication entre plusieurs pays, pour qu\'aucun gouvernement ne tienne seul toutes les rênes de votre vie.

L\'un de ces produits est la Language Acquisition Formula (LAF), la méthode derrière mon livre et le livret gratuit du même nom. Je l\'ai créée parce que, plus jeune, je n\'avais pas les moyens de payer les écoles de langues les plus chères — et j\'ai découvert après coup qu\'elles ne valaient de toute façon pas le coup. Elles suivaient toutes le même modèle cassé : temps d\'inscription et profit, directement proportionnels. Un conflit d\'intérêts pur et simple — plus vous restez longtemps, plus l\'école gagne, que vous parliez vraiment ou non.

LAF inverse ça. C\'est une somme — M-SR-CI-AO : Mémorisation, Répétition espacée, Input compréhensible et Production active — et une feuille de route de 12 semaines qui vous fait avancer par paliers que vous atteignez vraiment, pas par des heures étudiées ni une date sur le calendrier. En semaine 4, votre propre journée devient la matière : chaque phrase dont vous avez eu besoin va dans un carnet de poche, votre langue d\'un côté, la nouvelle de l\'autre — la Mirror Method — jusqu\'à ce que vous n\'ayez plus besoin du carnet. En semaine 12, vous avez déjà eu une vraie conversation, d\'au moins dix minutes, avec quelqu\'un qui n\'est pas un professeur. Le livret annonce l\'objectif réel dès la première page : un million de personnes parlant une nouvelle langue, gratuitement.

Tout ce qu\'il y a dans le livret suffit, à lui seul, pour acquérir la langue — ce n\'est pas un appât qui cache la vraie méthode derrière un mur payant. J\'aime l\'argent autant que n\'importe qui, et si la méthode fait ses preuves, certains viendront chercher une aide plus directe plus tard. Ça me va très bien. Mais la version gratuite ne manque de rien.

Pourquoi une méthode de langue vit-elle dans un laboratoire de liberté ? Parce que, comme le dit le livret lui-même, les langues connectent les gens, et des gens connectés créent des opportunités — des conversations, des amitiés, des emplois, des chemins qui n\'existaient pas avant. C\'est exactement pour ça que j\'ai créé la Problem Solver Foundation : je m\'associe à des programmes communautaires et destinés aux jeunes pour connecter des gens par-delà les frontières et résoudre des problèmes qu\'aucun des deux côtés ne résoudrait seul. Apprendre à un million de personnes à vraiment parler une nouvelle langue, gratuitement, c\'est la première étape.`,
      tags: ['R&D', 'Logiciel', 'Langues'],
    },
    ca: {
      tagline: 'La llibertat, repartida a través de fronteres.',
      shortDescription: 'Aprenentatge d\'idiomes construït sobre la Language Acquisition Formula (LAF) — una metodologia basada en la ciència per adquirir qualsevol idioma de forma natural, en lloc d\'estudiar-lo.',
      fullDescription: `HofShiLab és el Laboratori de la Llibertat — "hofshi" vol dir lliure en hebreu. Són pocs productes, construïts al voltant d\'un sol objectiu: la teva llibertat de viure, treballar i connectar no pot dependre d\'un sol passaport. Això és teoria de les banderes a la pràctica — reparteix ciutadania, residència, compte bancari i comunicació entre més d\'un país, perquè cap govern sol tingui totes les regnes de la teva vida.

Un d\'aquests productes és la Language Acquisition Formula (LAF), el mètode darrere el meu llibre i el llibret gratuït del mateix nom. El vaig crear perquè de jove no tenia diners per pagar les escoles d\'idiomes més cares — i després vaig descobrir que ni valia la pena pagar-les. Totes seguien el mateix model trencat: temps matriculat i guany, directament proporcionals. Un conflicte d\'interessos directe — com més temps t\'hi quedes, més guanya l\'escola, parlis de debò o no.

La LAF ho capgira. És una suma — M-SR-CI-AO: Memorització, Repetició Espaiada, Input Comprensible i Producció Activa — i un full de ruta de 12 setmanes que et fa avançar per checkpoints que realment assoleixes, no per hores estudiades ni per una data al calendari. A la setmana 4, el teu propi dia es converteix en el material: cada frase que has necessitat dir va a una llibreta de butxaca, el teu idioma a un costat, el nou a l\'altre — el Mirror Method — fins que ja no necessites la llibreta. A la setmana 12, ja has tingut una conversa de debò, d\'almenys deu minuts, amb algú que no és professor. El llibret diu l\'objectiu real ja a la primera pàgina: un milió de persones parlant un nou idioma, gratis.

Tot el que hi ha al llibret és suficient, per si sol, perquè adquireixis l\'idioma — no és un ham que amaga el mètode de debò darrere un mur de pagament. M\'agraden els diners tant com a qualsevol, i si el mètode es demostra, algunes persones vindran a buscar ajuda més directa més endavant. Em sembla perfecte. Però la versió gratuïta no es queda devent res.

Per què un mètode d\'idiomes viu dins d\'un laboratori de llibertat? Perquè, tal com diu el mateix llibret, els idiomes connecten persones, i les persones connectades creen oportunitats — converses, amistats, feines, camins que abans no existien. És exactament per això que vaig crear el Problem Solver Foundation: m\'associo amb programes comunitaris i per a joves per connectar persones a través de fronteres i resoldre problemes que cap dels dos costats resoldria sol. Ensenyar a un milió de persones a parlar de debò un nou idioma, gratis, és el primer pas.`,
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
