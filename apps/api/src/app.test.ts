import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { testClient } from 'hono/testing'
import { createApp } from './app.ts'
import { createMemoryStore, type Store } from './store.ts'
import { QUESTIONS } from './data/questions.ts'
import { TYPES } from './data/types.ts'
import { AXES, POLE_DESCRIPTIONS } from './data/axes.ts'
import { TYPE_QUALITIES } from './data/type-qualities.ts'
import { PHILOSOPHERS } from './data/philosophers.ts'

const setup = () => createApp(createMemoryStore())

const postJson = (app: ReturnType<typeof setup>, body: unknown) =>
    app.request('/diagnoses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: typeof body === 'string' ? body : JSON.stringify(body),
    })

// 通常の設問は +3、逆転項目は -3（換算後はすべて +3）→ 全軸が正の極 HEPS
const allPositive = QUESTIONS.map((q) => ({ questionId: q.id, value: q.reversed ? -3 : 3 }))

const diagnoseAndGet = async (app: ReturnType<typeof setup>, answers: unknown) => {
    const res = await postJson(app, answers)
    const { id } = (await res.json()) as { id: string }
    return app.request(`/diagnoses/${id}`)
}

describe('GET /questions', () => {
    test('有効な設問の id と text だけを返す', async () => {
        const res = await setup().request('/questions')
        expect(res.status).toBe(200)
        const body = await res.json()
        expect(body).toEqual(QUESTIONS.map(({ id, text }) => ({ id, text })))
    })

    test('軸・逆転・決め手は返さない', async () => {
        const body = (await (await setup().request('/questions')).json()) as Record<string, unknown>[]
        for (const question of body) expect(Object.keys(question).sort()).toEqual(['id', 'text'])
    })
})

describe('POST /diagnoses', () => {
    test('回答を計算して保存し、UUID の id を 201 で返す', async () => {
        const res = await postJson(setup(), allPositive)
        expect(res.status).toBe(201)
        const { id } = (await res.json()) as { id: string }
        expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
    })

    test.each([
        ['JSON でない', 'not json'],
        ['配列でない', { answers: allPositive }],
        ['空の配列', []],
        ['値が範囲外', allPositive.map((a, i) => (i === 0 ? { ...a, value: 4 } : a))],
        ['値が整数でない', allPositive.map((a, i) => (i === 0 ? { ...a, value: 1.5 } : a))],
        ['値が文字列', allPositive.map((a, i) => (i === 0 ? { ...a, value: '3' } : a))],
        ['questionId が UUID でない', allPositive.map((a, i) => (i === 0 ? { ...a, questionId: 'q1' } : a))],
        ['余計なキーがある', allPositive.map((a, i) => (i === 0 ? { ...a, typeCode: 'HEPS' } : a))],
        ['件数が多すぎる', Array.from({ length: 101 }, () => allPositive[0])],
    ])('形が不正（%s）なら 400', async (_, body) => {
        const res = await postJson(setup(), body)
        expect(res.status).toBe(400)
        expect(await res.json()).toEqual({ error: 'invalid_request' })
    })

    test('回答のない設問があれば 400（missing）', async () => {
        const res = await postJson(setup(), allPositive.slice(1))
        expect(res.status).toBe(400)
        expect(await res.json()).toEqual({ error: 'missing' })
    })

    test('同じ設問への回答が重複すれば 400（duplicate）', async () => {
        const res = await postJson(setup(), [...allPositive, allPositive[0]])
        expect(res.status).toBe(400)
        expect(await res.json()).toEqual({ error: 'duplicate' })
    })

    test('存在しない設問の id があれば 400（unknown）', async () => {
        const unknown = { questionId: '00000000-0000-4000-8000-000000000000', value: 0 }
        const res = await postJson(setup(), [...allPositive, unknown])
        expect(res.status).toBe(400)
        expect(await res.json()).toEqual({ error: 'unknown' })
    })
})

describe('本文の大きさ', () => {
    test('16KB を超える本文は JSON を読む前に 413', async () => {
        const res = await postJson(setup(), `[${' '.repeat(16 * 1024)}]`)
        expect(res.status).toBe(413)
        expect(await res.json()).toEqual({ error: 'payload_too_large' })
    })

    test('ちょうど 16KB の本文は制限を通り、形の検証に進む', async () => {
        const body = `[${' '.repeat(16 * 1024 - 2)}]`
        expect(new TextEncoder().encode(body).length).toBe(16 * 1024)
        const res = await postJson(setup(), body)
        // 空の配列なので形の検証で 400 になる（413 ではない）
        expect(res.status).toBe(400)
        expect(await res.json()).toEqual({ error: 'invalid_request' })
    })
})

