// 設問画面の回答の扱い。7段階の値は -3〜+3（REQUIREMENTS.md 3.1）
export const CHOICES = [
    { value: -3, label: '全く当てはまらない' },
    { value: -2, label: '当てはまらない' },
    { value: -1, label: 'やや当てはまらない' },
    { value: 0, label: 'どちらでもない' },
    { value: 1, label: 'やや当てはまる' },
    { value: 2, label: '当てはまる' },
    { value: 3, label: 'とても当てはまる' },
] as const

type Choice = (typeof CHOICES)[number]

// 画面での並び。左が「とても当てはまる」、右が「全く当てはまらない」
export const SCALE: readonly Choice[] = [...CHOICES].reverse()

export type CircleSize = 0 | 1 | 2 | 3

// 円の大きさの段階（0〜3）。中央がいちばん小さく、両端ほど大きい。CSS の size-0〜size-3 に対応する
export const circleSize = (value: Choice['value']): CircleSize => Math.abs(value) as CircleSize

export type Values = Readonly<Record<string, number>>

export type AnswerInput = { questionId: string; value: number }

export const countAnswered = (questions: readonly { id: string }[], values: Values): number =>
    questions.filter((question) => Object.hasOwn(values, question.id)).length

// 全問に答えていれば設問の順で送信の形にする。1問でも抜けていれば null（全問必須）
export const toAnswers = (questions: readonly { id: string }[], values: Values): AnswerInput[] | null => {
    const answers: AnswerInput[] = []
    for (const question of questions) {
        const value = values[question.id]
        if (value === undefined) return null
        answers.push({ questionId: question.id, value })
    }
    return answers
}

// api の応答（201 以外）を利用者向けの文言にする。理由は api が返す error（core の InvalidAnswersReason など）
export const submitErrorMessage = (status: number, error: unknown): string => {
    if (status === 400 && error === 'missing') return 'すべての問いに答えてください。'
    if (status === 400 && error === 'unknown') return '問いが更新されました。ページを読み込み直してください。'
    return '送信できませんでした。時間をおいて、もう一度お試しください。'
}

export const SUBMIT_LIMITED_MESSAGE = '短い間に何度も送信されました。1分ほどおいてから、もう一度お試しください。'
