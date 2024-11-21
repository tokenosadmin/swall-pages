import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useAtom } from "jotai";
import { keysAtom } from "atoms";
import { BookmarkIcon, EllipsisHorizontalIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/router";
import ChannelPostsListItem from "components/channel-posts-list-item";
import { POST_GET_BY_ADDRESS_AND_CHANNEL_API_ROUTE } from "const";


const dummyPosts = [
  {
      id: 1,
      title: "Marvel Memes",
  }
]

const ChannelPostsList = ({ multisigAddress, channel, profile}: {multisigAddress: string, channel: any, profile: any}) => {
  const [posts,setPosts] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const [keys] = useAtom(keysAtom)
  const router = useRouter()
  //console.log(JSON.stringify(channel))
  const fetchMoreData = () => {
    axios
      .post(POST_GET_BY_ADDRESS_AND_CHANNEL_API_ROUTE, { multisig_address: multisigAddress, channel_event_id: channel.event_id,  currentPage: page, pageSize: 20 })
      .then((res) => {
        //setItems(res.data)
        if (res.data.length === 0) {
          setHasMore(false);
        }  else {
            setPosts((prevItems) => [...prevItems, ...res.data.posts]);
        }
      })
      .catch((err) => console.log(err));
      setLoading(false)
    setPage((prevPage) => prevPage + 1);
};



  useEffect(() => {
    const getData = async () => {
      axios
          .post(POST_GET_BY_ADDRESS_AND_CHANNEL_API_ROUTE, { multisig_address: multisigAddress, channel_event_id: channel.event_id, currentPage: 1, pageSize: 20 })
          .then((res) => {
            // console.log('in my channels ' + JSON.stringify(res.data))
            if (res.data.length === 0) {
              setHasMore(false);
            }  else {
                setPosts(res.data.posts);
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
        dataLength={posts.length}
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
            <div className="px-2 pb-20">
                {dummyPosts && dummyPosts.length > 0 ? posts.map(p => (
                    <ChannelPostsListItem key={p.event_id} post={p} profile={profile} multisigAddress={multisigAddress}/>
                    // <div onClick={() => router.push(`/posts/${p.event_id}`)} className="flex flex-col w-full mt-4 border-b-2 border-b-sky">
                    //     <div className="flex justify-between items-center">
                    //         <div className="flex gap-x-2 items-center">
                    //             <div className="">
                    //                 <img src={profile.avatar} className="w-6 h-6 rounded-full"/>
                    //             </div>
                    //             <div className="text-sky text-sm font-semibold font-default leading-tight">{profile.user_name}</div>
                    //             <div className="text-sky text-sm font-normal font-default leading-tight">@{profile.full_name}</div>
                    //         </div>
                    //         <EllipsisHorizontalIcon className="w-6 h-6"/>
                    //     </div>
                    //     <div className="">{p.caption}</div>
                    //     <div className="flex justify-center mt-2">
                    //         {/* <div className=" bg-yellow"></div> */}
                    //         <img src={p.image} className="w-52 h-64" />
                    //     </div>
                    //     <div className="flex gap-x-4 my-4">
                    //         <div className="bg-gray-100 rounded-xl px-6 py-0.5">
                    //             <span className="text-purpple text-xs font-default">Chat</span>
                    //         </div>
                    //         <div className="bg-gray-100 rounded-3xl px-4 py-0.5">
                    //             <span className="text-purpple text-xs font-default">Tip</span>
                    //         </div>
                    //         <div className="bg-gray-100 rounded-3xl px-4 py-0.5">
                    //             <span className="text-purpple text-xs font-default">Report</span>
                    //         </div>
                    //     </div>
                    //     {/* <input type="file" className="hidden" id="upload">
                    //     </input>
                    //     <label htmlFor="upload">Upload File</label> */}
                    // </div>
                ))
                :
                <div className="mt-10">
                    <div className='ext-purpple text-center text-base font-bold font-default'>No posts yet...</div>
                    <div className='text-purpple text-base font-normal font-default px-8 text-center'>Create a post to share memes and chat with the community.</div>
                </div>
            }
            </div>
      </div>
    </InfiniteScroll>
  );
};


export default ChannelPostsList;