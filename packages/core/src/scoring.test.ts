import { describe, expect, test } from 'vitest'
import type { Answer, Axis, Coordinate, Philosopher, PhilosopherId, Question } from './types.ts'
import {
    diagnose,
    InvalidAnswersError,
    oppositeTypeCode,
    sumByAxis,
    toCoordinate,
    toPercent,
    toTypeCode,
    toValue,
    typePhilosopher,
    typePoles,
    validateAnswers,
    validateDefinitions,
} from './scoring.ts'

// 実データに依存させず、ダミーの設問・哲学者でロジックだけを確認する
// 軸とコードの文字は REQUIREMENTS.md 2章のもの

const axes: readonly Axis[] = [
    {
        id: 'good',
        name: '善の所在',
        negative: '禁欲・徳',
        positive: '快楽・平静',
        negativeCode: 'A',
        positiveCode: 'H',
        defaultPole: 'negative',
    },
    {
        id: 'knowledge',
        name: '知の源泉',
        negative: '観想・理論',
        positive: '経験・実践',
        negativeCode: 'T',
        positiveCode: 'E',
        defaultPole: 'negative',
    },
    {
        id: 'society',
        name: '社会との距離',
        negative: '隠遁・自足',
        positive: '参与・義務',
        negativeCode: 'L',
        positiveCode: 'P',
        defaultPole: 'positive',
    },
    {
        id: 'stance',
        name: '世界への構え',
        negative: '秩序への信頼',
        positive: '懐疑・吟味',
        negativeCode: 'K',
        positiveCode: 'S',
        defaultPole: 'positive',
    },
]

// 各軸3問。1問目が決め手、3問目が逆転項目
const questions: readonly Question[] = axes.flatMap((axis) => [
    { id: `${axis.id}-1`, axis: axis.id, text: '', reversed: false, isTiebreaker: true },
    { id: `${axis.id}-2`, axis: axis.id, text: '', reversed: false, isTiebreaker: false },
    { id: `${axis.id}-3`, axis: axis.id, text: '', reversed: true, isTiebreaker: false },
])

const allAnswers = (value: (question: Question) => number): Answer[] =>
    questions.map((question) => ({ questionId: question.id, value: value(question) }))

// 軸ごとに [決め手, 通常, 逆転] の送信値を指定する
const answersByAxis = (values: Record<string, readonly [number, number, number]>): Answer[] =>
    axes.flatMap((axis) => values[axis.id].map((value, i) => ({ questionId: `${axis.id}-${i + 1}`, value })))

const zeros = { good: 0, knowledge: 0, society: 0, stance: 0 }
const threes = { good: 3, knowledge: 3, society: 3, stance: 3 }

const philosopher = (id: PhilosopherId, coordinate: Partial<Coordinate>): Philosopher => ({
    id,
    name: id,
    coordinate: { ...zeros, ...coordinate },
    description: '',
    image: '',
    quote: '',
})

describe('toValue', () => {
    test('通常の設問は送信値のまま', () => {
        expect(toValue(3, false)).toBe(3)
        expect(toValue(-2, false)).toBe(-2)
    })

    test('逆転項目は符号を反転する', () => {
        expect(toValue(3, true)).toBe(-3)
        expect(toValue(-1, true)).toBe(1)
    })

    test('逆転項目でも 0 は 0（-0 にしない）', () => {
        expect(Object.is(toValue(0, true), 0)).toBe(true)
    })
})

describe('sumByAxis', () => {
    test('全問「とても当てはまる」で、逆転項目が正しく反転する', () => {
        // 各軸 +3 +3 -3 = +3
        expect(
            sumByAxis(
                allAnswers(() => 3),
                questions,
            ),
        ).toEqual({
            sums: { good: 3, knowledge: 3, society: 3, stance: 3 },
            counts: threes,
        })
    })

    test('設問数 n は軸ごとの設問の数', () => {
        expect(
            sumByAxis(
                allAnswers(() => 0),
                questions,
            ).counts,
        ).toEqual(threes)
    })
})

