import { createClient } from "@vercel/kv";


export const KV_REST_API_URL = process.env.KV_REST_API_URL || '';
if (!process.env.KV_REST_API_URL) {
  console.warn("Warning: API_KV_REST_API_URL is not set");
}

export const KV_REST_API_TOKEN = process.env.KV_REST_API_TOKEN || '';
if (!process.env.KV_REST_API_TOKEN) {
  console.warn("Warning: KV_REST_API_TOKEN is not set");
}

const kvclient = createClient({
    url: process.env.KV_REST_API_URL,
    token: process.env.KV_REST_API_TOKEN,
});

export default kvclient;