import { describe, expect, test } from 'vitest'
import { MIN_TOTAL_FOR_SHARE, typeShare } from './stats.ts'

const stats = (total: number, types: { code: string; count: number }[]) => ({
    total,
    types: types.map((type) => ({ ...type, ratio: total === 0 ? 0 : type.count / total })),
})

describe('typeShare', () => {
    test('総数が100件以上なら、そのタイプの割合を小数1桁の%で返す', () => {
        expect(MIN_TOTAL_FOR_SHARE).toBe(100)
        expect(typeShare(stats(100, [{ code: 'HEPS', count: 7 }]), 'HEPS')).toEqual({ percent: 7, total: 100 })
        expect(typeShare(stats(300, [{ code: 'HEPS', count: 19 }]), 'HEPS')).toEqual({ percent: 6.3, total: 300 })
    })

    test('総数が100件未満のあいだは出さない（null）', () => {
        expect(typeShare(stats(99, [{ code: 'HEPS', count: 50 }]), 'HEPS')).toBeNull()
        expect(typeShare(stats(0, []), 'HEPS')).toBeNull()
    })

    test('集計にないタイプは 0%', () => {
        expect(typeShare(stats(120, [{ code: 'ATPS', count: 120 }]), 'HEPS')).toEqual({ percent: 0, total: 120 })
    })
})
