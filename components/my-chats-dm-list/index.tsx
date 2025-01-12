
import React, { useState, useEffect } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useRouter } from "next/router";
import { RiGroupLine } from "react-icons/ri";
import { GrChannel } from "react-icons/gr";
import { CHANNEL_EXPLORE_ROUTE, CHAT_GET_MY_DMs_API_ROUTE, CONTACT_EXPLORE_ROUTE } from "const";
import MyChatsDMItem from "components/my-chats-dm-item";
import Loading from "components/loading";
import IconButton from "../ui/icon-button";
import { fetchPost } from "~/client";



const MyDMs = ( { myAddress, myProfile }: { myAddress: string, myProfile: any } ) => {
  const [dms, setDms] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const [cursor, setCursor] = useState<string>('0');
  const router = useRouter()

  const fetchMoreDataKV = async () => {
    console.log('in test fetchMoreData ' + cursor)
    if (cursor === '0') {
        return
    }
    let res = await fetchPost("/api/dm/getMyDMsKV", { cursor: cursor, count: 2, myAddress: myAddress })
    console.log('in test fetchMoreDataKV ' + JSON.stringify(res))
    setCursor(res[0])
    let dms = []
    if (res[1] && res[1].length > 0) {
        for (let i = 0; i < res[1].length; i++) {
            let chat = res[1][i]
            let value = await fetchPost("/api/getValueByKey", { key: chat })
            dms.push(value)
            console.log('in test useEffect ' + chat)
        }
    }
    setDms((prevItems) => [...prevItems, ...dms]);
    setLoading(false)
};

useEffect(() => {
    const getData = async () => {
        let res = await fetchPost("/api/dm/getMyDMsKV", {cursor: '0', count: 4, myAddress: myAddress})
        console.log('in test useEffect ' + JSON.stringify(res))
        if (res && res.length === 2) {
            console.log('in test useEffect ' + res[0])
            console.log('in test useEffect ' + res[1])
            setCursor(res[0])
            let dms = []
            if (res[1] && res[1].length > 0) {
                for (let i = 0; i < res[1].length; i++) {
                    let chat = res[1][i]
                    let value = await fetchPost("/api/getValueByKey", { key: chat })
                    dms.push(value)
                    console.log('in test useEffect ' + chat)
                }
            }
            setDms((prevItems) => [...prevItems, ...dms]);
        }
        setLoading(false)
    }
    getData()
}, [myAddress]) 

//   const fetchMoreData = () => {
//     axios
//       .post(`${CHAT_GET_MY_DMs_API_ROUTE}`, { myAddress: myAddress,  currentPage: page, pageSize: 20 })
//       .then((res) => {
//         //setItems(res.data)
//         if (res.data.length === 0) {
//           setHasMore(false);
//         }  else {
//             setDms((prevItems) => [...prevItems, ...res.data]);
//         }
//       })
//       .catch((err) => console.log(err));
//       setLoading(false)
//     setPage((prevPage) => prevPage + 1);
//   };



//     useEffect(() => {
//         const getData = async () => {
//         axios
//             .post(`${CHAT_GET_MY_DMs_API_ROUTE}`, { myAddress: myAddress,  currentPage: 1, pageSize: 20 })
//             .then((res) => {
//                 console.log('in my dms ' + JSON.stringify(res.data))
//                 if (res.data.length === 0) {
//                 setHasMore(false);
//                 }  else {
//                     setDms(res.data);
//                 }
//                 setLoading(false)
//             })
//             .catch((err) => console.log(err));
//         }
//         getData();
//     }, [myAddress]);

    if (loading) {
        return <Loading text="Loading chats..." />
    }


  return (
    // <InfiniteScroll
    //     dataLength={dms.length}
    //     next={fetchMoreData}
    //     hasMore={hasMore}
    //     loader={loading && <Loading text="Loading"/>}
    //     endMessage={
    //         <p style={{ textAlign: 'center' }}>
    //         {/* {dms.length > 0 && <b>no more data</b>} */}
    //         </p>}
    // >
        <div
            role="list"
            className="divide-y divide-gray-100 mt-2 overflow-hidden bg-white py-2"
        >
            {dms.length > 0 ? dms.map(c => (
                <>
                    <MyChatsDMItem key={c.id} chat={c}/>
                    {cursor !== '0' && <button className="text-sky text-base text-center font-normal font-default mt-2 underline" 
                    onClick={fetchMoreDataKV}>Fetch More</button>}
                </>
            )) 
            :
            <div className="w-screen grid grid-rows-3 justify-center items-center">
                <div className="row-span-1">
                </div>
                <div className="row-span-2">
                    <div className="text-center text-zinc-500 text-base font-bold font-default">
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
                          <div  className="text-sky text-base font-normal font-default text-center">
                              Explore Contacts
                          </div>
                      </div>

                        <div onClick={() => window.location.replace(`${CHANNEL_EXPLORE_ROUTE}`)}>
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
    // </InfiniteScroll>
  );
};

export default MyDMs;

