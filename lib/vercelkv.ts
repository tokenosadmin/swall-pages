import { createClient } from "@vercel/kv";


const kvclient = createClient({
    url: process.env.KV_REST_API_URL,
    token: process.env._KV_REST_API_TOKEN,
});

export default kvclient;