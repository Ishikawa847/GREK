# infra

OpenTofu で GREK の Cloudflare リソースの「器」を作る。コードとバインディングは各 `wrangler.jsonc` に書き、`wrangler deploy` で配置する（`REQUIREMENTS.md` 5章）。

| OpenTofu（`infra/`） | wrangler（`apps/*/wrangler.jsonc`） |
|---|---|
| D1 `grek`（アジア太平洋） | api: D1 のバインディング `DB` |
| Worker `grek-api`（workers.dev・プレビュー URL なし） | web: Service Binding `API → grek-api`、Rate Limiting `SUBMIT_LIMITER`（60秒に5回）、変数 `SITE_ORIGIN` |
| Worker `grek-web`（workers.dev あり・プレビュー URL なし） | コードと静的アセット |
| R2 バケット `grek-images`（アジア太平洋・公開アクセスなし） | web: R2 のバインディング（画像を読んで配る） |

state（`terraform.tfstate`）は v1 と同じく手元に置き、`encryption.tf` で暗号化する。state・パスフレーズ・API トークン・`*.tfvars` はリポジトリに入れない（`.gitignore` 済み）。

## 公開までの手順（人が行う）

課金・公開を伴うので、各手順は内容を確かめてから実行する。

1. **API トークンを発行する**（v1 のトークンは使い回さない）。アカウントの権限だけを付ける
   - Workers Scripts: Edit、D1: Edit、Workers R2 Storage: Edit、Account Settings: Read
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
   tofu plan                             # D1 1つ・Worker 2つ・R2 バケット1つが作られることを確かめる
   tofu apply
   tofu output d1_database_id
   ```

5. **D1 の id を書く**: `tofu output d1_database_id` の値を `apps/api/wrangler.jsonc` の `database_id` に書いて PR にする（id は秘密の情報ではない）
6. **マイグレーションを本番の D1 に適用する**（適用した後は 0001 を書き換えない。`REQUIREMENTS.md` 6章）

   ```bash
   npx wrangler d1 migrations apply grek --remote -c apps/api/wrangler.jsonc
   ```

7. **デプロイする**。web は Service Binding で api を参照するので、api を先にデプロイする

   ```bash
   npx wrangler deploy -c apps/api/wrangler.jsonc
   cd apps/web && npx opennextjs-cloudflare build && npx opennextjs-cloudflare deploy
   ```

8. **公開先を書く**: 出てきた workers.dev の URL を `apps/web/wrangler.jsonc` の `vars.SITE_ORIGIN` に書いて PR にし、マージ後に web をもう一度デプロイする（OGP の画像 URL がこのオリジンになる）
9. **確かめる**: 診断を一通り行い、結果ページの OGP、api に外から届かないこと（workers.dev の URL がないこと）を見る。**6回続けて送ると断られることは必ず確かめる**（判定が失敗したときやバインディングがないときは送信を通すので、制限が効いていないことはここでしか分からない）

## R2 バケットを足す（#29。D1・Worker を作った後に足すとき）

1. 今の API トークンに **Workers R2 Storage: Edit** を足す（ダッシュボードの API トークンの編集）
2. 足す

   ```bash
   cd infra
   export CLOUDFLARE_API_TOKEN=... TF_VAR_account_id=... TF_VAR_state_passphrase=...
   tofu plan     # cloudflare_r2_bucket.images が1つ作られ、ほかは変わらない（0 to change, 0 to destroy）ことを確かめる
   tofu apply
   tofu output images_bucket_name
   ```

3. apply したことを会話で伝える。画像を上げる手順と web の変更は、その後の PR で行う

## 手元での確認

```bash
cd infra
TF_VAR_state_passphrase=<16文字以上の任意の文字列> tofu init -backend=false
TF_VAR_state_passphrase=<同じ文字列> tofu validate
tofu fmt -check
```
