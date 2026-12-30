import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { AXES } from '../../../api/src/data/axes.ts'
import { PHILOSOPHERS } from '../../../api/src/data/philosophers.ts'
import { TYPES } from '../../../api/src/data/types.ts'
import { ogPhilosopherRecord, typePhilosopher } from './og-philosopher.ts'

const ASSETS_DIR = join(import.meta.dirname, '../assets')

describe('typePhilosopher', () => {
    test('座標の符号がタイプと一致する哲学者を返す（16タイプに1人ずつ）', () => {
        expect(typePhilosopher('HEPS', AXES, PHILOSOPHERS).id).toBe('thales')
        expect(typePhilosopher('ATLK', AXES, PHILOSOPHERS).id).toBe('pythagoras')
        const ids = TYPES.map((type) => typePhilosopher(type.code, AXES, PHILOSOPHERS).id)
        expect(new Set(ids).size).toBe(TYPES.length)
    })

    test('一致する哲学者がいない・2人以上いるならエラー', () => {
        expect(() => typePhilosopher('HEPS', AXES, [])).toThrow('got 0')
        const thales = PHILOSOPHERS.find((philosopher) => philosopher.id === 'thales')!
        expect(() => typePhilosopher('HEPS', AXES, [thales, { ...thales, id: 'thales-copy' }])).toThrow('got 2')
    })
})

describe('ogPhilosopherRecord', () => {
    test('タイプごとに、描いた哲学者の id・名前・画像の内容のハッシュを記録する', () => {
        const record = ogPhilosopherRecord(TYPES, AXES, PHILOSOPHERS, ASSETS_DIR)
        expect(Object.keys(record)).toEqual(TYPES.map((type) => type.code))
        expect(record.HEPS).toEqual({
            philosopher: 'thales',
            name: 'タレス',
            imageSha256: expect.stringMatching(/^[0-9a-f]{64}$/),
        })
    })

    test('哲学者の名前が変われば、記録も変わる（名前を直して作り直し忘れたら、下のテストで落ちる）', () => {
        const renamed = PHILOSOPHERS.map((philosopher) =>
            philosopher.id === 'thales' ? { ...philosopher, name: '別の名前' } : philosopher,
        )
        expect(ogPhilosopherRecord(TYPES, AXES, renamed, ASSETS_DIR)).not.toEqual(
            ogPhilosopherRecord(TYPES, AXES, PHILOSOPHERS, ASSETS_DIR),
        )
    })
})

describe('OGP 画像の作り直し忘れ（哲学者）', () => {
    test('画像を描いたときの哲学者・名前・画像の内容が、今のデータ・画像と同じ（違えば npm run og:generate -w apps/web）', () => {
        const recorded: unknown = JSON.parse(
            readFileSync(join(import.meta.dirname, '../../public/og/philosophers.json'), 'utf-8'),
        )
        expect(recorded).toEqual(ogPhilosopherRecord(TYPES, AXES, PHILOSOPHERS, ASSETS_DIR))
    })
})
