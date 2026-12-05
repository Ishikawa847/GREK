import { env } from 'cloudflare:workers'
import { describe, expect, test } from 'vitest'

// 本番の D1 に適用したマイグレーション。wrangler はファイル名で適用済みかを判断するので、書き換えても本番には届かず、
// 手元・テストと本番の DB が食い違う。適用したものは書き換えず、データの変更は新しい番号のマイグレーションで行う（REQUIREMENTS.md 6章）
// 本番に新しいマイグレーションを適用したら、ここに名前と内容のハッシュを足す
const APPLIED_TO_PRODUCTION: Record<string, string> = {
    '0000_init.sql': '6f57b4c45dae52dc8c0356835c1f4c9b91d2071516e1dd271e4195f4feead9bf',
    '0001_seed.sql': 'bbc41c0cae7d5033ede8271330f81ba400e1a8a826bbe1718f1314792211b41b',
}

const sha256 = async (text: string): Promise<string> => {
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
    return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

describe('本番に適用したマイグレーション', () => {
    test.each(Object.entries(APPLIED_TO_PRODUCTION))('%s は消さず、書き換えていない', async (name, hash) => {
        const migration = env.TEST_MIGRATIONS.find((candidate) => candidate.name === name)
        expect(migration, `${name} が migrations にない`).toBeDefined()
        expect(await sha256(migration!.queries.join('\n')), `${name} を書き換えている`).toBe(hash)
    })
})
