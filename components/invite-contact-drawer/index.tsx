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

    const [text, setText] = useState<string>(`${myProfile.full_name} invites you to join Swall and unlock community value with collective earnings. Drive engagement, fuel unlimited growth, and start earning tradeable digital assets today! 
Join Swall Now: https://app.swall.xyz`)


    return (
        <Drawer.Root dismissible={false} open={isOpen}>
            <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                <Drawer.Title className="text-white">Send Your Invite</Drawer.Title>
                <Drawer.Content className="bg-purpple rounded-t-[10px] h-[80%] fixed bottom-0 left-0 right-0 px-2">
                <div className="text-white text-xl font-bold font-default px-2 py-4">Send Your Invite</div>
                <div className='text-white text-base break-words'>
                Expand your connections! Invite contacts from other networks to join Swall and connect with you directly. Together, you can share, collaborate, and grow your community.
                </div>
                    {!inviteSent && 
                    <>
                        <textarea rows={6} className="w-full border-2 mt-4 border-gray-300 rounded-lg p-2" 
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
                        <div className="w-full border mt-4 border-white rounded-xl p-2 text-white" >
                            {text}
                        </div>
                        <div className="text-yellow text-base mt-2">Your invite has been sent!</div>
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