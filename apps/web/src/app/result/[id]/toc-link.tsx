'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'
import { tocClick } from '@/lib/toc'

// 目次のリンク。素の <a> だとハッシュ移動の履歴に Next.js の state が付かず、別の画面から「戻る」で画面が戻らないので Link を使う。
// ただし Link は、同じ節をもう一度押したときにページを取り直してスクロールしない・フォーカスを節に移さないので、ここで補う
export function TocLink({ id, children }: { id: string; children: ReactNode }) {
    return (
        <Link
            className="result-toc-link"
            href={`#${id}`}
            onClick={(event) => {
                const action = tocClick({
                    button: event.button,
                    metaKey: event.metaKey,
                    ctrlKey: event.ctrlKey,
                    shiftKey: event.shiftKey,
                    altKey: event.altKey,
                    currentHash: window.location.hash,
                    targetId: id,
                })
                const section = document.getElementById(id)
                if (action.preventNavigation) event.preventDefault()
                if (action.scrollSelf) section?.scrollIntoView()
                // スクロールは Link（または上の scrollIntoView）に任せ、フォーカスだけを移す
                if (action.focus) section?.focus({ preventScroll: true })
            }}
        >
            {children}
        </Link>
    )
}
