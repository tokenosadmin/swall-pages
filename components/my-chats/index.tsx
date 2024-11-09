import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useAtom } from "jotai";
import { keysAtom } from "atoms";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import ChannelListGrid from "components/channel-list-grid";
import ChatListDetails from "components/chat-list-detail";

// const chats = [
//     {}, {}, {}, {}
// ]

const MyChats = () => {
  const [chats, setChats] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const [keys] = useAtom(keysAtom)

  const fetchMoreData = () => {
    axios
      .post('/api/chat/getlist', { pubkey: keys!.pub,  currentPage: page, pageSize: 20 })
      .then((res) => {
        //console.log('in my home following ' + JSON.stringify(res.data))
        //setItems(res.data)
        if (res.data.length === 0) {
          setHasMore(false);
        }  else {
           setChats((prevItems) => [...prevItems, ...res.data]);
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
          .post('/api/chat/getlist', { pubkey: keys!.pub,  currentPage: 1, pageSize: 20})
          .then((res) =>{
            if (res.data.length === 0) {
              setHasMore(false);
            }  else {
               setChats(res.data);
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
      dataLength={chats.length}
      next={fetchMoreData}
      hasMore={hasMore}
      loader={loading && <div>Loading</div>}
      endMessage={
        <p style={{ textAlign: 'center' }}>
          {/* <b>no more data</b> */}
        </p>}
    >
      <div
        role="list"
        className="divide-y divide-gray-100 mt-2 overflow-hidden bg-white shadow-sm rounded-xl"
      >
            {chats && chats.length > 0 ?
            <div>
                {chats.map(c => (
                 <ChatListDetails channel={c}/>
             ))}
            </div>
            
            : 
            <div className="flex flex-col justify-center items-center">
                <div className="text-center text-zinc-500 text-base font-bold font-default mt-10">No Chats Yet!</div>
                <div className="text-zinc-500 text-base font-normal font-['Roboto'] px-6 mt-4">Your chat list is currently empty. Ready to start a conversation? Head over to <a className="text-sky">"Contacts”</a> or <a className="text-sky">“Channels”</a> to discover new people and interesting content. Begin chatting and make your first connection with just a tap!</div>
            </div>
            }
            
      </div>
    </InfiniteScroll>
  );
};

export default MyChats;