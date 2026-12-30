# GREK 要件

GREK は、古代ギリシャ哲学者診断アプリ manteia（v1）の作り直し（v2）。
4軸それぞれを両極の2択で判定して **16タイプ** に分け、結果にはタイプの解説、軸ごとの傾き（%）、思想が近い哲学者を出す。

- 設計資料: https://claude.ai/artifact/3j2R3KHQfh2ejWN6rYhqjs （この文書と食い違う場合は、この文書を正とする）
- v1: `~/Projects/manteia`（Vite + React の静的 SPA、Cloudflare Pages で公開中）。**v2 を公開するまで v1 は残す**

---

## 1. 決定事項

| 項目 | 決定 |
|---|---|
| 判定方式 | 4軸それぞれの合計 S の符号で極を決め、4文字のタイプコード（16通り）にする |
| 軸 | v1 と同じ4軸（善の所在・知の源泉・社会との距離・世界への構え） |
| 回答形式 | 1問で1軸だけを測る **7段階評価**（中央の「どちらでもない」あり） |
| 設問数 | 1軸5問・全20問を目安にする。各軸に逆転項目を1〜2問、決め手の設問を1問置く |
| 同点（S = 0） | **決め手の1問**の符号で決める。それも 0 なら軸ごとの既定の極にする（3.4） |
| タイプコード | 各極のギリシャ語の頭文字（ラテン文字8文字。2章） |
| 結果 | 近い哲学者（16人から座標の距離で選ぶ。16タイプに1人ずつ置く。画面の一番上に出す）、タイプ名と解説、そのタイプの全体比率、性格特性（軸ごとの%と、寄っている極の解説）、タイプの強みと弱み（各4つ。見出しと1文の説明） |
| 計算する場所 | サーバー（apps/api）。クライアントで計算した結果は受け取らない |
| 保存 | 匿名の診断結果と、**回答そのもの**（設問ごとの値）を D1 に保存する |
| 個人情報 | 扱わない。氏名・メールなどの入力欄は作らない |
| 送信の制限 | Rate Limiting で始める。Turnstile は乱用が見えたら追加する（7章） |
| 商標 | 「MBTI」の名前や、E/I・S/N などの文字の組み合わせは使わない |

---

## 2. 軸とタイプコード

| # | 軸 id | 軸 | 負の極（S < 0） | 正の極（S > 0） | 既定の極 |
|---|---|---|---|---|---|
| 1 | `good` | 善の所在 | **A** — aretē（徳）／禁欲・徳 | **H** — hēdonē（快楽）／快楽・平静 | A |
| 2 | `knowledge` | 知の源泉 | **T** — theōria（観想）／観想・理論 | **E** — empeiria（経験）／経験・実践 | T |
| 3 | `society` | 社会との距離 | **L** — lathe biōsas（隠れて生きよ）／隠遁・自足 | **P** — polis（ポリス）／参与・義務 | P |
| 4 | `stance` | 世界への構え | **K** — kosmos（秩序）／秩序への信頼 | **S** — skepsis（吟味）／懐疑・吟味 | S |

- コードは軸の順に4文字を並べる（例: `AEPK`、`HELK`）。8文字は互いに重ならない
- 1文字目は必ず A か H なので、MBTI の4文字コード（1文字目が E/I）と一致することはない
- 「既定の極」は同点ルールの最後の手段（3.4）。偏りを抑えるため負の極2軸・正の極2軸に分けた

---

## 3. 判定ロジック

すべて `packages/core` の純粋関数で実装し、apps/api から呼ぶ。React・Hono・DB には依存させない。

### 3.1 回答の換算

| 選択肢 | 全く当てはまらない | 当てはまらない | やや当てはまらない | どちらでもない | やや当てはまる | 当てはまる | とても当てはまる |
|---|---|---|---|---|---|---|---|
| 送信値 r | -3 | -2 | -1 | 0 | +1 | +2 | +3 |

- 設問の向きを v とすると、換算値は `v = reversed ? -r : r`
- 逆転項目（`reversed`）は「当てはまる」と答えると負の極に加点される設問。何にでも「はい」と答える傾向（黙従傾向）で結果が偏るのを防ぐ

### 3.2 軸ごとの合計

軸ごとに換算値を合計して S、その軸の設問数を n とする（S の範囲は -3n 〜 +3n）。

### 3.3 3つの結果

