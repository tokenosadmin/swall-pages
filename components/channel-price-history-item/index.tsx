import { fetchPost } from "client"
import { useEffect, useState } from "react"


export default function ChannelPriceHistoryItem({priceHistoryKey} : {priceHistoryKey: any}) {

    const [priceHistory, setPriceHistory] = useState<any>(null)

    useEffect(() => {
        const getMember = async () => {
            let priceHistory = await fetchPost('/api/getPriceHistoryKV', {
                keyByDay: priceHistoryKey
            })
            //console.log('in member overview ' + memberOverviewKey + ' ' + memberOverview)
            setPriceHistory(priceHistory)
        }
        getMember()
    }, [])


    return (
        <>
            <td>
                {priceHistory?.date}
            </td>
            <td>
                {priceHistory?.toal}
            </td>
            <td>
                {priceHistory?.priceSUI}
            </td>
            <td>
                {priceHistory?.priceUSD}
            </td>
        </>
    )
}