/**
 * KMO page at /nl/kmo: software packages for small businesses. Indexed and
 * in the sitemap, but not in the nav; its JSON-LD describes the packages as
 * a Service with one Offer each.
 *
 * Hero with a package overview, the packages (each with its pain points and
 * sales-sheet PDF), recent work with a link to the full log (plus a client
 * quote once there is one), how an engagement runs, why work with me, a
 * short FAQ and the dark contact panel, whose main link opens the booking
 * agenda with email and phone as the alternatives. All copy lives in
 * `lib/kmo-content.ts`; the section labels stay here. The sales-sheet PDFs
 * are hosted in Sanity (see `app/kmo/[file]/route.ts`). Dutch only: the
 * English path redirects here.
 */
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { isLocale } from "@/i18n/config";
import { AvailabilityBadge } from "@/components/about/AvailabilityBadge";
import { OutboundLink } from "@/components/layout/OutboundLink";
import { DeviceMock } from "@/components/kmo/DeviceMock";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildKmoServiceJsonLd } from "@/lib/json-ld";
import {
  ALL_SHEETS_FILENAME,
  KMO_PATH,
  KMO_URL,
  formatEuro,
  formatPriceRange,
  packageAnchor,
  packageNumber,
  sheetFilename,
  sheetHref,
  telHref,
} from "@/lib/kmo";
import { KMO as page } from "@/lib/kmo-content";

/**
 * Section label. `text-muted` rather than the site's usual `text-faint`:
 * these are the page's h2s, so they need AA contrast in both themes.
 */
const EYEBROW = "font-mono text-[11px] font-semibold uppercase tracking-[0.09em] text-muted";
/** Small mono label inside a card ("Herken je dit?"). */
const LABEL = "font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-muted";
/** Label/value row, as in a package's feature list. */
const ROW =
  "grid grid-cols-[88px_minmax(0,1fr)] items-baseline gap-3 border-b border-line py-2 min-[380px]:grid-cols-[104px_minmax(0,1fr)]";
/** Display-type text link with the coral arrow. */
const ARROW_LINK =
  "inline-flex min-h-11 items-center font-display text-[14px] font-semibold text-ink transition-colors hover:text-text";
/** The contact panel's main link: the booking agenda, or the email without one. */
const PANEL_LINK =
  "inline-flex min-h-11 max-w-full items-center font-display text-[22px] font-bold tracking-[-0.02em] text-panel-text [overflow-wrap:anywhere] min-[380px]:text-[24px] md:text-[32px]";
/** The project log on the homepage, where "Bekijk al mijn projecten" lands. */
const PORTFOLIO_ANCHOR = "#work";
const ARROW = (
  <span aria-hidden className="text-accent">
    &nbsp;→
  </span>
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  // The English URL only redirects to the Dutch page.
  if (locale !== "nl") return {};

  // The heading is a full sentence; search results get the short title.
  const title = page.metaTitle;
  const description = page.description;

  return {
    title,
    description,
    // Dutch only, so a canonical without hreflang alternates.
    alternates: { canonical: KMO_URL },
    openGraph: {
      title,
      description,
      url: KMO_URL,
      siteName: "fousa.be",
      locale: "nl_BE",
      type: "website",
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

/** The email with its last dot in coral, as in the About contact panel. */
function accentedEmail(email: string) {
  const lastDot = email.lastIndexOf(".");
  if (lastDot < 0) return email;
  return (
    <>
      {email.slice(0, lastDot)}
      <span className="text-accent">.</span>
      {email.slice(lastDot + 1)}
    </>
  );
}

/** A site path goes through `<Link>`, anything else is an outbound link. */
function ReasonLink({ href, label, locale }: { href: string; label: string; locale: string }) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={ARROW_LINK}>
        {label}
        {ARROW}
      </Link>
    );
  }
  return (
    <OutboundLink kind="live" href={href} locale={locale} className={ARROW_LINK}>
      {label}
      {ARROW}
    </OutboundLink>
  );
}

