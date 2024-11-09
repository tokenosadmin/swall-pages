import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import BottomNav from "components/nav/BottomNav";


export default function ContactDetails() {

    return (
        <div className="w-screen h-auto">
            <div className="flex justify-between items-center px-2 py-2">
                <div className="text-sky text-sm font-bold font-default leading-snug">
                    <ArrowLeftIcon className="w-6 h-6"/>
                </div>
                <div className="text-sky text-lg font-bold font-default leading-snug">Contact Details</div>
                <div className="text-sky text-sm font-bold font-default leading-snug">
                    {/* <UsersIcon className="w-6 h-6"/> */}
                 </div>
            </div>
            <div className="grid grid-cols-3">
                <div className="flex items-center justify-end gap-x-2">
                    <div className="w-11 h-11 rounded-full bg-yellow"></div>
                    <div className="w-11 h-11 rounded-full bg-yellow"></div>
                </div>
                <div className="flex justify-center">
                    <div className="w-20 h-20 rounded-full bg-yellow"></div>
                </div>
                <div className="flex items-center">QR</div>
            </div>
            <div className="flex flex-col justify-center items-center">
            <div className="text-center text-white text-xl font-bold font-default">RSWallet</div>
                <div className="text-sky text-xs font-normal font-default">No Status</div>
                <div className="text-sky text-xs font-normal font-default">https://www.mysite.com</div>
                <div className="flex justify-between items-center w-screen px-4">
                    <div className="text-purpple text-xs font-bold font-default">
                        Public key
                    </div>
                    <div className="flex">
                        <div className="text-purpple text-xs font-normal font-default">s</div>
                        <div className="text-purpple text-xs font-normal font-default">c</div>
                    </div>
                </div>
                <div className="w-screen px-3">
                    <div className="bg-sky h-5 rounded-2xl flex items-center ">
                        <span className="text-center text-white text-xs font-normal font-default leading-3 px-2">npub10r8uvpnqldk96rckysq5recuhlll578uvv8ge...</span>
                    </div>
                </div>
                <div className="w-screen px-4">
                    <div className="text-white text-xs font-normal font-default">
                    Your public key allows others on Nostr to find and connect with you. Share it freely wherever you like.
                    </div>
                </div>
            </div>
            <div className="h-auto px-4">
                <div className="text-purpple text-base font-bold font-default">Bio</div>
                <div className="text-sky text-sm font-normal font-default h-24">
                    Passionate seeker of Gnosis, always in pursuit of deeper understanding and knowledge.
                </div>
                <div className="flex justify-between">
                    <div className="text-purpple text-base font-bold font-default">Posts</div>
                    <div className="flex ">
                        <div className="text-sky text-base font-default">View All</div>
                        <div className="text-sky text-base font-default">n</div>
                    </div>
                </div>
                <div className="flex gap-x-2 mt-4">
                    <div className="bg-purpple w-32 h-32">

                    </div>
                    <div className="bg-purpple w-32 h-32">

                    </div>
                    <div className="bg-purpple w-32 h-32">

                    </div>
                </div>
                <div className="flex justify-between mt-4">
                    <div className="text-purpple text-base font-bold font-default">Channels</div>
                    <div className="flex ">
                        <div className="text-sky text-base font-default">View All</div>
                        <div className="text-sky text-base font-default">n</div>
                    </div>
                </div>
                <div className="flex gap-x-2 mt-4">
                    <div className="bg-purpple w-32 h-32">

                    </div>
                    <div className="bg-purpple w-32 h-32">

                    </div>
                    <div className="bg-purpple w-32 h-32">

                    </div>
                </div>
            </div>
        </div>
    )
}