import { getCloudflareContext } from '@opennextjs/cloudflare'
import { hc } from 'hono/client'
import type { AppType } from '@grek/api'

// サーバー側（Server Component・Server Action）からだけ使う。api の Worker を Service Binding で呼ぶ。URL のホスト名は使われない（バインディング先に届く）
export const api = () => {
    const { env } = getCloudflareContext()
    return hc<AppType>('https://grek-api.internal', {
        fetch: (input: RequestInfo | URL, init?: RequestInit) => env.API.fetch(input, init),
    })
}
