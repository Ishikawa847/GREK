import { describe, expect, test } from 'vitest'
import { traitSlider } from './trait-slider.ts'

describe('traitSlider', () => {
    test('正の極に寄っていれば、右の端から % だけ塗り、印を左から 100−% の位置に置く', () => {
        expect(traitSlider({ pole: 'positive', percent: 72 })).toEqual({
            side: 'right',
            fillPercent: 72,
            markerPercent: 28,
        })
    })

    test('負の極に寄っていれば、左の端から % だけ塗り、印を左から % の位置に置く', () => {
        expect(traitSlider({ pole: 'negative', percent: 64 })).toEqual({
            side: 'left',
            fillPercent: 64,
            markerPercent: 64,
        })
    })

    test('50% なら、寄っている側の端から半分を塗り、印を真ん中に置く', () => {
        expect(traitSlider({ pole: 'positive', percent: 50 })).toEqual({
            side: 'right',
            fillPercent: 50,
            markerPercent: 50,
        })
        expect(traitSlider({ pole: 'negative', percent: 50 })).toEqual({
            side: 'left',
            fillPercent: 50,
            markerPercent: 50,
        })
    })
})
