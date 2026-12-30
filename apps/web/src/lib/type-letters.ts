type Axis = { id: string }
type Trait = { axisId: string; code: string; label: string }

// 軸の trait（寄っている極）を返す。なければ、空の表示を出さずにエラーにする
export const traitOf = <T extends Pick<Trait, 'axisId'>>(traits: readonly T[], axisId: string): T => {
    const trait = traits.find((candidate) => candidate.axisId === axisId)
    if (!trait) throw new Error(`trait not found for axis ${axisId}`)
    return trait
}

// 結果画面のヒーローで、タイプコードを1文字ずつ箱で出すための並び。
// 軸の順に、寄っている極（タイプの文字の極）の文字と名前を返す
export const typeLetters = (axes: readonly Axis[], traits: readonly Trait[]): { code: string; label: string }[] =>
    axes.map((axis) => {
        const trait = traitOf(traits, axis.id)
        return { code: trait.code, label: trait.label }
    })

type PoleAxis = { id: string; negative: string; positive: string; negativeCode: string; positiveCode: string }

// タイプコードの各文字を、軸の順にその極の名前にする（正反対のタイプの4つの極を出すため）。
// 長さが合わない・軸にない文字なら、誤った名前を出さずにエラーにする
export const typeCodePoleLabels = (axes: readonly PoleAxis[], typeCode: string): string[] => {
    if (typeCode.length !== axes.length) throw new Error(`invalid type code ${typeCode}`)
    return axes.map((axis, index) => {
        const letter = typeCode[index]
        if (letter === axis.negativeCode) return axis.negative
        if (letter === axis.positiveCode) return axis.positive
        throw new Error(`invalid type code ${typeCode} for axis ${axis.id}`)
    })
}
