import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useAtom } from "jotai";
import { keysAtom } from "atoms";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/router";
import ChannelListGrid from "components/channel-list-grid";
import ExploreContactInswallItem from "components/explore-contact-inswall-item";
import { PROFILE_GET_ALL_BY_PAGE_API_ROUTE } from "const";

const ExploreContactInswallList = ({multisigAddress}: {multisigAddress: string}) => {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const [keys] = useAtom(keysAtom)
  const router = useRouter()

  const fetchMoreData = () => {
    axios
      .post(PROFILE_GET_ALL_BY_PAGE_API_ROUTE, { currentPage: page, pageSize: 20 })
      .then((res) => {
        //setItems(res.data)
        if (res.data.length === 0) {
          setHasMore(false);
        }  else {
            setProfiles((prevItems) => [...prevItems, ...res.data]);
        }
      })
      .catch((err) => console.log(err));
      setLoading(false)
    setPage((prevPage) => prevPage + 1);
  };



  useEffect(() => {
    const getData = async () => {
      axios
          .post(PROFILE_GET_ALL_BY_PAGE_API_ROUTE, { currentPage: 1, pageSize: 20 })
          .then((res) => {
            //console.log('in my profiles ' + JSON.stringify(res.data))
            if (res.data.length === 0) {
              setHasMore(false);
            }  else {
                setProfiles(res.data);
            }
            setLoading(false)
          })
          .catch((err) => console.log(err));
    }
    getData();
   
  }, [multisigAddress]);

  if (loading) {
    return <div>Loading</div>
  }


  return (
    <InfiniteScroll
        dataLength={profiles.length}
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
            {profiles && profiles.length > 0 ? profiles.map(p => (
                <ExploreContactInswallItem key={p.id} exploredProfile={p} multisigAddress={multisigAddress}/>
            )) :<div className="text-center text-purpple mt-2">No Profiles yet....</div>}
      </div>
    </InfiniteScroll>
  );
};

export default ExploreContactInswallList;