import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useRouter } from "next/router";
import MyChannelsListItem from "components/my-channels-list-item";
import { CAMPAIGN_EXPLORE_API_ROUTE, CAMPAIGN_MY_CAMPAIGNS_API_ROUTE, CHANNEL_MYCHANNELS_API_ROUTE } from "const";
import Loading from "components/loading";
import MyCampaignsListItem from "components/my-campaigns-list-item";
import ExploreCampaignsListItem from "components/explore-campaigns-list-item";

const ExploreCampaignsList = ( {myAddress, user} : {myAddress: string, user: any}) => {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const router = useRouter()

  const fetchMoreData = () => {
    axios
      .post(CAMPAIGN_EXPLORE_API_ROUTE, { myAddress: myAddress,  currentPage: page, pageSize: 20 })
      .then((res) => {
        //setItems(res.data)
        if (res.data.length === 0) {
          setHasMore(false);
        }  else {
            setCampaigns((prevItems) => [...prevItems, ...res.data]);
        }
      })
      .catch((err) => console.log(err));
      setLoading(false)
    setPage((prevPage) => prevPage + 1);
  };

  useEffect(() => {
    const getData = async () => {
      axios
          .post(CAMPAIGN_EXPLORE_API_ROUTE, { myAddress: myAddress,  currentPage: 1, pageSize: 20 })
          .then((res) => {
            //console.log('in my channels ' + JSON.stringify(res.data))
            if (res.data.length === 0) {
              setHasMore(false);
            }  else {
                setCampaigns(res.data);
            }
            setLoading(false)
          })
          .catch((err) => console.log(err));
    }
    getData();
  }, [myAddress]);

  if (loading) {
    return <Loading text="Loading campaigns..." />
  }


  return (
    <InfiniteScroll
        dataLength={campaigns.length}
        next={fetchMoreData}
        hasMore={hasMore}
        loader={loading && <Loading text="Loading"/>}
        endMessage={
            <p style={{ textAlign: 'center' }}>
            {/* <b>no more data</b> */}
            </p>}
    >
        <div
            role="list"
            className="divide-y divide-gray-100 overflow-hidden bg-white shadow-sm rounded-xl"
        >
            {campaigns && campaigns.length > 0 ? campaigns.map(c => (
                <ExploreCampaignsListItem campaign={c} myAddress={myAddress} user={user} />
            )) :<div className="text-center text-purpple mt-2">No campaigns yet....</div>}
      </div>
    </InfiniteScroll>
  );
};

export default ExploreCampaignsList;
