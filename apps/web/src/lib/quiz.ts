// 設問画面の回答の扱い。7段階の値は -3〜+3（REQUIREMENTS.md 3.1）
export const CHOICES = [
    { value: -3, label: 'まったく当てはまらない' },
    { value: -2, label: '当てはまらない' },
    { value: -1, label: 'あまり当てはまらない' },
    { value: 0, label: 'どちらともいえない' },
    { value: 1, label: 'やや当てはまる' },
    { value: 2, label: '当てはまる' },
    { value: 3, label: 'とても当てはまる' },
] as const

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
