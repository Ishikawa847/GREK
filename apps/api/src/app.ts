import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { bodyLimit } from 'hono/body-limit'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import {
    diagnose,
    InvalidAnswersError,
    oppositeTypeCode,
    SCALE_MAX,
    toPercent,
    typePhilosopher,
    typePoles,
    type Diagnosis,
    type InvalidAnswersReason,
} from '@grek/core'
import type { Store } from './store.ts'

// 有効な設問数より十分大きい上限。巨大な配列を送られても処理しないようにする
const MAX_ANSWERS = 100
// 本文の大きさの上限（100件の回答でも 8KB 程度）。JSON を読む前に弾き、パースの負荷を防ぐ
const MAX_BODY_BYTES = 16 * 1024

// REQUIREMENTS.md 3.5 の形の検証。設問との突き合わせ（抜け・重複・存在しない id）は core の validateAnswers が行う
const answersSchema = z
    .array(
        z.strictObject({
            questionId: z.uuid(),
            value: z.number().int().min(-SCALE_MAX).max(SCALE_MAX),
        }),
    )
    .min(1)
    .max(MAX_ANSWERS)

const idParamSchema = z.object({ id: z.uuid() })

const badRequest = { error: 'invalid_request' } as const

// 回答の不備は理由を返し、それ以外の例外（データの不備など）はそのまま投げて 500 にする
const diagnoseOrReason = (...args: Parameters<typeof diagnose>): Diagnosis | { reason: InvalidAnswersReason } => {
    try {
        return diagnose(...args)
    } catch (error) {
        if (error instanceof InvalidAnswersError) return { reason: error.reason }
        throw error
    }
}

