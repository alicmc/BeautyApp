import { PrismaClient } from '@prisma/client'
import { cookies } from 'next/headers'
import { createHash } from 'node:crypto'

export const db = globalThis.curlCrushDb ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalThis.curlCrushDb = db
export const cookieName = 'curl-crush-session'
export const hash = token => createHash('sha256').update(token).digest('hex')

export async function currentProfile() {
  const token = (await cookies()).get(cookieName)?.value
  if (!token) return null
  return db.profile.findUnique({where:{sessionHash:hash(token)}})
}
export function rating(reviews) {
  if (!reviews.length) return 'No reviews yet'
  const average = reviews.reduce((sum, review) => sum + review.stars, 0) / reviews.length
  return '★ ' + average.toFixed(1) + ' · ' + reviews.length + (reviews.length === 1 ? ' review' : ' reviews')
}
export const hairText = p => [p.pattern+' curls',p.porosity+' porosity',p.density+' density'].join(' · ')
