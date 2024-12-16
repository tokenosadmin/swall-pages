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
            <td className="p-2 text-sm font-default text-violet-950">
                {license?.date}
            </td>
            <td className="p-2 text-sm font-default text-violet-950">
                {license?.todayLicenseIncrease}
            </td>
            <td className="p-2 text-sm font-default text-violet-950">
                {license?.todayLicenseDecrease}
            </td>
            <td className="p-2 text-sm font-default text-violet-950">
                {license?.todayLicenseDecrease}
            </td>
        </>
    )
}