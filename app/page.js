import Link from 'next/link'
import { Header, ProductCard } from '../components/ui'
import { SortSelect } from '../components/sort-select'
import { db } from '../lib/data'
import { patterns, levels, tags, types } from '../lib/options.mjs'
const filters = [['type','Product type',types],['pattern','Curl pattern',patterns],['porosity','Porosity',levels],['density','Density',levels],['tag','Tags',tags]]
const sortOptions = {bestseller:'Most popular', name:'Product name A–Z', brand:'Brand A–Z', rating:'Highest rated'}
const alphabetical = new Intl.Collator('en', {sensitivity:'base',numeric:true})
function average(product) {
  return product.reviews.length ? product.reviews.reduce((sum,r) => sum+r.stars,0)/product.reviews.length : 0
}

export default async function Catalog({searchParams}) {
  const params = await searchParams
  const q = typeof params.q==='string' ? params.q.trim() : ''
  const active = Object.fromEntries(filters.filter(([key,,opts])=>opts.includes(params[key])).map(([key])=>[key,params[key]]))
  const sort = typeof params.sort==='string' && Object.hasOwn(sortOptions,params.sort) ? params.sort : 'bestseller'
  const all = await db.product.findMany({where:{bestsellerRank:{not:null}},include:{reviews:{select:{stars:true}}},orderBy:{bestsellerRank:'asc'}})
  const fields = {pattern:'patterns',porosity:'porosities',density:'densities',tag:'tags'}
  const results = all.filter(p=>(p.name+' '+p.brand).toLowerCase().includes(q.toLowerCase()) && Object.entries(active).every(([key,v])=>key==='type'?p.type===v:p[fields[key]].includes(v)))
  if (sort==='name') results.sort((a,b) => alphabetical.compare(a.name,b.name))
  if (sort==='brand') results.sort((a,b) => alphabetical.compare(a.brand,b.brand) || alphabetical.compare(a.name,b.name))
  if (sort==='rating') results.sort((a,b) => average(b)-average(a) || b.reviews.length-a.reviews.length)
  return <><Header/><main>
    <section className="catalog-cover">
      <div className="cover-copy">
        <h1>Real reviews<br/><em>for real curls.</em></h1>
        <p>Not a store. Read honest reviews of 100 curl products, rated by people with hair like yours.</p>
        <p className="cover-links"><Link className="button" href="/profile">Join and add your hair profile</Link></p>
      </div>
    </section>
    <form action="/" className="finder"><input type="hidden" name="sort" value={sort}/><div className="searchline"><label className="searchbox"><span aria-hidden="true">⌕</span><input type="search" aria-label="Search products or brands" name="q" defaultValue={q} placeholder="Search products or brands"/></label><button>Search</button></div>
    <details className="filters" open={Object.keys(active).length>0 || undefined}><summary>Filters{Object.keys(active).length?' · '+Object.keys(active).length:''}</summary><div className="filtergrid">{filters.map(([key,label,opts])=><label key={key}>{label}<select name={key} defaultValue={active[key]||''}><option value="">Any</option>{opts.map(v=><option key={v}>{v}</option>)}</select></label>)}</div><button>Apply filters</button></details></form>
    <div className="results"><h2>{results.length} {results.length===1?'product':'products'}</h2>{(q || Object.keys(active).length>0)&&<Link href={sort==='bestseller'?'/':'/?sort='+sort}>Clear search &amp; filters</Link>}
      <form action="/">
        {q && <input type="hidden" name="q" value={q}/>}
        {Object.entries(active).map(([key,value]) => <input key={key} type="hidden" name={key} value={value}/>)}
        <SortSelect value={sort} options={sortOptions}/>
      </form>
    </div>
    {results.length ? <><p className="muted note">Products are listed from <a href="https://curlwarehouse.com/collections/all?sort_by=best-selling">Curl Warehouse’s bestsellers</a> (Dec 3, 2026). We don’t sell anything here.</p><section className="gallery" aria-label="Product results">{results.map(p=><ProductCard key={p.slug} product={p}/>)}</section></> : <p>Try another product name or loosen your filters.</p>}
  </main></>
}
