import { withZkLoginSessionRequired } from "lib/zklogin/client";




export default withZkLoginSessionRequired( () => {

    return (
        <div className="bg-yellow h-screen w-full">
            <img src='/images/swall.png' className="px-2 py-4 w-1/3"/>
            <div className="flex flex-col items-center justify-center w-full">
                <div>
                    <div className="text-center text-violet-950 text-xs font-normal font-default">
                        Share this invite link with your friends and family to <br/> unlock more rewards.
                    </div>
                    <div className="rounded-3xl w-80 h-44 mt-2 border border-violet-950">
                        <div className="flex items-center justify-center border-b border-violet-950">
                            <img src='/images/swall.png' className="w-1/3 px-2 py-4"/>
                            <div className="text-purpple text-base font-semibold font-default py-3 border-l border-violet-950 px-2">
                                Unleash your creativity, earn $$$+++, and watch the funniest meme channels with SWALL!
                            </div>
                        </div>
                        <div className="flex gap-x-2 items-center justify-center">
                            {/* <img src={avatar} className="w-9 h-9 rounded-full my-2"/> */}
                            <div className="text-purpple text-xs font-normal font-default">Join my channel for exclusive content and <br/>a fun, engaging community!</div>
                        </div>
                    </div>
                </div>
                <div className="w-full px-12 mt-4">
                    <button className="bg-sky text-white px-4 py-2 rounded-lg w-full">
                        <span className="text-base font-extrabold font-default">Generate Link</span>
                    </button>
                </div>
            </div>
        </div>
    )
})