import axios from "axios";
import { LICENSE_GET_BY_EVENT_ID_API_ROUTE, SUI_MIST, WALLET_CHANNELS_API_ROUTE, 
    WALLET_LICENSE_GET_PRICE_API_ROUTE, WALLET_LICENSES_API_ROUTE } from "const";
import { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { API_HOST } from "lib/api/move";
import { getChannelKV } from "client";
import { sui } from "lib/api/shinami";
import WalletLicenseItem from "components/wallet-license-item";


// const defaultLicenses = [
//     {id: 1, avatar: '', name: 'Couple Quirks', current_price: '1,888', bought_price: '1,088'},
//     {id: 2, avatar: '', name: 'Marvel Memes', current_price: '988', bought_price: '1,088'},
//     {id: 3, avatar: '', name: 'Doge Comedy Club', current_price: '888', bought_price: '1,688'},
//     {id: 3, avatar: '', name: 'Holy Shiba', current_price: '2,888', bought_price: '1,088'},
//     {id: 3, avatar: '', name: 'Programmer Jokes', current_price: '1,888', bought_price: '1,388'}
// ]


export default function WalletLicenseList({ multisigAddress, licenseToBeSold, channel }
    : {multisigAddress: string, licenseToBeSold: any, channel: any}) {
    const [licenses, setLicenses] = useState<any[]>([]);
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(2);
    const [loading, setLoading] = useState(true);
    const [selectedLicense, setSelectedLicense] = useState('');
    // const [licenseToBeSold, setLicenseToBeSold] = useState<any>(null)
    // const [channel, setChannel] = useState<any>(null)
    const [currentPrice, setCurrentPrice] = useState<any>(null)
    // console.log(license)
  
    const fetchMoreData = () => {
        axios
            .post(`${WALLET_LICENSES_API_ROUTE}`, { multisigAddress: multisigAddress, currentPage: page, pageSize: 20 })
            .then((res) => {
          //setItems(res.data)
            if (res.data.length === 0) {
                setHasMore(false);
            }  else {
                setLicenses((prevItems) => [...prevItems, ...res.data]);
                }
            }).catch((err) => console.log(err));
        
        setLoading(false)
        setPage((prevPage) => prevPage + 1);
    };
  
  
  
    useEffect(() => {
        const getData = async () => {
            //console.log('licenseToBeSold ' + JSON.stringify(licenseToBeSold))
            if (licenseToBeSold) {
                //console.log(channel)
                if (channel) {
                    let channelPool: any = await sui.getObject({
                        id: channel.channel_pool_id,
                        options: { showBcs: true, showContent: true, showDisplay: true, showOwner: true, showPreviousTransaction: true, showStorageRebate: true, showType: true } 
                    })
                    setCurrentPrice(channelPool.data?.content?.fields?.price)
                    //console.log(channelPool.data?.content?.fields?.price)
                }
            } else { 
                axios
                    .post(`${WALLET_LICENSES_API_ROUTE}`, { multisigAddress: multisigAddress, currentPage: 1, pageSize: 20 })
                    .then((res) => {
                //setItems(res.data)
                    if (res.data.length === 0) {
                        setHasMore(false);
                    }  else {
                        setLicenses((prevItems) => [...prevItems, ...res.data]);
                        }
                    }).catch((err) => console.log(err));
        
            }           
            setLoading(false)

        }
        getData();
    }, [multisigAddress]);
  
    if (loading) {
      return <div>Loading</div>
    }

    const handleLicenseChange = (value: string) => {
        console.log(value)
        setSelectedLicense(value);
    }
  
  
    return (
        <>
            {licenseToBeSold &&
                <RadioGroup.Root value={licenseToBeSold} onValueChange={handleLicenseChange} className="grid grid-cols-2 gap-4">
                    <div key={licenseToBeSold?.name} className="w-44 h-auto shadow-lg">
                        <div className="w-44 h-32">
                            <img src={channel?.banner} alt="avatar" className="w-full h-full object-cover" />
                        </div>
                        <div className="flex justify-between px-2 items-center">
                            <div>
                                <div className="text-base font-semibold font-default text-purpple">{channel?.channel_name}</div>
                                <div className="text-sm font-normal font-default text-purpple">{currentPrice / SUI_MIST} Current Price</div>
                                <div className="text-sm font-normal font-default text-purppl">{licenseToBeSold?.price} Bought Price</div>
                            </div>
                            <RadioGroup.Item id={licenseToBeSold?.name} value={licenseToBeSold?.name} className="w-6 h-6 rounded-full border-2 border-violet-950">
                                <RadioGroup.Indicator className="relative flex size-full items-center justify-center after:rounded-full after:bg-violet-950 after:block after:size-[12px]"/>
                            </RadioGroup.Item>
                        </div>
                    </div>
                </RadioGroup.Root>}
                {!licenseToBeSold && <InfiniteScroll
                    dataLength={licenses.length}
                    next={fetchMoreData}
                    hasMore={hasMore}
                    loader={loading && <div>Loading</div>}
                    endMessage={
                        <p style={{ textAlign: 'center' }}>
                        <b>no more data</b>
                        </p>
                    }
                >
                    <RadioGroup.Root value={selectedLicense} onValueChange={handleLicenseChange} className="grid grid-cols-2 gap-4">
                        {licenses && licenses.map(license => (
                            // <div key={t.name} className="w-44 h-auto shadow-lg">
                            //     <div className="bg-yellow w-44 h-32">

                            //     </div>
                            //     <div className="flex justify-between px-2 items-center">
                            //         <div>
                            //             <div className="text-base font-semibold font-default text-purpple">{t.name}</div>
                            //             <div className="text-sm font-normal font-default text-purpple">{t.current_price} Current Price</div>
                            //             <div className="text-sm font-normal font-default text-purppl">{t.bought_price} Bought Price</div>
                            //         </div>
                            //         <RadioGroup.Item id={t.name} value={t.name} className="w-6 h-6 rounded-full border-2 border-violet-950">
                            //             <RadioGroup.Indicator className="relative flex size-full items-center justify-center after:rounded-full after:bg-violet-950 after:block after:size-[12px]"/>
                            //         </RadioGroup.Item>
                            //     </div>
                            // </div>
                            <WalletLicenseItem key={license.id} multisigAddress={multisigAddress} license={license} />
                            )
                        )}
                    </RadioGroup.Root>
                </InfiniteScroll>}
        </>
    
    );
}