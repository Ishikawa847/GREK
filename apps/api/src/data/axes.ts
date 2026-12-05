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

// 結果画面の「性格特性」で、寄っている極の下に出す解説（#55）。axes の negative_description / positive_description に入る
export const POLE_DESCRIPTIONS = {
    good: {
        negative:
            '欲しいものより、「どう生きるのが正しいか」を先に考えます。楽ができる場面でも、自分で決めた筋を通すことに満足を覚えます。誘惑や損得に流されない、ぶれない芯を持っています。',
        positive:
            'よく生きるとは、心が穏やかで満ち足りていることだと考えます。おいしい食事や気の合う人との時間を大切にし、いらない苦しみは避けて通ります。ここでいう快楽はぜいたくではなく、不安や痛みのない落ち着いた状態のことです。',
    },
    knowledge: {
        negative:
            '物事の背後にある原理や、「そもそもそれは何か」を考えることに惹かれます。手を動かす前に頭の中で筋道を組み立て、納得できる説明を求めます。一つひとつの例より、それらを貫く法則に関心が向きます。',
        positive:
            '自分の目で見て、やってみて確かめたことを信じます。理屈がきれいでも、現実でうまくいかなければ考え直します。観察と試行錯誤を重ねて、知恵を身につけていきます。',
    },
    society: {
        negative:
            '世間の評価や広い人づきあいから少し距離を置き、自分の手の届く範囲を満たすことを大切にします。ひとりの時間や、少数の親しい人との関係の中で、心の自由を保ちます。「隠れて生きよ」というエピクロスの言葉のように、目立たない暮らしに豊かさを見いだします。',
        positive:
            '人は社会の中で生きるものだと考え、集まりの中での役割や責任を引き受けます。話し合いの場に加わり、周りをよくするために動くことにやりがいを感じます。古代ギリシャの人々がポリス（都市国家）の一員であることを誇ったように、自分の居場所との関わりを大切にします。',
    },
    stance: {
        negative:
            '世界には筋の通った秩序があり、物事はおおむね理にかなって動いていると考えます。ルールや仕組みを信頼し、その流れの中で自分の役割を果たそうとします。先が読めることに安心を覚え、確かな土台の上に物事を積み上げていきます。',
        positive:
            '当たり前とされていることほど、本当にそうかと問い直します。結論を急がず、別の見方や反対の例を探すことを楽しみます。「懐疑」のもとになったギリシャ語のスケプシスは、もともと「よく見て調べること」という意味です。',
    },
} as const satisfies Record<(typeof AXES)[number]['id'], { negative: string; positive: string }>
