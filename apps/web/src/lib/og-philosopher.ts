// OGP 画像に描く、タイプの哲学者を選ぶ（scripts/generate-og.ts とテストだけで使う。画面からは読まない）
// 哲学者は16タイプに1人ずつ置き、座標の符号がタイプの極と一致する（REQUIREMENTS.md 4章）
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

type AxisLike = { id: string; negativeCode: string; positiveCode: string }
type PhilosopherLike = { id: string; name: string; image: string; coordinate: Readonly<Record<string, number>> }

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

// 哲学者の画像のパス（src/assets/<image>.png）
export const philosopherImagePath = (assetsDir: string, image: string) => join(assetsDir, `${image}.png`)

// OGP 画像に描いた哲学者の記録（public/og/philosophers.json）。描くものが変わると記録も変わるので、作り直し忘れをテストで見つけられる
export const ogPhilosopherRecord = (
    types: readonly { code: string }[],
    axes: readonly AxisLike[],
    philosophers: readonly PhilosopherLike[],
    assetsDir: string,
) =>
    Object.fromEntries(
        types.map((type) => {
            const philosopher = typePhilosopher(type.code, axes, philosophers)
            const imageSha256 = createHash('sha256')
                .update(readFileSync(philosopherImagePath(assetsDir, philosopher.image)))
                .digest('hex')
            return [type.code, { philosopher: philosopher.id, name: philosopher.name, imageSha256 }]
        }),
    )
