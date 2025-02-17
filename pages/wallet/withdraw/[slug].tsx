import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { CheckCircleIcon, CheckIcon } from "@heroicons/react/24/outline";
import { FaTriangleExclamation } from "react-icons/fa6";
import { getPasskeyKV } from "client/passkey";
import { withZkLoginSessionRequired } from "lib/zklogin/client"
import { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { FaCamera } from "react-icons/fa";
import * as Checkbox from "@radix-ui/react-checkbox";
import { useEffect, useState } from "react";
import { NETWORK_FEE_PERCENT, SUI_MIST, WALLET_HOME_ROUTE, WITHDRAW_LIMIT_PER_DAY } from "const";
import { Drawer } from "vaul";
import { Transaction } from '@mysten/sui/transactions';
import axios from "axios";
import { sui } from "lib/api/shinami";
import { useWithdrawMutation } from "lib/hooks/api";
import WithdrawSecurityDrawer from "components/withdraw-security-drawer";
import { CHANNEL_ORACLE_OBJECT_ID, SWALL_COINS_PACKAGE_ID } from "lib/api/move";
import Loading from "components/loading";
import ShortPrimaryButton from "~/components/ui/short-primary-button";
import ShortSecondaryButton from "~/components/ui/short-secondary-button";
import BottomNav from "~/components/nav/BottomNav";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "~/components/ui/select"
import { getMultiplier } from "~/utils";
import { fetchPost } from "~/client";
import { convertWith2Decimals, convertWith4Decimals } from "~/utils";

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    let multisigAddress = slug
    let passkey = await getPasskeyKV(multisigAddress)
    return { props: { multisigAddress, passkey} };
}


