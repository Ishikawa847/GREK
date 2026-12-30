// 結果画面の目次のリンクを押したときの扱い（apps/web/src/app/result/[id]/toc-link.tsx で使う）
type TocClickInput = {
    button: number
    metaKey: boolean
    ctrlKey: boolean
    shiftKey: boolean
    altKey: boolean
    // 今の URL のハッシュ（例: '#traits'。なければ ''）
    currentHash: string
    // 飛び先の節の id
    targetId: string
}

type TocClickAction = {
    // Next.js の遷移を止めるか
    preventNavigation: boolean
    // 自分でその節までスクロールするか
    scrollSelf: boolean
    // その節にフォーカスを移すか（キーボードや読み上げの起点を節に移す。Link のハッシュ移動は移さないため）
    focus: boolean
}

export const tocClick = (input: TocClickInput): TocClickAction => {
    // 新しいタブで開くなどのクリックはブラウザに任せる
    if (input.button !== 0 || input.metaKey || input.ctrlKey || input.shiftKey || input.altKey) {
        return { preventNavigation: false, scrollSelf: false, focus: false }
    }
    // Next.js は今と同じ URL への遷移をハッシュ移動ではなくページの取り直しにするので、止めて自分でスクロールする
    if (input.currentHash === `#${input.targetId}`) {
        return { preventNavigation: true, scrollSelf: true, focus: true }
    }
    return { preventNavigation: false, scrollSelf: false, focus: true }
}
