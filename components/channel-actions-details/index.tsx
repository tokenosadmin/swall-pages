import { IoIosSend } from "react-icons/io";
import { TbLicense } from "react-icons/tb";
import { LuBookMinus, LuBookPlus } from "react-icons/lu";
import { HiMiniUserGroup } from "react-icons/hi2";
import { IoChatboxOutline } from "react-icons/io5";
import { useRouter } from "next/router";
import { MdOutlineGroupAdd } from "react-icons/md";
import { MdOutlineGroupRemove } from "react-icons/md";
import { fetchPost } from "client";
import { get } from "@github/webauthn-json";
import { CHANNEL_DETAILS_ROUTE, LICENSE_ADDRESS_OVERVIEW_PLUS_KV_API_ROUTE, 
    LICENSE_CHANNEL_OVERVIEW_PLUS_KV_API_ROUTE, LICENSE_BUY_MUTATEDB_API_ROUTE, LICENSE_MUTATEKV_API_ROUTE, 
    LICENSE_STATUS, LICENSE_TRANSACTION_TYPE, MEMBER_ADDRESS_OVERVIEW_MINUS_KV_API_ROUTE, 
    MEMBER_ADDRESS_OVERVIEW_PLUS_KV_API_ROUTE, POST_CHANNEL_ROUTE, 
    PROTOCOL_DESTINATION, SUI_MIST, WALLET_HOME_ROUTE, MEMBER_STATUS,MEMBER_EXIT_API_ROUTE, MEMBER_JOIN_API_ROUTE,
    MEMBER_MUTATEKV_API_ROUTE,
    MEMBER_REMOVEKV_API_ROUTE,
    CHAT_CHANNEL_ROUTE} from "const";
import { ravenAtom } from "atoms";
import { useAtom } from "jotai";
import { use, useEffect, useState } from "react";
import { API_HOST, INTERVAL_OBJECT_ID, RPID, SWALL_CHANNEL_PACKAGE_ID, SWALL_COINS_PACKAGE_ID } from "lib/api/move";
import BuyLicenseCountdownDrawer from "components/buy-license-countdown-drawer";
import { sui } from "lib/api/shinami";
import { useLicenseBuyMutation } from "lib/hooks/api";
import { Kind } from "nostr-tools";
import JoinDrawer from "components/join-drawer";
import ExitDrawer from "components/exit-drawer";
import IconButton from "../ui/icon-button";
import { convertWith2Decimals, convertWith4Decimals, getMultiplier } from "~/utils";