| 結果 | 式 | 備考 |
|---|---|---|
| タイプの文字 | S < 0 → 負の極、S > 0 → 正の極、S = 0 → 3.4 | |
| 軸ごとの傾き（%） | (S + 3n) ÷ 6n × 100 | 正の極に寄っている割合。0〜100。表示は整数に四捨五入 |
| 近い哲学者の座標 | S ÷ n | -3〜+3。哲学者の座標（各軸 ±2）と同じスケール |

- 近い哲学者は、座標 S/n と各哲学者の座標のユークリッド距離（v1 の `distance.ts`）が最小の人物。同距離なら、タイプの極（3.4 で決まった極を含む）と座標の符号が一致する軸が多い人物、それも同じなら定義順で先の人物
  - 哲学者は16タイプに1人ずつ、各軸 ±2 に置く。軸の合計が 0 のときは座標が 0 になり両側の2人と同距離になるが、タイプの極で選ぶので、近い哲学者は必ずそのタイプの人物になる（#50）
- 座標が同じスケールになるので、v1 の `normalizeScores`・`normalizeCoordinate` は不要になる
- n は軸ごとにそろえなくても式は成り立つが、軸どうしの%を比べやすくするためそろえる

### 3.4 同点ルール（S = 0）

1. その軸の決め手の設問（`is_tiebreaker`）の換算値（逆転処理後）の符号で決める
2. 決め手の換算値も 0 なら、2章の「既定の極」にする

S = 0 のとき%は 50% と表示し、文字は上のルールで決まった極を出す。

### 3.5 入力の検証（エラーにする条件）

API の入口で Zod で検証し、計算関数でも同じ条件を守る。

- 有効な設問のうち、回答のないものがある
- 同じ設問への回答が2つ以上ある
- 存在しない、または無効な設問の id がある
- 値が -3〜+3 の整数でない

### 3.6 テストで固めるケース（手順3でテストを先に書く）

- 全問「とても当てはまる」で、逆転項目が正しく反転する
- S = 0 の軸で、決め手の設問の符号どおりの文字になる
- S = 0 かつ決め手も 0 の軸で、既定の極になる
- 全問「どちらでもない」で、全軸 50%・全軸が既定の極（`ATPS`）になる
- % は 0 未満・100 超にならない。全問最大で 100、最小で 0
- 座標 S/n が -3〜+3 に収まり、哲学者の座標と距離を比べられる
- 3.5 の各条件でエラーになる

### 3.7 core に置く関数

```
toValue(raw, reversed)                              → -3〜+3
validateAnswers(answers, questions)                 → 3.5 に違反すれば InvalidAnswersError（reason つき）
validateDefinitions(questions, axes, philosophers)  → 各軸の決め手がちょうど1問、軸の定義と哲学者があること
sumByAxis(answers, questions)                       → { sums: Record<AxisId, number>, counts: Record<AxisId, number> }
toTypeCode(sums, answers, questions, axes)          → "AEPK" など
toPercent(sums, counts)                             → Record<AxisId, 0〜100>
toCoordinate(sums, counts)                          → Coordinate（-3〜3）
typePoles(typeCode, axes)                           → 軸ごとの極（-1 / 1）
oppositeTypeCode(typeCode, axes)                    → 各文字を軸のもう一方の極にしたタイプコード（HEPS ↔ ATLK）。長さ違い・軸にない文字はエラー
typePhilosopher(typeCode, axes, philosophers)      → 座標の符号が4軸すべてタイプの極と一致する哲学者（16タイプに1人ずつ。いない・2人以上ならエラー）
nearestPhilosopher(coord, list, preferred?)         → PhilosopherId   ← v1 を拡張（同距離ならタイプの極で選ぶ。3.3）
diagnose(answers, questions, axes, philosophers)    → 上をまとめた結果
```

---

## 4. 16タイプ（名前と解説は案）

解説は1〜2文の案。結果画面用の長い解説は seed を作る手順5で書き足す。
タイプごとの強み・弱み（各4つ）は `apps/api/src/data/type-qualities.ts` に置き、結果画面に出す（#56）。
「哲学者」はそのタイプに1人ずつ置いた人物（#47）。座標は各軸 ±2 で、符号がそのタイプの極と一致する。距離は軸ごとに分けて最小にできるので、近い哲学者は必ずそのタイプの哲学者になる（座標 0 の軸は 3.3 の同点ルールでタイプの極にそろえる。`apps/api/src/data/data.test.ts` で確かめている）。

