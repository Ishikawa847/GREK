import Image from 'next/image'
import Link from 'next/link'
import logo from '@/assets/logo.png'
import { HERO_PANEL_OPACITY, PAPER } from '@/lib/hero-video'
import { HeroVideo } from './hero-video'

export default function StartPage() {
    return (
        <>
            {/* 動画の上でも薄い文字が読めるよう、生成り色の下地を敷く */}
            <div
                className="center hero-panel"
                style={{ backgroundColor: `rgb(${PAPER.join(' ')} / ${HERO_PANEL_OPACITY})` }}
            >
                <Image src={logo} alt="GREK" width={240} priority />
                <h1>あなたはどの古代ギリシャ哲学者？</h1>
                <p className="muted">
                    20の問いに、どのくらい当てはまるかを7段階で答えてください。
                    <br />
                    考え方を4つの軸で16のタイプに分け、いちばん近い哲学者を示します。
                </p>
                <p>
                    <Link href="/quiz" className="button">
                        はじめる
                    </Link>
                </p>
            </div>
            {/* 背景は固定で中身の下に重なる（z-index）。Tab で最初に本文へ移るよう、本文の後ろに置く */}
            <HeroVideo />
        </>
    )
}
