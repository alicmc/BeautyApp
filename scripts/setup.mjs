import { copyFileSync, constants } from 'node:fs'
import { execFileSync } from 'node:child_process'
try {
  copyFileSync('.env.example', '.env', constants.COPYFILE_EXCL)
} catch (error) {
  if (error.code !== 'EEXIST') throw error
}
for (const args of [['generate'], ['migrate', 'deploy']]) {
  execFileSync('node_modules/.bin/prisma', args, { stdio: 'inherit' })
}
await import('../prisma/seed.mjs')
