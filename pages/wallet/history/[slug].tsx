import { withZkLoginSessionRequired } from "lib/zklogin/client";
import * as React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import * as ToggleGroup from '@radix-ui/react-toggle-group';
import { HiArrowNarrowLeft } from "react-icons/hi";
import { useEffect, useState } from "react";
import { sui } from "lib/hooks/sui";
import { GetServerSideProps } from "next";
import { getFullnodeUrl, SuiClient } from '@mysten/sui/client';
import axios from "axios";
import { useRouter } from "next/router";
import { WALLET_HOME_ROUTE } from "const";
import { FaArrowLeft } from "react-icons/fa";
import { CAMPAIGN_ORACLE_OBJECT_ID } from "~/lib/api/move";
import { convertSUIMistToUSD } from "~/utils";
import { getProfileKV } from "~/client";
import BottomNav from "~/components/nav/BottomNav";

const data = [
    {
      name: '1 Aug',
      balance: '1000',
    //   pv: 2400,
    //   amt: 2400,
    },
    {
      name: '2 Aug',
      balance: 3000,
    //   pv: 1398,
    //   amt: 2210,
    },
    {
      name: '3 Aug',
      balance: 2000,
    //   pv: 9800,
    //   amt: 2290,
    },
    {
      name: '4 Aug',
      balance: 2780,
      pv: 3908,
      amt: 2000,
    },
    {
      name: '5 Aug',
      balance: 1890,
      pv: 4800,
      amt: 2181,
    },
    {
      name: '6 Aug',
      balance: 2390,
      pv: 3800,
      amt: 2500,
    },
    {
      name: '7 Aug',
      balance: 3490,
      pv: 4300,
      amt: 2100,
    },
];

const data_activity: any[] = [
            // {id: 1, out: true, in: false, type: 'withdraw', timestamp: '09:09:09 AM', amount: '8000', price: '1.2', status: 'Completed'},
            // {id: 1, out: false, in: true, type:'Deposit', timestamp: '09:09:09 AM', amount: '8000', price: '1.2', status: 'Completed'},
            // {id: 1, out: true, in: false, type:'Deposit', timestamp: '09:09:09 AM', amount: '8000', price: '1.2', status: 'Completed'},
            // {id: 1, out: false, in: true, type:'Deposit', timestamp: '09:09:09 AM', amount: '8000', price: '1.2', status: 'Completed'},
            // {id: 1, out: true, in: false, type:'Deposit', timestamp: '09:09:09 AM', amount: '8000', price: '1.2', status: 'Completed'},
            // {id: 1, out: false, in: true, type:'Deposit', timestamp: '09:09:09 AM', amount: '8000', price: '1.2', status: 'Completed'}
]

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            // <div className="custom-tooltip">
                <p className="text-yellow border-2 border-yellow px-2 py-1 rounded-2xl">{`${label} : ${payload[0].value}`}</p>
               // <p className="intro">{getIntroOfPage(label)}</p>
               // <p className="desc">Anything you want can be displayed here.</p>
            //</div>
        );
    }
    return null;
}
const toggleGroupItemClasses = 'text-white flex items-center justify-center text-base p-2 leading-4 focus:outline-none font-normal font-default font-semibold';

export const getServerSideProps: GetServerSideProps = async (context: any) => {
    //console.log('in account slug ' + JSON.stringify(context.query))
    const { slug } = context.params as { slug: string };
    // let redirectTo = ''
    // if ( context.query.redirectTo ) {
    //   redirectTo = context.query.redirectTo as string
    //   console.log('in redirect redirectTo ' + redirectTo)
    // }
    let defaultIndex = 0
    if (context.query.activeIndex) {
        defaultIndex = context.query.activeIndex as number
    }
    let myAddress = slug
    let myProfile = null
    let myProfileRes = await getProfileKV(myAddress)
    if (myProfileRes) {
        myProfile = myProfileRes
    }
    return { props: { myAddress, defaultIndex: defaultIndex, myProfile: myProfile } };

}

