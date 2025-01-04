import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { CHANNEL_GET_BY_ADDRESS_API_ROUTE, POST_GET_BY_ADDRESS_API_ROUTE } from "const";
import ContactPostsListItem from "components/contact-posts-item";
import ContactChannelsListItem from "components/contact-channels-item";
import Loading from "components/loading";

const ContactChannelsList = ({multisigAddress}: {multisigAddress: string}) => {
  const [channels, setChannels] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);

  const fetchMoreData = () => {
    axios
      .post(CHANNEL_GET_BY_ADDRESS_API_ROUTE, { multisigAddress: multisigAddress,  currentPage: page, pageSize: 20 })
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
          .post(CHANNEL_GET_BY_ADDRESS_API_ROUTE, { multisigAddress: multisigAddress,  currentPage: 1, pageSize: 20})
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

  const handleLoading = (loading: boolean) => {
    setLoading(loading)
  }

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
          {channels && channels.length > 0 ?  <div className="grid grid-cols-3 gap-x-2 gap-y-4 mt-4 w-screen">
            {channels.map((c: any) => (
                <div className="col-span-1">
                      {c.banner && <img src={c.banner} className="w-32 h-32"/>}
                      {!c.banner && <div className="w-32 h-32 bg-gray-200 flex justify-center items-center">
                          <div className="text-gray-500 text-2xl font-bold font-default leading-none">No Image</div>
                      </div>}
                  </div>))}
                </div>
            : 
            <div className="flex flex-col justify-center items-center py-10">
                <div className='text-center text-zinc-500 text-sm font-bold font-default'>No channels yet...</div>
                <div className='text-zinc-500 text-sm font-normal font-default text-center'>Create a channel to share memes and chat with the community.</div>
            </div>}
        </InfiniteScroll>
  );
};

export default ContactChannelsList;
