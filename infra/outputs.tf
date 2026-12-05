# apps/api/wrangler.jsonc の d1_databases[].database_id に書く値
output "d1_database_id" {
  value = cloudflare_d1_database.grek.id
}

# apps/web/wrangler.jsonc の r2_buckets[].bucket_name に書く値
output "images_bucket_name" {
  value = cloudflare_r2_bucket.images.name
}