export default function ChannelActions ({isCreator, isLicenseHolder, isMember, channel, session, license, myProfile, onLoadingChange } 
    : {isCreator: boolean, isLicenseHolder: boolean, isMember: boolean, channel: any, session: any, license: any, myProfile: any, onLoadingChange: any }) {
    let { user, localSession } = session
    //let { isCreator, isLicenseHolder, isMember } = role
    const [raven] = useAtom(ravenAtom)
    const [buyConfirm, setBuyConfirm] = useState(false)
    const [inbalance, setInbalance] = useState(false)
    const [error, setError] = useState("")
    const [challenge, setChallenge] = useState("");
    const [joinOpen, setJoinOpen] = useState(false)
    const [exitOpen, setExitOpen] = useState(false)
   // const [tokenUSDPriceMist, setTokenUSDPriceMist] = useState<number>(0)
    const [decimals, setDecimals] = useState<number>(0)
    const [coinName, setCoinName] = useState<string>("")
    const [buyProtocolFee, setBuyProtocolFee] = useState<number>(0)
    const [buySubjectFee, setBuySubjectFee] = useState<number>(0)
    const [paymentTokenMist, setPaymentTokenMist] = useState<number>(0)
    const [toBeBoughtPriceUSDMist, setToBeBoughtPriceUSDMist] = useState<number>(0)
    const [coinType, setCoinType] = useState<string>(`${SWALL_COINS_PACKAGE_ID}::sui_coin::SUI_COIN}`)
    const {mutateAsync: buyLicense, isPending: isBuying } = useLicenseBuyMutation(setError)

    //let coinType = `${SWALL_COINS_PACKAGE_ID}::${coinValue}::${coinValue.toUpperCase()}`

    useEffect(() => {
        const getData = async () => {
            let channelPool: any = await sui.getObject({
                id: channel?.channel_pool_id,
                options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true } 
            })
            //let coinType = channelPool.data?.content?.fields?.payment_token_type
            //console.log('coinType', coinType)
            //setCoinType(`0x${coinType}`)
            setCoinType(channel.payment_token_type)
            let coinData = await fetchPost("/api/coin/getkv", {
                typeName: channel.payment_token_type
            })
            if (!coinData) {
                throw new Error('Coin data not found')
            }
            setDecimals(coinData.decimals)
            setCoinName(coinData.name)
            let buyProtocolFee =  channelPool.data?.content?.fields?.param.fields.buy_protocol_fee
           // console.log('buyProtocolFee', buyProtocolFee)
            setBuyProtocolFee(buyProtocolFee)
            let buySubjectFee = channelPool.data?.content?.fields?.param.fields.buy_subject_fee
           // console.log('buySubjectFee', buySubjectFee)
            setBuySubjectFee(buySubjectFee)
        }
        getData()
    }, [coinType, channel])

    const onJoinOpenChange = (open: boolean) => {
        setJoinOpen(open)
    }

    const onExitOpenChange = (open: boolean) => {
        setExitOpen(open)
    }

    const onPaymentTokenMistChange = (value: number) => {
        setPaymentTokenMist(value)
    }

    // const onDecimalsChange = (value: number) => {
    //     setDecimals(value)
    // }

    // const onCoinValueChange = (value: string) => {
    //     setCoinValue(value)
    // }

    const onToBeBoughtPriceUSDMistChange = (value: number) => {
        setToBeBoughtPriceUSDMist(value)
    }

    const handleBuyConfirm = async () => {
        setInbalance(false)
        let balance = await sui.getBalance({owner: myProfile.multisig_address, coinType: coinType})
        // Get license price from channel pool
        // let channelPool: any = await sui.getObject({
        //     id: channel.channel_pool_id,
        //     options: {
        //         showContent: true
        //     }
        // })
        // console.log(channelPool.data?.content?.fields?.price)
        // let price = channelPool.data?.content?.fields?.price
        console.log('in balance', balance.totalBalance)
        console.log('required balance', paymentTokenMist)
        // TODO get license price
        if (parseInt(balance.totalBalance) < paymentTokenMist) {
            console.log('in balance', balance.totalBalance)
            console.log('required balance', paymentTokenMist)
            setInbalance(true)
            return 
        }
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
            onLoadingChange(true)
            let tx = await buyLicense({
                multisigAddress: myProfile.multisig_address,
                channel_package_object_id: channel.channel_package_id,
                channel_fee_object_id: channel.channel_fee_id,
                channel_pool_id: channel.channel_pool_id,
                channel_oracle_id: channel.channel_oracle_id,
                coin_count: balance.coinObjectCount.toString(),
                keyPair: localSession.ephemeralKeyPair,
                paymentTokenMist: paymentTokenMist.toString(),
                typeName: coinType
            })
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
            let licenseCreatedData = tx.license
            let licenseBody = { 
                pubkey: myProfile.pubkey,
                channel_digest: channel.digest,
                digest: tx.txDigest,
                current_address: user.wallet,
                owner: myProfile.multisig_address,
                channel_event_id: channel.event_id,
                channel_owner: channel.owner,
                license_id: licenseCreatedData.license_id,
                channel_pool_id: licenseCreatedData.channel_pool_id,
                price_token_mist: licenseCreatedData.price_mist,
                payment_token_type: licenseCreatedData.payment_token_type,
                channel_oracle_id: channel?.channel_oracle_id,
                channel_package_id: channel?.channel_package_id,
                interval_id: channel?.interval_id,
                type: LICENSE_TRANSACTION_TYPE.BUY,
                buy_protocol_fee: licenseCreatedData.buy_protocol_fee,
                buy_subject_fee: licenseCreatedData.buy_subject_fee,
                coefficient: licenseCreatedData.coefficient,
                timestamp_ms: licenseCreatedData.timestamp_ms,
                created_at: new Date(),
                updated_at: new Date(),
                status: LICENSE_STATUS.ACTIVE
            }
            let licenseDbRes = await fetchPost(`${API_HOST}${LICENSE_BUY_MUTATEDB_API_ROUTE}`, licenseBody)
            console.log(licenseDbRes)
            let totalRes = {
                multisigAddress: myProfile.multisig_address
            }
            let licenseKVBody = {
                license: licenseDbRes,
                multisigAddress: myProfile.multisig_address,
                channel_event_id: channel.event_id,
            }
            let licenseKVRes = await fetchPost(`${API_HOST}${LICENSE_MUTATEKV_API_ROUTE}`, licenseKVBody)
            console.log('in license kv', JSON.stringify(licenseKVRes))
            let licenseTotal = await fetchPost(`${LICENSE_ADDRESS_OVERVIEW_PLUS_KV_API_ROUTE}`, totalRes)
            console.log(licenseTotal)
            let channelReq = {
                licenseTokenPrice: convertWith4Decimals(paymentTokenMist, decimals),
                licenseUSDPrice: convertWith2Decimals(toBeBoughtPriceUSDMist, decimals),
                channel: channel.event_id
            }

            let licenseChannelTotal = await fetchPost(`${LICENSE_CHANNEL_OVERVIEW_PLUS_KV_API_ROUTE}`, channelReq)
           // console.log(licenseChannelTotal)
            window.location.reload()
           // window.location.replace(`${API_HOST}${CHANNEL_DETAILS_ROUTE}/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)

        } else {
            const { message } = await verifyRes.json();
            setError(message);
            onLoadingChange(false)
            setBuyConfirm(false)
        }
    }

    const onExit = async () => {
        let result = await fetchPost(MEMBER_EXIT_API_ROUTE, {
            pubkey: myProfile.pubkey,
            current_address: user.wallet,
            multisig_address: myProfile.multisig_address,
            channel_event_id: channel.event_id,
            status: MEMBER_STATUS.INACTIVE,
            created_at: new Date(),
            updated_at: new Date()
        })
        console.log('total', result)

        let memberKVBody = {
            multisigAddress: myProfile.multisig_address,
            channel_event_id: channel.event_id,
        }
        let memberKVRes = await fetchPost(`${API_HOST}${MEMBER_REMOVEKV_API_ROUTE}`, memberKVBody)
        console.log('in member kv', JSON.stringify(memberKVRes))


        // modify overview member total kv
        let memberResult = await fetchPost(MEMBER_ADDRESS_OVERVIEW_MINUS_KV_API_ROUTE, {
            multisigAddress: myProfile.multisig_address
        })
        console.log('memberResult', memberResult)

        window.location.reload()
       // window.location.replace(`${API_HOST}${CHANNEL_DETAILS_ROUTE}/${channel.event_id}/${channel.owner}/${myAddress}`)
    }

    const onJoin = async () => {
        let result = await fetchPost(MEMBER_JOIN_API_ROUTE, {
            pubkey: myProfile.pubkey,
            current_address: user.wallet,
            multisig_address: myProfile.multisig_address,
            channel_event_id: channel.event_id,
            status: MEMBER_STATUS.ACTIVE,
            created_at: new Date(),
            updated_at: new Date()
        })
        console.log('total', result)

        let memberKVBody = {
            member: result,
            multisigAddress: myProfile.multisig_address,
            channel_event_id: channel.event_id,
        }
        let memberKVRes = await fetchPost(`${API_HOST}${MEMBER_MUTATEKV_API_ROUTE}`, memberKVBody)
        console.log('in member kv', JSON.stringify(memberKVRes))


        // modify overview member total kv
        let memberResult = await fetchPost(MEMBER_ADDRESS_OVERVIEW_PLUS_KV_API_ROUTE, {
            multisigAddress: myProfile.multisig_address
        })
        console.log('memberResult', memberResult)
        
        window.location.reload()
    }

    const handleBuyLicense = () => {
        setInbalance(false)
        setBuyConfirm(true)
    }

    const handleCancelBuy = () => {
        setInbalance(false)
        setBuyConfirm(false)
    }

    return (
        <>
            {!isCreator && !isMember && !isLicenseHolder && <div className="w-screen px-4 flex justify-around items-center my-2">
                    <div onClick={() => setJoinOpen(true)} className="group flex flex-col items-center">
                        <IconButton onClick={() => setJoinOpen(true)}>
                            <MdOutlineGroupAdd className="w-6 h-6 text-white"/>
                        </IconButton>
                        <div className="text-sky text-xs font-normal font-default">Join</div>
                    </div>
                    <JoinDrawer
                        joinOpen={joinOpen}
                        onJoinOpenChange={onJoinOpenChange}
                        onJoinConfirm={onJoin}
                    />
                </div>}
            {!isCreator && isMember && isLicenseHolder && <div className="w-screen px-4 flex justify-around items-center my-2">
                            <div onClick={() => window.location.replace(`/chat/channel/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)} className="group flex flex-col items-center">
                                <IconButton onClick={() => window.location.replace(`/chat/channel/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)}>
                                    <IoChatboxOutline className="w-6 h-6 text-white"/>
                                </IconButton>
                                <div className="text-sky text-xs font-normal font-default">Chat</div>
                            </div>
                            <div onClick={() => window.location.replace (`${WALLET_HOME_ROUTE}/${myProfile.multisig_address}?channel_event_id=${channel.event_id}&activeIndex=2`)} className="group flex flex-col items-center">
                                <IconButton onClick={() => window.location.replace (`${WALLET_HOME_ROUTE}/${myProfile.multisig_address}?channel_event_id=${channel.event_id}&activeIndex=2`)}>
                                    <LuBookMinus className="w-6 h-6 text-white"/>
                                </IconButton>
                                <div className="text-sky text-sm font-normal font-default">Sell License</div>
                            </div>
                        </div>}
            {!isCreator && isMember && !isLicenseHolder && <div className="w-screen px-4 flex justify-around items-center my-2">
                            <div onClick={() => setExitOpen(true)} className="group flex flex-col items-center">
                                <IconButton onClick={() => setExitOpen(true)}>
                                    <MdOutlineGroupRemove className="w-6 h-6 text-white"/>
                                </IconButton>
                                <div className="text-sky text-xs font-normal font-default">Quit Channel</div>
                            </div>
                            <ExitDrawer
                                exitOpen={exitOpen}
                                onExitOpenChange={onExitOpenChange}
                                onExitConfirm={onExit}
                            />
                            <div onClick={handleBuyLicense}  className="group flex flex-col items-center">
                                <IconButton onClick={handleBuyLicense}>
                                    <LuBookPlus className="w-6 h-6 text-white"/>
                                </IconButton>
                                <div className="text-sky text-xs font-normal font-default">Buy License</div>
                            </div>
                            <BuyLicenseCountdownDrawer
                                isOpen={buyConfirm}
                                channel={channel}
                                inbalance={inbalance}
                                onInBalanceChange={setInbalance}
                                onClose={handleCancelBuy}
                                onConfirm={handleBuyConfirm}
                                initialCountdown={10} // Set initial countdown time
                                onPaymentTokenMistChange={onPaymentTokenMistChange}
                                decimals={decimals}
                                coinName={coinName}
                                buyProtocolFee={buyProtocolFee}
                                buySubjectFee={buySubjectFee}
                                coinType={coinType}
                                onToBeBoughtPriceUSDMistChange={onToBeBoughtPriceUSDMistChange}
                             />
                        </div>}
            {isCreator && isMember && !isLicenseHolder && <div className="w-screen px-4 flex justify-around items-center my-2">
                        <div onClick={() => window.location.replace(`${POST_CHANNEL_ROUTE}/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)} className="flex flex-col items-center">
                            <IconButton onClick={() => window.location.replace(`${POST_CHANNEL_ROUTE}/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)}>
                                <IoIosSend className="h-6 w-6 text-white"/>
                            </IconButton>
                            <div className="text-sky text-xs font-normal font-default">Post</div>
                        </div>
                        <div onClick={() => window.location.replace(`${CHAT_CHANNEL_ROUTE}/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)} className="flex flex-col items-center">
                            <IconButton onClick={() => window.location.replace(`${CHAT_CHANNEL_ROUTE}/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)}>
                                <IoChatboxOutline className="h-6 w-6 text-white"/>
                            </IconButton>
                            <div className="text-sky text-xs font-normal font-default">Chat</div>
                        </div>
                        <div onClick={handleBuyLicense} className="flex flex-col items-center">
                            <IconButton onClick={handleBuyLicense}>
                                <LuBookPlus className="h-6 w-6 text-white"/>
                            </IconButton>
                            <div className="text-sky text-xs font-normal font-default">Buy License</div>
                        </div>
                        <BuyLicenseCountdownDrawer
                            isOpen={buyConfirm}
                            channel={channel}
                            inbalance={inbalance}
                            onInBalanceChange={setInbalance}
                            onClose={handleCancelBuy}
                            onConfirm={handleBuyConfirm}
                            initialCountdown={10} // Set initial countdown time
                            onPaymentTokenMistChange={onPaymentTokenMistChange}
                            coinName={coinName}
                            coinType={coinType}
                            buyProtocolFee={buyProtocolFee}
                            buySubjectFee={buySubjectFee}
                            decimals={decimals}
                            onToBeBoughtPriceUSDMistChange={onToBeBoughtPriceUSDMistChange}
                        />
                    </div>}
                {isCreator && isMember && isLicenseHolder && <div className="w-screen px-4 flex justify-around items-center my-2">
                            <div onClick={() => window.location.replace(`${POST_CHANNEL_ROUTE}/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)} className="flex flex-col items-center hover:cursor-pointer">
                                <IconButton onClick={() => window.location.replace(`${POST_CHANNEL_ROUTE}/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)}>
                                    <IoIosSend className="h-6 w-6 text-white"/>
                                </IconButton>
                                <div className="text-sky text-xs font-normal font-default">Post</div>
                            </div>
                            <div onClick={() => window.location.replace(`${CHAT_CHANNEL_ROUTE}/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)} className="flex flex-col items-center hover:cursor-pointer">
                                <IconButton onClick={() => window.location.replace(`${CHAT_CHANNEL_ROUTE}/${channel.event_id}/${channel.owner}/${myProfile.multisig_address}`)}>
                                    <IoChatboxOutline className="h-6 w-6 text-white"/>
                                </IconButton>
                                <div className="text-sky text-xs font-normal font-default">Chat</div>
                            </div>
                            <div onClick={() => window.location.replace(`${WALLET_HOME_ROUTE}/${myProfile.multisig_address}?license_event_id=${license.event_id}&activeIndex=2&channel_event_id=${channel.event_id}`)} 
                            className="flex flex-col items-center hover:cursor-pointer  ">
                                <IconButton onClick={() => window.location.replace(`${WALLET_HOME_ROUTE}/${myProfile.multisig_address}?license_event_id=${license.event_id}&activeIndex=2&channel_event_id=${channel.event_id}`)}>
                                    <LuBookMinus className="h-6 w-6 text-white"/>
                                </IconButton>
                                <div className="text-sky group-hover:text-sky text-xs font-normal font-default">Sell License</div>
                            </div>
                        </div>}
            {error && (<div className="text-red-500 text-sm font-bold font-default text-center">{error}</div>)}
        </>
    )
}