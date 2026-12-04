import { Header } from '../../components/ui'
import { Browse } from '../../components/browse'
import { searchCatalog } from '../../lib/catalog'

export const metadata = {title: 'Search products · Curl Crush'}

// Just the catalog search: no community feed or top-rated list.
export default async function Search({searchParams}) {
  const catalog = await searchCatalog(await searchParams)
  return <><Header current="search"/><main>
    <h1 className="search-title">Find a product</h1>
    <Browse catalog={catalog} base="/search"/>
  </main></>
}
