import Link from 'next/link'
import Image from 'next/image'
import { currentProfile, rating } from '../lib/data'
export async function Header({profile=false}) {
  const me = await currentProfile()
  return <header><div className="mast"><Link className="logo" href="/">Curl Crush ♡</Link><nav aria-label="Main navigation"><Link aria-current={profile?undefined:'page'} href="/">Products</Link><Link aria-current={profile?'page':undefined} href={me?.username?'/profile':'/login'}>{me?.username?'@'+me.username:'Log in'}</Link></nav></div></header>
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
export function ProductCard({product:p}) {
  return <Link href={'/products/'+p.slug} className="product-card"><ProductArt product={p}/><div className="card-copy"><small>{p.brand} · {p.type}</small><h2>{p.name}</h2><span className="score">{rating(p.reviews)}</span>{!p.reviews.length&&<span className="muted"> · Be the first to review</span>}</div></Link>
}
