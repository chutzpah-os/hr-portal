import type { MetadataRoute } from 'next'

const BASE_URL = 'https://hanielrolemberg.com'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/*?wpr_templates=', '/lp', '/admin'],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  }
}
