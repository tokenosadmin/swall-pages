import { Drawer } from "vaul";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";


const JoinDrawer = ({joinOpen, onJoinOpenChange, onJoinConfirm}: 
    {joinOpen: boolean, onJoinOpenChange: (open: boolean) => void, onJoinConfirm: () => void}) => {

    return (
        <Drawer.Root dismissible={false} open={joinOpen}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default p-5">Join Channel</Drawer.Title>
                {/*<div className="text-white text-base font-semibold font-default px-5 mt-2">Are you sure you want to join this channel?</div>*/}
                <div className="text-white text-sm font-normal font-default px-5 mt-2">Become a part of this channel to stay updated, engage with the community, and participate in exciting activities.</div>
                {/* <div className="flex justify-around mt-20">
                    <button onClick={onJoinConfirm} className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Confirm</span>
                    </button>
                    <button onClick={() => onJoinOpenChange(false)} className="bg-white py-3 rounded-xl">
                        <span className="font-bold text-purpple px-10">Cancel</span>
                    </button>
                </div> */}
                <div className="flex justify-center items-center gap-x-4 mt-20">
                    <ShortPrimaryButton onClick={onJoinConfirm}>
                        <div className=" text-white text-center">Confirm</div>
                    </ShortPrimaryButton>
                    <ShortSecondaryButton onClick={() => onJoinOpenChange(false)}>
                        <div className=" text-violet-950 text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default JoinDrawer   