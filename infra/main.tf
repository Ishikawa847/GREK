# GREK の Cloudflare リソース（REQUIREMENTS.md 5章）
# OpenTofu は「器」（D1 と Worker の設定）を持つ。コードとバインディング（D1・Service Binding・Rate Limiting）は
# apps/*/wrangler.jsonc に書き、wrangler deploy で配置する。手順は infra/README.md

provider "cloudflare" {
  # API トークンは環境変数 CLOUDFLARE_API_TOKEN で渡す（リポジトリ・state に入れない）
}

resource "cloudflare_d1_database" "grek" {
  account_id = var.account_id
  name       = "grek"
  # 利用者の多くは日本にいるので、アジア太平洋に置く
  primary_location_hint = "apac"
}

# api: 公開 URL を付けない。web から Service Binding でだけ呼ぶ（apps/api/wrangler.jsonc の workers_dev・preview_urls と合わせる）
resource "cloudflare_worker" "api" {
  account_id = var.account_id
  name       = "grek-api"
  subdomain = {
    enabled          = false
    previews_enabled = false
  }
  observability = {
    enabled = true
  }
}

# web: まずは workers.dev で公開する（独自ドメインは後から足す）。apps/web/wrangler.jsonc の workers_dev・preview_urls と合わせる
resource "cloudflare_worker" "web" {
  account_id = var.account_id
  name       = "grek-web"
  subdomain = {
    enabled          = true
    previews_enabled = false
  }
  observability = {
    enabled = true
  }
}
