// タイプごとの OGP 画像（1200×630）を public/og に書き出す。タイプの名前・哲学者・哲学者の画像を変えたら作り直す
// 使い方: npm run og:generate -w apps/web
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createElement as h } from 'react'
// next には exports がないので、Node から読むときは拡張子まで書く
import { ImageResponse } from 'next/og.js'
import { TYPES } from '../../api/src/data/types.ts'
import { AXES } from '../../api/src/data/axes.ts'
import { PHILOSOPHERS } from '../../api/src/data/philosophers.ts'
import { OG_SIZE, SITE_NAME } from '../src/lib/og.ts'
import { ogPhilosopherRecord, philosopherImagePath, typePhilosopher } from '../src/lib/og-philosopher.ts'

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

// タイプの哲学者と、その画像（src/assets/<image>.png）
const philosopherOf = (code: string) => typePhilosopher(code, AXES, PHILOSOPHERS)
const ASSETS_DIR = join(import.meta.dirname, '../src/assets')

// 左に哲学者の画像と名前、右にタイプの文字
const render = (type: (typeof TYPES)[number]) => {
    const philosopher = philosopherOf(type.code)
    const image = `data:image/png;base64,${readFileSync(philosopherImagePath(ASSETS_DIR, philosopher.image)).toString('base64')}`
    return h(
        'div',
        {
            style: {
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                padding: '0 48px',
                background: '#f7f3ea',
                color: '#2b2620',
                border: '16px solid #8a5a2b',
                fontFamily: 'Noto Serif JP',
            },
        },
        h(
            'div',
            { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', width: 400 } },
            h(
                'div',
                {
                    style: {
                        display: 'flex',
                        padding: 12,
                        background: '#fffdf8',
                        border: '2px solid #d9cfbf',
                        borderRadius: 12,
                    },
                },
                h('img', { src: image, height: 416, style: { objectFit: 'contain', maxWidth: 372 } }),
            ),
            h('div', { style: { fontSize: 32, marginTop: 12 } }, philosopher.name),
        ),
        h(
            'div',
            {
                style: {
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flex: 1,
                    marginLeft: 32,
                },
            },
            h('div', { style: { fontSize: 28, color: '#6b6257' } }, TAGLINE),
            h('div', { style: { fontSize: 72, marginTop: 24 } }, type.name),
            h('div', { style: { fontSize: 56, color: '#8a5a2b', letterSpacing: 16 } }, type.code),
            h('div', { style: { fontSize: 26, color: '#6b6257', marginTop: 20 } }, poles(type.code).join(' / ')),
            h('div', { style: { fontSize: 30, marginTop: 36 } }, SITE_NAME),
        ),
    )
}

const text = [
    TAGLINE,
    SITE_NAME,
    ' /',
    ...TYPES.flatMap((type) => [type.name, type.code, ...poles(type.code), philosopherOf(type.code).name]),
].join('')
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
// どの哲学者（id・名前）のどの画像で描いたかも残す。テストで今のデータ・画像と比べ、変えて作り直し忘れたら落とす
const philosophers = ogPhilosopherRecord(TYPES, AXES, PHILOSOPHERS, ASSETS_DIR)
writeFileSync(join(outDir, 'philosophers.json'), `${JSON.stringify(philosophers, null, 2)}\n`)
console.log(`wrote ${TYPES.length} images to ${outDir}`)
