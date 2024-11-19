import { fetchPost } from "client"
import { useEffect, useState } from "react"


export default function ChannelOverViewLicenseItem({licenseOverviewKey} : {licenseOverviewKey: any}) {

    const [license, setLicense] = useState<any>(null)

    useEffect(() => {
        const getLicense = async () => {
            let memberOverview = await fetchPost('/api/getOverviewItemKV', {
                keyByDay: licenseOverviewKey
            })
            //console.log('in member overview ' + licenseOverviewKey + ' ' + memberOverview)
            setLicense(memberOverview)
        }
        getLicense()
    }, [])


    return (
        <>
            <td>
                {license?.date}
            </td>
            <td>
                {license?.licenseTotal}
            </td>
            <td>
                {license?.todayLicenseIncrease}
            </td>
            <td>
                {license?.todayLicenseDecrease}
            </td>
        </>
    )
}