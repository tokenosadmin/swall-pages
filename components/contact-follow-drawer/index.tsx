import { Drawer } from "vaul";


const ContactFollowDrawer = ({followOpen, onFollowOpenChange, onFollowConfirm}: 
    {followOpen: boolean, onFollowOpenChange: (open: boolean) => void, onFollowConfirm: () => void}) => {

    return (
    <Drawer.Root dismissible={false} open={followOpen}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default p-5">Follow this contact</Drawer.Title>
                <div className="text-white text-base font-semibold font-default px-5 mt-2">Are you sure you want to follow this contact?</div>
                {/* <div className="text-white text-sm font-normal font-default px-5 mt-2">By exiting this channel, you will no longer receive updates on this channel.</div> */}
                <div className="flex justify-around mt-20">
                    <button onClick={onFollowConfirm} className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Confirm</span>
                    </button>
                    <button onClick={() => onFollowOpenChange(false)} className="bg-white py-3 rounded-xl">
                        <span className="font-bold text-purpple px-10">Cancel</span>
                    </button>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default ContactFollowDrawer   