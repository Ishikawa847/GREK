import { describe, expect, test } from 'vitest'
import { z } from 'zod'
import { AXIS_IDS, validateDefinitions } from '@grek/core'
import { AXES } from './axes.ts'
import { PHILOSOPHERS } from './philosophers.ts'
import { QUESTIONS } from './questions.ts'
import { TYPES } from './types.ts'

// seed の元になるマスタデータの検証（REQUIREMENTS.md 2章・4章・6章）

const unique = (values: readonly string[]) => new Set(values).size === values.length

describe('マスタデータ', () => {
    test('判定の前提を満たす（各軸に決め手がちょうど1問、軸の定義、哲学者がある）', () => {
        expect(() => validateDefinitions(QUESTIONS, AXES, PHILOSOPHERS)).not.toThrow()
    })

    test('軸は AXIS_IDS と同じ順で4本', () => {
        expect(AXES.map((axis) => axis.id)).toEqual([...AXIS_IDS])
    })

    test('コードの文字は REQUIREMENTS.md 2章のとおり', () => {
        expect(AXES.map((axis) => [axis.id, axis.negativeCode, axis.positiveCode])).toEqual([
            ['good', 'A', 'H'],
            ['knowledge', 'T', 'E'],
            ['society', 'L', 'P'],
            ['stance', 'K', 'S'],
        ])
    })

    test('コードの文字は各1文字で、8文字が互いに重ならない', () => {
        const codes = AXES.flatMap((axis) => [axis.negativeCode, axis.positiveCode])
        for (const code of codes) expect(code).toMatch(/^[A-Z]$/)
        expect(unique(codes)).toBe(true)
    })

    test('タイプは16件で、コードは軸の文字の組み合わせと一致する', () => {
        const combinations = AXES.reduce<string[]>(
            (prefixes, axis) => prefixes.flatMap((p) => [p + axis.negativeCode, p + axis.positiveCode]),
            [''],
        )
        expect(TYPES).toHaveLength(16)
        expect(TYPES.map((type) => type.code).sort()).toEqual(combinations.sort())
    })

    test('全問「どちらでもない」のタイプ（既定の極）は ATPS', () => {
        const code = AXES.map((axis) => (axis.defaultPole === 'negative' ? axis.negativeCode : axis.positiveCode))
        expect(code.join('')).toBe('ATPS')
    })

    test('設問の id は API の検証（z.uuid）を通り、重複しない', () => {
        for (const question of QUESTIONS) expect(z.uuid().safeParse(question.id).success).toBe(true)
        expect(unique(QUESTIONS.map((question) => question.id))).toBe(true)
    })

    test('設問は1軸5問・全20問（REQUIREMENTS.md 1章）', () => {
        expect(QUESTIONS).toHaveLength(20)
        for (const axisId of AXIS_IDS) expect(QUESTIONS.filter((q) => q.axis === axisId)).toHaveLength(5)
    })

    test('各軸に逆転項目が1〜2問ある', () => {
        for (const axisId of AXIS_IDS) {
            const reversed = QUESTIONS.filter((q) => q.axis === axisId && q.reversed).length
            expect(reversed, axisId).toBeGreaterThanOrEqual(1)
            expect(reversed, axisId).toBeLessThanOrEqual(2)
        }
    })

    test('決め手の設問は逆転項目にしない（「当てはまる」がそのまま正の極になる問いで決める）', () => {
        for (const question of QUESTIONS.filter((q) => q.isTiebreaker)) expect(question.reversed).toBe(false)
    })

    test('同じ軸の設問が続かない', () => {
        for (let i = 1; i < QUESTIONS.length; i++) expect(QUESTIONS[i].axis).not.toBe(QUESTIONS[i - 1].axis)
    })

    test('仮の設問が残っていない', () => {
        for (const question of QUESTIONS) expect(question.text).not.toContain('（仮）')
    })

    test('軸ごとの設問数がそろっている', () => {
        const counts = AXIS_IDS.map((axisId) => QUESTIONS.filter((question) => question.axis === axisId).length)
        expect(new Set(counts).size).toBe(1)
    })

    test('哲学者の id は重複せず、座標は -3〜+3 の整数', () => {
        expect(unique(PHILOSOPHERS.map((philosopher) => philosopher.id))).toBe(true)
        for (const philosopher of PHILOSOPHERS) {
            for (const value of Object.values(philosopher.coordinate)) {
                expect(Number.isInteger(value) && Math.abs(value) <= 3).toBe(true)
            }
        }
    })
})
