# apps/api/wrangler.jsonc の d1_databases[].database_id に書く値
output "d1_database_id" {
  value = cloudflare_d1_database.grek.id
}
