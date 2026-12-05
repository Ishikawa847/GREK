// 診断の総数がこの件数に届くまでは、タイプの全体比率を出さない（少ない件数の比率は偏って誤解を招くため。REQUIREMENTS.md 10章）
export const MIN_TOTAL_FOR_SHARE = 100

type Stats = { total: number; types: readonly { code: string; count: number }[] }

// そのタイプが全体の何 % か（小数1桁）。総数が足りないあいだは null
export const typeShare = (stats: Stats, code: string): { percent: number; total: number } | null => {
    if (stats.total < MIN_TOTAL_FOR_SHARE) return null
    const count = stats.types.find((type) => type.code === code)?.count ?? 0
    return { percent: Math.round((count / stats.total) * 1000) / 10, total: stats.total }
}
