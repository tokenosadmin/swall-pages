
import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useRouter } from "next/router";
import { RiContactsFill, RiGroupLine } from "react-icons/ri";
import { GrChannel } from "react-icons/gr";
import MyContactGrid from "components/my-contact-grid";
import { CHANNEL_EXPLORE_ROUTE, CHAT_GET_MY_CHATS_API_ROUTE, CONTACT_EXPLORE_ROUTE, CONTACT_MY_ROUTE, CONTACT_MYCONTACTS_API_ROUTE } from "const";
import MyChatsDMItem from "components/my-chats-dm-item";
import MyChatsChannelItem from "components/my-chats-channel-item";
import Loading from "components/loading";
import IconButton from "../ui/icon-button";


const MyChannelChats = ( { myAddress, myProfile }: 
  { myAddress: string, myProfile: any } ) => {
  const [chats, setChats] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const router = useRouter()

  const fetchMoreData = () => {
    axios
      .post(`${CHAT_GET_MY_CHATS_API_ROUTE}`, { myAddress: myAddress,  currentPage: page, pageSize: 20 })
      .then((res) => {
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
      axios
          .post(`${CHAT_GET_MY_CHATS_API_ROUTE}`, { myAddress: myAddress,  currentPage: 1, pageSize: 20 })
          .then((res) => {
            //console.log('in my contacts ' + JSON.stringify(res.data))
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
  }, [myAddress]);

  if (loading) {
    return <Loading text="Loading chats..." />
  }


  return (
    <InfiniteScroll
        dataLength={chats.length}
        next={fetchMoreData}
        hasMore={hasMore}
        loader={loading && <Loading text="Loading"/>}
        endMessage={
            <p style={{ textAlign: 'center' }}>
            {/* {chats.length > 0 && <b>no more data</b>} */}
            </p>}
    >
        <div
            role="list"
            className="divide-y divide-gray-100 mt-2 overflow-hidden bg-white py-2"
        >
            {chats.length > 0 ? chats.map(c => ( 
                <MyChatsChannelItem key={c.id} chat={c}/>
            )) 
            :
            <div className="w-screen grid grid-rows-3 justify-center items-center">
                <div className="row-span-1">
                </div>
                <div className="row-span-2">
                    <div className="text-center text-zinc-500 text-sm font-bold font-default">
                        No Chats Yet!
                    </div>
                    <div className="text-center text-violet-950 text-base font-normal font-default w-full break-words mt-2">
                    Your chat list is currently empty. Ready to start a conversation? Head over to 
                    “Contacts” or “Channels” 
                    to discover new people and interesting content. Begin chatting and make your first connection with just a tap!
                    </div>
                    <div  className="flex justify-center items-center mt-2 gap-x-6">
                        <div onClick={() => window.location.replace(`${CONTACT_EXPLORE_ROUTE}/${myAddress}`)}>
                            <div className="flex justify-center items-center mt-2">
                              <IconButton onClick={() => window.location.replace(`${CONTACT_EXPLORE_ROUTE}/${myAddress}`)}>
                                <RiGroupLine className="w-6 h-6 text-white"/>
                              </IconButton>
                            </div>
                            <div  className="text-sky text-sm font-normal font-default mt-2 text-center">
                                Explore Contacts
                            </div>
                        </div>
                        <div onClick={() => window.location.replace(`${CHANNEL_EXPLORE_ROUTE}/${myAddress}`)}>
                            <div className="flex justify-center items-center mt-2">
                              <IconButton onClick={() => window.location.replace(`${CHANNEL_EXPLORE_ROUTE}/${myAddress}`)}>
                                <GrChannel className="w-6 h-6 text-white"/>
                              </IconButton>
                            </div>
                            <div  className="text-sky text-sm font-normal font-default mt-2 text-center">
                                Explore Channels
                            </div>
                        </div>
                    </div>
                </div>
                <div className="row-span-1">
                </div>
            </div>}
        </div>
    </InfiniteScroll>
  );
};

export default MyChannelChats;

