import { MagnifyingGlassIcon, UsersIcon } from "@heroicons/react/24/outline";
import { ArrowLeftIcon } from "@radix-ui/react-icons";
import BottomNav from "components/nav/BottomNav";

const contacts = [
    {}, {}, {}, {}
]

export default function ContactsList() {

    return (
        <div className="w-screen h-auto">
            <div className="flex justify-between items-center px-2 py-2">
                <div className="text-sky text-sm font-bold font-default leading-snug">
                    {/* <ArrowLeftIcon className="w-6 h-6"/> */}
                </div>
                <div className="text-sky text-lg font-bold font-default leading-snug">My Contacts</div>
                <div className="text-sky text-sm font-bold font-default leading-snug">
                    <UsersIcon className="w-6 h-6"/>
                 </div>
            </div>
            <div className="bg-yellow rounded-3xl mx-5 py-2 my-4">
                <div className="flex gap-x-2 items-end px-4">
                    <MagnifyingGlassIcon className="w-6 h-6"/>
                    <div className="text-base font-normal font-default text-purpple">search</div>
                </div>
            </div>
            <div>
                {contacts.map(c => (
                    <div className="flex px-2 gap-x-2 my-2 border-b-2 border-sky">
                        <div className="w-12 h-12 bg-yellow rounded-full"></div>
                        <div className="w-full pb-2">
                            <div className="flex justify-between">
                                <div className="text-base font-bold font-default">RWSwallet88</div>
                                <div className="bg-purpple w-5 h-5 rounded-full"></div>
                            </div>
                            <div className="flex justify-between gap-x-4">
                                <div>
                                    <span className="font-bold text-xs text-purpple font-default pr-1">88</span>
                                    <span className="font-normal text-xs text-purpple font-default">channels</span>
                                </div>
                                <div>
                                    <span className="font-bold text-xs text-purpple font-default pr-1">1,802,888</span>
                                    <span className="font-normal text-xs text-purpple font-default">members</span>
                                </div>
                                <div>
                                    <span className="font-bold text-xs text-purpple font-default pr-1">82,888</span>
                                    <span className="font-normal text-xs text-purpple font-default">licenses</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <BottomNav index={2} user={null} />
        </div>
    )
}