import axios from "axios"
import { CHANNEL_SUFFIX, CONTACT_IN_SWALL_DETAILS_ROUTE, CONTACT_OUT_SWALL_DETAILS_ROUTE, DEFAULT_PICTURE, LICENSE_SUFFIX, 
    MEMBER_SUFFIX, PROFILE_GET_BY_EVENT_ID_API_ROUTE, TOTAL_KV_API_ROUTE } from "const"
import router from "next/router"
import { useEffect, useState } from "react"
import { truncateMiddle } from "utils/truncate"




export default function ExploreContactItem( {exploredProfile, multisigAddress, myProfile}
    : {exploredProfile: any, multisigAddress: string, myProfile: any} ) {


    return (
        <div>
            <div onClick={() => {
                router.replace(`${CONTACT_OUT_SWALL_DETAILS_ROUTE}/${exploredProfile.pubkey}`)}}  key={exploredProfile.id} 
                className="group flex justify-between p-2 gap-x-2 my-2 border-b border-gray-200 w-full">
                {exploredProfile.picture ? (
                    <div className="w-12 h-12 rounded-full">
                        <img src={exploredProfile.picture} alt="profile" className="w-full h-full rounded-full" />
                    </div>
                ): (
                    <div className="w-12 h-12 rounded-full">
                        <img src={DEFAULT_PICTURE} alt="profile" className="w-full h-full rounded-full" />
                    </div>
                )}
                <div className="w-4/5">
                    <div className="flex justify-between">
                        <div className="text-base font-bold font-default">{truncateMiddle(exploredProfile.name, 10, '...')}</div>
                        <div className="">not in swall</div>
                    </div>
                    <div className="flex">
                        <div className="">{truncateMiddle(exploredProfile.about, 20, '...')}</div>
                    </div>
                </div>
            </div>
        </div>)
}   