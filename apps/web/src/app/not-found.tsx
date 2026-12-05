import Link from 'next/link'

export default function NotFound() {
    return (
        <div className="center">
            <h1>見つかりませんでした</h1>
            <p className="muted">結果のページが見つかりません。URL を確かめてください。</p>
            <p>
                <Link href="/" className="button">
                    トップへ
                </Link>
            </p>
        </div>
    )
}
