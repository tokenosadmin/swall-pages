import { fetchPost } from "client"
import { useEffect, useState } from "react"
import { truncate } from "utils/truncate"


export default function ChannelPriceHistoryItem({priceHistoryKey} : {priceHistoryKey: any}) {

    const [priceHistory, setPriceHistory] = useState<any>(null)

    useEffect(() => {
        const getPriceHistory = async () => {
            let priceHistory = await fetchPost('/api/getPriceHistoryKV', {
                keyByDay: priceHistoryKey
            })
            console.log('in price history ' + priceHistoryKey + ' ' + JSON.stringify(priceHistory))
            setPriceHistory(priceHistory)
        }
        getPriceHistory()
    }, [])


    return (
        <>
            <td className="p-2 text-sm font-default text-violet-950">
                {priceHistoryKey && priceHistoryKey.split(':')[0]}
            </td>
            <td className="p-2 text-sm font-default text-violet-950">
                $ {priceHistory?.licenseUSDPrice}
            </td>
            <td className="p-2 text-sm font-default text-violet-950">
                {priceHistory?.licenseTokenPrice}
            </td>
            <td className="p-2 text-sm font-default text-violet-950">
                {priceHistory?.licenseTotal}
            </td>
        </>
    )
}