export default withZkLoginSessionRequired( ({session, multisigAddress} : {session: any, multisigAddress: string}) => {

    const { user, localSession } = session
    const router = useRouter();
    const [checked, setChecked] = useState(true);
    const [recipientAddress, setRecipientAddress] = useState('');
    const [amount, setAmount] = useState('');
    const [walletType, setWalletType] = useState('');
    const [confirm, setConfirm] = useState(false);
    const [securityAlert, setSecurityAlert] = useState(false);
    //const [price, setPrice] = useState(0);
    const [withdrawLimitExceeded, setWithdrawLimitExceeded] = useState(false);
    const [insufficientBalance, setInsufficientBalance] = useState(false);
    const [suiUSDMIST, setSuiUSDMIST] = useState(0)
    const [error, setError] = useState<string | null>(null);
    const [coinType, setCoinType] = useState<string>(`${SWALL_COINS_PACKAGE_ID}::sui_coin::SUI_COIN`)
    const [coinName, setCoinName] = useState<string>("")
    const [tokenUSDPriceMist, setTokenUSDPriceMist] = useState<number>(0)
    const [decimals, setDecimals] = useState<number>(0)
    const [value, setValue] = useState<string>("sui_coin")
    const { mutate: withdrawMutate, isPending: isWithdrawPending } = useWithdrawMutation()

    useEffect(() => {
        const getData = async () => {
            // let API_HOST2 = 'https://api.binance.com'
            // axios
            //     .get(`${API_HOST2}/api/v3/ticker/price?symbol=SUIUSDT`)
            //     .then((res) => {
            //         console.log(JSON.stringify(res.data))
            //         if (res.data) {
            //             //let pr = res.data.filter((p: any) => p.symbol === 'SUIUSDT')
            //             //console.log(pr[0])
            //             setPrice(res.data.price)
            //         }
            //     })
            //     .catch((err) => console.log(err))
            // let suiUsePriceData: any= await sui.getObject({
            //     id: CHANNEL_ORACLE_OBJECT_ID,
            //     options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
            // })
            // console.log(suiUsePriceData.data?.content?.fields.price)
            // let suiUSDMIST = suiUsePriceData.data?.content?.fields.price
            // setSuiUSDMIST(suiUSDMIST)
            let newCoinType = `${SWALL_COINS_PACKAGE_ID}::${value}::${value.toUpperCase()}`
            setValue(value)
            setCoinType(newCoinType)
            console.log('value', value)
            console.log('coinType', newCoinType)
            //getData()
            let coinData = await fetchPost("/api/coin/getkv", {
                typeName: newCoinType
            })
            console.log('coinData', coinData)
            if (!coinData) {
                throw new Error('Coin data not found')
            }
            console.log('coinData.usd_price_mist', coinData.usd_price_mist)
            setTokenUSDPriceMist(coinData.usd_price_mist)
            setDecimals(coinData.decimals)
            setCoinName(coinData.name)
        }
        getData()
    }, [])

    const onCheckboxChange = () => {
        setError(null)
        setChecked(!checked)
    }

    const handleRecipientAddressChange = (e: any) => {
        setError(null)
        setRecipientAddress(e.target.value)
    }

    const handleAmountChange = (e: any) => {
        setError(null)
        setAmount(e.target.value)
    }

    const handleWalletTypeChange = (e: any) => {
        setError(null)
        setWalletType(e.target.value)
    }

    const handleNext = async () => {
        if (recipientAddress === '') {
            setError('Please enter a recipient address')
            return
        } 
        if (amount === '') {
            setError('Please enter an amount')
            return
        }
        if (walletType === '') {
            setError('Please enter a wallet type')
            return
        }
        let balance = await sui.getBalance({owner: multisigAddress, coinType: coinType})

        if (Number(balance.totalBalance) < Number(amount) * tokenUSDPriceMist) {
            setConfirm(true)
            setInsufficientBalance(true)
            return
        }
        let withdrawAmounts = await fetchPost("/api/transaction/getWithdrawAmounts", {
            myAddress: multisigAddress
        })
        console.log('withdrawAmounts', withdrawAmounts)
        let withdrawnAmount = 0
        if (withdrawAmounts.length > 0) {
            withdrawnAmount = withdrawAmounts.reduce((acc: number, curr: any) => acc + Number(curr.amount), 0)
        }
        console.log('withdrawnAmount', withdrawnAmount)
        if (withdrawnAmount > WITHDRAW_LIMIT_PER_DAY) {
            setConfirm(true)
            setWithdrawLimitExceeded(true)
            return
        }
        setConfirm(true)
    }

    // const handleConfirm = async () => {
    //     let coindata = await sui.getCoins({owner: multisigAddress})
    //     let balance = await sui.getBalance({owner: multisigAddress})
    //     let coin_count = balance.coinObjectCount.toString()

    //     const tx = new Transaction();
    //     tx.setSender(multisigAddress)
    //     const [amountCoin] = tx.splitCoins(tx.object(coindata.data[0].coinObjectId), [Number(amount) * SUI_MIST + SUI_MIST / 10])
    //     console.log(amountCoin)
    //     const [coin] = tx.splitCoins(tx.gas, [100]);
    //     //tx.setGasPayment([coin])
    //     tx.setGasBudget(SUI_MIST / 10);
    //     // tx.setGasOwner('0x0842d08d7ad533fd63a8b058eb0bb93daf762da81da5728222ce13800c82332e')
    //     //tx.transferObjects([coin], '0x0842d08d7ad533fd63a8b058eb0bb93daf762da81da5728222ce13800c82332e');
    //     tx.transferObjects([amountCoin], recipientAddress)
    //     await tx.build({ client: sui, onlyTransactionKind: false });
    //    // const sponsoredTx = Transaction.fromKind(kindBytes);

        

    //     const { bytes, signature } = await  tx.sign({ client: sui, signer: localSession.keyPair });
    //     let res = await sui.executeTransactionBlock({
    //         transactionBlock: bytes,
    //         signature,
    //         requestType: 'WaitForLocalExecution',
    //         options: {
    //             showEffects: true,
    //         },
    //     })
    //     console.log(res)
    // }

    const handleWithdraw = async () => {
        let balance = await sui.getBalance({owner: multisigAddress})
        let coin_count = balance.coinObjectCount.toString()
        let res = await withdrawMutate({
            multisigAddress: multisigAddress, 
            amount: amount, 
            recipientAddress: recipientAddress, 
            coin_count: coin_count,
            keyPair: localSession.ephemeralKeyPair
        })
        console.log(res)
        setConfirm(false)
        //window.location.replace(`${WALLET_HOME_ROUTE}`)
    }

    const handleCancel = () => {
        setConfirm(false)
        setWithdrawLimitExceeded(false)
        setInsufficientBalance(false)
    }

    const handleCoinSelect = async (value: string) => {
        let newCoinType = `${SWALL_COINS_PACKAGE_ID}::${value}::${value.toUpperCase()}`
        setValue(value)
        setCoinType(newCoinType)
        console.log('value', value)
        console.log('coinType', newCoinType)
        //getData()
        let coinData = await fetchPost("/api/coin/getkv", {
            typeName: newCoinType
        })
        console.log('coinData', coinData)
        if (!coinData) {
            throw new Error('Coin data not found')
        }
        console.log('coinData.usd_price_mist', coinData.usd_price_mist)
        setTokenUSDPriceMist(coinData.usd_price_mist)
        setDecimals(coinData.decimals)
        setCoinName(coinData.name)
        //onCoinTypeChange(coinType)
        //console.log('channelFeeUSD', typeof (channelFeeUSD), Number(channelFeeUSD))
       // let TOTAL_FEE_USD = Number(channelFeeUSD) + Number(channelFeeUSD) * NETWORK_FEE_PERCENT / 100
       // console.log('TOTAL_FEE_USD', TOTAL_FEE_USD)
       // let multiplier = getMultiplier(coinData.decimals)
       // let paymentTokenMistValue = Math.round(TOTAL_FEE_USD * multiplier * multiplier / coinData.usd_price_mist)
        //setPaymentTokenMist(paymentTokenMistValue)
        //onPaymentTokenMistChange(paymentTokenMistValue)
    }

    if (isWithdrawPending) {
        return <Loading text="Withdrawing..."/>
    }

    if (confirm) {
        return (
            <div className="w-screen h-auto">
                <div className="flex justify-between py-2 px-4">
                    <div onClick={() => router.push(`${WALLET_HOME_ROUTE}`)} className="text-violet-950 text-sm font-bold font-default leading-snug">
                        <ArrowLeftIcon className="w-5 h-5"/>
                    </div>
                    <div className="text-violet-950 text-lg font-bold font-default leading-snug">Withdraw Token</div>
                    <div className="">
                    </div>
                </div>
                <div className="px-4 flex flex-col gap-y-2">
                    <div className="text-violet-950 text-lg font-bold font-default leading-snug">Transaction Summary</div>
                    <div className="flex justify-between">
                        <div className="text-zinc-500 text-sm font-normal font-default leading-snug">Sending</div>
                        <div className="text-sm-normal">USD ${convertWith2Decimals(Number(amount) * tokenUSDPriceMist, decimals)}  {coinName} {convertWith4Decimals(Number(amount), 0)}</div>
                    </div>
                    <div className="flex justify-between">
                        <div className="text-zinc-500 text-sm font-normal font-default leading-snug">Network Fee</div>
                        <div className="text-sm-normal">- USD ${convertWith2Decimals(Number(amount) * tokenUSDPriceMist * NETWORK_FEE_PERCENT / 100, decimals)} {coinName} {convertWith4Decimals(Number(amount) * NETWORK_FEE_PERCENT / 100, 0)}</div>
                    </div>
                    {/* <div className="flex justify-between">
                        <div className="text-zinc-500 text-sm font-normal font-default leading-snug">Gas Fee</div>
                        <div className="text-violet-950 text-sm font-normal font-default leading-snug">- USD ${((suiUSDMIST / SUI_MIST) * 0.01).toFixed(2)} (0.01 SUI)</div>
                    </div> */}
                    <div className="flex justify-between border-b border-violet-950 pb-4">
                        <div className="text-zinc-500 text-sm font-bold font-default leading-snug">Total Amount</div>
                        <div className="text-sm-normal ">USD ${convertWith2Decimals(Number(amount) * tokenUSDPriceMist - Number(amount) * tokenUSDPriceMist * NETWORK_FEE_PERCENT / 100, decimals)} {coinName} {convertWith4Decimals(Number(amount) - Number(amount) * NETWORK_FEE_PERCENT / 100, 0)}</div>
                    </div>
                </div>
                <div className="px-4 mt-4 flex flex-col gap-y-2">
                    <div className="text-violet-950 text-lg font-bold font-default leading-snug">Wallet Details</div>
                    <div className="grid grid-cols-4">
                        <div className="text-zinc-500 text-sm-normal col-span-1">From</div>
                        <div className="text-violet-950 text-sm-normal col-span-3 break-words">{multisigAddress}</div>
                    </div>
                    <div className="grid grid-cols-4">
                        <div className="text-zinc-500 text-sm-normal col-span-1">To</div>
                        <div className="text-sm-normal col-span-3 break-words">{recipientAddress}</div>
                    </div>
                    {/* <div className="flex justify-between">
                        <div className="text-zinc-500 text-sm font-normal font-default leading-snug">Recipient/Wallet Name</div>
                        <div className="text-violet-950 text-sm font-normal font-default leading-snug">{recipientAddress}</div>
                    </div> */}
                    <div className="grid grid-cols-4">
                        <div className="text-sm-normal text-zinc-500 col-span-1">Wallet Type</div>
                        <div className="text-sm-normal col-span-3">{walletType}</div>
                    </div>
                    <div className="grid grid-cols-4">
                        <div className="text-sm-normal text-zinc-500 col-span-1">Testnet</div>
                        <div className="text-sm-normal col-span-3">{coinName}</div>
                    </div>
                </div>
                {withdrawLimitExceeded && (
                <div className="px-4 flex flex-col gap-y-2 mt-4">
                    <div className=" text-red-600 text-sm font-bold font-default">You’ve exceeded the daily withdrawal limit. Please adjust the amount to continue.</div>
                    <div className="text-red-600 text-sm font-normal font-default">For details on withdrawal limits, visit <a className="text-red-600 underline" href="https://swall.xyz/terms">Learn more.</a></div>
                </div>)}
                {insufficientBalance && (
                <div className="px-4 flex flex-col gap-y-2 mt-4">
                    <div className=" text-red-600 text-sm font-bold font-default">Insufficient balance. Please adjust the amount to continue.</div>
                </div>)}
                {/* <div className="flex justify-around mt-5">
                    {!withdrawLimitExceeded && !insufficientBalance && (
                    <button onClick={() => setSecurityAlert(true)} className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Withdraw</span>
                    </button>)}
                    {withdrawLimitExceeded && (
                    <button className="bg-sky/50 py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Withdraw</span>
                    </button>)}
                    {insufficientBalance && (
                    <button className="bg-sky py-3 rounded-xl">
                        <span className="font-bold text-white px-10">Topup</span>
                    </button>)}
                    <button onClick={handleCancel} className="border bg-white border-violet-950 py-3 rounded-xl">
                        <span className="font-bold text-violet-950 px-10">Cancel</span>
                    </button>
                </div> */}
                <div className="mt-5 flex justify-center gap-x-4">
                    {!withdrawLimitExceeded && !insufficientBalance && (
                    <ShortPrimaryButton onClick={() => setSecurityAlert(true)}>   
                        <div className="text-white text-center">Withdraw</div>
                    </ShortPrimaryButton>)}
                    {withdrawLimitExceeded && (
                    <ShortPrimaryButton onClick={() => {}}>   
                        <div className="text-white text-center">Withdraw</div>
                    </ShortPrimaryButton>)}
                    {insufficientBalance && (
                    <ShortPrimaryButton onClick={() => router.push(`${WALLET_HOME_ROUTE}/${multisigAddress}`)}>   
                        <div className="text-white text-center">Topup</div>
                    </ShortPrimaryButton>)}
                    <ShortSecondaryButton onClick={handleCancel}>
                        <div className="text-violet-950 text-center">Cancel</div>
                    </ShortSecondaryButton>
                </div>
                <WithdrawSecurityDrawer 
                    isOpen={securityAlert} 
                    onClose={() => setSecurityAlert(false)} 
                    onConfirm={handleWithdraw} 
                />
            </div>
        )
    }

    
    return (
        <div className="w-screen h-auto">
            <div className="flex justify-between py-2 px-4">
                <div onClick={()  => window.location.replace(`${WALLET_HOME_ROUTE}`)} className="text-violet-950 text-sm font-bold font-default leading-snug">
                    <ArrowLeftIcon className="w-5 h-5"/>
                </div>
                <div className="text-violet-950 text-lg font-bold font-default leading-snug">Withdraw Token</div>
                <div className="text-violet-950 text-sm font-bold font-default leading-snug">
                    {/* <HiOutlineChartSquareBar className="w-8 h-8"/> */}
                </div>
            </div>
            <div className="pb-4 px-4">
                <div className="text-violet-950 text-sm font-default leading-snug break-words w-full">
                You are withdrawing your SUI tokens through the SUI network. 
                Any SUI tokens sent to a non-SUI compatible address will be lost.<a className="underline" href="https://suiscan.xyz/sui-network-faq">Learn more.</a> 
                </div>
                {/* <div className="text-violet-950 text-sm font-default leading-snug">
                    Wallet Address
                </div>
                <div className="mt-2 flex gap-x-4 items-center">
                    <input onChange={handleWalletAddressChange} value={walletAddress} type="text" className="text-violet-950 text-sm font-default leading-snug p-2 w-full rounded-xl bg-gray-300 focus:outline-none"
                        placeholder="Enter your wallet address"
                    />
                    <div className="text-violet-950">
                        <FaCamera className="w-5 h-5"/>
                    </div>
                </div> */}
                <div className="text-violet-950 text-sm font-bold leading-snug mt-2">
                    Important: Sending assets to a non-SUI wallet will result in a permanent loss of assets. Please double-check your wallet address before proceeding.
                </div>
                <div className="text-violet-950 text-base font-bold font-default leading-snug mt-4">
                    Enter the amount:
                </div>
                <div className="flex gap-x-4 items-center mt-2">
                    {/* <div className="text-violet-950">
                        <div>SUI </div>
                    </div>   */}
                    <Select value={value} defaultValue="sui_coin" onValueChange={(value) => {
                                handleCoinSelect(value)
                            }}>
                                <SelectTrigger className="w-[150px] bg-white text-violet-950">
                                    <SelectValue placeholder="SUI TEST"/>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="sui_coin">SUI SWALL</SelectItem>
                                    <SelectItem value="stable_coin">USDC SWALL</SelectItem>
                                </SelectContent>
                            </Select>
                    <input onChange={handleAmountChange} value={amount} type="number" className="text-violet-950 text-sm font-default leading-snug p-2 w-full rounded-xl bg-gray-300"
                        placeholder="Enter amount"
                    />
                </div>
                <div className="text-violet-950 text-sm font-default leading-snug mt-2">
                    ≈ {convertWith2Decimals(Number(amount) * tokenUSDPriceMist, decimals)} USD
                </div>
                <div className="border-b my-4 border-violet-950">
                </div>
                <div className="flex items-center mt-2">
                    <Checkbox.Root
                        className="flex w-5 h-5 appearance-none items-center justify-center rounded bg-white border border-violet-950 outline-none hover:bg-violet3"
                        checked={checked} onCheckedChange={onCheckboxChange}
                        id="c1"
                    >
                        <Checkbox.Indicator className="text-violet11">
                        {checked && (
                            <CheckIcon className="w-4 h-4 text-violet-950"/>
                        )}
                        </Checkbox.Indicator>

                    </Checkbox.Root>
                    <label
                        className="pl-[15px] text-sm leading-none text-violet-950"
                        htmlFor="c1"
                    >
                        I am the owner of this wallet address.
                    </label>
                </div>
                <div className="text-violet-950 mt-4">
                    <div className="text-base font-bold font-default leading-snug">Recipient Address <span className="text-red-500">*</span></div>
                </div>  
                <input onChange={handleRecipientAddressChange} value={recipientAddress} type="text" className="text-violet-950 text-sm font-default mt-2
                leading-snug p-2 w-full rounded-xl bg-gray-300"
                    placeholder="Enter your wallet address"
                />
                <div className="text-violet-950 text-sm mt-4">
                    <div className="text-base font-bold font-default leading-snug">Wallet Type <span className="text-red-500">*</span></div>
                    <div>(Example: MetaMask, Trust, Binance, or Ledger.)</div>
                </div>  
                <input onChange={handleWalletTypeChange} value={walletType} type="text" className="text-violet-950 text-sm font-default leading-snug mt-2
                p-2 w-full rounded-xl bg-gray-300"
                    placeholder="Enter wallet type"
                /> 
            </div>
            {/* <div className="px-4">
                <div className="text-violet-950 text-sm font-default leading-snug mt-2">
                    Please provide the following information.
                </div>
                <div className="flex items-center mt-2">
                    <Checkbox.Root
                        className="flex w-5 h-5 appearance-none items-center justify-center rounded bg-white border border-violet-950 outline-none hover:bg-violet3"
                        checked={checked} onCheckedChange={onCheckboxChange}
                        id="c1"
                    >
                        <Checkbox.Indicator className="text-violet11">
                        {checked && (
                            <CheckIcon className="w-4 h-4 text-violet-950"/>
                        )}
                        </Checkbox.Indicator>

                    </Checkbox.Root>
                    <label
                        className="pl-[15px] text-sm leading-none text-violet-950"
                        htmlFor="c1"
                    >
                        I am the owner of this wallet address.
                    </label>
                </div>
                <div className="text-violet-950 mt-2">
                    <div>Recipient or Wallet Name <span className="text-red-500">*</span></div>
                </div>  
                <input type="text" className="text-violet-950 text-sm font-default mt-2
                leading-snug p-2 w-full rounded-xl bg-gray-300"
                    placeholder="Enter your wallet address"
                />
                <div className="text-violet-950 text-sm mt-2">
                    <div>Wallet Type <span className="text-red-500">*</span></div>
                    <div>(Example: MetaMask, Trust, Binance, or Ledger.)</div>
                </div>  
                <input type="text" className="text-violet-950 text-sm font-default leading-snug mt-2
                p-2 w-full rounded-xl bg-gray-300"
                    placeholder="Enter your wallet address"
                />
            </div> */}
            {error && <div className="text-red-500 text-sm font-default leading-snug mt-2 text-center">{error}</div>}
            <div className="mt-5 flex justify-center gap-x-4 pb-20">
                <ShortPrimaryButton onClick={handleNext}>   
                    <div className="text-violet-950 text-center">Next</div>
                </ShortPrimaryButton>
                <ShortSecondaryButton onClick={() => router.replace(`${WALLET_HOME_ROUTE}/${multisigAddress}`)}>
                    <div className="text-violet-950 text-center">Cancel</div>
                </ShortSecondaryButton>
            </div>
            <BottomNav index={4} user={user}/>
        </div>
    )
})