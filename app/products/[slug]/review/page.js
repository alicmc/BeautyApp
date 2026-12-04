import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { db, currentProfile } from '../../../../lib/data'
import { Header, ProductArt } from '../../../../components/ui'
import { ReviewForm } from '../../../../components/forms'
export default async function WriteReview({params}) {
  const {slug} = await params
  const [product,profile] = await Promise.all([db.product.findUnique({where:{slug}}),currentProfile()])
  if (!product) notFound()
  if (!profile?.username) redirect('/profile?product='+encodeURIComponent(slug))
  const review = await db.review.findUnique({where:{productSlug_profileId:{productSlug:slug,profileId:profile.id}},select:{stars:true,body:true,pattern:true,porosity:true,density:true,tags:true}})
  return <><Header/><main><Link className="back" href={'/products/'+slug}>‹ {product.name}</Link><h1>Your review</h1><div className="split"><section><ProductArt product={product}/><small>{product.brand} · {product.type}</small><h2>{product.name}</h2></section>
    <ReviewForm slug={slug} profile={{pattern:profile.pattern,porosity:profile.porosity,density:profile.density}} review={review}/></div></main></>
}
