import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildSeedSql } from '../src/db/seed.ts'

// seed のマイグレーションを書き出す。書き出し先は drizzle-kit generate --custom で作った空のファイル
const path = join(import.meta.dirname, '../migrations/0001_seed.sql')
writeFileSync(path, buildSeedSql())
console.log(`wrote ${path}`)
