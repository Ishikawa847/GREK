import {createApp} from './app.ts'
import {createMemoryStore} from './store.ts'

export {createApp, type AppType} from './app.ts'
export {createMemoryStore, type Store, type StoredDiagnosis} from './store.ts'

// Workers のエントリ。#7 で D1 の Store に差し替える
// メモリ内の Store は本番の保存先ではない（Workers では実行環境ごとにメモリが別で、保存した診断が別の環境から見えない）
export default createApp(createMemoryStore())
