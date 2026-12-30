'use client'

import { useEffect, useReducer } from 'react'
import { COPY_FEEDBACK_MS, copyLink, copyMessage, copyReducer, INITIAL_COPY } from '@/lib/result-share'

// 結果ページの URL をクリップボードにコピーするボタンと、結果を知らせる文言。
// ボタンの文言は変えず（幅が変わらず、二重に読まれないように）、結果はボタンの並びの下の aria-live の領域に出す。
// 押すたびに連番が進むので、2秒以内に押し直しても表示を出し直し、タイマーも延ばす
export function CopyLinkButton({ url }: { url: string }) {
    const [state, dispatch] = useReducer(copyReducer, INITIAL_COPY)

    useEffect(() => {
        if (state.status === 'idle') return
        const seq = state.seq
        const timer = setTimeout(() => dispatch({ type: 'reset', seq }), COPY_FEEDBACK_MS)
        return () => clearTimeout(timer)
    }, [state.status, state.seq])

    const copy = async () => {
        // http のページや古いブラウザでは navigator.clipboard がない
        const result = await copyLink(navigator.clipboard as Clipboard | undefined, url)
        dispatch({ type: result })
    }

    return (
        <>
            <button type="button" className="result-share-button result-share-copy" onClick={copy}>
                リンクをコピー
            </button>
            <p className="result-share-status muted" aria-live="polite">
                {/* 押すたびに中身を作り直し、同じ文言でも読み上げさせる */}
                {state.status !== 'idle' && <span key={state.seq}>{copyMessage(state.status)}</span>}
            </p>
        </>
    )
}
