import { MinusCircleIcon } from "@heroicons/react/24/outline";
import axios from "axios";
import { fetchPost } from "client";
import { CAMPAIGN_CREATE_ROUTE, RECOVERY_EMAIL1_REMOVE_KV_API_ROUTE } from "const";
import { useRouter } from "next/router";
import { Drawer } from "vaul";


const MarketCreateDrawer = ({createOpen, onCreateChange}: {createOpen: boolean, onCreateChange: (open: boolean) => void}) => {

    const router = useRouter()

    const CAMPAIN_ENABLE = true
    const PRODUCT_ENABLE = ''
    const LOYALTY_ENABLE = ''

    return (
        <Drawer.Root dismissible={false} open={createOpen}>
            <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                <Drawer.Title className="text-white">Recovery</Drawer.Title>
                <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0 px-5">
                    <div className="text-white text-lg font-bold font-default py-5">Create</div> 
                    <div className="flex flex-col gap-y-4 w-full px-5">
                        {CAMPAIN_ENABLE && (
                            <div className="bg-blue-600 rounded-lg justify-center items-center text-center text-white py-2 font-default shadow-md">
                                <button className="font-default font-bold text-base text-white"
                                onClick={() => {
                                    window.location.replace(`${CAMPAIGN_CREATE_ROUTE}`)
                                }}
                                >
                                Create Campaign
                                </button>
                            </div>
                        )}
                        {PRODUCT_ENABLE && (
                            <div className="bg-white rounded-lg justify-start items-center text-center text-slate-800 py-2 shadow-md">
                                <button disabled={true} className="font-default font-bold text-base text-slate-800" 
                                onClick={() => {
                                    //window.location.replace(`${PRODUCT_CREATE_ROUTE}`)
                                }}
                                >
                                Create Product
                                </button>
                            </div>
                        )}
                        {LOYALTY_ENABLE && (
                            <div className="bg-gray-200 rounded-lg justify-start items-center text-center text-slate-800 py-2 shadow-md">
                                <button disabled={true} className="font-default font-bold text-base text-slate-800" 
                                onClick={() => {
                                    //window.location.replace(`${LOYALTY_CREATE_ROUTE}`)
                                }}
                                >
                                Create Loyalty
                                </button>
                            </div>
                        )}
                        <div className="bg-white rounded-lg justify-start items-center text-center text-slate-800 py-2 shadow-md">
                                <button className="font-default font-bold text-base text-slate-800" 
                                onClick={() => {
                                    onCreateChange(false)
                                }}
                                >
                                Cancel
                                </button>
                            </div>
                    </div>
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root> 
    )
}

export default MarketCreateDrawer   