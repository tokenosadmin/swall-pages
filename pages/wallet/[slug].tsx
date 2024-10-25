import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import React, { Fragment, useEffect, useState } from "react";
import * as Toast from '@radix-ui/react-toast';
import { ArrowLeftIcon, ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import { truncateMiddle } from "utils/truncate"
import { useRouter } from "next/router";
import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { getNostrKV } from "client/nostr";
import axios from "axios";
import { sui } from "lib/api/shinami";
import { SUI_MIST } from "const";
import { fetchPost } from "client";


const tabs = [
    {id: 0, name: 'Tokens'},
    // {id: 2, name: 'Assets', component: <MyAssets/>, url: '/profile/asset'},
    {id: 1, name: 'Channels'},
    {id: 2, name: 'Licenses'}
]

const channels = [
    {id: 1, avatar: '', name: 'Couple Quirks', members: '180,888', license: '888'},
    {id: 2, avatar: '', name: 'Marvel Memes', members: '128,888', license: '688'},
    {id: 3, avatar: '', name: 'Doge Comedy Club', members: '2,888,888', license: '988'},
    {id: 3, avatar: '', name: 'Holy Shiba', members: '1,888,888', license: '788'},
    {id: 3, avatar: '', name: 'Programmer Jokes', members: '880,888', license: '1888'}
]

const tokens = [
    {id: 1, avatar: '', name: 'SUI', network: 'SUI Network', fait: '$68,888.88 (USD)', balance:'1,000,888.88 CKB'},
]

const licenses = [
    {id: 1, avatar: '', name: 'Couple Quirks', current_price: '1,888', bought_price: '1,088'},
    {id: 2, avatar: '', name: 'Marvel Memes', current_price: '988', bought_price: '1,088'},
    {id: 3, avatar: '', name: 'Doge Comedy Club', current_price: '888', bought_price: '1,688'},
    {id: 3, avatar: '', name: 'Holy Shiba', current_price: '2,888', bought_price: '1,088'},
    {id: 3, avatar: '', name: 'Programmer Jokes', current_price: '1,888', bought_price: '1,388'}
]

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    // let redirectTo = ''
    // if ( context.query.redirectTo ) {
    //   redirectTo = context.query.redirectTo as string
    //   console.log('in redirect redirectTo ' + redirectTo)
    // }
    let multisigAddress = slug
    let nostr = await getNostrKV(slug)
    return { props: { multisigAddress, nostr: nostr.nostr } };

}