describe('toTypeCode', () => {
    test('合計の符号で極を決める', () => {
        expect(toTypeCode({ good: -1, knowledge: 2, society: -9, stance: 4 }, [], questions, axes)).toBe('AELS')
        expect(toTypeCode({ good: 5, knowledge: -3, society: 1, stance: -2 }, [], questions, axes)).toBe('HTPK')
    })

    test('S = 0 の軸は、決め手の設問の符号どおりの文字になる', () => {
        // 決め手 +2、通常 -1、逆転 +1（換算 -1）→ S = 0、決め手は正
        const answers = answersByAxis({
            good: [2, -1, 1],
            knowledge: [-2, 1, -1],
            society: [-1, 2, 1],
            stance: [1, -3, -2],
        })
        const { sums } = sumByAxis(answers, questions)
        expect(sums).toEqual(zeros)
        expect(toTypeCode(sums, answers, questions, axes)).toBe('HTLS')
    })

    test('決め手が逆転項目なら、逆転処理後の符号で決める', () => {
        const reversedTiebreaker = questions.map((question) =>
            question.id === 'good-1' ? { ...question, reversed: true } : question,
        )
        // good: 決め手 +2（換算 -2）、通常 +1、逆転 -1（換算 +1）→ S = 0、決め手は負
        const answers = answersByAxis({
            good: [2, 1, -1],
            knowledge: [0, 0, 0],
            society: [0, 0, 0],
            stance: [0, 0, 0],
        })
        const { sums } = sumByAxis(answers, reversedTiebreaker)
        expect(sums.good).toBe(0)
        expect(toTypeCode(sums, answers, reversedTiebreaker, axes)[0]).toBe('A')
    })

    test('S = 0 かつ決め手も 0 の軸は、既定の極になる', () => {
        // 決め手 0、通常 +2、逆転 +2（換算 -2）→ S = 0
        const answers = answersByAxis({
            good: [0, 2, 2],
            knowledge: [0, -1, -1],
            society: [0, 3, 3],
            stance: [0, -2, -2],
        })
        const { sums } = sumByAxis(answers, questions)
        expect(sums).toEqual(zeros)
        expect(toTypeCode(sums, answers, questions, axes)).toBe('ATPS')
    })
})

describe('toPercent', () => {
    test('(S + 3n) ÷ 6n × 100 を整数に四捨五入する', () => {
        // n = 3: S = 1 → 10/18 = 55.6% → 56、S = -4 → 5/18 = 27.8% → 28
        expect(toPercent({ good: 1, knowledge: -4, society: 0, stance: 9 }, threes)).toEqual({
            good: 56,
            knowledge: 28,
            society: 50,
            stance: 100,
        })
    })

    test('全問最大で 100、最小で 0', () => {
        const max = sumByAxis(
            allAnswers((q) => (q.reversed ? -3 : 3)),
            questions,
        )
        const min = sumByAxis(
            allAnswers((q) => (q.reversed ? 3 : -3)),
            questions,
        )
        expect(toPercent(max.sums, max.counts)).toEqual({ good: 100, knowledge: 100, society: 100, stance: 100 })
        expect(toPercent(min.sums, min.counts)).toEqual(zeros)
    })

    test('設問のない軸は NaN にならず 50', () => {
        expect(toPercent(zeros, { ...threes, stance: 0 }).stance).toBe(50)
    })
})

describe('toCoordinate', () => {
    test('S ÷ n で -3〜+3 の座標にする', () => {
        expect(toCoordinate({ good: 9, knowledge: -9, society: 3, stance: 0 }, threes)).toEqual({
            good: 3,
            knowledge: -3,
            society: 1,
            stance: 0,
        })
    })

    test('設問のない軸は NaN にならず 0', () => {
        expect(toCoordinate(zeros, { ...threes, stance: 0 }).stance).toBe(0)
    })
})

describe('validateAnswers', () => {
    const valid = allAnswers(() => 1)

    test('正しい回答ならエラーにしない', () => {
        expect(() => validateAnswers(valid, questions)).not.toThrow()
    })

    test('回答のない設問があればエラー', () => {
        expect(() => validateAnswers(valid.slice(1), questions)).toThrow(InvalidAnswersError)
    })

    test('同じ設問への回答が2つ以上あればエラー', () => {
        expect(() => validateAnswers([...valid, valid[0]], questions)).toThrow(
            expect.objectContaining({ reason: 'duplicate' }),
        )
    })

    test('存在しない設問の id があればエラー', () => {
        expect(() => validateAnswers([...valid, { questionId: 'unknown', value: 0 }], questions)).toThrow(
            expect.objectContaining({ reason: 'unknown' }),
        )
    })

    test.each([4, -4, 1.5, Number.NaN])('値 %s は -3〜+3 の整数でないのでエラー', (value) => {
        const answers = valid.map((answer, i) => (i === 0 ? { ...answer, value } : answer))
        expect(() => validateAnswers(answers, questions)).toThrow(expect.objectContaining({ reason: 'invalid_value' }))
    })

    test('エラーには理由を持たせる', () => {
        try {
            validateAnswers(valid.slice(1), questions)
            expect.unreachable()
        } catch (error) {
            expect(error).toBeInstanceOf(InvalidAnswersError)
            expect((error as InvalidAnswersError).reason).toBe('missing')
        }
    })
})

