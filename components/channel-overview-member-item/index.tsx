import { fetchPost } from "client"
import { useEffect, useState } from "react"


export default function ChannelOverViewMemberItem({memberOverviewKey} : {memberOverviewKey: any}) {

    const [member, setMember] = useState<any>(null)

    useEffect(() => {
        const getMember = async () => {
            let memberOverview = await fetchPost('/api/getOverviewItemKV', {
                keyByDay: memberOverviewKey
            })
            //console.log('in member overview ' + memberOverviewKey + ' ' + JSON.stringify(memberOverview))
            //console.log('in member overview ' + memberOverviewKey + ' ' + JSON.stringify(memberOverview))
            setMember(memberOverview)
        }
        getMember()
    }, [])


    return (
        <>
            <td className="p-2 text-sm font-default text-violet-950">
                {member?.date}
            </td>
            <td className="p-2 text-sm font-default text-violet-950">
                {member?.todayMemberIncrease}
            </td>
            <td className="p-2 text-sm font-default text-violet-950">
                {member?.todayMemberDecrease}
            </td>
            <td className="p-2 text-sm font-default text-violet-950">
                {member?.memberTotal}
            </td>
        </>
    )
}