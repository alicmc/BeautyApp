import { db } from './data'
import { patterns, levels, tags, types } from './options.mjs'

export const filters = [['type','Product type',types],['pattern','Curl pattern',patterns],['porosity','Porosity',levels],['density','Density',levels],['tag','Tags',tags]]
const sortOptions = {match:'Best match', bestseller:'Most popular', name:'Product name A–Z', brand:'Brand A–Z', rating:'Highest rated'}
const alphabetical = new Intl.Collator('en', {sensitivity:'base',numeric:true})
const fields = {pattern:'patterns',porosity:'porosities',density:'densities',tag:'tags'}
const pageSize = 20
const average = p => p.reviews.length ? p.reviews.reduce((sum,r) => sum+r.stars,0)/p.reviews.length : 0

// Reads search, filter, sort and page from the URL and returns the matching slice of the ranked catalog.
export async function searchCatalog(params) {
  const q = typeof params.q==='string' ? params.q.trim() : ''
  const active = Object.fromEntries(filters.map(([key,,opts])=>[key,[].concat(params[key] ?? []).filter(v=>opts.includes(v))]).filter(([,values])=>values.length))
  const filtering = Object.keys(active).length>0
  const requested = typeof params.sort==='string' && Object.hasOwn(sortOptions,params.sort) ? params.sort : null
  const sort = requested==='match'&&!filtering ? 'bestseller' : requested ?? (filtering ? 'match' : 'bestseller')
  const visibleSortOptions = filtering ? sortOptions : Object.fromEntries(Object.entries(sortOptions).filter(([key])=>key!=='match'))
  const all = await db.product.findMany({where:{bestsellerRank:{not:null}},include:{reviews:{select:{stars:true}}},orderBy:{bestsellerRank:'asc'}})
  // Filters are "any of": a product matches when it fits at least one pick, and fitting more picks ranks it higher.
  const matches = p => Object.entries(active).filter(([key,values])=>key==='type'?values.includes(p.type):p[fields[key]].some(v=>values.includes(v))).length
  const score = new Map(all.map(p=>[p.slug,matches(p)]))
  const results = all.filter(p=>(p.name+' '+p.brand).toLowerCase().includes(q.toLowerCase()) && (!filtering || score.get(p.slug)>0))
  if (sort==='match') results.sort((a,b) => score.get(b.slug)-score.get(a.slug) || a.bestsellerRank-b.bestsellerRank)
  if (sort==='name') results.sort((a,b) => alphabetical.compare(a.name,b.name))
  if (sort==='brand') results.sort((a,b) => alphabetical.compare(a.brand,b.brand) || alphabetical.compare(a.name,b.name))
  if (sort==='rating') results.sort((a,b) => average(b)-average(a) || b.reviews.length-a.reviews.length)
  const pages = Math.max(1,Math.ceil(results.length/pageSize))
  const page = Math.min(pages,Math.max(1,Number.parseInt(params.page,10)||1))
  return {all, q, active, filtering, browsing: Boolean(q || filtering), requested, sort, sortOptions: visibleSortOptions,
    results, page, pages, visible: results.slice((page-1)*pageSize,page*pageSize)}
}
