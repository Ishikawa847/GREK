import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import {
    INITIAL_PLAYBACK,
    nextCandidate,
    playbackReducer,
    START_OVERLAY_OPACITY,
    START_PANEL_OPACITY,
    startBackground,
    videoCandidates,
    type PlaybackState,
} from './start-video.ts'

const WEBM = { src: '/videos/hero-landscape.webm', type: 'video/webm; codecs="vp9"' }
const MP4 = { src: '/videos/hero-landscape.mp4', type: 'video/mp4' }

describe('startBackground', () => {
    test('横長の画面では横長版を、webm を先にして使う', () => {
        expect(startBackground({ portrait: false, reducedMotion: false })).toEqual({
            orientation: 'landscape',
            poster: '/videos/hero-landscape.jpg',
            sources: [WEBM, MP4],
        })
    })

    test('縦長の画面では縦長版だけを使う', () => {
        expect(startBackground({ portrait: true, reducedMotion: false })).toEqual({
            orientation: 'portrait',
            poster: '/videos/hero-portrait.jpg',
            sources: [
                { src: '/videos/hero-portrait.webm', type: WEBM.type },
                { src: '/videos/hero-portrait.mp4', type: MP4.type },
            ],
        })
    })

    test('動きを減らす設定では動画を使わず、静止画だけにする', () => {
        expect(startBackground({ portrait: true, reducedMotion: true })).toEqual({
            orientation: 'portrait',
            poster: '/videos/hero-portrait.jpg',
            sources: [],
        })
        expect(startBackground({ portrait: false, reducedMotion: true }).sources).toEqual([])
    })
})

describe('videoCandidates', () => {
    test('webm を再生できるなら webm を先に、失敗したときのために mp4 を後に試す', () => {
        expect(videoCandidates([WEBM, MP4], () => true)).toEqual([WEBM.src, MP4.src])
    })

    test('webm を再生できないなら mp4 だけを試す', () => {
        expect(videoCandidates([WEBM, MP4], (type) => type.startsWith('video/mp4'))).toEqual([MP4.src])
    })

    test('どれも再生できると言わないときも、mp4 だけを試す', () => {
        expect(videoCandidates([WEBM, MP4], () => false)).toEqual([MP4.src])
    })

    test('動画がなければ何も試さない', () => {
        expect(videoCandidates([], () => true)).toEqual([])
    })
})

describe('nextCandidate', () => {
    test('webm が失敗したら mp4 に切り替える', () => {
        expect(nextCandidate([WEBM.src, MP4.src], WEBM.src)).toBe(MP4.src)
    })

    test('mp4 も失敗したら、もう試さない（静止画のまま）', () => {
        expect(nextCandidate([WEBM.src, MP4.src], MP4.src)).toBeNull()
        expect(nextCandidate([MP4.src], MP4.src)).toBeNull()
    })

    test('候補にない動画の失敗では何も試さない', () => {
        expect(nextCandidate([WEBM.src, MP4.src], '/videos/unknown.webm')).toBeNull()
    })
})

describe('playbackReducer', () => {
    const playing: PlaybackState = { playing: true, userPaused: false, controls: true }

    test('最初は再生しておらず、利用者も止めておらず、ボタンも出さない', () => {
        expect(INITIAL_PLAYBACK).toEqual({ playing: false, userPaused: false, controls: false })
    })

    test('playing で再生中になってボタンを出し、pause・emptied で再生中でなくなる', () => {
        expect(playbackReducer(INITIAL_PLAYBACK, { type: 'playing' })).toEqual(playing)
        expect(playbackReducer(playing, { type: 'pause' })).toEqual({ ...playing, playing: false })
        expect(playbackReducer(playing, { type: 'emptied' })).toEqual({ ...playing, playing: false })
    })

    test('自動再生されないと分かったら、再生中でないままボタンを出す', () => {
        expect(playbackReducer(INITIAL_PLAYBACK, { type: 'settled' })).toEqual({
            playing: false,
            userPaused: false,
            controls: true,
        })
    })

    test('再生中にボタンを押すと、利用者が止めたことにする（再生中かは pause を待つ）', () => {
        expect(playbackReducer(playing, { type: 'toggle' })).toEqual({ ...playing, userPaused: true })
    })

    test('再生していないときにボタンを押すと、利用者が止めていないことにする（再生中かは playing を待つ）', () => {
        const paused = { playing: false, userPaused: true, controls: true }
        expect(playbackReducer(paused, { type: 'toggle' })).toEqual({ ...paused, userPaused: false })
        // 自動再生を断られて止まっているときも、押せば流す側になる
        const blocked = { playing: false, userPaused: false, controls: true }
        expect(playbackReducer(blocked, { type: 'toggle' })).toEqual(blocked)
    })

    test('動画を作り直したら再生中でなくなってボタンを隠し、利用者が止めたかは引き継ぐ', () => {
        expect(playbackReducer(playing, { type: 'reset' })).toEqual(INITIAL_PLAYBACK)
        expect(playbackReducer({ ...playing, userPaused: true }, { type: 'reset' })).toEqual({
            playing: false,
            userPaused: true,
            controls: false,
        })
    })
})

