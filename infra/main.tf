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

# 画像（哲学者の画像・OGP 画像）を置く。公開アクセスは付けず、web の Worker が R2 のバインディングで読んで配る
# （独自ドメインがなく、r2.dev は本番向けではないため。REQUIREMENTS.md 5章）。バインディングは apps/web/wrangler.jsonc に書く
resource "cloudflare_r2_bucket" "images" {
  account_id = var.account_id
  name       = "grek-images"
  # 利用者の多くは日本にいるので、アジア太平洋に置く（作った後に変えても反映されない）
  location      = "apac"
  storage_class = "Standard"
}
