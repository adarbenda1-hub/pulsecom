import { useEffect, useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import { CalendarCheck, Dumbbell, UserRound } from 'lucide-react'
import { Button, Card, Corners, Field, WarnStripe } from '../components/ui'
import studio from '../config/studio.json'
import { displayName } from '../lib/display'
import { addLead, addVisit, getState } from '../lib/store'

const PHONE = /^0\d{1,2}-?\d{3}-?\d{4}$/

/**
 * שלוש הנקודות בעמוד הן תוכן דמו (placeholder) ולא מדיניות אמיתית של הסטודיו.
 * לפני שימוש אמיתי צריך לאשר אותן מול הבעלים.
 */
const POINTS = [
  { icon: Dumbbell, text: 'אימון ניסיון עם מאמן, בלי התחייבות' },
  { icon: UserRound, text: 'קבוצות קטנות, בכל הרמות' },
  { icon: CalendarCheck, text: 'בוחרים מועד שמתאים לכם השבוע' },
]

export default function ReferralLanding() {
  const { code } = useParams()
  const state = getState()
  const referrer = state.members.find((m) => m.code === code)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  // כל פתיחה של הקישור נרשמת ככניסה, כדי שהמשפך בלוח המאמן יהיה אמיתי
  useEffect(() => {
    if (referrer) addVisit(referrer.id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code])

  if (!referrer) {
    return (
      <p className="text-chalk-dim">
        הקישור לא תקין או שפג תוקפו.
      </p>
    )
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (name.trim().length < 2) return setError('נא להזין שם מלא')
    if (!PHONE.test(phone.trim())) return setError('נא להזין מספר טלפון תקין, למשל 050-555-0101')
    addLead(referrer!.id, name.trim(), phone.trim())
    setDone(true)
  }

  if (done) {
    return (
      <div className="mx-auto flex max-w-md flex-col gap-6">
        <WarnStripe className="h-2" />
        <Corners className="flex flex-col gap-4 px-6 py-10">
          <h1 className="font-title text-[56px] leading-[0.95] text-chalk">נתראה באימון</h1>
          <p className="text-[16px] text-chalk-dim">
            נציג מ-{studio.name} יחזור אליך בקרוב לתיאום אימון הניסיון.
          </p>
        </Corners>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-8">
      <WarnStripe className="h-2" />

      <div className="flex flex-col gap-3">
        <span className="font-title text-[26px] text-chalk-dim">{studio.name} · {studio.city}</span>
        <h1 className="font-title text-[52px] leading-[0.95] text-chalk">
          {displayName(referrer)} מזמין/ה אותך לאימון ניסיון
        </h1>
      </div>

      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {POINTS.map(({ icon: Icon, text }) => (
          <li key={text} className="flex min-h-[52px] items-center gap-4 py-3 text-[16px] text-chalk">
            <Icon size={22} strokeWidth={2} className="shrink-0 text-chalk-dim" aria-hidden />
            {text}
          </li>
        ))}
      </ul>

      <Card className="flex flex-col gap-6">
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
          <Field
            label="שם מלא"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
          <Field
            label="טלפון"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            autoComplete="tel"
          />
          {error && (
            <p role="alert" className="text-sm text-accent-text">
              {error}
            </p>
          )}
          <Button type="submit" block>
            שמרו לי מקום
          </Button>
        </form>
      </Card>
    </div>
  )
}
