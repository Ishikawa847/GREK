'use client'

export default function ErrorPage({ reset }: { reset: () => void }) {
    return (
        <div className="center">
            <h1>うまく表示できませんでした</h1>
            <p className="muted">時間をおいて、もう一度お試しください。</p>
            <p>
                <button type="button" className="button" onClick={reset}>
                    もう一度読み込む
                </button>
            </p>
        </div>
    )
}
