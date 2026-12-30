import { describe, expect, test } from 'vitest'
import { PHILOSOPHERS } from '../../../api/src/data/philosophers.ts'
import { TYPES } from '../../../api/src/data/types.ts'
import {
    COPY_FEEDBACK_MS,
    INITIAL_COPY,
    copyMessage,
    copyLink,
    copyReducer,
    resultUrl,
    shareText,
    X_POST_LIMIT,
    xPostLength,
    xShareUrl,
} from './result-share.ts'

const ORIGIN = 'https://grek.example.com'

describe('resultUrl', () => {
    test('オリジンに /result/<id> を付ける', () => {
        expect(resultUrl(ORIGIN, 'abc123')).toBe('https://grek.example.com/result/abc123')
    })

    test('id はパスの1区切りとしてエンコードする', () => {
        expect(resultUrl(ORIGIN, 'a/b?c#d')).toBe('https://grek.example.com/result/a%2Fb%3Fc%23d')
    })
})

describe('shareText', () => {
    test('タイプ名・コード・哲学者の名前を入れ、末尾に #GREK を付ける', () => {
        expect(shareText({ typeName: '市場の実験家', typeCode: 'HEPS', philosopherName: 'タレス' })).toBe(
            '私は「市場の実験家」（HEPS）でした。近い哲学者はタレス。\n#GREK',
        )
    })

    test('長すぎるときは哲学者の文を省く', () => {
        const text = shareText({ typeName: '長'.repeat(110), typeCode: 'HEPS', philosopherName: 'タレス' })
        expect(text).toBe(`私は「${'長'.repeat(110)}」（HEPS）でした。\n#GREK`)
    })
})

describe('xPostLength', () => {
    test('日本語は1文字を2、英数字は1と数え、URL は 23 と数える', () => {
        expect(xPostLength('あa')).toBe(3 + 1 + 23)
    })
})

describe('xShareUrl', () => {
    test('X の投稿画面の URL に、文と URL をエンコードして付ける', () => {
        const url = xShareUrl({ text: '私は「市場の実験家」でした。\n#GREK', url: `${ORIGIN}/result/abc` })
        expect(url).toBe(
            'https://x.com/intent/post?text=' +
                encodeURIComponent('私は「市場の実験家」でした。\n#GREK') +
                '&url=' +
                encodeURIComponent(`${ORIGIN}/result/abc`),
        )
        const parsed = new URL(url)
        expect(parsed.origin).toBe('https://x.com')
        expect(parsed.searchParams.get('text')).toBe('私は「市場の実験家」でした。\n#GREK')
        expect(parsed.searchParams.get('url')).toBe(`${ORIGIN}/result/abc`)
    })

    test('& や # を含む文でも、パラメータが壊れない', () => {
        const parsed = new URL(xShareUrl({ text: 'A&B #C=D', url: `${ORIGIN}/result/x` }))
        expect(parsed.searchParams.get('text')).toBe('A&B #C=D')
        expect(parsed.hash).toBe('')
    })
})

describe('今のデータでの文の長さ', () => {
    test('どのタイプと哲学者の組み合わせでも、X の上限に収まり、哲学者の文を省かない', () => {
        for (const type of TYPES) {
            for (const philosopher of PHILOSOPHERS) {
                const text = shareText({ typeName: type.name, typeCode: type.code, philosopherName: philosopher.name })
                expect(text).toContain(philosopher.name)
                expect(xPostLength(text)).toBeLessThanOrEqual(X_POST_LIMIT)
            }
        }
    })
})

describe('copyReducer と copyMessage', () => {
    test('コピーに成功したら「コピーしました」、失敗したら「コピーできませんでした」、時間がたったら消す', () => {
        const copied = copyReducer(INITIAL_COPY, { type: 'copied' })
        expect(copied.status).toBe('copied')
        expect(copyMessage(copied.status)).toBe('コピーしました')
        const failed = copyReducer(copied, { type: 'failed' })
        expect(failed.status).toBe('failed')
        expect(copyMessage(failed.status)).toBe('コピーできませんでした')
        const reset = copyReducer(failed, { type: 'reset', seq: failed.seq })
        expect(reset.status).toBe('idle')
        expect(copyMessage(reset.status)).toBe('')
    })

    test('押すたびに連番を進める（同じ結果が続いても、表示を出し直してタイマーを延ばす）', () => {
        const first = copyReducer(INITIAL_COPY, { type: 'copied' })
        const second = copyReducer(first, { type: 'copied' })
        expect(second.status).toBe('copied')
        expect(second.seq).toBe(first.seq + 1)
        expect(copyReducer(second, { type: 'failed' }).seq).toBe(second.seq + 1)
    })

    test('前に押した分のタイマーの reset では消さない', () => {
        const first = copyReducer(INITIAL_COPY, { type: 'copied' })
        const second = copyReducer(first, { type: 'copied' })
        expect(copyReducer(second, { type: 'reset', seq: first.seq })).toBe(second)
        expect(copyReducer(second, { type: 'reset', seq: second.seq })).toEqual({ status: 'idle', seq: second.seq })
    })

    test('知らせる時間は2秒ほど', () => {
        expect(COPY_FEEDBACK_MS).toBe(2000)
    })
})

describe('copyLink', () => {
    test('書き込めたら copied', async () => {
        const written: string[] = []
        const result = await copyLink(
            {
                writeText: async (text) => {
                    written.push(text)
                },
            },
            'https://grek.example.com/result/abc',
        )
        expect(result).toBe('copied')
        expect(written).toEqual(['https://grek.example.com/result/abc'])
    })

    test('権限がなく断られたら failed', async () => {
        const result = await copyLink(
            {
                writeText: async () => {
                    throw new Error('NotAllowedError')
                },
            },
            'u',
        )
        expect(result).toBe('failed')
    })

    test('クリップボードの API がなければ failed', async () => {
        expect(await copyLink(undefined, 'u')).toBe('failed')
    })
})
