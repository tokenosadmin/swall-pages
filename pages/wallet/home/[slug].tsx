import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import React, { Fragment, useEffect, useState } from "react";
import * as Toast from '@radix-ui/react-toast';
import { ArrowLeftIcon, ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import { IoMdAdd, IoMdRemove } from "react-icons/io";
import { FiShoppingCart } from "react-icons/fi";
import { HiOutlineChartSquareBar } from "react-icons/hi";
import { FaFaucetDrip } from "react-icons/fa6";
import { MdContentCopy } from "react-icons/md";
import { truncateMiddle } from "utils/truncate"
import { useRouter } from "next/router";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { getNostrKV } from "client/nostr";
import axios from "axios";
import { sui } from "lib/api/shinami";
import { LICENSE_GET_BY_DIGEST_API_ROUTE, SUI_MIST, WALLET_WITHDRAW_ROUTE } from "const";
import { fetchPost } from "client";
import { Drawer } from "vaul";
import QRCode from "react-qr-code";
import BottomNav from "components/nav/BottomNav";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import WalletChannelList from "components/wallet-channel-list";
import WalletLicenseList from "components/wallet-license-list";
import { API_HOST } from "lib/api/move";

const tabs = [
    {id: 0, name: 'Tokens'},
    // {id: 2, name: 'Assets', component: <MyAssets/>, url: '/profile/asset'},
    {id: 1, name: 'Channels'},
    {id: 2, name: 'Licenses'}
]

const tokens = [
    {id: 1, avatar: '', name: 'SUI', network: 'SUI Network', fait: '$68,888.88 (USD)', balance:'1,000,888.88 CKB'},
]


export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug, licenseEventId } = context.params as { slug: string, licenseEventId: string };
    // let redirectTo = ''
    // if ( context.query.redirectTo ) {
    //   redirectTo = context.query.redirectTo as string
    //   console.log('in redirect redirectTo ' + redirectTo)
    // }
    let defaultIndex = 0
    if (context.query.activeIndex) {
        defaultIndex = context.query.activeIndex as number
    }
    let multisigAddress = slug
    let licenseId = null
    if (licenseEventId) {
        licenseId = licenseEventId
    }

    return { props: { multisigAddress, defaultIndex: defaultIndex, licenseId: licenseId } };

}

