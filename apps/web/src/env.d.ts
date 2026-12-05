// getCloudflareContext().env の型。バインディングと変数は wrangler.jsonc と合わせる
interface CloudflareEnv {
    API: { fetch: typeof fetch }
    SUBMIT_LIMITER?: import('./lib/rate-limit').RateLimiter
    // 公開先のオリジン（例: https://grek-web.<サブドメイン>.workers.dev）。空ならリクエストのホストから作る
    SITE_ORIGIN?: string
}
