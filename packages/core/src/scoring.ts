import {
    AXIS_IDS,
    type Answer,
    type Axis,
    type AxisId,
    type Coordinate,
    type Philosopher,
    type PhilosopherId,
    type Question,
} from './types.ts'
import { nearestPhilosopher, type PreferredSigns } from './distance.ts'

// 7段階評価の片側の幅（送信値は -3〜+3）。REQUIREMENTS.md 3.1
export const SCALE_MAX = 3

export type AxisRecord = Record<AxisId, number>

export type InvalidAnswersReason = 'missing' | 'duplicate' | 'unknown' | 'invalid_value'

export class InvalidAnswersError extends Error {
    readonly reason: InvalidAnswersReason
    readonly questionId: string

    constructor(reason: InvalidAnswersReason, questionId: string) {
        // 利用者が送った値をメッセージに入れない（ログやレスポンスに出しても安全にする）
        super(`invalid answers: ${reason}`)
        this.name = 'InvalidAnswersError'
        this.reason = reason
        this.questionId = questionId
    }
}

export type Diagnosis = {
    typeCode: string
    sums: AxisRecord
    counts: AxisRecord
    percents: AxisRecord
    coordinate: Coordinate
    philosopherId: PhilosopherId
}

const emptyRecord = (): AxisRecord => ({ good: 0, knowledge: 0, society: 0, stance: 0 })

// 送信値 r を換算値にする。逆転項目は符号を反転する（0 は -0 にしない）
export const toValue = (raw: number, reversed: boolean): number => (reversed && raw !== 0 ? -raw : raw)

// REQUIREMENTS.md 3.5。questions は有効な設問だけを渡す
export const validateAnswers = (answers: readonly Answer[], questions: readonly Question[]): void => {
    const known = new Set(questions.map((question) => question.id))
    const seen = new Set<string>()
    for (const answer of answers) {
        if (!known.has(answer.questionId)) throw new InvalidAnswersError('unknown', answer.questionId)
        if (seen.has(answer.questionId)) throw new InvalidAnswersError('duplicate', answer.questionId)
        if (!Number.isInteger(answer.value) || Math.abs(answer.value) > SCALE_MAX) {
            throw new InvalidAnswersError('invalid_value', answer.questionId)
        }
        seen.add(answer.questionId)
    }
    const missing = questions.find((question) => !seen.has(question.id))
    if (missing) throw new InvalidAnswersError('missing', missing.id)
}

// 判定の前提（データの不備）を確かめる。回答の検証とは別で、違反は利用者の入力ではなく設定の誤り
export const validateDefinitions = (
    questions: readonly Question[],
    axes: readonly Axis[],
    philosophers: readonly Philosopher[],
): void => {
    for (const axisId of AXIS_IDS) {
        if (!axes.some((axis) => axis.id === axisId)) throw new Error(`axis not found: ${axisId}`)
        const tiebreakers = questions.filter((question) => question.axis === axisId && question.isTiebreaker)
        if (tiebreakers.length !== 1) {
            throw new Error(`axis ${axisId} must have exactly one tiebreaker question (found ${tiebreakers.length})`)
        }
    }
    if (philosophers.length === 0) throw new Error('philosophers must not be empty')
}

// 軸ごとの合計 S と設問数 n。回答は validateAnswers を通したものを渡す
export const sumByAxis = (answers: readonly Answer[], questions: readonly Question[]) => {
    const byId = new Map(questions.map((question) => [question.id, question]))
    const sums = emptyRecord()
    const counts = emptyRecord()
    for (const question of questions) counts[question.axis] += 1
    for (const answer of answers) {
        const question = byId.get(answer.questionId)
        if (question) sums[question.axis] += toValue(answer.value, question.reversed)
    }
    return { sums, counts }
}

// S の符号で極を決める。S = 0 なら決め手の設問の換算値の符号、それも 0 なら既定の極（REQUIREMENTS.md 3.4）
export const toTypeCode = (
    sums: AxisRecord,
    answers: readonly Answer[],
    questions: readonly Question[],
    axes: readonly Axis[],
): string =>
    AXIS_IDS.map((axisId) => {
        const axis = axes.find((candidate) => candidate.id === axisId)
        if (!axis) throw new Error(`axis not found: ${axisId}`)
        let sign = Math.sign(sums[axisId])
        if (sign === 0) {
            const tiebreaker = questions.find((question) => question.axis === axisId && question.isTiebreaker)
            const answer = tiebreaker && answers.find((candidate) => candidate.questionId === tiebreaker.id)
            if (tiebreaker && answer) sign = Math.sign(toValue(answer.value, tiebreaker.reversed))
        }
        const pole = sign === 0 ? axis.defaultPole : sign < 0 ? 'negative' : 'positive'
        return pole === 'negative' ? axis.negativeCode : axis.positiveCode
    }).join('')

