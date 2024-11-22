import { ArrowLeftIcon } from "@heroicons/react/24/outline"
import { getChannelKV } from "client";
import { IoWalletOutline } from "react-icons/io5";
import { CHANNEL_OVERVIEW_ROUTE, WALLET_HOME_ROUTE } from "const"
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next";
import axios from "axios";
import { useEffect, useState } from "react";


export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    let channel_id = ''
    if ( context.query.channel_id ) {
      channel_id = context.query.channel_id as string
      //console.log('in redirect channelId ' + channel_id)
    }
    
    let multisigAddress = slug
    let channel = await getChannelKV(multisigAddress, channel_id)
    //console.log('in channel confirm', JSON.stringify(channel))
    return { props: { multisigAddress, channel: channel } };
}



export default withZkLoginSessionRequired( ({ channel } 
    : { channel: any }) => {

    const [price, setPrice] = useState(0)

    useEffect(() => {
        const getData = async () => {
            let API_HOST2 = 'https://api.binance.com'
            axios
            .get(`${API_HOST2}/api/v3/ticker/price`)
            .then((res) => {
                //console.log(JSON.stringify(res.data))
                if (res.data && res.data.length > 0) {
                    let pr = res.data.filter((p: any) => p.symbol === 'SUIUSDT')
                    setPrice(pr[0].price)
                }
            })
            .catch((err) => console.log(err))
        }
        const interval = setInterval(() => {
            // Logic to refresh the drawer content
            console.log("Refreshing drawer content");
            getData()
            // You can add any state update or API call here to refresh the content
        }, 10000); // 5000 milliseconds = 5 seconds

        return () => clearInterval(interval); // Cleanup interval on component unmount
        
    }, [])


    return (
        <div className="w-screen h-auto">
            <div className="flex justify-between items-center px-2 py-2">
                <div onClick={() => window.location.replace(`${CHANNEL_OVERVIEW_ROUTE}`)} className="text-sky w-5 h-5 ">
                    <ArrowLeftIcon/>
                </div>
                <div className="text-sky text-lg font-bold font-default leading-snug">Add Channel</div>
                <div className="text-sky text-sm font-bold font-default leading-snug"></div>
            </div>
            <div className="h-40 bg-zinc-500">
                <img src={channel.banner} alt="channel" className="w-full h-full object-cover" />
            </div>
            <div className="bg-yellow">
                <div className="text-violet-950 text-lg font-bold font-default leading-snug px-2">{channel.channel_name}</div>
                <div className="flex flex-col items-center justify-center py-2">
                    <div onClick={() => window.location.replace(`${WALLET_HOME_ROUTE}`)} className="bg-sky rounded-full w-10 h-10 flex items-center justify-center">
                        <IoWalletOutline className="text-white w-6 h-6" />
                    </div>
                    <div className="text-sky text-sm font-bold font-default leading-snug">Check Wallet</div>
                </div>
            </div>
            <div className="text-violet-950 text-sm font-bold font-default px-2 mt-2">
                Transaction Completed
            </div>
            <div className="text-violet-950 text-sm font-normal font-default px-2 mt-2">
            Your new channel has been successfully processed. The transaction is complete, and your account will reflect the completed purchase shortly.
            </div>
            <div className="shadow-lg rounded-xl bg-zinc-200 mt-4 px-4 mx-2">
                <div className="flex justify-between py-2 border-b border-zinc-500">
                    <div className="text-zinc-500 text-sm font-normal font-default">Channel Name</div>
                    <div className="text-violet-950 text-sm font-normal font-default">{channel.channelName}</div>
                </div>
                <div className="flex justify-between py-2">
                    <div className="text-zinc-500 text-sm font-normal font-default">Channel Price ≈ { Math.round(price * 2 * 100) / 100} USD</div>
                    <div className="text-violet-950 text-sm font-normal font-default">2 SUI</div>
                </div>
                <div className="flex justify-between py-2">
                    <div className="text-zinc-500 text-sm font-normal font-default">Network Fee ≈ { Math.round(price * 0.1 * 100) / 100} USD</div>
                    <div className="text-violet-950 text-sm font-normal font-default">0.1 SUI</div>
                </div>
                <div className="flex justify-between py-2">
                    <div className="text-zinc-500 text-sm font-normal font-default">Gas Fee ≈ { Math.round(price * 0.1 * 100) / 100} USD</div>
                    <div className="text-violet-950 text-sm font-normal font-default">0.1 SUI</div>
                </div>
                <div className="flex justify-between py-2">
                    <div className="text-zinc-500 text-sm font-bold font-default">Total Amount ≈ { Math.round(price *  2.2 * 100) / 100} USD</div>
                    <div className="text-violet-950 text-sm font-normal font-default">2.2 SUI</div>
                </div>
            </div>
        </div>
    )
})