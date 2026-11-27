/**
 * Next.js config: Sanity CDN image host, the whitelisted image qualities, and
 * a `noindex` header for the KMO sales-sheet PDFs.
 */
import type {NextConfig} from 'next'

/**
 * The sales sheets repeat the /nl/kmo page, so only the page is indexed. The
 * PDF route sets this header itself; the rule here also covers its 404s.
 */
const NOINDEX = [{key: 'X-Robots-Tag', value: 'noindex, nofollow'}]

const config: NextConfig = {
  async headers() {
    return [
      {source: '/kmo/:path*', headers: NOINDEX},
    ]
  },
  images: {
    remotePatterns: [{protocol: 'https', hostname: 'cdn.sanity.io'}],
    // 90 keeps the small log-row screenshot previews crisp (fine UI text softens
    // at the default 75); Next 16 requires every quality used to be whitelisted.
    qualities: [75, 90],
  },
}

export default config
