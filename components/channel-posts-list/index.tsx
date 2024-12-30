import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { BookmarkIcon, EllipsisHorizontalIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/router";
import ChannelPostsListItem from "components/channel-posts-list-item";
import { POST_GET_BY_ADDRESS_AND_CHANNEL_API_ROUTE } from "const";
import Loading from "components/loading";


const dummyPosts = [
  {
      id: 1,
      title: "Marvel Memes",
  }
]

const ChannelPostsList = ({ owner, multisigAddress, channel, profile}: 
  {owner: string, multisigAddress: string, channel: any, profile: any}) => {
  const [posts,setPosts] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const router = useRouter()
  //console.log(JSON.stringify(channel))
  const fetchMoreData = () => {
    axios
      .post(POST_GET_BY_ADDRESS_AND_CHANNEL_API_ROUTE, { owner: owner, channel_event_id: channel.event_id,  currentPage: page, pageSize: 20 })
      .then((res) => {
        //setItems(res.data)
        if (res.data.length === 0) {
          setHasMore(false);
        }  else {
            setPosts((prevItems) => [...prevItems, ...res.data]);
        }
      })
      .catch((err) => console.log(err));
      setLoading(false)
    setPage((prevPage) => prevPage + 1);
};



  useEffect(() => {
    const getData = async () => {
      axios
          .post(POST_GET_BY_ADDRESS_AND_CHANNEL_API_ROUTE, { owner: owner, channel_event_id: channel.event_id, currentPage: 1, pageSize: 20 })
          .then((res) => {
            // console.log('in my channels ' + JSON.stringify(res.data))
            if (res.data.length === 0) {
              setHasMore(false);
            }  else {
                setPosts(res.data);
            }
            setLoading(false)
          })
          .catch((err) => console.log(err));
    }
    getData();
  }, [owner, channel.event_id]);

  if (loading) {
    return <Loading text="Loading posts..." />
  }


  return (
    <InfiniteScroll
        dataLength={posts.length}
        next={fetchMoreData}
        hasMore={hasMore}
        loader={loading && <Loading text="Loading"/>}
        // endMessage={
        //     <p style={{ textAlign: 'center' }}>
        //     <b>no more data</b>
        //     </p>}
    >
        <div
            role="list"
            className="divide-y divide-gray-100 mt-2 overflow-hidden bg-white shadow-sm rounded-xl"
        >
            <div className="px-2 pb-20">
                {posts && posts.length > 0 ? posts.map(p => (
                    <ChannelPostsListItem key={p.event_id} post={p} profile={profile} owner={owner}/>
                ))
                :
                <div className="mt-10">
                    <div className='ext-purpple text-center text-base font-bold font-default'>No posts yet...</div>
                    <div className='text-purpple text-base font-normal font-default px-8 text-center'>Create a channel to start sharing your memes and showcase them on your channel page!</div>
                </div>
            }
            </div>
      </div>
    </InfiniteScroll>
  );
};


export default ChannelPostsList;