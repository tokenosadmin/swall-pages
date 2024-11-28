import { withZkLoginSessionRequired } from "lib/zklogin/client";
import { BookmarkIcon, EllipsisVerticalIcon, PlusCircleIcon, ShareIcon, ArrowLeftIcon } from "@heroicons/react/24/outline";
import { GetServerSideProps } from "next";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { getNostrKV } from "client/nostr";
import { fetchPost, getChannelKV, getProfileKV } from "client";
import { useRouter } from "next/router";
import * as Popover from '@radix-ui/react-popover';
import * as Slider from '@radix-ui/react-slider';
import { Drawer } from "vaul";
import { AreaChart, XAxis, YAxis, Tooltip, Legend, Area } from 'recharts';
import { useAtom } from "jotai";
import { ravenAtom } from "atoms";
import { LICENSE_CREATE_BUY_KV_API_ROUTE, LICENSE_BUY_MUTATEDB_API_ROUTE, LICENSE_MUTATEKV_API_ROUTE, LICENSE_REMOVE_BUY_KV_API_ROUTE, SUI_MIST } from "const";
import { supported, create, get } from "@github/webauthn-json";
import { sui } from "lib/api/shinami";
import { API_HOST, RPID } from "lib/api/move";
import { useLicenseBuyMutation } from "lib/hooks/api";
import { Kind } from "nostr-tools";


export const getServerSideProps: GetServerSideProps = async (context) => {
    const { slug } = context.params as { slug: string };
    let multisigAddress = slug
    let nostr = await getNostrKV(slug)
    let channel_id = ''
    if ( context.query.channel_id ) {
        channel_id = context.query.channel_id as string
        console.log('in channel details ' + channel_id)
    }
    let channel = await getChannelKV(multisigAddress, channel_id)
    let profile = await getProfileKV(multisigAddress, nostr.pub)
    let checkRoleRes = await fetchPost('/api/auth/check', { pubkey: nostr.pubkey, channel_event_id: channel.event_id })
    let checkRole = {
        isCreator: checkRoleRes.isCreator,
        isLicenseHolder: checkRoleRes.isLicenseHolder,
        isMember: checkRoleRes.isMember
    }

    return { props: { multisigAddress, nostr: nostr,
        profile: profile, checkRole: checkRole } };
}

const data = [
    {
      name: '10',
      price: 100,

    },
    {
      name: '100',
      price: 500,
    },
    {
      name: '1000',
      price: 2000,
    },
    {
      name: '10000',
      price: 27800,
    },
    {
      name: '100000',
      price: 189000,
    },
];

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            // <div className="custom-tooltip">
                <p className="text-purpple border-2 border-purpple px-2 py-1 rounded-2xl">{`${label} : ${payload[0].value}`}</p>
               // <p className="intro">{getIntroOfPage(label)}</p>
               // <p className="desc">Anything you want can be displayed here.</p>
            //</div>
        );
    }
  
    return null;
}


