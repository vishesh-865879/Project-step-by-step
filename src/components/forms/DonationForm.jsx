import { useState } from 'react'
import { Field, Chips, Select, inp, useFormFlow, Honeypot, Done, Closed, Consent, Submit, ErrBox } from './shared.jsx'

const TYPES = [['individual', 'Individual'], ['corporate', 'Company (CSR)'], ['trust', 'Trust or foundation']]
const AMOUNTS = ['500', '1000', '2500', '5000']
export default function DonationForm() {
  const f = useFormFlow('donation')
  const [d, setD] = useState({}), [type, setType] = useState('individual'), [freq, setFreq] = useState('one_time'), [amount, setAmount] = useState('1000')
  const [wants80g, setW] = useState(false), [consent, setConsent] = useState(false)
  const set = (k) => (e) => setD({ ...d, [k]: e.target.value })
  if (f.done) return <Done text="We have noted your pledge. Our team will contact you with secure payment details. Nothing has been charged." />
  if (!f.status.open) return <Closed message={f.status.message} />
  const org = type !== 'individual'
  const submit = (e) => {
    e.preventDefault()
    f.send({ ...d, donor_type: type, frequency: freq, amount: Number(amount), wants_80g: wants80g, consent, website: e.target.website.value })
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div><h3 className="font-serif text-2xl">Support our work</h3><p className="text-muted text-sm mt-1">Pledge your support and we will send secure payment details. No payment is taken on this page.</p></div>
      <Field label="I am donating as"><Chips label="Donor type" options={TYPES} value={type} onChange={setType} /></Field>
      <Field label="Giving"><Chips label="Frequency" options={[['one_time', 'One time'], ['monthly', 'Monthly']]} value={freq} onChange={setFreq} /></Field>
      <Field label="Amount (₹)">
        <div className="flex flex-wrap gap-2 mb-2">{AMOUNTS.map((a) => <button type="button" key={a} aria-pressed={amount === a} onClick={() => setAmount(a)} className={`h-10 px-4 rounded-full border text-sm font-semibold ${amount === a ? 'bg-plum border-plum text-paper' : 'bg-paper border-line'}`}>₹{Number(a).toLocaleString('en-IN')}</button>)}</div>
        <input required type="number" min="1" inputMode="numeric" className={inp} value={amount} onChange={(e) => setAmount(e.target.value)} />
      </Field>
      <Field label="Where should it go?"><Select options={['Where it is needed most', 'Education', 'Mental health']} onChange={set('purpose')} /></Field>
      {org && (<div className="grid sm:grid-cols-2 gap-4"><Field label={type === 'corporate' ? 'Company name' : 'Organisation name'}><input required className={inp} onChange={set('org_name')} /></Field><Field label="Your designation"><input className={inp} onChange={set('designation')} /></Field></div>)}
      <Field label={org ? 'Contact person' : 'Full name'}><input required className={inp} autoComplete="name" onChange={set('full_name')} /></Field>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Email"><input required type="email" className={inp} autoComplete="email" onChange={set('email')} /></Field>
        <Field label="Phone / WhatsApp"><input required type="tel" className={inp} autoComplete="tel" onChange={set('phone')} /></Field>
      </div>
      <Field label="City"><input className={inp} autoComplete="address-level2" onChange={set('city')} /></Field>
      <Consent checked={wants80g} onChange={setW} text="I would like a tax receipt (we will ask for details securely later)." />
      <Field label="Message (optional)"><textarea className={`${inp} h-20 py-3`} maxLength={1000} onChange={set('message')} /></Field>
      <Honeypot />
      <Consent checked={consent} onChange={setConsent} text="I agree that Project Step By Step may contact me about this pledge." />
      <ErrBox msg={f.err} />
      <Submit busy={f.busy}>Send my pledge</Submit>
    </form>
  )
}
