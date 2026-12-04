import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin'
import { defineConfig } from 'vitest/config'

// テストは Workers の実行環境（Miniflare）で動かし、D1 にはマイグレーションを適用してから使う
export default defineConfig({
    plugins: [
        cloudflareTest(async () => ({
            wrangler: { configPath: './wrangler.jsonc' },
            miniflare: {
                bindings: { TEST_MIGRATIONS: await readD1Migrations('./migrations') },
            },
        })),
    ],
})
