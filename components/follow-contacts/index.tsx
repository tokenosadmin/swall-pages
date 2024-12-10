import { CONTACT_EXPLORE_ROUTE } from "const";
import { MdPersonAddAlt } from "react-icons/md";


export default function FollowContacts() {
    return (
        <div className="mt-5">
            <div className="text-center text-white text-xs font-normal font-default">
                Your friends are here. Follow them now and join the fun!
            </div>
            <div className="border-yellow border-2 rounded-3xl h-auto mt-2">
                <div className="flex items-center">
                    <div className="border-r-2 border-yellow p-2">
                        <div onClick={() => window.location.href = `${CONTACT_EXPLORE_ROUTE}`} className="flex flex-col items-center">
                            <div className="bg-sky w-11 h-11 rounded-full flex items-center justify-center hover:bg-sky/80">
                                <MdPersonAddAlt className="text-white w-6 h-6"/>
                            </div>
                            <div className="text-center text-white text-sm font-normal font-default">Follow Contacts</div>
                        </div>
                    </div>
                    <div className="flex gap-x-2 px-1 items-center">
                        <img className="w-10 h-10 rounded-full ring-2 ring-white" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" alt=""/>
                        <img className="w-10 h-10 rounded-full ring-2 ring-white" src="https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" alt=""></img>
                        <img className="w-10 h-10 rounded-full ring-2 ring-white" src="https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" alt=""></img>
                        {/* <div className="bg-yellow w-10 h-10 rounded-full"></div> */}
                        <div className="bg-yellow w-10 h-8 rounded-lg flex items-center justify-center">
                            <span className="text-sm font-normal font-default leading-tight">200+</span>
                        </div>
                    </div>
                </div>
            </div>
    </div>
    )
}