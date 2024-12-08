import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useRouter } from "next/router"
import ExploreContactInswallItem from "components/explore-contact-inswall-item";
import { PROFILE_GET_ALL_BY_PAGE_API_ROUTE } from "const";
import Loading from "components/loading";

const ExploreContactInswallList = ({myAddress, myProfile, user}: {myAddress: string, myProfile: any, user: any}) => {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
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
   
  }, [myAddress]);

  if (loading) {
    return <Loading text="Loading profiles..." />
  }


  return (
    <InfiniteScroll
        dataLength={profiles.length}
        next={fetchMoreData}
        hasMore={hasMore}
        loader={loading && <Loading text="Loading..." />}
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
                <ExploreContactInswallItem key={p.id} exploredProfile={p} myAddress={myAddress} myProfile={myProfile} user={user}/>
            )) :<div className="text-center text-purpple mt-2">No Profiles yet....</div>}
      </div>
    </InfiniteScroll>
  );
};

export default ExploreContactInswallList;