| コード | 名前（案） | 解説（案） | 哲学者 |
|---|---|---|---|
| ATLK | 星辰の観想者 | 欲を抑え、ひとり静かに世界の理を思索する。宇宙には秩序があると信じ、それを理解することを徳とする | ピタゴラス |
| ATLS | 沈黙の探究者 | 欲を抑えて独りで考え抜くが、答えを急がない。確かに見えるものほど疑ってかかる | ピュロン |
| ATPK | 理想国家の設計者 | 正しい理念を頭で描き、それに沿って社会を形づくろうとする。秩序と徳を重んじる | プラトン |
| ATPS | 広場の問答家 | 人々の中に入り、問いを投げかけて当たり前を揺さぶる。原理を求めつつ、安易な答えは信じない | ソクラテス |
| AELK | 山野の修行者 | 経験から学んだ節度ある暮らしを、ひとりで淡々と守る。自然の決まりに身を委ねる | ヘラクレイトス |
| AELS | 樽に住む自由人 | 慣習や持ち物を捨て、実地で確かめたものだけを信じる。世間の常識を笑い飛ばす | ディオゲネス |
| AEPK | 柱廊の守り手 | 務めを果たすことを徳とし、現場で役割を担う。世界は理にかなって動いていると信じる | ゼノン |
| AEPS | 現場の批評家 | 社会に関わりながら、経験をもとに制度や慣習を吟味し続ける。正しさのためなら耳の痛いことも言う | クラテス |
| HTLK | 書斎の楽天家 | 静かな思索そのものを楽しみとし、世界の調和に安らぎを見いだす | デモクリトス |
| HTLS | 夢想する懐疑家 | ひとりで考えることを楽しみつつ、どんな説にも距離を置く。判断を保留して心の平静を保つ | ティモン |
| HTPK | 饗宴の語り手 | 人と語らい、美しい理念を分かち合うことに喜びを感じる。調和のとれた社会を思い描く | プルタルコス |
| HTPS | 談論の遊び手 | 議論そのものを楽しむ。人の集まる場で、常識をひっくり返す問いを投げて面白がる | プロタゴラス |
| HELK | 庭園の友 | 親しい人との穏やかな日々を何より大切にする。経験に学び、余計な欲や不安から離れて暮らす | エピクロス |
| HELS | 気ままな旅人 | 自分の目で見て楽しいものを選び、しがらみからは距離を置く。決まりごとより実感を信じる | アリスティッポス |
| HEPK | 学園の実務家 | 観察と経験から物事を体系立て、社会の中で役立てる。よく生きることを人々と共に楽しむ | アリストテレス |
| HEPS | 市場の実験家 | 人と関わりながら、試して確かめることを楽しむ。うまくいかなければやり方ごと変える | タレス |

---

## 5. 技術構成

| 領域 | 構成 |
|---|---|
| リポジトリ | モノレポ（npm workspaces） |
| `apps/web` | Next.js（App Router・SSR）。Cloudflare Workers（OpenNext）にデプロイ |
| `apps/api` | Hono。Cloudflare Workers。**公開URLなし**。web から Service Binding で呼ぶ |
| `packages/core` | 型と判定ロジック、テスト（Vitest） |
| DB | Cloudflare D1。DB アクセスは Drizzle（`drizzle-orm/d1`）。マイグレーションは `drizzle-kit` でスキーマから生成し、`wrangler d1 migrations` で適用する |
| infra | OpenTofu。v1 の `infra/encryption.tf`（state の暗号化）を流用する。OpenTofu は D1 と Worker ×2 の器（api の公開 URL を付けない設定など）を持ち、コードとバインディング（D1・Service Binding・Rate Limiting）は各 `wrangler.jsonc` に書いて `wrangler deploy` で配置する |
| Lint / CI | v1 の `.nvmrc`（Node 24）・`.oxlintrc.json`・GitHub Actions をルートに置き、全 workspace に効かせる |
| デプロイ | main へのマージで GitHub Actions（`.github/workflows/deploy.yml`）が CI を通したうえで、本番 D1 のマイグレーションの適用（`wrangler d1 migrations apply`）→ api → web の順に行う（api は `wrangler deploy`、web は `opennextjs-cloudflare deploy`）。Cloudflare の API トークンは GitHub の Environment `production` のシークレットに置き、マイグレーション用（D1: Edit）とデプロイ用（Workers Scripts: Edit）を分ける。`tofu apply` は人が行う |

