import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Button, buttonClass, Card } from '../components/ui'
import StoryCard, { renderStoryPng, TEMPLATES, type Template } from '../components/StoryCard'
import studio from '../config/studio.json'
import { CURRENT_MEMBER_ID, formatDate, referralUrl } from '../lib/display'
import { addShare, getState } from '../lib/store'
import { BACKGROUNDS, backgroundUrl, type BackgroundId } from '../lib/backgrounds'

export default function StoryMaker() {
  const { workoutId } = useParams()
  const state = getState()
  const workout = state.workouts.find((w) => w.id === workoutId)
  const me = state.members.find((m) => m.id === CURRENT_MEMBER_ID)!
  const [template, setTemplate] = useState<Template>('board')
  const [bgImage, setBgImage] = useState<string | undefined>()
  const [bgId, setBgId] = useState<BackgroundId | 'upload' | undefined>()
  const [showName, setShowName] = useState(me.showFullName)
  const [message, setMessage] = useState<string | null>(null)

  if (!workout) {
    return (
      <p className="text-chalk-dim">
        האימון לא נמצא. <Link className="underline" to="/member">חזרה למסך האימון</Link>
      </p>
    )
  }

  const name = showName ? `${me.firstName} ${me.lastInitial}׳` : me.nickname
  const data = {
    template,
    title: workout.title,
    metricLabel: workout.metricLabel,
    metricValue: workout.metricValue,
    name,
    date: formatDate(workout.date),
    bgImage,
  }
  const shareText = `סיימתי אימון ב-${studio.name}. בואו איתי: ${referralUrl(me.code)}`
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`

  function onPickImage(file: File | undefined) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      setBgImage(reader.result as string)
      setBgId('upload')
    }
    reader.readAsDataURL(file)
  }

  async function download() {
    const blob = await renderStoryPng(data)
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `pulsecom-${workout!.id}-${template}.png`
    a.click()
    URL.revokeObjectURL(url)
    addShare(me.id, workout!.id, { template, showName, background: bgId })
    setMessage('התמונה ירדה, והשיתוף נרשם.')
  }

  async function copyLink() {
    await navigator.clipboard.writeText(referralUrl(me.code))
    addShare(me.id, workout!.id, { template, showName, background: bgId })
    setMessage('הקישור הועתק, והשיתוף נרשם.')
  }

  return (
    <div className="grid gap-10 md:grid-cols-[auto_1fr]">
      <div className="flex justify-center">
        <StoryCard {...data} />
      </div>

      <div className="flex max-w-md flex-col gap-7">
        <div className="flex flex-col gap-2">
          <h1 className="font-title text-[52px] text-chalk">צור סטורי</h1>
          <p className="text-chalk-dim">בחרי תבנית, ואם תרצי, תמונת רקע מהאימון.</p>
        </div>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-[13px] text-chalk-dim">תבנית</legend>
          <div role="radiogroup" className="grid grid-cols-3 gap-2">
            {TEMPLATES.map((t) => {
              const selected = template === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setTemplate(t.id)}
                  className={`min-h-[52px] rounded-[2px] text-[15px] font-medium hover:bg-surface-2 ${
                    selected ? 'border-2 border-accent text-chalk' : 'border border-line text-chalk-dim'
                  }`}
                >
                  {t.label}
                </button>
              )
            })}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3">
          <legend className="mb-2 text-[13px] text-chalk-dim">רקע לתבנית שטח</legend>
          <div role="radiogroup" className="grid grid-cols-4 gap-2">
            {BACKGROUNDS.map((b) => {
              const selected = bgId === b.id
              return (
                <button
                  key={b.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    setBgId(b.id)
                    setBgImage(backgroundUrl(b.id))
                  }}
                  className={`min-h-[52px] rounded-[2px] text-[13px] hover:bg-surface-2 ${
                    selected ? 'border-2 border-accent text-chalk' : 'border border-line text-chalk-dim'
                  }`}
                >
                  {b.label}
                </button>
              )
            })}
          </div>
        </fieldset>

        <label className="flex flex-col gap-2 text-[13px] text-chalk-dim">
          או תמונה משלך (לא חובה)
          <input type="file" accept="image/*" onChange={(e) => onPickImage(e.target.files?.[0])} className="text-chalk" />
        </label>

        <label className="flex min-h-[52px] items-center gap-3 border-b border-line">
          <input
            type="checkbox"
            checked={showName}
            onChange={(e) => setShowName(e.target.checked)}
            className="h-5 w-5 accent-[var(--accent)]"
          />
          <span className="text-[15px]">
            הצג את השם המלא שלי. בלי הסימון יופיע רק הכינוי <strong>{me.nickname}</strong>
          </span>
        </label>

        <div className="flex flex-col gap-3">
          <Button block onClick={download}>
            הורדה
          </Button>
          <a href={whatsappUrl} target="_blank" rel="noreferrer" onClick={() => addShare(me.id, workout.id, { template, showName, background: bgId })} className={buttonClass('secondary', true)}>
            שתפי בוואטסאפ
          </a>
          <Button variant="secondary" block onClick={copyLink}>
            העתק קישור
          </Button>
          {message && (
            <Card className="text-sm text-chalk" >
              <p role="status">{message}</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
