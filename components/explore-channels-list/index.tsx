import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useAtom } from "jotai";
import { keysAtom } from "atoms";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import ExploreChannelsListItem from "components/explore-channel-list-item";
import { CHANNEL_EXPLORE_API_ROUTE } from "const";
import Loading from "components/loading";

const ExploreChannelsList = ({multisigAddress}: {multisigAddress: string}) => {
  const [channels, setChannels] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);

  const fetchMoreData = () => {
    axios
      .post(CHANNEL_EXPLORE_API_ROUTE, { multisigAddress: multisigAddress,  currentPage: page, pageSize: 20 })
      .then((res) => {
        //console.log('in my home following ' + JSON.stringify(res.data))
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
      //console.log('in my transaction ' + currentPage)
      axios
          .post(CHANNEL_EXPLORE_API_ROUTE, { multisigAddress: multisigAddress,  currentPage: 1, pageSize: 20})
          .then((res) =>{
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

  // const handleLoading = (loading: boolean) => {
  //   setLoading(loading)
  // }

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
          <b>no more data</b>
        </p>}
    >
      <div
        role="list"
        className="divide-y divide-gray-100 mt-2 overflow-hidden bg-white shadow-sm rounded-xl"
      >
            {channels && channels.map(c => (
                <ExploreChannelsListItem channel={c} multisigAddress={multisigAddress} />
                ))}
      </div>
    </InfiniteScroll>
  );
};

export default ExploreChannelsList;