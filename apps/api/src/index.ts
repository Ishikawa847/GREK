import {createApp} from './app.ts'
import {createMemoryStore} from './store.ts'

export {createApp, type AppType} from './app.ts'
export {createMemoryStore, type Store, type StoredDiagnosis} from './store.ts'

// Workers のエントリ。#7 で D1 の Store に差し替える
export default createApp(createMemoryStore())
