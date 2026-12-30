type Trait = { pole: 'negative' | 'positive'; percent: number }

// 結果画面の性格特性のスライダー。負の極は左、正の極は右に置き、寄っている側の端から
// 寄っている極の %（fillPercent）だけ塗る。印は塗りの境目に置き、markerPercent は左の端からの位置
export const traitSlider = (trait: Trait): { side: 'left' | 'right'; fillPercent: number; markerPercent: number } =>
    trait.pole === 'negative'
        ? { side: 'left', fillPercent: trait.percent, markerPercent: trait.percent }
        : { side: 'right', fillPercent: trait.percent, markerPercent: 100 - trait.percent }
