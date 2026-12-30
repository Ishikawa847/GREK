import { env } from 'cloudflare:workers'
import { describe, expect, test } from 'vitest'

// 本番の D1 に適用したマイグレーション。書き換えても本番には届かず食い違うので、書き換えない（REQUIREMENTS.md 6章）
// 本番に新しく適用したら名前とハッシュを足す。ハッシュは env.TEST_MIGRATIONS の queries を '\n' で連結した SHA-256
const APPLIED_TO_PRODUCTION: Record<string, string> = {
    '0000_init.sql': '6f57b4c45dae52dc8c0356835c1f4c9b91d2071516e1dd271e4195f4feead9bf',
    '0001_seed.sql': 'bbc41c0cae7d5033ede8271330f81ba400e1a8a826bbe1718f1314792211b41b',
    '0002_philosophers_16.sql': '29f96858289d843d6ad1d6e5945c8f4c0951fc1e3b2e7031ee0927402ecaee1a',
    '0003_pole_descriptions.sql': 'eaa1495217a947b0c0432519e666fcc8337568a5b8464be4ffbe720beeaaa8e5',
    '0004_type_qualities.sql': '73f6a88bdfcc7f3fc43d552f7e93ebaa16f17ae9506e2c94c692fa5c60112026',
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
