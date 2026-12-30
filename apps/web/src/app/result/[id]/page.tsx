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
import { loadStats, typeShare } from '@/lib/stats'
import { traitSlider } from '@/lib/trait-slider'
import { traitOf, typeLetters } from '@/lib/type-letters'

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

// 強み・弱みの一覧。見出しと1文の説明を、項目ごとに線で区切って並べる
function QualityList({ title, items }: { title: string; items: readonly { title: string; description: string }[] }) {
    return (
        <>
            <h2>{title}</h2>
            <ul className="card qualities">
                {items.map((quality) => (
                    <li key={quality.title}>
                        <strong>{quality.title}</strong>
                        <p>{quality.description}</p>
                    </li>
                ))}
            </ul>
        </>
    )
}

export default async function ResultPage({ params }: Props) {
    const { id } = await params
    const [result, stats] = await Promise.all([getResult(id), loadStats(() => api().stats.$get())])
    const share = stats && typeShare(stats, result.type.code)
    const image = philosopherImage(result.philosopher.imageKey)
    const letters = typeLetters(result.axes, result.traits)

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
                <p className="center muted">
                    このタイプは全体の <strong>{share.percent}%</strong>（{share.total.toLocaleString('ja-JP')}{' '}
                    件の診断のうち）
                </p>
            )}

            <h2>性格特性</h2>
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

            <QualityList title="あなたの強み" items={result.strengths} />
            <QualityList title="あなたの弱み" items={result.weaknesses} />

            <p className="center">
                <Link href="/quiz" className="button">
                    もう一度診断する
                </Link>
            </p>
        </>
    )
}