```
GREK/
  apps/
    web/        Next.js。画面、Server Action で api を呼ぶ
    api/        Hono。ルート、DB アクセス、マイグレーション、seed
  packages/
    core/       型定義と判定ロジック + テスト
  infra/        OpenTofu（Workers ×2 の器・D1）
  package.json  npm workspaces
```

- ブラウザからの送信は web の Server Action（または Route Handler）を経由して api に届く。api は外部から直接呼べない
- v1 の `as const satisfies` による対応漏れの検出は、設問を DB に移すとコンパイル時に効かなくなる。代わりに API の入口で Zod で検証し、seed の内容もテストで検証する

---

## 6. データ（D1）

| テーブル | 主な列 | 用途 |
|---|---|---|
| `axes` | `id`（`good` など）, `name`, `negative_label`, `positive_label`, `negative_code`, `positive_code`, `default_pole`, `sort_order`, `negative_description`, `positive_description` | 4軸の定義とコードの文字。`*_description` は結果画面の性格特性で出す極の解説（#55） |
| `questions` | `id`（UUID）, `axis_id`, `text`, `reversed`, `is_tiebreaker`, `sort_order`, `active` | 設問。段階は全問共通なので選択肢の表は持たない |
| `types` | `code`（4文字）, `name`, `description`, `sort_order` | 16タイプの名前と解説。集計などは `sort_order`（4章の順）で並べる |
| `type_qualities` | `type_code`, `kind`（`strength` / `weakness`）, `sort_order`, `title`, `description`。主キーは (`type_code`, `kind`, `sort_order`) | 結果画面に出すタイプごとの強み・弱み（#56）。各タイプ4つずつ。正本は `apps/api/src/data/type-qualities.ts` |
| `philosophers` | `id`（`socrates` など）, `name`, `school`, `description`, `quote`, `image_key`, 座標4列, `sort_order` | 近い哲学者の候補。画像は apps/web に置き、キーだけ持つ。距離が同じときは `sort_order` が先の人物にする |
| `diagnoses` | `id`（UUID）, `type_code`, 軸ごとの合計 S 4列, 軸ごとの設問数 n 4列, `philosopher_id`, `created_at` | 結果ページと集計に使う |
| `diagnosis_answers` | `diagnosis_id`, `question_id`, `value`（送信値 r） | 回答そのもの。α係数の計算、設問修正後の再計算に使う |

- 制約: 有効な設問は各軸に決め手が **ちょうど1問**。2問以上は DB の部分ユニーク索引で防ぎ、不足は seed のテストと判定の前提の検証（`validateDefinitions`）で見る
- seed（軸・タイプ・哲学者・設問）の正本は `apps/api/src/data` の TypeScript。最初の seed（`0001_seed.sql`）はそこから生成した。生成のスクリプトは、本番に適用した後に 0001 を作り直さないよう外した（0001 の1行目にある `db:seed` の案内は古いが、ファイルを書き換えられないので残る）
- 本番の D1 に適用したマイグレーションは書き換えない。適用後のデータの変更は、新しい番号のマイグレーションで行う
  - 適用済みのマイグレーションは、名前と内容のハッシュを `apps/api/src/db/migrations.test.ts` に固定し、書き換えたり消したりするとテストが落ちる。本番に新しいマイグレーションを適用したら（そのマージの Deploy が成功したら）、ここに足す
- マスタデータを変える手順
  1. `npm run db:new -w @grek/api -- <名前>` で空のマイグレーション（`drizzle-kit generate --custom`）を作り、`UPDATE`・`INSERT` を手で書く。1行目のコメントの次の行から書く（同じ行に書くとコメントの一部になり、実行されない）
  2. `apps/api/src/data` を同じ内容に直す
  3. `apps/api/src/db/d1-store.test.ts` の「マスタは src/data と同じ内容・同じ順で入っている」が、全マイグレーションを適用した後の DB と `src/data` を比べる。食い違えば落ちる
  4. タイプの名前、哲学者の名前・画像・タイプとの対応を変えたら OGP 画像も作り直す（`npm run og:generate -w apps/web`。作り直し忘れはテストで落ちる）
  5. マージすると、Deploy のワークフローが本番に適用する。その実行が成功したら、そのマイグレーションを `migrations.test.ts` の適用済みの一覧に足す（別の PR）
