import { IoIosSend } from "react-icons/io";
import { TbLicense } from "react-icons/tb";
import { LuBookMinus, LuBookPlus } from "react-icons/lu";
import { HiMiniUserGroup } from "react-icons/hi2";
import { IoChatboxOutline } from "react-icons/io5";
import { useRouter } from "next/router";
import { MdOutlineGroupAdd } from "react-icons/md";
import { MdOutlineGroupRemove } from "react-icons/md";


export default function ChannelActions ({role, channel, nostr, multisigAddress} 
    : {role: any, channel: any, nostr: any, multisigAddress: any}) {

    let { isCreator, isLicenseHolder, isMember } = role
    const router = useRouter()

    const onExit = async () => {
        let members = await fetch('/api/member/upsert', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                },
            body: JSON.stringify({
                pubkey: nostr.pubkey,
                ckb_address: multisigAddress,
                channel_event_id: channel.event_id,
                status: 'INACTIVE',
                updated_at: new Date()
            }),
        })
        let m = await members.json()
        window.location.href = `/channel/${channel.event_id}`
    }

    const onJoin = async () => {
        let members = await fetch('/api/member/upsert', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                },
            body: JSON.stringify({
                pubkey: nostr.pubkey,
                ckb_address: multisigAddress,
                channel_event_id: channel.event_id,
                status: 'ACTIVE',
                created_at: new Date(),
                updated_at: new Date()
            }),
        })
        let m = await members.json()
        window.location.href = `/channel/${channel.event_id}`
    }

    let actions = <div className="w-screen px-4 flex justify-around items-center my-2">
                    <div className="group flex flex-col items-center">
                        <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                            <MdOutlineGroupAdd className="h-6 w-6 text-white"/>
                        </div>
                        <div onClick={onJoin} className="text-sky group-hover:text-sky text-xs font-normal font-default">Join</div>
                    </div>
                </div>
    if (isMember) {
        if (isLicenseHolder) {
            actions = <div className="w-screen px-4 flex justify-around items-center my-2">
                            <div className="group flex flex-col items-center">
                                <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <MdOutlineGroupRemove className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Quit Channel</div>
                            </div>
                            <div className="group flex flex-col items-center">
                                <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <IoChatboxOutline className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Chat</div>
                            </div>
                            <div className="group flex flex-col items-center">
                                <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <LuBookMinus className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Sell License</div>
                            </div>
                        </div>
        } else {
            actions = <div className="w-screen px-4 flex justify-around items-center my-2">
                            <div className="group flex flex-col items-center">
                                <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <MdOutlineGroupRemove className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Quit Channel</div>
                            </div>
                            <div className="group flex flex-col items-center">
                                <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <LuBookPlus className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Buy License</div>
                            </div>
                        </div>
        }
    }

    if (isCreator) {
        if (isLicenseHolder) {
            actions =  <div className="w-screen px-4 flex justify-around items-center my-2">
                            <div className="group flex flex-col items-center">
                                <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <IoIosSend className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Post</div>
                            </div>
                            <div className="group flex flex-col items-center">
                                <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <IoChatboxOutline className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Chat</div>
                            </div>
                            <div className="group flex flex-col items-center">
                                <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                    <LuBookMinus className="h-6 w-6 text-white"/>
                                </div>
                                <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Sell License</div>
                            </div>
                        </div>
        } else {
            actions = <div className="w-screen px-4 flex justify-around items-center my-2">
                        <div className="group flex flex-col items-center">
                            <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                <IoIosSend className="h-6 w-6 text-white"/>
                            </div>
                            <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Post</div>
                        </div>
                        <div className="group flex flex-col items-center">
                            <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                <IoChatboxOutline className="h-6 w-6 text-white"/>
                            </div>
                            <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Chat</div>
                        </div>
                        <div className="group flex flex-col items-center">
                            <div className="bg-sky group-hover:bg-sky rounded-full h-10 w-10 flex justify-center items-center">
                                <LuBookPlus className="h-6 w-6 text-white"/>
                            </div>
                            <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Buy License</div>
                        </div>
                    </div>
        }
    }

    return (
        <>
            {actions}
        </>
    )
}