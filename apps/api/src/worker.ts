import { createApp } from './app.ts'
import { createD1Store } from './db/d1-store.ts'

export type Env = {
    DB: D1Database
}

// Workers のエントリ。D1 の Store でアプリを作る
export default {
    fetch: (request: Request, env: Env, ctx: ExecutionContext) =>
        createApp(createD1Store(env.DB)).fetch(request, env, ctx),
} satisfies ExportedHandler<Env>
