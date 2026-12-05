import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
    title: 'manteia — 古代ギリシャ哲学者診断',
    description: '20の問いに答えて、あなたの考え方に近い古代ギリシャの哲学者を見つける',
}

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="ja">
            <body>
                <main className="container">{children}</main>
            </body>
        </html>
    )
}
