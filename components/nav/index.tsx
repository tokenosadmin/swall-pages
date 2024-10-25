import React from "react";
import { Fragment, useState } from 'react'
import { Dialog, Menu, Transition } from '@headlessui/react'
import {
  XMarkIcon,
  Bars4Icon,
  SignalIcon,
  BellIcon,
  BuildingStorefrontIcon,
  BuildingOffice2Icon,
  UserGroupIcon,
  SquaresPlusIcon,
} from '@heroicons/react/24/outline'
import { ChevronDownIcon, MagnifyingGlassIcon } from '@heroicons/react/20/solid'
import BottomNav from "./BottomNav";
//import UserDropdown from "components/user-drop.tsx";


const navigation = [
    { name: 'Airdrop', href: '/airdrop', icon: SignalIcon },
    { name: 'Notification', href: '/notifications', icon: BellIcon },
    { name: 'Communities', href: '/communities', icon: UserGroupIcon },
    { name: 'Stores', href: '/stores', icon: BuildingStorefrontIcon },
    { name: 'Marketplace', href: '/marketplace', icon: BuildingOffice2Icon },
    { name: 'Apps', href: '/apps', icon: SquaresPlusIcon },
]

  
function classNames(...classes: any[]) {
    return classes.filter(Boolean).join(' ')
}


export default function Nav({children, bottomIndex, leftIndex, user} : {children: React.ReactNode, bottomIndex: number, leftIndex: number, user: any}) {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [selectedItem, setSelectedItem] = useState(leftIndex);

    const handleSelect = (index: number) => {
        //console.log('Item clicked:', index); // Log which item is clicked
        setSelectedItem(index);
    }

    return (
        <div className=''>
            <Transition.Root show={sidebarOpen} as={Fragment}>
                <Dialog as="div" className="relative z-50" onClose={setSidebarOpen}>
                    <Transition.Child
                    as={Fragment}
                    enter="transition-opacity ease-linear duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="transition-opacity ease-linear duration-300"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                    >
                        <div className="fixed inset-0 bg-gray-900/80" />
                    </Transition.Child>

                    <div className="fixed inset-0 flex">
                        <Transition.Child
                            as={Fragment}
                            enter="transition ease-in-out duration-300 transform"
                            enterFrom="-translate-x-full"
                            enterTo="translate-x-0"
                            leave="transition ease-in-out duration-300 transform"
                            leaveFrom="translate-x-0"
                            leaveTo="-translate-x-full"
                        >
                            <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1">
                                <Transition.Child
                                    as={Fragment}
                                    enter="ease-in-out duration-300"
                                    enterFrom="opacity-0"
                                    enterTo="opacity-100"
                                    leave="ease-in-out duration-300"
                                    leaveFrom="opacity-100"
                                    leaveTo="opacity-0"
                                >
                                    <div className="absolute left-full top-0 flex w-16 justify-center pt-5">
                                        <button type="button" className="-m-2.5 p-2.5" onClick={() => setSidebarOpen(false)}>
                                            <span className="sr-only">Close sidebar</span>
                                            <XMarkIcon className="h-6 w-6 text-white" aria-hidden="true" />
                                        </button>
                                    </div>
                                </Transition.Child>
                                {/* Sidebar component, swap this element with another sidebar if you like */}
                                <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white px-6 pb-4">
                                    {/* <div className="flex h-16 items-center">
                                        <Image src="/images/logo_long.png" 
                                        alt="mypost" className="h-16 w-auto" width={25} height={25}/>
                                    </div> */}
                                    <nav className="flex flex-1 flex-col mt-5">
                                        <ul role="list" className="flex flex-1 flex-col gap-y-7">
                                            <li>
                                            <ul role="list" className="-mx-2 space-y-1">
                                                {navigation.map((item, index) => (
                                                <li key={index} onClick={() => handleSelect(index)}>
                                                    <a
                                                    href={item.href}
                                                    className={classNames(
                                                    selectedItem === index
                                                        ? 'bg-gray-50 text-sky-400'
                                                        : 'text-gray-700 hover:text-sky-400 hover:bg-gray-50',
                                                        'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold'
                                                    )}
                                                    >
                                                    <item.icon
                                                        className={classNames(
                                                            selectedItem === index ? 'text-sky-400' : 'text-gray-400 group-hover:text-sky-400',
                                                        'h-6 w-6 shrink-0'
                                                        )}
                                                        aria-hidden="true"
                                                    />
                                                    {item.name}
                                                    </a>
                                                </li>
                                                ))}
                                            </ul>
                                            </li>

                                        </ul>
                                    </nav>
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </Dialog>
            </Transition.Root>
            <div className="sticky top-0 z-40 flex shrink-0 justify-between items-center bg-white px-2 shadow-xl py-2">
                <button type="button" className=" text-gray-700" onClick={() => setSidebarOpen(true)}>
                    <span className="sr-only">Open sidebar</span>
                    <Bars4Icon className="h-6 w-6" aria-hidden="true" />
                </button>
                {/* <UserDropdown user={user}/> */}
            </div>
            <div className="mb-14">
                {children}
            </div>
            
            <BottomNav index={bottomIndex} user={user}/>
        </div>
    )
}