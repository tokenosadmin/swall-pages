import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { MagnifyingGlassIcon, PlusCircleIcon, ArrowLeftIcon } from "@heroicons/react/24/outline"
import { useRouter } from "next/router"
import MyChannelsList from "components/my-channels-list"
import BottomNav from "components/nav/BottomNav"
import { LuPlus, LuTv } from "react-icons/lu"
import { GetServerSideProps } from "next"
import { CHANNEL_CREATE_ROUTE, CHANNEL_OVERVIEW_ROUTE } from "const"

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    const { slug } = context.params as { slug: string };
    let myAddress = slug
    return { props: { myAddress } };

}

export default withZkLoginSessionRequired( ({ session, myAddress } : {session: any, myAddress: string}) => {
    const router = useRouter()

    return (
        <>
            <div className="bg-white w-screen h-auto">
                <div className="grid grid-cols-3 p-2">
                    <div onClick={() => router.push(`${CHANNEL_OVERVIEW_ROUTE}`)} className="text-sky text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6"/>
                    </div>
                    <div className="flex justify-center">
                        <div className="text-sky text-lg font-bold font-default leading-snug">My Channels</div>
                    </div>
                    <div className="flex justify-end gap-x-2">
                        <MagnifyingGlassIcon className="w-6 h-6 text-sky"/>
                        <LuPlus  onClick={() => window.location.replace(`${CHANNEL_CREATE_ROUTE}`)} className="w-6 h-6 text-sky"/>  
                    </div>
                </div>
                <div className="px-10 w-screen">
                    <button onClick={() => router.push('/channel/explore')} className="bg-sky py-2 w-full rounded-xl my-4 text-white text-base font-bold font-default">
                        <div className="flex justify-center items-center gap-x-2">
                            Explore Channels
                            <LuTv className="w-5 h-5 text-white"/>
                        </div>
                    </button>
                </div>
            </div>
            <div className="pb-20">
                <MyChannelsList myAddress={myAddress}/>
            </div>
            <BottomNav index={2} user={null}/>
        </>
    )
})