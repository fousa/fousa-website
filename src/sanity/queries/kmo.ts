/**
 * GROQ query for the KMO sales sheets (`/nl/kmo`).
 *
 * The page copy lives in the repo (`lib/kmo-content.ts`); Sanity only hosts
 * the PDFs that `pnpm kmo:pdf` renders from it and uploads as plain file
 * assets. The site serves them itself under `/kmo/<file>` (see
 * `app/kmo/[file]/route.ts`) so they carry a `noindex` header.
 */
import {defineQuery} from 'next-sanity'

/**
 * The CDN URL of a sales sheet, looked up by filename among the PDFs the
 * sheet script uploaded (`$source` is `KMO_PDF_SOURCE`, stamped on each
 * upload): the newest one wins, so re-rendering replaces a sheet without
 * touching any document. The route only asks for the exact names of the
 * current sheets (`sheetFilenames`), and other uploads never match.
 */
export const KMO_PDF_QUERY = defineQuery(`
  *[
    _type == "sanity.fileAsset" &&
    originalFilename == $file &&
    mimeType == "application/pdf" &&
    source.name == $source
  ] | order(_createdAt desc)[0]{ url }
`)
