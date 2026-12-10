// Qualification questions for the lp.hanielrolemberg.com flow.
// The question set branches by the "reason" answer — see `showIf` below.
// Reorder by moving entries around in LP_QUESTIONS (as long as `reason`
// stays first, since every `showIf` reads its answer).

export interface LpChoice {
  value: string
  label: string
}

interface LpQuestionTranslation {
  prompt: string
  placeholder?: string
  choices?: LpChoice[]
  note?: string
  noteLinkLabel?: string
  videoSummary?: string
  videoSummaryNote?: string
}

export interface LpQuestion {
  id: string
  active?: boolean
  type: 'text' | 'choice' | 'video'
  prompt: string
  placeholder?: string
  choices?: LpChoice[]
  videoUrl?: string
  note?: string
  noteLinkLabel?: string
  noteLinkHref?: string
  // Text explainer shown below the video — only set on non-English
  // translations, since the video itself is English-only for now.
  videoSummary?: string
  videoSummaryNote?: string
  showIf?: (answers: Record<string, string>) => boolean
  pt?: LpQuestionTranslation
  es?: LpQuestionTranslation
  fr?: LpQuestionTranslation
  ca?: LpQuestionTranslation
}

export function getLocalizedQuestion(question: LpQuestion, locale: string): LpQuestion {
  const t = locale === 'pt' ? question.pt
    : locale === 'es' ? question.es
    : locale === 'fr' ? question.fr
    : locale === 'ca' ? question.ca
    : undefined
  return t ? { ...question, ...t } : question
}

const isReason = (value: string) => (answers: Record<string, string>) => answers.reason === value
const isReasonAnd = (key: string, value: string) =>
  (answers: Record<string, string>) => answers.reason === 'projects' && answers[key] === value

