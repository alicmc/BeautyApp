// Demo data only: fake reviewers and reviews for trying out the UI.
// Run with `npm run seed:demo`. Re-running replaces the previous demo data.
import { PrismaClient } from '@prisma/client'
import { patterns, levels, tags } from '../lib/options.mjs'
const db = new PrismaClient()
let seed = 20261204
const rand = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296
const pick = list => list[Math.floor(rand() * list.length)]
const names = ['Maya','Nia','Bea','Jules','Tasha','Priya','Camille','Zoe','Imani','Lena','Rosa','Dani','Keisha','Mina','Aaliyah','Sofia','Noor','Tess','Gigi','Ada','Marisol','Joy','Frankie','Odette','Wren']
const openers = {
  positive: ['Honestly obsessed.','This is a keeper.','Did not expect to love this so much.','Second bottle and counting.','Finally something that works for my hair.'],
  mixed: ['Pretty good, not perfect.','Decent but took some tweaking.','Works fine, wouldn’t say it’s magic.','Good on some wash days, meh on others.'],
  negative: ['Not for me.','Wanted to love it.','Wasn’t worth it for my hair.']
}
const bodies = {
  positive: ['My curls clumped up nicely and stayed soft all day.','Zero crunch and the definition lasted into day three.','Frizz was way down even in humid weather.','Easy to work through and my wash day got shorter.','Smells great and my curls felt bouncy, not weighed down.','A little goes a long way, and my hair felt moisturized for days.'],
  mixed: ['Good definition, but I needed a second layer to get the hold I like.','Soft curls, though it left a bit of build-up after a week.','Nice slip, but my roots went flat.','I like it more when I use it on really wet hair.'],
  negative: ['Left my hair stiff and flaky.','Weighed my fine hair down by noon.','Too heavy for my density, and I got frizz anyway.']
}
await db.review.deleteMany({ where: { profile: { username: { startsWith: 'demo_' } } } })
await db.profile.deleteMany({ where: { username: { startsWith: 'demo_' } } })
const profiles = []
for (const [i, name] of names.entries()) {
  profiles.push(await db.profile.create({ data: {
    name, username: 'demo_' + name.toLowerCase(), sessionHash: 'demo-' + i,
    pattern: pick(patterns), porosity: pick(levels), density: pick(levels)
  } }))
}
const products = await db.product.findMany({ where: { bestsellerRank: { not: null } }, orderBy: { bestsellerRank: 'asc' }, select: { slug: true, bestsellerRank: true } })
let count = 0
for (const product of products) {
  // Popular products pick up more reviews.
  const n = product.bestsellerRank <= 10 ? 6 + Math.floor(rand() * 5) : Math.floor(rand() * 4)
  const reviewers = [...profiles].sort(() => rand() - .5).slice(0, n)
  for (const [i, profile] of reviewers.entries()) {
    const roll = rand()
    const mood = roll < .68 ? 'positive' : roll < .9 ? 'mixed' : 'negative'
    const stars = mood === 'positive' ? 4 + Math.round(rand()) : mood === 'mixed' ? 3 : 1 + Math.round(rand())
    await db.review.create({ data: {
      productSlug: product.slug, profileId: profile.id, stars,
      body: pick(openers[mood]) + ' ' + pick(bodies[mood]),
      tags: [...new Set([pick(tags), pick(tags)])],
      pattern: profile.pattern, porosity: profile.porosity, density: profile.density,
      updatedAt: new Date(Date.now() - (count * 37 + i * 11) * 60 * 1000)
    } })
    count++
  }
}
console.log(`Seeded ${profiles.length} demo reviewers and ${count} demo reviews.`)
await db.$disconnect()
