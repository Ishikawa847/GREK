# infra

OpenTofu で GREK の Cloudflare リソースの「器」を作る。コードとバインディングは各 `wrangler.jsonc` に書き、`wrangler deploy` で配置する（`REQUIREMENTS.md` 5章）。

| OpenTofu（`infra/`） | wrangler（`apps/*/wrangler.jsonc`） |
|---|---|
| D1 `grek`（アジア太平洋） | api: D1 のバインディング `DB` |
| Worker `grek-api`（workers.dev・プレビュー URL なし） | web: Service Binding `API → grek-api`、Rate Limiting `SUBMIT_LIMITER`（60秒に5回）、変数 `SITE_ORIGIN` |
| Worker `grek-web`（workers.dev あり・プレビュー URL なし） | コードと静的アセット |

state（`terraform.tfstate`）は v1 と同じく手元に置き、`encryption.tf` で暗号化する。state・パスフレーズ・API トークン・`*.tfvars` はリポジトリに入れない（`.gitignore` 済み）。

## 公開までの手順（人が行う）

課金・公開を伴うので、各手順は内容を確かめてから実行する。

1. **API トークンを発行する**（v1 のトークンは使い回さない）。アカウントの権限だけを付ける
   - Workers Scripts: Edit、D1: Edit、Account Settings: Read
   - wrangler で必要な権限が足りなければ、そのときのエラーに出た権限だけを足す
2. **Rate Limiting が無料プランで使えるかを確かめる**（Cloudflare のドキュメント・料金ページ）。使えなければ、ここで止めて相談する
3. **workers.dev のサブドメインを確かめる**: Cloudflare のダッシュボードの Workers で、アカウントの workers.dev サブドメインが登録済みかを見る。web の workers.dev を有効にするのに要る（未登録なら登録する）
4. **器を作る**

   ```bash
   cd infra
   export CLOUDFLARE_API_TOKEN=...      # 1 のトークン
   export TF_VAR_account_id=...
   export TF_VAR_state_passphrase=...   # 16文字以上。なくすと state を読めなくなるので、パスワード管理ツールに保管する
   tofu init
   tofu plan                             # D1 1つ・Worker 2つが作られることを確かめる
   tofu apply
   tofu output d1_database_id
   ```

5. **D1 の id を書く**: `tofu output d1_database_id` の値を `apps/api/wrangler.jsonc` の `database_id` に書いて PR にする（id は秘密の情報ではない）
6. **マイグレーションを本番の D1 に適用する**（適用した後は 0001 を書き換えない。`REQUIREMENTS.md` 6章）。最初の公開のときだけ手で行う。自動デプロイ（下記）を用意した後は、main へのマージで自動で適用される

   ```bash
   npx wrangler d1 migrations apply grek --remote -c apps/api/wrangler.jsonc
   ```

7. **デプロイする**。web は Service Binding で api を参照するので、api を先にデプロイする。自動デプロイ（下記）を用意した後は、main へのマージでこの手順が自動で行われる

   ```bash
   npx wrangler deploy -c apps/api/wrangler.jsonc
   cd apps/web && npx opennextjs-cloudflare build && npx opennextjs-cloudflare deploy
   ```

8. **公開先を書く**: 出てきた workers.dev の URL を `apps/web/wrangler.jsonc` の `vars.SITE_ORIGIN` に書いて PR にし、マージ後に web をもう一度デプロイする（OGP の画像 URL がこのオリジンになる）
9. **確かめる**: 診断を一通り行い、結果ページの OGP、api に外から届かないこと（workers.dev の URL がないこと）を見る。**6回続けて送ると断られることは必ず確かめる**（判定が失敗したときやバインディングがないときは送信を通すので、制限が効いていないことはここでしか分からない）

## 自動デプロイ（GitHub Actions）

main にマージされると、`.github/workflows/deploy.yml` が動く。CI（lint・format・typecheck・test）を通したうえで、本番 D1 のマイグレーションの適用 → api → web の順に行う。Actions の画面から手で動かすこともできる（`workflow_dispatch`）。

### 準備（人が行う。1回だけ）

1. **デプロイ専用の API トークンを作る**
   - `tofu` 用のトークンとは分け、権限は **Workers Scripts: Edit** だけにする（D1 や Worker の器を作ることはしないので、`tofu` 用より狭くてよい）
   - デプロイがエラーで止まったら、エラーに出た権限だけを足す
2. **マイグレーション専用の API トークンを作る**
   - デプロイ用とは分け、権限は **D1: Edit** だけにする。ワークフローは、このトークンをマイグレーションのステップにだけ渡す
   - Deploy がマイグレーションのステップで権限のエラーで止まったら、エラーに出た権限だけを足す
3. **GitHub の Environment を作る**: リポジトリの Settings → Environments で `production` を作る
   - Deployment branches を `main` だけにする
4. **Environment `production` に登録する**（トークンは会話・ログ・リポジトリには書かない）
   - Secret `CLOUDFLARE_API_TOKEN`: デプロイ用のトークン
   - Secret `CLOUDFLARE_D1_TOKEN`: マイグレーション用のトークン
   - Variable `CLOUDFLARE_ACCOUNT_ID`: Cloudflare のアカウント ID
5. 1〜4 を済ませた後で、Actions の画面で Deploy を手で動かし、成功することを確かめる

### マイグレーション・インフラとの順序

本番 D1 のマイグレーションは、Deploy が api のデプロイの前に適用する（まだ適用していないものだけ）。マイグレーションの PR に入る `schema.ts` の変更も、同じ実行で適用の後にデプロイされる。新しい列やテーブルを使うコードの PR は、次の順に進める。

1. マイグレーションの PR をマージする
2. その Deploy の実行（マージコミットかそれより後のもの）が成功したことを確かめる（Actions の画面か `gh run list --workflow deploy.yml`）。マイグレーションのステップで失敗したら、api と web は前のままなので、原因を直してから進める。適用の後に api や web のデプロイで失敗したときは、D1 だけが新しくなっている（マイグレーションは今動いているコードが動く形なので、そのままでも壊れない）
3. コードの PR をマージする

インフラも同じで、新しいリソースを使うコードの PR は、人が `tofu apply` を済ませてからマージする（`CLAUDE.md`「インフラを伴う変更」）。

## 手元での確認

```bash
cd infra
TF_VAR_state_passphrase=<16文字以上の任意の文字列> tofu init -backend=false
TF_VAR_state_passphrase=<同じ文字列> tofu validate
tofu fmt -check
```
