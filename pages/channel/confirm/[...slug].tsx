import { ArrowLeftIcon } from "@heroicons/react/24/outline"
import { getChannelKV } from "client";
import { IoWalletOutline } from "react-icons/io5";
import { CHANNEL_FEE_USD, CHANNEL_OVERVIEW_ROUTE, SUI_MIST, WALLET_HOME_ROUTE } from "const"
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next";
import { useEffect, useState } from "react";
import { CHANNEL_ORACLE_OBJECT_ID } from "lib/api/move";
import { sui } from "lib/api/shinami";
import ChannelFeeStructure from "components/channel-fee-structure";
import BottomNav from "components/nav/BottomNav";


export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))

    const { slug } = context.params as { slug: string };
    let channel_id = slug[0]
    let owner = slug[1]

    let channel = null
    let channelRes = await getChannelKV(owner, channel_id)
    if (channelRes) {
        channel = channelRes
    }


    return { props: { owner, channel: channel } };
}



export default withZkLoginSessionRequired( ({ owner, channel } 
    : { owner: string, channel: any }) => {

    const [price, setPrice] = useState(0)

    // useEffect(() => {
    //     const getData = async () => {
    //         let API_HOST2 = 'https://api.binance.com'
    //         axios
    //         .get(`${API_HOST2}/api/v3/ticker/price`)
    //         .then((res) => {
    //             //console.log(JSON.stringify(res.data))
    //             if (res.data && res.data.length > 0) {
    //                 let pr = res.data.filter((p: any) => p.symbol === 'SUIUSDT')
    //                 setPrice(pr[0].price)
    //             }
    //         })
    //         .catch((err) => console.log(err))
    //     }
    //     const interval = setInterval(() => {
    //         // Logic to refresh the drawer content
    //         console.log("Refreshing drawer content");
    //         getData()
    //         // You can add any state update or API call here to refresh the content
    //     }, 10000); // 5000 milliseconds = 5 seconds

    //     return () => clearInterval(interval); // Cleanup interval on component unmount
        
    // }, [])

    useEffect(() => {
        const getData = async () => {
            let suiUsePriceData: any= await sui.getObject({
                id: CHANNEL_ORACLE_OBJECT_ID,
                options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
            })
            console.log(suiUsePriceData.data?.content?.fields.price)
            let suiUSDMIST = suiUsePriceData.data?.content?.fields.price
            setPrice(suiUSDMIST / SUI_MIST)
        }
        getData()
    }, [channel])



    return (
    <>
        <div className="w-screen h-auto pb-20">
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
            <ChannelFeeStructure channelName={channel.channel_name} price={price} />
            {/* <div className="shadow-lg rounded-xl bg-zinc-200 mt-4 px-4 mx-2">
                <div className="flex justify-between py-2 border-b border-zinc-500">
                    <div className="text-zinc-500 text-sm font-normal font-default">Channel Name</div>
                    <div className="text-violet-950 text-sm font-normal font-default">{channel.channel_name}</div>
                </div>
                <div className="flex justify-between py-2">
                    <div className="text-zinc-500 text-sm font-normal font-default">Channel Price (USD)</div>
                    <div className="text-violet-950 text-sm font-normal font-default">$ {CHANNEL_FEE_USD}</div>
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
            </div> */}
            
        </div>
        <BottomNav index={2} user={null} />
    </>
    )
})