describe('validateDefinitions', () => {
    const philosophers = [philosopher('zeno', {})]

    test('正しい定義ならエラーにしない', () => {
        expect(() => validateDefinitions(questions, axes, philosophers)).not.toThrow()
    })

    test('決め手の設問がない軸があればエラー', () => {
        const noTiebreaker = questions.map((q) => (q.id === 'good-1' ? { ...q, isTiebreaker: false } : q))
        expect(() => validateDefinitions(noTiebreaker, axes, philosophers)).toThrow(/good/)
    })

    test('決め手の設問が2問以上ある軸があればエラー', () => {
        const twoTiebreakers = questions.map((q) => (q.id === 'stance-2' ? { ...q, isTiebreaker: true } : q))
        expect(() => validateDefinitions(twoTiebreakers, axes, philosophers)).toThrow(/stance/)
    })

    test('軸の定義が欠けていればエラー', () => {
        expect(() => validateDefinitions(questions, axes.slice(1), philosophers)).toThrow(/good/)
    })

    test('哲学者が空ならエラー', () => {
        expect(() => validateDefinitions(questions, axes, [])).toThrow(/philosophers/)
    })
})

describe('diagnose', () => {
    const philosophers = [
        philosopher('epicurus', { good: 3, society: -3 }),
        philosopher('zeno', { good: -3, society: 3 }),
    ]

    test('全問「どちらでもない」で、全軸 50%・全軸が既定の極（ATPS）になる', () => {
        const result = diagnose(
            allAnswers(() => 0),
            questions,
            axes,
            philosophers,
        )
        expect(result.typeCode).toBe('ATPS')
        expect(result.percents).toEqual({ good: 50, knowledge: 50, society: 50, stance: 50 })
    })

    test('座標 S/n が -3〜+3 に収まり、近い哲学者を選ぶ', () => {
        // good は正の極、society は負の極に振り切る → epicurus に近い
        const answers = answersByAxis({
            good: [3, 3, -3],
            knowledge: [0, 0, 0],
            society: [-3, -3, 3],
            stance: [0, 0, 0],
        })
        const result = diagnose(answers, questions, axes, philosophers)
        expect(result.coordinate).toEqual({ good: 3, knowledge: 0, society: -3, stance: 0 })
        expect(result.philosopherId).toBe('epicurus')
        expect(result.typeCode).toBe('HTLS')
    })

    // 軸の合計が 0 だと、その軸の両側の哲学者と距離が同じになる。タイプと同じ極の哲学者を選ぶ（#50）
    const sameDistance = [
        philosopher('plato', { good: -2, knowledge: 2, society: 2, stance: 2 }),
        philosopher('epicurus', { good: 2, knowledge: 2, society: 2, stance: 2 }),
    ]

    test('軸の合計が 0 のときは、決め手の設問で決めた極の哲学者を選ぶ', () => {
        // good は 決め手 +1、通常 -1、逆転 0 で合計 0 → 決め手で H。定義順で先の plato（A）ではなく epicurus（H）
        const answers = answersByAxis({
            good: [1, -1, 0],
            knowledge: [3, 3, -3],
            society: [3, 3, -3],
            stance: [3, 3, -3],
        })
        const result = diagnose(answers, questions, axes, sameDistance)
        expect(result.coordinate.good).toBe(0)
        expect(result.typeCode).toBe('HEPS')
        expect(result.philosopherId).toBe('epicurus')
    })

    test('軸の合計も決め手も 0 のときは、既定の極の哲学者を選ぶ', () => {
        // good は全て 0 → 既定の極 A。定義順を逆にしても plato（A）
        const answers = answersByAxis({
            good: [0, 0, 0],
            knowledge: [3, 3, -3],
            society: [3, 3, -3],
            stance: [3, 3, -3],
        })
        const result = diagnose(answers, questions, axes, [...sameDistance].reverse())
        expect(result.typeCode).toBe('AEPS')
        expect(result.philosopherId).toBe('plato')
    })

    test('合計が 0 の軸が2本あっても、タイプの極の哲学者を選ぶ', () => {
        // good は決め手で H、stance は決め手も 0 で既定の S。同距離の4人から HxxS の人物を選ぶ
        const answers = answersByAxis({
            good: [1, -1, 0],
            knowledge: [3, 3, -3],
            society: [3, 3, -3],
            stance: [0, 0, 0],
        })
        const fourCorners = [
            philosopher('plato', { good: -2, knowledge: 2, society: 2, stance: -2 }),
            philosopher('zeno', { good: -2, knowledge: 2, society: 2, stance: 2 }),
            philosopher('aristotle', { good: 2, knowledge: 2, society: 2, stance: -2 }),
            philosopher('epicurus', { good: 2, knowledge: 2, society: 2, stance: 2 }),
        ]
        const result = diagnose(answers, questions, axes, fourCorners)
        expect(result.typeCode).toBe('HEPS')
        expect(result.philosopherId).toBe('epicurus')
    })

    test('typePoles は軸にない文字のタイプコードを受け付けない', () => {
        expect(() => typePoles('XEPS', axes)).toThrow()
    })

    test('回答が不正なら計算せずにエラー', () => {
        expect(() => diagnose([], questions, axes, philosophers)).toThrow(InvalidAnswersError)
    })
})

