import { describe, expect, test, vi } from 'vitest'
import { MIN_TOTAL_FOR_SHARE, loadStats, typeShare } from './stats.ts'

const stats = (total: number, types: { code: string; count: number }[]) => ({
    total,
    types: types.map((type) => ({ ...type, ratio: total === 0 ? 0 : type.count / total })),
})

describe('typeShare', () => {
    test('総数が100件以上なら、そのタイプの割合を小数1桁の%で返す', () => {
        expect(MIN_TOTAL_FOR_SHARE).toBe(100)
        expect(typeShare(stats(100, [{ code: 'HEPS', count: 7 }]), 'HEPS')).toEqual({ percent: 7, total: 100 })
        expect(typeShare(stats(300, [{ code: 'HEPS', count: 19 }]), 'HEPS')).toEqual({ percent: 6.3, total: 300 })
        expect(typeShare(stats(300, [{ code: 'HEPS', count: 2 }]), 'HEPS')).toEqual({ percent: 0.7, total: 300 })
    })

    test('総数が100件未満のあいだは出さない（null）', () => {
        expect(typeShare(stats(99, [{ code: 'HEPS', count: 50 }]), 'HEPS')).toBeNull()
        expect(typeShare(stats(0, []), 'HEPS')).toBeNull()
    })

    test('集計にないタイプは 0%', () => {
        expect(typeShare(stats(120, [{ code: 'ATPS', count: 120 }]), 'HEPS')).toEqual({ percent: 0, total: 120 })
    })
})

describe('loadStats', () => {
    const body = stats(120, [{ code: 'HEPS', count: 120 }])

    test('取れたら集計を返す', async () => {
        expect(await loadStats(async () => ({ ok: true, status: 200, json: async () => body }))).toEqual(body)
    })

    test('api がエラーを返したら null（比率を出さない）', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        expect(await loadStats(async () => ({ ok: false, status: 500, json: async () => body }))).toBeNull()
    })

    test('呼び出しが失敗したら null', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        expect(
            await loadStats(async () => {
                throw new Error('binding failed')
            }),
        ).toBeNull()
    })
})
