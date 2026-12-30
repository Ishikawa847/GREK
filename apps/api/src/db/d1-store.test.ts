import { applyD1Migrations, createExecutionContext, waitOnExecutionContext } from 'cloudflare:test'
import { env } from 'cloudflare:workers'
import { beforeEach, describe, expect, test } from 'vitest'
import { createApp } from '../app.ts'
import { AXES, POLE_DESCRIPTIONS } from '../data/axes.ts'
import { PHILOSOPHERS } from '../data/philosophers.ts'
import { QUESTIONS } from '../data/questions.ts'
import { TYPE_QUALITIES, type Quality } from '../data/type-qualities.ts'
import { TYPES } from '../data/types.ts'
import worker from '../worker.ts'
import { createD1Store } from './d1-store.ts'

// D1 の中身はテストの間で引き継がれるので、毎回マイグレーション（テーブルと seed）を適用したうえで、
// テストが書き換える部分（診断と設問の有効・無効）を初期状態に戻す
beforeEach(async () => {
    await applyD1Migrations(env.DB, env.TEST_MIGRATIONS)
    await env.DB.batch([
        env.DB.prepare('DELETE FROM diagnosis_answers'),
        env.DB.prepare('DELETE FROM diagnoses'),
        // src/data にある設問だけを有効に戻す（マイグレーションで無効にした設問は無効のまま）
        env.DB.prepare(`UPDATE questions SET active = 1 WHERE id IN (${QUESTIONS.map(() => '?').join(', ')})`).bind(
            ...QUESTIONS.map((q) => q.id),
        ),
    ])
})

const allPositive = QUESTIONS.map((q) => ({ questionId: q.id, value: q.reversed ? -3 : 3 }))

const sampleDiagnosis = (id: string, typeCode = 'HEPS') => ({
    id,
    typeCode,
    sums: { good: 6, knowledge: 6, society: 6, stance: 6 },
    counts: { good: 2, knowledge: 2, society: 2, stance: 2 },
    philosopherId: 'aristotle' as const,
    answers: allPositive,
    createdAt: '2026-12-05T00:00:00.000Z',
})

describe('seed', () => {
    test('マスタは src/data と同じ内容・同じ順で入っている', async () => {
        const store = createD1Store(env.DB)
        expect(await store.getAxes()).toEqual(AXES)
        expect(await store.getPhilosophers()).toEqual(PHILOSOPHERS)
        expect(await store.getQuestions()).toEqual(QUESTIONS)
        expect(await store.getTypes()).toEqual(TYPES)
    })

    test('強み・弱みは src/data と同じ内容・同じ順で入っている', async () => {
        const { results } = await env.DB.prepare(
            `SELECT q.type_code, q.kind, q.title, q.description FROM type_qualities q
             JOIN types t ON t.code = q.type_code ORDER BY t.sort_order, q.kind, q.sort_order`,
        ).all<{ type_code: string; kind: 'strength' | 'weakness'; title: string; description: string }>()
        const fromDb: Record<string, { strengths: Quality[]; weaknesses: Quality[] }> = {}
        for (const row of results) {
            const entry = (fromDb[row.type_code] ??= { strengths: [], weaknesses: [] })
            entry[row.kind === 'strength' ? 'strengths' : 'weaknesses'].push({
                title: row.title,
                description: row.description,
            })
        }
        expect(fromDb).toEqual(TYPE_QUALITIES)
        expect(Object.keys(fromDb)).toEqual(Object.keys(TYPE_QUALITIES))
    })

    test('極の解説は src/data と同じ内容で入っている', async () => {
        const { results } = await env.DB.prepare(
            'SELECT id, negative_description, positive_description FROM axes ORDER BY sort_order',
        ).all<{ id: string; negative_description: string; positive_description: string }>()
        expect(
            Object.fromEntries(
                results.map((row) => [
                    row.id,
                    { negative: row.negative_description, positive: row.positive_description },
                ]),
            ),
        ).toEqual(POLE_DESCRIPTIONS)
        expect(Object.keys(POLE_DESCRIPTIONS)).toEqual(AXES.map((axis) => axis.id))
    })
})

