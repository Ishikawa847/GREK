import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { headers } from 'next/headers'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { api } from '@/lib/api'
import { resultMetadata } from '@/lib/og'
import { philosopherImage } from '@/lib/philosopher-images'
import { typeShare } from '@/lib/stats'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

// generateMetadata とページで同じ結果を使う（1リクエストで api を1回だけ呼ぶ）。存在しない id は 404
const getResult = cache(async (id: string) => {
    const res = await api().diagnoses[':id'].$get({ param: { id } })
    if (res.status === 404) notFound()
    if (!res.ok) throw new Error(`failed to load diagnosis: ${res.status}`)
    return res.json()
})

// OGP の画像 URL は絶対 URL にする。公開先のドメインは #12 で決まるので、それまでの暫定としてリクエストのホストから作る
// （#12 で固定のオリジンに置き換える）。Host はリクエスト側が決める値なので、URL にならなければ localhost にする
const requestOrigin = async (): Promise<string> => {
    const headerList = await headers()
    const host = headerList.get('host') ?? 'localhost'
    const forwarded = headerList.get('x-forwarded-proto')
    const proto =
        forwarded === 'http' || forwarded === 'https' ? forwarded : host.startsWith('localhost') ? 'http' : 'https'
    try {
        return new URL(`${proto}://${host}`).origin
    } catch {
        return 'http://localhost'
    }
}

// 全体の集計。取れなくても結果は出したいので、失敗したら比率を出さない（null）
const getStats = async () => {
    try {
        const res = await api().stats.$get()
        if (!res.ok) throw new Error(`failed to load stats: ${res.status}`)
        return await res.json()
    } catch (error) {
        console.error(error)
        return null
    }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { id } = await params
    const result = await getResult(id)
    return resultMetadata(result.type, await requestOrigin())
}

export default async function ResultPage({ params }: Props) {
    const { id } = await params
    const [result, stats] = await Promise.all([getResult(id), getStats()])
    const share = stats && typeShare(stats, result.type.code)
    const image = philosopherImage(result.philosopher.imageKey)

    return (
        <>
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

            <h2>4つの軸</h2>
            {result.axes.map((axis) => {
                const percent: unknown = (result.percents as Record<string, unknown>)[axis.id]
                // axes と percents の軸がずれていたら、NaN% を出さずにエラーにする
                if (typeof percent !== 'number') throw new Error(`percent not found for axis ${axis.id}`)
                return (
                    <div key={axis.id} className="card">
                        <strong>{axis.name}</strong>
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
                    </div>
                )
            })}

            <h2>近い哲学者</h2>
            <div className="card philosopher">
                {image && <Image src={image} alt={result.philosopher.name} />}
                <div>
                    <strong>{result.philosopher.name}</strong>
                    {result.philosopher.school && <span className="muted">（{result.philosopher.school}）</span>}
                    <p>{result.philosopher.description}</p>
                    <blockquote className="muted">「{result.philosopher.quote}」</blockquote>
                </div>
            </div>

            <p className="center">
                <Link href="/quiz" className="button">
                    もう一度診断する
                </Link>
            </p>
        </>
    )
}
