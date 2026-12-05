import { sql } from 'drizzle-orm'
import { check, index, integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

// REQUIREMENTS.md 6章。列名は snake_case、TypeScript 側は camelCase

export const axes = sqliteTable(
    'axes',
    {
        id: text('id').primaryKey(),
        name: text('name').notNull(),
        negativeLabel: text('negative_label').notNull(),
        positiveLabel: text('positive_label').notNull(),
        negativeCode: text('negative_code').notNull(),
        positiveCode: text('positive_code').notNull(),
        defaultPole: text('default_pole', { enum: ['negative', 'positive'] }).notNull(),
        sortOrder: integer('sort_order').notNull(),
        // 結果画面の「性格特性」で出す極の解説（#55）。既存の行に列を足すため、既定値は空文字
        negativeDescription: text('negative_description').notNull().default(''),
        positiveDescription: text('positive_description').notNull().default(''),
    },
    (table) => [check('axes_default_pole', sql`${table.defaultPole} in ('negative', 'positive')`)],
)

export const questions = sqliteTable(
    'questions',
    {
        id: text('id').primaryKey(),
        axisId: text('axis_id')
            .notNull()
            .references(() => axes.id),
        text: text('text').notNull(),
        reversed: integer('reversed', { mode: 'boolean' }).notNull(),
        isTiebreaker: integer('is_tiebreaker', { mode: 'boolean' }).notNull(),
        sortOrder: integer('sort_order').notNull(),
        active: integer('active', { mode: 'boolean' }).notNull().default(true),
    },
    (table) => [
        index('questions_active_sort').on(table.active, table.sortOrder),
        // 有効な決め手の設問は各軸に1問まで（不足は seed のテストと validateDefinitions で見る）
        uniqueIndex('questions_one_active_tiebreaker')
            .on(table.axisId)
            .where(sql`${table.isTiebreaker} = 1 and ${table.active} = 1`),
    ],
)

export const types = sqliteTable('types', {
    code: text('code').primaryKey(),
    name: text('name').notNull(),
    description: text('description').notNull(),
    // 集計（GET /stats）などで REQUIREMENTS.md 4章の順に並べる
    sortOrder: integer('sort_order').notNull(),
})

// 結果画面に出すタイプごとの強み・弱み（#56）。並びは sort_order
export const typeQualities = sqliteTable(
    'type_qualities',
    {
        typeCode: text('type_code')
            .notNull()
            .references(() => types.code),
        kind: text('kind', { enum: ['strength', 'weakness'] }).notNull(),
        sortOrder: integer('sort_order').notNull(),
        title: text('title').notNull(),
        description: text('description').notNull(),
    },
    (table) => [
        primaryKey({ columns: [table.typeCode, table.kind, table.sortOrder] }),
        check('type_qualities_kind', sql`${table.kind} in ('strength', 'weakness')`),
    ],
)

export const philosophers = sqliteTable('philosophers', {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    school: text('school'),
    description: text('description').notNull(),
    quote: text('quote').notNull(),
    imageKey: text('image_key').notNull(),
    coordGood: integer('coord_good').notNull(),
    coordKnowledge: integer('coord_knowledge').notNull(),
    coordSociety: integer('coord_society').notNull(),
    coordStance: integer('coord_stance').notNull(),
    // 距離が同じときは定義順で先の人物にする（v1 と同じ）ため、順序を持つ
    sortOrder: integer('sort_order').notNull(),
})

export const diagnoses = sqliteTable(
    'diagnoses',
    {
        id: text('id').primaryKey(),
        typeCode: text('type_code')
            .notNull()
            .references(() => types.code),
        sumGood: integer('sum_good').notNull(),
        sumKnowledge: integer('sum_knowledge').notNull(),
        sumSociety: integer('sum_society').notNull(),
        sumStance: integer('sum_stance').notNull(),
        countGood: integer('count_good').notNull(),
        countKnowledge: integer('count_knowledge').notNull(),
        countSociety: integer('count_society').notNull(),
        countStance: integer('count_stance').notNull(),
        philosopherId: text('philosopher_id')
            .notNull()
            .references(() => philosophers.id),
        createdAt: text('created_at').notNull(),
    },
    (table) => [index('diagnoses_type_code').on(table.typeCode)],
)

export const diagnosisAnswers = sqliteTable(
    'diagnosis_answers',
    {
        diagnosisId: text('diagnosis_id')
            .notNull()
            .references(() => diagnoses.id),
        questionId: text('question_id')
            .notNull()
            .references(() => questions.id),
        value: integer('value').notNull(),
    },
    (table) => [
        primaryKey({ columns: [table.diagnosisId, table.questionId] }),
        check('diagnosis_answers_value', sql`${table.value} between -3 and 3`),
    ],
)
