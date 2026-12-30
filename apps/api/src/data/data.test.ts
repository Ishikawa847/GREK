import { describe, expect, test } from 'vitest'
import { z } from 'zod'
import {
    AXIS_IDS,
    nearestPhilosopher,
    oppositeTypeCode,
    typePhilosopher,
    typePoles,
    validateDefinitions,
    type Coordinate,
} from '@grek/core'
import { AXES, POLE_DESCRIPTIONS } from './axes.ts'
import { PHILOSOPHERS } from './philosophers.ts'
import { QUESTIONS } from './questions.ts'
import { QUALITIES_PER_KIND, TYPE_QUALITIES } from './type-qualities.ts'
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

    // 16タイプと哲学者は1対1（#47）。各軸の座標は ±2 にそろえ、座標の符号でタイプが決まるようにする
    const PHILOSOPHER_OF_TYPE: Record<string, string> = {
        ATLK: 'pythagoras',
        ATLS: 'pyrrho',
        ATPK: 'plato',
        ATPS: 'socrates',
        AELK: 'heraclitus',
        AELS: 'diogenes',
        AEPK: 'zeno',
        AEPS: 'crates',
        HTLK: 'democritus',
        HTLS: 'timon',
        HTPK: 'plutarch',
        HTPS: 'protagoras',
        HELK: 'epicurus',
        HELS: 'aristippus',
        HEPK: 'aristotle',
        HEPS: 'thales',
    }
    // 座標は ±2 なので 0 にはならない（0 の扱いは #50）
    const typeCodeOf = (coordinate: Coordinate) =>
        AXES.map((axis) => (coordinate[axis.id] < 0 ? axis.negativeCode : axis.positiveCode)).join('')

    test('哲学者は16人で、各軸の座標は ±2', () => {
        expect(PHILOSOPHERS).toHaveLength(16)
        for (const philosopher of PHILOSOPHERS) {
            for (const value of Object.values(philosopher.coordinate)) expect(Math.abs(value), philosopher.id).toBe(2)
        }
    })

    test('16タイプすべてで、タイプの哲学者と正反対のタイプの哲学者が1人ずつ決まる（結果画面の「正反対のタイプ」）', () => {
        for (const { code } of TYPES) {
            expect(typePhilosopher(code, AXES, PHILOSOPHERS).id, code).toBe(PHILOSOPHER_OF_TYPE[code])
            const opposite = oppositeTypeCode(code, AXES)
            expect(TYPES.map((type) => type.code)).toContain(opposite)
            expect(typePhilosopher(opposite, AXES, PHILOSOPHERS).id, opposite).toBe(PHILOSOPHER_OF_TYPE[opposite])
        }
    })

    test('座標の符号から決まるタイプが、タイプごとに決めた哲学者と一致する', () => {
        const actual = Object.fromEntries(PHILOSOPHERS.map((p) => [typeCodeOf(p.coordinate), p.id]))
        expect(actual).toEqual(PHILOSOPHER_OF_TYPE)
    })

    // 符号だけでなく、実際の選び方（距離）でもタイプの人物が選ばれることを見る。各軸の強さ 1〜3 のすべての組み合わせで試す
    test('タイプの範囲のどの点でも、いちばん近い哲学者はそのタイプの哲学者', () => {
        const strengths = [1, 2, 3]
        for (const type of TYPES) {
            const signs = AXES.map((axis, index) => (type.code[index] === axis.negativeCode ? -1 : 1))
            const points = signs.reduce<number[][]>(
                (prefixes, sign) => prefixes.flatMap((p) => strengths.map((v) => [...p, sign * v])),
                [[]],
            )
            for (const point of points) {
                const target = Object.fromEntries(AXES.map((axis, index) => [axis.id, point[index]])) as Coordinate
                expect(nearestPhilosopher(target, PHILOSOPHERS), `${type.code} ${point.join(',')}`).toBe(
                    PHILOSOPHER_OF_TYPE[type.code],
                )
            }
        }
    })

    // 軸の合計が 0（座標 0）でも、タイプの極を渡せばそのタイプの哲学者になる（#50）
    test('座標 0 の軸がある点でも、タイプの極を渡せばそのタイプの哲学者', () => {
        const strengths = [0, 1, 3]
        for (const type of TYPES) {
            const signs = AXES.map((axis, index) => (type.code[index] === axis.negativeCode ? -1 : 1))
            const points = signs.reduce<number[][]>(
                (prefixes, sign) => prefixes.flatMap((p) => strengths.map((v) => [...p, sign * v])),
                [[]],
            )
            for (const point of points) {
                const target = Object.fromEntries(AXES.map((axis, index) => [axis.id, point[index]])) as Coordinate
                expect(
                    nearestPhilosopher(target, PHILOSOPHERS, typePoles(type.code, AXES)),
                    `${type.code} ${point.join(',')}`,
                ).toBe(PHILOSOPHER_OF_TYPE[type.code])
            }
        }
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

describe('極の解説', () => {
    test('4軸の両極に、空でない解説がある', () => {
        expect(Object.keys(POLE_DESCRIPTIONS)).toEqual(AXES.map((axis) => axis.id))
        for (const { negative, positive } of Object.values(POLE_DESCRIPTIONS)) {
            expect(negative.trim()).not.toBe('')
            expect(positive.trim()).not.toBe('')
        }
    })
})

describe('強み・弱み', () => {
    test('16タイプすべてに、決めた数の強み・弱みがある（タイプの順と同じ）', () => {
        expect(Object.keys(TYPE_QUALITIES)).toEqual(TYPES.map((type) => type.code))
        for (const { strengths, weaknesses } of Object.values(TYPE_QUALITIES)) {
            expect(strengths).toHaveLength(QUALITIES_PER_KIND)
            expect(weaknesses).toHaveLength(QUALITIES_PER_KIND)
        }
    })

    test('見出しと説明は空でなく、見出しはタイプの中で重ならない', () => {
        for (const { strengths, weaknesses } of Object.values(TYPE_QUALITIES)) {
            const items = [...strengths, ...weaknesses]
            for (const { title, description } of items) {
                expect(title.trim()).not.toBe('')
                expect(description.trim()).not.toBe('')
            }
            expect(new Set(items.map((item) => item.title)).size).toBe(items.length)
        }
    })
})
