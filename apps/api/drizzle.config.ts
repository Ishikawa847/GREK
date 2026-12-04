import { defineConfig } from 'drizzle-kit'

// マイグレーションの SQL を生成するだけに使う。適用は wrangler d1 migrations で行う
export default defineConfig({
    dialect: 'sqlite',
    schema: './src/db/schema.ts',
    out: './migrations',
})
