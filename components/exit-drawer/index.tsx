import { Drawer } from "vaul";
import ShortSecondaryButton from "../ui/short-secondary-button";
import ShortPrimaryButton from "../ui/short-primary-button";


const ExitDrawer = ({exitOpen, onExitOpenChange, onExitConfirm}: 
    {exitOpen: boolean, onExitOpenChange: (open: boolean) => void, onExitConfirm: () => void}) => {

    return (
    <Drawer.Root dismissible={false} open={exitOpen}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[50%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default p-5">Exit Channel</Drawer.Title>
                <div className="text-white text-base font-semibold font-default px-5 mt-2">Leaving this channel will remove you from its updates and discussions. You can rejoin anytime if needed.</div>
                {/* <div className="text-white text-sm font-normal font-default px-5 mt-2">By exiting this channel, you will no longer receive updates on this channel.</div> */}
                <div className="flex justify-center items-center gap-x-4 mt-20">
                    <ShortPrimaryButton onClick={onExitConfirm}>
                        <div className=" text-white text-center">Confirm</div>
                    </ShortPrimaryButton>
                    <ShortSecondaryButton onClick={() => onExitOpenChange(false)}>
                        <div className=" text-violet-950 text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default ExitDrawer   