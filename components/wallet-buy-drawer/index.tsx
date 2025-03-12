import { Drawer } from "vaul";
import QRCode from "react-qr-code";
import * as Toast from '@radix-ui/react-toast';
import { useState } from "react";
import { FiShoppingCart } from "react-icons/fi";
import { ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";

const WalletBuyDrawer = ({isOpen, onCancel, multisigAddress} 
    : {isOpen: boolean, onCancel: any, multisigAddress: string}) => {
    const [ckbCopy, setCkbCopy] = useState(false)

    const handleAddressCopyClick = () => {
        navigator.clipboard.writeText(multisigAddress) // Write text to clipboard
          .then(() => {
            //console.log("Text copied to clipboard:", address);
            setCkbCopy(true);
          })
          .catch(err => {
            console.error("Failed to copy text: ", err);
            setCkbCopy(false)
            // alert("Failed to copy text. Please try again.");
          });
    };

    const openExternalBrowser = (url: string) => {
        const intentUrl = `intent:${url}#Intent;action=android.intent.action.VIEW;end`;
        window.location.href = intentUrl;
    }
    
    return (
        <Drawer.Root open={isOpen} dismissible={false}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Title className="text-white">Buy Tokens</Drawer.Title>
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[80%] fixed bottom-0 left-0 right-0">
                <div className="text-white text-xl font-bold font-default p-5">Buy Tokens</div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">To securely purchase tokens through Transak.com, please follow the steps:</div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">1. Copy and paste your wallet address into the field on Transak.com, ensuring it’s correct.</div>
                <div className="px-5">
                    <div className="bg-white rounded-xl shadow-md py-2 mt-2 px-5">
                        <div className="text-violet-950 text-sm font-normal font-default">SUI Wallet Address</div>
                        <div className="flex justify-center items-center gap-x-2">
                            <div className="text-violet-950 text-sm font-normal font-default break-words w-5/6">{multisigAddress}</div>
                            {/* <div className="text-violet-950 text-sm font-normal font-default"><MdContentCopy className="w-5 h-5"/></div> */}
                            <Toast.Provider swipeDirection="up">
                                <div onClick={handleAddressCopyClick} className="text-violet-950 w-5 h-5 flex items-center right-5">
                                    <ClipboardDocumentIcon/>
                                </div>
                                <Toast.Root         
                                    open={ckbCopy}
                                    onOpenChange={setCkbCopy} duration={3000} className='absolute top-0 left-0 flex gap-x-2 items-center shadow-lg bg-sky text-white w-full'>
                                    <Toast.Description className='font-bold px-2 py-6 text-center w-full'>
                                        <div>Address Copied</div>
                                    </Toast.Description>
                                </Toast.Root>
                                <Toast.Viewport />
                            </Toast.Provider>
                        </div>
                    </div>
                </div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">2. Review all details before completing the transaction.</div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">3. Tap “Buy” to start your purchase on Transak.com! For more help, visit our support resources.</div>
                {/* <div className="flex justify-around mt-20">
                    <button onClick={() => window.location.href = 'www.google.com'} className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-14">Buy</span>
                    </button>
                    <button onClick={onCancel} className="border bg-white border-violet-950 py-3 rounded-xl">
                        <span className="font-bold text-violet-950 px-10">Cancel</span>
                    </button>
                </div> */}
                <div className="flex justify-center gap-x-5 mt-20">
                    {/* <ShortPrimaryButton onClick={() => window.open('https://global.transak.com/', '_system', 'noopener,noreferrer')}> */}
                    <ShortPrimaryButton onClick={() => openExternalBrowser('https://global.transak.com/')}>
                        <div className="text-violet-950 text-center">Buy</div>
                    </ShortPrimaryButton>
                    <ShortSecondaryButton onClick={onCancel}>
                        <div className="text-violet-950 text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default WalletBuyDrawer