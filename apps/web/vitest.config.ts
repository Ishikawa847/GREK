import { defineConfig } from 'vitest/config'

export default defineConfig({
    test: {
        include: ['src/**/*.test.ts'],
        // vi.spyOn（console など）をテストごとに元に戻す
        restoreMocks: true,
    },
})
