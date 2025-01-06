import { MinusCircleIcon } from "@heroicons/react/24/outline";
import { fetchPost } from "client";
import { RECOVERY_EMAIL1_REMOVE_KV_API_ROUTE } from "const";
import { Drawer } from "vaul";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";


const UnfollowDrawer = ({unfollowOpen, onUnfollowOpenChange, onUnfollowConfirm}: 
    {unfollowOpen: boolean, onUnfollowOpenChange: (open: boolean) => void, onUnfollowConfirm: () => void}) => {



    return (
        <Drawer.Root dismissible={false} open={unfollowOpen}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default p-5">Unfollow Creator</Drawer.Title>
                <div className="text-white text-base font-semibold font-default px-5 mt-2">Are you sure you want to unfollow this creator?</div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2">By unfollowing this creator, you will no longer receive updates on their content and activities.</div>
                <div className="flex justify-center items-center gap-x-4 mt-20">
                    <ShortPrimaryButton onClick={onUnfollowConfirm}>
                        <div className=" text-white text-center">Confirm</div>
                    </ShortPrimaryButton>
                    <ShortSecondaryButton onClick={() => onUnfollowOpenChange(false)}>
                        <div className=" text-violet-950 text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default UnfollowDrawer   