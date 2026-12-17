-- Portugal takes Christmas orders until 23/12/2026 23:59 Lisbon (UTC+0 in December). David, 17/12/2026.
-- Only the Portugal market's cutoff changes; other countries and fields keep the values saved in the admin.
INSERT INTO "settings" ("key", "value") VALUES ('markets', '{"PT":{"enabled":true,"delivery_days":"2 a 4","cutoff_at":"2026-12-23T23:59:00Z"}}'::jsonb)
ON CONFLICT ("key") DO UPDATE SET "value" = jsonb_set(
  COALESCE("settings"."value", '{}'::jsonb),
  '{PT}',
  COALESCE("settings"."value"->'PT', '{"enabled":true,"delivery_days":"2 a 4"}'::jsonb) || '{"cutoff_at":"2026-12-23T23:59:00Z"}'::jsonb
);
