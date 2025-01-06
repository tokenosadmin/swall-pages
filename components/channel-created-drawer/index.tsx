import { Drawer } from "vaul";
import CreatedChannelsList from "../created-channels-list";
import { IoIosCloseCircle } from "react-icons/io";


const ChannelCreaatedDrawer = ({createdOpen, onCreatedOpenChange, myAddress}: 
    {createdOpen: boolean, onCreatedOpenChange: (open: boolean) => void, myAddress: string}) => {

    return (
    <Drawer.Root dismissible={false} open={createdOpen}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-white" />
            <Drawer.Content className="bg-white h-[100%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default">Channel Created</Drawer.Title>
                {/* <button onClick={() => onCreatedOpenChange(false)} className="bg-sky rounded-xl">
                    <span className="font-bold text-white px-10">Close</span>
                </button> */}
                <div className="flex justify-end px-2">
                    <button onClick={() => onCreatedOpenChange(false)}>
                        <IoIosCloseCircle className="w-8 h-8 text-sky"/>
                    </button>
                </div>
                <div className="text-violet-950 text-base font-bold font-default">Channels Owned</div>
                <CreatedChannelsList myAddress={myAddress} />
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default ChannelCreaatedDrawer   