// 診断の総数がこの件数に届くまでは、タイプの全体比率を出さない（少ない件数の比率は偏って誤解を招くため。REQUIREMENTS.md 10章）
export const MIN_TOTAL_FOR_SHARE = 100

// GET /stats の応答のうち、ここで使う部分
export type Stats = { total: number; types: readonly { code: string; ratio: number }[] }

// そのタイプが全体の何 % か（api の ratio を小数1桁の%に丸める）。総数が足りないあいだは null
export const typeShare = (stats: Stats, code: string): { percent: number; total: number } | null => {
    if (stats.total < MIN_TOTAL_FOR_SHARE) return null
    const ratio = stats.types.find((type) => type.code === code)?.ratio ?? 0
    return { percent: Math.round(ratio * 1000) / 10, total: stats.total }
}

// 集計を取る。取れなくても結果は出したいので、失敗したら null にして比率を出さない
export const loadStats = async (
    fetchStats: () => Promise<{ ok: boolean; status: number; json: () => Promise<Stats> }>,
): Promise<Stats | null> => {
    try {
        const res = await fetchStats()
        if (!res.ok) throw new Error(`failed to load stats: ${res.status}`)
        return await res.json()
    } catch (error) {
        console.error(error)
        return null
    }
}
