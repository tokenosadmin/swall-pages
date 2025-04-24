import { Html, Head, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="en">
        <Head>
          {/* <title>Swall</title> */}
          <meta name="description" content="Welcome to Swall, Join communities, Earn rewards"/>
          <meta property="og:site_name" content="Swall"></meta>
          <meta property="og:type" content="Progressive Web App"></meta>
          {/* <meta property="og:type" content="website" /> */}
          <meta property="og:url" content="https://www.swall.xyz" />
          <meta property="og:title" content="Swall" />
          <meta property="og:description" content="Welcome to Swall, Join communities, Earn rewards" />
          <meta property="og:image" content="https://swall.xyz/images/og-image.jpg" />
          
          <meta property="twitter:card" content="summary_large_image" />
          <meta property="twitter:url" content="https://www.swall.xyz" />
          <meta property="twitter:title" content="Swall" />
          <meta property="twitter:description" content="Welcome to Swall, Join communities, Earn rewards" />
          <meta property="twitter:image" content="https://mywebsite.com/images/twitter-image.jpg" />
        </Head>
        <body className="antialiased">
            <Main />
            <NextScript />
        </body>
    </Html>
  );
}
