import z from "zod"

export const envSchema = z.object({
  UPSTASH_REDIS_REST_TOKEN: z.string(),
  UPSTASH_REDIS_REST_URL: z.string(),

  IMAGEKIT_PRIVATE_KEY: z.string(),
  IMAGEKIT_PUBLIC_KEY: z.string().optional(),

  IMAGEKIT_ID: z.string(),

  CRYPTO_SECRET: z.string(),

  DOWNLOADER_HASH_SECRET: z.string(),
  VIEWER_HASH_SECRET: z.string(),

  IMAGEKIT_URL_ENDPOINT: z.string(),

  INNGEST_EVENT_KEY: z.string().optional(),
  INNGEST_DEV: z.string().optional(),

  ADMIN_EMAIL: z.email(),
})

export type Env = z.infer<typeof envSchema>

const result = envSchema.safeParse(process.env)

if (!result.success) {
  console.error("❌ Invalid environment configuration")
  console.error(z.prettifyError(result.error))
  process.exit(1)
}

export const env: Readonly<Env> = Object.freeze(result.data)

export default env
