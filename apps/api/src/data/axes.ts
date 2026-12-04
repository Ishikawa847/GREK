import type { Axis } from '@grek/core'

// REQUIREMENTS.md 2章。#7 で D1 の seed に移す
export const AXES = [
    {
        id: 'good',
        name: '善の所在',
        negative: '禁欲・徳',
        positive: '快楽・平静',
        negativeCode: 'A',
        positiveCode: 'H',
        defaultPole: 'negative',
    },
    {
        id: 'knowledge',
        name: '知の源泉',
        negative: '観想・理論',
        positive: '経験・実践',
        negativeCode: 'T',
        positiveCode: 'E',
        defaultPole: 'negative',
    },
    {
        id: 'society',
        name: '社会との距離',
        negative: '隠遁・自足',
        positive: '参与・義務',
        negativeCode: 'L',
        positiveCode: 'P',
        defaultPole: 'positive',
    },
    {
        id: 'stance',
        name: '世界への構え',
        negative: '秩序への信頼',
        positive: '懐疑・吟味',
        negativeCode: 'K',
        positiveCode: 'S',
        defaultPole: 'positive',
    },
] as const satisfies readonly Axis[]
