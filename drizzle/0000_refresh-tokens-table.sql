-- Migration: 0000_refresh-tokens-table
-- Created: Refresh token table for JWT authentication

-- Extension: user_role type (if not already created)
CREATE TYPE IF NOT EXISTS "public"."user_role" AS ENUM('admin', 'operador');

-- Refresh tokens table
-- Stores opaque refresh tokens hashed with SHA-256, linked to users
-- Each family of refresh tokens has a familyId; when any token of a family is used/revoked, the whole family is revoked

CREATE TABLE IF NOT EXISTS "public"."refresh_tokens" (
    "id" text NOT NULL PRIMARY KEY,
    "family_id" text NOT NULL,
    "user_id" text NOT NULL,
    "created_at" timestamptz NOT NULL DEFAULT now(),
    "expires_at" timestamptz NOT NULL,
    "family_expires_at" timestamptz NOT NULL,
    "used_at" timestamptz,
    "revoked" boolean NOT NULL DEFAULT false,
    "claims" jsonb NOT NULL DEFAULT '{}'::jsonb
);

-- Indexes for performance and family tracking
CREATE INDEX IF NOT EXISTS "idx_refresh_tokens_family_id" ON "public"."refresh_tokens" ("family_id");
CREATE INDEX IF NOT EXISTS "idx_refresh_tokens_user_id" ON "public"."refresh_tokens" ("user_id");
CREATE INDEX IF NOT EXISTS "idx_refresh_tokens_expires_at" ON "public"."refresh_tokens" ("expires_at");
CREATE INDEX IF NOT EXISTS "idx_refresh_tokens_family_expires_at" ON "public"."refresh_tokens" ("family_expires_at");

-- Comment: This table stores refresh tokens used for token rotation.
-- When a refresh token is used, the old one is consumed and a new one is issued.
-- Families are revoked when any token is used or when a user signs out.