
import React, { useState, useEffect } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useRouter } from "next/router";
import { RiGroupLine } from "react-icons/ri";
import { GrChannel } from "react-icons/gr";
import { CHANNEL_OVERVIEW_ROUTE, CONTACT_EXPLORE_ROUTE } from "const";
import MyChatsDMItem from "components/my-chats-dm-item";
import Loading from "components/loading";
import IconButton from "../ui/icon-button";
import { fetchPost } from "~/client";



const MyDMs = ( { myAddress, myProfile }: { myAddress: string, myProfile: any } ) => {
  const [dms, setDms] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [fromCursor, setFromCursor] = useState<string>('0');
  const [toCursor, setToCursor] = useState<string>('0');

  const fetchMoreDataKV = async () => {
    //console.log('in test fetchMoreData ' + fromCursor)
    //console.log('in test fetchMoreData ' + toCursor)
    if (fromCursor === '0' && toCursor === '0') {
        return
    }
    let dms: string[] = []
    let resFrom = await fetchPost("/api/dm/getMyDMsFromsKV", {cursor: fromCursor, count: 10, myAddress: myAddress})
    console.log('in test useEffect Froms' + JSON.stringify(resFrom))
    if (resFrom) {
        setFromCursor(resFrom.cursor)
        for (let i = 0; i < resFrom.values.length; i++) {
            if (!dms.includes(resFrom.values[i])) {
                dms.push(resFrom.values[i])
            }
        }
    }
    let resTo = await fetchPost("/api/dm/getMyDMsTosKV", {cursor: toCursor, count: 10, myAddress: myAddress})
    console.log('in test useEffect Tos' + JSON.stringify(resTo))
    if (resTo) {
        setToCursor(resTo.cursor)
        for (let i = 0; i < resTo.values.length; i++) {
            if (!dms.includes(resTo.values[i])) {
                dms.push(resTo.values[i])
            }
        }
    }
    // Fetch the values for the keys and sort them by updated_at
    const dmsWithValues = await Promise.all(dms.map(async (key) => {
        const value = await fetchPost("/api/getValueByKey", { key: key });
        return { key, value };
    }));
    dmsWithValues.sort((a, b) => new Date(b.value.updated_at).getTime() - new Date(a.value.updated_at).getTime());
    const sortedDms = dmsWithValues.map(dm => dm.value);
    setDms((prevItems) => [...prevItems, ...sortedDms]);
    let hasMoreValue = resTo.cursor !== '0' || resFrom.cursor !== '0'
    setHasMore(hasMoreValue)
   // setLoading(false)
};

useEffect(() => {
    const getData = async () => {
        let dms: string[] = []
        let resFrom = await fetchPost("/api/dm/getMyDMsFromsKV", {cursor: '0', count: 2, myAddress: myAddress})
        console.log('in test useEffect Froms' + JSON.stringify(resFrom))
        if (resFrom) {
            setFromCursor(resFrom.cursor)
            for (let i = 0; i < resFrom.values.length; i++) {
                if (!dms.includes(resFrom.values[i])) {
                    dms.push(resFrom.values[i])
                }
            }
        }
        let resTo = await fetchPost("/api/dm/getMyDMsTosKV", {cursor: '0', count: 2, myAddress: myAddress})
        console.log('in test useEffect Tos' + JSON.stringify(resTo))
        if (resTo) {
            setToCursor(resTo.cursor)
            for (let i = 0; i < resTo.values.length; i++) {
                if (!dms.includes(resTo.values[i])) {
                    dms.push(resTo.values[i])
                }
            }
        }
        // Fetch the values for the keys and sort them by updated_at
        const dmsWithValues = await Promise.all(dms.map(async (key) => {
            const value = await fetchPost("/api/getValueByKey", { key: key });
            return { key, value };
        }));
        dmsWithValues.sort((a, b) => new Date(b.value.updated_at).getTime() - new Date(a.value.updated_at).getTime());
        const sortedDms = dmsWithValues.map(dm => dm.value);
        setDms((prevItems) => [...prevItems, ...sortedDms]);
        let hasMoreValue = resTo.cursor !== '0' || resFrom.cursor !== '0'
        setHasMore(hasMoreValue)

        setLoading(false)
    }
    getData()
}, [myAddress]) 

    if (loading) {
        return <Loading text="Loading chats..." />
    }


  return (
    <>
        <div
            role="list"
            className="divide-y divide-gray-100 mt-2 overflow-hidden bg-white py-2"
        >
            {dms && dms.length > 0 && dms.map(c => (
                <MyChatsDMItem key={c.event_id} chat={c}/>
            ))}
            {dms && dms.length === 0 && <div className="w-screen grid grid-rows-4 justify-center items-center">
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

                        <div onClick={() => window.location.replace(`${CHANNEL_OVERVIEW_ROUTE}/${myAddress}`)}>
                            <div className="flex justify-center items-center mt-2">
                              <IconButton onClick={() => window.location.replace(`${CHANNEL_OVERVIEW_ROUTE}/${myAddress}`)}>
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
        {hasMore && dms && dms.length > 0 && <div className="flex justify-center items-center mt-2">
            <button className="text-sky text-center text-base font-normal font-default underline" 
            onClick={fetchMoreDataKV}>Load More</button>
        </div>}
    </>
    );
};

export default MyDMs;

