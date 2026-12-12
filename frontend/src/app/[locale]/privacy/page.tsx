import type { Metadata } from 'next'
import { buildAlternates } from '@/lib/metadata'

const BASE_URL = 'https://hanielrolemberg.com'
const LAST_UPDATED = '2026-12-10'

interface PrivacyContent {
  metaTitle: string
  metaDescription: string
  eyebrow: string
  title: string
  updated: string
  intro: string
  sections: { heading: string; body: string | string[] }[]
}

const CONTENT: Record<string, PrivacyContent> = {
  en: {
    metaTitle: 'Privacy Policy — Haniel Rolemberg',
    metaDescription: 'What this site collects when you fill out a form, why, where it is stored, and how to ask for it to be changed or deleted.',
    eyebrow: 'Legal',
    title: 'Privacy Policy',
    updated: 'Last updated: December 2026',
    intro:
      "This page explains what information this site collects when you fill out a form, why, where it's stored, and how to ask me to change or delete it. I'm Haniel Rolemberg and I run this site myself — there's no outside team or vendor handling your data beyond the infrastructure listed below.",
    sections: [
      {
        heading: 'What I collect',
        body: [
          'Newsletter signup — name and email.',
          'Contact form — name, email, and a phone number if you choose to leave one.',
          "Language Acquisition Formula booklet — first name, last name, country, and email, plus your explicit consent to be contacted and to have that data stored.",
          'Site access request (for gated pages) — name, email, your location, how you know me, and your LinkedIn.',
          'Landing-page questionnaires — your answers and, if you provide it, your email.',
        ],
      },
      {
        heading: 'Why I collect it',
        body: "Each form exists for one reason: to let me follow up with you, directly, about the specific thing you asked for — a resource, a reply, access to a page, or a spot on a mailing list. I don't buy, sell, or share this data with advertisers or data brokers.",
      },
      {
        heading: 'Where it lives',
        body: 'Everything above is stored in Firebase/Firestore, a Google Cloud database under my own project. Google processes it on my behalf as infrastructure — it never resells it. I\'m the only person with access to the data itself.',
      },
      {
        heading: 'Cookies & analytics',
        body: "When you first visit, I ask whether it's OK to count your visit for my own marketing insight — a simple yes/no choice saved in your browser (not a cookie). Decline and nothing about your visit is ever recorded. Accept and I store the page you viewed, the date, and a one-way, daily-rotating fingerprint that can't be traced back to your IP, name, or email, and can't be linked across different days. No ad pixels, no cross-site tracking, no third-party analytics service.",
      },
      {
        heading: 'Your rights',
        body: "You can ask me, at any time, to see what I have on file for you, correct it, or delete it — no form, just email contact@hanielrolemberg.com and I'll handle it personally, usually within a few days. If you're in the EU/EEA or Brazil, this covers your rights under the GDPR and the LGPD respectively; the same applies if you're elsewhere.",
      },
      {
        heading: 'Retention',
        body: "I keep your data until you ask me to delete it, or until it's clearly no longer useful for the reason you gave it to me.",
      },
      {
        heading: 'Children',
        body: "This site isn't directed at children, and I don't knowingly collect data from anyone under 16.",
      },
      {
        heading: 'Changes',
        body: "If I change how data is handled here, I'll update this page and the date above — there's no separate mailing list for policy updates.",
      },
    ],
  },
  pt: {
    metaTitle: 'Política de Privacidade — Haniel Rolemberg',
    metaDescription: 'O que este site coleta quando você preenche um formulário, por quê, onde fica guardado e como pedir mudança ou exclusão.',
    eyebrow: 'Legal',
    title: 'Política de Privacidade',
    updated: 'Atualizado em: dezembro de 2026',
    intro:
      'Esta página explica quais informações este site coleta quando você preenche um formulário, por quê, onde ficam guardadas e como pedir pra eu mudar ou apagar seus dados. Eu sou o Haniel Rolemberg e cuido deste site sozinho — não tem equipe nem fornecedor terceiro mexendo nos seus dados além da infraestrutura listada abaixo.',
    sections: [
      {
        heading: 'O que eu coleto',
        body: [
          'Newsletter — nome e e-mail.',
          'Formulário de contato — nome, e-mail e telefone, se você quiser deixar um.',
          'Livreto da Language Acquisition Formula — nome, sobrenome, país e e-mail, além do seu consentimento explícito pra ser contatado e pra eu guardar esses dados.',
          'Pedido de acesso ao site (páginas restritas) — nome, e-mail, sua localização, como você me conhece e seu LinkedIn.',
          'Questionários de landing page — suas respostas e, se você informar, seu e-mail.',
        ],
      },
      {
        heading: 'Por que eu coleto',
        body: 'Cada formulário existe por um motivo só: me permitir retornar o contato com você sobre a coisa específica que você pediu — um material, uma resposta, acesso a uma página ou uma vaga na lista de e-mails. Eu não vendo, compro nem compartilho esses dados com anunciantes ou corretoras de dados.',
      },
      {
        heading: 'Onde fica guardado',
        body: 'Tudo isso fica guardado no Firebase/Firestore, banco de dados do Google Cloud dentro do meu próprio projeto. O Google processa isso como infraestrutura, a meu pedido — ele não revende nada. Eu sou a única pessoa com acesso aos dados em si.',
      },
      {
        heading: 'Cookies e analytics',
        body: 'Na sua primeira visita, eu pergunto se posso contar sua visita pra entender melhor meu marketing — uma escolha simples de sim/não salva no seu navegador (não é cookie). Se recusar, nada da sua visita é registrado. Se aceitar, eu guardo a página que você viu, a data e uma impressão digital unidirecional que muda todo dia, sem ligação com seu IP, nome ou e-mail, e que não permite ligar visitas de dias diferentes. Sem pixel de anúncio, sem rastreamento entre sites, sem serviço de analytics de terceiros.',
      },
      {
        heading: 'Seus direitos',
        body: 'Você pode me pedir, a qualquer momento, pra ver o que eu tenho guardado sobre você, corrigir ou apagar — sem formulário, só manda um e-mail pra contact@hanielrolemberg.com que eu resolvo pessoalmente, geralmente em poucos dias. Se você está na União Europeia ou no Brasil, isso cobre seus direitos pelo GDPR e pela LGPD respectivamente; o mesmo vale se você estiver em outro lugar.',
      },
      {
        heading: 'Retenção',
        body: 'Eu guardo seus dados até você pedir pra apagar, ou até ficar claro que não servem mais pro motivo que você me deu eles.',
      },
      {
        heading: 'Crianças',
        body: 'Este site não é direcionado a crianças, e eu não coleto dados de ninguém menor de 16 anos de forma consciente.',
      },
      {
        heading: 'Mudanças',
        body: 'Se eu mudar como os dados são tratados aqui, atualizo esta página e a data acima — não tem lista de e-mail separada pra aviso de mudança de política.',
      },
    ],
  },
  es: {
    metaTitle: 'Política de Privacidad — Haniel Rolemberg',
    metaDescription: 'Qué recoge este sitio cuando completas un formulario, por qué, dónde se guarda y cómo pedir que se cambie o se borre.',
    eyebrow: 'Legal',
    title: 'Política de Privacidad',
    updated: 'Actualizado: diciembre de 2026',
    intro:
      'Esta página explica qué información recoge este sitio cuando completas un formulario, por qué, dónde se guarda y cómo pedirme que la cambie o la borre. Soy Haniel Rolemberg y llevo este sitio yo solo — no hay equipo ni proveedor externo tocando tus datos, más allá de la infraestructura que menciono abajo.',
    sections: [
      {
        heading: 'Qué recojo',
        body: [
          'Boletín — nombre y correo.',
          'Formulario de contacto — nombre, correo y teléfono, si quieres dejarlo.',
          'Folleto de la Language Acquisition Formula — nombre, apellido, país y correo, además de tu consentimiento explícito para que te contacte y para guardar esos datos.',
          'Solicitud de acceso al sitio (páginas restringidas) — nombre, correo, tu ubicación, cómo me conoces y tu LinkedIn.',
          'Cuestionarios de landing page — tus respuestas y, si lo indicas, tu correo.',
        ],
      },
      {
        heading: 'Por qué lo recojo',
        body: 'Cada formulario existe por una sola razón: permitirme responderte sobre lo que pediste específicamente — un material, una respuesta, acceso a una página o un lugar en la lista de correo. No vendo, compro ni comparto estos datos con anunciantes ni corredores de datos.',
      },
      {
        heading: 'Dónde se guarda',
        body: 'Todo esto se guarda en Firebase/Firestore, base de datos de Google Cloud dentro de mi propio proyecto. Google lo procesa como infraestructura, por encargo mío — no lo revende. Soy la única persona con acceso a los datos en sí.',
      },
      {
        heading: 'Cookies y analítica',
        body: 'En tu primera visita, te pregunto si puedo contar tu visita para mi propio análisis de marketing — una simple elección de sí/no guardada en tu navegador (no es una cookie). Si rechazas, no se registra nada de tu visita. Si aceptas, guardo la página que viste, la fecha y una huella unidireccional que cambia cada día, sin relación con tu IP, nombre o correo, y que no permite vincular visitas de distintos días. Sin píxeles publicitarios, sin rastreo entre sitios, sin servicio de analítica de terceros.',
      },
      {
        heading: 'Tus derechos',
        body: 'Puedes pedirme, en cualquier momento, ver qué tengo guardado sobre ti, corregirlo o borrarlo — sin formularios, solo escríbeme a contact@hanielrolemberg.com y lo resuelvo yo mismo, normalmente en pocos días. Si estás en la UE o en Brasil, esto cubre tus derechos bajo el RGPD y la LGPD respectivamente; lo mismo aplica si estás en otro lugar.',
      },
      {
        heading: 'Conservación',
        body: 'Guardo tus datos hasta que me pidas borrarlos, o hasta que quede claro que ya no sirven para lo que me los diste.',
      },
      {
        heading: 'Menores',
        body: 'Este sitio no está dirigido a menores, y no recojo datos de nadie menor de 16 años a sabiendas.',
      },
      {
        heading: 'Cambios',
        body: 'Si cambio cómo se manejan los datos aquí, actualizo esta página y la fecha de arriba — no hay una lista de correo aparte para avisos de cambios de política.',
      },
    ],
  },
  fr: {
    metaTitle: 'Politique de confidentialité — Haniel Rolemberg',
    metaDescription: "Ce que ce site recueille quand vous remplissez un formulaire, pourquoi, où c'est stocké, et comment en demander la modification ou la suppression.",
    eyebrow: 'Légal',
    title: 'Politique de confidentialité',
    updated: 'Mise à jour : décembre 2026',
    intro:
      "Cette page explique quelles informations ce site recueille quand vous remplissez un formulaire, pourquoi, où elles sont stockées, et comment me demander de les modifier ou de les supprimer. Je suis Haniel Rolemberg et je gère ce site seul — il n'y a ni équipe ni prestataire externe qui touche à vos données, en dehors de l'infrastructure listée ci-dessous.",
    sections: [
      {
        heading: 'Ce que je recueille',
        body: [
          'Newsletter — nom et e-mail.',
          "Formulaire de contact — nom, e-mail et téléphone, si vous choisissez d'en laisser un.",
          'Livret de la Language Acquisition Formula — prénom, nom, pays et e-mail, plus votre consentement explicite à être contacté et à ce que ces données soient conservées.',
          "Demande d'accès au site (pages réservées) — nom, e-mail, votre localisation, comment vous me connaissez, et votre LinkedIn.",
          'Questionnaires de landing page — vos réponses et, si vous le précisez, votre e-mail.',
        ],
      },
      {
        heading: 'Pourquoi je les recueille',
        body: "Chaque formulaire existe pour une seule raison : me permettre de vous recontacter, directement, au sujet de ce que vous avez demandé — une ressource, une réponse, l'accès à une page, ou une place sur une liste de diffusion. Je n'achète, ne vends ni ne partage ces données avec des publicitaires ou des courtiers en données.",
      },
      {
        heading: 'Où elles sont stockées',
        body: "Tout ce qui précède est stocké dans Firebase/Firestore, une base de données Google Cloud au sein de mon propre projet. Google la traite pour mon compte, en tant qu'infrastructure — il ne la revend jamais. Je suis la seule personne à avoir accès aux données elles-mêmes.",
      },
      {
        heading: 'Cookies et analyse',
        body: "Lors de votre première visite, je vous demande si je peux comptabiliser votre visite pour mes propres besoins marketing — un simple choix oui/non enregistré dans votre navigateur (pas un cookie). Si vous refusez, rien de votre visite n'est enregistré. Si vous acceptez, je stocke la page consultée, la date et une empreinte à sens unique qui change chaque jour, sans lien avec votre IP, votre nom ou votre e-mail, et qui ne permet pas de relier des visites de jours différents. Pas de pixels publicitaires, pas de suivi inter-sites, pas de service d'analyse tiers.",
      },
      {
        heading: 'Vos droits',
        body: "Vous pouvez me demander, à tout moment, de voir ce que j'ai enregistré à votre sujet, de le corriger ou de le supprimer — sans formulaire, il suffit de m'écrire à contact@hanielrolemberg.com et je m'en occupe personnellement, généralement en quelques jours. Si vous êtes dans l'UE/EEE ou au Brésil, cela couvre vos droits au titre du RGPD et de la LGPD respectivement ; il en va de même ailleurs.",
      },
      {
        heading: 'Conservation',
        body: "Je conserve vos données jusqu'à ce que vous me demandiez de les supprimer, ou jusqu'à ce qu'elles ne servent manifestement plus à la raison pour laquelle vous me les avez données.",
      },
      {
        heading: 'Enfants',
        body: "Ce site ne s'adresse pas aux enfants, et je ne recueille pas sciemment de données venant de personnes de moins de 16 ans.",
      },
      {
        heading: 'Modifications',
        body: 'Si je change la façon dont les données sont traitées ici, je mettrai à jour cette page et la date ci-dessus — il n\'y a pas de liste de diffusion séparée pour les mises à jour de la politique.',
      },
    ],
  },
  ca: {
    metaTitle: 'Política de privacitat — Haniel Rolemberg',
    metaDescription: "Què recull aquest lloc quan omples un formulari, per què, on es guarda i com demanar-ne el canvi o l'esborrat.",
    eyebrow: 'Legal',
    title: 'Política de privacitat',
    updated: 'Actualitzat: desembre de 2026',
    intro:
      "Aquesta pàgina explica quina informació recull aquest lloc quan omples un formulari, per què, on es guarda i com demanar-me que la canviï o l'esborri. Sóc en Haniel Rolemberg i gestiono aquest lloc tot sol — no hi ha cap equip ni proveïdor extern tocant les teves dades, més enllà de la infraestructura que es detalla a sota.",
    sections: [
      {
        heading: 'Què recullo',
        body: [
          'Butlletí — nom i correu.',
          'Formulari de contacte — nom, correu i telèfon, si vols deixar-ne un.',
          "Llibret de la Language Acquisition Formula — nom, cognom, país i correu, més el teu consentiment explícit perquè et contacti i perquè guardi aquestes dades.",
          "Sol·licitud d'accés al lloc (pàgines restringides) — nom, correu, la teva ubicació, com em coneixes i el teu LinkedIn.",
          'Qüestionaris de landing page — les teves respostes i, si ho indiques, el teu correu.',
        ],
      },
      {
        heading: 'Per què ho recullo',
        body: "Cada formulari existeix per un sol motiu: permetre'm respondre't, directament, sobre allò concret que has demanat — un material, una resposta, accés a una pàgina o un lloc a la llista de correu. No venc, compro ni comparteixo aquestes dades amb anunciants ni corredors de dades.",
      },
      {
        heading: 'On es guarda',
        body: "Tot això es guarda a Firebase/Firestore, base de dades de Google Cloud dins del meu propi projecte. Google ho processa com a infraestructura, per encàrrec meu — no ho revèn. Sóc l'única persona amb accés a les dades en si.",
      },
      {
        heading: 'Galetes i analítica',
        body: "A la teva primera visita, et pregunto si puc comptabilitzar la teva visita per al meu propi anàlisi de màrqueting — una simple elecció de sí/no desada al teu navegador (no és una galeta). Si rebutges, no es registra res de la teva visita. Si acceptes, guardo la pàgina que vas veure, la data i una empremta unidireccional que canvia cada dia, sense relació amb la teva IP, nom o correu, i que no permet enllaçar visites de dies diferents. Sense píxels publicitaris, sense seguiment entre llocs, sense servei d'analítica de tercers.",
      },
      {
        heading: 'Els teus drets',
        body: 'Pots demanar-me, en qualsevol moment, veure què tinc guardat sobre tu, corregir-ho o esborrar-ho — sense formularis, només escriu-me a contact@hanielrolemberg.com i ho resolc jo mateix, normalment en pocs dies. Si ets a la UE o al Brasil, això cobreix els teus drets sota el RGPD i la LGPD respectivament; el mateix s\'aplica si ets en un altre lloc.',
      },
      {
        heading: 'Conservació',
        body: "Guardo les teves dades fins que em demanis esborrar-les, o fins que quedi clar que ja no serveixen pel motiu pel qual me les vas donar.",
      },
      {
        heading: 'Menors',
        body: "Aquest lloc no està dirigit a menors, i no recullo dades de ningú menor de 16 anys de manera conscient.",
      },
      {
        heading: 'Canvis',
        body: "Si canvio com es tracten les dades aquí, actualitzaré aquesta pàgina i la data de dalt — no hi ha cap llista de correu separada per avisar de canvis de política.",
      },
    ],
  },
}

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> }
): Promise<Metadata> {
  const { locale } = await params
  const c = CONTENT[locale] ?? CONTENT.en

  return {
    title: c.metaTitle.replace(/ — Haniel Rolemberg$/, ''),
    description: c.metaDescription,
    alternates: buildAlternates(locale, '/privacy'),
    robots: { index: true, follow: true },
    openGraph: {
      title: c.metaTitle,
      description: c.metaDescription,
      url: `${BASE_URL}/${locale}/privacy`,
      type: 'website',
    },
  }
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const c = CONTENT[locale] ?? CONTENT.en

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: c.title,
    description: c.metaDescription,
    url: `${BASE_URL}/${locale}/privacy`,
    dateModified: LAST_UPDATED,
    author: { '@type': 'Person', name: 'Haniel Rolemberg', url: BASE_URL },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <main style={{ paddingTop: '7rem', paddingBottom: '6rem', minHeight: '80svh' }}>
        <div className="max-w-2xl mx-auto px-6">
          <p className="text-[0.6rem] uppercase tracking-[0.22em] mb-4 font-medium" style={{ color: 'var(--accent)' }}>
            {c.eyebrow}
          </p>
          <h1
            className="font-bold leading-tight mb-2"
            style={{
              color: 'var(--white-100)',
              fontSize: 'clamp(2rem, 5vw, 3rem)',
              letterSpacing: '-0.03em',
              fontFamily: 'var(--font-syne)',
            }}
          >
            {c.title}
          </h1>
          <p className="text-xs mb-8" style={{ color: 'var(--white-35)' }}>
            {c.updated}
          </p>

          <p className="text-base leading-relaxed mb-10" style={{ color: 'var(--white-70)' }}>
            {c.intro}
          </p>

          {c.sections.map((s) => (
            <div key={s.heading} className="mb-8">
              <h2
                className="font-bold mb-3"
                style={{ color: 'var(--white-100)', fontSize: '1.05rem', fontFamily: 'var(--font-syne)' }}
              >
                {s.heading}
              </h2>
              {Array.isArray(s.body) ? (
                <ul className="list-disc pl-5 space-y-1.5">
                  {s.body.map((item) => (
                    <li key={item} className="text-sm leading-relaxed" style={{ color: 'var(--white-70)' }}>
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm leading-relaxed" style={{ color: 'var(--white-70)' }}>
                  {s.body}
                </p>
              )}
            </div>
          ))}
        </div>
      </main>
    </>
  )
}