describe('createD1Store', () => {
    test('タイプの強み・弱みを、決めた順で返す', async () => {
        const store = createD1Store(env.DB)
        expect(await store.getTypeQualities('HEPS')).toEqual(TYPE_QUALITIES.HEPS)
        expect(await store.getTypeQualities('ATLK')).toEqual(TYPE_QUALITIES.ATLK)
    })

    test('強み・弱みのないタイプは空で返す', async () => {
        expect(await createD1Store(env.DB).getTypeQualities('ZZZZ')).toEqual({ strengths: [], weaknesses: [] })
    })

    test('極の解説を軸ごとに返す', async () => {
        expect(await createD1Store(env.DB).getPoleDescriptions()).toEqual(POLE_DESCRIPTIONS)
    })

    test('極の解説が空（列の既定値のまま）なら、エラーにする', async () => {
        await env.DB.prepare("UPDATE axes SET positive_description = '' WHERE id = 'stance'").run()
        try {
            await expect(createD1Store(env.DB).getPoleDescriptions()).rejects.toThrow(/stance/)
        } finally {
            await env.DB.prepare('UPDATE axes SET positive_description = ? WHERE id = ?')
                .bind(POLE_DESCRIPTIONS.stance.positive, 'stance')
                .run()
        }
    })

    test('強み・弱みは、種類が strength / weakness 以外か、存在しないタイプなら DB が拒否する', async () => {
        const insert = (typeCode: string, kind: string) =>
            env.DB.prepare(
                "INSERT INTO type_qualities (type_code, kind, sort_order, title, description) VALUES (?, ?, 99, 't', 'd')",
            )
                .bind(typeCode, kind)
                .run()
        await expect(insert('ATLK', 'other')).rejects.toThrow(/CHECK/)
        await expect(insert('ZZZZ', 'strength')).rejects.toThrow(/FOREIGN KEY/)
    })

    test('無効な設問は返さない', async () => {
        await env.DB.prepare('UPDATE questions SET active = 0 WHERE id = ?').bind(QUESTIONS[0].id).run()
        const questions = await createD1Store(env.DB).getQuestions()
        expect(questions.map((q) => q.id)).toEqual(QUESTIONS.slice(1).map((q) => q.id))
    })

    test('診断と回答を保存して読み出せる', async () => {
        const store = createD1Store(env.DB)
        const diagnosis = sampleDiagnosis('11111111-1111-4111-8111-111111111111')
        await store.saveDiagnosis(diagnosis)
        expect(await store.getDiagnosis(diagnosis.id)).toEqual({
            ...diagnosis,
            answers: expect.arrayContaining(diagnosis.answers),
        })
        const { count } = (await env.DB.prepare('SELECT COUNT(*) AS count FROM diagnosis_answers').first()) as {
            count: number
        }
        expect(count).toBe(QUESTIONS.length)
    })

    test('有効な決め手の設問を同じ軸に2問は入れられない', async () => {
        const insert = env.DB.prepare(
            "INSERT INTO questions (id, axis_id, text, reversed, is_tiebreaker, sort_order, active) VALUES (?, 'good', '', 0, 1, 99, 1)",
        ).bind('55555555-5555-4555-8555-555555555555')
        await expect(insert.run()).rejects.toThrow(/UNIQUE/)
    })

    test('無効な決め手の設問なら、同じ軸に追加できる（入れ替えの途中を許す）', async () => {
        const id = '66666666-6666-4666-8666-666666666666'
        const insert = env.DB.prepare(
            "INSERT INTO questions (id, axis_id, text, reversed, is_tiebreaker, sort_order, active) VALUES (?, 'good', '', 0, 1, 99, 0)",
        ).bind(id)
        await expect(insert.run()).resolves.toBeTruthy()
        await env.DB.prepare('DELETE FROM questions WHERE id = ?').bind(id).run()
    })

    test('回答の値が -3〜+3 の外なら DB が拒否する', async () => {
        const store = createD1Store(env.DB)
        const id = '77777777-7777-4777-8777-777777777777'
        const broken = { ...sampleDiagnosis(id), answers: [{ questionId: QUESTIONS[0].id, value: 4 }] }
        await expect(store.saveDiagnosis(broken)).rejects.toThrow(/CHECK/)
        expect(await store.getDiagnosis(id)).toBeUndefined()
    })

    test('存在しない id は undefined', async () => {
        expect(await createD1Store(env.DB).getDiagnosis('22222222-2222-4222-8222-222222222222')).toBeUndefined()
    })

    test('回答の保存に失敗したら、診断も保存しない', async () => {
        const store = createD1Store(env.DB)
        const id = '33333333-3333-4333-8333-333333333333'
        // 存在しない設問への回答は外部キー制約で失敗する
        const broken = {
            ...sampleDiagnosis(id),
            answers: [...allPositive, { questionId: '00000000-0000-4000-8000-000000000000', value: 0 }],
        }
        await expect(store.saveDiagnosis(broken)).rejects.toThrow()
        expect(await store.getDiagnosis(id)).toBeUndefined()
    })

    test('タイプ別の件数を数える', async () => {
        const store = createD1Store(env.DB)
        await store.saveDiagnosis(sampleDiagnosis('44444444-4444-4444-8444-444444444441'))
        await store.saveDiagnosis(sampleDiagnosis('44444444-4444-4444-8444-444444444442'))
        await store.saveDiagnosis(sampleDiagnosis('44444444-4444-4444-8444-444444444443', 'ATPS'))
        expect(await store.countByType()).toEqual(
            new Map([
                ['HEPS', 2],
                ['ATPS', 1],
            ]),
        )
    })
})

describe('API と D1', () => {
    test('診断を送って、結果と集計を D1 から返す', async () => {
        const app = createApp(createD1Store(env.DB))
        const created = await app.request('/diagnoses', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(allPositive),
        })
        expect(created.status).toBe(201)
        const { id } = (await created.json()) as { id: string }

        const result = (await (await app.request(`/diagnoses/${id}`)).json()) as Record<string, unknown>
        expect(result.type).toMatchObject({ code: 'HEPS' })
        expect(result.percents).toEqual({ good: 100, knowledge: 100, society: 100, stance: 100 })
        expect(result.philosopher).toMatchObject({ id: 'thales', imageKey: 'thales' })

        const stats = (await (await app.request('/stats')).json()) as {
            total: number
            types: { code: string; count: number }[]
        }
        expect(stats.total).toBe(1)
        expect(stats.types.find((t) => t.code === 'HEPS')?.count).toBe(1)
    })

    test('Workers のエントリは D1 の Store で応答する', async () => {
        const ctx = createExecutionContext()
        const res = await worker.fetch(new Request('http://api.local/questions'), env, ctx)
        await waitOnExecutionContext(ctx)
        expect(res.status).toBe(200)
        expect(await res.json()).toEqual(QUESTIONS.map(({ id, text }) => ({ id, text })))
    })
})
