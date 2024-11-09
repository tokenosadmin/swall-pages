import axios from "axios";
import { LICENSE_SUFFIX, LICENSE_TOTAL_KV_API_ROUTE, MEMBER_TOTAL_KV_API_ROUTE } from "const";
import { MEMBER_SUFFIX } from "const";
import { useState } from "react";
import { useEffect } from "react";





export default function WalletLicenseGrid({multisigAddress, license}: {multisigAddress: string, license: any}) {

    const [memberTotal, setMemberTotal] = useState(0)
    const [licenseTotal, setLicenseTotal] = useState(0)

    useEffect(() => {
        const getData = async () => {
            //console.log(JSON.stringify(channel))
            axios
              .post(MEMBER_TOTAL_KV_API_ROUTE, { matchkey: `${multisigAddress}:*:${MEMBER_SUFFIX}` })
              .then((res) => {
                //console.log(res.data)
                setMemberTotal(res.data) 
              })
              .catch((err) => console.log(err))

            axios
              .post(LICENSE_TOTAL_KV_API_ROUTE, { matchkey: `${multisigAddress}:*:${LICENSE_SUFFIX}` })
              .then((res) => {
                //console.log(res.data)
                setLicenseTotal(res.data)
              })
              .catch((err) => console.log(err))

        }
        getData()
    }, [multisigAddress]);

    return (
        <div className="w-44 h-auto shadow-lg">
            <div className="bg-yellow w-44 h-32">

            </div>
            <div className="text-base font-semibold font-default text-purpple">{license.channel_name}</div>
            <div className="text-sm font-normal font-default text-purpple">{memberTotal} members</div>
            <div className="text-sm font-normal font-default text-purppl">{licenseTotal} licenses</div>
        </div>
    )
}