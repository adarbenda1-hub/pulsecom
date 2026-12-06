import { useEffect, useState } from 'react'
import StoryCard from '../StoryCard'
import { backgroundUrl } from '../../lib/backgrounds'
import { displayName } from '../../lib/display'
import type { Dashboard } from '../../lib/dashboard'
import { formatDate } from '../../lib/display'

type Item = Dashboard['gallery'][number]

const THUMB_W = 135
const THUMB_H = 240
const CARD_W = 270

function cardProps(item: Item) {
  const { member, workout, template, showName, background } = item
  return {
    template,
    title: workout.title,
    metricLabel: workout.metricLabel,
    metricValue: workout.metricValue,
    name: showName ? `${member.firstName} ${member.lastInitial}׳` : member.nickname,
    date: formatDate(workout.date),
    bgImage: template === 'area' ? backgroundUrl(background) : undefined,
  }
}

/** שורה אופקית של הסטוריז האחרונים שששותפו. כל ממוזערת היא כרטיס הסטורי האמיתי, מוקטן */
export default function StoryGallery({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<Item | null>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (items.length === 0) return <p className="text-[15px] text-chalk-dim">עוד אין סטוריז ששותפו.</p>

  return (
    <>
      <div className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-4" role="list" aria-label="סטוריז ששותפו לאחרונה">
        {items.map((item) => (
          <div key={item.share.id} role="listitem" className="shrink-0 snap-start">
            <button
              type="button"
              onClick={() => setOpen(item)}
              className="group flex flex-col gap-2 text-right"
              aria-label={`פתיחת סטורי של ${displayName(item.member)}, ${item.workout.title}`}
            >
              <span className="block overflow-hidden" style={{ width: THUMB_W, height: THUMB_H }}>
                <span
                  className="block transition-transform duration-150 ease-out group-hover:scale-[1.03]"
                  style={{ width: CARD_W, transform: `scale(${THUMB_W / CARD_W})`, transformOrigin: 'top right' }}
                >
                  <StoryCard {...cardProps(item)} width={CARD_W} />
                </span>
              </span>
              <span className="text-[12px] text-chalk-dim">{displayName(item.member)}</span>
            </button>
          </div>
        ))}
      </div>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="סטורי בגודל מלא"
          className="fixed inset-0 z-50 flex items-center justify-center bg-bg/90 p-6"
          onClick={() => setOpen(null)}
        >
          <div className="flex flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
            <StoryCard {...cardProps(open)} width={320} />
            <button type="button" onClick={() => setOpen(null)} className="min-h-[44px] px-4 text-[15px] text-chalk-dim hover:text-chalk">
              סגירה
            </button>
          </div>
        </div>
      )}
    </>
  )
}
