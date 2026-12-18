import "dotenv/config";

/**
 * Central configuration. Every value comes from the environment (see .env.example)
 * so the app runs locally with zero external services or API keys.
 */
export const config = {
  port: Number(process.env.PORT ?? 4000),
  env: process.env.NODE_ENV ?? "development",
  databaseUrl:
    process.env.DATABASE_URL ??
    "postgres://sales:sales@localhost:5433/sales_crm",
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
  integrations: {
    email: process.env.EMAIL_PROVIDER ?? "mock",
    whatsapp: process.env.WHATSAPP_PROVIDER ?? "mock",
    ai: process.env.AI_PROVIDER ?? "mock",
  },
  uploadsDir: process.env.UPLOADS_DIR ?? "uploads",
} as const;

export type Config = typeof config;