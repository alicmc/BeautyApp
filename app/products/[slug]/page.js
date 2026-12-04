import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Header, ProductArt } from '../../../components/ui'
import { currentProfile, db, hairText, rating } from '../../../lib/data'
const similarity = (a,b) => ['pattern','porosity','density'].filter(k=>a[k]===b[k]).length
export default async function Product({params,searchParams}) {
  const {slug} = await params
  const [p,profile,query] = await Promise.all([db.product.findUnique({where:{slug},include:{reviews:{include:{profile:{select:{name:true}}},orderBy:{updatedAt:'desc'}}}}),currentProfile(),searchParams])
  if (!p) notFound()
  const reviews = p.reviews
  const similar = profile?reviews.filter(r=>similarity(profile,r)>=2):[]
  const mine = reviews.some(r=>r.profileId===profile?.id)
  return <><Header/><main><Link href="/" className="back">‹ Products</Link><div className="split"><ProductArt product={p}/><section>
    <small>{p.brand} · {p.type}</small><h1>{p.name}</h1><span className="score">{rating(reviews)}</span><p><Link className="button" href={'/products/'+slug+'/review'}>{mine?'Edit your review':'Write a review'}</Link></p><p>{p.description}</p>
    <h2>Who it suits</h2><p>{[
      p.patterns.length && p.patterns.join(', ')+' curls',
      p.porosities.length && p.porosities.join(' / ')+' porosity',
      p.densities.length && p.densities.join(' / ')+' density'
    ].filter(Boolean).join(' · ') || 'Hair traits have not been specified.'}</p>
    <div className="chips">{p.tags.map(t=><span key={t}>{t}</span>)}</div><details className="ingredients"><summary>Ingredients</summary><p>{p.ingredients || 'See the retailer listing or product label for ingredients.'}</p></details>
    {p.sourceUrl && <p className="muted">Product details sourced from <a href={p.sourceUrl}>Curl Warehouse</a>. Curl Crush doesn’t sell products.</p>}
  </section></div><section id="reviews"><div className="results"><h2>Reviews</h2><Link className="button" href={'/products/'+slug+'/review'}>{mine?'Edit your review':'Write a review'}</Link></div>
    {query.posted==='1'&&<p role="status">Your review is live. ♡</p>}
    <div className="match"><h3>Curls like yours</h3>{profile?<p>{similar.length?rating(similar):'No matching reviews yet.'} · Matches at least two of your three hair traits.</p>:<p><Link href="/profile">Add your hair profile</Link> to see ratings from people with similar curls.</p>}</div>
    {reviews.map(r=><article key={r.id} className="review"><strong>{r.profile.name}</strong> · <span className="score" aria-label={r.stars+' out of 5 stars'}>{'★'.repeat(r.stars)}{'☆'.repeat(5-r.stars)}</span><div className="muted">{hairText(r)}{profile&&similarity(profile,r)>=2?' · Similar curls':''}</div><p>{r.body}</p><div className="chips">{r.tags.map(t=><span key={t}>{t}</span>)}</div></article>)}{!reviews.length&&<p>Be the first to review {p.name}.</p>}
  </section></main></>
}
