import axios from "axios";
import { CHANNEL_GET_BY_EVENT_ID_API_ROUTE, LICENSE_SUFFIX, SUI_MIST, TOTAL_KV_API_ROUTE } from "const";
import { MEMBER_SUFFIX } from "const";
import { useState , useEffect} from "react";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { sui } from "lib/api/shinami";
import { truncateMiddle } from "utils/truncate";
import { fetchPost, getChannelKV } from "client";
import { convertWith2Decimals } from "~/utils";


export default function WalletLicenseItem({ myAddress, license, price }
    : {myAddress: string, license: any, price: number }) {

    const [channel, setChannel] = useState<any>(null)
    const [currentPrice, setCurrentPrice] = useState(0)
    const [boughtPrice, setBoughtPrice] = useState(0)
    const [decimals, setDecimals] = useState(0)
    useEffect(() => {
        const getData = async () => {
            //console.log(JSON.stringify(license))
            // axios
            //   .post(CHANNEL_GET_BY_EVENT_ID_API_ROUTE, { event_id: license.channel_event_id })
            //   .then((res) => {
            //     if (res.data) {
            //         setChannel(res.data)
            //     }
            //   })
            //   .catch((err) => console.log(err))
            let channelRes = await getChannelKV(license.channel_owner, license.channel_event_id)
            if (channelRes) {
                setChannel(channelRes)
            }
        }
        getData()
    }, [license]);

    useEffect(() => {
        const getChannelPool = async () => {
           // console.log('in get channel pool ' + JSON.stringify(channel))
            if (channel) {
                let channelPool: any = await sui.getObject({
                    id: channel.channel_pool_id,
                    options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true } 
                })
                //console.log(channelPool.data?.content?.fields?.current_price_usd_mist)
                setCurrentPrice(channelPool.data?.content?.fields?.current_price_usd_mist)
                setBoughtPrice(channelPool.data?.content?.fields?.last_price_usd_mist)
                let paymentTokenType = channelPool.data?.content?.fields?.payment_token_type
                //console.log('paymentTokenType ', paymentTokenType)
                let coinData = await fetchPost("/api/coin/getkv", {
                    typeName: `0x${paymentTokenType}`
                })
                //console.log('coinData ', coinData)
                if (coinData) {
                    //console.log('coinData ', coinData.decimals)
                    setDecimals(coinData.decimals)
                }
            }
        }
        getChannelPool()
    }, [channel])

    return (
            <div key={license.id} className="w-44 h-auto shadow-lg">
                <div className="w-44 h-32">
                    <img src={channel?.banner} alt="avatar" className="w-full h-full object-cover" />
                </div>
                <div className="flex justify-between px-2 items-center">
                    <div>
                        <div className="text-base font-semibold font-default text-purpple">{ channel && channel.channel_name && truncateMiddle(channel?.channel_name, 18, '...')}</div>
                        <div className="text-sm-normal">$ {convertWith2Decimals(currentPrice, decimals)} Current Price</div>
                        <div className="text-sm-normal">$ {convertWith2Decimals(boughtPrice, decimals)} Bought Price</div>
                    </div>
                    <RadioGroup.Item id={license.event_id} value={license} className="w-6 h-6 rounded-full border-2 border-violet-950">
                        <RadioGroup.Indicator className="relative flex size-full items-center justify-center after:rounded-full after:bg-violet-950 after:block after:size-[12px]"/>
                    </RadioGroup.Item>
                </div>
            </div>
    )
}