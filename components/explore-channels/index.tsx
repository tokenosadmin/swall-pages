import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useAtom } from "jotai";
import { keysAtom } from "atoms";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import ChannelListGrid from "components/channel-list-grid";

const ExploreNewChannels = () => {
  const [channels, setChannels] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const [keys] = useAtom(keysAtom)

  const fetchMoreData = () => {
    axios
      .post('/api/channel/explore', { pubkey: keys!.pub,  currentPage: page, pageSize: 20 })
      .then((res) => {
        //console.log('in my home following ' + JSON.stringify(res.data))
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
      //console.log('in my transaction ' + currentPage)
      axios
          .post('/api/channel/explore', { pubkey: keys!.pub,  currentPage: 1, pageSize: 20})
          .then((res) =>{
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

  const handleLoading = (loading: boolean) => {
    setLoading(loading)
  }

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
            {channels && channels.map(c => (
                <ChannelListGrid channel={c}/>
                    // <div key={c.id} className="flex shadow-md mt-2 px-2 py-2 gap-x-2">
                    //     <img src={c.banner} className="w-36 h-24 rounded-xl"></img>
                    //     <div className="flex flex-col w-full">
                    //         <div className="flex justify-between items-center">
                    //             <div className="text-lg font-bold font-default text-purpple">{c.channel_name}</div>
                    //             <div className="bg-purpple w-5 h-5 rounded-full flex justify-center items-center">
                    //                 <BookmarkIcon className="w-3 h-3 text-yellow"/>
                    //             </div>
                    //         </div>
                    //         <div className="flex items-center gap-x-2 mt-2">
                    //             <div className="isolate flex -space-x-1 overflow-hidden">
                    //                     <img
                    //                     alt=""
                    //                     src="https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                    //                     className="relative z-30 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                    //                     />
                    //                     <img
                    //                     alt=""
                    //                     src="https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                    //                     className="relative z-20 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                    //                     />
                    //                     <img
                    //                     alt=""
                    //                     src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2.25&w=256&h=256&q=80"
                    //                     className="relative z-10 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                    //                     />
                    //             </div>
                    //             <div className="text-purpple text-sm font-normal font-default leading-tight">802,888 members</div>
                    //         </div>
                    //         <div className="flex items-center gap-x-2 mt-2">
                    //             <div className="isolate flex -space-x-1 overflow-hidden">
                    //                     <img
                    //                     alt=""
                    //                     src="https://images.unsplash.com/photo-1491528323818-fdd1faba62cc?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                    //                     className="relative z-30 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                    //                     />
                    //                     <img
                    //                     alt=""
                    //                     src="https://images.unsplash.com/photo-1550525811-e5869dd03032?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
                    //                     className="relative z-20 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                    //                     />
                    //                     <img
                    //                     alt=""
                    //                     src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2.25&w=256&h=256&q=80"
                    //                     className="relative z-10 inline-block h-6 w-6 rounded-full ring-2 ring-white"
                    //                     />
                    //             </div>
                    //             <div className="text-purpple text-sm font-normal font-default leading-tight">80,888 licenses</div>
                    //         </div>
                    //     </div>
                    // </div>
                ))}
      </div>
    </InfiniteScroll>
  );
};

export default ExploreNewChannels;