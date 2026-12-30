import { createMemoryStore } from '@grek/api'
import { describe, expect, test } from 'vitest'
import { philosopherImage } from './philosopher-images.ts'

describe('philosopherImage', () => {
    test('api の哲学者すべてに画像がある', async () => {
        const philosophers = await createMemoryStore().getPhilosophers()
        expect(philosophers).toHaveLength(16)
        const missing = philosophers.filter((philosopher) => !philosopherImage(philosopher.image))
        expect(missing.map((philosopher) => philosopher.id)).toEqual([])
    })

    test('知らないキーには画像を出さない', () => {
        expect(philosopherImage('unknown')).toBeUndefined()
        expect(philosopherImage('constructor')).toBeUndefined()
    })
})
