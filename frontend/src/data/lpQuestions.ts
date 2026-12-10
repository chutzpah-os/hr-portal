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

export const LP_QUESTIONS: LpQuestion[] = [
  {
    id: 'reason',
    type: 'choice',
    prompt: 'What brings you here today?',
    choices: [
      { value: 'hiring', label: "I'm exploring hiring you or working together" },
      { value: 'learning', label: 'I want help learning a language' },
      { value: 'collab', label: 'I have a partnership idea for the Problem Solver Foundation' },
      { value: 'other', label: 'Something else' },
    ],
    pt: {
      prompt: 'O que te trouxe até aqui hoje?',
      choices: [
        { value: 'hiring', label: 'Estou avaliando contratar ou trabalhar com você' },
        { value: 'learning', label: 'Quero ajuda para aprender um idioma' },
        { value: 'collab', label: 'Tenho uma ideia de parceria para a Problem Solver Foundation' },
        { value: 'other', label: 'Outro motivo' },
      ],
    },
    es: {
      prompt: '¿Qué te trae por aquí hoy?',
      choices: [
        { value: 'hiring', label: 'Estoy evaluando contratarte o trabajar contigo' },
        { value: 'learning', label: 'Quiero ayuda para aprender un idioma' },
        { value: 'collab', label: 'Tengo una idea de alianza para la Problem Solver Foundation' },
        { value: 'other', label: 'Otro motivo' },
      ],
    },
    fr: {
      prompt: "Qu'est-ce qui vous amène ici aujourd'hui ?",
      choices: [
        { value: 'hiring', label: "J'envisage de vous embaucher ou de travailler avec vous" },
        { value: 'learning', label: 'Je veux de l\'aide pour apprendre une langue' },
        { value: 'collab', label: "J'ai une idée de partenariat pour la Problem Solver Foundation" },
        { value: 'other', label: 'Autre chose' },
      ],
    },
    ca: {
      prompt: 'Què et porta aquí avui?',
      choices: [
        { value: 'hiring', label: 'Estic valorant contractar-te o treballar amb tu' },
        { value: 'learning', label: 'Vull ajuda per aprendre un idioma' },
        { value: 'collab', label: 'Tinc una idea d\'aliança per a la Problem Solver Foundation' },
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
    prompt: 'What kind of collaboration did you have in mind?',
    choices: [
      { value: 'volunteer', label: 'Volunteer or contribute skills' },
      { value: 'partnership', label: 'Partnership for my organization' },
      { value: 'funding', label: 'Funding or sponsorship' },
      { value: 'other', label: 'Something else' },
    ],
    pt: {
      prompt: 'Que tipo de colaboração você tem em mente?',
      choices: [
        { value: 'volunteer', label: 'Ser voluntário(a) ou contribuir com habilidades' },
        { value: 'partnership', label: 'Parceria para a minha organização' },
        { value: 'funding', label: 'Financiamento ou patrocínio' },
        { value: 'other', label: 'Outro' },
      ],
    },
    es: {
      prompt: '¿Qué tipo de colaboración tienes en mente?',
      choices: [
        { value: 'volunteer', label: 'Ser voluntario/a o aportar habilidades' },
        { value: 'partnership', label: 'Alianza para mi organización' },
        { value: 'funding', label: 'Financiamiento o patrocinio' },
        { value: 'other', label: 'Otro' },
      ],
    },
    fr: {
      prompt: 'Quel type de collaboration avez-vous en tête ?',
      choices: [
        { value: 'volunteer', label: 'Être bénévole ou apporter des compétences' },
        { value: 'partnership', label: 'Partenariat pour mon organisation' },
        { value: 'funding', label: 'Financement ou parrainage' },
        { value: 'other', label: 'Autre chose' },
      ],
    },
    ca: {
      prompt: 'Quin tipus de col·laboració tens en ment?',
      choices: [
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
    prompt: 'Tell me a bit about what you have in mind.',
    placeholder: 'The more context, the better…',
    pt: {
      prompt: 'Me conta um pouco mais sobre o que você tem em mente.',
      placeholder: 'Quanto mais contexto, melhor…',
    },
    es: {
      prompt: 'Cuéntame un poco más sobre lo que tienes en mente.',
      placeholder: 'Cuanto más contexto, mejor…',
    },
    fr: {
      prompt: 'Parlez-moi un peu de ce que vous avez en tête.',
      placeholder: 'Plus il y a de contexte, mieux c\'est…',
    },
    ca: {
      prompt: 'Explica\'m una mica més què tens en ment.',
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
    pt: { prompt: 'Mais uma coisa — a missão por trás de tudo isso' },
    es: { prompt: 'Una cosa más — la misión detrás de todo esto' },
    fr: { prompt: 'Encore une chose — la mission derrière tout ça' },
    ca: { prompt: 'Una cosa més — la missió darrere de tot això' },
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
