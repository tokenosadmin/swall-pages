import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { MagnifyingGlassIcon, PlusCircleIcon, ArrowLeftIcon } from "@heroicons/react/24/outline"
import { useRouter } from "next/router"
import MyChannels from "components/my-channels"
import BottomNav from "components/nav/BottomNav"



export default withZkLoginSessionRequired( ({session} : {session: any}) => {
    const router = useRouter()

    return (
        <>
            <div className="bg-purpple w-screen h-auto">
                <div className="flex justify-between items-center px-2 py-2">
                    <div onClick={() => router.push('/channel/overview')} className="text-white text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                    <div className="text-white text-lg font-bold font-default leading-snug">My Channels</div>
                    <div className="flex gap-x-2">
                        <MagnifyingGlassIcon className="w-6 h-6 text-white"/>
                        <PlusCircleIcon onClick={() => router.push('/channel/create')} className="w-6 h-6 text-white"/>  
                    </div>
                </div>
                <div className="px-2 w-screen">
                    <button onClick={() => router.push('/channel/explore')} className="bg-sky py-2 w-full rounded-xl mt-5 mb-2 text-white text-base font-bold font-default">Explore Channels</button>
                </div>
            </div>
            <div className="pb-20">
                <MyChannels/>
            </div>
            <BottomNav index={1} user={null}/>
        </>
    )
})