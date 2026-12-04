import type { Question } from '@grek/core'

// 診断の設問20問（1軸5問）。REQUIREMENTS.md 1章・3.1・3.4
// - 7段階で「どのくらい当てはまるか」を答える文にする。哲学の知識がなくても答えられる言葉で書く
// - reversed: 「当てはまる」と答えると負の極（A・T・L・K）に加点される設問。各軸2問
// - isTiebreaker: 軸の合計が 0 のときに極を決める設問。各軸1問で、その軸をいちばんまっすぐ聞く問いにする
// - 並びは軸を順に回し、同じ軸の設問が続かないようにする
// id は crypto.randomUUID() で作った。seed に入れた後は変えない
export const QUESTIONS = [
    // 1巡目
    {
        id: '96784649-fe53-4cd9-b353-3f0d01a5484f',
        axis: 'good',
        text: '人生でいちばん大切なのは、心穏やかに楽しく過ごすことだと思う',
        reversed: false,
        isTiebreaker: true,
    },
    {
        id: '4d20c17f-6ecd-40f8-8e85-2fb6eb1c0f00',
        axis: 'knowledge',
        text: '理屈を学ぶより、実際にやってみて覚えるほうが身につく',
        reversed: false,
        isTiebreaker: true,
    },
    {
        id: '8bc4446f-496b-4aae-9d28-823f0e1e0769',
        axis: 'society',
        text: '社会の中で自分の役割を果たすことに、生きがいを感じる',
        reversed: false,
        isTiebreaker: true,
    },
    {
        id: '19334a64-5a73-4ea3-915d-87ab82e5b838',
        axis: 'stance',
        text: 'みんなが当たり前だと思っていることも、本当にそうか疑ってみたくなる',
        reversed: false,
        isTiebreaker: true,
    },
    // 2巡目
    {
        id: '434f9680-8102-44bc-8fbc-affd048c7f33',
        axis: 'good',
        text: '欲しいものがあっても、自分で決めた我慢は守り通したい',
        reversed: true,
        isTiebreaker: false,
    },
    {
        id: 'e7e84004-2d87-4d03-8954-d39d899839fe',
        axis: 'knowledge',
        text: '人から聞いた話より、自分で体験したことのほうが信頼できる',
        reversed: false,
        isTiebreaker: false,
    },
    {
        id: '50c049bb-2d37-47c0-b8cf-8bd89c8440b2',
        axis: 'society',
        text: '気の合う少数の人と静かに暮らせれば、それで十分だ',
        reversed: true,
        isTiebreaker: false,
    },
    {
        id: '37284446-1b0b-4c69-a74b-73bb475741ef',
        axis: 'stance',
        text: '世の中の出来事は、おおむね筋道や決まりに沿って動いていると思う',
        reversed: true,
        isTiebreaker: false,
    },
    // 3巡目
    {
        id: 'ed85a496-2da5-4a33-9198-118d6c4a31dc',
        axis: 'good',
        text: 'ぜいたくなものでも、気に入ったなら遠慮せず手に入れたい',
        reversed: false,
        isTiebreaker: false,
    },
    {
        id: '65ba73b3-c9ca-4111-88f3-d414f74643eb',
        axis: 'knowledge',
        text: '新しいことは、まず原理や仕組みを理解してから取りかかりたい',
        reversed: true,
        isTiebreaker: false,
    },
    {
        id: '5a8cf0e4-97a0-4588-ad7f-8780cadfa2d2',
        axis: 'society',
        text: '地域や職場で頼まれた役目は、できるだけ引き受けたい',
        reversed: false,
        isTiebreaker: false,
    },
    {
        id: '5dd958ca-07fb-40fd-a235-60d9c7ff51f9',
        axis: 'stance',
        text: 'ある考えを聞いたら、まず反対の立場から考えてみる',
        reversed: false,
        isTiebreaker: false,
    },
    // 4巡目
    {
        id: '94df5687-327a-41b7-bced-03f304f1a52f',
        axis: 'good',
        text: 'つらい思いをしてまで立派になるより、気楽に暮らしたい',
        reversed: false,
        isTiebreaker: false,
    },
    {
        id: '53a4b019-388b-4dff-bb48-087febf58aaa',
        axis: 'knowledge',
        text: '理屈を考えるより、たくさんの実例を集めたほうが正しい答えに近づける',
        reversed: false,
        isTiebreaker: false,
    },
    {
        id: 'ac71b609-66fa-4f02-888a-39822dcdf264',
        axis: 'society',
        text: '社会の課題は、自分も関わって良くしていく責任があると思う',
        reversed: false,
        isTiebreaker: false,
    },
    {
        id: 'dd56164d-0876-4967-a822-525001140d85',
        axis: 'stance',
        text: 'うまくいかないことが起きても、いずれ何か意味があったと思える',
        reversed: true,
        isTiebreaker: false,
    },
    // 5巡目
    {
        id: '82d78f8a-e68c-4a18-977f-f3434fafe0bf',
        axis: 'good',
        text: '楽な道があっても、苦しくても努力する道を選びたい',
        reversed: true,
        isTiebreaker: false,
    },
    {
        id: '9db1c48d-2c92-418a-a89a-915429c16000',
        axis: 'knowledge',
        text: '見たり試したりしなくても、じっくり考えれば分かることは多い',
        reversed: true,
        isTiebreaker: false,
    },
    {
        id: '19f410d0-e32e-49a1-9d92-d96f080ed90e',
        axis: 'society',
        text: 'ひとりで過ごす時間があれば、人づきあいは多くなくてよい',
        reversed: true,
        isTiebreaker: false,
    },
    {
        id: 'bc07666b-5a67-417f-aa19-f9e8ec08d7f3',
        axis: 'stance',
        text: '「確かだ」と言い切れることは、ほとんどないと思う',
        reversed: false,
        isTiebreaker: false,
    },
] as const satisfies readonly Question[]
