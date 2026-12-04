import { PrismaClient } from '@prisma/client'
import { cookies } from 'next/headers'
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

export const db = globalThis.curlCrushDb ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalThis.curlCrushDb = db
export const cookieName = 'curl-crush-session'
export const hash = token => createHash('sha256').update(token).digest('hex')

export async function currentProfile() {
  const token = (await cookies()).get(cookieName)?.value
  if (!token) return null
  const session = await db.session.findUnique({where:{tokenHash:hash(token)},include:{profile:true}})
  return session?.profile ?? db.profile.findUnique({where:{sessionHash:hash(token)}})
}
export function hashPassword(password) {
  const salt = randomBytes(16)
  return 'scrypt$'+salt.toString('hex')+'$'+scryptSync(password,salt,64).toString('hex')
}
export function checkPassword(password, stored) {
  const [scheme,salt,key] = (stored||'scrypt$00$00').split('$')
  const expected = Buffer.from(key,'hex')
  const actual = scryptSync(password,Buffer.from(salt,'hex'),expected.length||64)
  return Boolean(stored) && scheme==='scrypt' && expected.length===actual.length && timingSafeEqual(expected,actual)
}
export function rating(reviews) {
  if (!reviews.length) return 'No reviews yet'
  const average = reviews.reduce((sum, review) => sum + review.stars, 0) / reviews.length
  return '★ ' + average.toFixed(1) + ' · ' + reviews.length + (reviews.length === 1 ? ' review' : ' reviews')
}
export const hairText = p => [p.pattern+' curls',p.porosity+' porosity',p.density+' density'].join(' · ')
