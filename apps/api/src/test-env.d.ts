import type { D1Migration } from 'cloudflare:test'

// テストで env から使うバインディングの型
declare global {
    namespace Cloudflare {
        interface Env {
            DB: D1Database
            TEST_MIGRATIONS: D1Migration[]
        }
    }
}
