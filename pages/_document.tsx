import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
        <Head>
          {/* <title>Swall</title> */}
          <meta name="description" content="Welcome to Swall1, the world's first Memeverse DApp, where content creators and communities unite to transform memes into digital assets. Swall is more than just a platform—it's a decentralized ecosystem that empowers creators to own, monetize, and distribute their content without relying on tradit..."/>
          <meta property="og:site_name" content="Swall"></meta>
          <meta property="og:type" content="Progressive Web App"></meta>
          {/* <meta property="og:type" content="website" /> */}
          <meta property="og:url" content="https://swall.xyz/" />
          <meta property="og:title" content="Swall" />
          <meta property="og:description" content="Welcome to Swall, Join communities, earn rewards" />
          <meta property="og:image" content="https://swall.xyz/images/og-image.jpg" />
          
          {/*<meta property="twitter:card" content="summary_large_image" />
          <meta property="twitter:url" content="https://mywebsite.com/" />
          <meta property="twitter:title" content="My Website" />
          <meta property="twitter:description" content="Welcome to my awesome website" />
          <meta property="twitter:image" content="https://mywebsite.com/images/twitter-image.jpg" /> */}
        </Head>
        <body className="antialiased">
            <Main />
            <NextScript />
        </body>
    </Html>
  );
}
