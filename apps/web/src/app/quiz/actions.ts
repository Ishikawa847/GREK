'use server'

import { redirect } from 'next/navigation'
import { api } from '@/lib/api'
import { submitErrorMessage, type AnswerInput } from '@/lib/quiz'

export type SubmitResult = { error: string }

// 回答を api に送り、保存できたら結果画面に移る。回答の検証は api の入口（Zod）と core が行う
export async function submitAnswers(answers: AnswerInput[]): Promise<SubmitResult> {
    const res = await api().diagnoses.$post({ json: answers })
    if (res.status === 201) {
        const { id } = await res.json()
        redirect(`/result/${id}`)
    }
    const body = (await res.json().catch(() => ({}))) as { error?: unknown }
    return { error: submitErrorMessage(res.status, body.error) }
}
