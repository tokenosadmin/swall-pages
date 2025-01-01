import axios from "axios";
import ChannelFeeStructure from "components/channel-fee-structure";
import { CHANNEL_FEE_USD, NETWORK_FEE_PERCENT, SUI_MIST, WALLET_HOME_ROUTE } from "const";
import { CHANNEL_ORACLE_OBJECT_ID } from "lib/api/move";
import { sui } from "lib/api/shinami";
import React, { useEffect, useState } from "react";
import { Drawer } from "vaul";

interface CountdownDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (text: string) => void;
    myProfile: any,
    inviteSent: boolean
}

const InviteContactDrawer: React.FC<CountdownDrawerProps> = ({ isOpen, onClose, onConfirm, myProfile, inviteSent}) => {
    const [price, setPrice] = useState<number>(0)

    const [text, setText] = useState<string>(`${myProfile.full_name} wants to connect with you on Swall, a platform for collaboration and community. https://swall.xyz`)

    const getData = async () => {
        let suiUsePriceData: any= await sui.getObject({
            id: CHANNEL_ORACLE_OBJECT_ID,
            options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
        })
        console.log(suiUsePriceData.data?.content?.fields.price)
        let suiUSDMIST = suiUsePriceData.data?.content?.fields.price
        setPrice(suiUSDMIST / SUI_MIST)
    }

    // useEffect(() => {
    //     if (isOpen) {
    //         setCountdown(initialCountdown); // Reset countdown when drawer is opened
    //         getData(); // Fetch price when drawer is opened

    //         const countdownInterval = setInterval(() => {
    //             setCountdown(prevCountdown => {
    //                 if (prevCountdown <= 1) {
    //                     //clearInterval(countdownInterval);
    //                     getData(); // Fetch price when countdown ends
    //                     //setCountdown(initialCountdown); // Restart countdown
    //                     return initialCountdown;
    //                 }
    //                 return prevCountdown - 1;
    //             });
    //         }, 1000);

    //         return () => clearInterval(countdownInterval);
    //     }
    // }, [isOpen, initialCountdown]);


    return (
        <Drawer.Root dismissible={false} open={isOpen}>
            <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                <Drawer.Title className="text-white">Send Invite</Drawer.Title>
                <Drawer.Content className="bg-purpple rounded-t-[10px] h-[50%] fixed bottom-0 left-0 right-0 px-5">
                    {!inviteSent && 
                    <>
                        <textarea className="w-full h-28 border-2 mt-10 border-gray-300 rounded-lg p-2" 
                        value={text} onChange={(e) => setText(e.target.value)} />
                        <div className="flex justify-around mt-4">
                            <button className="bg-sky py-3 rounded-xl" onClick={() => onConfirm(text)}>
                                <span className="font-bold text-white px-10">Confirm</span>
                            </button>
                            
                            <button onClick={onClose} className="bg-white py-3 rounded-xl">
                                <span className="font-bold text-purpple px-10">Cancel</span>
                            </button>
                        </div>
                    </>}
                    {inviteSent && 
                    <>
                        <div className="text-center text-white text-lg">Invitation Sent</div>
                        <div className="flex justify-center">
                            <button onClick={onClose} className="bg-white py-3 rounded-xl">
                                <span className="font-bold text-purpple px-10">OK</span>
                            </button>

                        </div>
                    </>}
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root>
    );
};

export default InviteContactDrawer;