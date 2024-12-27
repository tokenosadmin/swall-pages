
import React, { Fragment, useState } from 'react'
import { Dialog, Menu, Transition } from '@headlessui/react'
import { useRouter } from 'next/navigation'
import { LuTv } from "react-icons/lu";


interface Item {
    id: number,
    name: string,
    href: string,
    icon: React.JSX.Element,
}

import {
    ChatBubbleLeftIcon,
    UserGroupIcon,
    Cog6ToothIcon,
    TvIcon,
    BuildingStorefrontIcon
} from '@heroicons/react/24/outline'
import { CAMPAIGN_EXPLORE_ROUTE, CAMPAIGN_MARKETPLACE_ROUTE, CHANNEL_OVERVIEW_ROUTE, CHAT_MY_ROUTE, CONTACT_MY_ROUTE } from 'const'
const navigation = [
    { id: 1, name: 'Contacts', href: `${CONTACT_MY_ROUTE}`, icon: UserGroupIcon },
    { id: 2, name: 'Chats', href: `${CHAT_MY_ROUTE}`, icon: ChatBubbleLeftIcon },
    { id: 3, name: 'Channels', href: `${CHANNEL_OVERVIEW_ROUTE}`, icon: TvIcon },
    { id: 4, name: 'Marketplace', href: `${CAMPAIGN_MARKETPLACE_ROUTE}`, icon: BuildingStorefrontIcon },
    { id: 5, name: 'More', href: '/settings', icon: Cog6ToothIcon },
]

function classNames(...classes: any[]) {
    return classes.filter(Boolean).join(' ')
}

export default function BottomNav(props: {index: number, user: any}) {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [selectedItem, setSelectedItem] = useState(props.index);
    const router = useRouter() 
    const handleSelect = (index: number) => {
        //console.log('Item clicked:', index); // Log which item is clicked
        setSelectedItem(index);
    }

 
    return (
        <nav className="flex flex-1 w-full fixed bottom-0 left-0 right-0 bg-white/80 shadow-xl z-50">
        <ul role="list" className="flex flex-1 justify-evenly w-full bg-gray-100 py-2">
            {navigation.map((item , index) => (
                <li key={index} onClick={() => handleSelect(index)} className='bg-gray-100 font-default'>
                    <button
                        className={classNames(
                        selectedItem == index ? 'text-purpple' : 'hover:text-zinc-700 text-zinc-400',
                        'group flex flex-col items-center bg-gray-100 gap-x-3 rounded-md text-sm leading-6 font-semibold'
                        )}
                        onClick={() => {
                            // console.log(item.id)
                            // if (item.id === 5) {
                            //     item.href = `/profile/${props.user.wallet}`
                            // }
                            router.push(item.href)
                        }}
                    >
                        <div>
                            <item.icon
                                className={classNames(
                                selectedItem === index ? 'text-violet-950' : 'text-zinc-500 group-hover:text-zinc-700',
                                'h-6 w-6 shrink-0'
                                )}
                                aria-hidden="true"
                            />
                        </div>
                        <div className='text-sm'>
                            {item.name}
                        </div>
                    
                    </button>
                </li>
            ))}
        </ul>
    </nav>
    )
}