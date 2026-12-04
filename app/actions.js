'use server'
import { randomBytes } from 'node:crypto'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { currentProfile, db, hash, cookieName, hashPassword, checkPassword } from '../lib/data'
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

const cookieOptions = {httpOnly:true,sameSite:'lax',path:'/',maxAge:60*60*24*30,secure:process.env.COOKIE_SECURE==='true'}
const usernamePattern = /^[a-z0-9_]{3,30}$/
async function startSession(profileId) {
  const token = randomBytes(32).toString('hex')
  await db.session.create({data:{tokenHash:hash(token),profileId}})
  ;(await cookies()).set(cookieName, token, cookieOptions)
}
function afterAuth(form) {
  const slug = value(form,'product')
  return slug ? '/products/'+encodeURIComponent(slug)+'/review' : '/profile?saved=1'
}

export async function register(previous, form) {
  const name = value(form,'name')
  const username = value(form,'username').toLowerCase()
  const password = String(form.get('password') ?? '')
  const hair = getHair(form)
  if (!name || name.length > 60 || !hair) return 'Enter a display name and choose all three hair traits.'
  if (!usernamePattern.test(username)) return 'Usernames are 3–30 characters: letters, numbers and underscores.'
  if (password.length < 8 || password.length > 200) return 'Choose a password of at least 8 characters.'
  if (await db.profile.findUnique({where:{username}})) return 'That username is taken.'
  const existing = await currentProfile()
  const credentials = {name,username,passwordHash:hashPassword(password),...hair}
  let profile
  try {
    profile = existing && !existing.username
      ? await db.profile.update({where:{id:existing.id},data:credentials})
      : await db.profile.create({data:{...credentials,sessionHash:hash(randomBytes(32).toString('hex'))}})
  } catch {
    return 'That username is taken.'
  }
  await startSession(profile.id)
  redirect(afterAuth(form))
}

const failures = globalThis.curlCrushLoginFailures ??= new Map()
export async function login(previous, form) {
  const username = value(form,'username').toLowerCase()
  const password = String(form.get('password') ?? '')
  const recent = (failures.get(username) ?? []).filter(t=>Date.now()-t < 15*60*1000)
  if (recent.length >= 8) return 'Too many attempts. Try again in a few minutes.'
  const profile = username.length<=30 && password.length<=200 ? await db.profile.findUnique({where:{username}}) : null
  if (!checkPassword(password, profile?.passwordHash) || !profile) {
    failures.set(username,[...recent,Date.now()])
    return 'Wrong username or password.'
  }
  failures.delete(username)
  await startSession(profile.id)
  redirect(afterAuth(form))
}

export async function logout() {
  const jar = await cookies()
  const token = jar.get(cookieName)?.value
  if (token) await db.session.deleteMany({where:{tokenHash:hash(token)}})
  jar.delete(cookieName)
  redirect('/')
}

export async function saveProfile(previous, form) {
  const existing = await currentProfile()
  if (!existing?.username) return 'Log in or register to save your profile.'
  const name = value(form,'name')
  const hair = getHair(form)
  if (!name || name.length > 60 || !hair) return 'Enter a display name and choose all three hair traits.'
  await db.profile.update({where:{id:existing.id},data:{name,...hair}})
  redirect(afterAuth(form))
}

export async function saveReview(slug, previous, form) {
  const profile = await currentProfile()
  if (!profile?.username) redirect('/profile?product='+encodeURIComponent(slug))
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
