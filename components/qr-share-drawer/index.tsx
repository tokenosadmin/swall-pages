import { ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import { KeyIcon } from "@heroicons/react/24/outline";
import React, { useEffect, useState } from "react";
import { IoIosLink } from "react-icons/io";
import { Drawer } from "vaul";
import * as Toast from '@radix-ui/react-toast';
import QRCode from "react-qr-code";
import { API_HOST } from "~/lib/api/move";
import { CONTACT_SWALL_DETAILS_ROUTE } from "~/const";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";

export default function QRShareDrawer({QRshareOpen, onQRshareOpenChange, link} 
    : {QRshareOpen: boolean, onQRshareOpenChange: (open: boolean) => void, link: string}) {

    const [linkCopy, setLinkCopy] = useState(false);

    //let link = `${API_HOST}${CONTACT_SWALL_DETAILS_ROUTE}/${myAddress}`


    const handleCancelClick = () => {
        setLinkCopy(false);
        onQRshareOpenChange(false);
    }

    const handleShareClick = async (link: string) => {
        console.log(link);
        let data = {
            title: 'Share Link',
            text: 'Share Link',
            url: link
        }
        try {
            await navigator.share(data);
          }
          catch(e) {
            console.log('share error', e);
          }
        //onShareOpenChange(false);   
    }

    return (
        <div className="relative">
        <Drawer.Root dismissible={false} open={QRshareOpen}>
            <Drawer.Portal >
                <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                <Drawer.Content className="bg-purpple rounded-t-[10px] h-[70%] fixed bottom-0 left-0 right-0 px-5">
                    <Drawer.Title className="text-white text-xl font-bold font-default py-2">Share QR Code</Drawer.Title>
                    <Drawer.Description className="flex flex-col justify-center items-center">
                        <div className="text-white text-sm font-normal font-default">
                            Invite your friends to join the channel, and dive into everything your community has to offer together! 
                        </div>
                        <div className="w-48 h-48 rounded-xl bg-white flex items-center justify-center mt-4">
                            <QRCode value={link} className="p-6 w-72 h-72" />
                        </div>
                        {/* <div className="flex justify-between w-full px-5">
                            <div className="flex items-center gap-x-2 mt-4">
                                <div className="w-3 h-3 text-white"><IoIosLink /></div>
                                <div className="text-white text-xs font-bold font-default">
                                    Link
                                </div>
                            </div>
                            <div className="flex justify-end items-center">
                                <Toast.Provider swipeDirection="up">
                                    <div onClick={handleLinkCopyClick} className="text-white w-5 h-5 flex items-center">
                                        <ClipboardDocumentIcon/>
                                    </div>
                                    <Toast.Root         
                                        open={linkCopy}
                                        onOpenChange={setLinkCopy} duration={3000} className='absolute top-0 left-0 flex gap-x-2 items-center shadow-lg bg-sky text-white w-full'>
                                        <Toast.Description className='font-bold px-2 py-6 text-center w-full'>
                                            <div>Link Copied</div>
                                        </Toast.Description>
                                    </Toast.Root>
                                    <Toast.Viewport />
                                </Toast.Provider>
                            </div>
                        </div>
                        <div className="w-full px-5">
                            <div className="bg-yellow h-auto rounded-2xl flex items-center py-2 justify-center">
                                <span className="text-center text-violet-950 text-xs font-normal font-default leading-3 px-2">{link}</span>
                            </div>
                        </div> */}
                        <div className="flex justify-center mt-4 gap-x-4">
                            <ShortPrimaryButton onClick={() => handleShareClick(link)}>
                                <div className="text-center text-white">Share</div>
                            </ShortPrimaryButton>
                            <ShortSecondaryButton onClick={handleCancelClick}>
                                <div className="text-center text-violet-950">Cancel</div>
                            </ShortSecondaryButton>
                        </div>
                    </Drawer.Description>
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root>
    </div>
    )
}