import { Drawer } from "vaul";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";

const FollowDrawer = ({followOpen, onFollowOpenChange, onFollowConfirm}: 
    {followOpen: boolean, onFollowOpenChange: (open: boolean) => void, onFollowConfirm: () => void}) => {

    return (
        <Drawer.Root dismissible={false} open={followOpen}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default p-5">Follow Creator</Drawer.Title>
                <div className="text-white text-base font-semibold font-default px-5 mt-2">Are you sure you want to follow this creator?</div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2">By following this creator, you will receive updates on their content and activities.</div>
                <div className="flex justify-center items-center gap-x-4 mt-20">
                    <ShortPrimaryButton onClick={onFollowConfirm}>
                        <div className=" text-white text-center">Confirm</div>
                    </ShortPrimaryButton>
                    <ShortSecondaryButton onClick={() => onFollowOpenChange(false)}>
                        <div className=" text-violet-950 text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default FollowDrawer   