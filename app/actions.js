'use server'
import { randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { currentProfile, db, hash, cookieName } from '../lib/data'
import { hairFields, tags } from '../lib/options.mjs'

const value = (form,key) => String(form.get(key) ?? '').trim()
function getHair(form) {
  const data = {}
  for (const [key,,options] of hairFields) {
    const choice = value(form,key)
    if (!options.includes(choice)) return null
    data[key] = choice
  }
  return data
}

export async function saveProfile(previous, form) {
  const name = value(form,'name')
  const hair = getHair(form)
  if (!name || name.length > 60 || !hair) return 'Enter a display name and choose all three hair traits.'
  const existing = await currentProfile()
  if (existing) {
    await db.profile.update({where:{id:existing.id},data:{name,...hair}})
  } else {
    const token = randomBytes(32).toString('hex')
    await db.profile.create({data:{name,...hair,sessionHash:hash(token)}})
    const jar = await cookies()
    jar.set(cookieName, token, {httpOnly:true,sameSite:'lax',path:'/',maxAge:60*60*24*365,secure:process.env.COOKIE_SECURE==='true'})
  }
  const slug = value(form,'product')
  if (slug && await db.product.findUnique({where:{slug}})) redirect('/products/'+encodeURIComponent(slug)+'/review')
  redirect('/profile?saved=1')
}

export async function saveReview(slug, previous, form) {
  const profile = await currentProfile()
  if (!profile) redirect('/profile?product='+encodeURIComponent(slug))
  if (!await db.product.findUnique({where:{slug}})) return 'This product is unavailable.'
  const stars = Number(form.get('stars'))
  const body = value(form,'body')
  const selected = [...new Set(form.getAll('tags'))]
  const hair = getHair(form)
  if (!Number.isInteger(stars) || stars < 1 || stars > 5 || !body || body.length > 2000 || !hair || selected.some(t=>!tags.includes(t))) {
    return 'Choose a star rating, add a review of up to 2,000 characters, and check your hair traits.'
  }
  const data = {stars,body,tags:selected,...hair}
  const key = {productSlug:slug,profileId:profile.id}
  await db.review.upsert({where:{productSlug_profileId:key},update:data,create:{...key,...data}})
  redirect('/products/'+encodeURIComponent(slug)+'?posted=1#reviews')
}
