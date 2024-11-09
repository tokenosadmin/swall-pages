

export default function ChatListDetails ({channel}: {channel: any}) {

    return (
        // <div className="flex px-2 gap-x-2 my-2 border-b-2 border-sky">
        //     <div className="w-12 h-12 bg-yellow rounded-full"></div>
        //     <div className="w-full pb-2">
        //         <div className="flex justify-between">
        //             <div className="text-base font-bold font-default">RWSwallet88</div>
        //             <div className="bg-purpple w-5 h-5 rounded-full"></div>
        //         </div>
        //         <div className="flex justify-between gap-x-4">
        //             <div>
        //                 <span className="font-bold text-xs text-purpple font-default pr-1">88</span>
        //                 <span className="font-normal text-xs text-purpple font-default">channels</span>
        //             </div>
        //             <div>
        //                 <span className="font-bold text-xs text-purpple font-default pr-1">1,802,888</span>
        //                 <span className="font-normal text-xs text-purpple font-default">members</span>
        //             </div>
        //             <div>
        //                 <span className="font-bold text-xs text-purpple font-default pr-1">82,888</span>
        //                 <span className="font-normal text-xs text-purpple font-default">licenses</span>
        //             </div>
        //         </div>
        //     </div>
        // </div>
        <div className="flex justify-between p-2 gap-x-2 my-2 border-b border-sky">
            <div className="flex gap-x-2">
                <div className="w-20 h-12 bg-purpple rounded-xl">
                    <img/>
                </div>
                <div>
                    <div className="text-violet-950 text-base font-bold font-['Roboto']">{channel.name}</div>
                    <div>Have a blast</div>
                </div>
            </div>
            <div>
                <div>12:00 01/08</div>
                <div className="bg-yellow rounded-lg text-center">12,888</div>
            </div>
        </div>
    )
}