import { describe, expect, test } from 'vitest'
import { contrastRatio, heroBackground, HERO_OVERLAY_OPACITY, HERO_PANEL_OPACITY, mix, PAPER } from './hero-video.ts'

describe('heroBackground', () => {
    test('横長の画面では横長版を、webm を先にして使う', () => {
        expect(heroBackground({ portrait: false, reducedMotion: false })).toEqual({
            orientation: 'landscape',
            poster: '/videos/hero-landscape.jpg',
            sources: [
                { src: '/videos/hero-landscape.webm', type: 'video/webm' },
                { src: '/videos/hero-landscape.mp4', type: 'video/mp4' },
            ],
        })
    })

    test('縦長の画面では縦長版だけを使う', () => {
        expect(heroBackground({ portrait: true, reducedMotion: false })).toEqual({
            orientation: 'portrait',
            poster: '/videos/hero-portrait.jpg',
            sources: [
                { src: '/videos/hero-portrait.webm', type: 'video/webm' },
                { src: '/videos/hero-portrait.mp4', type: 'video/mp4' },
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

describe('文字のコントラスト', () => {
    const FG = [0x2b, 0x26, 0x20] as const
    const MUTED = [0x6b, 0x62, 0x57] as const
    const BLACK = [0, 0, 0] as const
    const WHITE = [255, 255, 255] as const

    test('既知の値で比を計算する', () => {
        expect(contrastRatio(BLACK, WHITE)).toBeCloseTo(21, 5)
        expect(contrastRatio(WHITE, WHITE)).toBeCloseTo(1, 5)
    })

    // 動画が真っ黒でも真っ白でも、生成り色の層と文字の下地を重ねた後の色に対して 4.5:1 以上
    test.each([
        ['黒', BLACK],
        ['白', WHITE],
    ])('動画が%sのときも、本文と薄い文字が 4.5:1 以上', (_, video) => {
        const background = mix(PAPER, mix(PAPER, video, HERO_OVERLAY_OPACITY), HERO_PANEL_OPACITY)
        expect(contrastRatio(FG, background)).toBeGreaterThanOrEqual(4.5)
        expect(contrastRatio(MUTED, background)).toBeGreaterThanOrEqual(4.5)
    })
})
