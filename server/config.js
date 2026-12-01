import path from 'node:path'
import { fileURLToPath } from 'node:url'
import dotenv from 'dotenv'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
dotenv.config({ path: path.join(ROOT, '.env'), quiet: true })

export const IS_PROD = process.argv.includes('--production') || process.env.NODE_ENV === 'production'
export const PORT = Number(process.env.PORT) || 3000
/** Where the database and uploaded images live. Back this folder up. */
export const DATA_DIR = path.resolve(ROOT, process.env.DATA_DIR || 'data')
export const UPLOAD_DIR = path.join(DATA_DIR, 'uploads')
/** Public URL of the site, used for share links and the sitemap (optional). */
export const SITE_URL = (process.env.SITE_URL || '').replace(/\/+$/, '')
