import Link from 'next/link'
import { StartVideo } from './start-video'

export default function StartPage() {
    return (
        <>
            {/* 下地を敷かず、動画の上に直接置く。動画が暗くても読めるよう、文字は --fg だけを使う（層の濃さはテストで確かめる） */}
            <div className="center start-content">
                <h1>あなたはどの古代ギリシャ哲学者？</h1>
                <p>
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
            <StartVideo />
        </>
    )
}