// 文字のコントラスト。色と不透明度は globals.css から読み、CSS を変えたらこのテストも追従する
describe('文字のコントラスト', () => {
    type Rgb = readonly [number, number, number]
    const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8')

    const cssColor = (name: string): Rgb => {
        const match = css.match(new RegExp(`--${name}:\\s*#([0-9a-fA-F]{6})`))
        if (!match) throw new Error(`globals.css に --${name} がない`)
        const value = Number.parseInt(match[1]!, 16)
        return [(value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff]
    }

    const ruleBody = (selector: string): string => {
        const match = css.match(new RegExp(`(?:^|\\n)${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`))
        if (!match) throw new Error(`globals.css に ${selector} がない`)
        return match[1]!
    }

    // 上の色 top を不透明度 alpha で下の色 bottom に重ねた色（sRGB のまま混ぜる。ブラウザの合成と同じ）
    const mix = (top: Rgb, bottom: Rgb, alpha: number): Rgb =>
        [0, 1, 2].map((i) => top[i]! * alpha + bottom[i]! * (1 - alpha)) as unknown as Rgb

    const luminance = (color: Rgb): number => {
        const [r, g, b] = color.map((value) => {
            const c = value / 255
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
        }) as [number, number, number]
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }

    // WCAG 2 のコントラスト比
    const contrastRatio = (a: Rgb, b: Rgb): number => {
        const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
        return (light + 0.05) / (dark + 0.05)
    }

    const BG = cssColor('bg')
    const FG = cssColor('fg')
    const MUTED = cssColor('muted')
    const BLACK: Rgb = [0, 0, 0]
    const WHITE: Rgb = [255, 255, 255]

    test('比の計算は既知の値に合う', () => {
        expect(contrastRatio(BLACK, WHITE)).toBeCloseTo(21, 5)
        expect(contrastRatio(WHITE, WHITE)).toBeCloseTo(1, 5)
    })

    test('層と下地は --bg の色で、不透明度は定数と同じ', () => {
        const overlay = ruleBody('.start-background-overlay')
        expect(overlay).toMatch(/background:\s*var\(--bg\)/)
        expect(Number(overlay.match(/opacity:\s*([\d.]+)/)?.[1])).toBe(START_OVERLAY_OPACITY)

        const panel = ruleBody('.start-panel')
        const percent = panel.match(/background:\s*color-mix\(in srgb, var\(--bg\) ([\d.]+)%, transparent\)/)?.[1]
        expect(Number(percent) / 100).toBe(START_PANEL_OPACITY)
    })

    // 動画が真っ黒でも真っ白でも、生成り色の層と文字の下地を重ねた後の色に対して 4.5:1 以上
    test.each([
        ['黒', BLACK],
        ['白', WHITE],
    ])('動画が%sのときも、本文と薄い文字が 4.5:1 以上', (_, video) => {
        const background = mix(BG, mix(BG, video, START_OVERLAY_OPACITY), START_PANEL_OPACITY)
        expect(contrastRatio(FG, background)).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(MUTED, background)).toBeGreaterThanOrEqual(4.5)
    })
})
