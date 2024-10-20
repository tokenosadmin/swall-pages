
import React, { Fragment, useState } from 'react'
import { Dialog, Menu, Transition } from '@headlessui/react'
import { useRouter } from 'next/navigation'

interface Item {
    id: number,
    name: string,
    href: string,
    icon: React.JSX.Element,
}

import {
    HomeIcon,
    UserIcon,
    XMarkIcon,
    WalletIcon,
    MagnifyingGlassIcon,
    PlusCircleIcon,
    ChatBubbleLeftIcon,
    UserGroupIcon,
    UserCircleIcon,
    Cog6ToothIcon,
    TvIcon
} from '@heroicons/react/24/outline'
const navigation = [
    { id: 1, name: 'Chats', href: '/chats', icon: ChatBubbleLeftIcon },
    { id: 2, name: 'Channels', href: '/channel/mychannels', icon: TvIcon },
    { id: 3, name: 'Contacts', href: '/contacts/list', icon: UserGroupIcon },
    { id: 4, name: 'Profile', href: '/profile/details', icon: UserCircleIcon },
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
        <nav className="flex flex-1 w-full fixed bottom-0 left-0 right-0 bg-gray-50 shadow-xl z-50">
        <ul role="list" className="flex flex-1 justify-evenly w-full bg-gray-100 py-2">
            {navigation.map((item , index) => (
                <li key={index} onClick={() => handleSelect(index)} className='bg-gray-100 font-default'>
                    <button
                        className={classNames(
                        selectedItem == index ? 'text-purpple' : 'hover:text-sky-400 hover:bg-gray-50 text-sky',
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
                                selectedItem === index ? 'text-sky-400' : 'text-gray-600 group-hover:text-sky-400',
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