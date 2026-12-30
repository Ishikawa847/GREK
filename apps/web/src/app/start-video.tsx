'use client'

import { useEffect, useReducer, useRef, useState, useSyncExternalStore } from 'react'
import { INITIAL_PLAYBACK, nextCandidate, playbackReducer, startBackground, videoCandidates } from '@/lib/start-video'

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

// 試している動画。src は元の URL、url は取り終えた Blob URL（取得中は null）
type Attempt = { candidates: string[]; src: string; url: string | null }

// トップ画面の背景。サーバーでは CSS で向きに合う静止画だけを出し、マウント後にその向きの動画を1つだけ読み込む。
// Workers の静的アセットは Range リクエストに 206 を返さず、Safari は src に直接置いた動画を再生しないため、
// 動画は fetch で取り切って Blob URL にしてから流す。webm が失敗したら mp4 を取り直し、mp4 も失敗したら静止画のまま
export function StartVideo() {
    const portrait = useMediaQuery('(orientation: portrait)')
    const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
    const [playback, dispatch] = useReducer(playbackReducer, INITIAL_PLAYBACK)
    const [attempt, setAttempt] = useState<Attempt | null>(null)
    const videoRef = useRef<HTMLVideoElement>(null)

    const background = portrait === null || reducedMotion === null ? null : startBackground({ portrait, reducedMotion })

    // 向きか設定が変わったら、試す動画の順を決め直す（真偽値だけに依存させ、描画のたびに決め直さない）
    useEffect(() => {
        if (portrait === null || reducedMotion === null) return
        const { sources } = startBackground({ portrait, reducedMotion })
        const probe = document.createElement('video')
        const candidates = videoCandidates(sources, (type) => probe.canPlayType(type) !== '')
        // 動きを減らす設定のときは候補が空で、fetch もしない
        const first = candidates[0]
        setAttempt(first ? { candidates, src: first, url: null } : null)
        return () => setAttempt(null)
    }, [portrait, reducedMotion])

    // 次の動画に切り替える。もうなければ静止画のまま（attempt を null にする）
    const fail = (failed: Attempt, error: unknown) => {
        console.error(error)
        const next = nextCandidate(failed.candidates, failed.src)
        setAttempt(next ? { candidates: failed.candidates, src: next, url: null } : null)
    }

    // 試す動画を取り切って Blob URL にする。切り替え・アンマウントのときは取得を止めて Blob URL を解放する
    const src = attempt?.src ?? null
    useEffect(() => {
        if (!attempt || attempt.url !== null) return
        const current = attempt
        const controller = new AbortController()
        let url: string | null = null
        fetch(current.src, { signal: controller.signal })
            .then((response) => {
                if (!response.ok) throw new Error(`背景の動画を取れなかった: ${response.status}`)
                return response.blob()
            })
            .then((blob) => {
                // 取り終わる直前に止めたときは、Blob URL を作らない
                if (controller.signal.aborted) return
                url = URL.createObjectURL(blob)
                dispatch({ type: 'reset' })
                setAttempt({ ...current, url })
            })
            .catch((error: unknown) => {
                if (!controller.signal.aborted) fail(current, error)
            })
        return () => {
            controller.abort()
            if (url) URL.revokeObjectURL(url)
            dispatch({ type: 'reset' })
        }
        // src が変わったときだけ取り直す（url が入っても取り直さない）
    }, [src])

    const blobUrl = background && background.sources.length > 0 ? (attempt?.url ?? null) : null

    // 読み込んだのに自動再生されなかったとき（拒否された・利用者が止めていた）にボタンを出す
    const settle = () => {
        const video = videoRef.current
        if (!video || !video.paused) return
        if (playback.userPaused) {
            dispatch({ type: 'settled' })
            return
        }
        video.play().catch(() => dispatch({ type: 'settled' }))
    }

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
            <div className="start-background" aria-hidden="true">
                {blobUrl && attempt && (
                    <video
                        // Blob URL が変わったら（向き・形式が変わったら）動画を作り直す
                        key={blobUrl}
                        ref={videoRef}
                        className="start-background-video"
                        src={blobUrl}
                        autoPlay={!playback.userPaused}
                        muted
                        loop
                        playsInline
                        preload="auto"
                        poster={background?.poster}
                        // 自動再生を断られると loadeddata が来ない端末があるので、loadedmetadata でも見る（二重に呼んでも害はない）
                        onLoadedMetadata={settle}
                        onLoadedData={settle}
                        onPlaying={() => dispatch({ type: 'playing' })}
                        onPause={() => dispatch({ type: 'pause' })}
                        onEmptied={() => dispatch({ type: 'emptied' })}
                        onError={() => fail(attempt, new Error(`背景の動画を再生できなかった: ${attempt.src}`))}
                    />
                )}
                <div className="start-background-overlay" />
            </div>
            {blobUrl && playback.controls && (
                <button
                    type="button"
                    className="start-toggle"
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
