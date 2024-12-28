import { useRouter } from 'next/router';
import Link from "next/link";
import { useEffect, useState } from 'react';

export default function Index() {

    const router = useRouter()
    
    
    return (
            <div className="bg-yellow h-screen w-screen flex flex-col items-center gap-y-4 justify-center">
                <div className="text-center text-[#351c75] text-3xl font-bold">Get ready to</div>
                <img src="/images/swall.png" width={289} height={174}/>
                <div className="w-[310px] h-12 bg-sky text-center text-white text-base font-bold flex items-center justify-center rounded-lg font-default" onClick={() =>router.push('/banner') } >
                    <Link className="text-center text-white" href='/banner'>Get Started</Link>
                </div> 
            </div>
    );
}
