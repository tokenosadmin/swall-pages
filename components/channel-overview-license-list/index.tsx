import React, { useState, useEffect, useRef, useCallback } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import axios from "axios";
import { useAtom } from "jotai";
import { keysAtom } from "atoms";
import { BookmarkIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/router";
import ChannelListGrid from "components/channel-list-grid";
import ChannelOverViewLicenseItem from "components/channel-overview-license-item";

const ChannelOverviewLicenseList = ({multisigAddress}: {multisigAddress: string}) => {
  const [keys, setKeys] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(2);
  const [loading, setLoading] = useState(true);
  const router = useRouter()

  const fetchMoreData = () => {
    axios
      .post('/api/license/totalKV', { multisigAddress,  currentPage: page, pageSize: 20 })
      .then((res) => {
        //setItems(res.data)
        if (res.data.length === 0) {
          setHasMore(false);
        }  else {
            setKeys((prevItems) => [...prevItems, ...res.data.channels]);
        }
      })
      .catch((err) => console.log(err));
      setLoading(false)
    setPage((prevPage) => prevPage + 1);
  };



  useEffect(() => {
    const getData = async () => {
      axios
          .post('/api/license/totalKV', { multisigAddress })
          .then((res) => {
            //console.log('in license list ' + JSON.stringify(res.data))
            if (res.data.length === 0) {
              setHasMore(false);
            }  else {
              console.log(res.data)
                setKeys(res.data.keys);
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
    // <InfiniteScroll
    //     dataLength={channels.length}
    //     next={fetchMoreData}
    //     hasMore={hasMore}
    //     loader={loading && <div>Loading</div>}
    //     endMessage={
    //         <p style={{ textAlign: 'center' }}>
    //         <b>no more data</b>
    //         </p>}
    // >
    //     <div
    //         role="list"
    //         className="divide-y divide-gray-100 mt-2 overflow-hidden bg-white shadow-sm rounded-xl"
    //     >
    //         {channels && channels.length > 0 ? channels.map(c => (
    //             <ChannelListGrid channel={c}/>
    //         )) 
    //         :
    //         <div className='font-normal font-default px-14 py-4 flex justify-center items-center'>
    //             There is no data available at the moment. Please check back later. 
    //         </div>}
    //   </div>
    // </InfiniteScroll>
    <div>
    {keys && keys.length > 0 ? 
    (<div className="flex justify-center">
    <table className="">
        <thead className="">
            <th className="font-bold px-2">
                Date
            </th>
            <th className="font-bold px-2">
                Total
            </th>
            <th className="font-bold px-2">
                License+
            </th>
            <th className="font-bold px-2">
                License-
            </th>
        </thead>
        <tbody>
            {keys.map(k => (
                <tr key={k} className="text-center">
                    {/* {JSON.stringify(k)} */}
                    <ChannelOverViewLicenseItem licenseOverviewKey={k} />
                </tr>
            ))}
        </tbody>
    </table>
    </div>)
    : (<div>
        no new members
    </div>)}
</div>
  );
};

export default ChannelOverviewLicenseList;
