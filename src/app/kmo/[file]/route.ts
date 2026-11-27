/**
 * `/kmo/<file>.pdf` — the KMO sales sheets, served from fousa.be instead of
 * the Sanity CDN so they keep a stable URL and carry `X-Robots-Tag: noindex`:
 * they repeat the /nl/kmo page, which is the one search engines should list.
 *
 * Only the exact filenames of the current sheets are accepted, and only PDFs
 * the sheet script uploaded resolve (the newest wins, see KMO_PDF_QUERY), so
 * this is not an open proxy onto the Sanity asset store. Responses are cached for an hour,
 * so a freshly uploaded sheet can take that long to show up.
 */
import {fetchSanity} from '@/sanity/fetch'
import {KMO_PDF_QUERY} from '@/sanity/queries/kmo'
import type {KMO_PDF_QUERY_RESULT} from '@/sanity.types'
import {KMO_PDF_SOURCE, sheetFilenames} from '@/lib/kmo'
import {KMO} from '@/lib/kmo-content'

const NOINDEX = 'noindex, nofollow'

const FILES = new Set(sheetFilenames(KMO.packages.map((p) => p.shortName)))

export async function GET(_req: Request, {params}: {params: Promise<{file: string}>}) {
  const {file} = await params
  const notFound = () =>
    new Response('Not found', {status: 404, headers: {'X-Robots-Tag': NOINDEX}})

  if (!FILES.has(file)) return notFound()

  const url = (await fetchSanity<KMO_PDF_QUERY_RESULT>(KMO_PDF_QUERY, {file, source: KMO_PDF_SOURCE}))?.url
  if (!url) return notFound()

  const upstream = await fetch(url, {next: {revalidate: 3600}})
  if (!upstream.ok || !upstream.body) return notFound()

  return new Response(upstream.body, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${file}"`,
      'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
      'X-Robots-Tag': NOINDEX,
    },
  })
}
