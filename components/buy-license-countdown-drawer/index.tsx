import axios from "axios";
import { SELL_PROTOCOL_FEE, SUI_MIST, WALLET_HOME_ROUTE } from "const";
import { CHANNEL_ORACLE_OBJECT_ID } from "lib/api/move";
import { sui } from "lib/api/shinami";
import React, { useEffect, useState } from "react";
import { Drawer } from "vaul";

interface BuyLicenseCountdownDrawerProps {
    isOpen: boolean;
    channel: any;
    inbalance: boolean;
    onClose: () => void;
    onConfirm: (suiPrice: number) => void;
    initialCountdown: number;
}

const BuyLicenseCountdownDrawer: React.FC<BuyLicenseCountdownDrawerProps> = ({ isOpen, channel, onClose, onConfirm, initialCountdown, inbalance }) => {
    const [countdown, setCountdown] = useState(initialCountdown);
    const [toBeBoughtPrice, setToBeBoughtPrice] = useState<number>(0)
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
            console.log(channelPool.data?.content?.fields?.price)
            console.log(channelPool.data?.content?.fields?.param.fields.buy_protocol_fee)
            console.log(channelPool.data?.content?.fields?.param.fields.buy_subject_fee)
            setToBeBoughtPrice(channelPool.data?.content?.fields?.price)
            setBuyProtocolFee(channelPool.data?.content?.fields?.param.fields.buy_protocol_fee)
            setSubjectFee(channelPool.data?.content?.fields?.param.fields.buy_subject_fee)
        }
    }

    const getData = async () => {
        let suiUsePriceData: any= await sui.getObject({
            id: CHANNEL_ORACLE_OBJECT_ID,
            options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
        })
        console.log(suiUsePriceData.data?.content?.fields.price)
        let suiUSDMIST = suiUsePriceData.data?.content?.fields.price
        setPrice(suiUSDMIST / SUI_MIST)
    }

    useEffect(() => {
        if (isOpen) {
            setCountdown(initialCountdown); // Reset countdown when drawer is opened
            getData(); // Fetch price when drawer is opened
            getToBeBoughtPrice();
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
                    <div className="text-white text-xl font-bold font-default py-2">Payment confirm</div>
                    <div className="text-white text-base font-normal font-default">
                        Before proceeding, review the information to ensure everything is correct.
                    </div>
                    {/* <div className="shadow-lg rounded-xl bg-white mt-4 px-4">
                        <div className="flex justify-between py-2 border-b border-zinc-500">
                            <div className="text-zinc-500 text-sm font-normal font-default">Channel Name</div>
                            <div className="text-violet-950 text-sm font-normal font-default">{channelName}</div>
                        </div>
                        <div className="flex justify-between py-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">Channel Price ≈ { Math.round(price * 2 * 100) / 100} USD</div>
                            <div className="text-violet-950 text-sm font-normal font-default">2 SUI</div>
                        </div>
                        <div className="flex justify-between py-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">Network Fee ≈ { Math.round(price * 0.1 * 100) / 100} USD</div>
                            <div className="text-violet-950 text-sm font-normal font-default">0.1 SUI</div>
                        </div>
                        <div className="flex justify-between py-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">Gas Fee ≈ { Math.round(price * 0.1 * 100) / 100} USD</div>
                            <div className="text-violet-950 text-sm font-normal font-default">0.1 SUI</div>
                        </div>
                        <div className="flex justify-between py-2">
                            <div className="text-zinc-500 text-sm font-bold font-default">Total Amount ≈ { Math.round(price *  2.2 * 100) / 100} USD</div>
                            <div className="text-violet-950 text-sm font-normal font-default">2.2 SUI</div>
                        </div>
                    </div> */}
                    <div className="shadow-lg rounded-xl bg-white mt-2 px-4">
                        <div className="flex justify-between py-2 border-b border-zinc-500">
                            <div className="text-zinc-500 text-sm font-normal font-default">Channel Name</div>
                            <div className="text-violet-950 text-sm font-normal font-default">{channel?.channel_name}</div>
                        </div>
                        <div className="flex justify-between mt-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">License Price ≈ $ { Math.round(price * toBeBoughtPrice / SUI_MIST * 100) / 100} </div>
                            <div className="text-violet-950 text-sm font-normal font-default">{toBeBoughtPrice / SUI_MIST} SUI</div>
                        </div>
                        <div className="text-red-500 text-xs font-normal font-default">
                            Price auto-refresh {countdown} seconds
                        </div>
                        <div className="flex justify-between mt-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">Channel Owner Profit Sharing ≈ ${ Math.round(price * toBeBoughtPrice * (subjectFee / 100) / SUI_MIST * 10000) / 10000}</div>
                            <div className="text-violet-950 text-sm font-normal font-default">{ Math.round((toBeBoughtPrice * (subjectFee / 100) / SUI_MIST) * 10000) / 10000} SUI</div>
                        </div>
                        <div className="flex justify-between mt-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">Network Fee ≈ $ { Math.round(price * toBeBoughtPrice/ SUI_MIST * (buyProtocolFee /100) * 10000) / 10000} </div>
                            <div className="text-violet-950 text-sm font-normal font-default">{ Math.round(toBeBoughtPrice/ SUI_MIST * (buyProtocolFee /100) * 10000) / 10000} SUI</div>
                        </div>
                        <div className="flex justify-between mt-2 pb-2">
                            <div className="text-zinc-500 text-sm font-bold font-default">Net Amount (USD) ≈ $ { Math.round((toBeBoughtPrice * price * (1 - buyProtocolFee / 100 - subjectFee / 100) / SUI_MIST) * 10000) / 10000} </div>
                            <div className="text-violet-950 text-sm font-normal font-default">{ Math.round((toBeBoughtPrice * (1 - buyProtocolFee / 100 - subjectFee / 100) / SUI_MIST) * 10000) / 10000} SUI</div>
                        </div>
                    </div>
                    {/* <div className="text-white text-lg font-bold mt-4">
                        Time remaining: {countdown} seconds
                    </div> */}
                    {inbalance && <div>
                        <div className="text-red-600">Insufficient balance</div>
                        </div>}
                    <div className="flex justify-between mt-4">
                        {inbalance ? 
                            <button className="bg-sky py-3 rounded-xl" onClick={() => window.location.replace(`${WALLET_HOME_ROUTE}`)}>
                            <span className="font-bold text-white px-10">Top up</span>
                        </button>
                         : <button className="bg-sky py-3 rounded-xl" onClick={() => onConfirm(price)}>
                            <span className="font-bold text-white px-10">Confirm</span>
                        </button>}
                        
                        <button onClick={onClose} className="bg-white py-3 rounded-xl">
                            <span className="font-bold text-purpple px-10">Cancel</span>
                        </button>
                    </div>
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root>
    );
};

export default BuyLicenseCountdownDrawer;