import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Header } from '../../components/ui'
import { LoginForm } from '../../components/forms'
import { currentProfile } from '../../lib/data'
export default async function Login({searchParams}) {
  const [profile,params] = await Promise.all([currentProfile(),searchParams])
  if (profile?.username) redirect('/profile')
  const product = typeof params.product==='string'?params.product:''
  return <><Header profile/><main><div className="split"><section><h1>Welcome back</h1><p>Log in to review products and see ratings from curls like yours.</p>
    <p className="muted">New here? <Link href={'/profile'+(product?'?product='+encodeURIComponent(product):'')}>Create an account</Link></p></section><LoginForm product={product}/></div></main></>
}
