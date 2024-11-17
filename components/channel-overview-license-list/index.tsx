import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useAtom } from "jotai";
import { keysAtom } from "atoms";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/router";
import ChannelListGrid from "components/channel-list-grid";

const ChannelOverviewLicenseList = () => {
  const [channels, setChannels] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const [keys] = useAtom(keysAtom)
  const router = useRouter()

  const fetchMoreData = () => {
    axios
      .post('/api/channel/mychannels', { pubkey: keys!.pub,  currentPage: page, pageSize: 20 })
      .then((res) => {
        //setItems(res.data)
        if (res.data.length === 0) {
          setHasMore(false);
        }  else {
            setChannels((prevItems) => [...prevItems, ...res.data.channels]);
        }
      })
      .catch((err) => console.log(err));
      setLoading(false)
    setPage((prevPage) => prevPage + 1);
  };



  useEffect(() => {
    const getData = async () => {
      axios
          .post('/api/channel/mychannels', { pubkey: keys!.pub,  currentPage: 1, pageSize: 20 })
          .then((res) => {
            console.log('in my channels ' + JSON.stringify(res.data))
            if (res.data.length === 0) {
              setHasMore(false);
            }  else {
                setChannels(res.data.channels);
            }
            setLoading(false)
          })
          .catch((err) => console.log(err));
    }
    getData();
  }, [keys!.pub]);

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
                <ChannelListGrid channel={c}/>
            )) 
            :
            <div className='font-normal font-default px-14 py-4 flex justify-center items-center'>
                There is no data available at the moment. Please check back later. 
            </div>}
      </div>
    </InfiniteScroll>
  );
};

export default ChannelOverviewLicenseList;