export default withZkLoginSessionRequired(({session, myAddress, myProfile} : {session: any, myAddress: string, myProfile: any}) => {

    const [value, setValue] = React.useState('')
    const [txs, setTxs] = useState<any[]>([]);
    const router = useRouter()
    const [toCursor, setToCursor] = useState<string>('')
    const [fromCursor, setFromCursor] = useState<string>('')
    const [suiUSDMIST, setSuiUSDMIST] = useState(0)
    const [channel, setChannel] = useState<any>(null)
    const [fiatBalance, setFiatBalance] = useState(0)
    const [balance, setBalance] = useState(0)

    const getSUIAmount = (amount: string, price: string) => {

        return (Number(amount) / Number(price)).toFixed(2)
    }

    useEffect(() => {
        const getPrice = async () => {
            // let API_HOST2 = 'https://api.binance.com'
            // axios
            //     .get(`${API_HOST2}/api/v3/ticker/price?symbol=SUIUSDT`)
            //     .then((res) => {
            //         if (res.data) {
            //             //let pr = res.data.filter((p: any) => p.symbol === 'SUIUSDT')
            //             //console.log(pr[0].price)
            //             setPrice(res.data.price)
            //         }
            //     // setPrice(res.data)
            //     })
            //     .catch((err) => console.log(err))

            let suiUsePriceData: any= await sui.getObject({
                id: CAMPAIGN_ORACLE_OBJECT_ID,
                options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true }
            })
            console.log(suiUsePriceData.data?.content?.fields.price)
            let suiUSDMIST = suiUsePriceData.data?.content?.fields.price
            setSuiUSDMIST(suiUSDMIST)
            
            let balance = await sui.getBalance({owner: myProfile.multisig_address})
            if (balance) {
                //console.log('balance', balance.totalBalance)
                setBalance(Number(balance.totalBalance))
            }
            setFiatBalance(Number(convertSUIMistToUSD(Number(balance.totalBalance), suiUSDMIST)))
        }
        getPrice()
    }, [balance])

    useEffect(() => {
        const getTx = async () => { 
            //console.log(multisigAddress)
            const toTx = await sui.queryTransactionBlocks({
                filter: {
                    ToAddress: myAddress
                }
            })
            const fromTx = await sui.queryTransactionBlocks({
                filter: {
                    FromAddress: myAddress
                }
            })
            // let txs = []
            console.log(toTx.data)
            if (toTx.data.length > 0) {
                for (let i = 0; i < toTx.data.length; i++) {
                    let digest = toTx.data[i].digest   
                    let tx = await sui.getTransactionBlock({
                        digest: 'BcHz5dSgPEZGZVmvPSg7uHCDcyduqUGdgAjAqhK9gnYU',
                        options: {
                            "showInput": true,
                            "showRawInput": true,
                            "showEffects": true,
                            "showEvents": true,
                            "showObjectChanges": true,
                            "showBalanceChanges": true,
                            "showRawEffects": true
                        }
                    })
                    //console.log(tx)
                    txs.push(tx)
                    setTxs((prevItems) => [...prevItems, ...txs])
                }
                //console.log(fromTx)
                if (fromTx.data.length > 0) {
                    //let txs = []
                    for (let i = 0; i < fromTx.data.length; i++) {
                        let digest = fromTx.data[i].digest   
                        let tx = await sui.getTransactionBlock({
                            digest: digest,
                            options: {
                                "showInput": true,
                                "showRawInput": true,
                                "showEffects": true,
                                "showEvents": true,
                                "showObjectChanges": true,
                                // "showBalanceChanges": true,
                                "showRawEffects": true
                            }
                        })
                    // console.log(tx)
                        txs.push(tx)
                    }
                    //setTxs((prevItems) => [...prevItems, ...txs])
                }
            }
        }
        getTx()
    }, [])

    const handleLoadMore = async () => {
        console.log('load more')
        if (toCursor) {
            const toTx = await sui.queryTransactionBlocks({
                filter: {
                // FromOrToAddress: {
                //     addr: multisigAddress
                // }
                ToAddress: myAddress
            }
            })
            let newToCursor = toTx.nextCursor

            const fromTx = await sui.queryTransactionBlocks({
            filter: {
                // FromOrToAddress: {
                //     addr: multisigAddress
                // }
                FromAddress: myAddress
            }
            })
            let newFromCursor = fromTx.nextCursor
        }
    }

    return (
    <div className='w-screen h-auto'>
        <div className="bg-yellow pb-20">
            <div className="flex justify-between items-center p-2">
                <div onClick={() => router.push(`${WALLET_HOME_ROUTE}/${myAddress}`)} className="text-violet-950 text-base font-bold font-default leading-snug">
                    <FaArrowLeft className="w-5 h-5"/>
                </div>
                <div className="text-violet-950 text-base font-bold font-default leading-snug">
                    Wallet Activities
                </div>
                <div></div>
            </div>
            {/* <div className='flex justify-end pr-4 mt-4 border-b-2 border-sky'>
                <ToggleGroup.Root
                    className="inline-flex bg-sky rounded-sm"
                    type="single"
                    defaultValue="ALL"
                    aria-label="Text alignment"
                >
                    {/* <ToggleGroup.Item onClick={() => setValue('1D')} className={toggleGroupItemClasses} value="1D" aria-label="Left aligned">
                    1D
                    </ToggleGroup.Item>
                    <ToggleGroup.Item onClick={() => setValue('7D')} className={toggleGroupItemClasses} value="7D" aria-label="Center aligned">
                    7D
                    </ToggleGroup.Item>
                    <ToggleGroup.Item onClick={() => setValue('30D')} className={toggleGroupItemClasses} value="30D" aria-label="Right aligned">
                    30D
                    </ToggleGroup.Item>
                    <ToggleGroup.Item onClick={() => setValue('1Y')} className={toggleGroupItemClasses} value="1Y" aria-label="Right aligned">
                    1Y
                    </ToggleGroup.Item> */}
                    {/* <ToggleGroup.Item onClick={() => setValue('ALL')} className={toggleGroupItemClasses} value="ALL" aria-label="Right aligned">
                    ALL
                    </ToggleGroup.Item>
                </ToggleGroup.Root>
            </div> */}
                {/* {JSON.stringify(txs)}
                {txs.length > 0 && txs.map(d => (
                    JSON.stringify(d)
                ))} */}

            <div className="flex flex-col mt-4">
                <div className="text-violet-950 text-base font-bold font-default leading-snug px-2">My Balance</div>
                <div className="flex items-center mt-2 w-full gap-x-4 px-2">
                    <div className="text-violet-950 text-4xl font-black font-default"> <span className="text-violet-950 text-lg font-bold font-default">≈</span> ${fiatBalance} <span className="text-violet-950 text-base font-bold font-default">(USD)</span></div>
                </div>
            </div>
        </div>

        <div className='px-2 pb-20'>
            {data_activity.length > 0 && data_activity.map(d => (
            <div className='flex items-center justify-between py-4 border-b border-gray-300'>
                <div className='flex items-center gap-x-4'>
                    {d.in && d.in == true && <div className='bg-red-500 w-9 h-9 rounded-2xl'></div>}
                    {d.out && d.out == true && <div className='bg-violet-950 w-9 h-9 rounded-2xl'></div>}
                    <div className='flex flex-col gap-y-2'>
                        <div className='text-violet-950 text-sm font-normal font-default leading-none'>{d.type}</div>
                        <div className='text-violet-950 text-base font-bold font-default leading-none'>{d.amount}</div> 
                        {d.in && d.in == true && <div className='text-red-600 text-base font-bold font-default leading-normal'>${d.amount}</div>}
                        {d.out && d.out == true && <div className='text-violet-950 text-base font-bold font-default leading-normal'>${d.amount}</div>}
                        <div className='text-violet-950 text-sm font-normal font-default leading-none'>≈ {getSUIAmount(d.amount, d.price)} SUI</div>
                    </div>
                </div>
                <div className='text-violet-950 text-sm font-normal font-default leading-none'>{d.timestamp}</div>
            </div>))}
        </div>
        <BottomNav index={4} user={null} />
    </div>
    )
})