import { describe, expect, test } from 'vitest'
import { CHOICES, circleSize, countAnswered, SCALE, submitErrorMessage, toAnswers } from './quiz.ts'

const questions = [{ id: 'q1' }, { id: 'q2' }, { id: 'q3' }]

describe('CHOICES', () => {
    test('-3〜+3 の7段階で、中央は 0', () => {
        expect(CHOICES.map((choice) => choice.value)).toEqual([-3, -2, -1, 0, 1, 2, 3])
        // REQUIREMENTS.md 3.1 の表と同じ文言
        expect(CHOICES.map((choice) => choice.label)).toEqual([
            '全く当てはまらない',
            '当てはまらない',
            'やや当てはまらない',
            'どちらでもない',
            'やや当てはまる',
            '当てはまる',
            'とても当てはまる',
        ])
    })
})

describe('SCALE', () => {
    test('画面では左が「とても当てはまる」、右が「全く当てはまらない」の順に並べる', () => {
        expect(SCALE.map((choice) => choice.value)).toEqual([3, 2, 1, 0, -1, -2, -3])
        // 並べ替えるだけで、選択肢の値と文言は CHOICES と同じ
        expect([...SCALE].sort((a, b) => a.value - b.value)).toEqual([...CHOICES])
    })
})

describe('circleSize', () => {
    test('中央がいちばん小さく、両端ほど大きい（左右で同じ大きさ）', () => {
        expect(SCALE.map((choice) => circleSize(choice.value))).toEqual([3, 2, 1, 0, 1, 2, 3])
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

describe('submitErrorMessage', () => {
    const retry = '送信できませんでした。時間をおいて、もう一度お試しください。'

    test('回答の抜けは、全問に答えるよう促す', () => {
        expect(submitErrorMessage(400, 'missing')).toBe('すべての問いに答えてください。')
    })

    test('知らない設問は、読み込み直しを促す', () => {
        expect(submitErrorMessage(400, 'unknown')).toBe('問いが更新されました。ページを読み込み直してください。')
    })

    test('それ以外の 400・413・500 は、時間をおいて再送を促す', () => {
        expect(submitErrorMessage(400, 'invalid_request')).toBe(retry)
        expect(submitErrorMessage(400, 'duplicate')).toBe(retry)
        expect(submitErrorMessage(413, 'payload_too_large')).toBe(retry)
        expect(submitErrorMessage(500, 'internal_error')).toBe(retry)
        expect(submitErrorMessage(502, undefined)).toBe(retry)
    })
})
