import axios from "axios";
import { LICENSE_SUFFIX, LICENSE_TOTAL_KV_API_ROUTE, MEMBER_SUFFIX, MEMBER_TOTAL_KV_API_ROUTE, WALLET_CHANNELS_API_ROUTE } from "const";
import { useEffect, useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";


const defaultChannels = [
    {id: 1, avatar: '', channel_name: 'Couple Quirks', members: '180,888', license: '888'},
    {id: 2, avatar: '', channel_name: 'Marvel Memes', members: '128,888', license: '688'},
    {id: 3, avatar: '', channel_name: 'Doge Comedy Club', members: '2,888,888', license: '988'},
    {id: 3, avatar: '', channel_name: 'Holy Shiba', members: '1,888,888', license: '788'},
    {id: 3, avatar: '', channel_name: 'Programmer Jokes', members: '880,888', license: '1888'}
]


export default function WalletChannelList({ multisigAddress }: {multisigAddress: string}) {
    const [channels, setChannels] = useState<any[]>(defaultChannels);
    const [hasMore, setHasMore] = useState(true);
    const [page, setPage] = useState(2);
    const [loading, setLoading] = useState(true);
    const [memberTotal, setMemberTotal] = useState(0)
    const [licenseTotal, setLicenseTotal] = useState(0)
  
    const fetchMoreData = () => {
        axios
            .post(`${WALLET_CHANNELS_API_ROUTE}`, { multisigAddress: multisigAddress, currentPage: page, pageSize: 20 })
            .then((res) => {
          //setItems(res.data)
            if (res.data.length === 0) {
                setHasMore(false);
            }  else {
                setChannels((prevItems) => [...prevItems, ...res.data.channels]);
                }
            }).catch((err) => console.log(err));
        setLoading(false)
        setPage((prevPage) => prevPage + 1);
    };
  
  
  
    useEffect(() => {
        const getData = async () => {
        axios
            .post(`${WALLET_CHANNELS_API_ROUTE}`, { multisigAddress: multisigAddress, currentPage: 1, pageSize: 20 })
            .then((res) => {
            if (res.data.length === 0) {
                setHasMore(false);
            }  else {
                setChannels((prevItems) => [...prevItems, ...res.data.channels]);
                }
            }).catch((err) => console.log(err));

        axios
            .post(MEMBER_TOTAL_KV_API_ROUTE, { matchkey: `${multisigAddress}:*:${MEMBER_SUFFIX}` })
            .then((res) => {
              //console.log(res.data)
              setMemberTotal(res.data) 
            })
            .catch((err) => console.log(err))

        axios
            .post(LICENSE_TOTAL_KV_API_ROUTE, { matchkey: `${multisigAddress}:*:${LICENSE_SUFFIX}` })
            .then((res) => {
              //console.log(res.data)
              setLicenseTotal(res.data)
            })
            .catch((err) => console.log(err))
            setLoading(false)
        }
        getData();
    }, [multisigAddress]);
  
    if (loading) {
      return <div>Loading</div>
    }
  
  
    return (
      <InfiniteScroll
          dataLength={channels.length}
          next={fetchMoreData}
          hasMore={hasMore}
          loader={loading && <div>Loading</div>}
          endMessage={
              <p style={{ textAlign: 'center' }}>
              <b>no more data</b>
              </p>}
      >
        {/* <div
            role="list"
            className="divide-y divide-gray-100 mt-2 overflow-hidden bg-white shadow-sm rounded-xl"
        >
            {channels && channels.length > 0 ? channels.map(c => (
                <WalletChannelGrid multisigAddress={multisigAddress} channel={c}/>
            )) : <div className="text-center text-purpple mt-2">No channels yet....</div>}
        </div> */}
        <div className="grid grid-cols-2 gap-4">
            {channels && channels.map(c => (
                <div key={c.id} className="w-44 h-auto shadow-lg">
                    <div className="bg-yellow w-44 h-32">

                    </div>
                    <div className="text-base font-semibold font-default text-purpple">{c.channel_name}</div>
                    <div className="text-sm font-normal font-default text-purpple">{memberTotal} members</div>
                    <div className="text-sm font-normal font-default text-purppl">{licenseTotal} licenses</div>
                </div>
            ))}
        </div>
      </InfiniteScroll>
    );
}