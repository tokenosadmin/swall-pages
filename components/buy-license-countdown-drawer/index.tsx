import axios from "axios";
import { SELL_PROTOCOL_FEE, SUI_MIST, WALLET_HOME_ROUTE } from "const";
import { CHANNEL_ORACLE_OBJECT_ID, SWALL_COINS_PACKAGE_ID } from "lib/api/move";
import { sui } from "lib/api/shinami";
import React, { useEffect, useState } from "react";
import { Drawer } from "vaul";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";
import { fetchPost } from "~/client";
import { convertWith2Decimals, getMultiplier } from "~/utils";

interface BuyLicenseCountdownDrawerProps {
    isOpen: boolean;
    channel: any;
    inbalance: boolean;
    onClose: () => void;
    onConfirm: (suiPrice: number) => void;
    initialCountdown: number;
    onPaymentTokenMistChange: (value: number) => void;
    onDecimalsChange: (value: number) => void;
    onCoinTypeChange: (value: string) => void;
    onToBeBoughtPriceUSDMistChange: (value: number) => void;
}

const BuyLicenseCountdownDrawer: React.FC<BuyLicenseCountdownDrawerProps> = ({ isOpen, channel, 
    onClose, onConfirm, initialCountdown, inbalance, onPaymentTokenMistChange, onDecimalsChange, 
    onCoinTypeChange, onToBeBoughtPriceUSDMistChange }) => {
    const [countdown, setCountdown] = useState(initialCountdown);
    const [toBeBoughtPriceUSDMist, setToBeBoughtPriceUSDMist] = useState<number>(0)
    const [decimals, setDecimals] = useState<number>(0)
    const [tokenUSDPriceMist, setTokenUSDPriceMist] = useState<number>(0)
    const [paymentTokenMist, setPaymentTokenMist] = useState<number>(0)
    const [coinName, setCoinName] = useState<string>('')
    const [coinType, setCoinType] = useState<string>(`${SWALL_COINS_PACKAGE_ID}::sui_coin::SUI_COIN`)
    const [buyProtocolFee, setBuyProtocolFee] = useState<number>(0)
    const [subjectFee, setSubjectFee] = useState<number>(0)
    const [price, setPrice] = useState<number>(0)

    // const getData = async () => {
    //     const API_HOST2 = 'https://api.binance.com';
    //     try {
    //         const res = await axios.get(`${API_HOST2}/api/v3/ticker/price`);
    //         if (res.data && res.data.length > 0) {
    //             const pr = res.data.filter((p: any) => p.symbol === 'SUIUSDT');
    //             if (pr.length > 0) {
    //                 setPrice(pr[0].price);
    //             }
    //             console.log(pr[0].price)
    //         }
    //     } catch (err) {
    //         console.log(err);
    //     }
    // };

    const getToBeBoughtPrice = async () => {
        if (channel) {
            let channelPool: any = await sui.getObject({
                id: channel.channel_pool_id,
                options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true } 
            })
            setToBeBoughtPriceUSDMist(channelPool.data?.content?.fields?.current_price_usd_mist)
            setBuyProtocolFee(channelPool.data?.content?.fields?.param.fields.buy_protocol_fee)
            setSubjectFee(channelPool.data?.content?.fields?.param.fields.buy_subject_fee)
        }
    }

    // const getData = async () => {
    //     let suiUsePriceData: any= await sui.getObject({
    //         id: CHANNEL_ORACLE_OBJECT_ID,
    //         options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
    //     })
    //     console.log(suiUsePriceData.data?.content?.fields.price)
    //     let suiUSDMIST = suiUsePriceData.data?.content?.fields.price
    //     setPrice(suiUSDMIST / SUI_MIST)
    // }
    const handleCoinTypeChange = (value: string) => {
        setCoinType(value)
        onCoinTypeChange(value)
    }

    const getData = async () => {
        
        let coinData = await fetchPost("/api/coin/getkv", {
            typeName: coinType
        })
        if (!coinData) {
            throw new Error('Coin data not found')
        }
        console.log('in getData', coinData)
        let tokenUSDPriceMist = coinData.usd_price_mist
        setTokenUSDPriceMist(tokenUSDPriceMist)
        setDecimals(coinData.decimals)
        onDecimalsChange(coinData.decimals)
        setCoinName(coinData.name)

        let channelPool: any = await sui.getObject({
            id: channel?.channel_pool_id,
            options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true } 
        })
        let toBeBoughtPriceUSDMist = channelPool.data?.content?.fields?.current_price_usd_mist
        setToBeBoughtPriceUSDMist(toBeBoughtPriceUSDMist)
        onToBeBoughtPriceUSDMistChange(toBeBoughtPriceUSDMist)
        let buyProtocolFee = channel?.buy_protocol_fee
        setBuyProtocolFee(buyProtocolFee)
        let buySubjectFee = channel?.buy_subject_fee
        setSubjectFee(buySubjectFee)

        let multiplier = getMultiplier(decimals)
        let paymentTokenMistValue = toBeBoughtPriceUSDMist * multiplier / tokenUSDPriceMist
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
            //getToBeBoughtPrice();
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

    return (
        <Drawer.Root dismissible={false} open={isOpen}>
            <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                <Drawer.Title className="text-white">Payment</Drawer.Title>
                <Drawer.Content className="bg-purpple rounded-t-[10px] h-[70%] fixed bottom-0 left-0 right-0 px-5">
                    <div className="text-white text-xl-bold py-2">Payment confirm</div>
                    <div className="text-white text-base-normal">
                        Before proceeding, review the information to ensure everything is correct.
                    </div>
                    <div className="shadow-lg rounded-xl bg-white mt-2 px-4">
                        <div className="flex justify-between py-2 border-b border-zinc-500">
                            <div className="text-zinc-500 text-sm font-normal font-default">Channel Name</div>
                            <div className="text-violet-950 text-sm font-normal font-default">{channel?.channel_name}</div>
                        </div>
                        <div className="flex justify-between mt-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">License Price ≈ $ {toBeBoughtPriceUSDMist && convertWith2Decimals(toBeBoughtPriceUSDMist, decimals)} </div>
                            <div className="text-violet-950 text-sm font-normal font-default">{toBeBoughtPriceUSDMist && convertWith2Decimals(toBeBoughtPriceUSDMist, decimals)} {coinName}</div>
                        </div>
                        <div className="text-sky text-xs font-normal font-default">
                            Price auto-refresh {countdown} seconds
                        </div>
                        <div className="flex justify-between mt-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">Channel Owner Profit Sharing ≈ ${toBeBoughtPriceUSDMist && convertWith2Decimals(toBeBoughtPriceUSDMist * (subjectFee / 100), decimals)}</div>
                            <div className="text-violet-950 text-sm font-normal font-default">{paymentTokenMist && convertWith2Decimals(paymentTokenMist * (subjectFee / 100), decimals)} {coinName}</div>
                        </div>
                        <div className="flex justify-between mt-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">Network Fee ≈ $ {toBeBoughtPriceUSDMist && convertWith2Decimals(toBeBoughtPriceUSDMist * (buyProtocolFee / 100), decimals)} </div>
                            <div className="text-violet-950 text-sm font-normal font-default">{paymentTokenMist && convertWith2Decimals(paymentTokenMist * (buyProtocolFee / 100), decimals)} {coinName}</div>
                        </div>
                        <div className="flex justify-between mt-2 pb-2">
                            <div className="text-zinc-500 text-sm font-bold font-default">Net Amount (USD) ≈ $ {toBeBoughtPriceUSDMist && convertWith2Decimals(toBeBoughtPriceUSDMist * ((100 - buyProtocolFee - subjectFee) / 100), decimals)} </div>
                            <div className="text-violet-950 text-sm font-normal font-default">{paymentTokenMist && convertWith2Decimals(paymentTokenMist * ((100 - buyProtocolFee - subjectFee) / 100), decimals)} {coinName}</div>
                        </div>
                    </div>
                    <div className="flex flex-col gap-y-2 mt-4">
                        <div className="text-violet-950 text-xs font-normal font-default">Note:</div>
                        <div className="text-violet-950 text-xs font-normal font-default">#Percentage of reward given to the campaign owner and referrer per referee’s claim. For details, visit our support page.</div>
                        <div className="text-violet-950 text-xs font-normal font-default">*Percentage of budget allocated for all referees. For details, visit our support page. </div>
                    </div>
                    {inbalance && <div>
                        <div className="text-red-600">Insufficient balance</div>
                        </div>}
                    <div className="flex justify-center items-center gap-x-4 mt-4">
                        {inbalance ? 
                            <ShortPrimaryButton onClick={() => window.location.replace(`${WALLET_HOME_ROUTE}`)}>
                                <div className=" text-white text-center">Top up</div>
                            </ShortPrimaryButton>
                         : <ShortPrimaryButton onClick={() => onConfirm(price)}>
                                <div className=" text-white text-center">Confirm</div>
                            </ShortPrimaryButton>}
                        
                        <ShortSecondaryButton onClick={onClose}>
                            <div className=" text-violet-950 text-center">Cancel</div>
                        </ShortSecondaryButton>
                    </div>
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root>
    );
};

export default BuyLicenseCountdownDrawer;