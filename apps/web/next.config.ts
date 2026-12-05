import type { NextConfig } from 'next'
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare'

const nextConfig: NextConfig = {
    // Workers では Next.js の画像最適化を使わない（画像は src/assets の PNG をそのまま配る）
    images: { unoptimized: true },
    // next dev が AGENTS.md を書き出さないようにする（エージェント向けの規則は CLAUDE.md にまとめる）
    agentRules: false,
    experimental: { agentUpgrade: false },
}

export default nextConfig

// next dev でも wrangler.jsonc のバインディング（API の Service Binding）を使えるようにする
initOpenNextCloudflareForDev()
