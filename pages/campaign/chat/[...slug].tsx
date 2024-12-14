import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { IoMdTime } from "react-icons/io";
import { FaArrowRightToBracket } from "react-icons/fa6";


export default withZkLoginSessionRequired( ({post, profile}: {post: any, profile: any}) => {

    return (
        <div key={post?.event_id} className="flex flex-col w-full mt-4">
        <div className="flex justify-between items-end bg-yellow py-2 px-4">
            <div className="flex justify-center items-center">
                <img src="/images/swall.png" width={119} height={76}/>
            </div>
            <div className="flex items-center gap-x-2">
                <IoMdTime className="w-6 h-6"/>
                <div className="text-violet-950 text-sm font-semibold font-default leading-tight">
                    3 days 23:59:59
                </div>
            </div>
        </div>
        <div className="fixed bottom-0 px-2 border-t-4 border-yellow w-full">
            <div className="flex justify-between py-2 border-b-8 border-yellow">
                <div className="text-violet-950 text-base font-normal font-default leading-tight">
                    <div className="text-violet-950 text-base font-bold font-default leading-tight">Unlock more rewards</div>
                    <div className="text-violet-950 text-sm font-normal font-default leading-tight w-72">Access exclusive rewards, connect with the community, and explore latest content!</div>
                </div>
                <div className="flex flex-col items-center">
                    <div className="bg-sky w-10 h-10 rounded-full flex justify-center items-center">
                        <FaArrowRightToBracket className="w-5 h-5 text-white"/>
                    </div>
                    <div className="text-sky text-sm font-normal font-default leading-tight">Join</div>
                </div>
            </div>
        </div>
    </div>
    )
})