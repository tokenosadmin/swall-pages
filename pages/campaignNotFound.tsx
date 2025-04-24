import { CAMPAIGN_MARKETPLACE_ROUTE, CAMPAIGN_MY_CAMPAIGNS_ROUTE } from "const";
import Link from "next/link";



export default function NotFound() {
    return (
        <div className="w-screen h-screen flex flex-col items-center justify-center"> 
            <div className="text-center text-violet-950 text-sm font-bold font-default">
                Campaign Not Found
            </div>
            <Link href={`${CAMPAIGN_MARKETPLACE_ROUTE}`}>
                <button className="bg-sky text-white px-4 py-2 rounded-md mt-5">
                    Go to My Campaigns
                </button>
            </Link>
        </div>
    )
}