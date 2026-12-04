import type { Question } from '@grek/core'

// 仮の設問（各軸2問：1問目が決め手、2問目が逆転項目）。本番の20問は #8 で書き、#7 で D1 に移す
export const QUESTIONS = [
    {
        id: '6f1c2a4e-0b1d-4c3a-9e2f-1a2b3c4d5e01',
        axis: 'good',
        text: '（仮）楽しいと感じることを優先して生きたい',
        reversed: false,
        isTiebreaker: true,
    },
    {
        id: '6f1c2a4e-0b1d-4c3a-9e2f-1a2b3c4d5e02',
        axis: 'good',
        text: '（仮）欲は意識して抑えるべきだと思う',
        reversed: true,
        isTiebreaker: false,
    },
    {
        id: '6f1c2a4e-0b1d-4c3a-9e2f-1a2b3c4d5e03',
        axis: 'knowledge',
        text: '（仮）理屈より、実際にやってみて覚える方だ',
        reversed: false,
        isTiebreaker: true,
    },
    {
        id: '6f1c2a4e-0b1d-4c3a-9e2f-1a2b3c4d5e04',
        axis: 'knowledge',
        text: '（仮）まず原理を理解してから取りかかりたい',
        reversed: true,
        isTiebreaker: false,
    },
    {
        id: '6f1c2a4e-0b1d-4c3a-9e2f-1a2b3c4d5e05',
        axis: 'society',
        text: '（仮）社会のために役割を果たすことに意味を感じる',
        reversed: false,
        isTiebreaker: true,
    },
    {
        id: '6f1c2a4e-0b1d-4c3a-9e2f-1a2b3c4d5e06',
        axis: 'society',
        text: '（仮）親しい人と静かに暮らせれば十分だ',
        reversed: true,
        isTiebreaker: false,
    },
    {
        id: '6f1c2a4e-0b1d-4c3a-9e2f-1a2b3c4d5e07',
        axis: 'stance',
        text: '（仮）当たり前とされていることも疑ってみたくなる',
        reversed: false,
        isTiebreaker: true,
    },
    {
        id: '6f1c2a4e-0b1d-4c3a-9e2f-1a2b3c4d5e08',
        axis: 'stance',
        text: '（仮）世の中は決まった理にかなって動いていると思う',
        reversed: true,
        isTiebreaker: false,
    },
] as const satisfies readonly Question[]
