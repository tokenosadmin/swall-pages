import { CAMPAIGN_MY_CAMPAIGNS_ROUTE, CHANNEL_OVERVIEW_ROUTE } from "const";
import Link from "next/link";



export default function ChannelNotFound() {
    return (
        <div className="w-screen h-screen flex flex-col items-center justify-center"> 
            <div className="text-center text-violet-950 text-sm font-bold font-default">
                Channel Not Found
            </div>
            <Link href={`${CHANNEL_OVERVIEW_ROUTE}`}>
                <button className="bg-sky text-white px-4 py-2 rounded-md mt-5">
                    Go to My Channels
                </button>
            </Link>
        </div>
    )
}