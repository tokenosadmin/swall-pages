import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useRouter } from "next/router";
import ChannelOverViewMemberItem from "components/channel-overview-member-item";
import ChannelOverviewLicenseItem from "components/channel-overview-license-item";
import ChannelPriceHistoryItem from "components/channel-price-history-item";
import Loading from "components/loading";

const ChannelPriceHistoryList = ({channel}: {channel: any}) => {
  const [keys, setKeys] = useState<any[]>([]);
  const [length, setLength] = useState(0)
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const router = useRouter()


  useEffect(() => {
    const getData = async () => {
        //console.log('in channel price history list ' + JSON.stringify(channel))
        axios
            .post('/api/channel/totalKV', { channel_event_id: channel.event_id })
            .then((res) => {
                //console.log('channel price history list ' + JSON.stringify(res.data))
                if (res.data.length === 0) {
                setHasMore(false);
                }  else {
                    //console.log('in channel price history list ' + JSON.stringify(res.data))
                    setKeys(res.data.paginatedKeys);
                }
                setLoading(false)
            })
            .catch((err) => console.log(err));
    }
    getData();
  }, [channel]);

  if (loading) {
    return <Loading text="Loading price history..." />
  }


  return (
    <div>
        {keys && keys.length > 0 ? 
        (<div className="w-full overflow-auto px-2">
        <table className="w-full">
            <thead className="w-full bg-zinc-200">
                <tr className="text-left text-base font-default text-violet-950">
                    <th className="font-bold p-2">
                        Date
                    </th>
                    <th className="font-bold p-2">
                        Price (USD)
                    </th>
                    <th className="font-bold p-2">
                        Price (SUI)
                    </th>
                    <th className="font-bold p-2">
                        Total
                    </th>
                </tr>
            </thead>
            <tbody>
                {keys.map(k => (
                    <tr key={k} className="text-left border-b border-zinc-200">
                        <ChannelPriceHistoryItem priceHistoryKey={k} />
                    </tr>
                ))}
            </tbody>
        </table>
        </div>)
        : ((<div className='font-normal font-default text-zinc-500 text-center py-4'>
            no data available at the moment
        </div>))}
    </div>

  );
};

export default ChannelPriceHistoryList;
