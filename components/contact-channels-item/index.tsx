

import { useEffect, useState } from "react"


const ContactChannelsListItem = ({channel, multisigAddress}: {channel: any, multisigAddress: string}) => {
    
    console.log(channel)
    return (
        <div className="col-span-1">
            {channel.banner && <img src={channel.banner} className="w-32 h-32"/>}
            {!channel.banner && <div className="w-32 h-32 bg-gray-200 flex justify-center items-center">
                <div className="text-gray-500 text-2xl font-bold font-default leading-none">No Image</div>
            </div>}
        </div>
    )
}

export default ContactChannelsListItem