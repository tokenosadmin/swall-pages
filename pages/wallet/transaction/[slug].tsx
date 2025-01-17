import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { FaArrowRight, FaArrowLeft } from "react-icons/fa";
import BottomNav from "~/components/nav/BottomNav";



export default withZkLoginSessionRequired( ({session, multisigAddress, nostr, defaultIndex} 
    : {session: any, multisigAddress: string, nostr: any, defaultIndex: number}) => {

        return (
            <div className="w-screen h-auto">
                <div className="bg-yellow h-auto">
                    <div className="flex justify-between items-center p-2">
                        <div className="text-violet-950 h-8 w-8 flex items-center justify-center">
                            <FaArrowLeft />
                        </div>
                        <div className="text-violet-950 text-base font-bold font-default leading-snug">
                            Wallet
                        </div>
                        <div></div>
                    </div>
                    <div className="flex flex-col">
                        <div className="text-violet-950 text-base font-bold font-default leading-snug px-2">Transaction Details</div>
                        <div className="text-violet-950 text-4xl font-extrabold font-default mt-4 px-2">$1,288,888<span className="text-violet-950 text-base font-black font-default">.88 (USD)</span></div>
                        <div className="flex flex-col items-center mt-2">
                            <div className='bg-sky rounded-full w-9 h-9 flex items-center justify-center'>    
                                <FaArrowRight className="w-6 h-6 text-white"/>
                            </div>
                            <div className='text-sky text-sm font-normal font-default'>Explorer</div>
                         </div>
                    </div>
                </div>
                <div className='text-purpple text-sm font-semibold font-default mt-2 px-2'>Summary</div>
                <div className="px-2 pb-20">
                    <div className="px-5 py-3 border-b">
                        <div className="text-sm font-default font-bold text-sky">Transaction Block</div>
                        <div className="text-base font-normal font-default text-violet-950">0xb8fa6883fcd31626a4bd2d424a7b7...</div>
                    </div>
                    <div className="px-5 py-3 border-b">
                        <div className="text-sm font-default font-bold text-sky">Checkpoint Sequence No.</div>
                        <div className="text-base font-normal font-default text-violet-950">852,810</div>
                    </div>
                    <div className="px-5 py-3 border-b">
                        <div className="text-sm font-default font-bold text-sky">Sender</div>
                        <div className="text-base font-normal font-default text-violet-950 break-words w-full">0x02a212de6a9dfa3a69e22387acfbafbb1a9e591bd9d636e7895dcfc8de05f331</div>
                    </div>
                    <div className="px-5 py-3 border-b">
                        <div className="text-sm font-default font-bold text-sky">Amount</div>
                        <div className="text-base font-normal font-default text-violet-950">0.000000003 (3 MIST)</div>
                    </div>
                    <div className="px-5 py-3 border-b">
                        <div className="text-sm font-default font-bold text-sky">Total Gas Fee</div>
                        <div className="text-base font-normal font-default text-violet-950">0.006857692 (6,857,692 MIST)</div>
                    </div>
                    <div className="px-5 py-3 border-b">
                        <div className="text-sm font-default font-bold text-sky">Timestamp</div>
                        <div className="text-base font-normal font-default text-violet-950">Oct 22, 2024 02:09:02 +UTC</div>
                    </div>
                    <div className="px-5 py-3 border-b">
                        <div className="text-sm font-default font-bold text-sky">Status</div>
                        <div className="text-base font-normal font-default text-violet-950">Success</div>
                    </div>
                </div>
                <BottomNav index={4} user={null} />
            </div>
        )
})