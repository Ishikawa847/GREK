import { describe, expect, test } from 'vitest'
import { tocClick } from './toc.ts'

const plain = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false }

describe('tocClick', () => {
    test('別の節へは Next.js の遷移に任せ、その節にフォーカスを移す', () => {
        expect(tocClick({ ...plain, currentHash: '', targetId: 'traits' })).toEqual({
            preventNavigation: false,
            scrollSelf: false,
            focus: true,
        })
        expect(tocClick({ ...plain, currentHash: '#qualities', targetId: 'traits' })).toMatchObject({
            preventNavigation: false,
            focus: true,
        })
    })

    test('今と同じ節へは、遷移を止めて自分でスクロールする（Next.js は同じ URL をページの取り直しにするため）', () => {
        expect(tocClick({ ...plain, currentHash: '#traits', targetId: 'traits' })).toEqual({
            preventNavigation: true,
            scrollSelf: true,
            focus: true,
        })
    })

    test('修飾キー付きや左以外のボタンのクリックは、ブラウザに任せて何もしない（新しいタブで開くなど）', () => {
        const none = { preventNavigation: false, scrollSelf: false, focus: false }
        for (const modifier of ['metaKey', 'ctrlKey', 'shiftKey', 'altKey'] as const) {
            expect(tocClick({ ...plain, [modifier]: true, currentHash: '#traits', targetId: 'traits' })).toEqual(none)
        }
        expect(tocClick({ ...plain, button: 1, currentHash: '', targetId: 'traits' })).toEqual(none)
    })
})
