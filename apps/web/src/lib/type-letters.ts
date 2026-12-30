type Axis = { id: string }
type Trait = { axisId: string; code: string; label: string }

// 結果画面のヒーローで、タイプコードを1文字ずつ箱で出すための並び。
// 軸の順に、寄っている極（タイプの文字の極）の文字と名前を返す
export const typeLetters = (axes: readonly Axis[], traits: readonly Trait[]): { code: string; label: string }[] =>
    axes.map((axis) => {
        const trait = traits.find((candidate) => candidate.axisId === axis.id)
        if (!trait) throw new Error(`trait not found for axis ${axis.id}`)
        return { code: trait.code, label: trait.label }
    })
