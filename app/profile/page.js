import Link from 'next/link'
import { Header } from '../../components/ui'
import { ProfileForm, RegisterForm, LogoutButton } from '../../components/forms'
import { currentProfile, hairText } from '../../lib/data'
export default async function Profile({searchParams}) {
  const [profile,params] = await Promise.all([currentProfile(),searchParams])
  const product = typeof params.product==='string'?params.product:''
  const member = Boolean(profile?.username)
  return <><Header profile/><main><div className="split"><section><h1>{member?'Your curl profile':'Join Curl Crush'}</h1>
    <p>{member?'Your hair type finds you reviews from people with curls like yours.':product?'Create an account to review this product. Your hair type finds you reviews from people with curls like yours.':'Create an account to review products and find reviews from people with curls like yours.'}</p>
    {member&&<div className="match"><h2>{profile.name} ♡</h2><p>@{profile.username}</p><p>{hairText(profile)}</p></div>}
    {params.saved==='1'&&<p role="status">Saved. ♡</p>}
    {member?<LogoutButton/>:<p className="muted">Already have an account? <Link href={'/login'+(product?'?product='+encodeURIComponent(product):'')}>Log in</Link></p>}</section>
    {member?<ProfileForm profile={{name:profile.name,pattern:profile.pattern,porosity:profile.porosity,density:profile.density}} product={product}/>
      :<RegisterForm product={product} legacy={profile?{name:profile.name,pattern:profile.pattern,porosity:profile.porosity,density:profile.density}:null}/>}</div></main></>
}
