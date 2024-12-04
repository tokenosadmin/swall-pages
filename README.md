This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `pages/index.tsx`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/api-routes/introduction) can be accessed on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in `pages/api/hello.ts`.

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/api-routes/introduction) instead of React pages.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

# userful commands

```bash
npx prisma generate
npx prisma migrate dev
sui --version
git rev-parse <short-hash>

current sui version and commit hash
34416bfce4f949c7ba07e08a47535f15f59dbf4a
sui 1.35.1-f176dc2599f0

sui client publish --gas-budget 1000000000


curl --location --request POST 'https://faucet.testnet.sui.io/v1/gas' \
--header 'Content-Type: application/json' \
--data-raw '{
    "FixedAmountRequest": { 
        "recipient": "0x8b475754512732c6bc3a931d74d9bf45b54ea4ddf81f1d34f712c7c1574f416a" 
    } 
}'

sui client publish --gas-budget 1000000000

sui client publish --skip-dependency-verification

sui client active-address

sui client balance

sui client objects

sui client transfer-sui --to 0xf91da7aa8d2236ef9d1939e92d18dd5af71a188801e01307d84d76768980ad5b --sui-coin-object-id 0x11b7ae45eaca0c268ae466187cc79466394524b92f1a61bc8929f546ca36e824

sui client envs

sui client new-env --alias <ALIAS> --rpc <RPC-SERVER-URL>

# remove all keys in redis
redis-cli FLUSHALL

ssh-add id_ed25519 (metrustadmin)

```
