import { IoMdAdd } from "react-icons/io";
import { Drawer } from "vaul";
import QRCode from "react-qr-code";
import * as Toast from '@radix-ui/react-toast';
import { useState } from "react";
import ShortSecondaryButton from "../ui/short-secondary-button";
import ShortPrimaryButton from "../ui/short-primary-button";

const WalletDepositDrawer = ({isOpen, onOpenChange, onCancel, multisigAddress} 
    : {isOpen: boolean, onOpenChange: any, onCancel: any, multisigAddress: string}) => {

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


    return (
        <Drawer.Root open={isOpen} onOpenChange={onOpenChange} dismissible={false}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Title className="text-white">Deposit Tokens</Drawer.Title>
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[90%] fixed bottom-0 left-0 right-0">
                <div className="text-white text-xl font-bold font-default px-5 py-2">Deposit Tokens</div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">Please use your Wallet Address to make a deposit.</div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">
                    Ensure that the network you are withdrawing is set to SUI Testnet to avoid loss of assets.<a className="underline" href="https://www.swall.xyz/#comp-m7x71jjf" target="_blank" rel="noopener noreferrer">Learn more</a>
                </div>
                <div className="px-5 flex justify-center">
                    <div className="bg-white rounded-xl shadow-md py-2 mt-2 px-5 w-full">
                        {/* <div className="text-violet-950 text-sm font-normal font-default">SUI Wallet Address</div> */}
                        <div className="flex justify-between items-center w-full gap-x-5">
                            <div className="text-violet-950 text-sm font-normal font-default break-words w-full">{multisigAddress}</div>
                            {/* <div className="text-violet-950 text-sm font-normal font-default"><MdContentCopy className="w-5 h-5"/></div> */}
                        </div>
                    </div>
                </div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">
                    Scan the QR code or copy and paste your wallet address into the withdrawal platform to proceed.
                </div>
                <div className="flex justify-center items-center mt-5">
                    <div className="p-5 bg-white rounded-xl">
                        <QRCode value={multisigAddress} size={150}/>
                    </div>
                    {/* <QRCode value={multisigAddress} size={196}/> */}
                </div>
                <div className="flex justify-around mt-5">
                    <Toast.Provider swipeDirection="up">
                        {/* <div onClick={handleAddressCopyClick} className="text-violet-950 w-5 h-5 flex items-center">
                            <ClipboardDocumentIcon/>
                        </div> */}
                        {/* <button onClick={handleAddressCopyClick} className="bg-sky py-3 rounded-xl">
                            <span className="font-bold text-white px-5">Copy Address</span>
                        </button> */}
                        <ShortPrimaryButton onClick={handleAddressCopyClick}>
                            <div className="text-violet-950 text-center">Copy Address</div>
                        </ShortPrimaryButton>
                        <Toast.Root         
                            open={ckbCopy}
                            onOpenChange={setCkbCopy} duration={3000} className='absolute top-0 left-0 flex gap-x-2 justify-center items-center shadow-lg bg-sky text-white w-full'>
                            <Toast.Description className='font-bold px-2 py-6 text-center'>
                                <div>Address Copied</div>
                            </Toast.Description>
                        </Toast.Root>
                        <Toast.Viewport />
                    </Toast.Provider>
                    {/* <button onClick={onCancel} className="border bg-white border-violet-950 py-3 rounded-xl">
                        <span className="font-bold text-violet-950 px-10">Cancel</span>
                    </button> */}
                    <ShortSecondaryButton onClick={onCancel}>
                        <div className="text-violet-950 text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default WalletDepositDrawer