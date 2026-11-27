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
 * The CDN URL of a sales sheet, looked up by filename: the newest upload
 * wins, so re-rendering replaces a sheet without touching any document. The
 * route only asks for names the PDF script produces (`isSheetFilename`), so
 * it can't be used to reach other assets.
 */
export const KMO_PDF_QUERY = defineQuery(`
  *[_type == "sanity.fileAsset" && originalFilename == $file] | order(_createdAt desc)[0]{ url }
`)
