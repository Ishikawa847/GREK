import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import {
    chooseVideoSource,
    contrastRatio,
    heroBackground,
    hexToRgb,
    HERO_OVERLAY_OPACITY,
    HERO_PANEL_OPACITY,
    INITIAL_PLAYBACK,
    mix,
    PAPER,
    playbackReducer,
    type PlaybackState,
} from './hero-video.ts'

const WEBM = { src: '/videos/hero-landscape.webm', type: 'video/webm; codecs="vp9"' }
const MP4 = { src: '/videos/hero-landscape.mp4', type: 'video/mp4' }

describe('heroBackground', () => {
    test('横長の画面では横長版を、webm を先にして使う', () => {
        expect(heroBackground({ portrait: false, reducedMotion: false })).toEqual({
            orientation: 'landscape',
            poster: '/videos/hero-landscape.jpg',
            sources: [WEBM, MP4],
        })
    })

    test('縦長の画面では縦長版だけを使う', () => {
        expect(heroBackground({ portrait: true, reducedMotion: false })).toEqual({
            orientation: 'portrait',
            poster: '/videos/hero-portrait.jpg',
            sources: [
                { src: '/videos/hero-portrait.webm', type: WEBM.type },
                { src: '/videos/hero-portrait.mp4', type: MP4.type },
            ],
        })
    })

    test('動きを減らす設定では動画を使わず、静止画だけにする', () => {
        expect(heroBackground({ portrait: true, reducedMotion: true })).toEqual({
            orientation: 'portrait',
            poster: '/videos/hero-portrait.jpg',
            sources: [],
        })
        expect(heroBackground({ portrait: false, reducedMotion: true }).sources).toEqual([])
    })
})

describe('chooseVideoSource', () => {
    test('webm を再生できるなら webm を1つだけ選ぶ', () => {
        expect(chooseVideoSource([WEBM, MP4], () => true)).toBe(WEBM.src)
    })

    test('webm を再生できないなら mp4 を選ぶ', () => {
        expect(chooseVideoSource([WEBM, MP4], (type) => type.startsWith('video/mp4'))).toBe(MP4.src)
    })

    test('どれも再生できると言わないときは、最後の mp4 を試す', () => {
        expect(chooseVideoSource([WEBM, MP4], () => false)).toBe(MP4.src)
    })

    test('動画がなければ何も取らない', () => {
        expect(chooseVideoSource([], () => true)).toBeNull()
    })
})

describe('playbackReducer', () => {
    const playing: PlaybackState = { playing: true, userPaused: false }

    test('最初は再生しておらず、利用者も止めていない', () => {
        expect(INITIAL_PLAYBACK).toEqual({ playing: false, userPaused: false })
    })

    test('playing で再生中になり、pause・emptied で再生中でなくなる', () => {
        expect(playbackReducer(INITIAL_PLAYBACK, { type: 'playing' })).toEqual(playing)
        expect(playbackReducer(playing, { type: 'pause' })).toEqual(INITIAL_PLAYBACK)
        expect(playbackReducer(playing, { type: 'emptied' })).toEqual(INITIAL_PLAYBACK)
    })

    test('再生中にボタンを押すと、利用者が止めたことにする（再生中かは pause を待つ）', () => {
        expect(playbackReducer(playing, { type: 'toggle' })).toEqual({ playing: true, userPaused: true })
    })

    test('再生していないときにボタンを押すと、利用者が止めていないことにする（再生中かは playing を待つ）', () => {
        expect(playbackReducer({ playing: false, userPaused: true }, { type: 'toggle' })).toEqual(INITIAL_PLAYBACK)
        // 自動再生を断られて止まっているときも、押せば流す側になる
        expect(playbackReducer(INITIAL_PLAYBACK, { type: 'toggle' })).toEqual(INITIAL_PLAYBACK)
    })

    test('動画を作り直したら再生中でなくなり、利用者が止めたかは引き継ぐ', () => {
        expect(playbackReducer(playing, { type: 'reset' })).toEqual(INITIAL_PLAYBACK)
        expect(playbackReducer({ playing: true, userPaused: true }, { type: 'reset' })).toEqual({
            playing: false,
            userPaused: true,
        })
    })
})

describe('文字のコントラスト', () => {
    // globals.css の色を読む。CSS の色を変えたら、このテストも追従する
    const css = readFileSync(new URL('../app/globals.css', import.meta.url), 'utf8')
    const cssColor = (name: string) => {
        const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))
        if (!match) throw new Error(`globals.css に --${name} がない`)
        return hexToRgb(match[1]!)
    }
    const BG = cssColor('bg')
    const FG = cssColor('fg')
    const MUTED = cssColor('muted')
    const BLACK = [0, 0, 0] as const
    const WHITE = [255, 255, 255] as const

    test('層と下地の色は --bg と同じ', () => {
        expect(PAPER).toEqual(BG)
    })

    test('既知の値で比を計算する', () => {
        expect(hexToRgb('#8a5a2b')).toEqual([0x8a, 0x5a, 0x2b])
        expect(contrastRatio(BLACK, WHITE)).toBeCloseTo(21, 5)
        expect(contrastRatio(WHITE, WHITE)).toBeCloseTo(1, 5)
    })

    // 動画が真っ黒でも真っ白でも、生成り色の層と文字の下地を重ねた後の色に対して 4.5:1 以上
    test.each([
        ['黒', BLACK],
        ['白', WHITE],
    ])('動画が%sのときも、本文と薄い文字が 4.5:1 以上', (_, video) => {
        const background = mix(BG, mix(BG, video, HERO_OVERLAY_OPACITY), HERO_PANEL_OPACITY)
        expect(contrastRatio(FG, background)).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(MUTED, background)).toBeGreaterThanOrEqual(4.5)
    })
})
