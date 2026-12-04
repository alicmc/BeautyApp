import './style.css'
export const metadata = {title:'Curl Crush ♡', description:'Find curly hair products and reviews from people with hair like yours.'}
export const dynamic = 'force-dynamic'
export default function Layout({children}) {
  return <html lang="en"><body>{children}</body></html>
}
