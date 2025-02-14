import * as RadioGroup from "@radix-ui/react-radio-group";
import axios from "axios";
import { fetchPost, getChannelKV } from "client";
import { CHANNEL_GET_BY_EVENT_ID_API_ROUTE, SUI_MIST } from "const";
import { sui } from "lib/api/shinami";
import { useEffect, useState } from "react";
import { truncate, truncateMiddle } from "utils/truncate";
import { SWALL_COINS_PACKAGE_ID } from "~/lib/api/move";
import { convertWith2Decimals } from "~/utils";


export default function WalletLicenseSingle({ licenseSelected, licenseToBeSold, onLicenseChange, 
    onCoinTypeChange, onDecimalsChange, onCoinNameChange,  }
    : { licenseSelected: any, licenseToBeSold: any, onLicenseChange: (license: any) => void, 
        onCoinTypeChange: (coinType: string) => void, onDecimalsChange: (decimals: number) => void, 
        onCoinNameChange: (coinName: string) => void }) {

    const [channel, setChannel] = useState<any>(null)
    const [currentPrice, setCurrentPrice] = useState(0)
    const [boughtPrice, setBoughtPrice] = useState(0)
    const [toBeSoldPrice, setToBeSoldPrice] = useState(0)
    const [coinType, setCoinType] = useState<string>(`${SWALL_COINS_PACKAGE_ID}::sui_coin::SUI_COIN}`)
    const [decimals, setDecimals] = useState(0)
    const [coinName, setCoinName] = useState('')
    const [sellProtocolFee, setSellProtocolFee] = useState(0)
    
    useEffect(() => {
        //console.log('license to be sold ' + JSON.stringify(licenseToBeSold))
        const getData = async () => {
            if (channel) {
                let channelPool: any = await sui.getObject({
                    id: channel.channel_pool_id,
                    options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true } 
                })
                let coinType = licenseToBeSold.payment_token_type
                console.log('coinType', coinType)
                setCoinType(`0x${coinType}`)
                onCoinTypeChange(`0x${coinType}`)
                let coinData = await fetchPost("/api/coin/getkv", {
                    typeName: `0x${coinType}`
                })
                console.log('coinData', coinData)
                if (!coinData) {
                    throw new Error('Coin data not found')
                }
    
                setDecimals(coinData.decimals)
                onDecimalsChange(coinData.decimals)
                setCoinName(coinData.name)
                onCoinNameChange(coinData.name)
                let sellProtocolFee = channelPool.data?.content?.fields?.param.fields.sell_protocol_fee
                console.log('sellProtocolFee', sellProtocolFee)
                setSellProtocolFee(sellProtocolFee)
                //getSellSubjectFee()
                //console.log('channel pool ' + JSON.stringify(channelPool.data?.content?.fields?.price))
                setCurrentPrice(channelPool.data?.content?.fields?.current_price_usd_mist)
                setToBeSoldPrice(channelPool.data?.content?.fields?.last_price_usd_mist)
                setBoughtPrice(licenseToBeSold.license_price_usd_token_mist)
            }
        }
        getData()
    }, [channel])

    useEffect(() => {
        const getData = async () => {
            //console.log(JSON.stringify(license))
            let channelRes = await getChannelKV(licenseToBeSold.channel_owner, licenseToBeSold.channel_event_id)
            console.log('in wallet license single channel ', channelRes)
            if (channelRes) {
                setChannel(channelRes)
            }
        }
        getData()
    }, [licenseToBeSold]);

    //console.log('in wallet license single ' + JSON.stringify(channel))

    const handleLicenseChange = () => {
        onLicenseChange(licenseToBeSold)
    }


    return (
        <RadioGroup.Root value={licenseSelected} onValueChange={handleLicenseChange} className="grid grid-cols-2 gap-4">
            <div key={channel?.channel_name} className="w-44 h-auto shadow-lg">
                <div className="w-44 h-32">
                    <img src={channel?.banner} alt="avatar" className="w-full h-full object-cover" />
                </div>
                <div className="flex justify-between px-2 items-center">
                    <div>
                        <div className="text-base font-semibold font-default text-purpple">{channel && channel.channel_name && truncateMiddle(channel.channel_name, 18, '...')}</div>
                        <div className="text-sm font-normal font-default text-purpple">$ {convertWith2Decimals(toBeSoldPrice, decimals)} Selling Price</div>
                        <div className="text-sm font-normal font-default text-purppl">$ {convertWith2Decimals(boughtPrice, decimals)} Bought Price</div>
                    </div>
                    <RadioGroup.Item id={licenseToBeSold?.event_id} value={licenseToBeSold} className="w-6 h-6 rounded-full border-2 border-violet-950">
                        <RadioGroup.Indicator className="relative flex size-full items-center justify-center after:rounded-full after:bg-violet-950 after:block after:size-[12px]"/>
                    </RadioGroup.Item>
                </div>
            </div>
        </RadioGroup.Root>
    )
}