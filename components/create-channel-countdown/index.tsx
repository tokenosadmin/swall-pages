import axios from "axios";
import ChannelFeeStructure from "components/channel-fee-structure";
import { NETWORK_FEE_PERCENT, SUI_MIST, WALLET_HOME_ROUTE } from "const";
import { CHANNEL_ORACLE_OBJECT_ID, CHANNEL_PROTOCOL_FEE_OBJECT_ID, SWALL_COINS_PACKAGE_ID } from "lib/api/move";
import { sui } from "lib/api/shinami";
import React, { useEffect, useState } from "react";
import { Drawer } from "vaul";
import { fetchPost } from "~/client";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";
import { convertWith2Decimals, getMultiplier } from "~/utils";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "~/components/ui/select"

interface CountdownDrawerProps {
    isOpen: boolean;
    channelName: string;
    inbalance: boolean;
    onInBalanceChange: (value: boolean) => void;
    onClose: () => void;
    onConfirm: () => void;
    initialCountdown: number;
    channelFeeUSD: number;
    onTokenUSDPriceMistChange: (value: number) => void;
    onDecimalsChange: (value: number) => void;
    onPaymentTokenMistChange: (value: number) => void;
    onCoinTypeChange: (value: string) => void;
}

const CreateChannelCountdownDrawer: React.FC<CountdownDrawerProps> = ({ isOpen, channelName,
    onClose, onConfirm, initialCountdown, channelFeeUSD, inbalance, onInBalanceChange, onTokenUSDPriceMistChange,
    onDecimalsChange, onPaymentTokenMistChange, onCoinTypeChange }) => {
    const [countdown, setCountdown] = useState(initialCountdown);
    const [tokenUSDPriceMist, setTokenUSDPriceMist] = useState<number>(0)
    const [decimals, setDecimals] = useState<number>(0)
    const [paymentTokenMist, setPaymentTokenMist] = useState<number>(0)
    const [coinType, setCoinType] = useState<string>(`${SWALL_COINS_PACKAGE_ID}::sui_coin::SUI_COIN`)
    const [coinName, setCoinName] = useState<string>("")
    const [value, setValue] = useState<string>("")

    
     //let paymentTokenMist = 0

    // const onPaymentTokenMistChange = (value: number) => {
    //     setPaymentTokenMist(value)
    // }

    const getData = async () => {
        // let suiUsePriceData: any= await sui.getObject({
        //     id: CHANNEL_ORACLE_OBJECT_ID,
        //     options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
        // })
        // console.log(suiUsePriceData.data?.content?.fields.price)
        // let suiUSDMIST = suiUsePriceData.data?.content?.fields.price
        // setPrice(suiUSDMIST / SUI_MIST)
       //let sui_coin_type = `${SWALL_COINS_PACKAGE_ID}::sui_coin::SUI_COIN`
       console.log('coinType', coinType)
        let coinData = await fetchPost("/api/coin/getkv", {
            typeName: coinType
        })
        console.log('coinData', coinData)
        if (!coinData) {
            throw new Error('Coin data not found')
        }
        // console.log('in getData', coinData)
        setTokenUSDPriceMist(coinData.usd_price_mist)
        setDecimals(coinData.decimals)
        onTokenUSDPriceMistChange(coinData.usd_price_mist)
        onDecimalsChange(coinData.decimals)
        setCoinName(coinData.name)
        //onCoinTypeChange(coinType)
        //console.log('channelFeeUSD', typeof (channelFeeUSD), Number(channelFeeUSD))
        let TOTAL_FEE_USD = Number(channelFeeUSD) + Number(channelFeeUSD) * NETWORK_FEE_PERCENT / 100
        console.log('TOTAL_FEE_USD', TOTAL_FEE_USD)
        let multiplier = getMultiplier(coinData.decimals)
        console.log('multiplier', multiplier)
        let paymentTokenMistValue = Math.round(TOTAL_FEE_USD * multiplier * multiplier / coinData.usd_price_mist)
        console.log('paymentTokenMistValue', paymentTokenMistValue)
        setPaymentTokenMist(paymentTokenMistValue)
        onPaymentTokenMistChange(paymentTokenMistValue)

        // let balance = await sui.getBalance({owner: myAddress, coinType: coinType})
        // console.log('required balance', paymentTokenMist)
        // if (parseInt(balance.totalBalance) < paymentTokenMist) {
        //     console.log('in balance', balance.totalBalance)
        //     setInbalance(true)
        //     return 
        // }
    }

    useEffect(() => {
        if (isOpen) {
            setCountdown(initialCountdown); // Reset countdown when drawer is opened
            getData(); // Fetch price when drawer is opened

            const countdownInterval = setInterval(() => {
                setCountdown(prevCountdown => {
                    if (prevCountdown <= 1) {
                        //clearInterval(countdownInterval);
                        getData(); // Fetch price when countdown ends
                        //setCountdown(initialCountdown); // Restart countdown
                        return initialCountdown;
                    }
                    return prevCountdown - 1;
                });
            }, 1000);

            return () => clearInterval(countdownInterval);
        }
    }, [isOpen, initialCountdown]);

    const handleCoinSelect = async (value: string) => {
        let newCoinType = `${SWALL_COINS_PACKAGE_ID}::${value}::${value.toUpperCase()}`
        onInBalanceChange(false)
        setValue(value)
        setCoinType(newCoinType)
        onCoinTypeChange(newCoinType)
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
        // console.log('in getData', coinData)
        setTokenUSDPriceMist(coinData.usd_price_mist)
        setDecimals(coinData.decimals)
        onTokenUSDPriceMistChange(coinData.usd_price_mist)
        onDecimalsChange(coinData.decimals)
        setCoinName(coinData.name)
        //onCoinTypeChange(coinType)
        //console.log('channelFeeUSD', typeof (channelFeeUSD), Number(channelFeeUSD))
        let TOTAL_FEE_USD = Number(channelFeeUSD) + Number(channelFeeUSD) * NETWORK_FEE_PERCENT / 100
       // console.log('TOTAL_FEE_USD', TOTAL_FEE_USD)
        let multiplier = getMultiplier(coinData.decimals)
        let paymentTokenMistValue = Math.round(TOTAL_FEE_USD * multiplier * multiplier / coinData.usd_price_mist)
        setPaymentTokenMist(paymentTokenMistValue)
        onPaymentTokenMistChange(paymentTokenMistValue)
    }

    return (
        <Drawer.Root dismissible={false} open={isOpen}>
            <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                <Drawer.Title className="text-white">Payment</Drawer.Title>
                <Drawer.Content className="bg-purpple rounded-t-[10px] h-[80%] fixed bottom-0 left-0 right-0 px-5 aria-describedby={undefined}">
                        <div className="text-white text-xl font-bold font-default py-2">Confirm</div>
                        <div className="text-white text-base font-normal font-default">
                            Before proceeding, review the information to ensure everything is correct.
                        </div>
                        <div className="mt-2">
                            <Select value={value} defaultValue="sui_coin" onValueChange={(value) => {
                                handleCoinSelect(value)
                            }}>
                                <SelectTrigger className="w-[150px] bg-white text-violet-950">
                                    <SelectValue placeholder="SUI TEST"/>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="sui_coin">SUI TEST</SelectItem>
                                    <SelectItem value="stable_coin">USD COIN</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <ChannelFeeStructure channelName={channelName} decimals={decimals} tokenUSDPriceMist={tokenUSDPriceMist}
                        channelFeeUSD={channelFeeUSD} coinName={coinName}/>
                        <div className="text-white text-lg font-bold mt-4">
                            Time remaining: {countdown} seconds
                        </div>
                        {inbalance && <div>
                            <div className="text-red-600">Insufficient balance</div>
                            </div>}
                        <div className="flex justify-center items-center gap-x-4 mt-4">
                            {inbalance ? 
                                <ShortPrimaryButton onClick={() => window.location.replace(`${WALLET_HOME_ROUTE}`)}>
                                    <span className="font-bold text-white px-10">Top Up</span>
                                </ShortPrimaryButton>
                            : <ShortPrimaryButton onClick={() => onConfirm()}>
                                <span className="font-bold text-white">Confirm</span>
                            </ShortPrimaryButton>}
                            <ShortSecondaryButton onClick={onClose}>
                                <span className="font-bold text-purpple">Cancel</span>
                            </ShortSecondaryButton>
                        </div>
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root>
    );
};

export default CreateChannelCountdownDrawer;