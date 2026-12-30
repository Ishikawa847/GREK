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

export default async function ResultPage({ params }: Props) {
    const { id } = await params
    const [result, stats] = await Promise.all([getResult(id), loadStats(() => api().stats.$get())])
    const share = stats && typeShare(stats, result.type.code)
    const image = philosopherImage(result.philosopher.imageKey)

    return (
        <>
            {/* ページの最初の見出しはタイプ名（h1）にしたいので、ここは「あなたのタイプ」と同じ添え書きにする */}
            <p className="center muted">あなたに近い哲学者</p>
            <div className="card philosopher">
                {image && <Image src={image} alt={result.philosopher.name} />}
                <div>
                    <strong>{result.philosopher.name}</strong>
                    {result.philosopher.school && <span className="muted">（{result.philosopher.school}）</span>}
                    <p>{result.philosopher.description}</p>
                    <blockquote className="muted">「{result.philosopher.quote}」</blockquote>
                </div>
            </div>

            <p className="center muted">あなたのタイプ</p>
            <h1 className="center">
                {result.type.name}
                <br />
                <span className="muted">{result.type.code}</span>
            </h1>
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
                const trait = result.traits.find((candidate) => candidate.axisId === axis.id)
                if (!trait) throw new Error(`trait not found for axis ${axis.id}`)
                return (
                    <div key={axis.id} className="card">
                        <strong>
                            {axis.name}: {trait.percent}% {trait.label}
                        </strong>
                        <div className="axis-labels">
                            <span>
                                {axis.negativeCode} {axis.negative} {100 - percent}%
                            </span>
                            <span>
                                {percent}% {axis.positive} {axis.positiveCode}
                            </span>
                        </div>
                        <div
                            className="bar"
                            role="img"
                            aria-label={`${axis.negative} ${100 - percent}%、${axis.positive} ${percent}%`}
                        >
                            <span style={{ width: `${percent}%`, marginLeft: 'auto' }} />
                        </div>
                        <p className="trait-description">{trait.description}</p>
                    </div>
                )
            })}

            <h2>あなたの強み</h2>
            <ul className="card qualities">
                {result.strengths.map((quality) => (
                    <li key={quality.title}>
                        <strong>{quality.title}</strong>
                        <p>{quality.description}</p>
                    </li>
                ))}
            </ul>

            <h2>あなたの弱み</h2>
            <ul className="card qualities">
                {result.weaknesses.map((quality) => (
                    <li key={quality.title}>
                        <strong>{quality.title}</strong>
                        <p>{quality.description}</p>
                    </li>
                ))}
            </ul>

            <p className="center">
                <Link href="/quiz" className="button">
                    もう一度診断する
                </Link>
            </p>
        </>
    )
}
