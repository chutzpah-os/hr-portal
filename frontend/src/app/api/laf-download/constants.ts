// The actual booklet served on successful signup, one PDF per locale.
export const LAF_DOWNLOAD_PATHS: Record<string, string> = {
  en: '/downloads/language-acquisition-formula-en.pdf',
  pt: '/downloads/language-acquisition-formula-pt.pdf',
  es: '/downloads/language-acquisition-formula-es.pdf',
  fr: '/downloads/language-acquisition-formula-fr.pdf',
  ca: '/downloads/language-acquisition-formula-ca.pdf',
}

export const DEFAULT_LAF_DOWNLOAD_PATH = LAF_DOWNLOAD_PATHS.en
