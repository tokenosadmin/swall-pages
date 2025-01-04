import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { POST_GET_BY_ADDRESS_API_ROUTE } from "const";
import ContactPostsListItem from "components/contact-posts-item";
import Loading from "components/loading";

const ContactPostsList = ({multisigAddress}: {multisigAddress: string}) => {
  const [posts, setPosts] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);

  const fetchMoreData = () => {
    axios
      .post(POST_GET_BY_ADDRESS_API_ROUTE, { multisigAddress: multisigAddress,  currentPage: page, pageSize: 20 })
      .then((res) => {
        //console.log('in my home following ' + JSON.stringify(res.data))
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
      //console.log('in my transaction ' + currentPage)
      axios
          .post(POST_GET_BY_ADDRESS_API_ROUTE, { multisigAddress: multisigAddress,  currentPage: 1, pageSize: 20})
          .then((res) =>{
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
  }, [multisigAddress]);

  const handleLoading = (loading: boolean) => {
    setLoading(loading)
  }

  if (loading) {
    return <Loading text="Loading posts..." />
  }


  return (
        <InfiniteScroll
        dataLength={posts.length}
        next={fetchMoreData}
        hasMore={hasMore}
        loader={loading && <Loading text="Loading"/>}
        endMessage={
            <p style={{ textAlign: 'center' }}>
            {/* <b>no more data</b> */}
            </p>}
        >
            {posts && posts.length > 0 ? <div className="grid grid-cols-3 gap-x-2 gap-y-4 mt-4">
                {posts.map((p: any) => (
                    <ContactPostsListItem post={p} multisigAddress={multisigAddress} />
                ))}
            </div>
            : 
              <div className="flex flex-col justify-center items-center py-10">
                  <div className='text-center text-zinc-500 text-sm font-bold font-default'>No posts yet...</div>
                  <div className='text-zinc-500 text-sm font-normal font-default text-center'>Create a post to share memes and chat with the community.</div>
              </div>}
        </InfiniteScroll>
  );
};

export default ContactPostsList;
