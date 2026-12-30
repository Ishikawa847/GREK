// トップ画面の背景の動画（apps/web/public/videos/）。向きと「動きを減らす」設定から、使う動画と静止画を決める

export type StartOrientation = 'portrait' | 'landscape'

export type VideoSource = { src: string; type: string }

export type StartBackground = {
    orientation: StartOrientation
    poster: string
    // 選ぶときの優先順。空なら動画を出さず静止画だけにする
    sources: readonly VideoSource[]
}

export function startBackground({
    portrait,
    reducedMotion,
}: {
    portrait: boolean
    reducedMotion: boolean
}): StartBackground {
    const orientation: StartOrientation = portrait ? 'portrait' : 'landscape'
    const base = `/videos/hero-${orientation}`
    return {
        orientation,
        poster: `${base}.jpg`,
        // webm の方が小さいので先に選び、読めないブラウザは mp4 を使う
        sources: reducedMotion
            ? []
            : [
                  { src: `${base}.webm`, type: 'video/webm; codecs="vp9"' },
                  { src: `${base}.mp4`, type: 'video/mp4' },
              ],
    }
}

// 試す動画の順。canPlay は video.canPlayType が '' 以外を返すか。
// 再生できると言う最初の1つから試し、それが失敗したときのために最後（mp4）を後ろに残す。
// どれも再生できると言わないときは mp4 だけを試す
export function videoCandidates(sources: readonly VideoSource[], canPlay: (type: string) => boolean): string[] {
    const last = sources.at(-1)
    if (!last) return []
    const first = sources.find((source) => canPlay(source.type)) ?? last
    return first === last ? [last.src] : [first.src, last.src]
}

// 動画 failed の取得か再生に失敗したときに、次に試す動画。もうなければ null（静止画のままにする）
export function nextCandidate(candidates: readonly string[], failed: string): string | null {
    const index = candidates.indexOf(failed)
    if (index === -1) return null
    return candidates[index + 1] ?? null
}

// 背景の動画の再生の状態。
// playing は実際に再生中か（video のイベントで決める）、userPaused は利用者がボタンで止めたか（ボタンでだけ変える）、
// controls は止める・流すボタンを出すか（最初に再生が始まるか、自動再生されないと分かるまでは出さない）
export type PlaybackState = { playing: boolean; userPaused: boolean; controls: boolean }

export type PlaybackEvent =
    | { type: 'playing' }
    | { type: 'pause' }
    | { type: 'emptied' }
    // 読み込んだが自動再生されなかった（拒否された・利用者が止めていた）
    | { type: 'settled' }
    // 止める・流すボタン。再生中なら止める側、そうでなければ流す側にする
    | { type: 'toggle' }
    // 向きが変わる・別の形式に切り替えるなどして動画を作り直した
    | { type: 'reset' }

export const INITIAL_PLAYBACK: PlaybackState = { playing: false, userPaused: false, controls: false }

export function playbackReducer(state: PlaybackState, event: PlaybackEvent): PlaybackState {
    switch (event.type) {
        case 'playing':
            return { ...state, playing: true, controls: true }
        case 'pause':
        case 'emptied':
            return { ...state, playing: false }
        case 'settled':
            return { ...state, controls: true }
        case 'toggle':
            return { ...state, userPaused: state.playing }
        case 'reset':
            return { ...state, playing: false, controls: false }
    }
}

// 動画の上に重ねる生成り色の層の不透明度（globals.css の .start-background-overlay と同じ値。テストで確かめる）
export const START_OVERLAY_OPACITY = 0.55

// 文字の下に敷く生成り色の下地の不透明度（globals.css の .start-panel と同じ値。テストで確かめる）。
// 層だけでは、動画が暗いときに薄い文字（--muted）が 4.5:1 に届かない
export const START_PANEL_OPACITY = 0.85
