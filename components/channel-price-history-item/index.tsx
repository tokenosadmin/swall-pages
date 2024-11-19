import { fetchPost } from "client"
import { useEffect, useState } from "react"


export default function ChannelPriceHistoryItem({memberOverviewKey} : {memberOverviewKey: any}) {

    const [member, setMember] = useState<any>(null)

    useEffect(() => {
        const getMember = async () => {
            let memberOverview = await fetchPost('/api/getOverviewItemKV', {
                keyByDay: memberOverviewKey
            })
            //console.log('in member overview ' + memberOverviewKey + ' ' + memberOverview)
            setMember(memberOverview)
        }
        getMember()
    }, [])


    return (
        <>
            <td>
                {member?.date}
            </td>
            <td>
                {member?.memberTotal}
            </td>
            <td>
            {member?.todayMemberIncrease}
            </td>
            <td>
            {member?.todayMemberDecrease}
            </td>
            <td>
            {member?.todayLicenseIncrease}
            </td>
            <td>
            {member?.todayLicenseDecrease}
            </td>
            <td>
            {member?.licensePriceSUI}
            </td>
            <td>
            {member?.licensePriceUSD}
            </td>
        </>
    )
}