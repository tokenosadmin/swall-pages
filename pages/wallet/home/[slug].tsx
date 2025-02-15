import { Tab, TabGroup, TabList, TabPanel, TabPanels } from "@headlessui/react"
import React, { Fragment, useEffect, useState } from "react";
import * as Toast from '@radix-ui/react-toast';
import { ArrowLeftIcon, ClipboardDocumentIcon } from "@heroicons/react/24/outline";
import { IoMdAdd, IoMdRemove } from "react-icons/io";
import { FiShoppingCart } from "react-icons/fi";
import { HiOutlineChartSquareBar } from "react-icons/hi";
import { FaFaucetDrip } from "react-icons/fa6";
import { truncateMiddle } from "utils/truncate"
import { useRouter } from "next/router";
import { ApiError, withZkLoginSessionRequired } from "lib/zklogin/client";
import { GetServerSideProps } from "next";
import { get } from "@github/webauthn-json";
import { sui } from "lib/api/shinami";
import { CHANNEL_CREATE_ROUTE, HOLD_TERM_FEE_PERCENT, HOLD_TERM_TIME, HOLD_TIGHT_TERM_FEE_PERCENT, LICENSE_ADDRESS_OVERVIEW_MINUS_KV_API_ROUTE, LICENSE_CHANNEL_OVERVIEW_MINUS_KV_API_ROUTE,
     LICENSE_REMOVEKV_API_ROUTE,
     LICENSE_SELL_MUTATEDB_API_ROUTE, LICENSE_STATUS, LICENSE_TRANSACTION_TYPE, 
     LONG_TERM_FEE_PERCENT, 
     LONG_TERM_TIME, 
     SHORT_TERM_FEE_PERCENT, 
     SHORT_TERM_TIME, 
     SUI_MIST, WALLET_HOME_ROUTE, WALLET_WITHDRAW_ROUTE } from "const";
import { fetchPost, getChannelKV, getLicenseKV, getProfileKV } from "client";
import { API_HOST, RPID, CAMPAIGN_ORACLE_OBJECT_ID, SWALL_COINS_PACKAGE_ID } from "lib/api/move";
import BottomNav from "components/nav/BottomNav";
import { FaArrowLeft } from "react-icons/fa";
import WalletChannelList from "components/wallet-channel-list";
import WalletLicenseList from "components/wallet-license-list";
import WalletDepositDrawer from "components/wallet-deposit-drawer";
import WalletBuyDrawer from "components/wallet-buy-drawer";
import SellLicenseCountdownDrawer from "components/sell-license-countdown-drawer";
import { useLicenseSellMutation } from "lib/hooks/api";
import { ravenAtom } from "atoms";
import { useAtom } from "jotai";
import WalletLicenseSingle from "components/wallet-licnse-single";
import Loading from "components/loading";
import { convertSUIMistToUSD, convertWith2Decimals, convertWith4Decimals } from "~/utils";
import IconButton from "~/components/ui/icon-button";
import { LuBookMinus, LuTv } from "react-icons/lu";

const tabs = [
    {id: 0, name: 'Tokens'},
    // {id: 2, name: 'Assets', component: <MyAssets/>, url: '/profile/asset'},
    {id: 1, name: 'Channels'},
    {id: 2, name: 'Licenses'}
]

// const tokens = [
//     {id: 1, avatar: '', name: 'SUI', network: 'SUI Network', fait: '$68,888.88 (USD)', balance:'1,000,888.88 CKB'},
// ]


