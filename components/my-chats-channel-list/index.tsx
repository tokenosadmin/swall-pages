
import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { RiGroupLine } from "react-icons/ri";
import { GrChannel } from "react-icons/gr";
import { CHANNEL_EXPLORE_ROUTE, CHAT_GET_MY_CHATS_API_ROUTE, CONTACT_EXPLORE_ROUTE } from "const";
import MyChatsChannelItem from "components/my-chats-channel-item";
import Loading from "components/loading";
import IconButton from "../ui/icon-button";
import { fetchPost } from "~/client";


const MyChannelChats = ( { myAddress, myProfile }: 
  { myAddress: string, myProfile: any } ) => {
  const [chats, setChats] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [cursor, setCursor] = useState<string>('0');
  //const [fromCursor, setFromCursor] = useState<string>('0');
  //const [toCursor, setToCursor] = useState<string>('0');

  const fetchMoreDataKV = async () => {
        // console.log('in test fetchMoreData ' + cursor)
        // if (cursor === '0') {
        //     return
        // }
        // let res = await fetchPost("/api/chat/getMyChatsKV", { cursor: cursor, count: 2, myAddress: myAddress })
        // console.log('in test fetchMoreDataKV ' + JSON.stringify(res))
        // setCursor(res[0])
        // let newChats = []
        // if (res[1] && res[1].length > 0) {
        //     for (let i = 0; i < res[1].length; i++) {
        //         let chat = res[1][i]
        //         let value = await fetchPost("/api/getValueByKey", { key: chat })
        //         newChats.push(value)
        //         console.log('in test useEffect ' + chat)
        //     }
        // }
        // setChats((prevItems) => [...prevItems, ...newChats]);
        // setLoading(false)
        if (cursor === '0') {
            return
        }
        let chats: string[] = []
        let res = await fetchPost("/api/chat/getMyChatsFromsKV", {cursor: '0', count: 2, myAddress: myAddress})
        console.log('in test useEffect Froms' + JSON.stringify(res))
        if (res) {
            setCursor(res.cursor)
            for (let i = 0; i < res.values.length; i++) {
                if (!chats.includes(res.values[i])) {
                    chats.push(res.values[i])
                }
            }
        }
        // Fetch the values for the keys and sort them by updated_at
        const chatsWithValues = await Promise.all(chats.map(async (key) => {
            const value = await fetchPost("/api/getValueByKey", { key: key });
            return { key, value };
        }));
        chatsWithValues.sort((a, b) => new Date(b.value.updated_at).getTime() - new Date(a.value.updated_at).getTime());
        const sortedDms = chatsWithValues.map(c => c.value);
        setChats((prevItems) => [...prevItems, ...sortedDms]);
        let hasMoreValue = res.cursor !== '0'
        setHasMore(hasMoreValue) 
    };

    useEffect(() => {
        const getData = async () => {
            // let res = await fetchPost("/api/chat/getMyChatsKV", {cursor: '0', count: 4, myAddress: myAddress})
            // console.log('in test useEffect ' + JSON.stringify(res))
            // if (res && res.length === 2) {
            //     console.log('in test useEffect ' + res[0])
            //     console.log('in test useEffect ' + res[1])
            //     setCursor(res[0])
            //     let newChats = []
            //     if (res[1] && res[1].length > 0) {
            //         for (let i = 0; i < res[1].length; i++) {
            //             let chat = res[1][i]
            //             let value = await fetchPost("/api/getValueByKey", { key: chat })
            //             newChats.push(value)
            //             console.log('in test useEffect ' + chat)
            //         }
            //     }
            //     setChats((prevItems) => [...prevItems, ...newChats]);
            // }
            let chats: string[] = []
            let res = await fetchPost("/api/chat/getMyChatsKV", {cursor: '0', count: 2, myAddress: myAddress})
            console.log('in test useEffect Froms' + JSON.stringify(res))
            if (res) {
                setCursor(res.cursor)
                for (let i = 0; i < res.values.length; i++) {
                    if (!chats.includes(res.values[i])) {
                        chats.push(res.values[i])
                    }
                }
            }
            // Fetch the values for the keys and sort them by updated_at
            const chatsWithValues = await Promise.all(chats.map(async (key) => {
                const value = await fetchPost("/api/getValueByKey", { key: key });
                return { key, value };
            }));
            chatsWithValues.sort((a, b) => new Date(b.value.updated_at).getTime() - new Date(a.value.updated_at).getTime());
            const sortedDms = chatsWithValues.map(c => c.value);
            setChats((prevItems) => [...prevItems, ...sortedDms]);
            let hasMoreValue = res.cursor !== '0'
            setHasMore(hasMoreValue)
            setLoading(false)
        }
        getData()
    }, [myAddress])  

  if (loading) {
    return <Loading text="Loading chats..." />
  }


  return (
        <div
            role="list"
            className="divide-y divide-gray-100 mt-2 overflow-hidden bg-white py-2"
        >
            {chats && chats.length > 0 && chats.map(c => (
                <MyChatsChannelItem key={c.event_id} chat={c}/>
            ))}
            {hasMore && <div className="flex justify-center items-center mt-2">
                <button className="text-sky text-base text-center font-normal font-default mt-2 underline" 
                onClick={fetchMoreDataKV}>Fetch More</button>
            </div>}
            {chats && chats.length === 0 && <div className="w-screen grid grid-rows-3 justify-center items-center">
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
  );
};

export default MyChannelChats;

