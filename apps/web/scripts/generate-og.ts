// タイプごとの OGP 画像（1200×630）を public/og に書き出す。タイプの名前を変えたら作り直す
// 使い方: npm run og:generate -w apps/web
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createElement as h } from 'react'
// next には exports がないので、Node から読むときは拡張子まで書く
import { ImageResponse } from 'next/og.js'
import { TYPES } from '../../api/src/data/types.ts'
import { AXES } from '../../api/src/data/axes.ts'
import { OG_SIZE, SITE_NAME } from '../src/lib/og.ts'

const TAGLINE = 'あなたの考え方に近い古代ギリシャの哲学者は？'

// 画像に描く文字だけを含むフォントを Google Fonts（Noto Serif JP、OFL）から取る。実行時ではなく、このスクリプトを動かすときだけ使う
const loadFont = async (text: string): Promise<ArrayBuffer> => {
    const cssRes = await fetch(
        `https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@700&text=${encodeURIComponent(text)}`,
    )
    if (!cssRes.ok) throw new Error(`failed to load Google Fonts CSS: ${cssRes.status}`)
    const css = await cssRes.text()
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1]
    if (!url) throw new Error('font url not found in Google Fonts CSS')
    const fontRes = await fetch(url)
    if (!fontRes.ok) throw new Error(`failed to load font: ${fontRes.status}`)
    return fontRes.arrayBuffer()
}

// 4文字それぞれの極の名前（例: H 快楽・平静）
const poles = (code: string) =>
    AXES.map((axis, index) => (code[index] === axis.negativeCode ? axis.negative : axis.positive))

const render = (type: (typeof TYPES)[number]) =>
    h(
        'div',
        {
            style: {
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                background: '#f7f3ea',
                color: '#2b2620',
                border: '16px solid #8a5a2b',
                fontFamily: 'Noto Serif JP',
            },
        },
        h('div', { style: { fontSize: 36, color: '#6b6257' } }, TAGLINE),
        h('div', { style: { fontSize: 96, marginTop: 24 } }, type.name),
        h('div', { style: { fontSize: 64, color: '#8a5a2b', letterSpacing: 16 } }, type.code),
        h('div', { style: { fontSize: 30, color: '#6b6257', marginTop: 24 } }, poles(type.code).join(' / ')),
        h('div', { style: { fontSize: 32, marginTop: 40 } }, SITE_NAME),
    )

const text = [TAGLINE, SITE_NAME, ' /', ...TYPES.flatMap((type) => [type.name, type.code, ...poles(type.code)])].join(
    '',
)
const font = await loadFont([...new Set(text)].join(''))
const outDir = join(import.meta.dirname, '../public/og')
mkdirSync(outDir, { recursive: true })
for (const type of TYPES) {
    const image = new ImageResponse(render(type), {
        ...OG_SIZE,
        fonts: [{ name: 'Noto Serif JP', data: font, weight: 700, style: 'normal' }],
    })
    writeFileSync(join(outDir, `${type.code}.png`), Buffer.from(await image.arrayBuffer()))
}
// どのタイプ名で描いたかを残す。テストで今の TYPES と比べ、名前を変えて作り直し忘れたら落とす
const manifest = Object.fromEntries(TYPES.map((type) => [type.code, type.name]))
writeFileSync(join(outDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)
console.log(`wrote ${TYPES.length} images to ${outDir}`)