export const createApp = (store: Store) =>
    new Hono()
        .onError((error, c) => {
            // 壊れた JSON など、Hono が投げる 4xx はその状態コードのまま返す（メッセージは返さない）
            if (error instanceof HTTPException && error.status < 500) {
                return c.json(error.status === 400 ? badRequest : { error: 'client_error' }, error.status)
            }
            // 内部の情報を返さない
            console.error(error)
            return c.json({ error: 'internal_error' }, 500)
        })
        .get('/questions', async (c) => {
            const questions = await store.getQuestions()
            // 軸・逆転・決め手は返さない
            return c.json(questions.map(({ id, text }) => ({ id, text })))
        })
        .post(
            '/diagnoses',
            bodyLimit({
                maxSize: MAX_BODY_BYTES,
                onError: (c) => c.json({ error: 'payload_too_large' }, 413),
            }),
            zValidator('json', answersSchema, (result, c) => {
                if (!result.success) return c.json(badRequest, 400)
            }),
            async (c) => {
                const answers = c.req.valid('json')
                const [questions, axes, philosophers] = await Promise.all([
                    store.getQuestions(),
                    store.getAxes(),
                    store.getPhilosophers(),
                ])
                const result = diagnoseOrReason(answers, questions, axes, philosophers)
                if ('reason' in result) return c.json({ error: result.reason }, 400)
                const id = crypto.randomUUID()
                await store.saveDiagnosis({
                    id,
                    typeCode: result.typeCode,
                    sums: result.sums,
                    counts: result.counts,
                    philosopherId: result.philosopherId,
                    answers,
                    createdAt: new Date().toISOString(),
                })
                return c.json({ id }, 201)
            },
        )
        .get(
            '/diagnoses/:id',
            zValidator('param', idParamSchema, (result, c) => {
                if (!result.success) return c.json({ error: 'not_found' }, 404)
            }),
            async (c) => {
                const { id } = c.req.valid('param')
                const diagnosis = await store.getDiagnosis(id)
                if (!diagnosis) return c.json({ error: 'not_found' }, 404)
                const [types, philosophers, axes, poleDescriptions, qualities] = await Promise.all([
                    store.getTypes(),
                    store.getPhilosophers(),
                    store.getAxes(),
                    store.getPoleDescriptions(),
                    store.getTypeQualities(diagnosis.typeCode),
                ])
                const type = types.find((candidate) => candidate.code === diagnosis.typeCode)
                const philosopher = philosophers.find((candidate) => candidate.id === diagnosis.philosopherId)
                if (!type || !philosopher) throw new Error(`master data not found for diagnosis ${id}`)
                // 強み・弱みが欠けていたら、空の節を出さずにエラーにする
                if (qualities.strengths.length === 0 || qualities.weaknesses.length === 0) {
                    throw new Error(`type qualities not found for ${diagnosis.typeCode}`)
                }
                // 寄っている極はタイプコードの文字で決める（50% ちょうどの軸も、同点ルールで選ばれた極にそろう）
                const poles = typePoles(diagnosis.typeCode, axes)
                // 正反対のタイプ（4文字をすべて反対の極にしたタイプ）とその哲学者。見つからなければデータの不備として 500
                const oppositeCode = oppositeTypeCode(diagnosis.typeCode, axes)
                const oppositeType = types.find((candidate) => candidate.code === oppositeCode)
                if (!oppositeType) throw new Error(`opposite type not found for ${diagnosis.typeCode}`)
                const oppositePhilosopher = typePhilosopher(oppositeCode, axes, philosophers)
                // 正反対のタイプの極は、自分のタイプの極の反対
                const oppositePoles = axes.map((axis) => (poles[axis.id] === -1 ? axis.positive : axis.negative))
                const percents = toPercent(diagnosis.sums, diagnosis.counts)
                return c.json({
                    id: diagnosis.id,
                    type: { code: type.code, name: type.name, description: type.description },
                    percents,
                    // 結果画面で % の両端に出す軸の名前と極
                    axes: axes.map(({ id, name, negative, positive, negativeCode, positiveCode }) => ({
                        id,
                        name,
                        negative,
                        positive,
                        negativeCode,
                        positiveCode,
                    })),
                    // 結果画面の性格特性。軸ごとに、寄っている極・その度合い（%）・極の解説
                    traits: axes.map((axis) => {
                        const pole = poles[axis.id] === -1 ? ('negative' as const) : ('positive' as const)
                        return {
                            axisId: axis.id,
                            pole,
                            code: pole === 'negative' ? axis.negativeCode : axis.positiveCode,
                            label: pole === 'negative' ? axis.negative : axis.positive,
                            percent: pole === 'negative' ? 100 - percents[axis.id] : percents[axis.id],
                            description: poleDescriptions[axis.id][pole],
                        }
                    }),
                    // 結果画面に出すタイプの強み・弱み（見出しと1文の説明）
                    strengths: qualities.strengths.map(({ title, description }) => ({ title, description })),
                    weaknesses: qualities.weaknesses.map(({ title, description }) => ({ title, description })),
                    philosopher: {
                        id: philosopher.id,
                        name: philosopher.name,
                        school: philosopher.school ?? null,
                        description: philosopher.description,
                        quote: philosopher.quote,
                        imageKey: philosopher.image,
                    },
                    // 結果画面の「あなたと正反対のタイプ」
                    opposite: {
                        code: oppositeType.code,
                        name: oppositeType.name,
                        description: oppositeType.description,
                        // 4つの極の名前（軸の順）
                        poles: oppositePoles,
                        philosopher: {
                            id: oppositePhilosopher.id,
                            name: oppositePhilosopher.name,
                            imageKey: oppositePhilosopher.image,
                        },
                    },
                    createdAt: diagnosis.createdAt,
                })
            },
        )
        .get('/stats', async (c) => {
            const [types, counts] = await Promise.all([store.getTypes(), store.countByType()])
            const total = [...counts.values()].reduce((sum, count) => sum + count, 0)
            return c.json({
                total,
                types: types.map(({ code }) => {
                    const count = counts.get(code) ?? 0
                    return { code, count, ratio: total === 0 ? 0 : count / total }
                }),
            })
        })

// web から Hono RPC（hc）で型付きで呼ぶための型
export type AppType = ReturnType<typeof createApp>
