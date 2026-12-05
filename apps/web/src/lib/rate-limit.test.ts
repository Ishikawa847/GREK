import { describe, expect, test, vi } from 'vitest'
import { allowSubmit, submitLimitKey } from './rate-limit.ts'

describe('submitLimitKey', () => {
    test('cf-connecting-ip の IP アドレスを制限のキーにする', () => {
        expect(submitLimitKey(new Headers({ 'cf-connecting-ip': '203.0.113.5' }))).toBe('submit:203.0.113.5')
    })

    test('IP が分からないとき（ローカルの next dev など）は共通のキーにする', () => {
        expect(submitLimitKey(new Headers())).toBe('submit:unknown')
    })
})

describe('allowSubmit', () => {
    test('制限の内なら送信してよい', async () => {
        const limit = vi.fn(async () => ({ success: true }))
        expect(await allowSubmit({ limit }, 'submit:203.0.113.5')).toBe(true)
        expect(limit).toHaveBeenCalledWith({ key: 'submit:203.0.113.5' })
    })

    test('制限を超えたら送信しない', async () => {
        expect(await allowSubmit({ limit: async () => ({ success: false }) }, 'submit:x')).toBe(false)
    })

    test('バインディングがない（設定漏れ）ときは送信を通し、そのことをログに出す', async () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {})
        expect(await allowSubmit(undefined, 'submit:x')).toBe(true)
        expect(error).toHaveBeenCalledWith('rate limit binding SUBMIT_LIMITER is missing')
    })

    test('制限の判定に失敗したら送信を通す（制限のせいで診断できなくならないようにする）', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const limit = async (): Promise<{ success: boolean }> => {
            throw new Error('binding failed')
        }
        expect(await allowSubmit({ limit }, 'submit:x')).toBe(true)
    })
})
