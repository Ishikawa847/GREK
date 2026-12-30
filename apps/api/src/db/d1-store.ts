import { asc, count, eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/d1'
import type { Axis, AxisId, Philosopher, PhilosopherId, Question } from '@grek/core'
import type { PoleDescriptions, Store } from '../store.ts'
import * as schema from './schema.ts'

// D1 を使う Store。行は core の型に詰め替えて返す
export const createD1Store = (d1: D1Database): Store => {
    const db = drizzle(d1, { schema })
    return {
        getQuestions: async () => {
            const rows = await db
                .select()
                .from(schema.questions)
                .where(eq(schema.questions.active, true))
                .orderBy(asc(schema.questions.sortOrder))
            return rows.map((row): Question => ({
                id: row.id,
                axis: row.axisId as Question['axis'],
                text: row.text,
                reversed: row.reversed,
                isTiebreaker: row.isTiebreaker,
            }))
        },
        getAxes: async () => {
            const rows = await db.select().from(schema.axes).orderBy(asc(schema.axes.sortOrder))
            return rows.map((row): Axis => ({
                id: row.id as Axis['id'],
                name: row.name,
                negative: row.negativeLabel,
                positive: row.positiveLabel,
                negativeCode: row.negativeCode,
                positiveCode: row.positiveCode,
                defaultPole: row.defaultPole,
            }))
        },
        getTypeQualities: async (typeCode) => {
            const rows = await db
                .select({
                    kind: schema.typeQualities.kind,
                    title: schema.typeQualities.title,
                    description: schema.typeQualities.description,
                })
                .from(schema.typeQualities)
                .where(eq(schema.typeQualities.typeCode, typeCode))
                .orderBy(asc(schema.typeQualities.sortOrder))
            const pick = (kind: 'strength' | 'weakness') =>
                rows.filter((row) => row.kind === kind).map(({ title, description }) => ({ title, description }))
            return { strengths: pick('strength'), weaknesses: pick('weakness') }
        },
        getPoleDescriptions: async () => {
            const rows = await db
                .select({
                    id: schema.axes.id,
                    negative: schema.axes.negativeDescription,
                    positive: schema.axes.positiveDescription,
                })
                .from(schema.axes)
            const byId = new Map(rows.map((row) => [row.id, { negative: row.negative, positive: row.positive }]))
            // 軸が欠けている・解説が空（列の既定値のまま）なら、解説のない結果を返さずにエラーにする
            const descriptionOf = (axisId: AxisId) => {
                const descriptions = byId.get(axisId)
                if (!descriptions?.negative || !descriptions.positive) {
                    throw new Error(`pole descriptions not found for axis ${axisId}`)
                }
                return descriptions
            }
            return {
                good: descriptionOf('good'),
                knowledge: descriptionOf('knowledge'),
                society: descriptionOf('society'),
                stance: descriptionOf('stance'),
            } satisfies PoleDescriptions
        },
        getPhilosophers: async () => {
            // 距離が同じときは定義順で先の人物になるので、sort_order で並べる
            const rows = await db.select().from(schema.philosophers).orderBy(asc(schema.philosophers.sortOrder))
            return rows.map((row): Philosopher => ({
                id: row.id as PhilosopherId,
                name: row.name,
                ...(row.school === null ? {} : { school: row.school }),
                coordinate: {
                    good: row.coordGood,
                    knowledge: row.coordKnowledge,
                    society: row.coordSociety,
                    stance: row.coordStance,
                },
                description: row.description,
                image: row.imageKey,
                quote: row.quote,
            }))
        },
        getTypes: async () =>
            db
                .select({ code: schema.types.code, name: schema.types.name, description: schema.types.description })
                .from(schema.types)
                .orderBy(asc(schema.types.sortOrder)),
        saveDiagnosis: async (diagnosis) => {
            // 診断と回答はまとめて書き、途中で失敗したら全部を取り消す
            await db.batch([
                db.insert(schema.diagnoses).values({
                    id: diagnosis.id,
                    typeCode: diagnosis.typeCode,
                    sumGood: diagnosis.sums.good,
                    sumKnowledge: diagnosis.sums.knowledge,
                    sumSociety: diagnosis.sums.society,
                    sumStance: diagnosis.sums.stance,
                    countGood: diagnosis.counts.good,
                    countKnowledge: diagnosis.counts.knowledge,
                    countSociety: diagnosis.counts.society,
                    countStance: diagnosis.counts.stance,
                    philosopherId: diagnosis.philosopherId,
                    createdAt: diagnosis.createdAt,
                }),
                // 1文あたりのバインド変数の上限に当たらないよう、回答は1件ずつ入れる
                ...diagnosis.answers.map((answer) =>
                    db.insert(schema.diagnosisAnswers).values({
                        diagnosisId: diagnosis.id,
                        questionId: answer.questionId,
                        value: answer.value,
                    }),
                ),
            ])
        },
        getDiagnosis: async (id) => {
            const row = await db.query.diagnoses.findFirst({ where: eq(schema.diagnoses.id, id) })
            if (!row) return undefined
            const answers = await db
                .select({ questionId: schema.diagnosisAnswers.questionId, value: schema.diagnosisAnswers.value })
                .from(schema.diagnosisAnswers)
                .where(eq(schema.diagnosisAnswers.diagnosisId, id))
                .orderBy(asc(schema.diagnosisAnswers.questionId))
            return {
                id: row.id,
                typeCode: row.typeCode,
                sums: {
                    good: row.sumGood,
                    knowledge: row.sumKnowledge,
                    society: row.sumSociety,
                    stance: row.sumStance,
                },
                counts: {
                    good: row.countGood,
                    knowledge: row.countKnowledge,
                    society: row.countSociety,
                    stance: row.countStance,
                },
                philosopherId: row.philosopherId as PhilosopherId,
                answers,
                createdAt: row.createdAt,
            }
        },
        countByType: async () => {
            const rows = await db
                .select({ code: schema.diagnoses.typeCode, count: count() })
                .from(schema.diagnoses)
                .groupBy(schema.diagnoses.typeCode)
            return new Map(rows.map((row) => [row.code, row.count]))
        },
    }
}
