import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { getCloudflareContext } from '@opennextjs/cloudflare'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { api } from '@/lib/api'
import { resultMetadata, siteOrigin } from '@/lib/og'
import { philosopherImage } from '@/lib/philosopher-images'
import { TocLink } from './toc-link'
import { resultUrl, shareText, xShareUrl } from '@/lib/result-share'
import { loadStats, sharePer100, typeRatio, typeShare } from '@/lib/stats'
import { traitSlider } from '@/lib/trait-slider'
import { traitOf, typeLetters } from '@/lib/type-letters'
import { CopyLinkButton } from './copy-link-button'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

// generateMetadata とページで同じ結果を使う（1リクエストで api を1回だけ呼ぶ）。存在しない id は 404
const getResult = cache(async (id: string) => {
    const res = await api().diagnoses[':id'].$get({ param: { id } })
    if (res.status === 404) notFound()
    if (!res.ok) throw new Error(`failed to load diagnosis: ${res.status}`)
    return res.json()
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params
    const result = await getResult(id)
    return resultMetadata(result.type, siteOrigin(getCloudflareContext().env.SITE_ORIGIN, await headers()))
}

// 目次に載せる節。節の id と見出しの文言はここから取り、目次のリンクと食い違わないようにする
const RESULT_SECTIONS = {
    traits: { id: 'traits', label: '性格特性', tocLabel: '性格特性' },
    qualities: { id: 'qualities', label: '強みと弱み', tocLabel: '強みと弱み' },
    // 目次では短くして、390px 幅でも1行に収める
    opposite: { id: 'opposite', label: 'あなたと正反対のタイプ', tocLabel: '正反対のタイプ' },
} as const

// 強みの印（✓）と弱みの印（△）。線だけの SVG で、色は currentColor（カードの種類で変える）
type QualityKind = 'strength' | 'weakness'

function QualityMark({ kind }: { kind: QualityKind }) {
    return (
        <svg
            className="quality-mark"
            viewBox="0 0 20 20"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
        >
            {kind === 'strength' ? <path d="M4 10.5l4 4 8-9" /> : <path d="M10 3.5l7 12.5H3z" />}
        </svg>
    )
}

// 強み・弱みのカード。見出し（h3）の下に、印と見出し・1文の説明を並べる
function QualityCard({
    kind,
    title,
    items,
}: {
    kind: QualityKind
    title: string
    items: readonly { title: string; description: string }[]
}) {
    return (
        <div className={`quality-card ${kind}`}>
            <h3>{title}</h3>
            {/* list-style: none でも Safari の VoiceOver にリストとして読ませるため、role="list" を付ける */}
            <ul className="qualities" role="list">
                {items.map((quality) => (
                    <li key={quality.title}>
                        <QualityMark kind={kind} />
                        <div>
                            <strong>{quality.title}</strong>
                            <p>{quality.description}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default async function ResultPage({ params }: Props) {
    const { id } = await params
    const [result, stats] = await Promise.all([getResult(id), loadStats(() => api().stats.$get())])
    const typeShareOfAll = stats && typeShare(stats, result.type.code)
    const ratio = stats && typeRatio(stats, result.type.code)
    const share = typeShareOfAll && ratio !== null && { total: typeShareOfAll.total, per100: sharePer100(ratio) }
    const image = philosopherImage(result.philosopher.imageKey)
    const letters = typeLetters(result.axes, result.traits)
    const oppositeImage = philosopherImage(result.opposite.philosopher.imageKey)
    // シェアする URL は generateMetadata の OGP と同じオリジンで作る
    const pageUrl = resultUrl(siteOrigin(getCloudflareContext().env.SITE_ORIGIN, await headers()), id)
    const xUrl = xShareUrl({
        text: shareText({
            typeName: result.type.name,
            typeCode: result.type.code,
            philosopherName: result.philosopher.name,
        }),
        url: pageUrl,
    })

    return (
        <>
            {/* 結果の発表（ヒーロー）。哲学者とタイプを大きく出し、スマホでも1画面目にタイプ名まで入れる */}
            <section className="hero">
                {/* ページの最初の見出しはタイプ名（h1）にしたいので、ここは見出しではなく添え書きにする */}
                <p className="hero-eyebrow">あなたに近い哲学者</p>
                {image && (
                    <div className="hero-portrait">
                        <Image src={image} alt={result.philosopher.name} loading="eager" />
                    </div>
                )}
                <p className="hero-name">
                    <strong>{result.philosopher.name}</strong>
                    {result.philosopher.school && <span className="muted">{result.philosopher.school}</span>}
                </p>
                <blockquote className="hero-quote">「{result.philosopher.quote}」</blockquote>
                <p className="hero-description muted">{result.philosopher.description}</p>
                <hr className="hero-divider" />
                <p className="hero-eyebrow">あなたのタイプ</p>
                <h1 className="hero-type">{result.type.name}</h1>
                {/* list-style: none でも Safari の VoiceOver にリストとして読ませるため、role="list" を付ける */}
                <ol className="type-letters" role="list" aria-label={`タイプコード ${result.type.code}`}>
                    {letters.map((letter) => (
                        <li key={letter.code}>
                            <span className="type-letter">{letter.code}</span>
                            <span className="type-letter-label">{letter.label}</span>
                        </li>
                    ))}
                </ol>
            </section>
            <p>{result.type.description}</p>
            {share && (
                <section className="card share">
                    {/* 100個の点のうち、100人あたりの人数だけ塗る。点は1つずつ読み上げず、図全体に説明を付ける */}
                    <div className="share-dots" role="img" aria-label={share.per100.label}>
                        {Array.from({ length: 100 }, (_, index) => (
                            <span
                                key={index}
                                className={index < share.per100.filled ? 'share-dot filled' : 'share-dot'}
                            />
                        ))}
                    </div>
                    <div className="share-text">
                        <p className="share-lead muted">このタイプは</p>
                        <p className="share-count">
                            {share.per100.lead}
                            <span className="share-emphasis">{share.per100.emphasis}</span>
                        </p>
                        <p className="share-total muted">（{share.total.toLocaleString('ja-JP')}件の診断のうち）</p>
                    </div>
                </section>
            )}
            {/* 全体比率の後に置く（比率が出ないときは解説のすぐ後）。外部のスクリプトは読み込まず、X は投稿画面へのリンクだけにする */}
            <div className="result-share">
                <a className="result-share-button result-share-x" href={xUrl} target="_blank" rel="noopener noreferrer">
                    X でシェア
                </a>
                <CopyLinkButton url={pageUrl} />
            </div>

            {/* 縦に長い結果画面で、読みたい節にすぐ飛べるようにする */}
            <nav className="result-toc" aria-label="結果の目次">
                {/* list-style: none でも Safari の VoiceOver にリストとして読ませるため、role="list" を付ける */}
                <ul role="list">
                    {Object.values(RESULT_SECTIONS).map((section) => (
                        <li key={section.id}>
                            <TocLink id={section.id}>{section.tocLabel}</TocLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <section
                id={RESULT_SECTIONS.traits.id}
                className="result-section"
                tabIndex={-1}
                aria-labelledby={`${RESULT_SECTIONS.traits.id}-heading`}
            >
                <h2 id={`${RESULT_SECTIONS.traits.id}-heading`}>{RESULT_SECTIONS.traits.label}</h2>
                <p className="muted">
                    あなたのタイプは、この4つの軸で決まります。%は、それぞれの軸でどちらの極にどれだけ寄っているかを表します。端に近いほど、その傾向が日々の考え方や行動に表れやすくなります。
                </p>
                {result.axes.map((axis) => {
                    const percent: unknown = (result.percents as Record<string, unknown>)[axis.id]
                    // axes と percents の軸がずれていたら、NaN% を出さずにエラーにする
                    if (typeof percent !== 'number') throw new Error(`percent not found for axis ${axis.id}`)
                    const trait = traitOf(result.traits, axis.id)
                    const slider = traitSlider(trait)
                    return (
                        <div key={axis.id} className={`card trait lean-${slider.side}`}>
                            <div className="trait-head">
                                <span className="muted">{axis.name}</span>
                                <strong className="trait-score">
                                    <span className="trait-percent">{trait.percent}%</span> {trait.label}
                                </strong>
                            </div>
                            {/* 読み上げでは両極の % を1つの画像として読ませ、丸の文字や棒は読ませない */}
                            <div
                                className="trait-slider"
                                role="img"
                                aria-label={`${axis.negative} ${100 - percent}%、${axis.positive} ${percent}%`}
                            >
                                <span className="trait-pole pole-left" aria-hidden="true">
                                    {axis.negativeCode}
                                </span>
                                <span className="trait-track" aria-hidden="true">
                                    <span
                                        className="trait-fill"
                                        style={{ width: `${slider.fillPercent}%`, [slider.side]: 0 }}
                                    />
                                    <span className="trait-marker" style={{ left: `${slider.markerPercent}%` }} />
                                </span>
                                <span className="trait-pole pole-right" aria-hidden="true">
                                    {axis.positiveCode}
                                </span>
                            </div>
                            <div className="trait-names">
                                <span className="pole-left">{axis.negative}</span>
                                <span className="pole-right">{axis.positive}</span>
                            </div>
                            <p className="trait-description">{trait.description}</p>
                        </div>
                    )
                })}
            </section>

            {/* 強みと弱みを見比べやすく、PC では左右2列、狭い画面では縦に並べる */}
            <section
                id={RESULT_SECTIONS.qualities.id}
                className="result-section"
                tabIndex={-1}
                aria-labelledby={`${RESULT_SECTIONS.qualities.id}-heading`}
            >
                <h2 id={`${RESULT_SECTIONS.qualities.id}-heading`}>{RESULT_SECTIONS.qualities.label}</h2>
                <div className="quality-columns">
                    <QualityCard kind="strength" title="あなたの強み" items={result.strengths} />
                    <QualityCard kind="weakness" title="あなたの弱み" items={result.weaknesses} />
                </div>
            </section>

            {/* 4文字をすべて反対の極にしたタイプ。自分のタイプの輪郭を、反対側から見せる */}
            <section
                id={RESULT_SECTIONS.opposite.id}
                className="result-section"
                tabIndex={-1}
                aria-labelledby={`${RESULT_SECTIONS.opposite.id}-heading`}
            >
                <h2 id={`${RESULT_SECTIONS.opposite.id}-heading`}>{RESULT_SECTIONS.opposite.label}</h2>
                <div className="opposite-card">
                    {oppositeImage && (
                        <div className="opposite-portrait">
                            <Image src={oppositeImage} alt={result.opposite.philosopher.name} />
                        </div>
                    )}
                    <div className="opposite-body">
                        <p className="opposite-code muted">
                            {result.opposite.code}・{result.opposite.philosopher.name}
                        </p>
                        <p className="opposite-name">{result.opposite.name}</p>
                        <p className="opposite-poles">{result.opposite.poles.join(' / ')}</p>
                        <p className="opposite-description">{result.opposite.description}</p>
                    </div>
                </div>
            </section>

            <p className="center">
                <Link href="/quiz" className="button">
                    もう一度診断する
                </Link>
            </p>
        </>
    )
}
