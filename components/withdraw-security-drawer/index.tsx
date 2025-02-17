import { FaTriangleExclamation } from "react-icons/fa6";
import { Drawer } from "vaul";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";


export default function WithdrawSecurityDrawer({isOpen, onClose, onConfirm}: {isOpen: boolean, onClose: () => void, onConfirm: () => void}) {



    return (
        <Drawer.Root open={isOpen} onOpenChange={onClose} dismissible={false}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Title className="text-white">Withdraw Tokens</Drawer.Title>
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[90%] fixed bottom-0 left-0 right-0">
                <div className="text-white text-xl font-bold font-default px-5 py-2">Withdraw Tokens</div>
                <div className="text-white text-sm font-bold font-default px-5 mt-2 flex items-center gap-x-2">
                    <FaTriangleExclamation />
                    Do you trust this wallet address?
                </div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">
                    Before proceeding, it is crucial to ensure that you trust the wallet address you are about to send your assets to. 
                </div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">
                    To protect yourself from scams and other fraudulent activities, avoid withdrawing funds to:
                </div>
                <ul className="px-5 mt-2 list-disc list-inside">
                    <li className=" text-white text-sm font-normal font-default mt-2 break-words">
                        <span className="font-bold">Platforms Promising Unrealistically High Returns:</span>
                        Be cautious of offers that seem too good to be true, as they often are.
                    </li>
                    <li className=" text-white text-sm font-normal font-default mt-2 break-words">
                        <span className="font-bold">Unknown Individuals:</span> Do not send assets to people you don’t know well or haven’t thoroughly vetted.
                    </li>
                    <li className=" text-white text-sm font-normal font-default mt-2 break-words">
                        <span className="font-bold">Unverified Sources:</span> Only proceed with withdrawals to sources where you have complete confidence in their legitimacy and security.
                    </li>
                </ul>
                <div className=" text-white text-sm font-normal font-default mt-2 break-words px-5">
                    By confirming this withdrawal, you acknowledge and accept the risks involved, taking full responsibility for the transfer. Please be aware that once initiated, withdrawals are irreversible, and Swall.xyz cannot be held liable for any assets once they leave the Swall.xyz App. <a className="underline" href="https://swall.xyz/terms">Learn more</a>
                </div>
                {/* <div className="flex justify-around mt-5">
                    <button onClick={onConfirm} className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Confirm</span>
                    </button>
                    <button onClick={onClose} className="border bg-white border-violet-950 py-3 rounded-xl">
                        <span className="font-bold text-violet-950 px-10">Cancel</span>
                    </button>
                </div> */}
                <div className="flex justify-center mt-5 gap-x-4">
                    <ShortPrimaryButton onClick={onConfirm}>
                        <div className="text-white text-center">Confirm</div>
                    </ShortPrimaryButton>
                    <ShortSecondaryButton onClick={onClose}>
                        <div className="text-violet-950 text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}   