describe('予期しないエラー', () => {
    // 500 の経路で出るエラーログをテストの出力に出さない
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
    })
    afterEach(() => {
        vi.restoreAllMocks()
    })

    test('Store が失敗したら 500 を返し、内部の情報を返さない', async () => {
        const broken: Store = {
            ...createMemoryStore(),
            getQuestions: async () => {
                throw new Error('secret connection string')
            },
        }
        const res = await createApp(broken).request('/questions')
        expect(res.status).toBe(500)
        expect(await res.text()).toBe(JSON.stringify({ error: 'internal_error' }))
    })

    test('診断に対応するマスタがなければ 500', async () => {
        const store = createMemoryStore()
        const app = createApp({ ...store, getTypes: async () => [] })
        const res = await diagnoseAndGet(app, allPositive)
        expect(res.status).toBe(500)
        expect(await res.json()).toEqual({ error: 'internal_error' })
    })
})

describe('GET /diagnoses/:id', () => {
    test('タイプ、軸ごとの%、近い哲学者を返す', async () => {
        const res = await diagnoseAndGet(setup(), allPositive)
        expect(res.status).toBe(200)
        const body = (await res.json()) as Record<string, unknown>
        expect(body.type).toEqual({ code: 'HEPS', name: '市場の実験家', description: expect.any(String) })
        expect(body.percents).toEqual({ good: 100, knowledge: 100, society: 100, stance: 100 })
        // 座標 (3, 3, 3, 3) に最も近いのは HEPS のタレス (2, 2, 2, 2)
        expect(body.philosopher).toMatchObject({ id: 'thales', name: 'タレス', imageKey: 'thales' })
    })

    test('全問「どちらでもない」なら 50% と既定の極 ATPS', async () => {
        const neutral = QUESTIONS.map((q) => ({ questionId: q.id, value: 0 }))
        const body = (await (await diagnoseAndGet(setup(), neutral)).json()) as Record<string, unknown>
        expect(body.type).toMatchObject({ code: 'ATPS' })
        expect(body.percents).toEqual({ good: 50, knowledge: 50, society: 50, stance: 50 })
    })

    test('結果画面に出す軸の名前と両端の極を、軸の順で返す', async () => {
        const body = (await (await diagnoseAndGet(setup(), allPositive)).json()) as Record<string, unknown>
        expect(body.axes).toEqual(
            AXES.map(({ id, name, negative, positive, negativeCode, positiveCode }) => ({
                id,
                name,
                negative,
                positive,
                negativeCode,
                positiveCode,
            })),
        )
    })

    test('性格特性として、軸ごとに寄っている極・その度合い・極の解説を返す', async () => {
        const body = (await (await diagnoseAndGet(setup(), allPositive)).json()) as Record<string, unknown>
        expect(body.traits).toEqual(
            AXES.map((axis) => ({
                axisId: axis.id,
                pole: 'positive',
                code: axis.positiveCode,
                label: axis.positive,
                percent: 100,
                description: POLE_DESCRIPTIONS[axis.id].positive,
            })),
        )
    })

    test('全問「どちらでもない」なら、50% の軸はタイプコードの極（既定の極 ATPS）の性格特性にする', async () => {
        const neutral = QUESTIONS.map((q) => ({ questionId: q.id, value: 0 }))
        const body = (await (await diagnoseAndGet(setup(), neutral)).json()) as {
            traits: { axisId: string; pole: string; code: string; percent: number; description: string }[]
        }
        // 既定の極は ATPS（good と knowledge は負の極、society と stance は正の極）
        expect(body.traits.map(({ axisId, pole, code, percent }) => ({ axisId, pole, code, percent }))).toEqual([
            { axisId: 'good', pole: 'negative', code: 'A', percent: 50 },
            { axisId: 'knowledge', pole: 'negative', code: 'T', percent: 50 },
            { axisId: 'society', pole: 'positive', code: 'P', percent: 50 },
            { axisId: 'stance', pole: 'positive', code: 'S', percent: 50 },
        ])
        expect(body.traits[0].description).toBe(POLE_DESCRIPTIONS.good.negative)
    })

    test('負の極に寄った軸は、負の極の度合い（100 から正の極の%を引いた値）を返す', async () => {
        const allNegative = QUESTIONS.map((q) => ({ questionId: q.id, value: q.reversed ? 3 : -3 }))
        const body = (await (await diagnoseAndGet(setup(), allNegative)).json()) as {
            traits: { pole: string; percent: number; label: string }[]
        }
        expect(body.traits.map(({ pole, percent }) => ({ pole, percent }))).toEqual(
            AXES.map(() => ({ pole: 'negative', percent: 100 })),
        )
        expect(body.traits.map(({ label }) => label)).toEqual(AXES.map((axis) => axis.negative))
    })

    test('タイプの強みと弱みを、決めた順で返す', async () => {
        const body = (await (await diagnoseAndGet(setup(), allPositive)).json()) as Record<string, unknown>
        expect(body.strengths).toEqual(TYPE_QUALITIES.HEPS.strengths)
        expect(body.weaknesses).toEqual(TYPE_QUALITIES.HEPS.weaknesses)
    })

    test.each([
        ['両方', { strengths: [], weaknesses: [] }],
        ['強みだけ', { strengths: [], weaknesses: TYPE_QUALITIES.HEPS.weaknesses }],
        ['弱みだけ', { strengths: TYPE_QUALITIES.HEPS.strengths, weaknesses: [] }],
    ])('タイプの強み・弱みが%sないなら 500（空の節を出さない）', async (_, qualities) => {
        const store = createMemoryStore()
        const app = createApp({ ...store, getTypeQualities: async () => qualities })
        const res = await diagnoseAndGet(app, allPositive)
        expect(res.status).toBe(500)
    })

    test('正反対のタイプ（4文字をすべて反対の極にしたタイプ）と、そのタイプの哲学者を返す', async () => {
        const body = (await (await diagnoseAndGet(setup(), allPositive)).json()) as Record<string, unknown>
        const atlk = TYPES.find((type) => type.code === 'ATLK')
        // HEPS の正反対は ATLK。座標の符号がすべて負の哲学者はピタゴラス
        expect(body.opposite).toEqual({
            code: 'ATLK',
            name: atlk?.name,
            description: atlk?.description,
            // ATLK の4つの極の名前（軸の順）
            poles: AXES.map((axis) => axis.negative),
            philosopher: { id: 'pythagoras', name: 'ピタゴラス', imageKey: 'pythagoras' },
        })
    })

    test('全問「どちらでもない」（ATPS）なら、正反対は HELK', async () => {
        const neutral = QUESTIONS.map((q) => ({ questionId: q.id, value: 0 }))
        const body = (await (await diagnoseAndGet(setup(), neutral)).json()) as {
            opposite: { code: string; poles: string[] }
        }
        expect(body.opposite.code).toBe('HELK')
        // good・knowledge は正の極、society・stance は負の極
        expect(body.opposite.poles).toEqual([AXES[0].positive, AXES[1].positive, AXES[2].negative, AXES[3].negative])
    })

    test('正反対のタイプがタイプの一覧になければ 500', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        try {
            const store = createMemoryStore()
            const app = createApp({ ...store, getTypes: async () => TYPES.filter((type) => type.code !== 'ATLK') })
            const res = await diagnoseAndGet(app, allPositive)
            expect(res.status).toBe(500)
        } finally {
            vi.restoreAllMocks()
        }
    })

    test.each([
        ['いない', () => PHILOSOPHERS.filter((philosopher) => philosopher.id !== 'pythagoras')],
        [
            '2人以上いる',
            () => [
                ...PHILOSOPHERS,
                {
                    ...PHILOSOPHERS.find((philosopher) => philosopher.id === 'pythagoras')!,
                    id: 'plato' as const,
                },
            ],
        ],
    ])('正反対のタイプの哲学者が%sなら 500', async (_, philosophers) => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        try {
            const store = createMemoryStore()
            const app = createApp({ ...store, getPhilosophers: async () => philosophers() })
            const res = await diagnoseAndGet(app, allPositive)
            expect(res.status).toBe(500)
        } finally {
            vi.restoreAllMocks()
        }
    })

    test('存在しない id は 404', async () => {
        const res = await setup().request('/diagnoses/00000000-0000-4000-8000-000000000000')
        expect(res.status).toBe(404)
    })

    test('UUID でない id は 404', async () => {
        const res = await setup().request('/diagnoses/1')
        expect(res.status).toBe(404)
    })
})

