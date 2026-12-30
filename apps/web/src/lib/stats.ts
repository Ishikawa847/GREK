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

// 全体比率を「100人中 ○人」で見せるための値。人数は %（typeShare の percent）を四捨五入した整数で、100人を超えない。
// 0人になるときは「100人に1人未満」と出し、点は塗らない。filled は 100個の点のうち塗る数、label は図の読み上げ用
export const sharePer100 = (percent: number): { filled: number; lead: string; emphasis: string; label: string } => {
    const people = Math.min(100, Math.max(0, Math.round(percent)))
    const [lead, emphasis] = people === 0 ? ['100人に', '1人未満'] : ['100人中', `${people}人`]
    return { filled: people, lead, emphasis, label: `${lead}${emphasis}` }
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