export default async function KmoPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // There is no English version; the footer's language switch lands here too.
  if (locale !== "nl") redirect(`/nl${KMO_PATH}`);

  const packages = page.packages.map((p, i) => ({
    ...p,
    anchor: packageAnchor(i),
    number: packageNumber(i),
    pdfFile: sheetFilename(i, p.shortName),
  }));
  const { projects, quote, steps, reasons, faq, email, phone } = page;
  const cta = page.contactTitle;
  const booking = page.bookingUrl?.trim() || null;
  const jsonLd = buildKmoServiceJsonLd({
    name: page.metaTitle,
    description: page.description,
    url: KMO_URL,
    providerName: page.signature,
    packages,
  });

  return (
    <main id="main">
      <JsonLd data={jsonLd} />
      {/* Hero + package overview */}
      <section
        aria-labelledby="kmo-title"
        className="flex flex-wrap items-end gap-x-16 gap-y-10 px-5 pt-10 pb-12 md:gap-y-12 md:px-11 md:pt-16 md:pb-16"
      >
        <div className="min-w-0 max-w-[760px] flex-[999_1_520px]">
          {page.eyebrow && <p className={EYEBROW}>{page.eyebrow}</p>}
          <h1
            id="kmo-title"
            className="mt-4 text-balance font-display text-[34px] font-bold leading-[1.05] tracking-[-0.035em] text-ink [overflow-wrap:anywhere] min-[380px]:text-[40px] sm:text-[52px] sm:leading-none md:text-[56px]"
          >
            {page.title}
            <span className="text-accent">.</span>
          </h1>
          {page.intro && (
            <p className="mt-[18px] max-w-[560px] text-pretty text-[16px] leading-[1.6] text-text">
              {page.intro}
            </p>
          )}
          <div className="mt-5 flex flex-col font-display text-[15px] font-semibold text-ink sm:flex-row sm:gap-x-7">
            {booking ? (
              <OutboundLink kind="booking" href={booking} locale={locale} className="inline-flex min-h-11 items-center">
                {cta}
                {ARROW}
              </OutboundLink>
            ) : (
              <a href="#verkenning" className="inline-flex min-h-11 items-center">
                {cta}
                {ARROW}
              </a>
            )}
            {packages.length > 0 && (
              <a href="#pakketten" className="inline-flex min-h-11 items-center">
                Bekijk de pakketten
                {ARROW}
              </a>
            )}
          </div>
          {/* Says what the booking link opens, so it only shows with one. */}
          {booking && page.ctaNote && (
            <p className="mt-1 font-mono text-[12px] leading-[1.5] text-muted">{page.ctaNote}</p>
          )}
        </div>

        {packages.length > 0 && (
          <nav aria-label="Overzicht van de pakketten" className="w-full min-w-0 max-w-[560px] flex-[1_1_380px]">
            <div
              aria-hidden
              className="flex justify-between gap-4 border-b border-line pb-2 font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-muted"
            >
              <span>Pakket</span>
              <span>Bouw vanaf</span>
            </div>
            <ul role="list">
              {packages.map((p) => (
                <li key={p.anchor}>
                  <a
                    href={`#${p.anchor}`}
                    className="grid min-h-11 grid-cols-[28px_minmax(0,1fr)_auto] items-baseline gap-3 border-b border-line py-3.5 text-ink transition-colors hover:bg-hover md:grid-cols-[32px_minmax(0,1fr)_auto]"
                  >
                    <span aria-hidden className="font-mono text-[12px] text-muted">{p.number}</span>
                    <span className="font-display text-[16px] font-semibold leading-[1.3]">{p.name}</span>
                    <span className="font-mono text-[13px] text-text">
                      <span className="sr-only">vanaf </span>
                      {formatEuro(p.priceFrom)}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            {page.overviewNote && (
              <p className="mt-3 font-mono text-[12px] leading-[1.5] text-muted">{page.overviewNote}</p>
            )}
          </nav>
        )}
      </section>

      {/* Packages */}
      {packages.length > 0 && (
        <section
          id="pakketten"
          aria-labelledby="pakketten-title"
          className="scroll-mt-20 border-t border-line px-5 py-10 md:px-11"
        >
          <h2 id="pakketten-title" className={EYEBROW}>Pakketten</h2>
          {page.packagesNote && (
            <p className="mt-3 max-w-[560px] text-pretty text-[15px] leading-[1.55] text-text">{page.packagesNote}</p>
          )}
          <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {packages.map((p) => {
              const features = p.features.filter((f) => !f.sheetOnly);
              return (
                <article
                  key={p.anchor}
                  id={p.anchor}
                  aria-labelledby={`${p.anchor}-title`}
                  className="flex min-w-0 scroll-mt-20 flex-col"
                >
                  <DeviceMock kind={p.mock} />
                  <p aria-hidden className="mt-5 font-mono text-[12px] text-muted">{p.number}</p>
                  <h3
                    id={`${p.anchor}-title`}
                    className="mt-1.5 font-display text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink"
                  >
                    {p.name}
                  </h3>
                  {p.summary && <p className="mt-2 text-[15px] leading-[1.55] text-text">{p.summary}</p>}
                  {p.audience && (
                    <p className="mt-2.5 font-mono text-[12px] leading-[1.5] text-muted">{p.audience}</p>
                  )}
                  {p.painPoints.length > 0 && (
                    <div className="mt-5">
                      <p className={LABEL}>Herken je dit?</p>
                      <ul role="list" className="mt-2 flex flex-col gap-1.5">
                        {p.painPoints.map((point, i) => (
                          <li key={`${i}-${point}`} className="flex gap-2.5 text-[14px] leading-[1.5] text-text">
                            <span aria-hidden className="mt-[0.6em] size-[5px] shrink-0 rounded-full bg-faint" />
                            {point}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {features.length > 0 && (
                    <dl className="mt-5 border-t border-line">
                      {features.map((f) => (
                        <div key={f.name} className={ROW}>
                          <dt className="font-display text-[14px] font-semibold text-ink [overflow-wrap:anywhere]">
                            {f.name}
                          </dt>
                          <dd className="text-[14px] leading-[1.45] text-text">{f.detail}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <div className="mt-auto flex flex-col gap-2 pt-5">
                    <p className="flex flex-col gap-1">
                      <span className="font-display text-[24px] font-bold tracking-[-0.02em] text-ink">
                        <span className="sr-only">Bouw: </span>
                        {formatPriceRange(p.priceFrom, p.priceTo)}
                      </span>
                      {p.maintenanceFrom != null && (
                        <span className="text-[13px] leading-[1.5] text-muted">
                          Onderhoud en hosting vanaf {formatEuro(p.maintenanceFrom)} per maand · excl. btw
                        </span>
                      )}
                    </p>
                    <OutboundLink
                      kind="pdf"
                      href={sheetHref(p.pdfFile)}
                      locale={locale}
                      download
                      className={ARROW_LINK}
                    >
                      {/* One span: flex would trim the spaces around the sr-only part. */}
                      <span>
                        Download het verkoopblad<span className="sr-only"> van {p.name}</span> (PDF)
                      </span>
                      {ARROW}
                    </OutboundLink>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Recent work, styled like the package cards, then the way to the full log */}
      {(projects.length > 0 || quote) && (
        <section aria-labelledby="recent-title" className="border-t border-line px-5 py-10 md:px-11">
          <h2 id="recent-title" className={EYEBROW}>Wat ik recent bouwde</h2>
          {projects.length > 0 && (
            <>
              <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                {projects.map((p, i) => (
                  <article key={p.name} aria-labelledby={`project-${i + 1}`} className="flex min-w-0 flex-col">
                    <p aria-hidden className="font-mono text-[12px] text-muted">{packageNumber(i)}</p>
                    <h3
                      id={`project-${i + 1}`}
                      className="mt-1.5 font-display text-[22px] font-semibold leading-[1.25] tracking-[-0.02em] text-ink"
                    >
                      {p.name}
                    </h3>
                    {p.kind && <p className="mt-2 font-mono text-[12px] leading-[1.5] text-muted">{p.kind}</p>}
                    <p className="mt-2.5 text-[15px] leading-[1.55] text-text">{p.body}</p>
                    {/* Bottom-aligned across a row, like the package prices. */}
                    <div className="mt-auto pt-5">
                      <div className="border-t border-line pt-3">
                        <p className={LABEL}>Voor jouw zaak</p>
                        <p className="mt-1.5 text-[14px] leading-[1.5] text-ink">{p.kmoLink}</p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <p className="mt-8">
                <Link href={`/nl${PORTFOLIO_ANCHOR}`} className={ARROW_LINK}>
                  Bekijk al mijn projecten
                  {ARROW}
                </Link>
              </p>
            </>
          )}
          {/* Client quote: its Studio field is hidden for now, so this stays empty
              until the field is switched back on and filled in. */}
          {quote && (
            <figure className={projects.length > 0 ? "mt-10 border-t border-line pt-8" : "mt-6"}>
              <blockquote className="max-w-[760px] text-pretty font-display text-[22px] font-semibold leading-[1.35] tracking-[-0.015em] text-ink md:text-[26px]">
                <p>
                  <span aria-hidden className="text-accent">“</span>
                  {quote.text}
                  <span aria-hidden className="text-accent">”</span>
                </p>
              </blockquote>
              <figcaption className="mt-3 font-mono text-[12px] leading-[1.5] text-muted">
                {[quote.name, [quote.role, quote.company].filter(Boolean).join(", ")].filter(Boolean).join(" · ")}
              </figcaption>
            </figure>
          )}
        </section>
      )}

      {/* How it works */}
      {steps.length > 0 && (
        <section aria-labelledby="werkwijze-title" className="border-t border-line px-5 py-10 md:px-11">
          <h2 id="werkwijze-title" className={EYEBROW}>Werkwijze</h2>
          <ol role="list" className="mt-6 grid gap-6 sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title} className="border-t border-line pt-3.5">
                <p aria-hidden className="flex items-center gap-[7px] font-mono text-[12px] text-muted">
                  {i === 0 && <span className="size-[7px] rounded-full bg-accent" />}
                  {packageNumber(i)}
                </p>
                <h3 className="mt-1.5 font-display text-[17px] font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-text">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {/* Why work with me */}
      {reasons.length > 0 && (
        <section aria-labelledby="waarom-title" className="border-t border-line px-5 py-10 md:px-11">
          <h2 id="waarom-title" className={EYEBROW}>Waarom met mij</h2>
          <div className="mt-6 grid gap-7 md:grid-cols-3 md:gap-8">
            {reasons.map((reason) => (
              <div key={reason.title}>
                <h3 className="font-display text-[16px] font-semibold text-ink">{reason.title}</h3>
                <p className="mt-1.5 max-w-[400px] text-[14px] leading-[1.6] text-text">{reason.body}</p>
                {reason.linkLabel && reason.linkHref && (
                  <ReasonLink href={reason.linkHref} label={reason.linkLabel} locale={locale} />
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ */}
      {faq.length > 0 && (
        <section aria-labelledby="vragen-title" className="border-t border-line px-5 py-10 md:px-11">
          <h2 id="vragen-title" className={EYEBROW}>Vragen</h2>
          <dl className="mt-4 border-b border-line">
            {faq.map((item) => (
              <div
                key={item.question}
                className="grid gap-1.5 border-t border-line py-[18px] md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-8"
              >
                <dt className="font-display text-[16px] font-semibold text-ink">{item.question}</dt>
                <dd className="max-w-[680px] text-[15px] leading-[1.6] text-text">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Contact panel — the one filled block, as on the About page */}
      <section
        id="verkenning"
        aria-labelledby="verkenning-title"
        className="scroll-mt-20 bg-panel px-5 py-14 md:px-11"
      >
        {page.contactBadge && <AvailabilityBadge status="available" message={page.contactBadge} />}
        <h2
          id="verkenning-title"
          className="mt-4 font-display text-[30px] font-bold leading-[1.1] tracking-[-0.02em] text-panel-text md:text-[40px]"
        >
          {cta}
          <span className="text-accent">.</span>
        </h2>
        {page.contactBody && (
          <p className="mt-3 max-w-[560px] text-[16px] leading-[1.6] text-panel-muted">{page.contactBody}</p>
        )}
        {/* The booking link is the big one when set; email and phone follow as the alternatives. */}
        {booking ? (
          <OutboundLink
            kind="booking"
            href={booking}
            locale={locale}
            className={`mt-6 ${PANEL_LINK}`}
          >
            {/* One span, so the arrow wraps with the last word. */}
            <span>
              Kies een moment in mijn agenda
              {ARROW}
            </span>
          </OutboundLink>
        ) : (
          email && (
            <OutboundLink kind="email" href={`mailto:${email}`} locale={locale} className={`mt-6 ${PANEL_LINK}`}>
              {accentedEmail(email)}
            </OutboundLink>
          )
        )}
        {booking && (email || phone) && <p className="mt-5 text-sm text-panel-muted">Liever mailen of bellen?</p>}
        <div
          className={`${booking && (email || phone) ? "mt-1" : "mt-4"} flex flex-col text-sm text-panel-muted sm:flex-row sm:flex-wrap sm:gap-x-6`}
        >
          {booking && email && (
            <OutboundLink
              kind="email"
              href={`mailto:${email}`}
              locale={locale}
              className="inline-flex min-h-11 items-center font-medium text-panel-text [overflow-wrap:anywhere]"
            >
              {email}
            </OutboundLink>
          )}
          {phone && (
            <OutboundLink
              kind="phone"
              href={telHref(phone)}
              locale={locale}
              className={
                booking
                  ? "inline-flex min-h-11 items-center font-medium text-panel-text"
                  : "inline-flex min-h-11 items-center transition-colors hover:text-panel-text"
              }
            >
              <span>
                <span className="sr-only">Bel </span>
                {phone}
              </span>
            </OutboundLink>
          )}
          <OutboundLink
            kind="pdf"
            href={sheetHref(ALL_SHEETS_FILENAME)}
            locale={locale}
            download
            className="inline-flex min-h-11 items-center transition-colors hover:text-panel-text"
          >
            Download alle verkoopbladen (PDF)
          </OutboundLink>
        </div>
      </section>
    </main>
  );
}
