import axios from "axios";
import ChannelFeeStructure from "components/channel-fee-structure";
import { CHANNEL_FEE_USD, NETWORK_FEE_PERCENT, SUI_MIST, WALLET_HOME_ROUTE } from "const";
import { CHANNEL_ORACLE_OBJECT_ID } from "lib/api/move";
import { sui } from "lib/api/shinami";
import React, { useEffect, useState } from "react";
import { Drawer } from "vaul";
import LongPrimaryButton from "../ui/long-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";
import ShortPrimaryButton from "../ui/short-primary-button";

interface CountdownDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (text: string) => void;
    myProfile: any,
    inviteSent: boolean
}

const InviteContactDrawer: React.FC<CountdownDrawerProps> = ({ isOpen, onClose, onConfirm, myProfile, inviteSent}) => {
    const [price, setPrice] = useState<number>(0)

    const [text, setText] = useState<string>(`${myProfile.full_name} invites you to connect on Swall, a platform for meme-driven influencer marketing. Swall leverages Web3 rewards to empower communities to drive growth, boosting content distribution, and enabling users to earn tradeable digital assets through affiliate conversions. 
Join Swall Now: https://swall.xyz`)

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
                <Drawer.Title className="text-white">Send Your Invite</Drawer.Title>
                <Drawer.Content className="bg-purpple rounded-t-[10px] h-[90%] fixed bottom-0 left-0 right-0 px-5">
                <div className="text-white text-xl font-bold font-default px-2 py-4">Send Your Invite</div>
                <div className='text-white text-sm break-words'>
                Expand your connections! Invite contacts from other networks to join Swall and connect with you directly. Together, you can share, collaborate, and grow your community.
                </div>
                    {!inviteSent && 
                    <>
                        <textarea rows={8} className="w-full border-2 mt-4 border-gray-300 rounded-lg p-2" 
                        value={text} onChange={(e) => setText(e.target.value)} />
                        <div className="flex justify-center gap-x-4 mt-8">
                            <ShortPrimaryButton onClick={() => onConfirm(text)}>
                                <div className="text-white text-center">Confirm</div>
                            </ShortPrimaryButton>
                            <ShortSecondaryButton onClick={onClose}>
                                <div className="text-violet-950 text-center">Cancel</div>
                            </ShortSecondaryButton>
                        </div>
                    </>}
                    {inviteSent && 
                    <>
                        <div className="text-center text-white text-lg">Invitation Sent</div>
                        <div className="flex justify-center mt-4">
                            <LongPrimaryButton onClick={onClose}>
                                <div className="text-white text-center">close</div>
                            </LongPrimaryButton>
                        </div>
                    </>}
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root>
    );
};

export default InviteContactDrawer;