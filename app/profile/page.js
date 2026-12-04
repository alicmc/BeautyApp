import { Header } from '../../components/ui'
import { ProfileForm } from '../../components/forms'
import { currentProfile, hairText } from '../../lib/data'
export default async function Profile({searchParams}) {
  const [profile,params] = await Promise.all([currentProfile(),searchParams])
  const product = typeof params.product==='string'?params.product:''
  return <><Header profile/><main><div className="split"><section><h1>Your curl profile</h1><p>{product?'Add your hair type to continue to your product review.':'Add your hair type to find reviews from people with curls like yours.'}</p>
    {profile&&<div className="match"><h2>{profile.name} ♡</h2><p>{hairText(profile)}</p></div>}<p className="muted">Your profile is saved for this browser on this device.</p>{params.saved==='1'&&<p role="status">Profile saved. ♡</p>}</section>
    <ProfileForm profile={profile?{name:profile.name,pattern:profile.pattern,porosity:profile.porosity,density:profile.density}:null} product={product}/></div></main></>
}
