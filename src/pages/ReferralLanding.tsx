import { useState, type FormEvent } from 'react'
import { useParams } from 'react-router-dom'
import { displayName } from '../lib/display'
import { addLead, getState } from '../lib/store'

const PHONE = /^0\d{1,2}-?\d{3}-?\d{4}$/

export default function ReferralLanding() {
  const { code } = useParams()
  const state = getState()
  const referrer = state.members.find((m) => m.code === code)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  if (!referrer) {
    return <p className="text-white/70">הקישור לא תקין או שפג תוקפו.</p>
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
      <div className="mx-auto flex max-w-md flex-col gap-4 text-center">
        <h1 className="text-4xl font-extrabold">קיבלנו, תודה!</h1>
        <p className="text-white/70">
          נציג מ-BOX 7 יחזור אליך בקרוב לתיאום אימון הניסיון.
        </p>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-md flex-col gap-8">
      <div>
        <p className="text-sm text-white/50">BOX 7 · תל אביב</p>
        <h1 className="mt-2 text-4xl font-extrabold leading-tight">
          {displayName(referrer)} מתאמן/ת כאן ומזמין/ה אותך לאימון ניסיון
        </h1>
      </div>

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        <label className="flex flex-col gap-2">
          <span className="text-sm text-white/70">שם מלא</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            className="rounded-2xl bg-white/[0.07] px-4 py-4 text-lg"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm text-white/70">טלפון</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            autoComplete="tel"
            className="rounded-2xl bg-white/[0.07] px-4 py-4 text-lg"
          />
        </label>
        {error && (
          <p role="alert" className="text-sm text-red-300">
            {error}
          </p>
        )}
        <button type="submit" className="rounded-full bg-[var(--accent)] py-4 text-lg font-bold text-black">
          אני רוצה לנסות
        </button>
      </form>
    </div>
  )
}
