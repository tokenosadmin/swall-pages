import * as RadioGroup from "@radix-ui/react-radio-group";
import axios from "axios";
import { fetchPost } from "client";
import { CHANNEL_GET_BY_EVENT_ID_API_ROUTE, SUI_MIST } from "const";
import { sui } from "lib/api/shinami";
import { useEffect, useState } from "react";


export default function WalletLicenseSingle({ licenseSelected, licenseToBeSold, onLicenseChange, price }
    : { licenseSelected: any, licenseToBeSold: any, onLicenseChange: (license: any) => void, price: number }) {

    const [channel, setChannel] = useState<any>(null)
    const [currentPrice, setCurrentPrice] = useState(0)
    
    useEffect(() => {
        //console.log('license to be sold ' + JSON.stringify(licenseToBeSold))
        const getData = async () => {
            if (channel) {
                let channelPool: any = await sui.getObject({
                    id: channel.channel_pool_id,
                    options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true } 
                })
                //console.log('channel pool ' + JSON.stringify(channelPool.data?.content?.fields?.price))
                setCurrentPrice(channelPool.data?.content?.fields?.price)
            }
        }
        getData()
    }, [channel])

    useEffect(() => {
        const getData = async () => {
            //console.log(JSON.stringify(license))
            axios
              .post(CHANNEL_GET_BY_EVENT_ID_API_ROUTE, { event_id: licenseToBeSold.channel_event_id })
              .then((res) => {
                if (res.data) {
                    setChannel(res.data)
                }
              })
              .catch((err) => console.log(err))
        }
        getData()
    }, [licenseToBeSold]);

    const handleLicenseChange = () => {
        //console.log('license to be sold ' + JSON.stringify(licenseToBeSold))
        onLicenseChange(licenseToBeSold)
    }


    return (
        <RadioGroup.Root value={licenseSelected} onValueChange={handleLicenseChange} className="grid grid-cols-2 gap-4">
            <div key={licenseToBeSold?.name} className="w-44 h-auto shadow-lg">
                <div className="w-44 h-32">
                    <img src={channel?.banner} alt="avatar" className="w-full h-full object-cover" />
                </div>
                <div className="flex justify-between px-2 items-center">
                    <div>
                        <div className="text-base font-semibold font-default text-purpple">{channel?.channel_name}</div>
                        <div className="text-sm font-normal font-default text-purpple">$ {Math.floor(currentPrice / SUI_MIST * 100 * price) / 100} Current Price</div>
                        <div className="text-sm font-normal font-default text-purppl">$ {Math.floor(licenseToBeSold?.price * 100 * price) / 100} Bought Price</div>
                    </div>
                    <RadioGroup.Item id={licenseToBeSold?.event_id} value={licenseToBeSold} className="w-6 h-6 rounded-full border-2 border-violet-950">
                        <RadioGroup.Indicator className="relative flex size-full items-center justify-center after:rounded-full after:bg-violet-950 after:block after:size-[12px]"/>
                    </RadioGroup.Item>
                </div>
            </div>
        </RadioGroup.Root>
    )
}