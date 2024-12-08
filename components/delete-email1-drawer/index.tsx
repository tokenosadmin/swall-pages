import { MinusCircleIcon } from "@heroicons/react/24/outline";
import { fetchPost } from "client";
import { RECOVERY_EMAIL1_REMOVE_KV_API_ROUTE } from "const";
import { Drawer } from "vaul";


const DeleteEmail1Drawer = ({email1DeleteOpen, onEmail1DeleteOpenChange, onEmail1Change}: 
    {email1DeleteOpen: boolean, onEmail1DeleteOpenChange: (open: boolean) => void, onEmail1Change: (email1: any) => void}) => {

    const handleDeleteEmail1 = async () => {
        const storedEmail1: any = window.sessionStorage.getItem('email1');
        if (storedEmail1) {
            window.sessionStorage.removeItem('email1');
            let result = await fetchPost(RECOVERY_EMAIL1_REMOVE_KV_API_ROUTE, {})
            console.log('result', JSON.stringify(result))
            onEmail1Change(null)
        }
        onEmail1DeleteOpenChange(false)
    }


    return (
        <Drawer.Root dismissible={false} open={email1DeleteOpen}>
        {/* <Drawer.Trigger className="w-full">
        <div className="flex justify-between items-center w-full">
            <div onClick={() => setEmail1Delete(true)} className="flex justify-between items-center w-full">
                <div className="text-violet-950 text-base font-normal font-default">{email1.email}</div>
                <div className="w-9 h-9 bg-sky rounded-full flex items-center justify-center">
                    <MinusCircleIcon className="w-6 h-6 text-white"/>
                </div> 
            </div>
        </div>
        </Drawer.Trigger> */}
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Title className="text-white">Payment</Drawer.Title>
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                <div className="text-white text-xl font-bold font-default p-5">Delete Recovery Email</div>
                <div className="text-white text-base font-semibold font-default px-5 mt-2">Are you sure you want to delete this recovery email?</div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2">Deleting this email will remove it from your security setup. To keep your multi-signature protection active, you’ll need to add a new recovery email after the deletion.</div>
                <div className="flex justify-around mt-20">
                    <button onClick={handleDeleteEmail1} className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Confirm</span>
                    </button>
                    <button onClick={() => onEmail1DeleteOpenChange(false)} className="bg-white py-3 rounded-xl">
                        <span className="font-bold text-purpple px-10">Cancel</span>
                    </button>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default DeleteEmail1Drawer   