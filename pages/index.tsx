import { useRouter } from 'next/router';

export default function Index() {

    const router = useRouter()
    
    
    return (
            <div className="bg-yellow h-screen w-screen flex flex-col items-center gap-y-4 justify-center">
                <div className="text-center text-violet-950 text-3xl font-bold">Get ready to</div>
                <img src="/images/swall.png" width={289} height={174}/>
                <div className="w-80 h-9 px-3.5 py-2.5 bg-sky justify-center items-center inline-flex overflow-hidden rounded-lg hover:cursor-pointer" onClick={() =>router.push('/authzk/login') } >
                    <div className="text-center text-white text-base font-bold font-default">Get Started</div>
                </div> 
            </div>
    );
}
