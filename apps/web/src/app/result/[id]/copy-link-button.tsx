'use client'

import { useEffect, useReducer } from 'react'
import { COPY_FEEDBACK_MS, copyLabel, copyLink, copyReducer } from '@/lib/result-share'

// 結果ページの URL をクリップボードにコピーするボタン。結果はボタンの文言と aria-live の領域で知らせ、
// 2秒ほどで元の文言に戻す
export function CopyLinkButton({ url }: { url: string }) {
    const [state, dispatch] = useReducer(copyReducer, 'idle')

    useEffect(() => {
        if (state === 'idle') return
        const timer = setTimeout(() => dispatch({ type: 'reset' }), COPY_FEEDBACK_MS)
        return () => clearTimeout(timer)
    }, [state])

    const copy = async () => {
        // http のページや古いブラウザでは navigator.clipboard がない
        const result = await copyLink(navigator.clipboard as Clipboard | undefined, url)
        dispatch({ type: result })
    }

    return (
        <>
            <button type="button" className="result-share-button result-share-copy" onClick={copy}>
                {copyLabel(state)}
            </button>
            <span className="visually-hidden" aria-live="polite">
                {state === 'idle' ? '' : copyLabel(state)}
            </span>
        </>
    )
}
