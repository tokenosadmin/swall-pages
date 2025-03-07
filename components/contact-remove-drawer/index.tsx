import { Drawer } from "vaul";
import ShortSecondaryButton from "../ui/short-secondary-button";
import ShortPrimaryButton from "../ui/short-primary-button";

const ContactRemoveDrawer = ({removeOpen, onRemoveOpenChange, onRemoveConfirm}: 
    {removeOpen: boolean, onRemoveOpenChange: (open: boolean) => void, onRemoveConfirm: () => void}) => {

    return (
    <Drawer.Root dismissible={false} open={removeOpen}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default p-5">Unfollow Contact</Drawer.Title>
                {/* <div className="text-white text-base font-semibold font-default px-5 mt-2">Are you sure you want to remove this contact?</div>*/}
                <div className="text-white text-sm font-normal font-default px-5 mt-2">You will stop receiving updates from this contact. This action can be reversed anytime.</div>
                <div className="flex justify-center gap-x-4 mt-20">
                    <ShortPrimaryButton onClick={onRemoveConfirm}>
                        <div className="text-white text-center">Confirm</div>
                    </ShortPrimaryButton>
                    <ShortSecondaryButton onClick={() => onRemoveOpenChange(false)}>  
                        <div className="text-violet-950 text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default ContactRemoveDrawer   