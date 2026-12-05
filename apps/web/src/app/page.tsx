import Image from 'next/image'
import Link from 'next/link'
import logo from '@/assets/logo.png'

export default function StartPage() {
    return (
        <div className="center">
            <Image src={logo} alt="manteia" width={240} priority />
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
    )
}
