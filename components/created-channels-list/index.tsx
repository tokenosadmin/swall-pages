import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useRouter } from "next/router";
import MyChannelsListItem from "components/my-channels-list-item";
import { CHANNEL_GET_BY_ADDRESS_API_ROUTE, CHANNEL_MYCHANNELS_API_ROUTE } from "const";
import Loading from "components/loading";

const CreatedChannelsList = ( {myAddress} : {myAddress: string}) => {
  const [channels, setChannels] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const router = useRouter()

  const fetchMoreData = () => {
    axios
      .post(CHANNEL_GET_BY_ADDRESS_API_ROUTE, { multisigAddress: myAddress,  currentPage: page, pageSize: 20 })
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
          .post(CHANNEL_GET_BY_ADDRESS_API_ROUTE, { multisigAddress: myAddress,  currentPage: 1, pageSize: 20 })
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
  }, [myAddress]);

  if (loading) {
    return <Loading text="Loading channels..." />
  }


  return (
    <InfiniteScroll
        dataLength={channels.length}
        next={fetchMoreData}
        hasMore={hasMore}
        loader={loading && <Loading text="Loading"/>}
        endMessage={
            <p style={{ textAlign: 'center' }}>
            {/* <b>no more data</b> */}
            </p>}
    >
        <div
            role="list"
            className="divide-y divide-gray-100 mt-2 overflow-hidden bg-white shadow-sm rounded-xl pb-20"
        >
            {channels && channels.length > 0 ? channels.map(c => (
                <MyChannelsListItem channel={c} myAddress={myAddress}/>
            )) :<div className="text-center text-purpple mt-2">No channels yet....</div>}
      </div>
    </InfiniteScroll>
  );
};

export default CreatedChannelsList;
