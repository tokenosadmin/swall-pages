import { BellIcon, WalletIcon } from "@heroicons/react/24/outline";
import { AiOutlineGlobal } from "react-icons/ai";
import { IoLockClosedOutline, IoFlagOutline, IoCubeOutline, 
    IoHelpCircleOutline, IoLogOutOutline, IoDocumentTextOutline } from "react-icons/io5";
import * as Dialog from '@radix-ui/react-dialog';
import { getProfileKV } from "client";
import { getMultisigKV } from "client/multisig";
import Loading from "components/loading";
import BottomNav from "components/nav/BottomNav";
import { PROFILE_DETAILS_ROUTE, SETTINGS_PRIVACY_ROUTE, SETTINGS_RELAY_ROUTE, WALLET_HOME_ROUTE } from "const";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { LuChevronRight } from "react-icons/lu";


export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const [isOpen, setIsOpen] = useState(false);
    const router = useRouter()
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [profile, setProfile] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        
        const getData = async () => {
            if (user && user.wallet) {
                let myAddress = await getMultisigKV(user.wallet)
                let profile = await getProfileKV(myAddress)
                if (profile) {
                    setProfile(profile)
                }
            }
            console.log(profile)
            setLoading(false)
        }
        getData()
    }, [user])

    const logout = async () => {
        // setKeys(undefined)
        // setCKB(undefined)
        // setNostr(undefined)
        router.push('/api/authzk/logout')
    }

    if (loading) {
        return <Loading text="Loading..." />
    }
    
    return (
        <div className="pb-20">
            <div className="text-center text-sky text-lg font-bold font-default leading-snug mt-2">Settings</div>
            <div onClick={() => window.location.replace(`${PROFILE_DETAILS_ROUTE}/${profile?.multisig_address}`)} 
                className="flex items-center justify-between bg-yellow p-2 mt-4">
                <div className="flex gap-x-4 items-center"> 
                    <div className="w-12 h-12 rounded-full border border-white bg-zinc-200">
                        <img src={profile?.avatar} alt="profile" className="w-full h-full rounded-full" />
                    </div>
                    <div className="flex flex-col">
                        <div className="text-violet-950 text-base font-bold font-['Roboto'] leading-tight">
                            {profile?.full_name}
                        </div>
                        <div className="text-violet-950 text-sm font-normal font-default leading-tight">
                            {profile?.status || 'No status'}
                        </div>
                    </div>
                </div>
                <div className="w-8 h-8 text-violet-950 flex items-center justify-center"><LuChevronRight/></div>  
            </div>
            <div className="flex flex-col gap-y-3 px-4 mt-2">
                <div onClick={() => window.location.replace(`${WALLET_HOME_ROUTE}/${profile?.multisig_address}`)} className="group shadow-md flex p-2 gap-x-4 hover:bg-sky">
                    <WalletIcon className="h-6 w-6 text-sky group-hover:text-white"/>
                    <div className="text-sky text-base font-bold font-default group-hover:text-white">Wallet</div>
                </div>
                {/* <div className="group shadow-lg flex p-2 gap-x-4 hover:bg-sky">
                    <BellIcon className="h-6 w-6 text-sky group-hover:text-white"/>
                    <div className="text-sky text-base font-bold font-default group-hover:text-white">Notifications</div>
                </div> */}
                <div onClick={() => router.replace(`${SETTINGS_RELAY_ROUTE}/${profile?.multisig_address}`)} className="group shadow-md flex p-2 gap-x-4 hover:bg-sky">
                    <AiOutlineGlobal className="h-6 w-6 text-sky group-hover:text-white"/>
                    <div className="text-sky text-base font-bold font-default group-hover:text-white">Network</div>
                </div>
                <div onClick={() => router.replace(`${SETTINGS_PRIVACY_ROUTE}/${profile?.multisig_address}`)} className="group shadow-md flex p-2 gap-x-4 hover:bg-sky">
                    <IoLockClosedOutline className="h-6 w-6 text-sky group-hover:text-white"/>
                    <div className="text-sky text-base font-bold font-default group-hover:text-white">Privacy & Security</div>
                </div>
                {/* <div className="group shadow-md flex p-2 gap-x-4 hover:bg-sky">
                    <BellIcon className="h-6 w-6 text-sky group-hover:text-white"/>
                    <div className="text-sky text-base font-bold font-default group-hover:text-white">Dark Mode</div>
                </div> */}
                {/* <div className="group shadow-md flex p-2 gap-x-4 hover:bg-sky">
                    <IoFlagOutline className="h-6 w-6 text-sky group-hover:text-white"/>
                    <div className="text-sky text-base font-bold font-default group-hover:text-white">Report</div>
                </div> */}
                <div className="group shadow-md flex p-2 gap-x-4 hover:bg-sky">
                    <IoCubeOutline className="h-6 w-6 text-sky group-hover:text-white"/>
                    <div className="text-sky text-base font-bold font-default group-hover:text-white">About App</div>
                </div>
                <div className="group shadow-md flex p-2 gap-x-4 hover:bg-sky">
                    <IoHelpCircleOutline className="h-6 w-6 text-sky group-hover:text-white"/>
                    <div className="text-sky text-base font-bold font-default group-hover:text-white">Help Center</div>
                </div>
                <div className="group shadow-md flex p-2 gap-x-4 hover:bg-sky">
                    <IoDocumentTextOutline className="h-6 w-6 text-sky group-hover:text-white"/>
                    <div className="text-sky text-base font-bold font-default group-hover:text-white"> <a className="" href="https://www.swall.xyz/terms-of-use" target="_blank" rel="noopener noreferrer">Terms of Use</a></div>
                </div>
                <Dialog.Root open={isOpen} onOpenChange={setIsOpen} >
                    <Dialog.Trigger asChild className="">
                        <div className="group shadow-md flex p-2 gap-x-4 hover:bg-sky">
                            <IoLogOutOutline className="h-6 w-6 text-sky group-hover:text-white"/>
                            <div className="text-sky text-base font-bold font-default group-hover:text-white">Logout</div>
                        </div>
                    </Dialog.Trigger>
                    <Dialog.Portal>
                        <Dialog.Overlay className="bg-gray-100 data-[state=open]:animate-overlayShow fixed inset-0" />
                        <Dialog.Content onPointerDownOutside={(event) => event.preventDefault()} className='bg-purpple rounded-2xl data-[state=open]:animate-contentShow fixed right-[20%] left-[20%] top-[30%]'>
                            <Dialog.Title className="text-center text-white text-lg font-semibold font-default pt-2">
                                Logout
                            </Dialog.Title>
                            <Dialog.Description className="text-white text-sm font-normal font-default px-4 py-2">
                                Ready to take a break? Logging out will send you back to the login screen. See you soon! 
                            </Dialog.Description>
                            <div className="grid grid-cols-2 mt-2 border border-t border-white">
                                <div onClick={logout} className="flex justify-center">
                                    <div className="py-2">
                                        <button className="text-white text-base font-bold font-default foucus:outline-none">Confirm</button>
                                    </div>
                                </div>
                                <div className="border-l border-white py-2" onClick={() => setIsOpen(false)} >
                                    <div className="flex justify-center">
                                        <button className="text-white text-base font-bold font-default">Cancel</button>
                                    </div>
                                </div>
                            </div>
                        </Dialog.Content>
                    </Dialog.Portal>
                </Dialog.Root>
            </div>
            <BottomNav index={4} user={null}/>
        </div>
    )
})
