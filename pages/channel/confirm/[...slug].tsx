import { ArrowLeftIcon } from "@heroicons/react/24/outline"
import { fetchPost, getChannelKV } from "client";
import { IoWalletOutline } from "react-icons/io5";
import { CHANNEL_FEE_USD, CHANNEL_OVERVIEW_ROUTE, NETWORK_FEE_PERCENT, SUI_MIST, WALLET_HOME_ROUTE } from "const"
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next";
import { useEffect, useState } from "react";
import { CHANNEL_ORACLE_OBJECT_ID, CHANNEL_PROTOCOL_FEE_OBJECT_ID } from "lib/api/move";
import { sui } from "lib/api/shinami";
import ChannelFeeStructure from "components/channel-fee-structure";
import BottomNav from "components/nav/BottomNav";
import IconButton from "~/components/ui/icon-button";
import { getMultiplier } from "~/utils";


export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))

    const { slug } = context.params as { slug: string };
    let channel_id = slug[0]
    let owner = slug[1]

    let coinType = ''
    if ( context.query.coinType ) {
        coinType = context.query.coinType as string
        console.log('in coinType ' + coinType)
    }

    let channel = null
    let channelRes = await getChannelKV(owner, channel_id)
    if (channelRes) {
        channel = channelRes
    }


    return { props: { owner, channel: channel, coinType: coinType } };
}



export default withZkLoginSessionRequired( ({ owner, channel, coinType } 
    : { owner: string, channel: any, coinType: string }) => {

    const [price, setPrice] = useState(0)
    const [channelFeeUSD, setChannelFeeUSD] = useState(0)
   // const [coinType, setCoinType] = useState('')
    const [coinName, setCoinName] = useState('')
    const [tokenUSDPriceMist, setTokenUSDPriceMist] = useState(0)
    const [decimals, setDecimals] = useState(0)
    const [paymentTokenMist, setPaymentTokenMist] = useState(0)


    useEffect(() => {
        // const getData = async () => {
        //     let suiUsePriceData: any= await sui.getObject({
        //         id: CHANNEL_ORACLE_OBJECT_ID,
        //         options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
        //     })
        //     console.log(suiUsePriceData.data?.content?.fields.price)
        //     let suiUSDMIST = suiUsePriceData.data?.content?.fields.price
        //     setPrice(suiUSDMIST / SUI_MIST)
        // }
        const getData = async () => {
            let channelFeeData: any= await sui.getObject({
                id: CHANNEL_PROTOCOL_FEE_OBJECT_ID,
                options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
            })
            console.log(channelFeeData.data?.content?.fields.price)
            let channelFeeUSD = channelFeeData.data?.content?.fields.price
            setChannelFeeUSD(Number(channelFeeUSD))
    
            console.log('coinType', coinType)
            let coinData = await fetchPost("/api/coin/getkv", {
                typeName: coinType
            })
            console.log('coinData', coinData)
            if (!coinData) {
                throw new Error('Coin data not found')
            }
            // console.log('in getData', coinData)
            setTokenUSDPriceMist(coinData.usd_price_mist)
            setDecimals(coinData.decimals)
            setCoinName(coinData.name)
            //onCoinTypeChange(coinType)
            //console.log('channelFeeUSD', typeof (channelFeeUSD), Number(channelFeeUSD))
            let TOTAL_FEE_USD = Number(channelFeeUSD) + Number(channelFeeUSD) * NETWORK_FEE_PERCENT / 100
            console.log('TOTAL_FEE_USD', TOTAL_FEE_USD)
            let multiplier = getMultiplier(coinData.decimals)
            console.log('multiplier', multiplier)
            let paymentTokenMistValue = Math.round(TOTAL_FEE_USD * multiplier * multiplier / coinData.usd_price_mist)
            console.log('paymentTokenMistValue', paymentTokenMistValue)
            setPaymentTokenMist(paymentTokenMistValue)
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
                    <IconButton onClick={() => window.location.replace(`${WALLET_HOME_ROUTE}`)}>
                        <IoWalletOutline className="text-white w-6 h-6" />
                    </IconButton>
                    <div className="text-sky text-sm font-bold font-default leading-snug">Check Wallet</div>
                </div>
            </div>
            <div className="text-violet-950 text-sm font-bold font-default px-2 mt-2">
                Transaction Completed
            </div>
            <div className="text-violet-950 text-sm font-normal font-default px-2 mt-2">
            Your new channel has been successfully processed. The transaction is complete, and your account will reflect the completed purchase shortly.
            </div>
            <ChannelFeeStructure channelName={channel.channel_name} decimals={decimals} tokenUSDPriceMist={tokenUSDPriceMist}
                channelFeeUSD={channelFeeUSD} coinName={coinName} />
        </div>
        <BottomNav index={2} user={null} />
    </>
    )
})