export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    // const { slug, licenseEventId } = context.params as { slug: string, licenseEventId: string };

    const { slug } = context.params as { slug: string };
    let myAddress = slug
    //let license_event_id = null
    let channel_event_id = null
    let licenseToBeSold: any = null
    //let channel: any = null
    let myProfile = await getProfileKV(myAddress)
   // console.log('in wallet home ' + JSON.stringify(myProfile))

    if (context.query.channel_event_id) {
        channel_event_id = context.query.channel_event_id
        let license = await getLicenseKV(myAddress, channel_event_id)
       // console.log('in wallet home license ' + JSON.stringify(license))
        if (license) {
            licenseToBeSold = license
        }
    }
    
    let defaultIndex = 0
    if (context.query.activeIndex) {
        defaultIndex = context.query.activeIndex as number
    }

    return { props: { myProfile: myProfile, defaultIndex: defaultIndex, 
        licenseToBeSold: licenseToBeSold } };
}

export default withZkLoginSessionRequired( ({session, myProfile, defaultIndex, licenseToBeSold } 
    : {session: any, myProfile: any, defaultIndex: number, licenseToBeSold: any }) => {
    const { user, localSession , isLoading } : { user: any, isLoading: boolean, localSession: any } = session;
    const [activeIndex, setActiveIndex] = useState(defaultIndex);
    const [error, setError] = useState('')
    const router = useRouter()
    const [balance, setBalance] = useState(0)
    const [sellLoading, setSellLoading] = useState(false)
    const [depositOpen, setDepositOpen] = useState(false)
    const [buyOpen, setBuyOpen] = useState(false)
    const [sellOpen, setSellOpen] = useState(false)
    const [inbalance, setInbalance] = useState(false)
    const [challenge, setChallenge] = useState("");
    const {mutateAsync: sellLicense, isPending: isSelling } = useLicenseSellMutation(setError)
    const [raven] = useAtom(ravenAtom)
    const [licenseSelected, setLicenseSelected] = useState<any>(null)
    const [suiUSDMIST, setSuiUSDMIST] = useState(0)
    const [channel, setChannel] = useState<any>(null)
    const [fiatBalance, setFiatBalance] = useState(0)
    const [decimals, setDecimals] = useState<number>(0)
    const [coinName, setCoinName] = useState<string>("")
    const [sellProtocolFee, setSellProtocolFee] = useState<number>(0)
    const [sellSubjectFee, setSellSubjectFee] = useState<number>(0)
    const [paymentTokenMist, setPaymentTokenMist] = useState<number>(0)
    const [toBeSoldPriceUSDMist, setToBeSoldPriceUSDMist] = useState<number>(0)
    const [coinType, setCoinType] = useState<string>(`${SWALL_COINS_PACKAGE_ID}::sui_coin::SUI_COIN}`)
    const [tokens, setTokens] = useState<any[]>([])


    useEffect(() => {
        const getCoins = async () => {
            const coins = await fetchPost("/api/coin/getAll", {})
            //console.log('coins ', coins)
            // setCoins(coins)
            let tokens: any[] = []
            let fiatBalance = 0
            for (let coin of coins) {
                let coinData = await fetchPost("/api/coin/getkv", {
                    typeName: coin.type_name
                })
                //console.log('coinData ', coinData)
                if (coinData) {
                    let balance = await sui.getBalance({owner: myProfile.multisig_address, coinType: coin.type_name})
                    let token = {
                        id: coinData.id,
                        name: coinData.name,
                        symbol: coinData.symbol,
                        icon_url: coinData.icon_url,
                        decimals: coinData.decimals,
                        priceMist: coinData.usd_price_mist,
                        balance: balance.totalBalance
                    }
                    tokens.push(token)
                    let fbalance = convertWith2Decimals( Number(balance.totalBalance) * Number(coinData.usd_price_mist), Number(coinData.decimals) * 2)
                    console.log('fbalance ', fbalance)
                    fiatBalance  = Math.round((Number(fiatBalance) + Number(fbalance)) * 100) / 100
                   // console.log('fiatBalance ', fiatBalance)
                }
            }
            setTokens(tokens)
            setFiatBalance(fiatBalance)
        }
        getCoins()
    }, [])

    
    useEffect(() => {
        const getPrice = async () => {
           // console.log('in get price', channel?.channel_pool_id)
            // let channelPool: any = await sui.getObject({
            //     id: channel?.channel_pool_id,
            //     options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true } 
            // })
            // let coinType = channelPool.data?.content?.fields?.payment_token_type
            // //console.log('coinType', coinType)
            // setCoinType(`0x${coinType}`)
            // let coinData = await fetchPost("/api/coin/getkv", {
            //     typeName: `0x${coinType}`
            // })
            // if (!coinData) {
            //     throw new Error('Coin data not found')
            // }

            // setDecimals(coinData.decimals)
            // setCoinName(coinData.name)
            // let sellProtocolFee = channelPool.data?.content?.fields?.param.fields.sell_protocol_fee
            // console.log('sellProtocolFee', sellProtocolFee)
            // setSellProtocolFee(sellProtocolFee)
            // getSellSubjectFee()

            // let suiUsePriceData: any= await sui.getObject({
            //     id: CAMPAIGN_ORACLE_OBJECT_ID,
            //     options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
            // })
            // console.log(suiUsePriceData.data?.content?.fields.price)
            // let suiUSDMIST = suiUsePriceData.data?.content?.fields.price
            // setSuiUSDMIST(suiUSDMIST)
            
            // let balance = await sui.getBalance({owner: myProfile.multisig_address})
            // if (balance) {
            //     //console.log('balance', balance.totalBalance)
            //     setBalance(Number(balance.totalBalance))
            // }
            // setFiatBalance(Number(convertSUIMistToUSD(Number(balance.totalBalance), suiUSDMIST)))

        }
        getPrice()
    }, [channel])

    const getSellSubjectFee = async () => {
        const currentTimestamp = Date.now();
        const timeDifference = currentTimestamp - licenseSelected.timestamp_ms;
        //console.log(timeDifference)
        //const timeDifference = 864000001
        if (timeDifference < SHORT_TERM_TIME) {
            setSellSubjectFee(SHORT_TERM_FEE_PERCENT)
        } else if (timeDifference < LONG_TERM_TIME) {
            setSellSubjectFee(LONG_TERM_FEE_PERCENT)
        } else if (timeDifference < HOLD_TERM_TIME) {
            setSellSubjectFee(HOLD_TERM_FEE_PERCENT)
        } else {
            setSellSubjectFee(HOLD_TIGHT_TERM_FEE_PERCENT)
        }
    }

    useEffect(() => {
        if (licenseSelected) { 
            const getData = async () => {
                let channelRes = await getChannelKV(licenseSelected.channel_owner, licenseSelected.channel_event_id)
                //console.log('in wallet home channel ', channelRes)
                if (channelRes) {
                    setChannel(channelRes)
                }
                getSellSubjectFee()
                let channelPool: any = await sui.getObject({
                    id: channelRes.channel_pool_id,
                    options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true } 
                })
                let sellProtocolFee = channelPool.data?.content?.fields?.param.fields.sell_protocol_fee
                setSellProtocolFee(sellProtocolFee)

                // let coinType = licenseToBeSold.payment_token_type
                // setCoinType(`0x${coinType}`)
                // let coinData = await fetchPost("/api/coin/getkv", {
                //     typeName: `0x${coinType}`
                // })
                // console.log('coinData', coinData)
                // if (coinData) {
                //     setDecimals(coinData.decimals)
                //     setCoinName(coinData.name)
                // }
            }
            getData()
        }
    }, [licenseSelected])


    const handleSellConfirm = async () => {
        setError("");
        const credential = await get({
            publicKey: {
              challenge,
              timeout: 6000,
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
            setSellLoading(true)
            let tx = await sellLicense({
                multisigAddress: myProfile.multisig_address,
                channel_package_object_id: channel.channel_package_id,
                channel_fee_object_id: channel.channel_fee_id,
                channel_interval_object_id: channel.interval_id,
                channel_pool_id: channel.channel_pool_id,
                channel_oracle_id: channel.channel_oracle_id,
                typeName: coinType,
                keyPair: localSession.ephemeralKeyPair,

            })
            if (error) {
                setError(error)
                setSellLoading(false)
                return
            }
            // let license = {
            //     channel_event_id: channel.event_id,
            //     owner: myProfile.multisig_address,
            //     timestamp_ms: new Date().getTime(),
            // }
            // let licenseEventTags = []
            // licenseEventTags.push(['tx_hash', tx.txDigest])
            // licenseEventTags.push(['owner', myProfile.multisig_address])
            // licenseEventTags.push(['license_id', tx.license.license_id])
            // let licenseEvent = await raven!.createOnChainEvent(Kind.Text, license, licenseEventTags)
            let licenseSoldData = tx.license
            let licenseBody = { 
                pubkey: myProfile.pubkey,
                digest: tx.txDigest,
                channel_digest: channel.digest,
                current_address: user.wallet,
                owner: myProfile.multisig_address,
                channel_owner: channel.owner,
                channel_event_id: channel.event_id,
                license_id: licenseSoldData.license_id,
                channel_pool_id: licenseSoldData.channel_pool_id,
                license_price_usd_token_mist: licenseSoldData.sold_license_price_usd_token_mist,
                payment_token_type: coinType,
                channel_oracle_id: channel.channel_oracle_id,
                channel_package_id: channel.channel_package_id,
                interval_id: channel.interval_id,
                sell_protocol_fee: licenseSoldData.sell_protocol_fee,
                sell_subject_fee: licenseSoldData.sell_subject_fee,
                coefficient: licenseSoldData.coefficient,
                timestamp_ms: licenseSoldData.timestamp_ms,
                type: LICENSE_TRANSACTION_TYPE.SELL,
                updated_at: new Date(),
                status: LICENSE_STATUS.ACTIVE
            }
            let licenseDbRes = await fetchPost(`${API_HOST}${LICENSE_SELL_MUTATEDB_API_ROUTE}`, licenseBody)
            console.log(licenseDbRes)

            let licenseKV = {
                multisigAddress: myProfile.multisig_address,
                channel_event_id: channel.event_id,
            }
            //console.log('in license kv', JSON.stringify(licenseKV))
            let licenseKVRes = await fetchPost(`${API_HOST}${LICENSE_REMOVEKV_API_ROUTE}`, licenseKV)
            //console.log('in license kv', JSON.stringify(licenseKVRes))
            
            let totalRes = {
                multisigAddress: myProfile.multisig_address
            }
            let licenseTotal = await fetchPost(`${LICENSE_ADDRESS_OVERVIEW_MINUS_KV_API_ROUTE}`, totalRes)
            console.log(licenseTotal)
            let channelReq = {
                licenseTokenPrice: licenseSoldData.price as number / SUI_MIST,
                licenseUSDPrice: licenseSoldData.sold_license_price_usd_token_mist,
                channel: channel.event_id
            }
            let licenseChannelTotal = await fetchPost(`${LICENSE_CHANNEL_OVERVIEW_MINUS_KV_API_ROUTE}`, channelReq)
            console.log(licenseChannelTotal)
            window.location.replace(`${API_HOST}${WALLET_HOME_ROUTE}/${myProfile.multisig_address}?activeIndex=2`)
        } else {
            const { message } = await verifyRes.json();
            setError(message);
        }
    }

    const onPaymentTokenMistChange = (value: number) => {
        setPaymentTokenMist(value)
    }

    const onToBeSoldPriceUSDMistChange = (value: number) => {
        setToBeSoldPriceUSDMist(value)
    }

    const handleLicenseSelect = (license: any) => {
       // console.log('license select ' + JSON.stringify(license))
        setLicenseSelected(license)
    }

    const handleSell = () => {
        setError('')
        if (!licenseSelected) {
            setError('Please select a license to sell')
            return
        }
        setSellOpen(true)
    }

    const handleCoinTypeChange = (coinType: string) => {
        console.log('coinType', coinType)
        setCoinType(coinType)
    }

    if (sellLoading) {
        return (
            <Loading text="Selling license..." />
        )
    }

    
    return (
    <div className="w-screen h-screen">
        <div className="bg-yellow h-auto">
            <div className="flex justify-between py-1 px-2">
                <div onClick={() => router.push('/settings')} className="text-violet-950 text-base font-bold font-default leading-snug">
                    <FaArrowLeft className="w-5 h-5"/>
                </div>
                <div className="text-violet-950 text-lg font-bold font-default leading-snug">Wallet</div>
                <div className="text-violet-950 text-sm font-bold font-default leading-snug">
                    <HiOutlineChartSquareBar className="w-8 h-8"/>
                </div>
            </div>
            <div className="flex flex-col">
                <div className="text-violet-950 text-base font-bold font-default leading-snug px-2">My Balance</div>
                <div className="flex items-center mt-2 w-full gap-x-4 px-2">
                    <div className="text-violet-950 text-4xl font-black font-default"> <span className="text-violet-950 text-lg font-bold font-default">≈</span> ${fiatBalance} <span className="text-violet-950 text-base font-bold font-default">(USD)</span></div>
                    {/* <div className="text-violet-950 text-3xl font-black font-default text-center mt-4">{(balance / SUI_MIST).toFixed(2)} SUI</div> */}
                    {/* <div className="flex mx-auto">
                        <Toast.Provider swipeDirection="up">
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
                        </Toast.Provider> 
                    </div> */}
                </div>
                {activeIndex == 0 && (<div className="flex justify-around my-4 px-2">
                    <div onClick={() => setDepositOpen(true)}  className="flex flex-col items-center">
                        <IconButton onClick={() => setDepositOpen(true)}>
                            <IoMdAdd className="w-6 h-6 text-white"/>
                        </IconButton>
                        <div className='text-sky text-sm font-normal font-default'>Deposit</div>
                    </div>
                    <WalletDepositDrawer 
                        isOpen={depositOpen}
                        onOpenChange={setDepositOpen}
                        onCancel={() => {
                            setDepositOpen(false)
                            //console.log('deposit cancel')
                        }} 
                        multisigAddress={myProfile.multisig_address}
                    />
                    <div className="flex flex-col items-center">
                        <IconButton onClick={() => window.location.replace(`${WALLET_WITHDRAW_ROUTE}/${myProfile.multisig_address}`)}>
                            <IoMdRemove className="w-6 h-6 text-white"/>
                        </IconButton>
                        <div className='text-sky text-sm font-normal font-default'>Withdraw</div>
                    </div>
                    <div onClick={() => setBuyOpen(true)} className="flex flex-col items-center">
                        <IconButton onClick={() => setBuyOpen(true)}>
                            <FiShoppingCart className="w-6 h-6 text-white"/>
                        </IconButton>
                        <div className='text-sky text-sm font-normal font-default'>Buy</div>
                    </div>
                    <WalletBuyDrawer 
                        isOpen={buyOpen}
                        onCancel={() => setBuyOpen(false)}
                        multisigAddress={myProfile.multisig_address}
                    />
                </div>)}
                {activeIndex == 1 && (
                <div className="my-4 w-screen flex justify-center" onClick={() => window.location.replace(`${CHANNEL_CREATE_ROUTE}/${myProfile.multisig_address}`)}>
                    <div className="flex flex-col items-center">
                        <IconButton onClick={() => window.location.replace(`${CHANNEL_CREATE_ROUTE}/${myProfile.multisig_address}`)}>
                            <LuTv className="w-6 h-6 text-white"/>
                        </IconButton>
                        <div className='text-sky text-sm font-normal font-default'>Add Channel</div>
                    </div>
                </div>)}
                {activeIndex == 2 && (
                <div className="my-4 w-screen flex justify-center">
                    <div onClick={handleSell} className="flex flex-col items-center">
                        <IconButton onClick={handleSell}>
                            <LuBookMinus className="h-6 w-6 text-white"/>
                        </IconButton>
                        <div className='text-sky text-sm font-normal font-default'>Sell License</div>
                    </div>
                    <SellLicenseCountdownDrawer
                        isOpen={sellOpen}
                        channel={channel}
                        licenseSelected={licenseSelected}
                        onClose={() => setSellOpen(false)}
                        onConfirm={handleSellConfirm}
                        initialCountdown={10}
                        coinType={coinType}
                        decimals={decimals}
                        coinName={coinName}
                        sellProtocolFee={sellProtocolFee}
                        sellSubjectFee={sellSubjectFee}
                        onPaymentTokenMistChange={onPaymentTokenMistChange}
                        onToBeSoldPriceUSDMistChange={onToBeSoldPriceUSDMistChange}
                    />
                    
                </div>
                )}
            </div>
        </div>
        {error && (<div className="text-red-500 text-sm font-bold font-default text-center">{error}</div>)}
        <TabGroup defaultIndex={activeIndex}>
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
                        {activeIndex == 0 && (
                            <div className="flex flex-col h-auto px-2 overflow-auto">
                                {tokens && tokens.map((t: any) => (
                                    <div key={t.id} className="grid grid-cols-3 px-2 py-4 justify-between mt-2">
                                        <div className="col-span-1 flex gap-x-2">
                                            <img src={t.icon_url} alt={t.name} className="w-9 h-9 rounded-full" />
                                            <div className="text-sm font-bold font-default text-purpple">{t.name}</div>
                                        </div>
                                        <div className="col-span-1 flex flex-col items-end">
                                            <div className="text-sm font-normal font-default text-purpple">SUI TEST Network</div>
                                        </div>
                                        <div className="col-span-1 flex flex-col items-end">
                                            <div className="text-sm font-bold font-defaul text-purpple">$ {convertWith2Decimals( Number(t.balance) * Number(t.priceMist), Number(t.decimals) * 2)}</div>
                                            <div className="text-sm font-normal font-defaul">{ convertWith4Decimals(t.balance, t.decimals) }</div>
                                            </div>
                                    </div>)
                                )}
                                {/* {JSON.stringify(tokens)} */}
                            </div>)
                        }
                        {activeIndex == 1 && (
                            <div className="px-2">
                                <WalletChannelList multisigAddress={myProfile.multisig_address}/>
                            </div>
                        )}
                        {activeIndex == 2 && (
                            <div className="px-2 mt-2">
                                { licenseToBeSold && (
                                    <div onClick={() => window.location.replace(`${WALLET_HOME_ROUTE}/${myProfile.multisig_address}?activeIndex=2`)} className="flex items-center border border-sky rounded-lg px-2 py-1 w-fit gap-x-2">
                                        <div className="text-sm text-sky font-bold font-default ">
                                            {licenseToBeSold && licenseToBeSold.channel_event_id && truncateMiddle(licenseToBeSold.channel_event_id, 18, '.....')}
                                        </div>
                                        <div className="text-sm font-normal font-default text-sky">X</div>
                                    </div>
                                )} 
                                {licenseToBeSold ? (
                                    <div className="mt-4 pb-20">
                                        <WalletLicenseSingle licenseSelected={licenseSelected} licenseToBeSold={licenseToBeSold} 
                                        onLicenseChange={handleLicenseSelect} onCoinTypeChange={handleCoinTypeChange} 
                                        onDecimalsChange={setDecimals} onCoinNameChange={setCoinName}/>
                                    </div>
                                ) : (
                                    <div className="mt-4 pb-20">
                                        <WalletLicenseList myAddress={myProfile.multisig_address} licenseSelected={licenseSelected} 
                                        onLicenseSelect={handleLicenseSelect} onCoinNameChange={setCoinName} 
                                        onCoinTypeChange={handleCoinTypeChange} onDecimalsChange={setDecimals} />
                                    </div>
                                )}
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