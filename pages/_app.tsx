import "styles/globals.css";
import type { AppProps } from "next/app";
import { ZkLoginSessionProvider } from "lib/zklogin/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Providers from "providers";
import Head from "next/head";
import { SpeedInsights } from '@vercel/speed-insights/next';

const queryClient = new QueryClient();

export default function App({ Component, pageProps }: AppProps) {
  return (
    <QueryClientProvider client={queryClient}>
        <ZkLoginSessionProvider>
            <Providers>
                <Head>
                    <meta charSet="utf-8" />
                    <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
                    <meta
                    name="viewport"
                    content="width=device-width,initial-scale=1 viewport-fit=cover"
                    />
                    <link rel="mask-icon" href="/images/logo.png" color="#e5e900" />
                    <link rel="shortcut icon" href="/favicon.ico" />
                    <meta name="theme-color" content="#ffffff" />
                    <meta name="description" content="User controlled social netowrk" />
                    <meta name="keywords" content="Keywords" />
                    <title>Swall</title>

                    <link rel="manifest" href="/manifest.json" />
                    <link
                        href="/images/swall.png"
                        rel="icon"
                        type="image/png"
                        sizes="16x16"
                    />
                    <link
                    href="/images/swall.png"
                    rel="icon"
                    type="image/png"
                    sizes="32x32"
                    />
                    {/* <link rel="apple-touch-icon" href="/apple-icon.png"></link> */}
                </Head>
                <Component {...pageProps} />
                <SpeedInsights />
            </Providers>
        </ZkLoginSessionProvider>
    </QueryClientProvider>
  )
  
}
