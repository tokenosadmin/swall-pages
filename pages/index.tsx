import Head from 'next/head';
import { useRouter } from 'next/router';

export default function Index() {

    const router = useRouter()
    
    
    return (
        <>
        
        <Head>
            {/* <title>Swall</title> */}
            <meta name="description" content="Swall" />
            
            {/* Open Graph / Facebook */}
            <meta property="og:type" content="website" />
            <meta property="og:url" content="https://mywebsite.com/" />
            <meta property="og:title" content="My Website" />
            <meta property="og:description" content="Welcome to my awesome website" />
            <meta property="og:image" content="https://mywebsite.com/images/og-image.jpg" />
            
            {/* Twitter */}
            <meta property="twitter:card" content="summary_large_image" />
            <meta property="twitter:url" content="https://mywebsite.com/" />
            <meta property="twitter:title" content="My Website" />
            <meta property="twitter:description" content="Welcome to my awesome website" />
            <meta property="twitter:image" content="https://mywebsite.com/images/twitter-image.jpg" />
      </Head>
        <div className="bg-yellow h-screen w-screen flex flex-col items-center gap-y-4 justify-center">
            <div className="text-center text-violet-950 text-3xl font-bold">Get ready to</div>
            <img src="/images/swall.png" width={289} height={174}/>
            <div className="w-80 h-9 px-3.5 py-2.5 bg-sky justify-center items-center inline-flex overflow-hidden rounded-lg hover:cursor-pointer" onClick={() =>router.push('/authzk/login') } >
                <div className="text-center text-white text-base font-bold font-default">Get Started</div>
            </div> 
        </div>
        </>
    );
}
