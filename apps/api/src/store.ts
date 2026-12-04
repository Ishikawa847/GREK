import type {Answer, Axis, AxisRecord, Philosopher, PhilosopherId, Question} from '@grek/core'
import {AXES} from './data/axes.ts'
import {PHILOSOPHERS} from './data/philosophers.ts'
import {QUESTIONS} from './data/questions.ts'
import {TYPES, type PersonalityType} from './data/types.ts'

export type StoredDiagnosis = {
    id: string;
    typeCode: string;
    sums: AxisRecord;
    counts: AxisRecord;
    philosopherId: PhilosopherId;
    answers: readonly Answer[];
    createdAt: string;
}

// データの読み書き口。今はメモリ内の実装だけで、#7 で D1 の実装に差し替える
export type Store = {
    // 有効な設問（questions.active が真のもの）だけを、表示順に返す
    getQuestions(): Promise<readonly Question[]>;
    getAxes(): Promise<readonly Axis[]>;
    getPhilosophers(): Promise<readonly Philosopher[]>;
    getTypes(): Promise<readonly PersonalityType[]>;
    saveDiagnosis(diagnosis: StoredDiagnosis): Promise<void>;
    getDiagnosis(id: string): Promise<StoredDiagnosis | undefined>;
    countByType(): Promise<ReadonlyMap<string, number>>;
}

export const createMemoryStore = (): Store => {
    const diagnoses = new Map<string, StoredDiagnosis>()
    return {
        getQuestions: async () => QUESTIONS,
        getAxes: async () => AXES,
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
