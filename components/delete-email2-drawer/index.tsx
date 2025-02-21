import { MinusCircleIcon } from "@heroicons/react/24/outline";
import { fetchPost } from "client";
import { RECOVERY_EMAIL1_REMOVE_KV_API_ROUTE, RECOVERY_EMAIL2_REMOVE_KV_API_ROUTE } from "const";
import { Drawer } from "vaul";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";


const DeleteEmail2Drawer = ({email2DeleteOpen, onEmail2DeleteOpenChange, onEmail2Change, myAddress}: 
    {email2DeleteOpen: boolean, onEmail2DeleteOpenChange: (open: boolean) => void, 
        onEmail2Change: (email2: any) => void, myAddress: string}) => {

    const handleDeleteEmail2 = async () => {
        const storedEmail2: any = window.sessionStorage.getItem('email2');
        if (storedEmail2) {
            window.sessionStorage.removeItem('email2');
            let result = await fetchPost(RECOVERY_EMAIL2_REMOVE_KV_API_ROUTE, {myAddress: myAddress})
            console.log('result', JSON.stringify(result))
            onEmail2Change(null)
        }
        onEmail2DeleteOpenChange(false)
    }


    return (
        <Drawer.Root dismissible={false} open={email2DeleteOpen}>
        <Drawer.Portal>
            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                <Drawer.Title className="text-white text-xl font-bold font-default p-5">Delete Recovery Email</Drawer.Title>
                <div className="text-white text-base font-semibold font-default px-5 mt-2">Are you sure you want to delete this recovery email?</div>
                <div className="text-white text-sm font-normal font-default px-5 mt-2">Deleting this email will remove it from your security setup. To keep your multi-signature protection active, you’ll need to add a new recovery email after the deletion.</div>
                <div className="flex justify-center gap-x-4 mt-20">
                    <ShortPrimaryButton onClick={handleDeleteEmail2}>
                        <div className="text-white text-center">Confirm</div>
                    </ShortPrimaryButton>
                    <ShortSecondaryButton onClick={() => onEmail2DeleteOpenChange(false)}>
                        <div className="text-purpple text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
            </Drawer.Content>
        </Drawer.Portal>
    </Drawer.Root>
    )
}

export default DeleteEmail2Drawer   