export default withZkLoginSessionRequired( ({session, multisigAddress, defaultIndex, licenseId} 
    : {session: any, multisigAddress: string, defaultIndex: number, licenseId: string}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [activeIndex, setActiveIndex] = useState(defaultIndex);
    const [ckbCopy, setCkbCopy] = useState(false)
    const [error, setError] = useState('')
    const [faucet, setFaucet] = useState('')
    const [faucetDone, setFaucetDone] = useState(false)
    const router = useRouter()
    const [balance, setBalance] = useState(0)
    const [price, setPrice] = useState(0)
    const [depositOpen, setDepositOpen] = useState(false)
    const [withdrawOpen, setWithdrawOpen] = useState(false)
    const [buyOpen, setBuyOpen] = useState(false)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const getData = async () => {
            let API_HOST2 = 'https://api.binance.com'
            axios
                .get(`${API_HOST2}/api/v3/ticker/price`)
                .then((res) => {
                    //console.log(JSON.stringify(res.data))
                    if (res.data && res.data.length > 0) {
                        let pr = res.data.filter((p: any) => p.symbol === 'SUIUSDT')
                        //console.log(pr[0].price)
                        setPrice(pr[0].price)
                    }
                // setPrice(res.data)
                })
                .catch((err) => console.log(err))
            
            let balance = await sui.getBalance({owner: multisigAddress})
            if (balance) {
                console.log('balance', balance.totalBalance)
                setBalance(Number(balance.totalBalance))
            }
        }
        getData()
    }, [balance])


    const handleAddressCopyClick = () => {
        navigator.clipboard.writeText(multisigAddress) // Write text to clipboard
          .then(() => {
            //console.log("Text copied to clipboard:", address);
            setCkbCopy(true);
          })
          .catch(err => {
            console.error("Failed to copy text: ", err);
            setCkbCopy(false)
            // alert("Failed to copy text. Please try again.");
          });
    };

    const getFaucet = async () => {
        setError('')
        const host = 'https://faucet.testnet.sui.io'
        //const recipient = '0xf91da7aa8d2236ef9d1939e92d18dd5af71a188801e01307d84d76768980ad5b'
        //const res = await requestSuiFromFaucetV1({ host, recipient });
       //const balance = await sui.getBalance({ owner : '0xf91da7aa8d2236ef9d1939e92d18dd5af71a188801e01307d84d76768980ad5b'})
        let recipient = multisigAddress
        let res = await fetchPost("/api/faucet", {host, recipient})
        console.log('in test ' + JSON.stringify(res))
        if (res.error) {
            setError(res.error)
        } else {
            let {balance, response} = res
            setBalance(balance.totalBalance)
            setFaucet(response)
            console.log('in test ' + JSON.stringify(balance) + ' ' + JSON.stringify(response))
        }
    }


    return (
    <div className="w-screen h-screen">
        <div className="bg-yellow h-auto">
            <div className="flex justify-between py-1 px-2">
                <div onClick={() => router.push('/settings')} className="text-violet-950 text-sm font-bold font-default leading-snug">
                    <FaArrowLeft className="w-5 h-5"/>
                </div>
                <div className="text-violet-950 text-lg font-bold font-default leading-snug">Wallet</div>
                <div className="text-violet-950 text-sm font-bold font-default leading-snug">
                    <HiOutlineChartSquareBar className="w-8 h-8"/>
                </div>
            </div>
            <div className="flex flex-col">
                <div className="text-violet-950 text-base font-bold font-default leading-snug px-2">My Balance</div>
                <div className="text-violet-950 text-4xl font-black font-default text-center mt-4">${(price * balance / SUI_MIST).toFixed(2)}</div>
                {/* <div className="flex justify-center items-center gap-x-2 mt-2">
                    <div className="text-violet-950 text-xs font-bold font-default text-center">{truncateMiddle(multisigAddress, 18, '.....')}</div>
                    <Toast.Provider swipeDirection="up">
                        <div onClick={handleAddressCopyClick} className="text-violet-950 w-5 h-5 flex items-center">
                            <ClipboardDocumentIcon/>
                        </div>
                        <Toast.Root         
                            open={ckbCopy}
                            onOpenChange={setCkbCopy} duration={3000} className='absolute bottom-10 right-10 flex gap-x-2 items-center shadow-lg bg-sky text-white rounded-xl'>
                            <Toast.Description className='font-bold px-2 py-1 text-center w-32'>
                                <div>Private key</div>
                                <div>Copied!</div>
                            </Toast.Description>
                        </Toast.Root>
                        <Toast.Viewport />
                    </Toast.Provider>
                </div> */}
                {activeIndex === 0 && (<div className="flex justify-around my-4 px-2">
                    <Drawer.Root open={depositOpen} onOpenChange={setDepositOpen} defaultOpen={false} dismissible={false}>
                        <Drawer.Trigger>
                            <div className="flex flex-col items-center">
                                <div className='bg-sky rounded-full w-9 h-9 flex items-center justify-center'>
                                    <IoMdAdd className="w-5 h-5 text-white"/>
                                </div>
                                <div className='text-sky text-sm font-normal font-default'>Deposit</div>
                            </div>
                        </Drawer.Trigger>
                        <Drawer.Portal>
                            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                            <Drawer.Title className="text-white">Deposit Tokens</Drawer.Title>
                            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[90%] fixed bottom-0 left-0 right-0">
                                <div className="text-white text-xl font-bold font-default px-5 py-2">Deposit Tokens</div>
                                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">Please use your Wallet Address to make a deposit.</div>
                                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">
                                    Ensure that the network you are withdrawing is set to SUI Mainnet to avoid loss of assets. <a className="underline">Learn more</a>
                                </div>
                                <div className="px-5 flex justify-center">
                                    <div className="bg-white rounded-xl shadow-md py-2 mt-2 px-5 w-full">
                                        {/* <div className="text-violet-950 text-sm font-normal font-default">SUI Wallet Address</div> */}
                                        <div className="flex justify-between items-center w-full gap-x-5">
                                            <div className="text-violet-950 text-sm font-normal font-default break-words w-full">{multisigAddress}</div>
                                            {/* <div className="text-violet-950 text-xs font-bold font-default text-center">{truncateMiddle(multisigAddress, 20, '.........')}</div> */}
                                            {/* <Toast.Provider swipeDirection="up">
                                                <div onClick={handleAddressCopyClick} className="text-violet-950 w-5 h-5 flex items-center">
                                                    <ClipboardDocumentIcon/>
                                                </div>
                                                <Toast.Root         
                                                    open={ckbCopy}
                                                    onOpenChange={setCkbCopy} duration={3000} className='absolute bottom-20 right-10 flex gap-x-2 items-center shadow-lg bg-sky text-white rounded-xl'>
                                                    <Toast.Description className='font-bold px-2 py-1 text-center w-32'>
                                                        <div>Address Copied</div>
                                                    </Toast.Description>
                                                </Toast.Root>
                                                <Toast.Viewport />
                                            </Toast.Provider> */}
                                            {/* <div className="text-violet-950 text-sm font-normal font-default"><MdContentCopy className="w-5 h-5"/></div> */}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">
                                    Scan the QR code or copy and paste your wallet address into the withdrawal platform to proceed.
                                </div>
                                <div className="flex justify-center items-center mt-5">
                                    <div className="p-5 bg-white rounded-xl">
                                        <QRCode value={multisigAddress} size={150}/>
                                    </div>
                                    {/* <QRCode value={multisigAddress} size={196}/> */}
                                </div>
                                <div className="flex justify-around mt-5">
                                    <Toast.Provider swipeDirection="up">
                                        {/* <div onClick={handleAddressCopyClick} className="text-violet-950 w-5 h-5 flex items-center">
                                            <ClipboardDocumentIcon/>
                                        </div> */}
                                        <button onClick={handleAddressCopyClick} className="bg-sky py-3 rounded-xl">
                                            <span className="font-bold text-white px-5">Copy Address</span>
                                        </button>
                                        <Toast.Root         
                                            open={ckbCopy}
                                            onOpenChange={setCkbCopy} duration={3000} className='absolute top-0 left-0 flex gap-x-2 justify-center items-center shadow-lg bg-sky text-white w-full'>
                                            <Toast.Description className='font-bold px-2 py-6 text-center'>
                                                <div>Address Copied</div>
                                            </Toast.Description>
                                        </Toast.Root>
                                        <Toast.Viewport />
                                    </Toast.Provider>
                                    <button onClick={() => setDepositOpen(false)} className="border bg-white border-violet-950 py-3 rounded-xl">
                                        <span className="font-bold text-violet-950 px-10">Cancel</span>
                                    </button>
                                </div>
                            </Drawer.Content>
                        </Drawer.Portal>
                    </Drawer.Root>
                    <div className="flex flex-col items-center">
                        <div onClick={() => window.location.replace(`${WALLET_WITHDRAW_ROUTE}/${multisigAddress}`)} className='bg-sky rounded-full w-9 h-9 flex items-center justify-center'>
                            <IoMdRemove className="w-5 h-5 text-white"/>
                        </div>
                        <div className='text-sky text-sm font-normal font-default'>Withdraw</div>
                    </div>
                    <Drawer.Root open={buyOpen} onOpenChange={setBuyOpen} defaultOpen={false} dismissible={false}>
                        <Drawer.Trigger>
                            <div className="flex flex-col items-center">
                                <div className='bg-sky rounded-full w-9 h-9 flex items-center justify-center'>
                                    <FiShoppingCart className="w-5 h-5 text-white"/>
                                </div>
                                <div className='text-sky text-sm font-normal font-default'>Buy</div>
                            </div>
                        </Drawer.Trigger>
                        <Drawer.Portal>
                            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                            <Drawer.Title className="text-white">Buy Tokens</Drawer.Title>
                            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[80%] fixed bottom-0 left-0 right-0">
                                <div className="text-white text-xl font-bold font-default p-5">Buy Tokens</div>
                                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">To securely purchase tokens through Transak.com, please follow the steps:</div>
                                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">1. Copy and paste your wallet address into the field on Transak.com, ensuring it’s correct.</div>
                                <div className="px-5">
                                    <div className="bg-white rounded-xl shadow-md py-2 mt-2 px-5">
                                        <div className="text-violet-950 text-sm font-normal font-default">SUI Wallet Address</div>
                                        <div className="flex justify-center items-center gap-x-2">
                                            <div className="text-violet-950 text-sm font-normal font-default break-words w-5/6">{multisigAddress}</div>
                                            {/* <div className="text-violet-950 text-sm font-normal font-default"><MdContentCopy className="w-5 h-5"/></div> */}
                                            <Toast.Provider swipeDirection="up">
                                                <div onClick={handleAddressCopyClick} className="text-violet-950 w-5 h-5 flex items-center right-5">
                                                    <ClipboardDocumentIcon/>
                                                </div>
                                                <Toast.Root         
                                                    open={ckbCopy}
                                                    onOpenChange={setCkbCopy} duration={3000} className='absolute top-0 left-0 flex gap-x-2 items-center shadow-lg bg-sky text-white w-full'>
                                                    <Toast.Description className='font-bold px-2 py-6 text-center w-full'>
                                                        <div>Address Copied</div>
                                                    </Toast.Description>
                                                </Toast.Root>
                                                <Toast.Viewport />
                                            </Toast.Provider>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">2. Review all details before completing the transaction.</div>
                                <div className="text-white text-sm font-normal font-default px-5 mt-2 break-words">3. Tap “Buy” to start your purchase on Transak.com! For more help, visit our support resources.</div>
                                <div className="flex justify-around mt-20">
                                    <button onClick={() => window.location.href = 'www.google.com'} className="bg-sky py-3 rounded-xl">
                                        <span className="font-bold text-white px-14">Buy</span>
                                    </button>
                                    <button onClick={() => setBuyOpen(false)} className="border bg-white border-violet-950 py-3 rounded-xl">
                                        <span className="font-bold text-violet-950 px-10">Cancel</span>
                                    </button>
                                </div>
                            </Drawer.Content>
                        </Drawer.Portal>
                    </Drawer.Root>
                    {/* <Toast.Provider swipeDirection="up">
                        <div className="flex flex-col items-center">
                            <div onClick={getFaucet}  className='bg-sky rounded-full w-12 h-12 flex items-center justify-center'>
                                <FaFaucetDrip className="w-6 h-6 text-white"/>
                            </div>
                            <div className='text-sky text-sm font-normal font-default'>Test Token</div>
                        </div>
                        <Toast.Root         
                            open={faucetDone}
                            onOpenChange={setFaucetDone} duration={3000} className='absolute bottom-10 right-10 flex gap-x-2 items-center shadow-lg bg-sky text-white rounded-xl'>
                            <Toast.Description className='font-bold px-2 py-1 text-center w-32'>
                                <div>Get 1 SUI Test Token Done</div>
                                <div>{JSON.stringify(faucet)}</div>
                            </Toast.Description>
                        </Toast.Root>
                        <Toast.Viewport />
                    </Toast.Provider> */}
                </div>)}
                {activeIndex === 1 && (
                <div className="my-4 w-screen flex justify-center">
                    <div className="flex flex-col items-center">
                        <div className='bg-sky rounded-full w-9 h-9 flex items-center justify-center'>    
                            <FaArrowRight className="w-5 h-5 text-white"/>
                        </div>
                        <div className='text-sky text-sm font-normal font-default'>Add Channel</div>
                    </div>
                </div>)}
                {activeIndex === 2 && (
                    <div className="my-4 w-screen flex justify-center">
                    <div className="flex flex-col items-center">
                        <div className='bg-sky rounded-full w-9 h-9 flex items-center justify-center'>    
                            <FaArrowRight className="w-5 h-5 text-white"/>
                        </div>
                        <div className='text-sky text-sm font-normal font-default'>Sell License</div>
                    </div>
                </div>
                )}
            </div>
        </div>
        {error && (<div className="text-red-500 text-sm font-bold font-default text-center">{error}</div>)}
        { licenseId && (<div className="text-red-500 text-sm font-bold font-default text-center">{licenseId}</div>)}
        <TabGroup defaultIndex={activeIndex}>
            {/* <TabList className='flex flex-1 gap-x-4 mt-4 px-2'>
                {tabs.map((tab) => (
                <Tab as={Fragment} key={tab.id}>
                    {({ selected }) =>                         
                        <button className={ selected ? 'bg-sky text-white text-sm font-bold focus:outline-none px-4 py-2 rounded-md' : 'bg-gray-200 text-zinc-500 text-sm font-bold focus:outline-none px-4 py-2 rounded-md leading-relaxed' }
                            //onClick={() => router.push(`${tab.url}`)}
                            onClick={() => {
                                console.log(tab.id)
                                setActiveIndex(tab.id)
                            }}
                        >
                        {tab.name}
                        </button>
                    }
                </Tab>
                ))}
            </TabList> */}
            <div className="w-full px-5">
                <TabList className='grid grid-cols-3 bg-gray-200 mt-4 w-full rounded-lg'>
                    {tabs.map((tab) => (
                    <Tab as={Fragment} key={tab.id}>
                        {({ selected }) =>                         
                            <button className={ selected ? 'bg-sky text-white text-sm font-bold focus:outline-none px-4 py-1 rounded-lg' 
                                : ' text-zinc-500 text-sm font-bold focus:outline-none px-4 py-1 leading-relaxed' }
                                onClick={() => {
                                    setActiveIndex(tab.id)
                                }}
                            >
                            {tab.name}
                            </button>
                        }
                    </Tab>
                    ))}
                </TabList>
            </div>
            <TabPanels className='pt-2'>
                {tabs.map((tab) => (
                    <TabPanel key={tab.id}>
                        {tab.id == 0 && (
                            <div className="flex flex-col h-auto px-2 overflow-auto">
                                {tokens && tokens.map(t => (
                                    <div key={t.id} className="flex items-center shadow-lg px-2 py-4 justify-between mt-2">
                                        <div className="flex gap-x-2 items-center">
                                            <img src='/images/sui.png' alt={t.name} className="w-9 h-9 rounded-full" />
                                            <div className="text-sm font-bold font-default text-purpple">{t.name}</div>
                                        </div>
                                            <div className="text-sm font-normal font-default text-purpple">{t.network}</div>
                                        <div className="flex flex-col items-center">
                                            <div className="text-sm font-bold font-defaul text-purpple">${(price * balance / SUI_MIST).toFixed(2)}</div>
                                            <div className="text-sm font-normal font-defaul">{balance/SUI_MIST}</div>
                                            </div>
                                    </div>)
                                )}
                            </div>)
                        }
                        {tab.id == 1 && (
                            <div className="px-2">
                                {/* <div className="grid grid-cols-2 gap-4">
                                        {channels && channels.map(t => (
                                            // <div className="w-44 h-auto shadow-lg">
                                            //     <div className="bg-yellow w-44 h-32">

                                            //     </div>
                                            //     <div className="text-base font-semibold font-default text-purpple">{t.name}</div>
                                            //     <div className="text-sm font-normal font-default text-purpple">{t.members} members</div>
                                            //     <div className="text-sm font-normal font-default text-purppl">{t.license} licenses</div>
                                            // </div>
                                            )
                                        )}
                                </div> */}
                                <WalletChannelList multisigAddress={multisigAddress}/>
                            </div>
                        )}
                        {tab.id == 2 && (
                            <div className="px-2">
                                {/* <div className="grid grid-cols-2 gap-4">
                                    {licenses && licenses.map(t => (
                                        <div className="w-44 h-auto shadow-lg">
                                            <div className="bg-yellow w-44 h-32">

                                            </div>
                                            <div className="text-base font-semibold font-default text-purpple">{t.name}</div>
                                            <div className="text-sm font-normal font-default text-purpple">{t.current_price} Current Price</div>
                                            <div className="text-sm font-normal font-default text-purppl">{t.bought_price} Bought Price</div>
                                        </div>)
                                    )}
                                </div> */}
                                <WalletLicenseList multisigAddress={multisigAddress} licenseId={licenseId}/>
                            </div>
                        )}
                    </TabPanel>
                ))}
            </TabPanels>
        </TabGroup>
        <BottomNav index={4} user={null}/>
    </div>
    )
})