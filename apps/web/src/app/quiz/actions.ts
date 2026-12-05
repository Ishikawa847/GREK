'use server'

import { redirect } from 'next/navigation'
import { api } from '@/lib/api'
import type { AnswerInput } from '@/lib/quiz'

export type SubmitResult = { error: string }

// 回答を api に送り、保存できたら結果画面に移る。回答の検証は api の入口（Zod）と core が行う
export async function submitAnswers(answers: AnswerInput[]): Promise<SubmitResult> {
    const res = await api().diagnoses.$post({ json: answers })
    if (res.status === 201) {
        const { id } = await res.json()
        redirect(`/result/${id}`)
    }
    if (res.status === 400) {
        const body = (await res.json()) as { error?: string }
        if (body.error === 'missing') return { error: 'すべての問いに答えてください。' }
        if (body.error === 'unknown') return { error: '問いが更新されました。ページを読み込み直してください。' }
    }
    return { error: '送信できませんでした。時間をおいて、もう一度お試しください。' }
}
