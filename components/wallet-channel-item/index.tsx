import axios from "axios";
import { MEMBER_CHANNEL_TOTAL_API_ROUTE, LICENSE_CAHNNEL_TOTAL_API_ROUTE } from "const";
import { useEffect, useState } from "react";
import { truncate } from "utils/truncate";

export default function WalletChannelItem({multisigAddress, channel}
    : {multisigAddress: string, channel: any}) {

    const [memberTotal, setMemberTotal] = useState(0)
    const [licenseTotal, setLicenseTotal] = useState(0)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const getData = async () => {

        axios
            .post(MEMBER_CHANNEL_TOTAL_API_ROUTE, { multisigAddress: multisigAddress, channel_event_id: channel.event_id })
            .then((res) => {
                setMemberTotal(res.data) 
            })
            .catch((err) => console.log(err))

        axios
            .post(LICENSE_CAHNNEL_TOTAL_API_ROUTE, { multisigAddress: multisigAddress, channel_event_id: channel.event_id })
            .then((res) => {
                setLicenseTotal(res.data)
            })
            .catch((err) => console.log(err))
        }
        setLoading(false)
        getData();
    }, [multisigAddress]);

    return (
        <div key={channel.id} className="w-44 h-auto shadow-lg">
            <div className="w-44 h-32">
                {channel.banner ? <img src={channel.banner} alt="banner" className="w-full h-full object-cover" /> 
                : <div className="w-full h-full bg-yellow"></div>}
            </div>

            <div className="text-base font-semibold font-default text-purpple mt-2">{channel && channel.channel_name && truncate(channel.channel_name, 18)}</div>
            <div className="text-sm font-normal font-default text-purpple">{memberTotal} members</div>
            <div className="text-sm font-normal font-default text-purppl">{licenseTotal} licenses</div>
        </div>
    )

}   