// 16タイプの名前と解説（REQUIREMENTS.md 4章の案）。#7 で D1 の seed に移す
export type PersonalityType = {
    code: string
    name: string
    description: string
}

export const TYPES = [
    {
        code: 'ATLK',
        name: '星辰の観想者',
        description: '欲を抑え、ひとり静かに世界の理を思索する。宇宙には秩序があると信じ、それを理解することを徳とする',
    },
    {
        code: 'ATLS',
        name: '沈黙の探究者',
        description: '欲を抑えて独りで考え抜くが、答えを急がない。確かに見えるものほど疑ってかかる',
    },
    {
        code: 'ATPK',
        name: '理想国家の設計者',
        description: '正しい理念を頭で描き、それに沿って社会を形づくろうとする。秩序と徳を重んじる',
    },
    {
        code: 'ATPS',
        name: '広場の問答家',
        description: '人々の中に入り、問いを投げかけて当たり前を揺さぶる。原理を求めつつ、安易な答えは信じない',
    },
    {
        code: 'AELK',
        name: '山野の修行者',
        description: '経験から学んだ節度ある暮らしを、ひとりで淡々と守る。自然の決まりに身を委ねる',
    },
    {
        code: 'AELS',
        name: '樽に住む自由人',
        description: '慣習や持ち物を捨て、実地で確かめたものだけを信じる。世間の常識を笑い飛ばす',
    },
    {
        code: 'AEPK',
        name: '柱廊の守り手',
        description: '務めを果たすことを徳とし、現場で役割を担う。世界は理にかなって動いていると信じる',
    },
    {
        code: 'AEPS',
        name: '現場の批評家',
        description: '社会に関わりながら、経験をもとに制度や慣習を吟味し続ける。正しさのためなら耳の痛いことも言う',
    },
    { code: 'HTLK', name: '書斎の楽天家', description: '静かな思索そのものを楽しみとし、世界の調和に安らぎを見いだす' },
    {
        code: 'HTLS',
        name: '夢想する懐疑家',
        description: 'ひとりで考えることを楽しみつつ、どんな説にも距離を置く。判断を保留して心の平静を保つ',
    },
    {
        code: 'HTPK',
        name: '饗宴の語り手',
        description: '人と語らい、美しい理念を分かち合うことに喜びを感じる。調和のとれた社会を思い描く',
    },
    {
        code: 'HTPS',
        name: '談論の遊び手',
        description: '議論そのものを楽しむ。人の集まる場で、常識をひっくり返す問いを投げて面白がる',
    },
    {
        code: 'HELK',
        name: '庭園の友',
        description: '親しい人との穏やかな日々を何より大切にする。経験に学び、余計な欲や不安から離れて暮らす',
    },
    {
        code: 'HELS',
        name: '気ままな旅人',
        description: '自分の目で見て楽しいものを選び、しがらみからは距離を置く。決まりごとより実感を信じる',
    },
    {
        code: 'HEPK',
        name: '学園の実務家',
        description: '観察と経験から物事を体系立て、社会の中で役立てる。よく生きることを人々と共に楽しむ',
    },
    {
        code: 'HEPS',
        name: '市場の実験家',
        description: '人と関わりながら、試して確かめることを楽しむ。うまくいかなければやり方ごと変える',
    },
] as const satisfies readonly PersonalityType[]
