import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import createMiddleware from 'next-intl/middleware'
import { routing } from './i18n/routing'
import { PRODUCTS } from './data/solutions'
import { CHALLENGES } from './data/challenges'
import { ADMIN_SESSION_COOKIE, verifySessionCookieValue } from './lib/adminSession'

const intlMiddleware = createMiddleware(routing)

const PRODUCT_SLUGS = new Set(PRODUCTS.map((p) => p.id))
const CHALLENGE_SLUGS = new Set(CHALLENGES.map((c) => c.id))

const TOP_LEVEL_ROUTES = new Set([
  'about',
  'portfolio',
  'blog',
  'press',
  'writing',
  'researches',
  'solutions',
  'challenges',
  'contact',
  'privacy',
])

const LP_SUBDOMAIN = 'lp.hanielrolemberg.com'

export default async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const hostname = request.headers.get('host') || ''

  // lp.hanielrolemberg.com/* -> /lp (internal path), any subpath collapses to /lp.
  // Same Vercel project/deployment as the main domain — see plan doc for the
  // Vercel/DNS setup this depends on. A leading locale segment (e.g. /en,
  // /pt) is preserved as ?locale= so the flow still picks it up — it would
  // otherwise be silently dropped by the pathname rewrite below.
  if (hostname === LP_SUBDOMAIN || hostname.startsWith(`${LP_SUBDOMAIN}:`)) {
    if (pathname.startsWith('/_next') || pathname.includes('.')) {
      return NextResponse.next()
    }
    const rawSegments = pathname.split('/').filter(Boolean)
    const firstSegment = rawSegments[0]?.toLowerCase()
    const isLocaleSegment = !!firstSegment && routing.locales.includes(firstSegment as (typeof routing.locales)[number])

    // Normalize case first (e.g. /EN -> /en) with a real redirect, same as
    // every other route on the main domain — otherwise the address bar keeps
    // showing whatever case the visitor typed indefinitely.
    if (isLocaleSegment && rawSegments[0] !== firstSegment) {
      const redirectUrl = request.nextUrl.clone()
      redirectUrl.pathname = `/${firstSegment}${rawSegments.length > 1 ? `/${rawSegments.slice(1).join('/')}` : ''}`
      return NextResponse.redirect(redirectUrl, { status: 308 })
    }

    const url = request.nextUrl.clone()
    const params = new URLSearchParams(search)
    if (
      firstSegment &&
      !params.has('locale') &&
      routing.locales.includes(firstSegment as (typeof routing.locales)[number])
    ) {
      params.set('locale', firstSegment)
    }
    url.pathname = '/lp'
    url.search = params.toString() ? `?${params.toString()}` : ''
    return NextResponse.rewrite(url)
  }

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next()
  }

  // /lp is exclusively reached via the lp.hanielrolemberg.com rewrite above.
  // Only bypass that on localhost, for local testing without DNS set up;
  // anywhere else (including the main production domain) it doesn't exist.
  if (pathname === '/lp') {
    const isLocalhost = hostname.startsWith('localhost') || hostname.startsWith('127.0.0.1')
    if (isLocalhost) return NextResponse.next()
    return NextResponse.redirect(new URL('/', request.url), { status: 302 })
  }

  // /shalom-chutzpah is the internal admin area (deliberately named not to advertise
  // itself) and is never locale-prefixed. It's exempt from the lowercase
  // normalization below — some of its dynamic ids (e.g. YouTube video ids
  // used as Home-video ids) are case-sensitive, and force-lowercasing them
  // broke "Edit" links (404: the lowercased id no longer matched the
  // original). Still strip a trailing slash. Gate everything except the
  // login page itself behind a valid signed session cookie (see
  // lib/adminSession.ts); login/mutation routes re-verify server-side too.
  if (pathname === '/shalom-chutzpah' || pathname.startsWith('/shalom-chutzpah/')) {
    const withoutSlash = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname
    if (withoutSlash !== pathname) {
      const url = request.nextUrl.clone()
      url.pathname = withoutSlash
      url.search = search
      return NextResponse.redirect(url, { status: 308 })
    }
    if (withoutSlash === '/shalom-chutzpah/login') return NextResponse.next()
    const cookie = request.cookies.get(ADMIN_SESSION_COOKIE)?.value
    const valid = await verifySessionCookieValue(cookie)
    if (!valid) {
      return NextResponse.redirect(new URL('/shalom-chutzpah/login', request.url))
    }
    return NextResponse.next()
  }

  // Normalize: lowercase + strip trailing slash
  const lower = pathname.toLowerCase()
  const sanitized = lower.length > 1 && lower.endsWith('/') ? lower.slice(0, -1) : lower

  if (sanitized !== pathname) {
    const url = request.nextUrl.clone()
    url.pathname = sanitized
    url.search = search
    return NextResponse.redirect(url, { status: 308 })
  }

  // Strip locale prefix before validating route structure.
  // localePrefix: 'always' means every locale (including the default 'en')
  // is served under its own prefix — add new locales to routing.ts only.
  const segments = sanitized.split('/').filter(Boolean)
  const isLocaleSegment = routing.locales.includes(segments[0] as (typeof routing.locales)[number])
  const routeSegments = isLocaleSegment ? segments.slice(1) : segments
  const localePrefix = isLocaleSegment ? `/${segments[0]}` : ''

  if (routeSegments.length > 0) {
    const [first, second] = routeSegments

    // Unknown top-level route → home
    if (!TOP_LEVEL_ROUTES.has(first)) {
      return NextResponse.redirect(new URL(`${localePrefix}/`, request.url), { status: 302 })
    }

    // One specific route is allowed a 3rd level: the HofShiLab LAF lead-capture page.
    const isLafDownloadPage =
      first === 'solutions' && routeSegments[1] === 'hofshilab' && routeSegments[2] === 'language-acquisition-formula'

    // No route goes deeper than 2 levels (except the exception above)
    if (routeSegments.length > 2 && !isLafDownloadPage) {
      return NextResponse.redirect(new URL(`${localePrefix}/${first}`, request.url), { status: 302 })
    }

    // /solutions/[slug] — validate against known products
    if (first === 'solutions' && second !== undefined && !PRODUCT_SLUGS.has(second)) {
      return NextResponse.redirect(new URL(`${localePrefix}/solutions`, request.url), { status: 302 })
    }

    // /challenges/[slug] — validate against known challenges
    if (first === 'challenges' && second !== undefined && !CHALLENGE_SLUGS.has(second)) {
      return NextResponse.redirect(new URL(`${localePrefix}/challenges`, request.url), { status: 302 })
    }

    // /blog/[slug] → let through — validated at page level via Firestore
  }

  return intlMiddleware(request)
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
