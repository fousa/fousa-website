/**
 * KMO page Open Graph card: the preview a prospect sees when the /nl/kmo
 * link is pasted into a mail or chat. Montage of three featured screenshots
 * with the page's eyebrow, short search title and description
 * (`lib/kmo-content.ts`).
 */
import {OgCard} from '@/og/OgCard'
import {ogResponse, ogSize} from '@/og/respond'
import {getFeaturedShots} from '@/lib/og-shots'
import {KMO} from '@/lib/kmo-content'

export const runtime = 'nodejs'
export const size = ogSize
export const contentType = 'image/png'
export const alt = 'Software op maat voor KMO’s — fousa.be'

export default async function Image() {
  const shots = await getFeaturedShots(3)

  return ogResponse(
    <OgCard
      eyebrow={KMO.eyebrow}
      title={KMO.metaTitle}
      deck={KMO.description}
      domain="fousa.be"
      shots={shots}
    />,
  )
}
