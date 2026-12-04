'use client'
import { useActionState, startTransition } from 'react'
import { saveProfile, saveReview, register, login, logout } from '../app/actions'
import { hairFields, tags } from '../lib/options.mjs'

// Submit through a transition so React doesn't clear the form when an error comes back.
const keepValues = submit => e => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => submit(data)) }
function HairInputs({initial}) {
  return <div className="hairgrid">{hairFields.map(([key,label,opts])=><label key={key}>{label}<select required name={key} defaultValue={initial?.[key]||''}><option disabled value="">Choose</option>{opts.map(v=><option key={v}>{v}</option>)}</select></label>)}</div>
}
export function ProfileForm({profile,product}) {
  const [error,submit,busy] = useActionState(saveProfile,null)
  return <form onSubmit={keepValues(submit)} className="panel formstack"><label>Display name<input required maxLength={60} name="name" defaultValue={profile?.name} placeholder="Your name"/></label>
    <HairInputs initial={profile}/><input type="hidden" name="product" value={product}/>
    {error&&<p role="alert">{error}</p>}<button disabled={busy}>{busy?'Saving…':product?'Save and continue to review':'Save profile'}</button>
  </form>
}
export function RegisterForm({product,legacy}) {
  const [error,submit,busy] = useActionState(register,null)
  return <form onSubmit={keepValues(submit)} className="panel formstack"><label>Username<input required minLength={3} maxLength={30} pattern="[A-Za-z0-9_]+" name="username" autoComplete="username" autoCapitalize="none" placeholder="curlqueen_22"/></label>
    <label>Password<input required type="password" minLength={8} maxLength={200} name="password" autoComplete="new-password" placeholder="At least 8 characters"/></label>
    <label>Display name<input required maxLength={60} name="name" defaultValue={legacy?.name} placeholder="Shown on your reviews"/></label>
    <HairInputs initial={legacy}/><input type="hidden" name="product" value={product}/>
    {error&&<p role="alert">{error}</p>}<button disabled={busy}>{busy?'Creating…':'Create account'}</button>
  </form>
}
export function LoginForm({product}) {
  const [error,submit,busy] = useActionState(login,null)
  return <form onSubmit={keepValues(submit)} className="panel formstack"><label>Username<input required maxLength={30} name="username" autoComplete="username" autoCapitalize="none"/></label>
    <label>Password<input required type="password" maxLength={200} name="password" autoComplete="current-password"/></label>
    <input type="hidden" name="product" value={product}/>
    {error&&<p role="alert">{error}</p>}<button disabled={busy}>{busy?'Logging in…':'Log in'}</button>
  </form>
}
export function LogoutButton() {
  return <form action={logout}><button className="linklike">Log out</button></form>
}
export function ReviewForm({slug,profile,review}) {
  const [error,submit,busy] = useActionState(saveReview.bind(null,slug),null)
  return <form onSubmit={keepValues(submit)} className="panel formstack"><fieldset><legend>Your rating</legend><div className="rating">{[1,2,3,4,5].map(i=><label key={i}><input type="radio" name="stars" value={i} defaultChecked={review?.stars===i} required aria-label={i+' stars'}/><span aria-hidden="true">★</span></label>)}</div></fieldset>
    <label>How did it work for you?<textarea required name="body" rows={4} maxLength={2000} defaultValue={review?.body} placeholder="Tell us how your curls felt…"/></label>
    <HairInputs initial={review||profile}/><fieldset><legend>Tags</legend><div className="tagchoices">{tags.map(t=><label key={t}><input type="checkbox" name="tags" value={t} defaultChecked={review?.tags.includes(t)}/>{t}</label>)}</div></fieldset>
    {error&&<p role="alert">{error}</p>}<button disabled={busy}>{busy?'Saving…':review?'Save review':'Post review'}</button></form>
}