describe('GET /stats', () => {
    test('診断がなければ全タイプ 0 件', async () => {
        const body = (await (await setup().request('/stats')).json()) as { total: number; types: unknown[] }
        expect(body.total).toBe(0)
        expect(body.types).toEqual(TYPES.map(({ code }) => ({ code, count: 0, ratio: 0 })))
    })

    test('タイプ別の件数と割合を返す', async () => {
        const app = setup()
        const neutral = QUESTIONS.map((q) => ({ questionId: q.id, value: 0 }))
        await postJson(app, allPositive)
        await postJson(app, allPositive)
        await postJson(app, neutral)
        const body = (await (await app.request('/stats')).json()) as {
            total: number
            types: { code: string; count: number; ratio: number }[]
        }
        expect(body.total).toBe(3)
        expect(body.types).toHaveLength(16)
        expect(body.types.find((t) => t.code === 'HEPS')).toEqual({ code: 'HEPS', count: 2, ratio: 2 / 3 })
        expect(body.types.find((t) => t.code === 'ATPS')).toEqual({ code: 'ATPS', count: 1, ratio: 1 / 3 })
    })
})

describe('Hono RPC', () => {
    test('AppType で型付きのクライアントから呼べる', async () => {
        // testClient は hc<AppType> と同じ型でアプリを直接呼ぶ。引数や戻り値の型が合わなければ typecheck で落ちる
        const client = testClient(setup())
        const created = await client.diagnoses.$post({ json: allPositive })
        expect(created.status).toBe(201)
        if (created.status !== 201) return
        const { id } = await created.json()
        const res = await client.diagnoses[':id'].$get({ param: { id } })
        expect(res.status).toBe(200)
        if (res.status !== 200) return
        const body = await res.json()
        expect(body.type.code).toBe('HEPS')
    })
})
