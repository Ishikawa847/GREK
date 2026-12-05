'use server'

import { getCloudflareContext } from '@opennextjs/cloudflare'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { api } from '@/lib/api'
import { allowSubmit, submitLimitKey } from '@/lib/rate-limit'
import { SUBMIT_LIMITED_MESSAGE, submitErrorMessage, type AnswerInput } from '@/lib/quiz'

export type SubmitResult = { error: string }

// 回答を api に送り、保存できたら結果画面に移る。回答の検証は api の入口（Zod）と core が行う
// 送りすぎ（IP アドレスごとに60秒に5回を超える）は api に送らずに断る（REQUIREMENTS.md 7.3）
export async function submitAnswers(answers: AnswerInput[]): Promise<SubmitResult> {
    const { env } = getCloudflareContext()
    if (!(await allowSubmit(env.SUBMIT_LIMITER, submitLimitKey(await headers())))) {
        return { error: SUBMIT_LIMITED_MESSAGE }
    }
    const res = await api().diagnoses.$post({ json: answers })
    if (res.status === 201) {
        const { id } = await res.json()
        redirect(`/result/${id}`)
    }
    const body = (await res.json().catch(() => ({}))) as { error?: unknown }
    return { error: submitErrorMessage(res.status, body.error) }
}
