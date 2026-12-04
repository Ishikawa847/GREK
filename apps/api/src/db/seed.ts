import { AXES } from '../data/axes.ts'
import { PHILOSOPHERS } from '../data/philosophers.ts'
import { QUESTIONS } from '../data/questions.ts'
import { TYPES } from '../data/types.ts'

// マスタデータ（src/data）から seed の SQL を作る。データの正本は src/data で、SQL は生成物
// 生成: npm run db:seed -w @grek/api（migrations/0001_seed.sql を書き出す）
//
// 注意: wrangler は適用済みのマイグレーションをファイル名で判定し、作り直しても再適用しない。
// 本番の D1 に 0001_seed を適用した後（#12 以降）のデータの変更は、0001 を作り直さず、
// 新しい番号のマイグレーション（UPDATE / INSERT）で行う

type Value = string | number | boolean | null | undefined

const literal = (value: Value): string => {
    if (value === null || value === undefined) return 'NULL'
    if (typeof value === 'boolean') return value ? '1' : '0'
    if (typeof value === 'number') {
        if (!Number.isFinite(value)) throw new Error(`invalid number: ${value}`)
        return String(value)
    }
    return `'${value.replaceAll("'", "''")}'`
}

const insert = (table: string, rows: readonly Record<string, Value>[]): string[] =>
    rows.map((row) => {
        const columns = Object.keys(row)
        return `INSERT INTO \`${table}\` (${columns.map((c) => `\`${c}\``).join(', ')}) VALUES (${columns.map((c) => literal(row[c])).join(', ')});`
    })

export const buildSeedSql = (): string => {
    const statements = [
        ...insert(
            'axes',
            AXES.map((axis, i) => ({
                id: axis.id,
                name: axis.name,
                negative_label: axis.negative,
                positive_label: axis.positive,
                negative_code: axis.negativeCode,
                positive_code: axis.positiveCode,
                default_pole: axis.defaultPole,
                sort_order: i + 1,
            })),
        ),
        ...insert(
            'types',
            TYPES.map((type, i) => ({
                code: type.code,
                name: type.name,
                description: type.description,
                sort_order: i + 1,
            })),
        ),
        ...insert(
            'philosophers',
            PHILOSOPHERS.map((philosopher, i) => ({
                id: philosopher.id,
                name: philosopher.name,
                school: 'school' in philosopher ? philosopher.school : null,
                description: philosopher.description,
                quote: philosopher.quote,
                image_key: philosopher.image,
                coord_good: philosopher.coordinate.good,
                coord_knowledge: philosopher.coordinate.knowledge,
                coord_society: philosopher.coordinate.society,
                coord_stance: philosopher.coordinate.stance,
                sort_order: i + 1,
            })),
        ),
        ...insert(
            'questions',
            QUESTIONS.map((question, i) => ({
                id: question.id,
                axis_id: question.axis,
                text: question.text,
                reversed: question.reversed,
                is_tiebreaker: question.isTiebreaker,
                sort_order: i + 1,
                active: true,
            })),
        ),
    ]
    return `-- 生成物。編集しないこと（src/db/seed.ts から npm run db:seed -w @grek/api で作る）\n${statements.join('\n--> statement-breakpoint\n')}\n`
}
