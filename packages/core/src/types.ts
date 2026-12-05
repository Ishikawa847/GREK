export const AXIS_IDS = ['good', 'knowledge', 'society', 'stance'] as const
export type AxisId = (typeof AXIS_IDS)[number]
export type Pole = 'negative' | 'positive'
export type Axis = {
    id: AxisId
    name: string
    negative: string
    positive: string
    // タイプコードの文字（REQUIREMENTS.md 2章）
    negativeCode: string
    positiveCode: string
    // 合計も決め手の設問も 0 のときに使う極（REQUIREMENTS.md 3.4）
    defaultPole: Pole
}
export type Coordinate = Record<AxisId, number>
export const PHILOSOPHER_IDS = [
    'socrates',
    'plato',
    'aristotle',
    'epicurus',
    'diogenes',
    'zeno',
    'pythagoras',
    'pyrrho',
    'heraclitus',
    'crates',
    'democritus',
    'timon',
    'plutarch',
    'protagoras',
    'aristippus',
    'thales',
] as const
export type PhilosopherId = (typeof PHILOSOPHER_IDS)[number]
// 1問で1軸だけを測る7段階評価の設問
export type Question = {
    id: string
    axis: AxisId
    text: string
    // 「当てはまる」と答えると負の極に加点される設問
    reversed: boolean
    // 軸の合計が 0 のときに極を決める設問（各軸にちょうど1問）
    isTiebreaker: boolean
}
export type Philosopher = {
    id: PhilosopherId
    name: string
    school?: string
    coordinate: Coordinate
    description: string
    image: string
    quote: string
}

// value は送信値 r（-3〜+3 の整数。逆転処理の前）
export type Answer = {
    questionId: string
    value: number
}
