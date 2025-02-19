import axios from "axios";
import {  SUI_MIST, WALLET_LICENSES_API_ROUTE } from "const";
import { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import * as RadioGroup from "@radix-ui/react-radio-group";
import { API_HOST } from "lib/api/move";
import { fetchPost, getChannelKV } from "client";
import { sui } from "lib/api/shinami";
import WalletLicenseItem from "components/wallet-license-item";
import Loading from "components/loading";



export default function WalletLicenseList({ myAddress, licenseSelected, 
    onLicenseSelect, onCoinTypeChange, onDecimalsChange, onCoinNameChange, }
    : {myAddress: string, licenseSelected: any, onLicenseSelect: (license: any) => void, 
        onCoinTypeChange: (coinType: string) => void, onDecimalsChange: (decimals: number) => void, 
        onCoinNameChange: (coinName: string) => void }) {
    const [licenses, setLicenses] = useState<any[]>([]);
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(2);
    const [loading, setLoading] = useState(true);
  
    const fetchMoreData = () => {
        axios
            .post(`${WALLET_LICENSES_API_ROUTE}`, { multisigAddress: myAddress, currentPage: page, pageSize: 20 })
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
                .post(`${WALLET_LICENSES_API_ROUTE}`, { multisigAddress: myAddress, currentPage: 1, pageSize: 20 })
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
    }, [myAddress]);
  
    if (loading) {
      return <Loading text="Loading licenses..." />
    }

    const handleLicenseChange = async (value: any) => {
       // console.log('license select ' + JSON.stringify(value))
        let paymentTokenType = value.payment_token_type
        onCoinTypeChange(`0x${value.payment_token_type}`)
        let coinData = await fetchPost("/api/coin/getkv", {
            typeName: `0x${paymentTokenType}`
        })
        //console.log('coinData ', coinData)
        if (coinData) {
            //console.log('coinData ', coinData.decimals)
            onCoinTypeChange(`0x${paymentTokenType}`)
            onDecimalsChange(coinData.decimals)
            onCoinNameChange(coinData.name)
        }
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
                        {/* <b>no more data</b> */}
                    </p>
                }
            >
                <RadioGroup.Root value={licenseSelected} onValueChange={handleLicenseChange} className="grid grid-cols-2 gap-4">
                    {licenses && licenses.map(license => (
                        // <div key={license.id} className="flex justify-center">
                            <WalletLicenseItem key={license.id} myAddress={myAddress} license={license} />
                        // </div>
                        )
                    )}
                </RadioGroup.Root>
            </InfiniteScroll>
        </>
    
    );
}