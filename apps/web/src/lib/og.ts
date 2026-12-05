import type { Metadata } from 'next'

// OGP 画像はタイプ（16種類）だけで決まるので、scripts/generate-og.ts で public/og に事前に作る（REQUIREMENTS.md 7.2）
export const OG_SIZE = { width: 1200, height: 630 } as const

export const SITE_NAME = 'manteia'

export const ogImagePath = (code: string): string => {
    // パスに入れるので、タイプコードの形（大文字4文字）だけを受け付ける
    if (!/^[A-Z]{4}$/.test(code)) throw new Error(`invalid type code: ${code}`)
    return `/og/${code}.png`
}

type ResultType = { code: string; name: string; description: string }

// /result/[id] の generateMetadata の中身。base は OGP の画像 URL を絶対 URL にするためのオリジン
export const resultMetadata = (type: ResultType, base: string): Metadata => {
    const title = `あなたは「${type.name}」（${type.code}）｜${SITE_NAME}`
    const image = ogImagePath(type.code)
    return {
        title,
        description: type.description,
        metadataBase: new URL(base),
        openGraph: {
            title,
            description: type.description,
            siteName: SITE_NAME,
            type: 'website',
            images: [{ url: image, ...OG_SIZE, alt: `${type.name}（${type.code}）` }],
        },
        twitter: { card: 'summary_large_image', title, description: type.description, images: [image] },
    }
}

// OGP の画像 URL を絶対 URL にするためのオリジン。wrangler.jsonc の SITE_ORIGIN を使い、
// 空か URL でなければリクエストのホストから作る（Host はリクエスト側が決める値なので、URL にならなければ localhost）
export const siteOrigin = (configured: string | undefined, headers: Headers): string => {
    if (configured) {
        try {
            return new URL(configured).origin
        } catch {
            // 設定の誤り。気づけるようにログに出し、リクエストから作る
            console.warn('SITE_ORIGIN is not a valid URL')
        }
    }
    const host = headers.get('host') ?? 'localhost'
    const forwarded = headers.get('x-forwarded-proto')
    const proto =
        forwarded === 'http' || forwarded === 'https' ? forwarded : host.startsWith('localhost') ? 'http' : 'https'
    try {
        return new URL(`${proto}://${host}`).origin
    } catch {
        return 'http://localhost'
    }
}
