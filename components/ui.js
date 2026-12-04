import Link from 'next/link'
import { rating } from '../lib/data'
export function Header({profile=false}) {
  return <header><div className="mast"><Link className="logo" href="/">Curl Crush ♡</Link><nav aria-label="Main navigation"><Link aria-current={profile?undefined:'page'} href="/">Products</Link><Link aria-current={profile?'page':undefined} href="/profile">Profile</Link></nav></div></header>
}
export function ProductArt({product:p}) {
  const words = p.name.split(' ')
  return <div aria-hidden="true" className={'art '+p.tone+' shape-'+p.type.toLowerCase()}><i className="spark s1">✧</i><i className="spark s2">✦</i><div className="bottle"><div className="cap"/><small>{p.brand}</small><b>{words.slice(0,2).join(' ')}</b><span>{p.type}</span></div></div>
}
export function ProductCard({product:p}) {
  return <Link href={'/products/'+p.slug} className="product-card"><ProductArt product={p}/><div className="card-copy"><small>{p.brand} · {p.type}</small><h2>{p.name}</h2><span className="score">{rating(p.reviews)}</span></div></Link>
}