- 設問の変え方
  - 言い回しを整えるだけ（測っている内容が変わらない）なら `UPDATE questions SET text = ...` でよい
  - 測っている内容・軸・逆転・決め手が変わるなら、元の設問を `active = 0` にし、新しい id の設問を足す。回答（`diagnosis_answers`）が参照しているので、設問は消さない。過去の回答の意味も変わらない
  - 決め手を入れ替えるときは、同じマイグレーションで古い決め手を無効にしてから新しい決め手を足す（有効な決め手は各軸ちょうど1問。部分ユニーク索引で2問は入らない）
  - `src/data/questions.ts` には有効な設問だけを書く
- 診断 ID は連番にせず UUID にする（他人の結果を順に見て回られないように）
- 集計は `SELECT type_code, COUNT(*) FROM diagnoses GROUP BY type_code` で出す。遅くなったら集計テーブルを別に持つ
- 保存するのは匿名の回答と結果だけ。IP アドレスや User-Agent は保存しない

---

## 7. API と画面

### 7.1 Hono API（apps/api）

| メソッドとパス | 内容 |
|---|---|
| `GET /questions` | 有効な設問の `id` と `text`。軸・逆転・決め手かどうかは返さない |
| `POST /diagnoses` | 回答 `[{ questionId, value }]` を Zod で検証（3.5）し、計算して保存する。`id` を返す |
| `GET /diagnoses/:id` | タイプ（コード・名前・解説）、軸ごとの%、タイプの強み・弱み（`strengths`・`weaknesses`: 見出しと説明の配列。どちらかが1件もなければ 500。件数は seed のテストで見る）、性格特性（`traits`: 軸ごとに寄っている極・その度合いの%・極の解説。寄っている極はタイプコードの文字で決めるので、50% ちょうどの軸は同点ルール（3.4）で選ばれた極になる）、近い哲学者、正反対のタイプ（`opposite`: 4文字をすべて反対の極にしたタイプ（3.7 の `oppositeTypeCode`）のコード・名前・解説・4つの極の名前（`poles`、軸の順）と、そのタイプの哲学者（3.7 の `typePhilosopher`）の `id`・`name`・`imageKey`。哲学者がいない・2人以上なら 500） |
| `GET /stats` | タイプ別の件数と割合 |

web からは Hono RPC（`hc`）で型付きで呼ぶ。

### 7.2 画面（apps/web）

| パス | 描画 | 内容 |
|---|---|---|
| `/` | SSR + Client | スタート画面。背景全面に、海に並ぶ哲学者の胸像の動画を音なしで繰り返し流す（背景だけ Client Component）。画面が縦長なら縦長版、横長なら横長版を1つだけ（webm を再生できれば webm、できなければ mp4）fetch で取り、Blob URL にして流す（Workers の静的アセットは Range リクエストに 206 を返さず、Safari が直接の URL では再生しないため）。webm の再生に失敗したら mp4 を取り直し、mp4 も失敗したら静止画のままにする。取り終わるまでと、動きを減らす設定（`prefers-reduced-motion: reduce`）のときは静止画だけを出す。上に生成り色の半透明の層を重ね、その上に見出し・説明・「はじめる」ボタンだけを、画面の上下左右の中央に直接置く（ロゴの画像と文字の下地は置かない）。下地のない文字（見出し・説明）は `--fg` だけを使い、動画が真っ黒でもコントラストが 4.5:1 以上になる層の濃さにする。右下に動画を止める・流すボタン（再生が始まるか自動再生されないと分かってから出す。動きを減らす設定のとき・動画が使えないときは出さない）。部品は `apps/web/src/app/start-video.tsx`、クラス名は `start-` で始める（結果画面の `hero-` と区別する）。動画・静止画と権利メモ（`LICENSE-NOTES.txt`）は `apps/web/public/videos/` |
| `/quiz` | SSR + Client | 設問は Server Component で取得し、回答の操作だけ Client Component |
| `/result/[id]` | SSR | 結果。ヒーローの下に「X でシェア」（投稿画面 `x.com/intent/post` へのリンク。外部のスクリプトは読み込まない）と「リンクをコピー」のボタンを置き、その下に性格特性・強みと弱み・あなたと正反対のタイプの各節へ飛ぶ目次（`<nav aria-label="結果の目次">`。各節に `id` を付けたページ内リンク。狭い画面では折り返し、リンクは 44px 前後の押せる大きさ）を置く。強み・弱みの節の後に「あなたと正反対のタイプ」の節を置き、そのタイプの哲学者の肖像と名前、コード、タイプ名、4つの極の名前、解説を出す。`generateMetadata` で結果ごとのタイトル・説明・OGP を出す。OGP 画像はタイプ（16種類）だけで決まる（タイプ名・コード・4つの極と、そのタイプの哲学者の画像と名前を描く）ので、リクエストごとには描かず、`apps/web/scripts/generate-og.ts` で `public/og/<コード>.png` に事前に作って配る（Workers の無料プランの CPU 時間に収めるため） |

