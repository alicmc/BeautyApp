import { PrismaClient } from '@prisma/client'
import { randomBytes } from 'node:crypto'
const db = new PrismaClient()
const products = [
 ['ribbon-whip','Ribbon Whip Mousse','Petal Theory','Mousse','rose','Airy foam for lift at the roots and a soft, flexible finish.','Water, aloe leaf juice, glycerin, PVP, panthenol, phenoxyethanol.',['2B','2C','3A','3B'],['Low','Medium'],['Low','Medium'],['Volume','Soft hold']],
 ['cloud-foam','Cloud Foam','Soft Set','Mousse','lilac','A light, cushiony foam for waves and loose spirals.','Water, glycerin, pullulan, marshmallow root extract, phenoxyethanol.',['2A','2B','2C','3A'],['Low','Medium'],['Low','Medium'],['Volume','Frizz control']],
 ['velvet-volume','Velvet Volume','Bloom Club','Mousse','peach','A creamy styling foam for full, defined curls.','Water, glycerin, PVP, panthenol, citric acid.',['3A','3B','3C','4A'],['Medium','High'],['Medium','High'],['Volume','Definition']],
 ['petal-wash','Petal Wash','Petal Theory','Shampoo','rose','A gentle cleanse for curls and coils.','Water, coco-glucoside, glycerin, citric acid, phenoxyethanol.',['3A','3B','3C','4A','4B','4C'],['Low','Medium','High'],['Low','Medium','High'],['Sulfate-free']],
 ['silk-slip','Silk Slip','Soft Set','Conditioner','lilac','A rich detangling conditioner for thirsty lengths.','Water, cetearyl alcohol, behentrimonium chloride, shea butter, phenoxyethanol.',['3B','3C','4A','4B','4C'],['Medium','High'],['Medium','High'],['Moisture','Frizz control']],
 ['jelly-glaze','Jelly Glaze','Bloom Club','Gel','peach','A light styling gel for glossy, defined spirals.','Water, flaxseed extract, PVP, glycerin, phenoxyethanol.',['2C','3A','3B','3C'],['Low','Medium','High'],['Low','Medium','High'],['Definition','Frizz control']],
 ['coil-cream','Coil Cream','Petal Theory','Cream','rose','A buttery cream for soft, moisturized coils.','Water, shea butter, cetearyl alcohol, glycerin, phenoxyethanol.',['3C','4A','4B','4C'],['Medium','High'],['Medium','High'],['Moisture','Soft hold']]
]
try {
  for (const [slug,name,brand,type,tone,description,ingredients,patterns,porosities,densities,tags] of products) {
    const product = {slug,name,brand,type,tone,description,ingredients,patterns,porosities,densities,tags}
    await db.product.upsert({where:{slug},create:product,update:product})
  }
  const examples = [
    ['mila','Mila','3A','Low','Medium','ribbon-whip',5,'My roots stayed lifted, even on day two.','Volume'],
    ['jules','Jules','2C','Medium','Medium','ribbon-whip',4,'Soft waves without a crunchy cast.','Soft hold'],
    ['bea','Bea','3A','Low','Low','cloud-foam',4,'One pump gave my waves a little extra bounce.','Volume'],
    ['nia','Nia','3C','High','High','velvet-volume',5,'My curls felt full and held their shape.','Definition']
  ]
  for (const [id,name,pattern,porosity,density,productSlug,stars,body,tag] of examples) {
    const profile = await db.profile.upsert({where:{id},update:{},create:{id,name,pattern,porosity,density,sessionHash:randomBytes(32).toString('hex')}})
    await db.review.upsert({where:{productSlug_profileId:{productSlug,profileId:profile.id}},update:{},create:{productSlug,profileId:profile.id,pattern,porosity,density,stars,body,tags:[tag]}})
  }
} finally { await db.$disconnect() }
