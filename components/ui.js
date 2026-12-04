import Link from 'next/link'
import Image from 'next/image'
import { currentProfile, rating } from '../lib/data'
export async function Header({profile=false, current=profile?'profile':'home'}) {
  const me = await currentProfile()
  const tab = name => current===name ? 'page' : undefined
  return <header><div className="mast"><Link className="logo" href="/">Curl Crush ♡</Link><nav aria-label="Main navigation"><Link aria-current={tab('home')} href="/">Home</Link><Link aria-current={tab('search')} href="/search">Search</Link><Link aria-current={tab('profile')} href={me?.username?'/profile':'/login'}>{me?.username?'@'+me.username:'Log in'}</Link></nav></div></header>
}
export function ProductArt({product:p}) {
  if (p.bestsellerRank != null) {
    return <div className="art product-photo">
      <Image src={'/products/'+p.slug+'.webp'} alt={p.brand+' '+p.name} fill unoptimized />
    </div>
  }
  const words = p.name.split(' ')
  return <div aria-hidden="true" className={'art '+p.tone+' shape-'+p.type.toLowerCase()}><div className="bottle"><div className="cap"/><div className="bottle-label"><small>{p.brand}</small><b>{words.slice(0,2).join(' ')}</b><span>{p.type}</span></div></div></div>
}
const stars = n => '★'.repeat(n)+'☆'.repeat(5-n)
export function Thumb({product:p}) {
  return <span className="thumb"><Image src={'/products/'+p.slug+'.webp'} alt="" width={56} height={56} unoptimized/></span>
}
export function ReviewQuote({review:r}) {
  return <article className="quote">
    <span className="score" role="img" aria-label={r.stars+' out of 5 stars'}>{stars(r.stars)}</span>
    <blockquote>“{r.body.length>260?r.body.slice(0,260).trimEnd()+'…':r.body}”</blockquote>
    <p className="byline"><strong>{r.profile.name}</strong> · {r.pattern} curls · {r.porosity.toLowerCase()} porosity</p>
    <Link className="about" href={'/products/'+r.product.slug+'#reviews'}><Thumb product={r.product}/><span><b>{r.product.name}</b><small>{r.product.brand}</small></span></Link>
  </article>
}
export function ProductRow({product:p,rank}) {
  return <Link href={'/products/'+p.slug} className="row">
    {rank!=null&&<span className="row-rank" aria-label={'Number '+rank}>{rank}</span>}
    <Thumb product={p}/>
    <span className="row-copy"><b>{p.name}</b><small>{p.brand} · {p.type}</small><span className="row-score">{rating(p.reviews)}</span></span>
  </Link>
}