export const LP_QUESTIONS: LpQuestion[] = [
  {
    id: 'reason',
    type: 'choice',
    prompt: 'What brings you here today?',
    choices: [
      { value: 'hiring', label: "I'm exploring hiring you or working together" },
      { value: 'learning', label: 'I want help learning a language' },
      { value: 'collab', label: "I'm interested in the Problem Solver Foundation — learning more, getting involved, etc." },
      { value: 'projects', label: "I'm curious about one of your other projects (Cherut, HofShiLab…)" },
      { value: 'other', label: 'Something else' },
    ],
    pt: {
      prompt: 'O que te trouxe até aqui hoje?',
      choices: [
        { value: 'hiring', label: 'Estou avaliando contratar ou trabalhar com você' },
        { value: 'learning', label: 'Quero ajuda para aprender um idioma' },
        { value: 'collab', label: 'Tenho interesse na Problem Solver Foundation — seja para conhecer, participar, etc.' },
        { value: 'projects', label: 'Estou curioso(a) sobre algum dos seus outros projetos (Cherut, HofShiLab…)' },
        { value: 'other', label: 'Outro motivo' },
      ],
    },
    es: {
      prompt: '¿Qué te trae por aquí hoy?',
      choices: [
        { value: 'hiring', label: 'Estoy evaluando contratarte o trabajar contigo' },
        { value: 'learning', label: 'Quiero ayuda para aprender un idioma' },
        { value: 'collab', label: 'Tengo interés en la Problem Solver Foundation — ya sea para conocerla, participar, etc.' },
        { value: 'projects', label: 'Tengo curiosidad por alguno de tus otros proyectos (Cherut, HofShiLab…)' },
        { value: 'other', label: 'Otro motivo' },
      ],
    },
    fr: {
      prompt: "Qu'est-ce qui vous amène ici aujourd'hui ?",
      choices: [
        { value: 'hiring', label: "J'envisage de vous embaucher ou de travailler avec vous" },
        { value: 'learning', label: 'Je veux de l\'aide pour apprendre une langue' },
        { value: 'collab', label: "Je m'intéresse à la Problem Solver Foundation — en savoir plus, m'impliquer, etc." },
        { value: 'projects', label: "Je suis curieux/curieuse à propos d'un de vos autres projets (Cherut, HofShiLab…)" },
        { value: 'other', label: 'Autre chose' },
      ],
    },
    ca: {
      prompt: 'Què et porta aquí avui?',
      choices: [
        { value: 'hiring', label: 'Estic valorant contractar-te o treballar amb tu' },
        { value: 'learning', label: 'Vull ajuda per aprendre un idioma' },
        { value: 'collab', label: 'Tinc interès en la Problem Solver Foundation — ja sigui per conèixer-la, participar-hi, etc.' },
        { value: 'projects', label: 'Tinc curiositat per algun dels teus altres projectes (Cherut, HofShiLab…)' },
        { value: 'other', label: 'Un altre motiu' },
      ],
    },
  },

  // ── hiring branch ─────────────────────────────────────────────────────
  {
    id: 'hiring_project_type',
    type: 'choice',
    showIf: isReason('hiring'),
    prompt: 'What kind of project is it?',
    choices: [
      { value: 'cybersecurity', label: 'Cybersecurity' },
      { value: 'software', label: 'Software development' },
      { value: 'data', label: 'Data & AI / automation' },
      { value: 'rd', label: 'R&D' },
      { value: 'unsure', label: 'Not sure yet' },
    ],
    pt: {
      prompt: 'Que tipo de projeto é?',
      choices: [
        { value: 'cybersecurity', label: 'Cibersegurança' },
        { value: 'software', label: 'Desenvolvimento de software' },
        { value: 'data', label: 'Dados & IA / automação' },
        { value: 'rd', label: 'P&D' },
        { value: 'unsure', label: 'Ainda não sei' },
      ],
    },
    es: {
      prompt: '¿Qué tipo de proyecto es?',
      choices: [
        { value: 'cybersecurity', label: 'Ciberseguridad' },
        { value: 'software', label: 'Desarrollo de software' },
        { value: 'data', label: 'Datos e IA / automatización' },
        { value: 'rd', label: 'I+D' },
        { value: 'unsure', label: 'Todavía no lo sé' },
      ],
    },
    fr: {
      prompt: 'De quel type de projet s\'agit-il ?',
      choices: [
        { value: 'cybersecurity', label: 'Cybersécurité' },
        { value: 'software', label: 'Développement logiciel' },
        { value: 'data', label: 'Données & IA / automatisation' },
        { value: 'rd', label: 'R&D' },
        { value: 'unsure', label: 'Je ne sais pas encore' },
      ],
    },
    ca: {
      prompt: 'Quin tipus de projecte és?',
      choices: [
        { value: 'cybersecurity', label: 'Ciberseguretat' },
        { value: 'software', label: 'Desenvolupament de software' },
        { value: 'data', label: 'Dades i IA / automatització' },
        { value: 'rd', label: 'R+D' },
        { value: 'unsure', label: 'Encara no ho sé' },
      ],
    },
  },
  {
    id: 'hiring_budget',
    type: 'choice',
    showIf: isReason('hiring'),
    prompt: "What's the budget range you're working with?",
    choices: [
      { value: 'under5k', label: 'Under $5k' },
      { value: '5to15k', label: '$5k – $15k' },
      { value: 'over15k', label: '$15k+' },
      { value: 'discuss', label: 'Prefer to discuss on the call' },
    ],
    pt: {
      prompt: 'Qual é a faixa de orçamento?',
      choices: [
        { value: 'under5k', label: 'Até US$5 mil' },
        { value: '5to15k', label: 'US$5 mil – US$15 mil' },
        { value: 'over15k', label: 'Acima de US$15 mil' },
        { value: 'discuss', label: 'Prefiro conversar na call' },
      ],
    },
    es: {
      prompt: '¿Cuál es el rango de presupuesto?',
      choices: [
        { value: 'under5k', label: 'Menos de $5.000' },
        { value: '5to15k', label: '$5.000 – $15.000' },
        { value: 'over15k', label: 'Más de $15.000' },
        { value: 'discuss', label: 'Prefiero hablarlo en la llamada' },
      ],
    },
    fr: {
      prompt: 'Quel est votre budget approximatif ?',
      choices: [
        { value: 'under5k', label: 'Moins de 5 000 $' },
        { value: '5to15k', label: '5 000 $ – 15 000 $' },
        { value: 'over15k', label: 'Plus de 15 000 $' },
        { value: 'discuss', label: "Je préfère en parler pendant l'appel" },
      ],
    },
    ca: {
      prompt: 'Quin és el rang de pressupost?',
      choices: [
        { value: 'under5k', label: 'Menys de 5.000 $' },
        { value: '5to15k', label: '5.000 $ – 15.000 $' },
        { value: 'over15k', label: 'Més de 15.000 $' },
        { value: 'discuss', label: 'Prefereixo parlar-ne a la trucada' },
      ],
    },
  },
  {
    id: 'hiring_details',
    type: 'text',
    showIf: isReason('hiring'),
    prompt: 'Anything else about the project I should know before we talk?',
    placeholder: "Scope, deadline, team size — whatever's useful…",
    pt: {
      prompt: 'Tem mais alguma coisa sobre o projeto que eu deveria saber antes da nossa conversa?',
      placeholder: 'Escopo, prazo, tamanho da equipe — o que for útil…',
    },
    es: {
      prompt: '¿Algo más sobre el proyecto que deba saber antes de hablar?',
      placeholder: 'Alcance, plazo, tamaño del equipo — lo que sea útil…',
    },
    fr: {
      prompt: "Autre chose à savoir sur le projet avant qu'on en parle ?",
      placeholder: "Périmètre, délai, taille de l'équipe — ce qui est utile…",
    },
    ca: {
      prompt: 'Alguna cosa més sobre el projecte que hauria de saber abans de parlar?',
      placeholder: "Abast, termini, mida de l'equip — el que sigui útil…",
    },
  },

  // ── learning (LAF) branch ─────────────────────────────────────────────
  {
    id: 'laf_language',
    type: 'choice',
    showIf: isReason('learning'),
    prompt: 'Which language are you focused on?',
    choices: [
      { value: 'english', label: 'English' },
      { value: 'spanish', label: 'Spanish' },
      { value: 'portuguese', label: 'Portuguese' },
      { value: 'french', label: 'French' },
      { value: 'other', label: 'Another one' },
    ],
    pt: {
      prompt: 'Qual idioma é o seu foco?',
      choices: [
        { value: 'english', label: 'Inglês' },
        { value: 'spanish', label: 'Espanhol' },
        { value: 'portuguese', label: 'Português' },
        { value: 'french', label: 'Francês' },
        { value: 'other', label: 'Outro' },
      ],
    },
    es: {
      prompt: '¿En qué idioma te estás enfocando?',
      choices: [
        { value: 'english', label: 'Inglés' },
        { value: 'spanish', label: 'Español' },
        { value: 'portuguese', label: 'Portugués' },
        { value: 'french', label: 'Francés' },
        { value: 'other', label: 'Otro' },
      ],
    },
    fr: {
      prompt: 'Sur quelle langue vous concentrez-vous ?',
      choices: [
        { value: 'english', label: 'Anglais' },
        { value: 'spanish', label: 'Espagnol' },
        { value: 'portuguese', label: 'Portugais' },
        { value: 'french', label: 'Français' },
        { value: 'other', label: 'Une autre' },
      ],
    },
    ca: {
      prompt: 'En quin idioma et vols centrar?',
      choices: [
        { value: 'english', label: 'Anglès' },
        { value: 'spanish', label: 'Espanyol' },
        { value: 'portuguese', label: 'Portuguès' },
        { value: 'french', label: 'Francès' },
        { value: 'other', label: 'Un altre' },
      ],
    },
  },
  {
    id: 'laf_goal',
    type: 'text',
    showIf: isReason('learning'),
    prompt: "What's your main goal with this language?",
    placeholder: 'e.g. speak confidently at work, travel, pass an exam…',
    note: 'While you wait for our call, you can start today with the free Language Acquisition Formula booklet.',
    noteLinkLabel: 'Get the free booklet →',
    noteLinkHref: '/solutions/hofshilab/language-acquisition-formula',
    pt: {
      prompt: 'Qual é o seu principal objetivo com esse idioma?',
      placeholder: 'ex: falar com confiança no trabalho, viajar, passar numa prova…',
      note: 'Enquanto espera nossa conversa, você já pode começar hoje com o livreto gratuito Language Acquisition Formula.',
      noteLinkLabel: 'Pegar o livreto grátis →',
    },
    es: {
      prompt: '¿Cuál es tu principal objetivo con este idioma?',
      placeholder: 'ej: hablar con confianza en el trabajo, viajar, aprobar un examen…',
      note: 'Mientras esperas nuestra llamada, ya puedes empezar hoy con el folleto gratuito Language Acquisition Formula.',
      noteLinkLabel: 'Obtener el folleto gratis →',
    },
    fr: {
      prompt: 'Quel est votre principal objectif avec cette langue ?',
      placeholder: 'ex. parler avec confiance au travail, voyager, réussir un examen…',
      note: 'En attendant notre appel, vous pouvez déjà commencer aujourd\'hui avec le livret gratuit Language Acquisition Formula.',
      noteLinkLabel: 'Obtenir le livret gratuit →',
    },
    ca: {
      prompt: 'Quin és el teu principal objectiu amb aquest idioma?',
      placeholder: 'ex: parlar amb confiança a la feina, viatjar, aprovar un examen…',
      note: 'Mentre esperes la nostra trucada, ja pots començar avui mateix amb el fullet gratuït Language Acquisition Formula.',
      noteLinkLabel: 'Aconsegueix el fullet gratuït →',
    },
  },

  // ── PSF collaboration branch ──────────────────────────────────────────
  {
    id: 'collab_type',
    type: 'choice',
    showIf: isReason('collab'),
    prompt: 'What are you most interested in?',
    choices: [
      { value: 'learn', label: 'Learning more about the PSF' },
      { value: 'volunteer', label: 'Volunteer or contribute skills' },
      { value: 'partnership', label: 'Partnership for my organization' },
      { value: 'funding', label: 'Funding or sponsorship' },
      { value: 'other', label: 'Something else' },
    ],
    pt: {
      prompt: 'O que mais te interessa?',
      choices: [
        { value: 'learn', label: 'Conhecer mais sobre a PSF' },
        { value: 'volunteer', label: 'Ser voluntário(a) ou contribuir com habilidades' },
        { value: 'partnership', label: 'Parceria para a minha organização' },
        { value: 'funding', label: 'Financiamento ou patrocínio' },
        { value: 'other', label: 'Outro' },
      ],
    },
    es: {
      prompt: '¿Qué es lo que más te interesa?',
      choices: [
        { value: 'learn', label: 'Conocer más sobre la PSF' },
        { value: 'volunteer', label: 'Ser voluntario/a o aportar habilidades' },
        { value: 'partnership', label: 'Alianza para mi organización' },
        { value: 'funding', label: 'Financiamiento o patrocinio' },
        { value: 'other', label: 'Otro' },
      ],
    },
    fr: {
      prompt: "Qu'est-ce qui vous intéresse le plus ?",
      choices: [
        { value: 'learn', label: 'En savoir plus sur la PSF' },
        { value: 'volunteer', label: 'Être bénévole ou apporter des compétences' },
        { value: 'partnership', label: 'Partenariat pour mon organisation' },
        { value: 'funding', label: 'Financement ou parrainage' },
        { value: 'other', label: 'Autre chose' },
      ],
    },
    ca: {
      prompt: "Què és el que més t'interessa?",
      choices: [
        { value: 'learn', label: 'Conèixer més sobre la PSF' },
        { value: 'volunteer', label: "Ser voluntari/ària o aportar habilitats" },
        { value: 'partnership', label: 'Aliança per a la meva organització' },
        { value: 'funding', label: 'Finançament o patrocini' },
        { value: 'other', label: 'Un altre' },
      ],
    },
  },
  {
    id: 'collab_details',
    type: 'text',
    showIf: isReason('collab'),
    prompt: 'Anything specific you\'d like to share or ask?',
    placeholder: "Totally fine to leave this blank if you're just curious…",
    pt: {
      prompt: 'Tem algo específico que você gostaria de compartilhar ou perguntar?',
      placeholder: 'Pode deixar em branco se você só está curioso(a)…',
    },
    es: {
      prompt: '¿Hay algo específico que te gustaría compartir o preguntar?',
      placeholder: 'Está bien dejarlo en blanco si solo tienes curiosidad…',
    },
    fr: {
      prompt: 'Y a-t-il quelque chose de précis que vous aimeriez partager ou demander ?',
      placeholder: 'Pas de souci si vous laissez ceci vide, simple curiosité…',
    },
    ca: {
      prompt: "Hi ha alguna cosa específica que t'agradaria compartir o preguntar?",
      placeholder: 'Pots deixar-ho en blanc si només tens curiositat…',
    },
  },

  // ── other projects branch ──────────────────────────────────────────────
  {
    id: 'projects_which',
    type: 'choice',
    showIf: isReason('projects'),
    prompt: 'Which one caught your eye?',
    choices: [
      { value: 'cherut', label: 'Cherut — the life OS' },
      { value: 'hofshilab', label: 'HofShiLab — the OS in the works' },
      { value: 'other', label: 'Something else on the site' },
    ],
    pt: {
      prompt: 'Qual chamou sua atenção?',
      choices: [
        { value: 'cherut', label: 'Cherut — o sistema operacional de vida' },
        { value: 'hofshilab', label: 'HofShiLab — o sistema que está sendo construído' },
        { value: 'other', label: 'Outra coisa do site' },
      ],
    },
    es: {
      prompt: '¿Cuál te llamó la atención?',
      choices: [
        { value: 'cherut', label: 'Cherut — el sistema operativo de vida' },
        { value: 'hofshilab', label: 'HofShiLab — el sistema en construcción' },
        { value: 'other', label: 'Otra cosa del sitio' },
      ],
    },
    fr: {
      prompt: 'Lequel a attiré votre attention ?',
      choices: [
        { value: 'cherut', label: "Cherut — le système d'exploitation de vie" },
        { value: 'hofshilab', label: 'HofShiLab — le système en construction' },
        { value: 'other', label: 'Autre chose sur le site' },
      ],
    },
    ca: {
      prompt: "Quin et va cridar l'atenció?",
      choices: [
        { value: 'cherut', label: 'Cherut — el sistema operatiu de vida' },
        { value: 'hofshilab', label: "HofShiLab — el sistema que s'està construint" },
        { value: 'other', label: 'Una altra cosa del lloc' },
      ],
    },
  },
  {
    id: 'projects_details_cherut',
    type: 'text',
    showIf: isReasonAnd('projects_which', 'cherut'),
    prompt: "Anything specific you'd like to know or do with it?",
    placeholder: 'Curious to try it, want early access, something else…',
    note: 'Cherut is being built as an app, paired with courses and mentorship on the system itself — the full picture is on its page.',
    noteLinkLabel: 'See Cherut →',
    noteLinkHref: '/solutions/cherut',
    pt: {
      prompt: 'Tem algo específico que você gostaria de saber ou fazer com ele?',
      placeholder: 'Curiosidade para testar, acesso antecipado, outra coisa…',
      note: 'O Cherut está sendo construído como um app, junto com cursos e mentoria sobre o próprio sistema — o panorama completo está na página dele.',
      noteLinkLabel: 'Ver o Cherut →',
    },
    es: {
      prompt: '¿Hay algo específico que te gustaría saber o hacer con él?',
      placeholder: 'Curiosidad por probarlo, acceso anticipado, otra cosa…',
      note: 'Cherut se está construyendo como una app, junto con cursos y mentoría sobre el propio sistema — el panorama completo está en su página.',
      noteLinkLabel: 'Ver Cherut →',
    },
    fr: {
      prompt: 'Y a-t-il quelque chose de précis que vous aimeriez savoir ou faire avec ?',
      placeholder: "Envie de l'essayer, accès anticipé, autre chose…",
      note: "Cherut est en cours de construction sous forme d'application, accompagnée de cours et d'un accompagnement sur le système lui-même — l'ensemble est sur sa page.",
      noteLinkLabel: 'Voir Cherut →',
    },
    ca: {
      prompt: "Hi ha alguna cosa específica que t'agradaria saber o fer-hi?",
      placeholder: 'Curiositat per provar-lo, accés anticipat, una altra cosa…',
      note: "El Cherut s'està construint com una app, junt amb cursos i mentoria sobre el propi sistema — el panorama complet és a la seva pàgina.",
      noteLinkLabel: 'Veure Cherut →',
    },
  },
  {
    id: 'projects_details_hofshilab',
    type: 'text',
    showIf: isReasonAnd('projects_which', 'hofshilab'),
    prompt: "Anything specific you'd like to know or do with it?",
    placeholder: 'Curious to try it, want early access, something else…',
    note: 'HofShiLab is being built as two systems at once — the OS and its Languages app — with more on both on its page.',
    noteLinkLabel: 'See HofShiLab →',
    noteLinkHref: '/solutions/hofshilab',
    pt: {
      prompt: 'Tem algo específico que você gostaria de saber ou fazer com ele?',
      placeholder: 'Curiosidade para testar, acesso antecipado, outra coisa…',
      note: 'O HofShiLab está sendo construído como dois sistemas ao mesmo tempo — o OS e o app de Idiomas — com mais detalhes na página dele.',
      noteLinkLabel: 'Ver o HofShiLab →',
    },
    es: {
      prompt: '¿Hay algo específico que te gustaría saber o hacer con él?',
      placeholder: 'Curiosidad por probarlo, acceso anticipado, otra cosa…',
      note: 'HofShiLab se está construyendo como dos sistemas a la vez — el OS y su app de Idiomas — con más detalles en su página.',
      noteLinkLabel: 'Ver HofShiLab →',
    },
    fr: {
      prompt: 'Y a-t-il quelque chose de précis que vous aimeriez savoir ou faire avec ?',
      placeholder: "Envie de l'essayer, accès anticipé, autre chose…",
      note: "HofShiLab est construit comme deux systèmes à la fois — l'OS et son application Langues — avec plus de détails sur sa page.",
      noteLinkLabel: 'Voir HofShiLab →',
    },
    ca: {
      prompt: "Hi ha alguna cosa específica que t'agradaria saber o fer-hi?",
      placeholder: 'Curiositat per provar-lo, accés anticipat, una altra cosa…',
      note: "El HofShiLab s'està construint com dos sistemes alhora — el OS i la seva app d'Idiomes — amb més detalls a la seva pàgina.",
      noteLinkLabel: 'Veure HofShiLab →',
    },
  },
  {
    id: 'projects_details_other',
    type: 'text',
    showIf: isReasonAnd('projects_which', 'other'),
    prompt: 'Tell me a bit about what caught your interest.',
    placeholder: 'The more context, the better…',
    pt: {
      prompt: 'Me conta um pouco o que chamou sua atenção.',
      placeholder: 'Quanto mais contexto, melhor…',
    },
    es: {
      prompt: 'Cuéntame un poco qué te llamó la atención.',
      placeholder: 'Cuanto más contexto, mejor…',
    },
    fr: {
      prompt: "Dites-m'en un peu plus sur ce qui a retenu votre attention.",
      placeholder: "Plus il y a de contexte, mieux c'est…",
    },
    ca: {
      prompt: "Explica'm una mica què et va cridar l'atenció.",
      placeholder: 'Com més context, millor…',
    },
  },

  // ── catch-all ──────────────────────────────────────────────────────────
  {
    id: 'other_details',
    type: 'text',
    showIf: isReason('other'),
    prompt: "What's on your mind? Tell me a bit about it.",
    placeholder: 'A sentence or two is plenty…',
    pt: {
      prompt: 'O que você tem em mente? Me conta um pouco.',
      placeholder: 'Uma ou duas frases já ajudam…',
    },
    es: {
      prompt: '¿Qué tienes en mente? Cuéntame un poco.',
      placeholder: 'Con una o dos frases alcanza…',
    },
    fr: {
      prompt: "Qu'avez-vous en tête ? Parlez-m'en un peu.",
      placeholder: 'Une ou deux phrases suffisent…',
    },
    ca: {
      prompt: 'Què tens en ment? Explica-m\'ho una mica.',
      placeholder: 'Amb una o dues frases ja n\'hi ha prou…',
    },
  },

  // ── universal closer ───────────────────────────────────────────────────
  {
    id: 'psf_video',
    type: 'video',
    videoUrl: 'https://www.youtube.com/embed/P24KDOH8mNI',
    prompt: 'One more thing — the mission behind all of this',
    pt: {
      prompt: 'Mais uma coisa — a missão por trás de tudo isso',
      videoSummary: 'No vídeo, conto que a missão da Problem Solver Foundation é conectar pessoas além das fronteiras para resolver problemas reais com tecnologia e ciência. O objetivo: impactar um bilhão de vidas até 2035.',
      videoSummaryNote: 'Por enquanto, o vídeo só está disponível em inglês.',
    },
    es: {
      prompt: 'Una cosa más — la misión detrás de todo esto',
      videoSummary: 'En el video, cuento que la misión de la Problem Solver Foundation es conectar personas más allá de las fronteras para resolver problemas reales con tecnología y ciencia. El objetivo: impactar mil millones de vidas para 2035.',
      videoSummaryNote: 'Por ahora, el video solo está disponible en inglés.',
    },
    fr: {
      prompt: 'Encore une chose — la mission derrière tout ça',
      videoSummary: "Dans la vidéo, j'explique que la mission de la Problem Solver Foundation est de connecter des personnes au-delà des frontières pour résoudre de vrais problèmes grâce à la technologie et à la science. L'objectif : impacter un milliard de vies d'ici 2035.",
      videoSummaryNote: "Pour l'instant, la vidéo n'est disponible qu'en anglais.",
    },
    ca: {
      prompt: 'Una cosa més — la missió darrere de tot això',
      videoSummary: "Al vídeo, explico que la missió de la Problem Solver Foundation és connectar persones més enllà de les fronteres per resoldre problemes reals amb tecnologia i ciència. L'objectiu: impactar mil milions de vides per al 2035.",
      videoSummaryNote: 'De moment, el vídeo només està disponible en anglès.',
    },
  },
  {
    id: 'timeline',
    type: 'choice',
    prompt: "What's your timeline?",
    choices: [
      { value: 'now', label: 'Right now / this month' },
      { value: 'quarter', label: 'This quarter' },
      { value: 'exploring', label: 'Just exploring, no timeline yet' },
    ],
    pt: {
      prompt: 'Qual é o seu prazo?',
      choices: [
        { value: 'now', label: 'Agora / este mês' },
        { value: 'quarter', label: 'Neste trimestre' },
        { value: 'exploring', label: 'Só explorando, sem prazo ainda' },
      ],
    },
    es: {
      prompt: '¿Cuál es tu plazo?',
      choices: [
        { value: 'now', label: 'Ahora mismo / este mes' },
        { value: 'quarter', label: 'Este trimestre' },
        { value: 'exploring', label: 'Solo explorando, todavía sin plazo' },
      ],
    },
    fr: {
      prompt: 'Quel est votre délai ?',
      choices: [
        { value: 'now', label: 'Maintenant / ce mois-ci' },
        { value: 'quarter', label: 'Ce trimestre' },
        { value: 'exploring', label: "J'explore seulement, pas encore de délai" },
      ],
    },
    ca: {
      prompt: 'Quin és el teu termini?',
      choices: [
        { value: 'now', label: 'Ara mateix / aquest mes' },
        { value: 'quarter', label: 'Aquest trimestre' },
        { value: 'exploring', label: 'Només explorant, encara sense termini' },
      ],
    },
  },
]
