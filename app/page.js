import Link from 'next/link'
import { Header, ProductRow, ReviewQuote } from '../components/ui'
import { Browse } from '../components/browse'
import { db } from '../lib/data'
import { searchCatalog } from '../lib/catalog'

export default async function Home({searchParams}) {
  const catalog = await searchCatalog(await searchParams)
  const {all, browsing} = catalog
  const listed = {product:{bestsellerRank:{not:null}}}
  const latest = await db.review.findMany({take:3,where:listed,orderBy:{updatedAt:'desc'},include:{profile:{select:{name:true}},product:{select:{slug:true,name:true,brand:true}}}})
  // Weighted toward 3.5 stars so a couple of 5-star reviews don't outrank well-reviewed products.
  const weighted = p => (p.reviews.reduce((sum,r)=>sum+r.stars,0)+3.5*3)/(p.reviews.length+3)
  const topRated = all.filter(p=>p.reviews.length).sort((a,b) => weighted(b)-weighted(a) || b.reviews.length-a.reviews.length).slice(0,10)
  const [reviewCount,reviewerCount] = await Promise.all([db.review.count({where:listed}),db.review.findMany({where:listed,distinct:['profileId'],select:{profileId:true}}).then(r=>r.length)])
  return <><Header current="home"/><main>
    <div className={browsing?'top-layout solo':'top-layout'}>
      <div className="top-main">
        <section className="intro">
          <h1>What actually works for <em>your curls.</em></h1>
          <p>Honest reviews from people with hair like yours. {reviewCount} {reviewCount===1?'review':'reviews'} from {reviewerCount} {reviewerCount===1?'curly':'curlies'} so far.</p>
          <p className="cover-links"><Link className="button" href="/profile">Add your hair type</Link></p>
        </section>
        {!browsing && <section aria-label="Latest reviews"><h2 className="section-title">Fresh from the community</h2>
          {latest.length?latest.map(r=><ReviewQuote key={r.id} review={r}/>):<p className="muted">No reviews yet. Be the first!</p>}</section>}
      </div>
      {!browsing && <aside aria-label="Top rated"><h2 className="section-title">Top rated</h2>
        <div className="rows">{topRated.length?topRated.map((p,i)=><ProductRow key={p.slug} product={p} rank={i+1}/>):<p className="muted">Ratings will show up here.</p>}</div></aside>}
    </div>
    <h2 className="section-title browse-title" id="browse">{browsing?'Search results':'Browse all products'}</h2>
    <Browse catalog={catalog} base="/" anchor="#browse" tint/>
  </main></>
}
