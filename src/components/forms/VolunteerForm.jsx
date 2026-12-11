import { useState } from 'react'
import { Field, Chips, Select, inp, useFormFlow, Honeypot, Done, Closed, Consent, Submit, ErrBox } from './shared.jsx'

const ROLES = [['teaching', 'Teaching'], ['listening', 'Listening support'], ['events', 'Events'], ['creative', 'Creative'], ['tech', 'Tech']]
// Extra questions depend on the role chosen. Answers are stored in role_details.
const EXTRA = {
  teaching: [['subjects', 'Subjects you can teach', 'text'], ['level', 'Preferred level', ['Primary (1-5)', 'Middle (6-8)', 'Secondary (9-12)', 'Spoken English and life skills']], ['mode', 'Mode', ['In person', 'Online', 'Either']]],
  listening: [['background', 'Your background', ['Student', 'Peer supporter', 'Counsellor', 'Psychologist', 'Other']], ['languages', 'Languages you speak', 'text'], ['prior_training', 'Any prior listening or counselling training?', ['Yes', 'No']]],
  events: [['skills', 'Skills (logistics, outreach, fundraising…)', 'text'], ['can_travel', 'Can you travel to communities?', ['Yes', 'Sometimes', 'No']]],
  creative: [['skills', 'Skills (design, photography, writing, video…)', 'text'], ['portfolio', 'Portfolio link (optional)', 'text']],
  tech: [['skills', 'Skills (web, data, IT support…)', 'text'], ['portfolio', 'GitHub or portfolio link (optional)', 'text']],
}
// Edit these points to match your real expectations of volunteers.
const EXPECTATIONS = [
  'You can give a few hours regularly, not just once.',
  'You will attend a short training before your first session.',
  'You will keep every child’s and participant’s story confidential.',
  'You can be reached on the phone number you share. We will call or WhatsApp you to confirm.',
]

function Gate({ onContinue }) {
  const [ok, setOk] = useState(false)
  return (
    <div className="space-y-5">
      <div>
        <h3 className="font-serif text-2xl">Before you apply</h3>
        <p className="text-muted text-sm mt-2 leading-relaxed">Volunteering with us means showing up for children and people going through a hard time. Our team gives real time to every application, so please apply only if you are serious.</p>
      </div>
      <ul className="space-y-2.5">
        {EXPECTATIONS.map((t) => (<li key={t} className="flex gap-3 text-sm"><span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-evergreen shrink-0" />{t}</li>))}
      </ul>
      <Consent checked={ok} onChange={setOk} text="I have read this and I am serious about volunteering." />
      <button type="button" disabled={!ok} onClick={onContinue} className="w-full h-12 rounded-full bg-plum text-paper font-semibold hover:bg-ink transition-colors disabled:opacity-40">Continue to the form</button>
      <p className="text-center text-sm text-muted">Just curious? <a href="/resources" className="text-plum font-semibold underline underline-offset-4">Read our articles</a> instead.</p>
    </div>
  )
}

export default function VolunteerForm() {
  const f = useFormFlow('volunteer')
  const [ready, setReady] = useState(false)
  const [d, setD] = useState({}), [role, setRole] = useState(''), [details, setDetails] = useState({}), [consent, setConsent] = useState(false)
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value })
  if (f.done) return <Done text="We have received your application. Our team will review it, and once it is confirmed you will get an email from us. We will also contact you on the number you shared, by WhatsApp or call." />
  if (!f.status.open) return <Closed message={f.status.message} />
  if (!ready) return <Gate onContinue={() => setReady(true)} />
  const submit = (e) => {
    e.preventDefault()
    if (!role) return f.setErr('Please choose how you would like to help.')
    f.send({ ...d, role_interest: role, role_details: details, consent, commitment: true, website: e.target.website.value })
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div><h3 className="font-serif text-2xl">Volunteer with us</h3><p className="text-muted text-sm mt-1">Tell us a little about you. No experience is needed, we train every volunteer.</p></div>
      <Field label="How would you like to help?"><Chips label="Role" options={ROLES} value={role} onChange={(r) => { setRole(r); setDetails({}) }} /></Field>
      {role === 'listening' && <p className="text-xs text-muted rounded-xl bg-sand p-3">Listening volunteers offer a caring ear, not therapy. You will complete training before your first circle.</p>}
      {(EXTRA[role] || []).map(([k, l, t]) => (
        <Field key={k} label={l}>{Array.isArray(t) ? <Select options={t} value={details[k] || ''} onChange={(e) => setDetails({ ...details, [k]: e.target.value })} /> : <input className={inp} value={details[k] || ''} onChange={(e) => setDetails({ ...details, [k]: e.target.value })} />}</Field>
      ))}
      <Field label="Full name"><input required className={inp} autoComplete="name" onChange={set('full_name')} /></Field>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Email"><input required type="email" className={inp} autoComplete="email" onChange={set('email')} /></Field>
        <Field label="Phone / WhatsApp" hint="We will call or WhatsApp this number."><input required type="tel" className={inp} autoComplete="tel" onChange={set('phone')} /></Field>
        <Field label="City"><input className={inp} autoComplete="address-level2" onChange={set('city')} /></Field>
        <Field label="Age group"><Select options={['18-24', '25-34', '35-50', '51+']} onChange={set('age_group')} /></Field>
        <Field label="When are you free?"><Select options={['Weekday evenings', 'Weekends', 'Flexible', 'One-time events only']} onChange={set('availability')} /></Field>
        <Field label="Hours per week"><Select options={['1-2', '3-5', '6+']} onChange={set('hours_per_week')} /></Field>
      </div>
      <Field label="Why would you like to volunteer?"><textarea className={`${inp} h-24 py-3`} maxLength={1000} onChange={set('motivation')} /></Field>
      <Honeypot />
      <Consent checked={consent} onChange={setConsent} text="I agree that Project Step By Step may contact me about volunteering. I am 18 or older." />
      <ErrBox msg={f.err} />
      <Submit busy={f.busy}>Send my application</Submit>
    </form>
  )
}
