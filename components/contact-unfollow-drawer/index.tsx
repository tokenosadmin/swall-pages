import { Drawer } from "vaul";
import ShortSecondaryButton from "../ui/short-secondary-button";
import ShortPrimaryButton from "../ui/short-primary-button";


const ContactUnFollowDrawer = ({unfollowOpen, onUnfollowChange, onUnfollowConfirm}: 
    {unfollowOpen: boolean, onUnfollowChange: (open: boolean) => void, onUnfollowConfirm: () => void}) => {

    return (
    <Drawer.Root dismissible={false} open={unfollowOpen}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default p-5">Unfollow Contact</Drawer.Title>
                {/* <div className="text-white text-base font-semibold font-default px-5 mt-2">Leaving this contact will remove you from their updates and discussions. You can rejoin anytime if needed.</div> */}
                <div className="text-white text-sm font-normal font-default px-5 mt-2">You will no longer receive updates from this contact. This action can be reversed anytime.</div>
                <div className="flex justify-center gap-x-2 mt-20">
                    <ShortPrimaryButton onClick={onUnfollowConfirm}>
                        <div className="text-white text-center">Confirm</div>
                    </ShortPrimaryButton>
                    <ShortSecondaryButton onClick={() => onUnfollowChange(false)}>
                        <div className="text-violet-950 text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default ContactUnFollowDrawer   