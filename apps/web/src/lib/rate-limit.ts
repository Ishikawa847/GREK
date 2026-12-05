// 回答の送信（Server Action）の制限。しきい値（60秒に5回）は wrangler.jsonc の ratelimits に書く（REQUIREMENTS.md 7.3）
// IP アドレスは制限の判定にだけ使い、保存もログ出力もしない

export type RateLimiter = { limit: (options: { key: string }) => Promise<{ success: boolean }> }

export const submitLimitKey = (headers: Headers): string => `submit:${headers.get('cf-connecting-ip') ?? 'unknown'}`

export const allowSubmit = async (limiter: RateLimiter, key: string): Promise<boolean> => {
    try {
        return (await limiter.limit({ key })).success
    } catch (error) {
        // 制限の仕組みが落ちても診断はできるようにする（api の入口の検証は別にある）
        console.error('rate limit check failed', error instanceof Error ? error.message : error)
        return true
    }
}
