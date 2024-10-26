import { useRouter } from 'next/router';
import Link from "next/link";
import { useEffect, useState } from 'react';

export default function Index() {
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [showInstallButton, setShowInstallButton] = useState(false);

    // useEffect(() => {
    //     // Listen for the 'beforeinstallprompt' event
    //     const handler = (e: any) => {
    //         //console.log('in promote handler')
    //         e.preventDefault(); // Prevent the mini-infobar from appearing
    //         setDeferredPrompt(e); // Store the event for triggering later
    //         setShowInstallButton(true); // Show the install button in your UI
    //     };
    
    //     window.addEventListener('beforeinstallprompt', handler);
    
    //     // Cleanup the event listener when the component unmounts
    //     return () => {
    //       window.removeEventListener('beforeinstallprompt', handler);
    //     };
    //   }, []);
    
      const handleInstallClick = () => {
        if (deferredPrompt) {
          deferredPrompt.prompt(); // Show the install prompt
          deferredPrompt.userChoice.then((choiceResult: any) => {
            if (choiceResult.outcome === 'accepted') {
              console.log('User accepted the install prompt');
            } else {
              console.log('User dismissed the install prompt');
            }
            setDeferredPrompt(null); // Clear the deferred prompt
          });
        }
      };

    const router = useRouter()
    return (
            <div className="bg-yellow h-screen w-screen flex flex-col items-center gap-y-4 justify-center">
                <div className="text-center text-[#351c75] text-3xl font-bold">Get ready to</div>
                <img src="/images/swall.png" width={289} height={174}/>
                <div className="w-[310px] h-12 bg-purpple text-center text-white text-base font-bold flex items-center justify-center rounded-lg" onClick={() =>router.push('/banner') } >
                    <Link className="text-center text-white" href='/banner'>Get Started</Link>
                </div> 
                {/* {showInstallButton && (
                    <button>
                    Install PWA
                    </button>
                )} */}
            </div>
    );
}
