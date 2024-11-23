import { fetchPost } from "client"
import { useEffect, useState } from "react"


export default function ChannelOverViewLicenseItem({licenseOverviewKey} : {licenseOverviewKey: any}) {

    const [license, setLicense] = useState<any>(null)

    useEffect(() => {
        const getLicense = async () => {
            let licenseOverview = await fetchPost('/api/getOverviewItemKV', {
                keyByDay: licenseOverviewKey
            })
            //console.log('in license overview ' + licenseOverviewKey + ' ' + JSON.stringify(licenseOverview))
            setLicense(licenseOverview)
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