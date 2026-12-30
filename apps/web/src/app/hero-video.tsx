'use client'

import { useRef, useState, useSyncExternalStore } from 'react'
import { heroBackground, HERO_OVERLAY_OPACITY } from '@/lib/hero-video'

// メディアクエリが当てはまるか。サーバーと最初の描画では null（まだ分からない）を返す
function useMediaQuery(query: string): boolean | null {
    return useSyncExternalStore(
        (onChange) => {
            const list = window.matchMedia(query)
            list.addEventListener('change', onChange)
            return () => list.removeEventListener('change', onChange)
        },
        () => window.matchMedia(query).matches,
        () => null,
    )
}

// トップ画面の背景。サーバーでは CSS で向きに合う静止画だけを出し、マウント後にその向きの動画だけを読み込む
export function HeroVideo() {
    const portrait = useMediaQuery('(orientation: portrait)')
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
    const [paused, setPaused] = useState(false)
    const videoRef = useRef<HTMLVideoElement>(null)

    const background = portrait === null || reducedMotion === null ? null : heroBackground({ portrait, reducedMotion })
    const playable = background !== null && background.sources.length > 0

    const toggle = () => {
        const video = videoRef.current
        if (!video) return
        if (video.paused) {
            // 再生を断られたとき（省電力モードなど）は止まったままにする
            video.play().catch(() => setPaused(true))
        } else {
            video.pause()
        }
    }

    return (
        <>
            <div className="hero-background" aria-hidden="true">
                {playable && (
                    <video
                        // 向きが変わったら、その向きの動画を読み込み直す
                        key={background.orientation}
                        ref={videoRef}
                        className="hero-background-video"
                        autoPlay={!paused}
                        muted
                        loop
                        playsInline
                        preload="auto"
                        poster={background.poster}
                        onPlay={() => setPaused(false)}
                        onPause={() => setPaused(true)}
                    >
                        {background.sources.map((source) => (
                            <source key={source.src} src={source.src} type={source.type} />
                        ))}
                    </video>
                )}
                <div className="hero-background-overlay" style={{ opacity: HERO_OVERLAY_OPACITY }} />
            </div>
            {playable && (
                <button
                    type="button"
                    className="hero-toggle"
                    aria-label={paused ? '背景の動画を流す' : '背景の動画を止める'}
                    onClick={toggle}
                >
                    <svg
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                    >
                        {paused ? <path d="M8 5.5v13l10-6.5z" /> : <path d="M9 5v14M15 5v14" />}
                    </svg>
                </button>
            )}
        </>
    )
}
