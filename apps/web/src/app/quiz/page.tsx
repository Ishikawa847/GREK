import { api } from '@/lib/api'
import { QuizForm } from './quiz-form'

// 設問は D1 にあるので、ビルド時ではなくリクエストごとに取得する
export const dynamic = 'force-dynamic'

export default async function QuizPage() {
    const res = await api().questions.$get()
    if (!res.ok) throw new Error(`failed to load questions: ${res.status}`)
    const questions = await res.json()
    return (
        <>
            <h1>問い</h1>
            <p className="muted">すべての問いに答えてください。正解はありません。直感で選んでください。</p>
            <QuizForm questions={questions} />
        </>
    )
}
