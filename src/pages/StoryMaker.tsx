import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import StoryCard, { renderStoryPng, TEMPLATES, type Template } from '../components/StoryCard'
import { getTheme } from '../lib/themes'
import { CURRENT_MEMBER_ID, displayName, formatDate, referralUrl } from '../lib/display'
import { addShare, getState } from '../lib/store'

export default function StoryMaker() {
  const { workoutId } = useParams()
  const state = getState()
  const workout = state.workouts.find((w) => w.id === workoutId)
  const me = state.members.find((m) => m.id === CURRENT_MEMBER_ID)!
  const [template, setTemplate] = useState<Template>('theme')
  const [bgImage, setBgImage] = useState<string | undefined>()
  const [showName, setShowName] = useState(me.showFullName)
  const [message, setMessage] = useState<string | null>(null)

  const name = useMemo(
    () => (showName ? `${me.firstName} ${me.lastInitial}׳` : me.nickname),
    [showName, me],
  )

  if (!workout) {
    return (
      <p className="text-muted">
        האימון לא נמצא. <Link className="underline" to="/member">חזרה למסך האימון</Link>
      </p>
    )
  }

  const data = {
    template,
    themeId: getTheme(),
    title: workout.title,
    metricLabel: workout.metricLabel,
    metricValue: workout.metricValue,
    name,
    date: formatDate(workout.date),
    bgImage,
  }

  function onPickImage(file: File | undefined) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setBgImage(reader.result as string)
    reader.readAsDataURL(file)
  }

  async function download() {
    const blob = await renderStoryPng(data)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pulsecom-${workout!.id}.png`
    a.click()
    URL.revokeObjectURL(url)
    addShare(me.id, workout!.id)
    setMessage('התמונה ירדה, והשיתוף נרשם.')
  }

  async function copyLink() {
    await navigator.clipboard.writeText(referralUrl(me.code))
    addShare(me.id, workout!.id)
    setMessage('קישור ההפניה האישי הועתק, והשיתוף נרשם.')
  }

  return (
    <div className="grid gap-10 md:grid-cols-[auto_1fr]">
      <div className="flex justify-center">
        <StoryCard {...data} />
      </div>

      <div className="flex max-w-md flex-col gap-7">
        <div>
          <h1 className="text-4xl font-extrabold leading-tight">צור סטורי</h1>
          <p className="mt-2 text-muted">בחר עיצוב, ואם תרצה, תמונת רקע מהאימון.</p>
        </div>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-sm text-muted">עיצוב</legend>
          <div className="flex gap-2">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-pressed={template === t.id}
                onClick={() => setTemplate(t.id)}
                className={`flex-1 rounded-full py-3 font-bold ${
                  template === t.id ? 'bg-[var(--accent)] text-on-accent' : 'bg-surface-2 text-muted'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </fieldset>

        <label className="flex flex-col gap-2 text-sm text-muted">
          תמונת רקע (לא חובה)
          <input
            type="file"
            accept="image/*"
            onChange={(e) => onPickImage(e.target.files?.[0])}
            className="text-muted"
          />
        </label>

        <label className="flex items-center gap-3 rounded-2xl bg-surface p-4">
          <input
            type="checkbox"
            checked={showName}
            onChange={(e) => setShowName(e.target.checked)}
            className="h-5 w-5 accent-[var(--accent)]"
          />
          <span>
            הצג את השם המלא שלי. בלי הסימון יופיע רק הכינוי <strong>{displayName({ ...me, showFullName: false })}</strong>
          </span>
        </label>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={download}
            className="rounded-full bg-[var(--accent)] py-4 text-lg font-bold text-on-accent"
          >
            הורד כתמונה
          </button>
          <button
            type="button"
            onClick={copyLink}
            className="rounded-full border border-line-strong py-4 text-lg font-bold"
          >
            העתק קישור הפניה אישי
          </button>
          {message && (
            <p role="status" className="text-sm text-[var(--accent)]">
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
