import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useAtom } from "jotai";
import { keysAtom } from "atoms";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/router";
import MyChannelsListItem from "components/my-channels-list-item";
import { CHANNEL_MYCHANNELS_API_ROUTE } from "const";

const MyChannelsList = ( {multisigAddress} : {multisigAddress: string}) => {
  const [channels, setChannels] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const [keys] = useAtom(keysAtom)
  const router = useRouter()

  const fetchMoreData = () => {
    axios
      .post(CHANNEL_MYCHANNELS_API_ROUTE, { multisigAddress: multisigAddress,  currentPage: page, pageSize: 20 })
      .then((res) => {
        //setItems(res.data)
        if (res.data.length === 0) {
          setHasMore(false);
        }  else {
            setChannels((prevItems) => [...prevItems, ...res.data]);
        }
      })
      .catch((err) => console.log(err));
      setLoading(false)
    setPage((prevPage) => prevPage + 1);
  };



  useEffect(() => {
    const getData = async () => {
      axios
          .post(CHANNEL_MYCHANNELS_API_ROUTE, { multisigAddress: multisigAddress,  currentPage: 1, pageSize: 20 })
          .then((res) => {
            //console.log('in my channels ' + JSON.stringify(res.data))
            if (res.data.length === 0) {
              setHasMore(false);
            }  else {
                setChannels(res.data);
            }
            setLoading(false)
          })
          .catch((err) => console.log(err));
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
        <div
            role="list"
            className="divide-y divide-gray-100 mt-2 overflow-hidden bg-white shadow-sm rounded-xl"
        >
            {channels && channels.length > 0 ? channels.map(c => (
                <MyChannelsListItem channel={c} multisigAddress={multisigAddress}/>
            )) :<div className="text-center text-purpple mt-2">No channels yet....</div>}
      </div>
    </InfiniteScroll>
  );
};

export default MyChannelsList;
