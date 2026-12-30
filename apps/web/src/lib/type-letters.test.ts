import { describe, expect, test } from 'vitest'
import { traitOf, typeLetters } from './type-letters.ts'

const axes = [{ id: 'good' }, { id: 'knowledge' }]

describe('traitOf', () => {
    test('軸の trait を返し、なければエラーにする', () => {
        const traits = [{ axisId: 'good', code: 'H', label: '快楽・平静' }]
        expect(traitOf(traits, 'good')).toEqual(traits[0])
        expect(() => traitOf(traits, 'knowledge')).toThrow('trait not found for axis knowledge')
    })
})

describe('typeLetters', () => {
    test('軸の順に、寄っている極の文字と名前を返す', () => {
        const traits = [
            { axisId: 'knowledge', code: 'R', label: '理性' },
            { axisId: 'good', code: 'H', label: '快楽・平静' },
        ]
        expect(typeLetters(axes, traits)).toEqual([
            { code: 'H', label: '快楽・平静' },
            { code: 'R', label: '理性' },
        ])
    })

    test('軸に対応する traits がなければエラーにする', () => {
        expect(() => typeLetters(axes, [{ axisId: 'good', code: 'H', label: '快楽・平静' }])).toThrow(
            'trait not found for axis knowledge',
        )
    })
})
