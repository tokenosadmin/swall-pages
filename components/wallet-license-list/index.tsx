import axios from "axios";
import {  SUI_MIST, WALLET_LICENSES_API_ROUTE } from "const";
import { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { API_HOST } from "lib/api/move";
import { getChannelKV } from "client";
import { sui } from "lib/api/shinami";
import WalletLicenseItem from "components/wallet-license-item";
import Loading from "components/loading";


// const defaultLicenses = [
//     {id: 1, avatar: '', name: 'Couple Quirks', current_price: '1,888', bought_price: '1,088'},
//     {id: 2, avatar: '', name: 'Marvel Memes', current_price: '988', bought_price: '1,088'},
//     {id: 3, avatar: '', name: 'Doge Comedy Club', current_price: '888', bought_price: '1,688'},
//     {id: 3, avatar: '', name: 'Holy Shiba', current_price: '2,888', bought_price: '1,088'},
//     {id: 3, avatar: '', name: 'Programmer Jokes', current_price: '1,888', bought_price: '1,388'}
// ]


export default function WalletLicenseList({ multisigAddress, licenseSelected, onLicenseSelect, price }
    : {multisigAddress: string, licenseSelected: any, onLicenseSelect: (license: any) => void, price: number}) {
    const [licenses, setLicenses] = useState<any[]>([]);
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(2);
    const [loading, setLoading] = useState(true);
  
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
                  
            setLoading(false)

        }
        getData();
    }, [multisigAddress]);
  
    if (loading) {
      return <Loading text="Loading licenses..." />
    }

    const handleLicenseChange = (value: string) => {
        console.log('license select ' + JSON.stringify(value))
        //setSelectedLicense(value);
        onLicenseSelect(value);
    }
  
  
    return (
        <>
            <InfiniteScroll
                dataLength={licenses.length}
                next={fetchMoreData}
                hasMore={hasMore}
                loader={loading && <Loading text="Loading"/>}
                endMessage={
                    <p style={{ textAlign: 'center' }}>
                        <b>no more data</b>
                    </p>
                }
            >
                <RadioGroup.Root value={licenseSelected} onValueChange={handleLicenseChange} className="grid grid-cols-2 gap-4">
                    {licenses && licenses.map(license => (
                        <WalletLicenseItem key={license.id} multisigAddress={multisigAddress} license={license} price={price} />
                        )
                    )}
                </RadioGroup.Root>
            </InfiniteScroll>
        </>
    
    );
}