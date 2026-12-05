import type { StaticImageData } from 'next/image'
import aristotle from '@/assets/aristotle.png'
import diogenes from '@/assets/diogenes.png'
import epicurus from '@/assets/epicurus.png'
import plato from '@/assets/plato.png'
import socrates from '@/assets/socrates.png'
import zeno from '@/assets/zeno.png'

// api の imageKey（philosophers.image）と画像の対応。知らないキーには画像を出さない
const IMAGES: Readonly<Record<string, StaticImageData>> = { aristotle, diogenes, epicurus, plato, socrates, zeno }

export const philosopherImage = (key: string): StaticImageData | undefined =>
    Object.hasOwn(IMAGES, key) ? IMAGES[key] : undefined
