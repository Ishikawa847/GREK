import { AXIS_IDS, type AxisId, type Philosopher, type Coordinate, type PhilosopherId } from './types.ts'

export const distance = (a: Coordinate, b: Coordinate): number => {
    let sum: number = 0
    AXIS_IDS.forEach((axis) => (sum += (a[axis] - b[axis]) ** 2))
    return sum
}

// 各軸の優先する極（-1 は負の極、1 は正の極）。タイプで決まった極を渡す
export type PreferredSigns = Partial<Record<AxisId, -1 | 1>>

// 優先する極と座標の符号が一致する軸の数。哲学者の座標が 0 の軸は、どちらの極とも一致しない
const matchingAxes = (coordinate: Coordinate, preferred: PreferredSigns): number =>
    AXIS_IDS.filter((axis) => preferred[axis] !== undefined && Math.sign(coordinate[axis]) === preferred[axis]).length

// 最も近い哲学者。同距離なら優先する極と符号が一致する軸が多い人物、それも同じなら定義順で先の人物（REQUIREMENTS.md 3.3）
export const nearestPhilosopher = (
    target: Coordinate,
    philosophers: readonly Philosopher[],
    preferred: PreferredSigns = {},
): PhilosopherId => {
    const minimum = philosophers.reduce((acc, cur) => {
        const diff = distance(target, cur.coordinate) - distance(target, acc.coordinate)
        if (diff !== 0) return diff < 0 ? cur : acc
        return matchingAxes(cur.coordinate, preferred) > matchingAxes(acc.coordinate, preferred) ? cur : acc
    })
    return minimum.id
}
