import { withZkLoginSessionRequired } from "lib/zklogin/client";



export default withZkLoginSessionRequired( () => {

    return (
        <div className="bg-yellow h-screen w-full">
            <img src='/images/swall.png' className="px-2 py-4 w-1/3"/>
            <div className="grid grid-rows-2">
                <div className="row-span-1">
                    <div className="text-violet-950 text-4xl font-black font-default flex justify-center items-center">
                        USD 0.47
                    </div>
                    <div className="text-violet-950 text-base font-normal font-default flex justify-center items-center">
                        Approximately 0.235 SUI
                    </div>
                </div>
                <div className="row-span-1">
                    <div className="flex flex-col justify-center items-center">
                        <div className="text-violet-950 text-base font-bold font-default"> 
                            Your reward has been added to your wallet.
                        </div>
                        <div className="text-violet-950 text-base font-bold font-default">
                            You’re all set! 
                        </div>
                    </div>
                    <div className="flex justify-center items-center">
                        <button className="bg-sky text-white px-4 py-2 rounded-lg">Check wallet</button>
                    </div>
                </div>
            </div>
        </div>
    )
})