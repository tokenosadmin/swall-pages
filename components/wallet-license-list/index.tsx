import axios from "axios";
import { LICENSE_GET_BY_EVENT_ID_API_ROUTE, WALLET_CHANNELS_API_ROUTE, 
    WALLET_LICENSE_GET_PRICE_API_ROUTE, WALLET_LICENSES_API_ROUTE } from "const";
import { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { API_HOST } from "lib/api/move";


const defaultLicenses = [
    {id: 1, avatar: '', name: 'Couple Quirks', current_price: '1,888', bought_price: '1,088'},
    {id: 2, avatar: '', name: 'Marvel Memes', current_price: '988', bought_price: '1,088'},
    {id: 3, avatar: '', name: 'Doge Comedy Club', current_price: '888', bought_price: '1,688'},
    {id: 3, avatar: '', name: 'Holy Shiba', current_price: '2,888', bought_price: '1,088'},
    {id: 3, avatar: '', name: 'Programmer Jokes', current_price: '1,888', bought_price: '1,388'}
]


export default function WalletLicenseList({ multisigAddress, licenseEventId }: {multisigAddress: string, licenseEventId: string}) {
    const [licenses, setLicenses] = useState<any[]>(defaultLicenses);
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(2);
    const [loading, setLoading] = useState(true);
    const [selectedLicense, setSelectedLicense] = useState('');
    const [license, setLicense] = useState<any>(null)

    console.log(license)
  
    const fetchMoreData = () => {
        axios
            .post(`${WALLET_LICENSES_API_ROUTE}`, { multisigAddress: multisigAddress, currentPage: page, pageSize: 20 })
            .then((res) => {
          //setItems(res.data)
            if (res.data.length === 0) {
                setHasMore(false);
            }  else {
                setLicenses((prevItems) => [...prevItems, ...res.data.channels]);
                }
            }).catch((err) => console.log(err));
        
        setLoading(false)
        setPage((prevPage) => prevPage + 1);
    };
  
  
  
    useEffect(() => {
        const getData = async () => {
            if (licenseEventId) {
                axios
                    .post(`${API_HOST}/${LICENSE_GET_BY_EVENT_ID_API_ROUTE}`, { event_id: licenseEventId })
                    .then((res) => {
                        setLicense(res.data)
                    })
            } else { 
                axios
                    .post(`${WALLET_CHANNELS_API_ROUTE}`, { multisigAddress: multisigAddress, currentPage: 1, pageSize: 20 })
                    .then((res) => {
                        if (res.data.length === 0) {
                            setHasMore(false);
                        }  else {
                            setLicenses((prevItems) => [...prevItems, ...res.data.channels]);
                            }
                    }).catch((err) => console.log(err));
                axios
                    .post(`${API_HOST}/${WALLET_LICENSE_GET_PRICE_API_ROUTE}`, { multisigAddress: multisigAddress, channel_event_id: '' })
                    .then((res) => {
                    //console.log(res.data)
                    setLicense(res.data) 
                    })
                    .catch((err) => console.log(err))
        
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
            {licenseEventId &&
                <RadioGroup.Root value={license} onValueChange={handleLicenseChange} className="grid grid-cols-2 gap-4">
                        <div key={license?.name} className="w-44 h-auto shadow-lg">
                            <div className="bg-yellow w-44 h-32">

                            </div>
                            <div className="flex justify-between px-2 items-center">
                                <div>
                                    <div className="text-base font-semibold font-default text-purpple">{license?.name}</div>
                                    <div className="text-sm font-normal font-default text-purpple">{license?.price} Current Price</div>
                                    <div className="text-sm font-normal font-default text-purppl">{license?.price} Bought Price</div>
                                </div>
                                <RadioGroup.Item id={license?.name} value={license?.name} className="w-6 h-6 rounded-full border-2 border-violet-950">
                                    <RadioGroup.Indicator className="relative flex size-full items-center justify-center after:rounded-full after:bg-violet-950 after:block after:size-[12px]"/>
                                </RadioGroup.Item>
                            </div>
                        </div>
                </RadioGroup.Root>}
            {!licenseEventId && <InfiniteScroll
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
                        {licenses && licenses.map(t => (
                            <div key={t.name} className="w-44 h-auto shadow-lg">
                                <div className="bg-yellow w-44 h-32">

                                </div>
                                <div className="flex justify-between px-2 items-center">
                                    <div>
                                        <div className="text-base font-semibold font-default text-purpple">{t.name}</div>
                                        <div className="text-sm font-normal font-default text-purpple">{t.current_price} Current Price</div>
                                        <div className="text-sm font-normal font-default text-purppl">{t.bought_price} Bought Price</div>
                                    </div>
                                    <RadioGroup.Item id={t.name} value={t.name} className="w-6 h-6 rounded-full border-2 border-violet-950">
                                        <RadioGroup.Indicator className="relative flex size-full items-center justify-center after:rounded-full after:bg-violet-950 after:block after:size-[12px]"/>
                                    </RadioGroup.Item>
                                </div>
                            </div>)
                        )}
                    </RadioGroup.Root>
                </InfiniteScroll>}
        </>
    
    );
}