export default withZkLoginSessionRequired( ({session, multisigAddress, nostr} : {session: any, multisigAddress: string, nostr: any}) => {
    const { user , isLoading } : { user: any, isLoading: boolean } = session;
    const [activeIndex, setActiveIndex] = useState(0);
    const [ckbCopy, setCkbCopy] = useState(false)
    const [error, setError] = useState('')
    const [faucet, setFaucet] = useState('')
    const [faucetDone, setFaucetDone] = useState(false)
    const router = useRouter()
    const [balance, setBalance] = useState(0)
    const [price, setPrice] = useState(0)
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
        <div className="bg-purpple h-auto">
            <div className="flex justify-between py-1 px-2">
                <div onClick={() => router.push('/settings')} className="text-white text-sm font-bold font-default leading-snug">
                    <ArrowLeftIcon className="w-5 h-5"/>
                </div>
                <div className="text-white text-lg font-bold font-default leading-snug">Wallet</div>
                <div className="text-white text-sm font-bold font-default leading-snug">Details</div>
            </div>
            <div className="flex flex-col">
                <div className="text-white text-base font-bold font-default leading-snug">My Balance</div>
                <div className="text-white text-4xl font-black font-default text-center mt-4">${(price * balance / SUI_MIST).toFixed(2)}</div>
                <div className="flex justify-center items-center gap-x-2 mt-2">
                    <div className="text-white text-xs font-bold font-default text-center">{truncateMiddle(multisigAddress, 18, '.....')}</div>
                        <Toast.Provider swipeDirection="up">
                            <div onClick={handleAddressCopyClick} className="text-white w-5 h-5 flex items-center">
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
                    </div>
                {activeIndex === 0 && (<div className="flex justify-evenly gap-x-2 my-4">
                    <button className="bg-sky py-2 px-4 text-white text-base font-bold font-default rounded-lg">
                        Deposit
                    </button>
                    <button className="bg-sky py-2 px-4 text-white text-base font-bold font-default rounded-lg">
                        Withdraw
                    </button>
                    <button className="bg-sky py-2 px-4 text-white text-base font-bold font-default rounded-lg">
                        Buy
                    </button>
                    {/* <button className="bg-sky py-2 px-4 text-white text-base font-bold font-default rounded-lg">
                        Test Token
                    </button> */}
                    <Toast.Provider swipeDirection="up">
                        <button onClick={getFaucet} className="bg-sky py-2 px-4 text-white text-base font-bold font-default rounded-lg">
                            Test Token
                        </button>
                        <Toast.Root         
                            open={faucetDone}
                            onOpenChange={setFaucetDone} duration={3000} className='absolute bottom-10 right-10 flex gap-x-2 items-center shadow-lg bg-sky text-white rounded-xl'>
                            <Toast.Description className='font-bold px-2 py-1 text-center w-32'>
                                <div>Get 1 SUI Test Token Done</div>
                                <div>{JSON.stringify(faucet)}</div>
                            </Toast.Description>
                        </Toast.Root>
                        <Toast.Viewport />
                    </Toast.Provider>
                </div>)}
                {activeIndex === 1 && (<div className="my-4 w-screen flex justify-center">
                    <button className="bg-sky py-2 text-white text-base font-bold font-default rounded-lg px-32">
                        Add Channel
                    </button>
                </div>)}
                {activeIndex === 2 && (<div className="flex justify-evenly gap-x-2 my-4">
                    <button className="bg-sky py-2 text-white text-base font-bold font-default rounded-lg px-32">
                        Sell License
                    </button>
                </div>)}
            </div>
        </div>
        {error && (<div className="text-red-500 text-sm font-bold font-default text-center">{error}</div>)}
        <TabGroup defaultIndex={activeIndex} >
            <TabList className='flex flex-1 gap-x-4 mt-4 px-2'>
                {tabs.map((tab) => (
                <Tab as={Fragment} key={tab.id}>
                    {({ selected }) =>                         
                        <button className={ selected ? 'bg-purpple text-yellow text-sm font-bold focus:outline-none px-2 rounded-md' : 'bg-yellow text-purpple text-sm font-bold focus:outline-none px-2 rounded-md leading-relaxed' }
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
            </TabList>
            <TabPanels className='pt-2'>
                {tabs.map((tab) => (
                    <TabPanel key={tab.id}>
                        {tab.id == 0 && (
                            <div className="flex flex-col h-auto px-2 overflow-auto">
                                {tokens && tokens.map(t => (
                                    <div className="flex items-center shadow-lg px-2 py-4 justify-between mt-2">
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
                            <div className="h-screen  px-2">
                                <div className="grid grid-cols-2 gap-4">
                                        {channels && channels.map(t => (
                                            <div className="w-44 h-auto shadow-lg">
                                                <div className="bg-yellow w-44 h-32">

                                                </div>
                                                <div className="text-base font-semibold font-default text-purpple">{t.name}</div>
                                                <div className="text-sm font-normal font-default text-purpple">{t.members} members</div>
                                                <div className="text-sm font-normal font-default text-purppl">{t.license} licenses</div>
                                            </div>
                                            )
                                        )}
                                </div>
                            </div>
                        )}
                        {tab.id == 2 && (
                            <div className="h-screen  px-2">
                                <div className="grid grid-cols-2 gap-4">
                                        {licenses && licenses.map(t => (
                                            <div className="w-44 h-auto shadow-lg">
                                                <div className="bg-yellow w-44 h-32">

                                                </div>
                                                <div className="text-base font-semibold font-default text-purpple">{t.name}</div>
                                                <div className="text-sm font-normal font-default text-purpple">{t.current_price} Current Price</div>
                                                <div className="text-sm font-normal font-default text-purppl">{t.bought_price} Bought Price</div>
                                            </div>
                                            )
                                        )}
                                </div>
                            </div>
                        )}
                    </TabPanel>
                ))}
            </TabPanels>
        </TabGroup>
    </div>
    )
})