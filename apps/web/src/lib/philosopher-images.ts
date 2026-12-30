import type { StaticImageData } from 'next/image'
import aristippus from '@/assets/aristippus.png'
import aristotle from '@/assets/aristotle.png'
import crates from '@/assets/crates.png'
import democritus from '@/assets/democritus.png'
import diogenes from '@/assets/diogenes.png'
import epicurus from '@/assets/epicurus.png'
import heraclitus from '@/assets/heraclitus.png'
import plato from '@/assets/plato.png'
import plutarch from '@/assets/plutarch.png'
import protagoras from '@/assets/protagoras.png'
import pyrrho from '@/assets/pyrrho.png'
import pythagoras from '@/assets/pythagoras.png'
import socrates from '@/assets/socrates.png'
import thales from '@/assets/thales.png'
import timon from '@/assets/timon.png'
import zeno from '@/assets/zeno.png'

// api の imageKey（philosophers.image）と画像の対応。知らないキーには画像を出さない
const IMAGES: Readonly<Record<string, StaticImageData>> = {
    aristippus,
    aristotle,
    crates,
    democritus,
    diogenes,
    epicurus,
    heraclitus,
    plato,
    plutarch,
    protagoras,
    pyrrho,
    pythagoras,
    socrates,
    thales,
    timon,
    zeno,
}

export const philosopherImage = (key: string): StaticImageData | undefined =>
    Object.hasOwn(IMAGES, key) ? IMAGES[key] : undefined
