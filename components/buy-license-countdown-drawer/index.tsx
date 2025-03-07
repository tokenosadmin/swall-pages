import axios from "axios";
import { SELL_PROTOCOL_FEE, SUI_MIST, WALLET_HOME_ROUTE } from "const";
import { CHANNEL_ORACLE_OBJECT_ID, SWALL_COINS_PACKAGE_ID } from "lib/api/move";
import { sui } from "lib/api/shinami";
import React, { useEffect, useState } from "react";
import { Drawer } from "vaul";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";
import { fetchPost } from "~/client";
import { convertWith2Decimals, convertWith4Decimals, getMultiplier } from "~/utils";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "~/components/ui/select"

interface BuyLicenseCountdownDrawerProps {
    isOpen: boolean;
    channel: any;
    inbalance: boolean;
    onInBalanceChange: (inbalance: boolean) => void,
    onClose: () => void;
    onConfirm: () => void;
    initialCountdown: number;
    coinName: string;
    buyProtocolFee: number;
    buySubjectFee: number;
    decimals: number;
    onPaymentTokenMistChange: (value: number) => void;
    onToBeBoughtPriceUSDMistChange: (value: number) => void;
    coinType: string;
}

const BuyLicenseCountdownDrawer: React.FC<BuyLicenseCountdownDrawerProps> = ({ isOpen, channel, 
    onClose, onConfirm, initialCountdown, inbalance, onInBalanceChange, onPaymentTokenMistChange, 
    coinName, buyProtocolFee, buySubjectFee, decimals, onToBeBoughtPriceUSDMistChange, coinType }) => {
    const [countdown, setCountdown] = useState(initialCountdown);
    const [toBeBoughtPriceUSDMist, setToBeBoughtPriceUSDMist] = useState<number>(0)
    const [paymentTokenMist, setPaymentTokenMist] = useState<number>(0)

    console.log('coinType', coinType)

  

    const getData = async (coinType: string) => {

        console.log('coinType in getData', coinType)
        let coinData = await fetchPost("/api/coin/getkv", {
            typeName: coinType
        })
        if (!coinData) {
            throw new Error('Coin data not found')
        }
       // console.log('in getData', coinData)
       // onCoinTypeChange(newCoinType)
        let tokenUSDPriceMist = coinData.usd_price_mist

        let channelPool: any = await sui.getObject({
            id: channel?.channel_pool_id,
            options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true } 
        })
        let toBeBoughtPriceUSDMist = channelPool.data?.content?.fields?.current_price_usd_mist
        
        setToBeBoughtPriceUSDMist(toBeBoughtPriceUSDMist)
        onToBeBoughtPriceUSDMistChange(toBeBoughtPriceUSDMist)
       // let buyProtocolFee = channelPool.data?.content?.fields?.param.fields.buy_protocol_fee
       // console.log('buyProtocolFee', buyProtocolFee)
        //setBuyProtocolFee(buyProtocolFee)
       // let buySubjectFee = channelPool.data?.content?.fields?.param.fields.buy_subject_fee
       // console.log('buySubjectFee', buySubjectFee)
        //setSubjectFee(buySubjectFee)

        let multiplier = getMultiplier(decimals)
        console.log('in getData toBeBoughtPriceUSDMist', toBeBoughtPriceUSDMist)
        console.log('in getData multiplier', multiplier)
        console.log('in getData tokenUSDPriceMist', tokenUSDPriceMist)
        let paymentTokenMistValue = Math.round(toBeBoughtPriceUSDMist * multiplier / tokenUSDPriceMist)
        console.log('in getData paymentTokenMistValue', paymentTokenMistValue)
        console.log('in getData paymentTokenMistValue / decimals', convertWith4Decimals(paymentTokenMistValue, decimals))
        setPaymentTokenMist(paymentTokenMistValue)
        onPaymentTokenMistChange(paymentTokenMistValue)
    }

    useEffect(() => {
        if (isOpen) {
            setCountdown(initialCountdown); // Reset countdown when drawer is opened
            getData(coinType); // Fetch price when drawer is opened
            //getToBeBoughtPrice();
            const countdownInterval = setInterval(() => {
                setCountdown(prevCountdown => {
                    if (prevCountdown <= 1) {
                        //clearInterval(countdownInterval);
                        getData(coinType); // Fetch price when countdown ends
                        //setCountdown(initialCountdown); // Restart countdown
                        return initialCountdown;
                    }
                    return prevCountdown - 1;
                });
            }, 1000);

            return () => clearInterval(countdownInterval);
        }
    }, [isOpen, initialCountdown, coinType]);

    return (
        <Drawer.Root dismissible={false} open={isOpen}>
            <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                <Drawer.Title className="text-white">Payment</Drawer.Title>
                <Drawer.Content className="bg-purpple rounded-t-[10px] h-[70%] fixed bottom-0 left-0 right-0 px-5">
                    <div className="text-white text-xl-bold py-2">Payment Confirmation</div>
                    <div className="text-white text-base-normal">
                        Before proceeding, review the information to ensure everything is correct.
                    </div>
                    {/* <div className="mt-2">
                        <Select value={coinValue} defaultValue="sui_coin" onValueChange={(value) => {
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
                    </div> */}
                    <div className="shadow-lg rounded-xl bg-white mt-2 px-4">
                        <div className="flex justify-between py-2 border-b border-zinc-500">
                            <div className="text-zinc-500 text-sm font-normal font-default">Channel Name</div>
                            <div className="text-violet-950 text-sm font-normal font-default">{channel?.channel_name}</div>
                        </div>
                        <div className="flex justify-between mt-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">License Price ≈ $ {toBeBoughtPriceUSDMist && convertWith4Decimals(toBeBoughtPriceUSDMist, decimals)} </div>
                            <div className="text-violet-950 text-sm font-normal font-default">{paymentTokenMist && convertWith4Decimals(paymentTokenMist, decimals)} {coinName}</div>
                        </div>
                        <div className="text-sky text-xs font-normal font-default">
                            Price auto-refresh {countdown} seconds
                        </div>
                        <div className="flex justify-between mt-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">Channel Owner Profit Sharing ≈ ${toBeBoughtPriceUSDMist && convertWith4Decimals(toBeBoughtPriceUSDMist * (buySubjectFee / 100), decimals)}</div>
                            <div className="text-violet-950 text-sm font-normal font-default">{paymentTokenMist && convertWith4Decimals(paymentTokenMist * (buySubjectFee / 100), decimals)} {coinName}</div>
                        </div>
                        <div className="flex justify-between mt-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">Network Fee ≈ $ {toBeBoughtPriceUSDMist && convertWith4Decimals(toBeBoughtPriceUSDMist * (buyProtocolFee / 100), decimals)} </div>
                            <div className="text-violet-950 text-sm font-normal font-default">{paymentTokenMist && convertWith4Decimals(paymentTokenMist * buyProtocolFee / 100, decimals)} {coinName}</div>
                        </div>
                        <div className="flex justify-between mt-2 pb-2">
                                <div className="text-zinc-500 text-sm font-bold font-default">Net Amount (USD) ≈ $ {toBeBoughtPriceUSDMist && convertWith4Decimals(toBeBoughtPriceUSDMist * ((100 - buyProtocolFee - buySubjectFee) / 100), decimals)} </div>
                            <div className="text-violet-950 text-sm font-normal font-default">{paymentTokenMist && convertWith4Decimals(paymentTokenMist * ((100 - buyProtocolFee - buySubjectFee) / 100), decimals)} {coinName}</div>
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
                         : <ShortPrimaryButton onClick={() => onConfirm()}>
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