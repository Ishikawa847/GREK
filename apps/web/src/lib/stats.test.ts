import { describe, expect, test, vi } from 'vitest'
import { MIN_TOTAL_FOR_SHARE, loadStats, sharePer100, typeRatio, typeShare } from './stats.ts'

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

describe('typeRatio', () => {
    test('そのタイプの比率（0〜1）を丸めずに返す。総数が足りないあいだは null', () => {
        expect(typeRatio(stats(2000, [{ code: 'HEPS', count: 129 }]), 'HEPS')).toBeCloseTo(0.0645, 10)
        expect(typeRatio(stats(2000, [{ code: 'HEPS', count: 129 }]), 'ATLK')).toBe(0)
        expect(typeRatio(stats(MIN_TOTAL_FOR_SHARE - 1, [{ code: 'HEPS', count: 1 }]), 'HEPS')).toBeNull()
    })
})

describe('sharePer100', () => {
    test('比率を 100人あたりの人数に一度だけ四捨五入し、その数だけ点を塗って「100人中 ○人」と出す', () => {
        expect(sharePer100(0.063)).toEqual({ filled: 6, lead: '100人中', emphasis: '6人', label: '100人中6人' })
        expect(sharePer100(0.12)).toEqual({ filled: 12, lead: '100人中', emphasis: '12人', label: '100人中12人' })
    })

    test('四捨五入の境目（.5 は切り上げ、.4 は切り捨て。小数1桁の % を経由して二度丸めない）', () => {
        expect(sharePer100(0.065).filled).toBe(7)
        expect(sharePer100(0.064).filled).toBe(6)
        // 6.45%: 小数1桁に丸めてから丸めると 7人になるが、比率から一度だけ丸めて 6人
        expect(sharePer100(0.0645).filled).toBe(6)
        expect(sharePer100(0.005)).toEqual({ filled: 1, lead: '100人中', emphasis: '1人', label: '100人中1人' })
    })

    test('0人になるときは「100人に1人未満」と出し、点は塗らない', () => {
        // 0.45%: 二度丸めると 1人になるが、0人
        expect(sharePer100(0.0045)).toEqual({
            filled: 0,
            lead: '100人に',
            emphasis: '1人未満',
            label: '100人に1人未満',
        })
        expect(sharePer100(0)).toEqual({ filled: 0, lead: '100人に', emphasis: '1人未満', label: '100人に1人未満' })
    })

    test('100人のときは全部塗り、100人を超えない', () => {
        expect(sharePer100(1)).toEqual({ filled: 100, lead: '100人中', emphasis: '100人', label: '100人中100人' })
        expect(sharePer100(0.996).filled).toBe(100)
        expect(sharePer100(1.2).filled).toBe(100)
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
