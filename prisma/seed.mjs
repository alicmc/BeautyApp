import { readFile } from 'node:fs/promises'
import { PrismaClient } from '@prisma/client'
const products = JSON.parse(await readFile(new URL('./catalog.json', import.meta.url), 'utf8'))
if (products.length !== 100 || new Set(products.map(p => p.slug)).size !== products.length ||
    products.some((p, i) => p.bestsellerRank !== i + 1)) {
  throw new Error('Expected 100 unique products in bestseller order.')
}
const db = new PrismaClient()
try {
  await db.$transaction(products.map((product, index) => {
    const tone = ['rose','lilac','peach'][index % 3]
    const data = { ...product, tone }
    return db.product.upsert({ where: { slug: product.slug }, create: data, update: data })
  }))
} finally {
  await db.$disconnect()
}
