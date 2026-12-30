'use client'

import { useEffect, useReducer, useRef, useState, useSyncExternalStore } from 'react'
import {
    chooseVideoSource,
    heroBackground,
    HERO_OVERLAY_OPACITY,
    INITIAL_PLAYBACK,
    playbackReducer,
} from '@/lib/hero-video'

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

// トップ画面の背景。サーバーでは CSS で向きに合う静止画だけを出し、マウント後にその向きの動画を1つだけ読み込む。
// Workers の静的アセットは Range リクエストに 206 を返さず、Safari は src に直接置いた動画を再生しないため、
// 動画は fetch で取り切って Blob URL にしてから流す
export function HeroVideo() {
    const portrait = useMediaQuery('(orientation: portrait)')
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
    const [playback, dispatch] = useReducer(playbackReducer, INITIAL_PLAYBACK)
    const [blobUrl, setBlobUrl] = useState<string | null>(null)
    const videoRef = useRef<HTMLVideoElement>(null)

    const background = portrait === null || reducedMotion === null ? null : heroBackground({ portrait, reducedMotion })

    useEffect(() => {
        // 向きと設定（真偽値）だけに依存させ、描画のたびに取り直さないようにする
        if (portrait === null || reducedMotion === null) return
        const { sources } = heroBackground({ portrait, reducedMotion })
        // 動きを減らす設定のときは fetch もしない
        if (sources.length === 0) return
        const probe = document.createElement('video')
        const src = chooseVideoSource(sources, (type) => probe.canPlayType(type) !== '')
        if (!src) return

        const controller = new AbortController()
        let url: string | null = null
        fetch(src, { signal: controller.signal })
            .then((response) => {
                if (!response.ok) throw new Error(`背景の動画を取れなかった: ${response.status}`)
                return response.blob()
            })
            .then((blob) => {
                // 取り終わる直前に止めたときは、Blob URL を作らない
                if (controller.signal.aborted) return
                url = URL.createObjectURL(blob)
                dispatch({ type: 'reset' })
                setBlobUrl(url)
            })
            .catch((error: unknown) => {
                // 止めたときと、取れなかったときは静止画のまま
                if (!controller.signal.aborted) console.error(error)
            })

        // 向きが変わったとき・アンマウントのときは、取得を止めて Blob URL を解放する
        return () => {
            controller.abort()
            if (url) URL.revokeObjectURL(url)
            dispatch({ type: 'reset' })
            setBlobUrl(null)
        }
    }, [portrait, reducedMotion])

    const playable = background !== null && background.sources.length > 0 && blobUrl !== null

    const toggle = () => {
        const video = videoRef.current
        if (!video) return
        dispatch({ type: 'toggle' })
        if (playback.playing) {
            video.pause()
        } else {
            // 再生を断られたら playing は false のまま（表示は「流す」のまま）
            video.play().catch((error: unknown) => console.error(error))
        }
    }

    return (
        <>
            <div className="hero-background" aria-hidden="true">
                {playable && (
                    <video
                        // Blob URL が変わったら（向きが変わったら）動画を作り直す
                        key={blobUrl}
                        ref={videoRef}
                        className="hero-background-video"
                        src={blobUrl}
                        autoPlay={!playback.userPaused}
                        muted
                        loop
                        playsInline
                        preload="auto"
                        poster={background.poster}
                        onPlaying={() => dispatch({ type: 'playing' })}
                        onPause={() => dispatch({ type: 'pause' })}
                        onEmptied={() => dispatch({ type: 'emptied' })}
                    />
                )}
                <div className="hero-background-overlay" style={{ opacity: HERO_OVERLAY_OPACITY }} />
            </div>
            {playable && (
                <button
                    type="button"
                    className="hero-toggle"
                    aria-label={playback.playing ? '背景の動画を止める' : '背景の動画を流す'}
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
                        {playback.playing ? <path d="M9 5v14M15 5v14" /> : <path d="M8 5.5v13l10-6.5z" />}
                    </svg>
                </button>
            )}
        </>
    )
}