// 正の極に寄っている割合（0〜100 の整数）。(S + 3n) ÷ 6n × 100（3n = SCALE_MAX * n、6n = 2 * SCALE_MAX * n）
// n = 0 は diagnose 経由では起きない（各軸に決め手が1問ある）。単体で呼ばれたときの防御として中央の 50 にする
export const toPercent = (sums: AxisRecord, counts: AxisRecord): AxisRecord => {
    const result = emptyRecord()
    for (const axisId of AXIS_IDS) {
        const n = counts[axisId]
        result[axisId] = n === 0 ? 50 : Math.round(((sums[axisId] + SCALE_MAX * n) / (2 * SCALE_MAX * n)) * 100)
    }
    return result
}

// 哲学者と同じ -3〜+3 のスケールの座標。S ÷ n
// n = 0 は diagnose 経由では起きない。単体で呼ばれたときの防御として中央の 0 にする
export const toCoordinate = (sums: AxisRecord, counts: AxisRecord): Coordinate => {
    const result = emptyRecord()
    for (const axisId of AXIS_IDS) {
        const n = counts[axisId]
        result[axisId] = n === 0 ? 0 : sums[axisId] / n
    }
    return result
}

// タイプコードの各文字を、軸ごとの極（-1 は負の極、1 は正の極）にする
export const typePoles = (typeCode: string, axes: readonly Axis[]): PreferredSigns =>
    Object.fromEntries(
        AXIS_IDS.map((axisId, index) => {
            const axis = axes.find((candidate) => candidate.id === axisId)
            if (!axis) throw new Error(`axis not found: ${axisId}`)
            const letter = typeCode[index]
            if (letter !== axis.negativeCode && letter !== axis.positiveCode) {
                throw new Error(`invalid type code ${typeCode} for axis ${axisId}`)
            }
            return [axisId, letter === axis.negativeCode ? -1 : 1]
        }),
    )

// タイプコードの各文字を、その軸のもう一方の極の文字にする（例: HEPS ↔ ATLK）。REQUIREMENTS.md 3.7
export const oppositeTypeCode = (typeCode: string, axes: readonly Axis[]): string => {
    if (typeCode.length !== AXIS_IDS.length) throw new Error(`invalid type code length: ${typeCode}`)
    const poles = typePoles(typeCode, axes)
    return AXIS_IDS.map((axisId) => {
        const axis = axes.find((candidate) => candidate.id === axisId)
        if (!axis) throw new Error(`axis not found: ${axisId}`)
        return poles[axisId] === -1 ? axis.positiveCode : axis.negativeCode
    }).join('')
}

// タイプを代表する哲学者。座標の符号が4軸すべてでタイプの極と一致する人物（座標が 0 の軸はどちらとも一致しない）
// 16タイプに1人ずつの前提なので、いない・2人以上ならデータの不備としてエラーにする。REQUIREMENTS.md 3.7
export const typePhilosopher = (
    typeCode: string,
    axes: readonly Axis[],
    philosophers: readonly Philosopher[],
): Philosopher => {
    if (typeCode.length !== AXIS_IDS.length) throw new Error(`invalid type code length: ${typeCode}`)
    const poles = typePoles(typeCode, axes)
    const matched = philosophers.filter((philosopher) =>
        AXIS_IDS.every((axisId) => Math.sign(philosopher.coordinate[axisId]) === poles[axisId]),
    )
    if (matched.length !== 1) {
        throw new Error(`type ${typeCode} must have exactly one philosopher (found ${matched.length})`)
    }
    return matched[0]
}

// 前提と回答の検証 → 合計 → タイプコード・%・座標・近い哲学者
export const diagnose = (
    answers: readonly Answer[],
    questions: readonly Question[],
    axes: readonly Axis[],
    philosophers: readonly Philosopher[],
): Diagnosis => {
    validateDefinitions(questions, axes, philosophers)
    validateAnswers(answers, questions)
    const { sums, counts } = sumByAxis(answers, questions)
    const coordinate = toCoordinate(sums, counts)
    const typeCode = toTypeCode(sums, answers, questions, axes)
    return {
        typeCode,
        sums,
        counts,
        percents: toPercent(sums, counts),
        coordinate,
        // 軸の合計が 0 で距離が同じになったときも、タイプと同じ極の哲学者を選ぶ（#50）
        philosopherId: nearestPhilosopher(coordinate, philosophers, typePoles(typeCode, axes)),
    }
}
