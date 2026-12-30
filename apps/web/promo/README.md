# 宣伝素材（配信しない置き場所）

ここに置いたファイルは、サイトからは配信しない。サイトから配信するのは `apps/web/public` と、`src` から読み込むものをビルドした結果だけなので、このフォルダは入らない。ファイル名と中身は元のまま。生成に使ったコードはリポジトリに含めていない。

| ファイル | 内容 |
|---|---|
| `grek-x-wide-1920x1080.mp4` | X（旧 Twitter）用の宣伝動画・横長。1920×1080、25秒、24fps、H.264 High、音声 AAC ステレオ。30,281,597 B（約 28.9 MiB） |
| `grek-ogp-1200x630.png` | 宣伝用の OGP サイズの画像。海に並ぶ胸像の上に「GREK」。1200×630、PNG。721,499 B。サイトの OGP（タイプごとの `public/og/*.png`）には使っていない |

## ここに置く理由

宣伝用の素材をまとめて置く場所。Cloudflare の静的アセットは1ファイル 25 MiB が上限で、超えるファイルが `apps/web/public` にあると web のデプロイが失敗する。横長の動画はこの上限を超えるので、配信しないここに置く。サイトで使うなら、25 MiB 未満に書き出し直してから `public/videos` に置く（正方形版 `apps/web/public/videos/grek-x-square-1080x1080.mp4` は上限に収まるので、そこにある）。

## 権利

どれも、正方形版の動画と同じ作り方・素材（`apps/web/public/videos/LICENSE-NOTES.txt` の後半）。日本語の書体（Shippori Mincho B1）と音楽・効果音は動画だけで、画像の文字「GREK」は Cinzel。

- 胸像の土台（顔・首・胸の3Dモデルと凹凸画像）: "Marble Bust 01" / Rico Cilliers / Poly Haven（CC0。商用利用可・クレジット不要）https://polyhaven.com/a/marble_bust_01
- 書体: Shippori Mincho B1（日本語）、Cinzel（GREK）。SIL Open Font License 1.1（動画での商用利用可）
- 髪・ひげ・海・空・雲・光・カメラはプログラムで生成し、描画に Three.js（MIT License）を使用。動画に Three.js 自体は含まれない
- 音楽・効果音はすべてプログラムで合成したもので、録音素材・既存曲は使っていない
- 特定の実在の彫刻や人物の再現ではない
