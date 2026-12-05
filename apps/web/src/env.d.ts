// getCloudflareContext().env の型。バインディングは wrangler.jsonc と合わせる
interface CloudflareEnv {
    API: { fetch: typeof fetch }
}
