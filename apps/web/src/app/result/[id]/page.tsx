import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { api } from '@/lib/api'
import { philosopherImage } from '@/lib/philosopher-images'

export const dynamic = 'force-dynamic'

export default async function ResultPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    const res = await api().diagnoses[':id'].$get({ param: { id } })
    if (res.status === 404) notFound()
    if (!res.ok) throw new Error(`failed to load diagnosis: ${res.status}`)
    const result = await res.json()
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
