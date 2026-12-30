import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
    title: 'GREK — 古代ギリシャ哲学者診断',
    description: '20の問いに答えて、あなたの考え方に近い古代ギリシャの哲学者を見つける',
}

export default function RootLayout({ children }: { children: ReactNode }) {
    // data-scroll-behavior は、scroll-behavior: smooth（目次のページ内リンク用）をページの移り変わりでは Next.js が一時的に切るための印
    return (
        <html lang="ja" data-scroll-behavior="smooth">
            <body>
                <main className="container">{children}</main>
            </body>
        </html>
    )
}
