import { Drawer } from "vaul";
import ShortSecondaryButton from "../ui/short-secondary-button";
import ShortPrimaryButton from "../ui/short-primary-button";


const ContactAcceptDrawer = ({acceptOpen, onAcceptOpenChange, onAcceptConfirm}: 
    {acceptOpen: boolean, onAcceptOpenChange: (open: boolean) => void, onAcceptConfirm: () => void}) => {

    return (
    <Drawer.Root dismissible={false} open={acceptOpen}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default p-5">Accept Follow Request</Drawer.Title>
                {/* <div className="text-white text-base font-semibold font-default px-5 mt-2">Are you sure you want to follow this contact?</div> */}
                <div className="text-white text-sm font-normal font-default px-5 mt-2">By accepting this follow request, you allow the user to stay updated with your activities and engage with your content.</div>
                <div className="flex justify-center gap-x-4 mt-20">
                    {/* <button onClick={onFollowConfirm} className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Confirm</span>
                    </button> */}
                    <ShortPrimaryButton onClick={onAcceptConfirm}>
                        <div className="text-white text-center">Confirm</div>
                    </ShortPrimaryButton>
                    <ShortSecondaryButton onClick={() => onAcceptOpenChange(false)}>  
                        <div className="text-violet-950 text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default ContactAcceptDrawer   