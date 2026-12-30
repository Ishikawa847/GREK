import type { Answer, Axis, AxisId, AxisRecord, Philosopher, PhilosopherId, Question } from '@grek/core'
import { AXES, POLE_DESCRIPTIONS } from './data/axes.ts'
import { TYPE_QUALITIES, type TypeQualities } from './data/type-qualities.ts'
import { PHILOSOPHERS } from './data/philosophers.ts'
import { QUESTIONS } from './data/questions.ts'
import { TYPES, type PersonalityType } from './data/types.ts'

// 結果画面の性格特性で出す、軸ごとの両極の解説（#55）
export type PoleDescriptions = Readonly<Record<AxisId, { negative: string; positive: string }>>

export type StoredDiagnosis = {
    id: string
    typeCode: string
    sums: AxisRecord
    counts: AxisRecord
    philosopherId: PhilosopherId
    answers: readonly Answer[]
    createdAt: string
}

// データの読み書き口。今はメモリ内の実装だけで、#7 で D1 の実装に差し替える
export type Store = {
    // 有効な設問（questions.active が真のもの）だけを、表示順に返す
    getQuestions(): Promise<readonly Question[]>
    getAxes(): Promise<readonly Axis[]>
    getPoleDescriptions(): Promise<PoleDescriptions>
    // タイプの強み・弱み（#56）を決めた順で返す。ないタイプは空
    getTypeQualities(typeCode: string): Promise<TypeQualities>
    getPhilosophers(): Promise<readonly Philosopher[]>
    getTypes(): Promise<readonly PersonalityType[]>
    saveDiagnosis(diagnosis: StoredDiagnosis): Promise<void>
    getDiagnosis(id: string): Promise<StoredDiagnosis | undefined>
    countByType(): Promise<ReadonlyMap<string, number>>
}

export const createMemoryStore = (): Store => {
    const diagnoses = new Map<string, StoredDiagnosis>()
    return {
        getQuestions: async () => QUESTIONS,
        getAxes: async () => AXES,
        getPoleDescriptions: async () => POLE_DESCRIPTIONS,
        getTypeQualities: async (typeCode) =>
            Object.hasOwn(TYPE_QUALITIES, typeCode) ? TYPE_QUALITIES[typeCode] : { strengths: [], weaknesses: [] },
        getPhilosophers: async () => PHILOSOPHERS,
        getTypes: async () => TYPES,
        saveDiagnosis: async (diagnosis) => {
            diagnoses.set(diagnosis.id, diagnosis)
        },
        getDiagnosis: async (id) => diagnoses.get(id),
        countByType: async () => {
            const counts = new Map<string, number>()
            for (const diagnosis of diagnoses.values()) {
                counts.set(diagnosis.typeCode, (counts.get(diagnosis.typeCode) ?? 0) + 1)
            }
            return counts
        },
    }
}
