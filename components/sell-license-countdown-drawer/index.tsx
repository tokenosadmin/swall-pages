import axios from "axios";
import { GAS_FEE, HOLD_TERM_FEE_PERCENT, HOLD_TERM_TIME, HOLD_TIGHT_TERM_FEE_PERCENT, LONG_TERM_FEE_PERCENT, LONG_TERM_TIME, MAXIMUM_SUBJECT_FEE, MINIMUM_SUBJECT_FEE, SELL_PROTOCOL_FEE, SHORT_TERM_FEE_PERCENT, SHORT_TERM_TIME, SUI_MIST, WALLET_HOME_ROUTE } from "const";
import { CHANNEL_ORACLE_OBJECT_ID } from "lib/api/move";
import { sui } from "lib/api/shinami";
import React, { useEffect, useState } from "react";
import { Drawer } from "vaul";
import ShortPrimaryButton from "../ui/short-primary-button";
import ShortSecondaryButton from "../ui/short-secondary-button";

interface SellLicenseCountdownDrawerProps {
    isOpen: boolean;
    licenseSelected: any;
    channel: any;
    onClose: () => void;
    onConfirm: (suiPrice: number) => void;
    initialCountdown: number;
}

const SellLicenseCountdownDrawer: React.FC<SellLicenseCountdownDrawerProps> = ({ isOpen, licenseSelected, channel, onClose, onConfirm, initialCountdown }) => {
    const [countdown, setCountdown] = useState(initialCountdown);
    const [price, setPrice] = useState<number>(0)
    const [toBeSoldPrice, setToBeSoldPrice] = useState<number>(0)
    const [subjectFee, setSubjectFee] = useState<number>(0)
    const [sellProtocolFee, setSellProtocolFee] = useState<number>(0)

    const getToBeSoldPrice = async () => {
        if (channel) {
            let channelPool: any = await sui.getObject({
                id: channel.channel_pool_id,
                options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true } 
            })
            //console.log(channelPool.data?.content?.fields?.last_price)
            //console.log(channelPool.data?.content?.fields?.param.fields.sell_protocol_fee)
            setToBeSoldPrice(channelPool.data?.content?.fields?.last_price)
            setSellProtocolFee(channelPool.data?.content?.fields?.param.fields.sell_protocol_fee)
        }
    }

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

    const getSubjectFee = async () => {
        const currentTimestamp = Date.now();
        const timeDifference = currentTimestamp - licenseSelected.timestamp_ms;
        //console.log(timeDifference)
        //const timeDifference = 864000001
        if (timeDifference < SHORT_TERM_TIME) {
            setSubjectFee(SHORT_TERM_FEE_PERCENT)
        } else if (timeDifference < LONG_TERM_TIME) {
            setSubjectFee(LONG_TERM_FEE_PERCENT)
        } else if (timeDifference < HOLD_TERM_TIME) {
            setSubjectFee(HOLD_TERM_FEE_PERCENT)
        } else {
            setSubjectFee(HOLD_TIGHT_TERM_FEE_PERCENT)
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
            getToBeSoldPrice()
            getSubjectFee()
            const countdownInterval = setInterval(() => {
                setCountdown(prevCountdown => {
                    if (prevCountdown <= 1) {
                        //clearInterval(countdownInterval);
                        getData(); // Fetch price when countdown ends
                        getToBeSoldPrice()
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
        <div className="">
            <Drawer.Root dismissible={false} open={isOpen}>
                <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 bg-gray-100" />
                <Drawer.Title className="text-white">Review license Sale</Drawer.Title>
                <Drawer.Content className="bg-purpple rounded-t-[10px] h-[90%] fixed bottom-0 left-0 right-0 px-5">
                    <div className="text-white text-xl font-bold font-default py-2">Review License Sale</div>
                    <div className="text-white text-base font-normal font-default">
                        Before proceeding, review the information to ensure everything is correct.
                    </div>
                    {/* {subjectFee} */}
                    <div className="shadow-lg rounded-xl bg-white mt-2 px-4">
                        <div className="flex justify-between py-2 border-b border-zinc-500">
                            <div className="text-zinc-500 text-sm font-normal font-default">Channel Name</div>
                            <div className="text-violet-950 text-sm font-normal font-default">{channel?.channel_name}</div>
                        </div>
                        <div className="flex justify-between mt-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">License Price ≈ $ { Math.round(price * toBeSoldPrice / SUI_MIST * 100) / 100} </div>
                            <div className="text-violet-950 text-sm font-normal font-default">{toBeSoldPrice / SUI_MIST} SUI</div>
                        </div>
                        <div className="text-sky text-xs font-normal font-default">
                            Price auto-refresh {countdown} seconds
                        </div>
                        <div className="flex justify-between mt-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">Channel Owner Profit Sharing ≈ ${ Math.round(price * toBeSoldPrice * (subjectFee / 100) / SUI_MIST * 10000) / 10000}</div>
                            <div className="text-violet-950 text-sm font-normal font-default">{toBeSoldPrice * (subjectFee / 100) / SUI_MIST} SUI</div>
                        </div>
                        {/* <div className="flex justify-between">
                            <div className="text-sky text-xs font-normal font-default">≈ { Math.round(price * MINIMUM_SUBJECT_FEE * toBeSoldPrice * 100) / 100} - { Math.round(price * MAXIMUM_SUBJECT_FEE * toBeSoldPrice * 100) / 100} USD</div>
                            <div className="text-volet-950 text-sm font-normal font-default">{ Math.round(MINIMUM_SUBJECT_FEE * toBeSoldPrice * 100) / 100}  - { Math.round(MAXIMUM_SUBJECT_FEE * toBeSoldPrice * 100) / 100} SUI</div>
                        </div> */}
                        <div className="flex justify-between mt-2">
                            <div className="text-zinc-500 text-sm font-normal font-default">Network Fee ≈ $ { Math.round(price * toBeSoldPrice/ SUI_MIST * (sellProtocolFee /100) * 10000) / 10000} </div>
                            <div className="text-violet-950 text-sm font-normal font-default">{ Math.round(toBeSoldPrice/ SUI_MIST * (sellProtocolFee /100) * 10000) / 10000} SUI</div>
                        </div>

                        <div className="flex justify-between mt-2 pb-2">
                            <div className="text-zinc-500 text-sm font-bold font-default">Net Amount (USD) ≈ $ { Math.round((toBeSoldPrice * price * (1 - sellProtocolFee / 100 - subjectFee / 100) / SUI_MIST) * 10000) / 10000} </div>
                            <div className="text-violet-950 text-sm font-normal font-default">{ Math.round((toBeSoldPrice * (1 - sellProtocolFee / 100 - subjectFee / 100) / SUI_MIST) * 10000) / 10000} SUI</div>
                        </div>
                    </div>
                    <div className="flex flex-col gap-y-2 mt-4">
                        <div className="text-white text-sm font-normal font-default">Note:</div>
                        <div className="text-white text-sm font-normal font-default">#Percentage of reward given to the campaign owner and referrer per referee’s claim. For details, visit our support page.</div>
                        <div className="text-white text-sm font-normal font-default">*Percentage of budget allocated for all referees. For details, visit our support page. </div>
                    </div>
                    <div className="flex justify-center mt-4 gap-x-4">
                        <ShortPrimaryButton onClick={() => onConfirm(price)}>
                            <div className="text-white text-center">Confirm</div>
                        </ShortPrimaryButton>
                        <ShortSecondaryButton onClick={onClose}>
                            <div className="text-purpple text-sm font-normal font-default">Cancel</div>
                        </ShortSecondaryButton>
                    </div>
                </Drawer.Content>
            </Drawer.Portal>
            </Drawer.Root>
        </div>
    );
};

export default SellLicenseCountdownDrawer;