import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { TYPES } from '../../../api/src/data/types.ts'
import { OG_SIZE, ogImagePath, resultMetadata } from './og.ts'

// PNG の IHDR から幅と高さを読む
const pngSize = (file: string) => {
    const data = readFileSync(file)
    expect(data.subarray(1, 4).toString('ascii')).toBe('PNG')
    return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) }
}

describe('OGP 画像（public/og）', () => {
    test.each(TYPES.map((type) => type.code))('%s の画像が 1200×630 である', (code) => {
        expect(pngSize(join(import.meta.dirname, '../../public', ogImagePath(code)))).toEqual(OG_SIZE)
    })
})

describe('OGP 画像の作り直し忘れ', () => {
    test('画像を描いたときのタイプ名が、今の TYPES と同じ（違えば npm run og:generate -w apps/web）', () => {
        const manifest: unknown = JSON.parse(
            readFileSync(join(import.meta.dirname, '../../public/og/manifest.json'), 'utf-8'),
        )
        expect(manifest).toEqual(Object.fromEntries(TYPES.map((type) => [type.code, type.name])))
    })
})

describe('ogImagePath', () => {
    test('タイプコードから画像のパスを作る', () => {
        expect(ogImagePath('HEPS')).toBe('/og/HEPS.png')
    })

    test('タイプコードの形でない値は使わない', () => {
        expect(() => ogImagePath('../x')).toThrow()
        expect(() => ogImagePath('heps')).toThrow()
    })
})

describe('resultMetadata', () => {
    const type = { code: 'HEPS', name: '市場の実験家', description: '人と関わりながら試して確かめる' }

    test('タイトルと説明を結果ごとに出し、OGP 画像はタイプの画像を指す', () => {
        const metadata = resultMetadata(type, 'https://example.com')
        expect(metadata.title).toBe('あなたは「市場の実験家」（HEPS）｜manteia')
        expect(metadata.description).toBe(type.description)
        expect(metadata.metadataBase?.toString()).toBe('https://example.com/')
        expect(metadata.openGraph).toMatchObject({
            title: 'あなたは「市場の実験家」（HEPS）｜manteia',
            description: type.description,
            images: [{ url: '/og/HEPS.png', ...OG_SIZE, alt: '市場の実験家（HEPS）' }],
        })
        expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', images: ['/og/HEPS.png'] })
    })
})