画面は v1 の `src/components` を流用せず書き直す。全問必須（v1 と同じ）。

### 7.3 送信の制限

- web の Worker で、回答の送信（Server Action）に Cloudflare の Rate Limiting をかける。IP アドレスは制限の判定にだけ使い、保存しない
- しきい値は IP アドレスごとに60秒に5回（`apps/web/wrangler.jsonc` の `ratelimits`）。超えたら api に送らずに断る。Cloudflare の Rate Limiting は拠点ごとに数えるので、厳密な回数ではなく概算になる
- IP アドレスは `cf-connecting-ip` から取る。取れないとき（ローカルの `next dev` など）は共通のキーで数える
- 制限の判定そのものが失敗したとき・バインディングがないときは送信を通す（制限のせいで診断できなくならないようにする）。ログに残し、デプロイ後に制限が効くことを確かめる
- 無料枠で使えるかは、デプロイの前に人が確かめる（`infra/README.md`）
- Turnstile は最初は入れない。集計の偏りなど乱用が見えたら追加する

---

## 8. v1 から持っていくもの

| v1 | 移す先 | 扱い |
|---|---|---|
| `src/logic/*` とテスト | `packages/core` | 距離計算はそのまま。正規化は 3.3 の式に置き換える |
| `src/types.ts` | `packages/core` | `Choice` をなくし、`Question` に `axis` と `reversed`・`isTiebreaker` を足す |
| `src/data/axes.ts`・`philosophers.ts` | D1 の seed | 流用（画像の import は `image_key` に置き換える） |
| `src/data/questions.ts` | — | 1問1軸の段階評価に作り直す |
| `src/assets/*.png` | `apps/web` | そのまま |
| `.nvmrc`・`.oxlintrc.json`・`.github/workflows/ci.yml` | ルート | workspaces 全体に効くように直す |
| `infra/encryption.tf` | `infra/` | そのまま。state とパスフレーズはリポジトリに入れない |
| `src/components/*` | — | 書き直す |

OpenTofu 用の Cloudflare API トークンは v1 のものを使い回さず、Workers と D1 に必要な権限だけを付けて新しく発行する。

---

## 9. 進め方

1. **REQUIREMENTS.md を書く** ← この文書
2. モノレポの骨組み + core の移植（v1 のテストを通す）
3. 新しい判定ロジック（3.6 のテストを先に書く）
4. Hono API（最初は定数を返す）
5. D1 とマイグレーション、seed（設問20問・タイプ解説を書く）
6. Next.js の画面
7. 結果ページと OGP
8. 集計の表示
9. infra とデプロイ（Rate Limiting のしきい値もここで決める）
10. v1 の片付け（README に GREK へのリンク、Pages の削除、リポジトリのアーカイブ）。**Pages の削除は取り消せないので、v2 の公開を確認してから行う**

---

## 10. 残っている決めごと

| 項目 | 決める時期 |
|---|---|
| 設問20問の文面と、どれを逆転項目・決め手にするか | 手順5 |
| 16タイプの名前の確定と、結果画面用の長い解説 | 手順5 |
| Rate Limiting のしきい値、無料枠で使えるか | 決定（手順9）: しきい値は60秒に5回。無料枠で使えるかはデプロイの前に人が確かめる |
| 集計を件数が少ないうちも表示するか | 決定（手順8）: 100件以上で表示する。診断の総数が100件未満のあいだは、結果画面にタイプの全体比率を出さない |
| 画像を R2 に置くか（#29） | 決定（#29）: 置かない。R2 の有効化に支払い方法の登録が要るため。画像は web の Worker の静的アセットのまま配る。支払い方法を登録すると決めたら #29 を開き直す |