describe('oppositeTypeCode', () => {
    // 16タイプ（各軸の2文字の組み合わせ）
    const allTypeCodes = axes.reduce<string[]>(
        (codes, axis) => codes.flatMap((code) => [code + axis.negativeCode, code + axis.positiveCode]),
        [''],
    )

    test('各文字を軸のもう一方の極にする（HEPS ↔ ATLK）', () => {
        expect(oppositeTypeCode('HEPS', axes)).toBe('ATLK')
        expect(oppositeTypeCode('ATLK', axes)).toBe('HEPS')
    })

    test('極が混ざったタイプも各文字を反対にする（ATPS ↔ HELK）', () => {
        expect(oppositeTypeCode('ATPS', axes)).toBe('HELK')
        expect(oppositeTypeCode('HELK', axes)).toBe('ATPS')
    })

    test('2回求めると元のタイプに戻る', () => {
        for (const code of allTypeCodes) {
            expect(oppositeTypeCode(oppositeTypeCode(code, axes), axes)).toBe(code)
        }
    })

    test('16タイプすべてで、正反対も16タイプのどれかになり、重ならない', () => {
        expect(allTypeCodes).toHaveLength(16)
        const opposites = allTypeCodes.map((code) => oppositeTypeCode(code, axes))
        for (const opposite of opposites) expect(allTypeCodes).toContain(opposite)
        expect(new Set(opposites).size).toBe(16)
        // 自分自身が正反対になるタイプはない
        allTypeCodes.forEach((code, index) => expect(opposites[index]).not.toBe(code))
    })

    test.each(['', 'HEP', 'HEPSX', 'XEPS', 'HEPA', 'heps'])('不正なタイプコード %j はエラー', (code) => {
        expect(() => oppositeTypeCode(code, axes)).toThrow()
    })

    test('軸の定義が欠けていればエラー', () => {
        expect(() => oppositeTypeCode('HEPS', axes.slice(0, 3))).toThrow()
    })
})

describe('typePhilosopher', () => {
    const fourPeople = [
        philosopher('thales', { good: 2, knowledge: 2, society: 2, stance: 2 }),
        philosopher('pythagoras', { good: -2, knowledge: -2, society: -2, stance: -2 }),
        philosopher('plato', { good: -2, knowledge: -2, society: 2, stance: -2 }),
        philosopher('socrates', { good: -2, knowledge: -2, society: 2, stance: 2 }),
    ]

    test('座標の符号がタイプの極とすべて一致する哲学者を返す', () => {
        expect(typePhilosopher('HEPS', axes, fourPeople).id).toBe('thales')
        expect(typePhilosopher('ATLK', axes, fourPeople).id).toBe('pythagoras')
        expect(typePhilosopher('ATPK', axes, fourPeople).id).toBe('plato')
    })

    test('一致する哲学者がいなければエラー', () => {
        expect(() => typePhilosopher('HELK', axes, fourPeople)).toThrow()
    })

    test('座標が 0 の軸は、どちらの極とも一致しない', () => {
        const onAxis = [philosopher('zeno', { good: 0, knowledge: 2, society: 2, stance: 2 })]
        expect(() => typePhilosopher('HEPS', axes, onAxis)).toThrow()
        expect(() => typePhilosopher('AEPS', axes, onAxis)).toThrow()
    })

    test('一致する哲学者が2人以上いればエラー', () => {
        const twins = [...fourPeople, philosopher('epicurus', { good: 1, knowledge: 1, society: 1, stance: 1 })]
        expect(() => typePhilosopher('HEPS', axes, twins)).toThrow()
    })

    test('不正なタイプコードはエラー', () => {
        expect(() => typePhilosopher('XEPS', axes, fourPeople)).toThrow()
    })
})
