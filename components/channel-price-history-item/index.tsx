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
            //console.log('in price history ' + priceHistoryKey + ' ' + JSON.stringify(priceHistory))
            setPriceHistory(priceHistory)
        }
        getPriceHistory()
    }, [])


    return (
        <>
            <td>
                {priceHistoryKey && priceHistoryKey.split(':')[0]}
            </td>
            <td>
                {priceHistory?.licenseTotal}
            </td>
            <td>
                {priceHistory?.licenseSUIPrice}
            </td>
            <td>
                {priceHistory?.licenseUSDPrice}
            </td>
        </>
    )
}