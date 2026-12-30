// OGP 画像に描く、タイプの哲学者を選ぶ（scripts/generate-og.ts とテストで使う）
// 哲学者は16タイプに1人ずつ置き、座標の符号がタイプの極と一致する（REQUIREMENTS.md 4章）

type AxisLike = { id: string; negativeCode: string; positiveCode: string }
type PhilosopherLike = { id: string; image: string; coordinate: Readonly<Record<string, number>> }

const signCode = (axis: AxisLike, value: number) =>
    value < 0 ? axis.negativeCode : value > 0 ? axis.positiveCode : undefined

export const typePhilosopher = <P extends PhilosopherLike>(
    code: string,
    axes: readonly AxisLike[],
    philosophers: readonly P[],
): P => {
    const matches = philosophers.filter((philosopher) =>
        axes.every((axis, index) => signCode(axis, philosopher.coordinate[axis.id] ?? 0) === code[index]),
    )
    if (matches.length !== 1) throw new Error(`expected exactly one philosopher for ${code}, got ${matches.length}`)
    return matches[0]
}