export default withZkLoginSessionRequired( ({session, multisigAddress, nostr, channel, profile} 
    : {session: any, multisigAddress: string, nostr: any, channel: any, profile: any}) => {
        const {localSession, user } = session
        const router = useRouter()
        const [currentPrice, setCurrentPrice] = useState(0)
        const [budget_price, setBudgetPrice] = useState(0)
        const [price, setPrice] = useState(0)
        const [bid, setBid] = useState([5])
        const [inbalance, setInBalance] = useState(false)
        const [cofirmOpen, setConfirmOpen] = useState(false)
        const [raven] = useAtom(ravenAtom);
        const [token, setToken] = useState('CKB')
        const [bought , setBought] = useState(false)
        const [challenge, setChallenge] = useState("");
        const [channelPool, setChannelPool] = useState<any>({})
        const [error, setError] = useState('');
        const {mutateAsync: buyLicense, isPending: isBuying } = useLicenseBuyMutation()

        useEffect(() => {
            const getPrice = async () => {
                let API_HOST2 = 'https://api.binance.com'
                axios
                    .get(`${API_HOST2}/api/v3/ticker/price`)
                    .then((res) => {
                        //console.log(JSON.stringify(res.data))
                        if (res.data && res.data.length > 0) {
                            let pr = res.data.filter((p: any) => p.symbol === 'CKBUSDT')
                            //console.log(pr[0])
                            setPrice(pr[0].price)
                        }
                        // setPrice(res.data)
                    })
                    .catch((err) => console.log(err))
                const channelPool: any = await sui.getObject({
                    id: channel.channel_pool_id,
                    options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true } 
                })
                if (channelPool) {
                    setChannelPool(channelPool)
                }
                // get budget price based on buy count
                //let budgetPriceKV = await getBudgetPriceKV(multisigAddress, channel.event_id)
            }
            getPrice()
        }, [])

        const handleBidChange = (value: any) => {
            setBid(value)
        }
    
        const calSuccessRate = () => {
    
        }
    
        const onSubmit = () => {
            // show pop-up if license already bought
            setConfirmOpen(true)
        }

        const handleTokenChange = (e: any) => {
            console.log(e.target.value)
            setToken(e.target.value)
        }

        const handleConfirm = async () => {
            setInBalance(false)
            let currentPrice = channelPool?.data?.content?.fields?.price
            let balance = await sui.getBalance({owner: multisigAddress})
            if (parseInt(balance.totalBalance) < parseInt(currentPrice)) {
                console.log('in balance', balance.totalBalance)
                console.log('required balance', currentPrice)
                setInBalance(true)
                return 
            }
            // if (parseInt(rbalance.toString()) < parseInt(required_balance.toString())) {
            //     console.log('available balance ' + rbalance.toString())
            //     console.log('required_balance ' + required_balance.toString())
            //     setInBalance(true)
            //     return 
            // }
            // const { tx, signedEvent } = await buildMintTransaction(signer!, 46, channel.id + '');
            // const signedTx = await signer!.signOnlyTransaction(tx);
            // const txHash = await signer!.client.sendTransaction(signedTx);
            //console.log(txHash)
            setError("");
            const credential = await get({
                publicKey: {
                  challenge,
                  timeout: 60000,
                  userVerification: "required",
                  rpId: RPID,
                },
            });
            const verifyRes = await fetch("/api/passkey/verify", {
                method: "POST",
                body: JSON.stringify({ credential }),
                headers: {
                  "Content-Type": "application/json",
                },
            });

            if (verifyRes.ok) {
                // create buykv
                let createBuyKVBody = {
                    license: 'creating license',
                    multisigAddress: multisigAddress,
                    channelEventID: channel.event_id,
                }
                let createBuyKVRes = await fetchPost(`${API_HOST}${LICENSE_CREATE_BUY_KV_API_ROUTE}`, createBuyKVBody)

                // on chain
                let tx = await buyLicense({
                    multisigAddress: multisigAddress,
                    protocol_destination: '0xf91da7aa8d2236ef9d1939e92d18dd5af71a188801e01307d84d76768980ad5b',
                    coin_count: balance.coinObjectCount.toString(),
                    channel_pool_id: channel.channel_pool_id,
                    keyPair: localSession.ephemeralKeyPair,
                })
                // nostr event
                let license = {
                    price: tx.license.price,
                    channel_id: tx.txDigest,
                    owner: multisigAddress,
                    timestamp_ms: new Date().getTime(),
                }
                let licenseEventTags = []
                licenseEventTags.push(['tx_hash', tx.txDigest])
                licenseEventTags.push(['owner', multisigAddress])
                licenseEventTags.push(['license_id', tx.license.license_id])
                let licenseEvent = await raven!.createOnChainEvent(40, license, licenseEventTags)
                
                // update db
                let licenseRes = tx.license
                let licenseBody = { 
                    pubkey: nostr.pubkey,
                    digest: licenseRes.digest,
                    current_address: user.wallet,
                    owner: multisigAddress,
                    event_id: licenseEvent.id || '',
                    channel_event_id: licenseRes.channel_event_id,
                    lower_budget_price: '',
                    higher_buget_price: '',
                    license_id: licenseRes.license_id,
                    channel_pool_id: licenseRes.channel_pool_id,
                    license_meta_id: licenseRes.license_meta_id,
                    price: licenseRes.price,
                    type: licenseRes.type,
                    package_id: licenseRes.package_id,
                    interval_id: licenseRes.interval_id,
                    created_at: new Date(),
                    updated_at: new Date()
                }
                let licenseDbRes = await fetchPost(`${API_HOST}${LICENSE_BUY_MUTATEDB_API_ROUTE}`, licenseBody)

                // save into kv
                let licenseKVBody = {
                    license: licenseDbRes,
                    multisigAddress: multisigAddress,
                    eventID: licenseEvent.id,
                }
                let licenseKVRes = await fetchPost(`${API_HOST}${LICENSE_MUTATEKV_API_ROUTE}`, licenseKVBody)
                console.log('in license kv', JSON.stringify(licenseKVRes))

                // remove buykv
                let removeBuyKVBody = {
                    // license: licenseDbRes,
                    multisigAddress: multisigAddress,
                    channelEventID: channel.event_id,
                }
                let removeBuyKVRes = await fetchPost(`${API_HOST}${LICENSE_REMOVE_BUY_KV_API_ROUTE}`, removeBuyKVBody)
            } else {
                const { message } = await verifyRes.json();
                setError(message);
            }


    
            // Promise.all([
            //     fetch('/api/license/buy', {
            //         method: 'POST',
            //         headers: {
            //         'Content-Type': 'application/json',
            //         },
            //         body: JSON.stringify({
            //             pubkey: nostr.pubkey,
            //             ckb_address: multisigAddress,
            //             event_id : signedEvent.id,
            //             channel_event_id: channel.event_id,
            //             lower_budget_price: currentPrice,
            //             higher_buget_price: bid[0],
            //             status: 'ACTIVE',
            //             tx_type: 'BUY',
            //             tx_hash: txHash,
            //             tx_status: 'PENDING',
            //             // created_at: new Date(),
            //             // updated_at: new Date()
            //         }),
            //     }),
            // //     raven!.createLicense(signedEvent)
            // ]).then((res) => {
            //     console.log(JSON.stringify(res))
            //     window.location.href = '/channel/mychannels'
            // }).catch(err => {
            //     console.error(err)
            // })
            //let result = await reponse.json()
    
            
        }
    
    
        const handleInBalanceCancel = () => {
            setInBalance(false)
            setConfirmOpen(true)
        }
        
        
        return (
            <div className="w-screen h-auto overflow-scroll">
                <div onClick={() =>  router.push(`/channel/${channel.event_id}`)} className="flex justify-between items-center px-2 py-2">
                    <div className="text-white text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-6 h-6 text-sky"/>
                    </div>
                    <div className="text-sky text-lg font-bold font-default leading-snug">Buy License</div>
                    <div className="text-sky flex gap-x-2">
                        <PlusCircleIcon className="w-6 h-6"/>
                        <Popover.Root>
                            <Popover.Trigger asChild>
                                <EllipsisVerticalIcon className="w-6 h-6"/>
                            </Popover.Trigger>
                            <Popover.Portal>
                                <Popover.Content className="bg-sky rounded-2xl px-6 py-2 focus:outline-none" side='left' align='start' alignOffset={30}>
                                    <div className="text-white font-default font-semibold text-base">Save</div>
                                    <div className="text-white font-default font-semibold text-base mt-2">Hide</div>
                                </Popover.Content>
                            </Popover.Portal>
                        </Popover.Root>
                    </div>
                </div>
                <img src={channel.banner} className="h-40 w-full"/>
                <div className="flex flex-col h-auto px-2 overflow-aut0 bg-purpple">
                    <div className="flex justify-between items-center mt-2">
                        <div className="text-lg font-bold font-default text-white">{channel.channel_name}</div>
                        <div className="flex gap-x-2">
                            <div className="w-5 h-5 rounded-full bg-yellow flex items-center justify-center">
                                <ShareIcon className="text-purpple w-3 h-3 "/>
                            </div>
                            <div className="w-5 h-5 rounded-full border border-yellow flex items-center justify-center">
                                <BookmarkIcon className="text-yellow w-3 h-3 "/>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-between items-center my-2">
                        <div className="flex items-center gap-x-2">
                            <div className="isolate flex -space-x-1 overflow-hidden">
                                <img
                                alt=""
                                src="https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                                className="relative z-30 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                />
                                <img
                                alt=""
                                src="https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                                className="relative z-20 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                />
                                <img
                                alt=""
                                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2.25&w=256&h=256&q=80"
                                className="relative z-10 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                />
                            </div>
                            <div className="text-white text-sm font-normal font-default leading-tight">802,888 members</div>
                        </div>
                        <div className="flex items-center gap-x-2">
                            <div className="isolate flex -space-x-1 overflow-hidden">
                                <img
                                alt=""
                                src="https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                                className="relative z-30 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                />
                                <img
                                alt=""
                                src="https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                                className="relative z-20 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                />
                                <img
                                alt=""
                                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2.25&w=256&h=256&q=80"
                                className="relative z-10 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                                />
                            </div>
                            <div className="text-white text-sm font-normal font-default leading-tight">80,888 licenses</div>
                        </div>
                    </div>
                </div>
                <div className="text-purpple font-bold text-base px-2">Bonding Curve</div>
                <div className="flex justify-center px-2">
                    <AreaChart
                        width={400}
                        height={250}
                        data={data}
                        margin={{
                            top: 20,
                            right: 10,
                            left: 10,
                            bottom: 0,
                        }}
                        >
                        {/* <CartesianGrid strokeDasharray="3 3" /> */}
                        <XAxis dataKey="name" stroke="#351c75"/>
                        <YAxis stroke="#351c75" orientation="right"/>
                        <Tooltip content={<CustomTooltip />}/>
                        <Legend />
                        {/* <Line type="monotone" dataKey="pv" stroke="#8884d8" activeDot={{ r: 8 }} /> */}
                        <Area type="monotone" dataKey="price" stroke="#351c75" fill="#351c86"/>
                    </AreaChart>
                </div>
                <div className="flex flex-col gap-4">
                    <div className="text-purpple font-bold text-base px-2">What is bonding Curve</div>
                    <div className="text-sky font-normal text-base px-2">
                        A bonding curve is a pricing model used for buying channel license. It ensures that the price of the license increases as more people buy it.
                    </div>
                    <div className="text-sky font-normal text-base px-2">
                    When you buy a channel license, you're essentially investing in its popularity. Early buyers get a lower price, while later buyers pay more as demand increases. 
                    </div>
                    <div className="text-sky font-normal text-base px-2">
                    This model creates an incentive to join early and helps maintain a fair and dynamic market for channel licenses.
                    </div>
                </div>
                <div className="flex flex-col gap-4">
                    <div className="text-purpple font-bold text-base px-2">Bidding Range</div>
                    <div className="text-purpple font-normal text-base px-2">
                        Select the specified range to participate in the auction.
                    </div>
                    <div className="flex justify-between">
                        <div className="text-purpple font-normal text-base px-2">
                            <div>Starting Price: {currentPrice} CKB</div>
                            <div className="text-sky">≈$ {currentPrice * price}(USD)</div>
                        </div>
                        <div className="text-purpple font-normal text-base px-2">
                        
                            <div>Budget Price: {budget_price/SUI_MIST} SUI</div>
                            <div className="text-sky">≈$ {budget_price * price / SUI_MIST}(USD)</div>
                        </div>
                    </div>
                    <div className="px-2">
                        <Slider.Root value={bid} onValueChange={handleBidChange} onValueCommit={calSuccessRate} defaultValue={[5]} max={10} step={1} className="relative flex items-center w-full h-5 bg-yellow">
                            <Slider.Track>
                                <Slider.Range />
                            </Slider.Track>
                            <Slider.Thumb className="block w-2 h-10 bg-sky focus:outline-none rounded-2xl"/>
                        </Slider.Root>
                    </div>
                    {/* <div className="text-purpple font-normal text-base px-2">
                        Place your bid at $2,266 (USD).
                    </div> */}
                    <div className="text-purpple font-normal text-base px-2">
                        Your current success stands at <span className="font-bold text-sky">50%</span> . Boost your odds by aiming for a higher bid range. Good luck!
                    </div>
                </div>
                
                <Drawer.Root dismissible={false} open={cofirmOpen}>
                        <Drawer.Trigger className="w-full">
                            {/* <button onClick={onSubmit} className="bg-sky rounded-xl py-3 w-full">
                                <span className="text-white font-bold">Create</span>
                            </button> */}
                            <div className="px-6 my-4">
                                {bought ? <button className="bg-gray-100 w-full py-3 text-white text-base font-bold font-default rounded-xl">
                                    <span className="text-white font-bold">Buy</span>
                                </button>
                                : <button onClick={onSubmit} className="bg-sky w-full py-3 text-white text-base font-bold font-default rounded-xl">
                                <span className="text-white font-bold">Buy</span>
                            </button>}
                                
                            </div>
                        </Drawer.Trigger>
                        <Drawer.Portal>
                            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                            <Drawer.Title className="text-white">Payment</Drawer.Title>
                            <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                                <div className="text-white text-xl font-bold font-default p-2">Payment confirm</div>
                                <div className="flex justify-between text-white text-sm font-normal font-default px-10">
                                    <div>Storage</div>
                                    <div>{160 * price} USD</div>
                                </div>
                                <div className="flex justify-between text-white text-sm font-normal font-default px-10">
                                    <div>Current Bid</div>
                                    <div>{bid[0] * price} USD</div>
                                </div>
                                <div className="flex justify-between text-white text-base font-bold font-default px-10">
                                    <div>Total Amout</div>
                                    <div>{160 * price + bid[0] * price} USD</div>
                                </div>
                                <div className="bg-white w-40 mx-auto rounded-xl text-center mt-4">
                                    <div className="text-purpple">Select a Token</div>
                                    <select value={token} onChange={handleTokenChange} className="bg-white rounded-xl focus:outline-none">
                                        <option value='ckb'>CKB</option>
                                        <option value='ckb2'>CKB 2</option>
                                    </select>
                                </div>
                                <div className="px-10 mt-4 text-white">Confirm your bid placement at {bid[0] * price} USD.</div>
                                <div className="flex justify-around mt-4">
                                    {/* <button className="bg-sky py-3 rounded-xl">
                                        <span className="font-bold text-white px-10">Confirm</span>
                                    </button> */}
                                    <Drawer.Root dismissible={false} open={inbalance}>
                                        <Drawer.Trigger>
                                            <button onClick={handleConfirm} className="bg-sky py-3 rounded-xl">
                                                <span className="font-bold text-white px-10">Confirm</span>
                                            </button>
                                        </Drawer.Trigger>
                                        <Drawer.Portal>
                                            <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                                            <Drawer.Title className="text-white">Payment</Drawer.Title>
                                                <Drawer.Content className="bg-purpple rounded-t-[10px] h-[60%] fixed bottom-0 left-0 right-0">
                                                <div className="text-white text-xl font-bold font-default p-2">Payment confirm</div>
                                                <div className="flex justify-between text-white text-sm font-normal font-default px-10">
                                                    <div>Storage</div>
                                                    <div>160 CKB</div>
                                                </div>
                                                <div className="flex justify-between text-white text-sm font-normal font-default px-10">
                                                    <div>Current Bid</div>
                                                    <div>{bid[0]} CKB</div>
                                                </div>
                                                <div className="flex justify-between text-white text-base font-bold font-default px-10">
                                                    <div>Total Amout</div>
                                                    <div>{160 + bid[0]} CKB</div>
                                                </div>
                                                <div className="bg-white w-40 mx-auto rounded-xl text-center mt-4">
                                                    <div className="text-purpple">Select a Token</div>
                                                    <select value={token} onChange={handleTokenChange} className="bg-white rounded-xl focus:outline-none">
                                                        <option value='ckb'>CKB</option>
                                                        <option value='ckb2'>CKB 2</option>
                                                    </select>
                                                </div>
                                                <div className="px-10 mt-4 text-white">Confirm your bid placement at {bid[0]} CKB.</div>
                                                <div className="px-10 mt-4 text-yellow">Your wallet doesn't have enough CKB tokens to proceed. Please top up your tokens before making a purchase.</div>
                                                <div className="flex justify-around mt-4">
                                                    <button onClick={handleConfirm} className="bg-sky py-3 rounded-xl">
                                                        <span className="font-bold text-white px-10">Confirm</span>
                                                    </button>
                                                    <button onClick={handleInBalanceCancel} className="bg-white py-3 rounded-xl">
                                                        <span className="font-bold text-purpple px-10">Cancel</span>
                                                    </button>
                                                </div>
                                                </Drawer.Content>
                                        </Drawer.Portal>
                                    </Drawer.Root>
                                    <button onClick={() => setConfirmOpen(false)} className="bg-white py-3 rounded-xl">
                                        <span className="font-bold text-purpple px-10">Cancel</span>
                                    </button>
                                </div>
                            </Drawer.Content>
                        </Drawer.Portal>
                    </Drawer.Root>
                <div className="flex flex-col gap-4 mb-4">
                    <div className="text-purpple font-bold text-base px-2">Unlock Exclusive Perks with Member License</div>
                    <div className="text-sky font-normal text-base px-2">
                    By purchasing a Member License, you gain access to a powerful set of tools designed to enhance your community experience. Here’s what you’ll unlock:
                    </div>
                    <div className="text-sky font-bold text-base px-2">
                    1. Send Messages to the Community
                    </div>
                    <div className="text-sky font-normal text-base px-2">
                    Engage with the entire community by sending messages that reach everyone. Share your thoughts, start discussions, and contribute to the collective knowledge of our vibrant community.
                    </div>
                    <div className="text-sky font-bold text-base px-2">
                    2. Private Chat with Other Users
                    </div>
                    <div className="text-sky font-normal text-base px-2">
                    Connect on a deeper level with private chat features. Whether you want to discuss ideas one-on-one, collaborate on projects, or build lasting friendships, our private messaging allows you to communicate freely with other users.
                    </div>
                    <div className="text-sky font-bold text-base px-2">
                    3. Participate in Community Boosting
                    </div>
                    <div className="text-sky font-normal text-base px-2">
                    Take an active role in boosting the value of our community. As a member, you can participate in community-driven initiatives that help elevate the entire platform. Your contributions will help shape a thriving, engaged network.
                    </div>
                    <div className="text-sky font-bold text-base px-2">
                    4. Earn Financial Rewards
                    </div>
                    <div className="text-sky font-normal text-base px-2">
                    As a member, you’re not just engaging—you’re earning. Receive financial rewards based on your level of engagement and contributions within the community. The more you participate, the more you can earn, turning your activity into valuable income.
                    </div>
                    <div className="text-sky font-normal text-base px-2">
                    Don’t miss out on these powerful features and financial rewards. Purchase your Member License today and start enjoying the exclusive benefits that will help you connect, engage, and earn within the thriving community.
                    </div>
                </div>
            </div>
        )
    
    
})