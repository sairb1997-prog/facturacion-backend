-- Las filas existentes fueron creadas por el guardado manual anterior: su `id`
-- es un UUID aleatorio, no el SHA-256 del token, así que ninguna se puede
-- validar ni revocar. Se eliminan antes de cambiar el tipo de la columna.
DELETE FROM "refresh_tokens";--> statement-breakpoint
ALTER TABLE "refresh_tokens" ALTER COLUMN "id" SET DATA TYPE text USING "id"::text;--> statement-breakpoint
ALTER TABLE "refresh_tokens" ALTER COLUMN "id" DROP DEFAULT;
