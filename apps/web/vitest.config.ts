import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
    // tsconfig.json の paths（@/* → src/*）と同じ。画像などを @/ で読むモジュールもテストする
    resolve: {
        alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    test: {
        include: ['src/**/*.test.ts'],
        // vi.spyOn（console など）をテストごとに元に戻す
        restoreMocks: true,
    },
})
