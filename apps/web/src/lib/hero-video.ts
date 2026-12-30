// トップ画面の背景の動画（apps/web/public/videos/）。向きと「動きを減らす」設定から、使う動画と静止画を決める

export type HeroOrientation = 'portrait' | 'landscape'

export type HeroBackground = {
    orientation: HeroOrientation
    poster: string
    // <source> に並べる順。空なら動画を出さず静止画だけにする
    sources: readonly { src: string; type: string }[]
}

export function heroBackground({
    portrait,
    reducedMotion,
}: {
    portrait: boolean
    reducedMotion: boolean
}): HeroBackground {
    const orientation: HeroOrientation = portrait ? 'portrait' : 'landscape'
    const base = `/videos/hero-${orientation}`
    return {
        orientation,
        poster: `${base}.jpg`,
        // webm の方が小さいので先に置き、読めないブラウザは mp4 を使う
        sources: reducedMotion
            ? []
            : [
                  { src: `${base}.webm`, type: 'video/webm; codecs="vp9"' },
                  { src: `${base}.mp4`, type: 'video/mp4' },
              ],
    }
}

// 動画を1つだけ選ぶ。canPlay は video.canPlayType が '' 以外を返すか。
// どれも再生できると言わないときは、最後（mp4）を試す
export function chooseVideoSource(
    sources: HeroBackground['sources'],
    canPlay: (type: string) => boolean,
): string | null {
    return (sources.find((source) => canPlay(source.type)) ?? sources.at(-1))?.src ?? null
}

// 背景の動画の再生の状態。playing は実際に再生中か（video のイベントで決める）、
// userPaused は利用者がボタンで止めたか（ボタンでだけ変える）
export type PlaybackState = { playing: boolean; userPaused: boolean }

export type PlaybackEvent =
    | { type: 'playing' }
    | { type: 'pause' }
    | { type: 'emptied' }
    // 止める・流すボタン。再生中なら止める側、そうでなければ流す側にする
    | { type: 'toggle' }
    // 向きが変わるなどして動画を作り直した
    | { type: 'reset' }

export const INITIAL_PLAYBACK: PlaybackState = { playing: false, userPaused: false }

export function playbackReducer(state: PlaybackState, event: PlaybackEvent): PlaybackState {
    switch (event.type) {
        case 'playing':
            return { ...state, playing: true }
        case 'pause':
        case 'emptied':
        case 'reset':
            return { ...state, playing: false }
        case 'toggle':
            return { ...state, userPaused: state.playing }
    }
}

type Rgb = readonly [number, number, number]

// 生成り色（globals.css の --bg）
export const PAPER: Rgb = [0xf7, 0xf3, 0xea]

// 動画の上に重ねる生成り色の層の不透明度
export const HERO_OVERLAY_OPACITY = 0.55

// 文字の下に敷く生成り色の下地の不透明度。層だけでは、動画が暗いときに薄い文字（--muted）が 4.5:1 に届かない
export const HERO_PANEL_OPACITY = 0.85

// '#rrggbb' を RGB に
export function hexToRgb(hex: string): Rgb {
    const value = Number.parseInt(hex.slice(1), 16)
    return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff]
}

// 上の色 top を不透明度 alpha で下の色 bottom に重ねた色
export function mix(top: Rgb, bottom: Rgb, alpha: number): Rgb {
    return [0, 1, 2].map((i) => top[i]! * alpha + bottom[i]! * (1 - alpha)) as unknown as Rgb
}

function luminance(color: Rgb): number {
    const [r, g, b] = color.map((value) => {
        const c = value / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    }) as [number, number, number]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// WCAG 2 のコントラスト比
export function contrastRatio(a: Rgb, b: Rgb): number {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
    return (light + 0.05) / (dark + 0.05)
}
