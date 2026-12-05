import { describe, expect, test } from 'vitest'
import { CHOICES, countAnswered, toAnswers } from './quiz.ts'

const questions = [{ id: 'q1' }, { id: 'q2' }, { id: 'q3' }]

describe('CHOICES', () => {
    test('-3〜+3 の7段階で、中央は 0', () => {
        expect(CHOICES.map((choice) => choice.value)).toEqual([-3, -2, -1, 0, 1, 2, 3])
        expect(new Set(CHOICES.map((choice) => choice.label)).size).toBe(7)
    })
})

describe('countAnswered', () => {
    test('設問にある回答だけを数える', () => {
        expect(countAnswered(questions, {})).toBe(0)
        expect(countAnswered(questions, { q1: 0, q3: -3, other: 1 })).toBe(2)
    })
})

describe('toAnswers', () => {
    test('全問に答えていれば、設問の順で送信の形にする', () => {
        expect(toAnswers(questions, { q3: 3, q1: -1, q2: 0 })).toEqual([
            { questionId: 'q1', value: -1 },
            { questionId: 'q2', value: 0 },
            { questionId: 'q3', value: 3 },
        ])
    })

    test('1問でも抜けていれば null（全問必須）', () => {
        expect(toAnswers(questions, { q1: 1, q2: 1 })).toBeNull()
    })

    test('設問にない回答は送らない', () => {
        expect(toAnswers(questions, { q1: 1, q2: 1, q3: 1, other: 2 })).toHaveLength(3)
    })
})
