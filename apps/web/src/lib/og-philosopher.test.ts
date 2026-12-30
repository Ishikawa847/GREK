import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { AXES } from '../../../api/src/data/axes.ts'
import { PHILOSOPHERS } from '../../../api/src/data/philosophers.ts'
import { TYPES } from '../../../api/src/data/types.ts'
import { typePhilosopher } from './og-philosopher.ts'

const sha256 = (file: string) => createHash('sha256').update(readFileSync(file)).digest('hex')

describe('typePhilosopher', () => {
    test('座標の符号がタイプと一致する哲学者を返す（16タイプに1人ずつ）', () => {
        expect(typePhilosopher('HEPS', AXES, PHILOSOPHERS).id).toBe('thales')
        expect(typePhilosopher('ATLK', AXES, PHILOSOPHERS).id).toBe('pythagoras')
        const ids = TYPES.map((type) => typePhilosopher(type.code, AXES, PHILOSOPHERS).id)
        expect(new Set(ids).size).toBe(TYPES.length)
    })

    test('一致する哲学者がいない・2人以上いるならエラー', () => {
        expect(() => typePhilosopher('HEPS', AXES, [])).toThrow()
        const thales = PHILOSOPHERS.find((philosopher) => philosopher.id === 'thales')!
        expect(() => typePhilosopher('HEPS', AXES, [thales, { ...thales, id: 'socrates' }])).toThrow()
    })
})

describe('OGP 画像の作り直し忘れ（哲学者の画像）', () => {
    test('画像を描いたときの哲学者と画像の内容が、今のデータ・画像と同じ（違えば npm run og:generate -w apps/web）', () => {
        const recorded: unknown = JSON.parse(
            readFileSync(join(import.meta.dirname, '../../public/og/philosophers.json'), 'utf-8'),
        )
        const current = Object.fromEntries(
            TYPES.map((type) => {
                const philosopher = typePhilosopher(type.code, AXES, PHILOSOPHERS)
                const image = join(import.meta.dirname, '../assets', `${philosopher.image}.png`)
                return [type.code, { philosopher: philosopher.id, imageSha256: sha256(image) }]
            }),
        )
        expect(recorded).toEqual(current)
    })
})
