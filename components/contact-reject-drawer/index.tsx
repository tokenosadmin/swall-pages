import { Drawer } from "vaul";
import ShortSecondaryButton from "../ui/short-secondary-button";
import ShortPrimaryButton from "../ui/short-primary-button";


const ContactRejectDrawer = ({rejectOpen, onRejectOpenChange, onRejectConfirm}: 
    {rejectOpen: boolean, onRejectOpenChange: (open: boolean) => void, onRejectConfirm: () => void}) => {

    return (
    <Drawer.Root dismissible={false} open={rejectOpen}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default p-5">Reject Follow Request</Drawer.Title>
                {/* <div className="text-white text-base font-semibold font-default px-5 mt-2">Are you sure you want to follow this contact?</div> */}
                <div className="text-white text-sm font-normal font-default px-5 mt-2">By rejecting this follow request, the user will not be able to follow your activities and content.</div>
                <div className="flex justify-center gap-x-4 mt-20">
                    {/* <button onClick={onFollowConfirm} className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Confirm</span>
                    </button> */}
                    <ShortPrimaryButton onClick={onRejectConfirm}>
                        <div className="text-white text-center">Confirm</div>
                    </ShortPrimaryButton>
                    <ShortSecondaryButton onClick={() => onRejectOpenChange(false)}>  
                        <div className="text-violet-950 text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default ContactRejectDrawer   