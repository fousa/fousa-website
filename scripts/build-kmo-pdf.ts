/**
 * Render the KMO sales sheets from the page copy in the repo
 * (`src/lib/kmo-content.ts`) and upload them to Sanity as file assets: one
 * PDF per package plus one combined file, stamped with `KMO_PDF_SOURCE`.
 * The site serves the newest such upload of each filename under
 * `/kmo/<file>` (see `app/kmo/[file]/route.ts`).
 *
 * Run with:  pnpm kmo:pdf
 * Dry run:   pnpm kmo:pdf:dry   (renders into a temp folder, uploads nothing)
 *
 * Re-run after changing anything that appears on a sheet. Runs through
 * `sanity exec --with-user-token` (CLI login, `pnpm sanity login`), like
 * cv:upload.
 *
 * Each sheet carries its own @page rule (A4, no margins), so Chrome only
 * needs to skip its header/footer. Fonts load from Google Fonts, so run it
 * online. Override the browser with CHROME=/path/to/chrome when not on macOS.
 */
import {execFileSync} from 'node:child_process'
import {existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join, resolve} from 'node:path'
import {getCliClient} from 'sanity/cli'
import {ALL_SHEETS_FILENAME, KMO_PDF_SOURCE, sheetFilename} from '../src/lib/kmo'
import {KMO, type KmoPackage} from '../src/lib/kmo-content'
import {renderAllSheets, renderSheet, type SheetPackage} from '../src/lib/kmo-sheet'

const ROOT = process.cwd()
const CHROME =
  process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const dryRun = process.argv.includes('--dry-run')
const client = getCliClient({apiVersion: '2024-12-01', useCdn: false})

function toSheetPackage(p: KmoPackage): SheetPackage {
  return {
    name: p.name,
    shortName: p.shortName,
    headline: p.sheetHeadline,
    intro: p.sheetIntro,
    painPoints: p.painPoints,
    features: p.features.map(({name, detail}) => ({name, detail})),
    points: p.points,
    priceFrom: p.priceFrom,
    priceTo: p.priceTo,
    maintenanceFrom: p.maintenanceFrom,
    ownershipNote: p.ownershipNote,
    steps: p.stepTitles,
    stepNotes: p.stepNotes,
    cta: p.cta,
    mock: p.mock,
    mockHtml: readFileSync(resolve(ROOT, `kmo/mocks/${p.mock}.html`), 'utf8'),
  }
}

function printToPdf(htmlPath: string, pdfPath: string) {
  const args = [
    '--headless=new',
    '--disable-gpu',
    '--no-pdf-header-footer',
    // Give the Google Fonts a moment to arrive before printing.
    '--virtual-time-budget=5000',
    `--print-to-pdf=${pdfPath}`,
    `file://${htmlPath}`,
  ]
  // Chrome refuses to sandbox as root (CI containers).
  if (process.getuid?.() === 0) args.unshift('--no-sandbox')
  execFileSync(CHROME, args, {stdio: 'ignore'})
}

async function buildKmoPdfs() {
  if (!existsSync(CHROME)) {
    throw new Error(`Chrome not found at: ${CHROME} (set CHROME=/path/to/chrome)`)
  }
  const packages = KMO.packages.map(toSheetPackage)
  const common = {
    steps: KMO.steps.map((s) => s.title),
    cta: KMO.contactTitle,
    signature: KMO.signature,
    email: KMO.email,
    phone: KMO.phone || null,
  }

  const out = mkdtempSync(join(tmpdir(), 'kmo-pdf-'))
  const rendered: {file: string; path: string}[] = []
  try {
    packages.forEach((pkg, i) => {
      const file = sheetFilename(i, pkg.shortName)
      const html = join(out, `${file}.html`)
      writeFileSync(html, renderSheet(pkg, i, packages.length, common))
      printToPdf(html, join(out, file))
      rendered.push({file, path: join(out, file)})
      console.log(`Rendered ${file}`)
    })
    const allHtml = join(out, `${ALL_SHEETS_FILENAME}.html`)
    writeFileSync(allHtml, renderAllSheets(KMO.metaTitle, packages, common))
    printToPdf(allHtml, join(out, ALL_SHEETS_FILENAME))
    rendered.push({file: ALL_SHEETS_FILENAME, path: join(out, ALL_SHEETS_FILENAME)})
    console.log(`Rendered ${ALL_SHEETS_FILENAME} (all ${packages.length} sheets)`)
    console.log(`Contact on the sheets: ${common.email}${common.phone ? ` · ${common.phone}` : ' (no phone)'}`)

    if (dryRun) {
      console.log(`\nDry run — nothing uploaded. PDFs and HTML are in ${out}`)
      return
    }

    for (const r of rendered) {
      await client.assets.upload('file', readFileSync(r.path), {
        filename: r.file,
        contentType: 'application/pdf',
        // The PDF route only serves uploads with this source (KMO_PDF_QUERY).
        source: {name: KMO_PDF_SOURCE, id: r.file},
      })
    }
    console.log(
      `\nUploaded ${rendered.length} PDFs. /kmo/<file> serves the newest upload of each name; ` +
        'its cache can take up to an hour to pick them up.',
    )
    rmSync(out, {recursive: true, force: true})
  } catch (err) {
    console.error(`Work files kept in ${out}`)
    throw err
  }
}

buildKmoPdfs().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
