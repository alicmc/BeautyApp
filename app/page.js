import Link from 'next/link'
import { Header, ProductRow, ReviewQuote } from '../components/ui'
import { SortSelect } from '../components/sort-select'
import { db } from '../lib/data'
import { patterns, levels, tags, types } from '../lib/options.mjs'
const filters = [['type','Product type',types],['pattern','Curl pattern',patterns],['porosity','Porosity',levels],['density','Density',levels],['tag','Tags',tags]]
const sortOptions = {bestseller:'Most popular', name:'Product name A–Z', brand:'Brand A–Z', rating:'Highest rated'}
const alphabetical = new Intl.Collator('en', {sensitivity:'base',numeric:true})
const pageSize = 20
function average(product) {
  return product.reviews.length ? product.reviews.reduce((sum,r) => sum+r.stars,0)/product.reviews.length : 0
}

export default async function Catalog({searchParams}) {
  const params = await searchParams
  const q = typeof params.q==='string' ? params.q.trim() : ''
  const active = Object.fromEntries(filters.filter(([key,,opts])=>opts.includes(params[key])).map(([key])=>[key,params[key]]))
  const sort = typeof params.sort==='string' && Object.hasOwn(sortOptions,params.sort) ? params.sort : 'bestseller'
  const all = await db.product.findMany({where:{bestsellerRank:{not:null}},include:{reviews:{select:{stars:true}}},orderBy:{bestsellerRank:'asc'}})
  const listed = {product:{bestsellerRank:{not:null}}}
  const latest = await db.review.findMany({take:6,where:listed,orderBy:{updatedAt:'desc'},include:{profile:{select:{name:true}},product:{select:{slug:true,name:true,brand:true}}}})
  // Weighted toward 3.5 stars so a couple of 5-star reviews don't outrank well-reviewed products.
  const weighted = p => (p.reviews.reduce((sum,r)=>sum+r.stars,0)+3.5*3)/(p.reviews.length+3)
  const topRated = all.filter(p=>p.reviews.length).sort((a,b) => weighted(b)-weighted(a) || b.reviews.length-a.reviews.length).slice(0,5)
  const [reviewCount,reviewerCount] = await Promise.all([db.review.count({where:listed}),db.review.findMany({where:listed,distinct:['profileId'],select:{profileId:true}}).then(r=>r.length)])
  const fields = {pattern:'patterns',porosity:'porosities',density:'densities',tag:'tags'}
  const results = all.filter(p=>(p.name+' '+p.brand).toLowerCase().includes(q.toLowerCase()) && Object.entries(active).every(([key,v])=>key==='type'?p.type===v:p[fields[key]].includes(v)))
  if (sort==='name') results.sort((a,b) => alphabetical.compare(a.name,b.name))
  if (sort==='brand') results.sort((a,b) => alphabetical.compare(a.brand,b.brand) || alphabetical.compare(a.name,b.name))
  if (sort==='rating') results.sort((a,b) => average(b)-average(a) || b.reviews.length-a.reviews.length)
  const pages = Math.max(1,Math.ceil(results.length/pageSize))
  const page = Math.min(pages,Math.max(1,Number.parseInt(params.page,10)||1))
  const visible = results.slice((page-1)*pageSize,page*pageSize)
  const href = n => {
    const query = new URLSearchParams()
    if (q) query.set('q',q)
    for (const [key,value] of Object.entries(active)) query.set(key,value)
    if (sort!=='bestseller') query.set('sort',sort)
    if (n>1) query.set('page',n)
    return (query.size ? '/?'+query : '/')+'#browse'
  }
  const shown = [...new Set([1,page-1,page,page+1,pages])].filter(n=>n>=1&&n<=pages).sort((a,b)=>a-b)
  const browsing = q || Object.keys(active).length>0
  return <><Header/><main>
    <section className="intro">
      <h1>What actually works for <em>your curls.</em></h1>
      <p>Honest reviews from people with hair like yours. {reviewCount} {reviewCount===1?'review':'reviews'} from {reviewerCount} {reviewerCount===1?'curly':'curlies'} so far.</p>
      <p className="cover-links"><Link className="button" href="/profile">Add your hair type</Link></p>
    </section>
    {!browsing && <div className="feed-layout">
      <section aria-label="Latest reviews"><h2 className="section-title">Fresh from the community</h2>
        {latest.length?latest.map(r=><ReviewQuote key={r.id} review={r}/>):<p className="muted">No reviews yet. Be the first!</p>}</section>
      <aside aria-label="Top rated"><h2 className="section-title">Top rated</h2>
        <div className="rows">{topRated.length?topRated.map((p,i)=><ProductRow key={p.slug} product={p} rank={i+1}/>):<p className="muted">Ratings will show up here.</p>}</div></aside>
    </div>}
    <h2 className="section-title browse-title" id="browse">{browsing?'Search results':'Browse all products'}</h2>
    <form action="/" className="finder"><input type="hidden" name="sort" value={sort}/><div className="searchline"><label className="searchbox"><span aria-hidden="true">⌕</span><input type="search" aria-label="Search products or brands" name="q" defaultValue={q} placeholder="Search products or brands"/></label><button>Search</button></div>
    <details className="filters" open={Object.keys(active).length>0 || undefined}><summary>Filters{Object.keys(active).length?' · '+Object.keys(active).length:''}</summary><div className="filtergrid">{filters.map(([key,label,opts])=><label key={key}>{label}<select name={key} defaultValue={active[key]||''}><option value="">Any</option>{opts.map(v=><option key={v}>{v}</option>)}</select></label>)}</div><button>Apply filters</button></details></form>
    <div className="results"><h2>{results.length} {results.length===1?'product':'products'}</h2>{browsing&&<Link href={sort==='bestseller'?'/':'/?sort='+sort}>Clear search &amp; filters</Link>}
      <form action="/">
        {q && <input type="hidden" name="q" value={q}/>}
        {Object.entries(active).map(([key,value]) => <input key={key} type="hidden" name={key} value={value}/>)}
        <SortSelect value={sort} options={sortOptions}/>
      </form>
    </div>
    {results.length ? <section className="rows" aria-label="Product results">{visible.map(p=><ProductRow key={p.slug} product={p}/>)}</section> : <p>Try another product name or loosen your filters.</p>}
    {pages>1 && <nav className="pager" aria-label="Pagination">
      {page>1 ? <Link href={href(page-1)} rel="prev">‹ Previous</Link> : <span aria-disabled="true">‹ Previous</span>}
      {shown.map((n,i)=><span key={n}>{i>0&&n-shown[i-1]>1&&<span className="gap">…</span>}<Link href={href(n)} aria-current={n===page?'page':undefined}>{n}</Link></span>)}
      {page<pages ? <Link href={href(page+1)} rel="next">Next ›</Link> : <span aria-disabled="true">Next ›</span>}
    </nav>}
  </main></>
}
