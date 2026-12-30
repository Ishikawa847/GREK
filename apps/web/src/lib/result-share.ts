// 結果画面の「X でシェア」と「リンクをコピー」で使う、URL・文・コピーの状態

// 結果ページの絶対 URL。origin は generateMetadata と同じく siteOrigin で作る
export const resultUrl = (origin: string, id: string): string => `${origin}/result/${encodeURIComponent(id)}`

// X の投稿の上限（重み付きの文字数）。日本語などは1文字を2と数え、URL は長さによらず 23 と数える
export const X_POST_LIMIT = 280
const X_URL_LENGTH = 23

// X が1と数える文字の範囲（ラテン文字など）。それ以外は2と数える
const LIGHT_RANGES: readonly (readonly [number, number])[] = [
    [0x0000, 0x10ff],
    [0x2000, 0x200d],
    [0x2010, 0x201f],
    [0x2032, 0x2037],
]

// 文と、その後ろに付く URL（区切りの空白1つと URL）を合わせた、X での文字数
export const xPostLength = (text: string): number => {
    let length = 0
    for (const char of text) {
        const code = char.codePointAt(0) ?? 0
        length += LIGHT_RANGES.some(([from, to]) => code >= from && code <= to) ? 1 : 2
    }
    return length + 1 + X_URL_LENGTH
}

type ShareSubject = { typeName: string; typeCode: string; philosopherName: string }

const HASHTAG = '#GREK'

// 投稿の文。例: 私は「市場の実験家」（HEPS）でした。近い哲学者はタレス。\n#GREK
// ハッシュタグは前に空白か改行がないとタグにならないので、改行してから付ける。上限を超えるなら哲学者の文を省く
export const shareText = ({ typeName, typeCode, philosopherName }: ShareSubject): string => {
    const typeSentence = `私は「${typeName}」（${typeCode}）でした。`
    const full = `${typeSentence}近い哲学者は${philosopherName}。\n${HASHTAG}`
    if (xPostLength(full) <= X_POST_LIMIT) return full
    return `${typeSentence}\n${HASHTAG}`
}

// X の投稿画面を開く URL。外部のスクリプトは読み込まず、リンクだけにする
export const xShareUrl = ({ text, url }: { text: string; url: string }): string =>
    `https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`

// リンクのコピーの状態。idle → copied / failed → （COPY_FEEDBACK_MS の後で）idle。
// seq は押すたびに進める連番。同じ結果が続いても表示を出し直し（読み上げさせ）、タイマーを延ばすのに使う
export type CopyStatus = 'idle' | 'copied' | 'failed'
export type CopyState = { status: CopyStatus; seq: number }
export type CopyAction = { type: 'copied' } | { type: 'failed' } | { type: 'reset'; seq: number }

export const INITIAL_COPY: CopyState = { status: 'idle', seq: 0 }

export const COPY_FEEDBACK_MS = 2000

export const copyReducer = (state: CopyState, action: CopyAction): CopyState => {
    switch (action.type) {
        case 'copied':
        case 'failed':
            return { status: action.type, seq: state.seq + 1 }
        case 'reset':
            // 前に押した分のタイマーが遅れて来ても、新しい表示は消さない
            return action.seq === state.seq ? { status: 'idle', seq: state.seq } : state
    }
}

// ボタンの下に出す結果の文言。何もないときは空
export const copyMessage = (status: CopyStatus): string => {
    switch (status) {
        case 'idle':
            return ''
        case 'copied':
            return 'コピーしました'
        case 'failed':
            return 'コピーできませんでした'
    }
}

type ClipboardWriter = { writeText: (text: string) => Promise<void> }

// クリップボードに書く。API がない（http や古いブラウザ）・権限がなく断られたときは failed
export const copyLink = async (clipboard: ClipboardWriter | undefined, url: string): Promise<'copied' | 'failed'> => {
    if (!clipboard) return 'failed'
    try {
        await clipboard.writeText(url)
        return 'copied'
    } catch {
        return 'failed'
    }
}
